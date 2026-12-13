import { readPreference, savePreference } from './preferences.js';
import { translations } from './translations.js';
import { crossfade, initDesign } from './designs.js';

// Constants
const CONFIG = {
  GITHUB_USERNAME: 'MatiasCarabella',
  // Repository names in display order. Remaining projects keep GitHub's update order.
  FEATURED_PROJECTS: ['self-driving-ai', 'NASCAR-website', 'dealership-ai-chat'],
  SWIPE_THRESHOLD: 20,
  SWIPE_VELOCITY: 0.2,
  SWIPE_MIN_DISTANCE: 50
};

document.addEventListener('DOMContentLoaded', () => {
  initDesign();

  // Set current year in footer
  const yearElement = document.getElementById('year');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // Initialize all features
  initTheme();
  initLanguage();
  initCvDownload();
  initNavPickers();
  initHeroRotation();
  initActiveNavigation();
  initHeroCTA();
  initMobileMenu();
  
  // Fetch Projects (async, non-blocking)
  fetchProjects().catch(error => {
    console.error('Failed to fetch projects:', error);
  });
});

// Theme Logic
function initTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  if (!themeToggle) return;

  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    crossfade(() => document.documentElement.setAttribute('data-theme', newTheme));
    savePreference('theme', newTheme);
  });
}

// GitHub Projects Logic
async function fetchProjects() {
  const projectsGrid = document.getElementById('projects-grid');
  if (!projectsGrid) return;
  
  const apiUrl = `https://api.github.com/users/${CONFIG.GITHUB_USERNAME}/repos?sort=updated&direction=desc&per_page=100`;

  try {
    const response = await fetch(apiUrl);
    if (!response.ok) throw new Error('GitHub API failed');

    const data = await response.json();

    const projects = data.filter(repo => !repo.fork);
    const featured = new Map(CONFIG.FEATURED_PROJECTS.map((name, index) => [name, index]));
    const rank = repo => featured.get(repo.name) ?? featured.size;
    projects.sort((a, b) => rank(a) - rank(b));

    if (projects.length === 0) {
      renderProjectFallback(projectsGrid);
      return;
    }

    const markup = projects.map(createProjectCard).join('');
    projectsGrid.innerHTML = markup;
    const resetCarousel = initCarousel(markup);
    generateFilters(projects, resetCarousel);
    initProjectPreview(projectsGrid);
  } catch (error) {
    console.error('Error fetching repos:', error);
    renderProjectFallback(projectsGrid);
  }
}

function generateFilters(projects, resetCarousel) {
  const filtersContainer = document.querySelector('.projects-filters');
  if (!filtersContainer) return;

  // Count projects by language
  const languageCounts = {};
  projects.forEach(repo => {
    const lang = repo.language;
    if (lang) { // Only count projects with a language (exclude 'Other')
      languageCounts[lang] = (languageCounts[lang] || 0) + 1;
    }
  });

  // Sort languages by count (descending)
  const sortedLanguages = Object.entries(languageCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([lang]) => lang);

  // Get current language for translations
  const currentLang = document.documentElement.getAttribute('lang') || 'en';
  const allText = translations[currentLang]['projects.filter.all'] || 'All';

  // Generate filter buttons HTML
  const filtersHTML = [
    `<button class="filter-btn active" data-filter="all" data-i18n="projects.filter.all">${allText}</button>`,
    ...sortedLanguages.map(lang => 
      `<button class="filter-btn" data-filter="${escapeHtml(lang)}">${escapeHtml(lang)}</button>`
    )
  ].join('');

  filtersContainer.innerHTML = filtersHTML;
  
  const cards = document.querySelectorAll('.project-card');
  filtersContainer.addEventListener('click', event => {
    const button = event.target.closest('.filter-btn');
    if (!button) return;
    const filter = button.dataset.filter;
    for (const option of filtersContainer.children) {
      option.classList.toggle('active', option === button);
    }
    for (const card of cards) {
      card.classList.toggle('hidden', filter !== 'all' && card.dataset.language !== filter);
    }
    resetCarousel();
  });
}

