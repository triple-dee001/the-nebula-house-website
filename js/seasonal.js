/* ==========================================================================
   THE NEBULA HOUSE — Seasonal Winter & New Year 2027 Engine
   - Always-on monochrome snowfall (respects prefers-reduced-motion)
   - Minimalist reindeer & sleigh silhouette gliding across the night sky
   - Date-aware 2027 countdown (Dec 31, 2026) -> Happy New Year 2027 (Jan 1+)
   - Subtle monochrome/champagne fireworks at midnight & on Jan 1, 2027
   ========================================================================== */

(function () {
  'use strict';

  const TARGET_NEW_YEAR = new Date(2027, 0, 1, 0, 0, 0, 0); // Jan 1, 2027 00:00:00 local
  const SEASON_END = new Date(2027, 0, 10, 0, 0, 0, 0); // Active through Jan 9, 2027

  function initSeasonalExperience() {
    const now = new Date();
    if (now >= SEASON_END) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    mountNewYearBanner(now);
    updateFooterYear(now);

    if (!prefersReducedMotion) {
      mountSnowAndFireworksCanvas();
      mountReindeerSleigh();
    }
  }

  /* --- 1. Date-Aware New Year 2027 Banner --- */
  function mountNewYearBanner(initialNow) {
    if (document.getElementById('nh-newyear-banner')) return;

    const banner = document.createElement('div');
    banner.id = 'nh-newyear-banner';
    banner.className = 'nh-ny-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Seasonal New Year 2027 notice');

    banner.innerHTML = `
      <div class="nh-ny-banner__inner">
        <span class="nh-ny-banner__star" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 1.5l2.35 7.15L21.5 11l-7.15 2.35L12 20.5l-2.35-7.15L2.5 11l7.15-2.35L12 1.5z"/>
          </svg>
        </span>
        <span class="nh-ny-banner__label" id="nh-ny-banner-label"></span>
        <span class="nh-ny-banner__countdown" id="nh-ny-banner-countdown"></span>
      </div>
    `;

    document.body.insertBefore(banner, document.body.firstChild);

    const labelEl = document.getElementById('nh-ny-banner-label');
    const countdownEl = document.getElementById('nh-ny-banner-countdown');
    let celebratedMidnight = initialNow >= TARGET_NEW_YEAR;

    function updateNavOffset() {
      const existingAnnouncement = document.getElementById('nebula-announcement');
      const nyBottom = banner ? Math.max(0, banner.getBoundingClientRect().bottom) : 0;
      const annBottom = existingAnnouncement
        ? Math.max(0, existingAnnouncement.getBoundingClientRect().bottom)
        : 0;
      const offset = Math.max(nyBottom, annBottom);
      document.documentElement.style.setProperty('--nh-nav-top', `${offset}px`);
    }

    function renderBannerState() {
      const current = new Date();
      const diffMs = TARGET_NEW_YEAR.getTime() - current.getTime();

      if (diffMs > 0) {
        const totalSeconds = Math.floor(diffMs / 1000);
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor((totalSeconds % 86400) / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        const pad = (n) => String(n).padStart(2, '0');
        const timeStr = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

        if (days === 0) {
          labelEl.innerHTML = 'Tomorrow is <strong>Happy New Year 2027</strong> &mdash; a new chapter begins in';
        } else {
          labelEl.innerHTML = `<strong>New Year 2027</strong> arrives in ${days}d`;
        }
        countdownEl.textContent = timeStr;
        banner.classList.remove('nh-ny-banner--celebrate');
      } else {
        labelEl.innerHTML =
          '<strong>Happy New Year 2027</strong> &mdash; Welcome to a new chapter at The Nebula House';
        countdownEl.textContent = '2027';
        banner.classList.add('nh-ny-banner--celebrate');

        if (!celebratedMidnight) {
          celebratedMidnight = true;
          updateFooterYear(current);
          window.dispatchEvent(new CustomEvent('nh:newyear2027'));
        }
      }
    }

    renderBannerState();
    updateNavOffset();

    const timer = window.setInterval(() => {
      renderBannerState();
    }, 1000);

    window.addEventListener('scroll', updateNavOffset, { passive: true });
    window.addEventListener('resize', updateNavOffset, { passive: true });
    window.addEventListener('beforeunload', () => window.clearInterval(timer), { once: true });
  }

  /* --- 2. Dynamic Footer Copyright Year --- */
  function updateFooterYear(now) {
    if (now < TARGET_NEW_YEAR) return;
    const footerBottoms = document.querySelectorAll('.footer__bottom p');
    footerBottoms.forEach((p) => {
      if (p.textContent && p.textContent.includes('2026')) {
        p.textContent = p.textContent.replace('2026', '2027');
      }
    });
  }

  /* --- 3. Monochrome Snowfall & New Year Midnight Fireworks Canvas --- */
  function mountSnowAndFireworksCanvas() {
    if (document.querySelector('.nh-seasonal-canvas')) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'nh-seasonal-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let flakes = [];
    let fireworks = [];
    let rafId = null;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedFlakes();
    }

    function seedFlakes() {
      const isMobile = width < 768;
      const count = isMobile ? 42 : 82;
      flakes = Array.from({ length: count }, () => {
        const isNear = Math.random() > 0.72;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: isNear ? 1.8 + Math.random() * 1.8 : 0.7 + Math.random() * 1.1,
          vy: isNear ? 0.65 + Math.random() * 0.55 : 0.28 + Math.random() * 0.35,
          vx: (Math.random() - 0.5) * 0.22,
          swayAmp: isNear ? 0.35 + Math.random() * 0.35 : 0.15 + Math.random() * 0.2,
          swayFreq: 0.008 + Math.random() * 0.012,
          phase: Math.random() * Math.PI * 2,
          alpha: isNear ? 0.38 + Math.random() * 0.34 : 0.16 + Math.random() * 0.24,
          warm: Math.random() > 0.65,
        };
      });
    }

    function spawnFireworkBurst(cx, cy) {
      const sparks = 34;
      for (let i = 0; i < sparks; i++) {
        const angle = (Math.PI * 2 * i) / sparks + (Math.random() - 0.5) * 0.15;
        const speed = 1.4 + Math.random() * 2.8;
        fireworks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.012 + Math.random() * 0.01,
          r: 1.1 + Math.random() * 1.4,
          warm: Math.random() > 0.35,
        });
      }
    }

    function triggerCelebrationSalvo() {
      const bursts = [0, 420, 900, 1450];
      bursts.forEach((delay) => {
        window.setTimeout(() => {
          const cx = width * (0.18 + Math.random() * 0.64);
          const cy = height * (0.16 + Math.random() * 0.28);
          spawnFireworkBurst(cx, cy);
        }, delay);
      });
    }

    // Gentle celebratory fireworks on Jan 1, 2027 arrival or page load on Jan 1
    const now = new Date();
    if (now >= TARGET_NEW_YEAR && now.getMonth() === 0 && now.getDate() <= 2) {
      window.setTimeout(triggerCelebrationSalvo, 900);
    }
    window.addEventListener('nh:newyear2027', triggerCelebrationSalvo);

    function tick() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += f.swayFreq;
        f.x += f.vx + Math.sin(f.phase) * f.swayAmp;
        f.y += f.vy;

        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.warm
          ? `rgba(246, 238, 222, ${f.alpha})`
          : `rgba(255, 255, 255, ${f.alpha})`;
        ctx.fill();
      }

      for (let i = fireworks.length - 1; i >= 0; i--) {
        const p = fireworks[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.032; // gentle gravity
        p.vx *= 0.985;
        p.life -= p.decay;

        if (p.life <= 0) {
          fireworks.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.warm
          ? `rgba(246, 234, 200, ${p.life * 0.85})`
          : `rgba(255, 255, 255, ${p.life * 0.8})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    });

    window.addEventListener('resize', resize, { passive: true });
    resize();
    rafId = window.requestAnimationFrame(tick);
  }

  /* --- 4. Minimalist Reindeer & Sleigh Silhouette --- */
  function mountReindeerSleigh() {
    if (document.querySelector('.nh-sleigh-layer')) return;

    const layer = document.createElement('div');
    layer.className = 'nh-sleigh-layer';
    layer.setAttribute('aria-hidden', 'true');

    // Monochrome silhouette: Sleigh + 3 leaping reindeer + subtle stardust reins
    layer.innerHTML = `
      <svg class="nh-sleigh" viewBox="0 0 360 95" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Reins -->
        <path d="M98 54 C145 50, 195 45, 315 34" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.48" stroke-dasharray="2 2"/>
        <!-- Sleigh -->
        <g fill="currentColor">
          <path d="M20 66 C26 76, 84 78, 96 66 L102 62 C99 72, 85 80, 22 78 C14 78, 12 72, 16 66 Z"/>
          <path d="M26 65 L32 42 C38 44, 48 48, 60 52 L84 52 C88 46, 94 44, 98 46 L90 65 Z"/>
          <!-- Gift silhouettes & Santa figure -->
          <circle cx="52" cy="40" r="5.5"/>
          <path d="M44 52 C44 45, 60 45, 60 52 Z"/>
          <path d="M48 35 L54 29 L57 36 Z"/>
          <rect x="64" y="42" width="9" height="10" rx="1"/>
          <rect x="74" y="45" width="7" height="7" rx="1"/>
        </g>
        <!-- Reindeer 1 (Back) -->
        <g transform="translate(132, 28)" fill="currentColor">
          <path d="M8 22 C14 18, 26 18, 32 22 L38 14 L42 15 L37 25 L43 32 L40 34 L33 27 L18 28 L10 36 L7 34 L13 26 L4 27 L3 24 Z"/>
          <path d="M36 14 L34 6 M36 10 L39 7 M39 14 L42 7 M41 11 L44 9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
        </g>
        <!-- Reindeer 2 (Middle) -->
        <g transform="translate(202, 20)" fill="currentColor">
          <path d="M8 22 C14 18, 26 18, 32 22 L38 14 L42 15 L37 25 L43 32 L40 34 L33 27 L18 28 L10 36 L7 34 L13 26 L4 27 L3 24 Z"/>
          <path d="M36 14 L34 6 M36 10 L39 7 M39 14 L42 7 M41 11 L44 9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
        </g>
        <!-- Reindeer 3 (Lead) -->
        <g transform="translate(274, 12)" fill="currentColor">
          <path d="M8 22 C14 18, 26 18, 32 22 L38 14 L42 15 L37 25 L43 32 L40 34 L33 27 L18 28 L10 36 L7 34 L13 26 L4 27 L3 24 Z"/>
          <path d="M36 14 L34 6 M36 10 L39 7 M39 14 L42 7 M41 11 L44 9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
          <!-- Soft warm starlight nose -->
          <circle cx="43.5" cy="15.5" r="1.8" fill="#f7eed8"/>
        </g>
      </svg>
    `;

    document.body.appendChild(layer);
    const sleigh = layer.querySelector('.nh-sleigh');

    function launchFlight() {
      if (!sleigh || document.hidden) return;
      sleigh.classList.remove('nh-sleigh--flying');
      void sleigh.offsetWidth; // restart CSS animation cleanly
      sleigh.classList.add('nh-sleigh--flying');
    }

    // First pass shortly after arrival, then periodic passes
    window.setTimeout(launchFlight, 2200);
    const flightInterval = window.setInterval(launchFlight, 32000);
    window.addEventListener('beforeunload', () => window.clearInterval(flightInterval), { once: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSeasonalExperience, { once: true });
  } else {
    initSeasonalExperience();
  }
})();
