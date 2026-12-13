import { apex } from './motorsport.js';
import { cipher, entropy, relic, lethe, marble } from './geometry.js';

const tau = Math.PI * 2;
const fluxLapSeconds = 300;

// Invert the trefoil's arc length once so rings travel evenly through every bend.
const samples = 2048;
const distances = new Float64Array(samples + 1);
for (let i = 1; i <= samples; i++) {
  const t = tau * (i - .5) / samples;
  const c = Math.cos(3 * t);
  distances[i] = distances[i - 1] + Math.sqrt(17 + 8 * c + 9 * c * c);
}

function knotAngle(fraction) {
  const distance = fraction * distances[samples];
  let lo = 0, hi = samples;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (distances[mid] <= distance) lo = mid;
    else hi = mid;
  }
  return tau * (lo + (distance - distances[lo]) / (distances[hi] - distances[lo])) / samples;
}

function flux(ctx, width, height, dark, preview, time) {
  const mobile = width <= 768;
  let size = mobile ? Math.min(width * 0.8, height * 0.37) : Math.min(width * 0.48, height * 0.74);
  if (preview) {
    size = height * 0.78;
    ctx.translate(width / 2, height / 2);
  } else {
    ctx.translate(width * (mobile ? 0.5 : 0.73), height * (mobile ? 0.73 : 0.52));
  }
  ctx.scale(size / 8, size / 8);
  ctx.rotate(-0.35);

  // Sweep a circular cross section around a trefoil, painting the far rings first.
  function point(t) {
    const x = Math.sin(t) + 2 * Math.sin(2 * t);
    const y = Math.cos(t) - 2 * Math.cos(2 * t);
    const z = -Math.sin(3 * t);
    return [x, y, z];
  }

  const rings = [];
  const ringCount = preview ? 62 : 230;
  const radius = .86;
  for (let i = 0; i < ringCount; i++) {
    const t = knotAngle((i / ringCount + time / fluxLapSeconds) % 1);
    const [x, y, z] = point(t);
    const next = point(t + 0.001);
    const angle = Math.atan2(next[1] - y, next[0] - x);
    const tilt = (next[2] - z) / Math.hypot(next[0] - x, next[1] - y, next[2] - z);
    rings.push({ x, y, z, angle, tilt });
  }
  ctx.lineWidth = 8 / size;
  for (const { x, y, z, angle, tilt } of rings.sort((a, b) => a.z - b.z)) {
    ctx.beginPath();
    ctx.ellipse(x, y, radius * Math.abs(tilt), radius, angle, 0, tau);
    ctx.fillStyle = dark ? '#081817' : '#edfaf6';
    ctx.fill();
    ctx.strokeStyle = dark ? `hsl(${166 + y * 7} 85% ${57 + Math.tanh(z) * 21}%)` : '#087e71';
    ctx.stroke();
  }
}

function solstice(ctx, width, height, dark, preview) {
  const mobile = !preview && width <= 768;
  const radius = preview ? width * 0.22 : Math.min(width * 0.145, height * 0.19);
  ctx.fillStyle = '#e95932';
  ctx.beginPath();
  ctx.arc(width * (preview ? 0.58 : 0.75), height * (mobile ? 0.72 : 0.45), radius, 0, tau);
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

const renderers = { flux, solstice, apex, cipher, entropy, relic, lethe };

function draw(canvas, design, preview = false, time = 0) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio, 2);
  if (!width || !height) return;
  if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
  if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.scale(ratio, ratio);
  const dark = preview && document.documentElement.dataset.preview === 'geometry'
    ? design !== 'relic'
    : document.documentElement.dataset.theme === 'dark';
  renderers[design](ctx, width, height, dark, preview, time);
  ctx.restore();
}

export function crossfade(update) {
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.startViewTransition(update);
  } else {
    update();
  }
}

export function initDesign() {
  const root = document.documentElement;
  const picker = document.getElementById('design-picker');
  const canvas = document.getElementById('artwork');
  if (root.dataset.preview) {
    const names = ['Cipher', 'Entropy', 'Relic'];
    picker.replaceChildren(...names.map(name => {
      const option = document.createElement('button');
      option.value = name.toLowerCase();
      option.setAttribute('aria-label', name);
      option.append(document.createElement('canvas'));
      return option;
    }));
  }
  const options = picker.querySelectorAll('button');

  function renderPicker() {
    if (picker.hidden) return;
    if (!root.dataset.preview) loadMarble();
    for (const option of options) {
      option.setAttribute('aria-pressed', option.value === root.dataset.design);
      draw(option.querySelector('canvas'), option.value, true);
    }
  }

  new ResizeObserver(renderPicker).observe(picker);
  picker.addEventListener('click', event => {
    const option = event.target.closest('button');
    if (!option || option.value === root.dataset.design) return;
    crossfade(() => {
      root.dataset.design = option.value;
    });
    const url = new URL(location.href);
    if (url.searchParams.has('design')) {
      url.searchParams.set('design', option.value);
      history.replaceState(history.state, '', url);
    }
    if (!root.dataset.preview) localStorage.setItem('design', option.value);
  });

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = true;
  let frame, lastDraw = 0;
  function animate(now) {
    const fps = root.dataset.design === 'flux' ? 60 : 30;
    if (now - lastDraw >= 1000 / fps - 1) {
      draw(canvas, root.dataset.design, false, now / 1000);
      lastDraw = now;
    }
    frame = requestAnimationFrame(animate);
  }
  function drawHero() {
    cancelAnimationFrame(frame);
    if (root.dataset.design === 'lethe') loadMarble();
    const selected = root.dataset.design;
    const moving = !motion.matches && selected !== 'solstice';
    draw(canvas, selected, false, moving ? performance.now() / 1000 : 0);
    if (visible && moving) {
      frame = requestAnimationFrame(animate);
    }
  }
  function loadMarble() {
    if (!marble.src) marble.src = import.meta.env.BASE_URL + 'lethe.webp';
  }
  marble.addEventListener('load', () => {
    if (root.dataset.design === 'lethe') drawHero();
    renderPicker();
  });
  motion.addEventListener('change', drawHero);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    drawHero();
  }).observe(canvas);
  new ResizeObserver(drawHero).observe(canvas);
  new MutationObserver(() => {
    drawHero();
    renderPicker();
  }).observe(root, { attributeFilter: ['data-theme', 'data-design'] });
}
