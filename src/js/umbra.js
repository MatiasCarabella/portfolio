// One scene per canvas. Cache the star field, light map and orbit mask between frames.
const scenes = new WeakMap();
export function umbra(ctx, w, h, dark, preview, time) {
  const ratio = ctx.getTransform().a;
  let scene = scenes.get(ctx);
  if (!scene || scene.w !== w || scene.h !== h || scene.dark !== dark || scene.ratio !== ratio) {
    scene = { w, h, dark, ratio, paint: createScene(ctx, w, h, dark, preview, ratio) };
    scenes.set(ctx, scene);
  }
  scene.paint(time);
}
export function invalidateUmbra(canvas) {
  scenes.delete(canvas.getContext('2d'));
}
const { sin, cos, PI, abs, sqrt, hypot, exp, min, max, atan2 } = Math,
  T = 2 * PI;
function createScene(ctx, w, h, dark, preview, ratio) {
  const doc = document,
    canvas = ctx.canvas,
    mobile = w <= 768;
  const orbitColor = dark ? '#c1a0ff' : '#765499';
  const star = dark ? '#f5f0ff' : orbitColor;
  const asteroid = dark ? star : '#484848';
  let seed, r, x, y, s, orbits;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function disk(x, y, r, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, T);
    ctx.fill();
  }
  function glow(x, y, r, c, target = ctx) {
    const g = target.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, c);
    g.addColorStop(1, c.slice(0, 7) + '00');
    target.fillStyle = g;
    target.beginPath();
    target.arc(x, y, r, 0, T);
    target.fill();
  }
  function sparkle(x, y, s, c) {
    glow(x, y, s * 2, c + '45');
    disk(x, y, s * 0.19, c);
    ctx.fillStyle = c;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * T) / 8,
        m = i % 2 ? s * 0.11 : s;
      ctx.lineTo(x + cos(a) * m, y + sin(a) * m);
    }
    ctx.fill();
  }
  function field() {
    seed = 41;
    // Fade into the open space beside the name and below the mobile copy.
    const fade = (t) => min(1, max(0, t));
    for (let i = 0; i < (w * h) / 480; i++) {
      const a = rnd() * w,
        b = rnd() * h,
        s = rnd();
      const openness = mobile
        ? max(fade((a / w - 0.52) / 0.24), fade((b / h - 0.4) / 0.1))
        : fade((a / w - 0.24) / 0.14);
      ctx.globalAlpha = (0.15 + rnd() * 0.72) * (0.2 + 0.8 * openness) * (dark ? 1 : 0.9);
      if (s > 0.987) sparkle(a, b, (dark ? 2 : 3) + rnd() * 4, star);
      else {
        const radius = (dark ? 0.28 : 0.44) + s ** 5 * 0.8;
        if (!dark) glow(a, b, 2 + radius * 2, star + '30');
        disk(a, b, radius, star);
      }
    }
    ctx.globalAlpha = 1;
  }
  function ellipse(rx, ry, color, l = 1, a = 0, b = T) {
    ctx.strokeStyle = color;
    ctx.lineWidth = l;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, a, b);
    ctx.stroke();
  }

  const offscreen = () => doc.createElement('canvas');
  const tint = ['#b59aff', '#80beff', '#fbcaa3', '#ff98d3'];
  const midtone = dark
    ? ['#6039a1', '#27479a', '#be6f5a', '#6039a1']
    : ['#7655b7', '#316baa', '#b85a43', '#b65288'];
  const shadow = ['#362655', '#193654', '#642f26', '#522641'];
  const clamp = (v) => max(0, min(1, v));
  function makeCore() {
    // Cache the bent light field. Only the luminous filaments move.
    const tile = offscreen(),
      n = (tile.width = tile.height = min(1560, Math.ceil(s * 8 * ratio)));
    const g = tile.getContext('2d'),
      img = g.createImageData(n, n),
      pixels = img.data;
    seed = 71;
    for (let j = 0, k = 0; j < n; j++)
      for (let i = 0; i < n; i++, k += 4) {
        const u = (i / n - 0.5) * 7,
          v = (j / n - 0.5) * 7,
          d = sqrt(u * u + v * v),
          a = atan2(v, u);
        const q = sqrt(u * u + (v < 0 ? v * v : v * v * 1.93));
        const near = abs(q - 1.045),
          rim = abs(d - 1);
        const z = v - 0.14 + (0.105 * u * u) / (1 + u * u);
        const stream = abs(z) / (0.024 + 0.048 * abs(u));
        const wind =
          sin(31 * z + 4 * sin(5 * u + sin(z * 47))) + sin(173 * z + u * 5) + sin(427 * z + u * 13);
        const bands =
          0.84 +
          0.12 * sin(152 * q + 3 * sin(a * 9)) +
          0.07 * sin(397 * q + sin(a * 31)) +
          (rnd() - 0.5) * 0.26;
        const edge = max(0, 1 - (d / 3.42) ** 2);
        const dust = exp(-stream * 0.61) * (0.85 + wind * 0.16 + (rnd() - 0.5) * 0.3) * edge ** 2;
        const arc = exp(-near * 6.7) * bands * (v < 0 ? 1 : 0.45);
        const lens = exp(-rim * 44) * 0.77 + exp(-rim * 7) * 0.19;
        const fade = clamp((d - 0.87) * 9);
        const falloff = u > 0 ? 0.15 : 0.24;
        const energy =
          (arc * 1.22 * fade + lens + 1.56 * dust + exp(-stream * 6) * 1.6 * edge) * (1 - falloff * u);
        const haze = 0.54 * exp(-abs(d - 1) * 1.9) * fade + 0.37 * exp(-stream * 0.16) * edge;
        const light = energy + haze;
        pixels[k] = 6 + 150 * energy + 72 * haze;
        pixels[k + 1] = 3 + 67 * energy ** 1.85 + 22 * haze;
        pixels[k + 2] = 17 + 230 * light;
        pixels[k + 3] = 255 * (d < 1 ? 1 : clamp(light * 1.35));
      }
    g.putImageData(img, 0, 0);
    return tile;
  }
  // Only attenuate the ends of the jet. The rim and corona shine above and
  // below the disk regardless of the inclination of the first orbit.
  const diskLayer = offscreen();
  function prepareDisk() {
    diskLayer.width = diskLayer.height = Math.ceil(7 * s * ratio);
  }
  function orreryDisk(t) {
    const g = diskLayer.getContext('2d'),
      n = diskLayer.width;
    const reach = orbits[0][0] * r;
    g.clearRect(0, 0, n, n);
    g.save();
    g.translate(n / 2, n / 2);
    g.scale(ratio, ratio);
    streaks(g, t);
    g.globalCompositeOperation = 'destination-in';
    const fade = g.createLinearGradient(-reach * (1 + eccentricity), 0, reach * (1 - eccentricity), 0);
    for (const [k, alpha] of [
      [0, 0],
      [0.05, 0.08],
      [0.18, 1],
      [0.84, 1],
      [0.96, 0.06],
      [1, 0],
    ]) {
      fade.addColorStop(k, 'rgba(255,255,255,' + alpha + ')');
    }
    g.fillStyle = fade;
    g.fillRect(-n, -n, n * 2, n * 2);
    g.restore();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(orbits[0][2] + 0.035);
    ctx.drawImage(diskLayer, -n / (2 * ratio), -n / (2 * ratio), n / ratio, n / ratio);
    ctx.restore();
  }

  // Granulation is fixed to the solar surface, separate from the moving prominences.
  function makeSun() {
    const tile = offscreen();
    const n = (tile.width = tile.height = Math.ceil(s * ratio * 4));
    const g = tile.getContext('2d');
    const image = g.createImageData(n, n);
    seed = 23;
    const noise = Float32Array.from({ length: 256 * 256 }, rnd);
    function sample(u, v) {
      const i = Math.floor(u),
        j = Math.floor(v);
      const fx = u - i,
        fy = v - j;
      const at = (x, y) => noise[(x & 255) + (y & 255) * 256];
      return (
        (1 - fy) * ((1 - fx) * at(i, j) + fx * at(i + 1, j)) +
        fy * ((1 - fx) * at(i, j + 1) + fx * at(i + 1, j + 1))
      );
    }
    for (let j = 0, k = 0; j < n; j++)
      for (let i = 0; i < n; i++, k += 4) {
        const u = (4 * i) / n - 2,
          v = (4 * j) / n - 2;
        const d = hypot(u, v);
        if (d > 1.86) continue;
        const angle = atan2(v, u);
        const edge = d - 1;
        const a = u + 0.09 * sample(9 * u, 9 * v),
          b = v + 0.11 * sample(6 * u, 6 * v);
        const heat =
          0.45 * sample(6 * a, 6 * b) + 0.32 * sample(22 * a, 22 * b) + 0.23 * sample(85 * u, 85 * v);
        const flecks = heat - 0.5 + 0.14 * (rnd() - 0.5);
        const rays = sin(angle * 32 + sin(angle * 19) * 4) + sin(angle * 163 + 8 * d) + sin(angle * 305);
        const limb = exp(-abs(edge) * 38);
        const light = clamp(0.95 - 0.7 * d * d - 0.14 * (u + v) + flecks * 0.95 + 0.62 * limb);
        const data = image.data;
        data[k] = 255;
        data[k + 1] = edge < 0 ? 98 + 160 * light : 128 + 90 * limb;
        data[k + 2] = edge < 0 ? 35 + 177 * light ** 2 : 69 + 55 * limb;
        data[k + 3] =
          edge < 0 ? 255 : 255 * clamp(exp(-edge * 7) * (0.63 + 0.125 * rays + flecks) + limb * 0.36);
      }
    g.putImageData(image, 0, 0);
    return tile;
  }

  function sunlight(t, texture) {
    glow(x, y, 3.1 * s, '#ff976f76');
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * 0.014);
    ctx.drawImage(texture, -2 * s, -2 * s, s * 4, s * 4);
    if (!preview) {
      ctx.lineWidth = max(0.65, s * 0.009);
      for (let i = 0; i < 28; i++) {
        const a = i * 2.4,
          lift = 0.12 + 0.065 * sin(a * 31 + t * 0.44);
        ctx.save();
        ctx.rotate(a);
        ctx.globalAlpha = 0.23 + 0.17 * sin(t * 0.6 + i);
        ctx.strokeStyle = i % 3 ? '#ff7945' : '#fffddd';
        ctx.beginPath();
        ctx.moveTo(0.97 * s, -0.13 * s);
        ctx.bezierCurveTo((1 + lift) * s, -0.12 * s, (1 + lift * 1.8) * s, 0.09 * s, 0.98 * s, 0.065 * s);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }
  function streaks(ctx, t) {
    glow(0, 0, s * 3.45, '#7838ed68', ctx);
    ctx.drawImage(core, -3.5 * s, -3.5 * s, s * 7, s * 7);
    ctx.globalCompositeOperation = 'screen';
    // Shear each arc by its orbital radius, folding the far side over the shadow.
    seed = 13;
    for (let i = 0; i < 285; i++) {
      const radius = 1.018 + rnd() ** 2 * 0.55;
      const a = T * rnd() + (t * 0.67) / radius ** 1.5;
      const l = 0.07 + rnd() * 0.88;
      ctx.globalAlpha = (0.12 + 0.74 * rnd()) * exp(-3 * (radius - 1)) * (0.58 - 0.39 * sin(a));
      ctx.strokeStyle = i % 4 ? '#804bf9' : '#ffb5fa';
      ctx.lineWidth = (0.002 + 0.007 * rnd()) * s;
      ctx.beginPath();
      for (let j = 0; j <= 16; j++) {
        const b = a + (l * j) / 16;
        const v = sin(b),
          p = radius + 0.009 * sin(7 * b - t + i) + (0.016 * j) / 16;
        ctx.lineTo(s * cos(b) * p, s * v * (v < 0 ? p : 1 + (p - 1) * 0.32));
      }
      ctx.stroke();
    }
    // Shimmer and fine streamers across the near side of the disk.
    for (let i = 0; i < 330; i++) {
      const h = (rnd() + rnd() - 1) * 0.27;
      const z = ((rnd() * 8 + t * (0.38 + 0.53 * rnd())) % 8) - 4;
      const len = 0.06 + rnd() ** 2 * 1.14;
      ctx.globalAlpha = clamp(1 - (z + len / 2) ** 2 / 9.5) ** 1.35 * (0.19 + 0.76 * rnd());
      ctx.lineWidth = (0.002 + 0.008 * rnd()) * s;
      if (ctx.globalAlpha === 0) continue;
      ctx.strokeStyle = i % 4 ? '#9152fe' : '#ffe2ff';
      ctx.beginPath();
      for (let j = 0; j <= 12; j++) {
        const u = z + (j * len) / 12;

        const v =
          0.14 - (0.105 * u * u) / (1 + u * u) + h * (0.29 + 0.6 * abs(u)) + 0.009 * sin(u * 9 + i - t);
        ctx.lineTo(u * s, v * s);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 5; i++) {
      const a = t * (0.31 + 0.06 * i) + (i * T) / 5;
      glow(cos(a) * s, sin(a) * s, s * 0.18, '#c381ff55', ctx);
    }
  }
  // Focus the ellipses on the black hole and extend the far ends behind the copy.
  let eccentricity = 0;
  function eccentricAngle(mean) {
    let angle = mean;
    for (let i = 0; i < 3; i++)
      angle -= (angle - eccentricity * sin(angle) - mean) / (1 - eccentricity * cos(angle));
    return angle;
  }
  function orbit([a, b, tilt, phase, size, color, rings], t) {
    const angle = eccentricAngle(phase + (t * T) / (46 * a ** 1.5));
    const u = a * (cos(angle) - eccentricity),
      v = a * b * sin(angle),
      depth = a * sqrt(1 - b * b) * sin(angle);
    return {
      u: x + r * (u * cos(tilt) - v * sin(tilt)),
      v: y + r * (u * sin(tilt) + v * cos(tilt)),
      size: size * min(r, 320) * (1 + depth * 0.09),
      depth,
      color,
      rings,
      tilt,
    };
  }
  function planet({ u, v, size: p, depth, color, rings, tilt }) {
    const c = tint[color],
      angle = atan2(y - v, x - u);
    ctx.save();
    ctx.translate(u, v);
    glow(0, 0, p * 1.8, c + '32');
    function ring(front) {
      ctx.save();
      ctx.rotate(tilt - 0.11);
      seed = 55;
      for (let i = 0; i < 86; i++) {
        const a = 1.25 + i * 0.0095;
        if (a > 1.71 && a < 1.8) continue;
        ctx.globalAlpha = (0.16 + 0.53 * rnd()) * (a < 1.4 ? 0.43 : a > 1.9 ? 0.51 : 0.92);
        ellipse(
          p * a,
          p * 0.25 * a,
          dark ? (i % 3 ? c : '#fff1ff') : (i % 3 ? '#715d92' : '#c7abc5'),
          max(0.36, p * 0.009),
          front ? 0 : PI,
          front ? PI : T,
        );
      }
      ctx.restore();
    }
    if (rings) ring(false);
    ctx.save();
    ctx.rotate(angle);
    const phase = clamp(0.38 + depth * 0.42);
    const g = ctx.createRadialGradient(-p * 0.24, 0, 0, -p * 0.24, 0, p * 1.25);
    g.addColorStop(0, dark ? '#080619' : shadow[color]);
    if (dark) g.addColorStop(0.23 + 0.47 * phase, '#15112f');
    g.addColorStop(dark ? 0.65 + 0.26 * phase : 0.46 + 0.2 * phase, midtone[color]);
    g.addColorStop(0.91 + 0.065 * phase, c);
    g.addColorStop(1, dark ? '#ffefff' : c);
    disk(0, 0, p, g);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, p, 0, T);
    ctx.clip();
    ctx.save();
    ctx.rotate(tilt - angle - 0.11);
    seed = 131;
    for (let i = 0; i < 90; i++) {
      const j = 2 * rnd() - 1;
      ctx.globalAlpha = rnd() * 0.14;
      ctx.strokeStyle = i % 3 ? (dark ? '#090523' : shadow[color]) : c;
      ctx.lineWidth = 0.1 + p * 0.03 * rnd();
      ctx.beginPath();
      ctx.moveTo(-p, j * p);
      ctx.quadraticCurveTo(0, (j + 0.36 * (1 - j * j)) * p, p, j * p);
      ctx.stroke();
    }
    ctx.restore();
    if (!dark) {
      // Local +x points at the sun. Keep the warm light on this limb as the planet moves.
      const sunlight = ctx.createLinearGradient(0, 0, p, 0);
      sunlight.addColorStop(0, '#ffac4300');
      sunlight.addColorStop(0.65, '#ffb34b40');
      sunlight.addColorStop(1, '#ffdd83e0');
      ctx.fillStyle = sunlight;
      ctx.fillRect(0, -p, p, 2 * p);
    }
    ctx.restore();
    ellipse(p, p, dark ? '#fcdeffcc' : '#ffda85', 0.75, -1.12, 1.12);
    ctx.restore();
    if (rings) ring(true);
    ctx.restore();
  }
  function paths(front, t) {
    ctx.save();
    ctx.translate(x, y);
    for (const [a, b, tilt] of orbits) {
      ctx.save();
      ctx.rotate(tilt);
      ctx.translate(-eccentricity * r * a, 0);
      const opacity = dark ? (front ? '73' : '46') : (front ? '98' : '66');
      ellipse(r * a, r * b * a, orbitColor + opacity, dark ? 0.8 : 1, front ? 0 : PI, front ? PI : T);
      ctx.restore();
    }
    {
      const [, b, tilt] = orbits[0];
      ctx.rotate(tilt);
      seed = 111;
      for (let i = 0; i < 1550; i++) {
        const a = 1.645 + (rnd() - 0.5) * 0.095,
          theta = eccentricAngle(rnd() * T + (t * T) / (46 * a ** 1.5));
        const opacity = rnd() * 0.68,
          size = 0.19 + 0.76 * rnd();
        if (sin(theta) > 0 !== front) continue;
        ctx.globalAlpha = opacity;
        disk(a * r * (cos(theta) - eccentricity), a * r * b * sin(theta), size, asteroid);
      }
    }
    ctx.restore();
  }
  function desktopOrbit() {
    // Fit the projected ellipse between the two controls. The closest approach
    // to each control is just inside the horizontal extrema of the orbit.
    const toggle = doc.querySelector('#theme-toggle').getBoundingClientRect();
    const cta = doc.querySelector('.hero .cta-button').getBoundingClientRect();
    const hero = canvas.getBoundingClientRect();
    const left = cta.right + min(36, w * 0.021);
    const right = min(w * 0.958, toggle.left + toggle.width / 2 + 0.038 * w);
    const top = doc.querySelector('.navbar').offsetHeight + 41;
    const bottom = min(h - 43, cta.bottom - hero.top + 0.18 * h);
    const dx = (right - left) / 2,
      dy = (bottom - top) / 2;
    // Convert the bounds and diagonal slant to the ellipse's principal axes.
    const slant = 0.81;
    const cross = -slant * dx * dy;
    const tilt = 0.5 * atan2(2 * cross, dx * dx - dy * dy);
    const major = sqrt((dx * dx + dy * dy + hypot(dx * dx - dy * dy, 2 * cross)) / 2);
    const minor = (dx * dy * sqrt(1 - slant ** 2)) / major;
    eccentricity = 0.21;
    r = major / 1.8;
    x = (right + left) / 2 + major * eccentricity * cos(tilt);
    y = (bottom + top) / 2 + major * eccentricity * sin(tilt);
    return [tilt, minor / major];
  }

  if (preview) {
    x = w / 2;
    y = h / 2;
    s = w * 0.206;
    if (!dark) {
      const sun = makeSun();
      return () => sunlight(0, sun);
    }
    const core = makeCore();
    return () => {
      ctx.translate(x, y);
      ctx.rotate(-0.55);
      ctx.drawImage(core, -3.5 * s, -3.5 * s, s * 7, s * 7);
    };
  }
  // Semimajor axis, projection, tilt, initial phase, relative size, tint, rings.
  const [tilt, flattening] = mobile ? [-0.96, 0.44] : desktopOrbit();
  orbits = [
    [1.14, flattening, tilt, 3.59, 0.022, 2],
    [1.34, flattening, tilt, 0.91, 0.036, 1],
    [1.51, flattening, tilt, 4.95, 0.029, 3],
    [1.8, flattening, tilt, 2.71, 0.049, 0, true],
  ];
  if (mobile) {
    x = w * 0.5;
    y = h * 0.66;
    const reach = 1.8 * hypot(sin(tilt), flattening * cos(tilt)) + 0.11;
    r = min(w * 0.357, (h - y - 66) / reach);
  }

  s = min(r * 0.315, r * flattening * 0.86);
  const core = dark ? makeCore() : makeSun();
  if (dark) prepareDisk();
  ctx.save();
  field();
  ctx.restore();
  const background = offscreen();
  background.width = canvas.width;
  background.height = canvas.height;
  background.getContext('2d').drawImage(canvas, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return function paint(time) {
    ctx.drawImage(background, 0, 0, w, h);
    const bodies = orbits.map((o) => orbit(o, time)).sort((a, b) => a.depth - b.depth);
    paths(false, time);
    for (const p of bodies) if (p.depth < 0) planet(p);
    if (dark) orreryDisk(time);
    else sunlight(time, core);
    paths(true, time);
    for (const p of bodies) if (p.depth >= 0) planet(p);
  };
}
