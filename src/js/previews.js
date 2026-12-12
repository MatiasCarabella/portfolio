const tau = Math.PI * 2;

function signal(ctx, width, height, dark) {
  const mobile = width <= 768;
  const size = mobile ? Math.min(width * 0.8, height * 0.37) : Math.min(width * 0.48, height * 0.74);
  ctx.translate(width * (mobile ? 0.5 : 0.73), height * (mobile ? 0.73 : 0.52));
  ctx.scale(size / 8, size / 8);
  ctx.rotate(-0.35);

  // Sweep a circular cross section around a trefoil, painting the far rings first.
  function point(t) {
    return [Math.sin(t) + 2 * Math.sin(2 * t), Math.cos(t) - 2 * Math.cos(2 * t), -Math.sin(3 * t)];
  }

  const rings = [];
  for (let i = 0; i < 230; i++) {
    const t = tau * i / 230;
    const [x, y, z] = point(t);
    const next = point(t + 0.001);
    const angle = Math.atan2(next[1] - y, next[0] - x);
    const tilt = (next[2] - z) / Math.hypot(next[0] - x, next[1] - y, next[2] - z);
    rings.push({ x, y, z, angle, tilt });
  }
  ctx.lineWidth = 8 / size;
  for (const { x, y, z, angle, tilt } of rings.sort((a, b) => a.z - b.z)) {
    ctx.beginPath();
    ctx.ellipse(x, y, 0.86 * Math.abs(tilt), 0.86, angle, 0, tau);
    ctx.fillStyle = dark ? '#081817' : '#edfaf6';
    ctx.fill();
    ctx.strokeStyle = dark ? `hsl(${166 + y * 7} 85% ${57 + z * 18}%)` : '#087e71';
    ctx.stroke();
  }
}

function folio(ctx, width, height, dark) {
  const mobile = width <= 768;
  const radius = Math.min(width * 0.145, height * 0.19);
  ctx.fillStyle = '#e95932';
  ctx.beginPath();
  ctx.arc(width * 0.75, height * (mobile ? 0.72 : 0.45), radius, 0, tau);
  ctx.fill();

  // Layers of ridgelines with progressively finer variations.
  const colors = dark ? ['#925d47', '#774435', '#4f3631', '#322928', '#18191b']
    : ['#e0b98c', '#c38c63', '#996550', '#60433d', '#30282a'];
  colors.forEach((color, layer) => {
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x++) {
      const u = x / width;
      let ridge = 0;
      for (let n = 1; n <= 512; n *= 2) {
        ridge += Math.sin(u * n * 9 + layer * 41 + n) / Math.pow(n, 0.84);
      }
      const baseline = mobile ? 0.79 + layer * 0.046 : 0.83 + layer * 0.059 - 0.31 * u;
      ctx.lineTo(x, height * (baseline + ridge * (mobile ? 0.028 : 0.055)));
    }
    ctx.lineTo(width, height);
    ctx.fillStyle = color;
    ctx.fill();
  });

  let seed = 7;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }
  ctx.fillStyle = dark ? '#ffffff0c' : '#23120c0e';
  for (let i = 0; i < width * height / 6; i++) {
    ctx.fillRect(random() * width, random() * height, 1, 1);
  }
}

function prism(ctx, width, height, dark) {
  const mobile = width <= 768;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(width / 2, height * 0.5);
    ctx.scale(side, side);
    for (let i = 0; i < 155; i++) {
      const t = i / 154;
      ctx.beginPath();
      ctx.moveTo(-width * 0.65, height * (0.38 + t * 0.4));
      ctx.bezierCurveTo(
        width * (0.5 - t), height * (0.14 + t * 0.68),
        width * (mobile ? 0.62 : 0.36), height * (0.56 - t * 0.23),
        width * 0.56, -height * (mobile ? 0.01 : 0.54 - t * 0.63)
      );
      ctx.strokeStyle = `hsla(${202 + t * 85}, 94%, ${dark ? 68 : 57}%, 0.55)`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function initPreview() {
  const designs = new Map([['signal', signal], ['folio', folio], ['prism', prism]]);
  const requested = new URLSearchParams(location.search).get('design');
  const design = designs.has(requested) ? requested : 'original';
  const link = document.querySelector(`.previews a[href="?design=${design}"]`);
  link.setAttribute('aria-current', 'page');
  if (design === 'original') return false;

  const root = document.documentElement;
  root.dataset.design = design;
  root.dataset.theme = design === 'signal' ? 'dark' : 'light';
  const canvas = document.getElementById('artwork');
  function draw() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    const ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    designs.get(design)(ctx, width, height, root.dataset.theme === 'dark');
  }
  new ResizeObserver(draw).observe(canvas);
  new MutationObserver(draw).observe(root, { attributeFilter: ['data-theme'] });
  return true;
}