function getLanguageColor(language) {
  const colors = {
    'JavaScript': '#f7df1e', // Yellow
    'TypeScript': '#3178c6', // Blue
    'HTML': '#e34c26', // Orange
    'CSS': '#563d7c', // Purple
    'Java': '#b07219', // Orange/Brown
    'Python': '#3572a5', // Blue
    'C#': '#178600', // Green
    'Vue': '#41b883', // Green
    'React': '#61dafb', // Cyan
    'Shell': '#89e051', // Green
    'Go': '#00add8', // Cyan
    'Rust': '#dea584', // Brown
    'PHP': '#4f5d95', // Purple
    'Ruby': '#701516', // Red
    'C++': '#f34b7d', // Pink
  };
  return colors[language] || '#3b82f6'; // Default primary blue
}

function escapeHtml(text) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return text.replace(/[&<>"']/g, char => entities[char]);
}

function createProjectCard(repo) {
  const langColor = getLanguageColor(repo.language);
  const language = escapeHtml(repo.language || 'Other');
  const copy = translations[document.documentElement.lang];
  
  const escapedName = escapeHtml(repo.name);
  const escapedDesc = escapeHtml(repo.description || '');

  return `
    <a class="project-card" data-language="${language}" href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer">
      <h3 class="project-name">${escapedName}</h3>
      <p class="project-desc">${escapedDesc}</p>
      <div class="project-meta">
        <div class="project-lang">
          <span class="lang-dot" aria-hidden="true" style="--language-color: ${langColor}"></span>
          ${repo.language ? '<span>' + language + '</span>' : '<span data-i18n="projects.language">' + copy['projects.language'] + '</span>'}
        </div>
        ${repo.name === 'portfolio' ? `
          <span class="project-here">
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/>
              <circle cx="12" cy="10" r="2.5"/>
            </svg>
            <span data-i18n="projects.here">${copy['projects.here']}</span>
          </span>` : ''}
      </div>
    </a>
  `;
}

function renderProjectFallback(container) {
  const link = document.createElement('a');
  link.href = 'https://github.com/' + CONFIG.GITHUB_USERNAME + '?tab=repositories';
  link.className = 'project-link';
  link.dataset.i18n = 'projects.unavailable';
  link.textContent = translations[document.documentElement.lang][link.dataset.i18n];
  container.replaceWith(link);
}

function initHeroRotation() {
  const phrases = document.querySelectorAll('.hero-description span');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = Math.floor(Math.random() * phrases.length);
  let timer;

  function showPhrase() {
    phrases.forEach((phrase, index) => phrase.classList.toggle('active', index === current));
  }

  function updateRotation() {
    clearInterval(timer);
    if (!motion.matches) {
      timer = setInterval(() => {
        current = (current + 1) % phrases.length;
        showPhrase();
      }, 7000);
    }
  }

  showPhrase();
  updateRotation();
  motion.addEventListener('change', updateRotation);
}

// Hero CTA and Logo smooth scroll
function initHeroCTA() {
  const ctaButton = document.querySelector('.cta-button');
  const logoButton = document.querySelector('.logo');
  
  if (ctaButton) {
    ctaButton.addEventListener('click', (e) => {
      const href = ctaButton.getAttribute('href');
      if (href.startsWith('#')) {
        e.preventDefault();
        const targetId = href.substring(1);
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
          targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  }

  document.querySelectorAll('.logo, .back-to-top').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      logoButton.focus({ preventScroll: true });
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
    });
  });
}

