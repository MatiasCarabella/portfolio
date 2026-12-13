// Set the initial palette before styles load, even when storage is disabled.
(function () {
  const root = document.documentElement;
  const designs = ['flux', 'solstice', 'apex', 'lethe', 'umbra'];
  const resolve = name => name === 'signal' ? 'flux' : name === 'folio' ? 'solstice' : name;
  const requested = resolve(new URLSearchParams(location.search).get('design'));
  let saved, theme;
  try {
    saved = resolve(localStorage.getItem('design'));
    theme = localStorage.getItem('theme');
  } catch {
    // Direct links and system preferences still work without saved settings.
  }
  const design = designs.includes(requested) ? requested : saved;
  root.dataset.design = designs.includes(design) ? design : 'flux';
  if (theme !== 'light' && theme !== 'dark') {
    theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  root.dataset.theme = theme;
  root.style.backgroundColor = theme === 'dark' ? '#050505' : '#ffffff';
})();
