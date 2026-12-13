// Immediately load theme to prevent flash
(function () {
    try {
        const params = new URLSearchParams(location.search);
        const designs = ['flux', 'solstice', 'apex', 'lethe', 'umbra'];
        const resolve = name => name === 'signal' ? 'flux' : name === 'folio' ? 'solstice' : name;
        const requested = resolve(params.get('design'));
        const saved = localStorage.getItem('design');
        const design = designs.includes(requested) ? requested : resolve(saved);
        document.documentElement.dataset.design = designs.includes(design) ? design : 'flux';
        if (['cipher', 'entropy', 'relic'].includes(requested)) {
            document.documentElement.dataset.preview = 'geometry';
            document.documentElement.dataset.design = requested;
        }
        const currentTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const theme = currentTheme || (prefersDark ? 'dark' : 'light');
        const bgColor = theme === 'dark' ? '#050505' : '#ffffff';
        
        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.style.backgroundColor = bgColor;
        if (saved !== resolve(saved)) localStorage.setItem('design', resolve(saved));
    } catch (e) {
        // Fallback if localStorage is not available
        document.documentElement.style.backgroundColor = '#ffffff';
    }
})();