function initCarousel(markup) {
  const carouselTrack = document.getElementById('carousel-track');
  const carouselDots = document.getElementById('carousel-dots');
  carouselTrack.innerHTML = markup;
  const cards = [...carouselTrack.querySelectorAll('.project-card')];
  let visibleCards;
  let currentIndex;

  function updateCarousel(index) {
    const card = visibleCards[index];
    if (!card) return;
    currentIndex = index;
    // Use the actual spacing so rotation and font-size changes keep the card aligned.
    const offset = visibleCards[0].offsetLeft - card.offsetLeft;
    carouselTrack.style.transform = `translateX(${offset}px)`;
    visibleCards.forEach((item, i) => {
      item.classList.toggle('active', i === index);
      carouselDots.children[i].classList.toggle('active', i === index);
    });
  }

  function resetCarousel() {
    visibleCards = cards.filter(card => !card.classList.contains('hidden'));
    const label = translations[document.documentElement.lang]['projects.go'];
    carouselDots.replaceChildren(...visibleCards.map((_, index) => {
      const dot = document.createElement('button');
      dot.className = 'carousel-dot';
      dot.dataset.index = index;
      dot.setAttribute('aria-label', label + ' ' + (index + 1));
      return dot;
    }));
    updateCarousel(0);
  }

  resetCarousel();
  carouselDots.addEventListener('click', event => {
    const dot = event.target.closest('.carousel-dot');
    if (dot) updateCarousel(Number(dot.dataset.index));
  });
  new ResizeObserver(() => updateCarousel(currentIndex)).observe(carouselTrack);

  // A tap on a partially visible card brings it into view first.
  cards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.detail === 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
      
      // Check if card is hidden
      if (card.classList.contains('hidden')) return;
      
      // Find the visual index among visible cards
      const visualIndex = visibleCards.indexOf(card);
      
      // Only advance if clicking on a non-focused card (side cards)
      if (visualIndex !== -1 && visualIndex !== currentIndex) {
        e.preventDefault();
        updateCarousel(visualIndex);
      }
    });
  });
  
  // Touch/swipe support
  const touchState = {
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    isDragging: false,
    startTime: 0,
    touchedCard: null
  };
  
  carouselTrack.addEventListener('touchstart', (e) => {
    // Check if touch started on a card
    touchState.touchedCard = e.target.closest('.project-card');
    if (!touchState.touchedCard) {
      touchState.isDragging = false;
      return;
    }
    
    touchState.currentX = touchState.startX = e.touches[0].clientX;
    touchState.currentY = touchState.startY = e.touches[0].clientY;
    touchState.startTime = Date.now();
    touchState.isDragging = true;
  });
  
  carouselTrack.addEventListener('touchmove', (e) => {
    if (!touchState.isDragging || !touchState.touchedCard) return;
    touchState.currentX = e.touches[0].clientX;
    touchState.currentY = e.touches[0].clientY;
    
    // Prevent vertical scroll if horizontal swipe is detected
    const diffX = Math.abs(touchState.currentX - touchState.startX);
    const diffY = Math.abs(touchState.currentY - touchState.startY);
    
    if (diffX > diffY && diffX > 10) {
      e.preventDefault();
    }
  }, { passive: false });
  
  carouselTrack.addEventListener('touchend', () => {
    if (!touchState.isDragging || !touchState.touchedCard) {
      touchState.touchedCard = null;
      touchState.isDragging = false;
      return;
    }
    
    touchState.isDragging = false;
    
    const diffX = touchState.startX - touchState.currentX;
    const diffY = Math.abs(touchState.startY - touchState.currentY);
    const timeDiff = Date.now() - touchState.startTime;
    
    // Get visible cards count
    const maxIndex = visibleCards.length - 1;
    
    // Only trigger swipe if horizontal movement is greater than vertical
    // and movement is significant enough
    if (Math.abs(diffX) > diffY && Math.abs(diffX) > CONFIG.SWIPE_THRESHOLD) {
      // Fast swipe (velocity-based)
      const velocity = Math.abs(diffX) / timeDiff;
      
      if (velocity > CONFIG.SWIPE_VELOCITY || Math.abs(diffX) > CONFIG.SWIPE_MIN_DISTANCE) {
        if (diffX > 0 && currentIndex < maxIndex) {
          updateCarousel(currentIndex + 1);
        } else if (diffX < 0 && currentIndex > 0) {
          updateCarousel(currentIndex - 1);
        }
      }
    }
    
    touchState.touchedCard = null;
  });
  return resetCarousel;
}

