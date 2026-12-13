const landscapes = new WeakMap();
const flock = [[0, 0, 1], [-.23, -.11, .8], [-.42, -.16, .72], [-.27, .09, .86], [-.54, .16, .67], [-.77, .21, .54]];

// Cache the ridgelines and grain separately for the hero and the picker.
function landscape(ctx, width, height, dark, mobile) {
  const cached = landscapes.get(ctx);
  if (cached && cached.width === width && cached.height === height && cached.dark === dark) return cached;

  const colors = dark ? ['#925d47', '#774435', '#4f3631', '#322928', '#18191b']
    : ['#e0b98c', '#c38c63', '#996550', '#60433d', '#30282a'];
  const ridges = colors.map((color, i) => {
    const path = new Path2D();
    path.moveTo(-30, height);
    // Extend past the viewport so drifting layers never expose an edge.
    for (let x = -30; x <= width + 30; x++) {
      const u = x / width;
      let ridge = 0;
      for (let n = 1; n <= 512; n *= 2) {
        ridge += Math.sin(u * n * 9 + i * 41 + n) / n ** .84;
      }
      const baseline = mobile ? .79 + i * .046 : .83 + i * .059 - .31 * u;
      path.lineTo(x, height * (baseline + ridge * (mobile ? .028 : .055)));
    }
    path.lineTo(width + 30, height);
    path.closePath();
    return { color, path };
  });

  const tile = document.createElement('canvas');
  tile.width = tile.height = 310;
  const grain = tile.getContext('2d');
  let seed = 7;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }
  grain.fillStyle = dark ? '#ffffff0c' : '#23120c0e';
  for (let i = 0; i < 16000; i++) grain.fillRect(random() * 310, random() * 310, 1, 1);
  const scene = { width, height, dark, ridges, grain: ctx.createPattern(tile, 'repeat') };
  landscapes.set(ctx, scene);
  return scene;
}

function passage(ctx, t, x, y, radius, dark, mobile) {
  const progress = ((t + 7) % 24) / 24;
  const lead = x + radius * ((progress - .315) * (mobile ? 3.8 : 5.6) + .12);
  const alpha = Math.min(1, progress * 9, (1 - progress) * 7);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = dark ? '#f7dbc3' : '#452e29';
  flock.forEach(([dx, dy, scale], i) => {
    // Alternate wingbeats and gliding independently for each bird.
    const phase = t * 1.12 + i * 2.4;
    const flap = Math.sin(t * 10.4 + i * 1.7) * Math.max(0, Math.sin(phase));
    const size = scale * Math.max(5, radius * .059);
    const altitude = -.24 + dy + .15 * Math.sin(t * .37) + .026 * Math.sin(phase);
    ctx.save();
    ctx.translate(lead + radius * dx, y + radius * altitude - (lead - x) * .20);
    ctx.globalAlpha = alpha * (.52 + .38 * scale);
    ctx.rotate(-.12 + .14 * Math.cos(phase));
    ctx.lineWidth = Math.max(1, size * .16);
    ctx.beginPath();
    for (const d of [-1, 1]) {
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(d * size * .42, -size * (.45 + .34 * flap), d * size, -size * (.26 + .69 * flap));
    }
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();
}

function mist(ctx, t, layer, width, height, dark, mobile) {
  for (let j = 0; j < 4; j++) {
    const u = ((t * (.012 + layer * .002) + j * .4 + layer * .31) % 1.6) - .3;
    const wave = Math.sin(13 * u + 4 * layer);
    const altitude = (mobile ? .84 + layer * .046 : .89 + layer * .059 - .31 * u) + .03 * wave;
    ctx.save();
    ctx.translate(u * width, altitude * height);
    ctx.rotate(.06 * wave - (mobile ? 0 : Math.atan(.12 * height / width)));
    ctx.scale(width * .27, height * (.057 + .018 * Math.sin(t * .32 + j)));
    const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    fade.addColorStop(0, dark ? '#ffd3aa47' : '#fff4dc85');
    fade.addColorStop(1, dark ? '#ffd3aa00' : '#fff4dc00');
    ctx.fillStyle = fade;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
}

export function solstice(ctx, width, height, dark, preview, time) {
  const mobile = !preview && width <= 768;
  const { ridges, grain } = landscape(ctx, width, height, dark, mobile);
  const radius = preview ? width * .22 : Math.min(width * .145, height * .19);
  const x = width * (preview ? .58 : mobile ? .5 : .75);
  const y = height * (mobile ? .72 : .45);
  ctx.fillStyle = '#e95932';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  if (!preview) passage(ctx, time, x, y, radius, dark, mobile);

  ridges.forEach(({ color, path }, i) => {
    ctx.save();
    ctx.translate(Math.sin(time * .18) * (i + 1) * Math.min(width * .003, 5), 0);
    ctx.fillStyle = color;
    ctx.fill(path);
    if (!preview && i < ridges.length - 1) {
      ctx.clip(path);
      mist(ctx, time, i, width, height, dark, mobile);
    }
    ctx.restore();
  });
  ctx.fillStyle = grain;
  ctx.fillRect(0, 0, width, height);
}
