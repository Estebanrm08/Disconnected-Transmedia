/**
 * DISCONNECTED — script.js
 * Apple-style animations · Scroll reveal · Parallax · Scale effects
 */

'use strict';

(function initLoadingScreen() {
  const screen = document.getElementById('loading-screen');
  if (!screen) return;

  const MIN_DISPLAY = 2000;
  const start = Date.now();

  function dismissLoader() {
    const elapsed = Date.now() - start;
    const remaining = Math.max(0, MIN_DISPLAY - elapsed);

    setTimeout(() => {
      screen.classList.add('hidden');
      document.body.classList.add('loaded');
    }, remaining);
  }

  if (document.readyState === 'complete') {
    dismissLoader();
  } else {
    window.addEventListener('load', dismissLoader, { once: true });
    setTimeout(dismissLoader, 4000);
  }
})();

(function initCursorGlow() {
  const glow = document.getElementById('cursor-glow');
  const dot = document.getElementById('cursor-dot');
  if ((!glow || !dot) || window.matchMedia('(pointer: coarse)').matches) return;

  let mx = -500, my = -500;
  let cx = -500, cy = -500;
  let dx = -500, dy = -500;

  function lerp(a, b, t) { return a + (b - a) * t; }

  function animate() {
    cx = lerp(cx, mx, 0.12);
    cy = lerp(cy, my, 0.12);
    dx = lerp(dx, mx, 0.25);
    dy = lerp(dy, my, 0.25);
    
    if (glow) glow.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    if (dot) dot.style.transform = `translate(${dx}px, ${dy}px) translate(-50%, -50%)`;
    
    requestAnimationFrame(animate);
  }

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
  });

  const interactive = 'a, button, .char-card, .tm-card, .btn, .nav-link, .stat-card';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactive)) {
      if (glow) { glow.style.width = '400px'; glow.style.height = '400px'; glow.style.opacity = '1.2'; }
      if (dot) { dot.style.width = '10px'; dot.style.height = '10px'; }
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(interactive)) {
      if (glow) { glow.style.width = '280px'; glow.style.height = '280px'; glow.style.opacity = '1'; }
      if (dot) { dot.style.width = '6px'; dot.style.height = '6px'; }
    }
  });

  animate();
})();

(function initGrain() {
  const canvas = document.getElementById('grain-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let animFrame;
  let lastTime = 0;
  const FPS = 18;
  const FRAME_MS = 1000 / FPS;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function renderGrain(timestamp) {
    if (timestamp - lastTime < FRAME_MS) {
      animFrame = requestAnimationFrame(renderGrain);
      return;
    }
    lastTime = timestamp;

    const w = canvas.width;
    const h = canvas.height;

    const tileSize = 256;
    const offscreen = document.createElement('canvas');
    offscreen.width = tileSize;
    offscreen.height = tileSize;
    const octx = offscreen.getContext('2d');

    const imgData = octx.createImageData(tileSize, tileSize);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const v = Math.random() > 0.5 ? 255 : 0;
      data[i] = v;
      data[i+1] = v;
      data[i+2] = v;
      data[i+3] = Math.floor(Math.random() * 20);
    }
    octx.putImageData(imgData, 0, 0);

    ctx.clearRect(0, 0, w, h);
    const pat = ctx.createPattern(offscreen, 'repeat');
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, w, h);

    animFrame = requestAnimationFrame(renderGrain);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  animFrame = requestAnimationFrame(renderGrain);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animFrame);
    } else {
      animFrame = requestAnimationFrame(renderGrain);
    }
  });
})();

(function initNav() {
  const nav = document.getElementById('main-nav');
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('mobile-menu');
  const mLinks = menu ? menu.querySelectorAll('.mobile-link') : [];

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    requestAnimationFrame(() => {
      if (nav) nav.classList.toggle('scrolled', window.scrollY > 60);
      ticking = false;
    });
    ticking = true;
  }, { passive: true });

  function openMenu() {
    if (!menu || !toggle) return;
    menu.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    if (!menu || !toggle) return;
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (toggle) {
    toggle.addEventListener('click', () => {
      const isOpen = menu && menu.classList.contains('open');
      isOpen ? closeMenu() : openMenu();
    });
  }

  mLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu && menu.classList.contains('open')) closeMenu();
  });
})();