function initProjectPreview(grid) {
  const wrapper = grid.parentElement;
  const toggle = document.getElementById('projects-toggle');
  const filters = document.querySelector('.projects-filters');
  let expanded = false;

  function render() {
    const cards = [...grid.querySelectorAll('.project-card:not(.hidden)')];
    // The desktop grid has three columns. Measure the third row after text wraps.
    const thirdRow = cards[6];
    const collapsible = thirdRow && grid.offsetWidth > 0;
    const collapsed = collapsible && !expanded;
    wrapper.classList.toggle('collapsed', !!collapsed);
    if (collapsed) {
      wrapper.style.setProperty('--preview-height', `${thirdRow.offsetTop + thirdRow.offsetHeight / 2}px`);
      wrapper.style.setProperty('--fade-height', `${thirdRow.offsetHeight / 2}px`);
    }
    cards.forEach((card, i) => { card.inert = !!collapsed && i >= 6; });
    toggle.hidden = !collapsible;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.dataset.i18n = expanded ? 'projects.less' : 'projects.more';
    toggle.textContent = translations[document.documentElement.lang][toggle.dataset.i18n];
    return thirdRow;
  }

  toggle.addEventListener('click', event => {
    expanded = !expanded;
    const firstNewCard = render();
    if (!expanded) {
      toggle.scrollIntoView({ block: 'nearest' });
    } else if (event.detail === 0) {
      firstNewCard.focus({ preventScroll: true });
    }
  });
  filters.addEventListener('click', event => {
    if (!event.target.closest('.filter-btn')) return;
    expanded = false;
    render();
  });
  new ResizeObserver(render).observe(grid);
  render();
}

// Mobile Menu Logic
function initMobileMenu() {
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const menuClose = document.getElementById('mobile-menu-close');
  const menu = document.getElementById('mobile-menu');
  const overlay = document.getElementById('mobile-menu-overlay');
  
  if (!menuToggle || !menu || !overlay || !menuClose) return;
  
  const mobileLinks = document.querySelectorAll('.mobile-nav-links a');
  
  function openMenu() {
    menu.classList.add('active');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  
  function closeMenu() {
    menu.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }
  
  menuToggle.addEventListener('click', openMenu);
  menuClose.addEventListener('click', closeMenu);
  overlay.addEventListener('click', closeMenu);
  
  // Close menu when clicking a link
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeMenu();
    });
  });
}

// Active Navigation Logic
function initActiveNavigation() {
  const sections = document.querySelectorAll('section[id], main[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  const logo = document.querySelector('.logo');
  const cv = document.getElementById('cv');
  const menuLinks = document.querySelectorAll('.nav-links a, .mobile-nav-links a');

  function updateActiveNav() {
    let current = '';
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= 200) current = section.id;
    }

    // The last section can run out of scroll space before reaching the usual threshold.
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    if (cv && atBottom) {
      current = cv.id;
    }

    logo?.classList.toggle('active', !current);
    menuLinks.forEach(link => {
      const active = link.hash === '#' + current;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  // Smooth scroll for nav links
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href.startsWith('#')) {
        e.preventDefault();
        const targetId = href.substring(1);
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
          targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });


  window.addEventListener('scroll', updateActiveNav);
  window.addEventListener('resize', updateActiveNav);
  new ResizeObserver(updateActiveNav).observe(document.body);
  updateActiveNav();
}

function initLanguage() {
  const saved = readPreference('language');
  setLanguage(Object.hasOwn(translations, saved) ? saved : 'en');
  document.getElementById('language-options').addEventListener('click', event => {
    const option = event.target.closest('button');
    if (option) {
      setLanguage(option.value);
      savePreference('language', option.value);
    }
  });
}

