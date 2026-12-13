const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
const star = (x, y, size) => `
  <path fill="currentColor" stroke="none" transform="translate(${x} ${y}) scale(${size / 10})"
    d="M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10Z"/>`;
const birds = '<path d="M-35 -8q7 -2 11 5q4 -7 12 -7M8 -32q9 -2 14 5q6 -8 15 -8M30 8q6 -1 9 4q4 -6 10 -6"/>';
const stripes = '<path d="M-9 5l4 -10M-2 5l4 -10M5 5l4 -10" stroke-width="3"/>';

const dividers = {
  umbra: star(0, 0, 11),
  flux: '<path d="M-5 -6h-5V6h5M5 -6h5V6H5M-2 3h5" stroke-width="1.5"/>',
  apex: stripes,
  lethe: '<path d="M0 -7 7 0 0 7 -7 0Z"/>' + dot(0, 0, 2),
  solstice: '<path d="M-12 1h24M-7 5H5M-3 9h4"/><path d="M-8 0a8 8 0 0 1 16 0" fill="#e95932" stroke="none"/>'
};

function accent(theme, index) {
  if (theme === 'solstice') return birds;
  if (theme === 'apex') return `
    <path d="M-22 -74V74M-25 -74h10M-25 74h10"/>
    ${repeat(21, i => `<path d="M-22 ${i * 6 - 60}h${i % 5 ? 5 : 12}"/>`)}
    ${stripes}`;
  return `<g transform="rotate(${index * 58})">
    <path d="M-30 -56 -15 -8 21 4 9 47 31 63" opacity=".55"/>
    ${dot(-30,-56,2)}${star(-15,-8,8)}${dot(21,4,2.6)}${star(9,47,5)}
    ${dot(31,63,1.5)}${dot(30,-44,1)}${dot(-32,26,1)}
  </g>`;
}

function fragment(theme, index) {
  switch (theme) {
    case 'lethe': return `
      <circle r="144"/><circle r="139"/><circle r="100"/>
      <path d="M0 -139 120 69H-120Z M0 139 120 -69H-120Z M0 -160V160M-160 0H160"/>
      ${repeat(6, i => `<circle transform="rotate(${60 * i})" cy="50" r="50"/>`)}
      ${repeat(72, i => `<path transform="rotate(${5 * i})" d="M0 144v${i % 6 ? 4 : 11}"/>`)}`;
    case 'flux': return repeat(39, i => `<ellipse rx="90" ry="42"
      transform="translate(${Math.sin(i * .13 + index) * 56} ${i * 8 - 152}) rotate(${i * 4})"/>`);
    case 'apex': return `<g transform="rotate(${index % 2 ? 33 : -33})">
      ${repeat(4, i => `<path transform="translate(0 ${i * 8})"
        d="M${-140+i*9} -180v106q0 60 66 60h${105-i*16}q${86+i*7} 0 ${86+i*7} 82v130"/>`)}
      <path stroke-dasharray="8 7" d="M-95 -180v89q0 54 57 54h68q110 0 110 97v140"/>
    </g>`;
    case 'solstice': return `
      ${index % 2 ? '' : '<path d="M-49 8a49 49 0 0 1 98 0" stroke="none" fill="#e95932" opacity=".8"/>'}
      <path d="M-180 8H180M-65 18H40M-24 26H57M-44 35H12M-10 51H5"/>
      <g transform="translate(-56 -68)">${birds}</g>
      ${repeat(3, i => `<path d="M-180 ${72+i*22}q90 ${-90+i*16} 166 0t190 -9"/>`)}`;
  }
}

// Section, vertical position (%), and side. Each drawing stays anchored to
// its section when translations, line wrapping or project filters change.
const fragments = [
  ['about', 60, 'right', fragment],
  ['experience', 62, 'left', fragment],
  ['stack', 43, 'right', fragment],
  ['projects', 56, 'left', fragment]
];
const accents = [
  ['about', 55, 'right', accent],
  ['experience', 32, 'left', accent],
  ['experience', 84, 'right', accent],
  ['stack', 62, 'left', accent],
  ['projects', 42, 'right', accent]
];
const mixed = [
  ['about', 60, 'right', fragment],
  ['experience', 32, 'left', accent],
  ['experience', 84, 'right', accent],
  ['stack', 43, 'left', fragment],
  ['projects', 42, 'right', accent]
];
const layouts = { umbra: accents, lethe: fragments, flux: fragments, solstice: mixed, apex: mixed };

function svg(content, radius, name) {
  return `<svg class="${name}" aria-hidden="true" focusable="false"
    viewBox="${-radius} ${-radius} ${radius * 2} ${radius * 2}"
    fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round">
    ${content}</svg>`;
}

export function renderOrnaments(theme) {
  document.querySelectorAll('.margin-art, .cv-emblem').forEach(el => el.remove());
  document.getElementById('cv').insertAdjacentHTML('beforeend', svg(dividers[theme], 16, 'cv-emblem'));
  layouts[theme].forEach(([id, top, side, draw], i) => {
    const small = draw === accent;
    const layer = document.createElement('div');
    layer.className = 'margin-art ' + side;
    layer.setAttribute('aria-hidden', 'true');
    layer.style.setProperty('--art-y', top + '%');
    layer.innerHTML = svg(draw(theme, i), small ? 85 : 220, small ? 'accent' : 'fragment');
    document.getElementById(id).append(layer);
  });
}
