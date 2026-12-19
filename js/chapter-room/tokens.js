/**
 * CHAPTER ROOM — DESIGN TOKENS & RUNTIME ENGINE
 * Manages theme switches (Cream Paper vs Night Ink), text scaling,
 * accessible keyboard navigability, and reusable component builders.
 */

(function () {
  'use strict';

  // 1. LocalStorage Keys
  const THEME_STORAGE_KEY = 'cr_theme_preference';
  const FONT_SIZE_STORAGE_KEY = 'cr_font_size_preference';

  // 2. Theme State Manager (Default is Site Dark Theme; Cream is opt-in reading theme)
  function getPreferredTheme() {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved) return saved;
    // Default to site dark theme as mandated by Pass 0
    return 'dark';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-cr-theme', theme);
    if (document.body) document.body.setAttribute('data-cr-theme', theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);

    // Update toggles on page if present
    document.querySelectorAll('[data-cr-theme-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', theme === 'cream');
      const label = btn.querySelector('.cr-theme-label');
      if (label) {
        label.textContent = theme === 'cream' ? 'Night Ink' : 'Cream Paper';
      }
    });
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-cr-theme') || 'dark';
    const next = current === 'cream' ? 'dark' : 'cream';
    applyTheme(next);
  }

  // 3. Font Scaling Manager (Accessibility AA)
  function getFontScale() {
    return parseFloat(localStorage.getItem(FONT_SIZE_STORAGE_KEY) || '1');
  }

  function applyFontScale(scaleDelta) {
    const currentScale = getFontScale();
    const newScale = scaleDelta === 0
      ? 1
      : Math.min(Math.max(Math.round((currentScale + scaleDelta) * 100) / 100, 0.85), 1.35);
    document.documentElement.style.setProperty('--cr-user-font-scale', newScale);
    localStorage.setItem(FONT_SIZE_STORAGE_KEY, newScale.toString());
    return newScale;
  }

  window.CRTokens = {
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    applyFontScale: applyFontScale,
    getFontScale: getFontScale
  };

  // 5. Spoiler Reveal Interactivity
  function initSpoilerReveals() {
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-cr-reveal-spoiler]');
      if (!trigger) return;
      const spoilerBox = trigger.closest('.cr-spoiler-box');
      if (spoilerBox) {
        spoilerBox.classList.add('is-revealed');
        spoilerBox.setAttribute('aria-expanded', 'true');
      }
    });
  }

  // 6. Conversational Reactions Interactivity
  function initReactions() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.cr-reaction-btn');
      if (!btn) return;
      const isReacted = btn.classList.toggle('is-reacted');
      btn.setAttribute('aria-pressed', isReacted);
    });
  }

  function initChristmasSnow() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (document.getElementById('nebula-snow')) return;
    if (window.location.pathname.indexOf('chapter.html') !== -1) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'nebula-snow';
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {
      position: 'fixed',
      inset: '0',
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: '0'
    });
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let flakes = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 18 : width < 1024 ? 32 : 48;
      flakes = Array.from({ length: count }, function () {
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.8 + Math.random() * (width < 640 ? 1.2 : 1.8),
          speed: 0.18 + Math.random() * 0.48,
          drift: -0.12 + Math.random() * 0.24,
          phase: Math.random() * Math.PI * 2,
          opacity: 0.18 + Math.random() * 0.42
        };
      });
    }

    function draw(time) {
      ctx.clearRect(0, 0, width, height);
      flakes.forEach(function (flake) {
        flake.y += flake.speed;
        flake.x += flake.drift + Math.sin(time * 0.00045 + flake.phase) * 0.12;
        if (flake.y > height + 4) {
          flake.y = -4;
          flake.x = Math.random() * width;
        }
        if (flake.x > width + 4) flake.x = -4;
        if (flake.x < -4) flake.x = width + 4;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + flake.opacity + ')';
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    requestAnimationFrame(draw);
  }

  // Initialize on DOM load
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(getPreferredTheme());
    applyFontScale(0);
    initSpoilerReveals();
    initReactions();
    initChristmasSnow();

    document.addEventListener('click', event => {
      const button = event.target.closest('[data-cr-theme-toggle]');
      if (button) toggleTheme();
    });
  });

  // Global Chapter Room Namespace
  window.ChapterRoom = {
    toggleTheme,
    applyTheme,
    applyFontScale,
  };
})();