(function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal-fade-up, .reveal-fade-in, .reveal-scale-in');
  if (!elements.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    elements.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    threshold: 0.1,
    rootMargin: '0px 0px -60px 0px'
  });

  elements.forEach(el => observer.observe(el));
})();

(function initCounters() {
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');
  if (!statNumbers.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function countUp(el, target, duration) {
    if (prefersReducedMotion) { el.textContent = target; return; }

    const start = performance.now();
    function update(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.target, 10);
        countUp(entry.target, target, 1200);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(el => observer.observe(el));
})();

(function initSmoothScroll() {
  const NAV_HEIGHT = 80;

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

(function initGlitchText() {
  const CHARS = '█▓▒░╬╪╫╩╦═║│┤├┼▀▄■□▪▫';
  const glitchEls = document.querySelectorAll('.glitch[data-text], .glitch-subtle[data-text]');

  if (!glitchEls.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function corruptElement(el) {
    const original = el.dataset.text || el.textContent;
    const chars = original.split('');
    const corruptCount = Math.floor(Math.random() * 3) + 1;

    const positions = [];
    while (positions.length < corruptCount) {
      const idx = Math.floor(Math.random() * chars.length);
      if (!positions.includes(idx)) positions.push(idx);
    }

    const corrupted = chars.map((c, i) =>
      positions.includes(i) ? CHARS[Math.floor(Math.random() * CHARS.length)] : c
    );

    el.textContent = corrupted.join('');

    setTimeout(() => {
      el.textContent = original;
    }, 80 + Math.random() * 120);
  }

  function scheduleGlitch() {
    const delay = 3000 + Math.random() * 6000;
    setTimeout(() => {
      const el = glitchEls[Math.floor(Math.random() * glitchEls.length)];
      if (el) corruptElement(el);
      scheduleGlitch();
    }, delay);
  }

  scheduleGlitch();
})();

(function initStaggerDelay() {
  const grids = document.querySelectorAll('.characters-grid, .transmedia-grid');

  grids.forEach(grid => {
    const children = grid.querySelectorAll('.reveal-fade-up');
    children.forEach((child, i) => {
      child.style.transitionDelay = `${i * 60}ms`;
    });
  });
})();

(function initCardStatusEffect() {
  const statusEls = document.querySelectorAll('.char-status:not(.blink)');
  if (!statusEls.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const feedPhrases = ['MONITORING', 'SCANNING', 'ANALYZING', 'TRACKING', 'PROCESSING'];

  statusEls.forEach(el => {
    const original = el.textContent;

    el.closest('.char-card').addEventListener('mouseenter', () => {
      let i = 0;
      el._interval = setInterval(() => {
        el.textContent = feedPhrases[i % feedPhrases.length];
        i++;
        if (i > feedPhrases.length) {
          clearInterval(el._interval);
          el.textContent = original;
        }
      }, 130);
    });

    el.closest('.char-card').addEventListener('mouseleave', () => {
      clearInterval(el._interval);
      el.textContent = original;
    });
  });
})();

(function initHeroParallax() {
  const hero = document.getElementById('hero');
  if (!hero) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const title = hero.querySelector('.hero-title');
    const orbs = hero.querySelectorAll('.hero-glow-orb');
    
    if (title) {
      title.style.transform = `translateY(${scrolled * 0.15}px)`;
    }
    
    orbs.forEach((orb, i) => {
      const speed = i === 0 ? 0.3 : 0.2;
      orb.style.transform = `translateY(${scrolled * speed}px)`;
    });
  });
})();

// Add scale effect on scroll for stat cards
(function initScaleOnScroll() {
  const statCards = document.querySelectorAll('.stat-card');
  if (!statCards.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.transform = 'scale(1)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  statCards.forEach(card => {
    card.style.transform = 'scale(0.96)';
    card.style.transition = 'transform 0.5s var(--ease-spring)';
    observer.observe(card);
  });
})();

console.log(
  '%c DISCONNECTED %c @RealSinFiltro ',
  'background:#030508;color:#00d4ff;font-family:monospace;font-size:14px;padding:4px 8px;border:1px solid #00d4ff;border-radius:4px;',
  'background:#030508;color:#3d6080;font-family:monospace;font-size:12px;padding:4px 8px;border-radius:4px;'
);
console.log('%c Not everything is what it seems.', 'color:#7fa8c4;font-style:italic;font-family:monospace;');