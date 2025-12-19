'use strict';

const THEME_STORAGE_KEY = 'medenine-theme';

const formatNumber = (value, decimals) =>
  new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);

document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const themeToggle = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('primary-navigation');
  const progressBar = document.querySelector('.progress-indicator');
  const hero = document.querySelector('.hero');

  initTheme(body, themeToggle, themeLabel);
  initNavigation(navToggle, navLinks);
  initScrollEffects(progressBar, hero);
  initRevealAnimations();
  initCounters();
});

function initTheme(body, toggle, label) {
  if (!body || !toggle) {
    return;
  }

  const applyTheme = (mode) => {
    body.dataset.theme = mode;
    localStorage.setItem(THEME_STORAGE_KEY, mode);
    toggle.setAttribute('aria-pressed', mode === 'dark');
    if (label) {
      label.textContent = mode === 'dark' ? 'Dark Mode' : 'Light Mode';
    }
  };

  const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(storedTheme || (prefersDark ? 'dark' : 'light'));

  toggle.addEventListener('click', () => {
    const nextTheme = body.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
  });

}

function initNavigation(toggle, links) {
  if (!toggle || !links) {
    return;
  }

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    links.classList.toggle('open', !expanded);
  });

  links.addEventListener('click', (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

function initScrollEffects(progressBar, hero) {
  if (!progressBar && !hero) {
    return;
  }

  const updateScrollState = () => {
    if (progressBar) {
      const scrollY = window.scrollY;
      const docHeight = document.body.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
      progressBar.style.width = `${progress}%`;
    }

    if (hero) {
      const offset = window.scrollY * 0.2;
      hero.style.backgroundPosition = `center calc(50% + ${offset}px)`;
    }
  };

  updateScrollState();

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateScrollState();
        ticking = false;
      });
      ticking = true;
    }
  });
}

function initRevealAnimations() {
  const elements = document.querySelectorAll('[data-animate]');
  if (!elements.length) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.2,
      rootMargin: '0px 0px -60px 0px',
    }
  );

  elements.forEach((element) => observer.observe(element));
}

function initCounters() {
  const counters = document.querySelectorAll('[data-counter]');
  if (!counters.length) {
    return;
  }

  const startCounter = (counter) => {
    const target = parseFloat(counter.dataset.target || '0');
    const decimals = parseInt(counter.dataset.decimals || '0', 10);
    const suffix = counter.dataset.suffix ? counter.dataset.suffix.trim() : '';
    const duration = 1800;
    let startTime;

    const step = (timestamp) => {
      if (!startTime) {
        startTime = timestamp;
      }
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const currentValue = target * progress;
      const formattedValue = formatNumber(currentValue, decimals);
      counter.textContent = suffix ? `${formattedValue} ${suffix}` : formattedValue;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          startCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((counter) => counterObserver.observe(counter));
}