function initNavPickers() {
  const design = document.querySelector('.design-trigger');
  if (!readPreference('design') && !readPreference('designPickerSeen')) {
    design.classList.add('design-halo');
  }
  let current;
  let closeTimer;

  function show(picker) {
    clearTimeout(closeTimer);
    if (picker === current) return;
    if (current) {
      current.querySelector('.picker-options').hidden = true;
      current.querySelector('.picker-trigger').setAttribute('aria-expanded', 'false');
    }
    current = picker;
    if (current) {
      current.querySelector('.picker-options').hidden = false;
      const trigger = current.querySelector('.picker-trigger');
      trigger.setAttribute('aria-expanded', 'true');
      if (trigger === design && design.classList.contains('design-halo')) {
        design.classList.remove('design-halo');
        savePreference('designPickerSeen', '1');
      }
    }
  }

  for (const picker of document.querySelectorAll('.nav-picker')) {
    const trigger = picker.querySelector('.picker-trigger');
    const options = picker.querySelector('.picker-options');

    picker.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') show(picker);
    });
    picker.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse' && current === picker && !options.contains(document.activeElement)) {
        closeTimer = setTimeout(() => show(null), 150);
      }
    });
    trigger.addEventListener('focus', () => {
      if (trigger.matches(':focus-visible')) show(picker);
    });
    trigger.addEventListener('click', event => {
      if (event.detail === 0) {
        show(picker);
        options.querySelector('button').focus();
      } else {
        show(event.pointerType === 'touch' && current === picker ? null : picker);
      }
    });
    picker.addEventListener('focusout', event => {
      if (current === picker && !picker.contains(event.relatedTarget)) show(null);
    });
    options.addEventListener('click', event => {
      if (!event.target.closest('button')) return;
      trigger.focus({ preventScroll: true });
      show(null);
    });
  }

  document.addEventListener('pointerdown', event => {
    if (current && !current.contains(event.target)) show(null);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !current) return;
    if (current.contains(document.activeElement)) current.querySelector('.picker-trigger').focus();
    show(null);
  });
}

function setLanguage(lang) {
  document.documentElement.setAttribute('lang', lang);

  const copy = translations[lang];
  const langToggle = document.getElementById('lang-toggle');
  document.querySelectorAll('#language-options button').forEach(option => {
    const active = option.value === lang;
    option.setAttribute('aria-pressed', String(active));
    if (active) langToggle.setAttribute('aria-label', copy['nav.language'] + ', ' + option.textContent);
  });

  document.title = 'Matías Carabella | ' + copy['hero.subtitle'];
  document.querySelectorAll('[data-i18n-label]').forEach(el => {
    el.setAttribute('aria-label', copy[el.dataset.i18nLabel]);
  });
  document.querySelectorAll('.company-url').forEach(link => {
    const name = link.parentElement.firstChild.textContent.trim();
    link.setAttribute('aria-label', copy['nav.visit'].replace('{name}', name));
  });
  document.querySelectorAll('.carousel-dot').forEach(dot => {
    dot.setAttribute('aria-label', copy['projects.go'] + ' ' + (Number(dot.dataset.index) + 1));
  });

  // Update text content
  const elements = document.querySelectorAll('[data-i18n]');
  elements.forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang] && translations[lang][key]) {
      // These About translations include inline markup.
      if (key === 'about.greeting' || key === 'about.paragraph2' || key === 'about.contact') {
        el.innerHTML = translations[lang][key];
      } else {
        el.textContent = translations[lang][key];
      }
    }
  });

}

function initCvDownload() {
  const root = document.documentElement;
  const link = document.getElementById('cv-download');
  const editions = { lethe: 'Lethe', solstice: 'Solstice', apex: 'Apex', umbra: 'Umbra' };
  function update() {
    const language = root.lang === 'es' ? 'ES' : 'EN';
    const edition = editions[root.dataset.design];
    const suffix = edition ? ` - ${edition}` : '';
    link.href = `${import.meta.env.BASE_URL}cvs/CV - Matías Carabella${suffix} - ${language}.pdf`;
  }
  update();
  new MutationObserver(update).observe(root, { attributeFilter: ['lang', 'data-design'] });
}
