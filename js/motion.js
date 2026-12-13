/* ==========================================================================
   THE NEBULA HOUSE — Shared Motion & Interactive Layer
   Hero particle canvas, 3D tilt + glare, 3D book tap-open, stat counters
   ========================================================================== */

function initNebulaMotion() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  initHeroParticles(prefersReducedMotion);
  initCard3DTilt(isFinePointer, prefersReducedMotion);
  initBookCoverToggle();
  initStatCounters(prefersReducedMotion);
  initBannerNavOffset();
  initMotionReveals(prefersReducedMotion);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNebulaMotion, { once: true });
} else {
  initNebulaMotion();
}

/* --- 1. Hero Drifting Star/Nebula Particle Canvas (60fps, monochrome) --- */
function initHeroParticles(prefersReducedMotion) {
  const canvas = document.querySelector('.hero__canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let particles = [];
  let rafId = null;
  let isVisible = true;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedParticles();
  }

  function seedParticles() {
    const isMobile = width < 768;
    const count = isMobile ? 28 : 68;
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 1.5,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -0.06 - Math.random() * 0.18,
      alpha: 0.18 + Math.random() * 0.52,
      twinkleSpeed: 0.008 + Math.random() * 0.015,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!prefersReducedMotion) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.twinkleSpeed;

        if (p.y < -10) p.y = height + 10;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
      }

      const opacity = p.alpha * (0.65 + 0.35 * Math.sin(p.phase));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${opacity.toFixed(3)})`;
      ctx.fill();
    }

    if (!prefersReducedMotion && isVisible && document.visibilityState === 'visible') {
      rafId = requestAnimationFrame(drawFrame);
    } else {
      rafId = null;
    }
  }

  const observer = new IntersectionObserver((entries) => {
    isVisible = entries[0]?.isIntersecting ?? true;
    if (isVisible && !rafId && !prefersReducedMotion) {
      rafId = requestAnimationFrame(drawFrame);
    }
  }, { threshold: 0.05 });

  observer.observe(canvas.parentElement);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && isVisible && !rafId && !prefersReducedMotion) {
      rafId = requestAnimationFrame(drawFrame);
    }
  });

  window.addEventListener('resize', resize, { passive: true });
  resize();
  drawFrame();
}

/* --- 2. 3D Tilt + Moving Light-Glare Layer --- */
function initCard3DTilt(isFinePointer, prefersReducedMotion) {
  if (!isFinePointer || prefersReducedMotion) return;

  const cards = document.querySelectorAll('.nh-glass-card, .room-card');
  const maxTilt = 6; // degrees

  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const normX = (x / rect.width - 0.5) * 2;
      const normY = (y / rect.height - 0.5) * 2;

      const rotateY = normX * maxTilt;
      const rotateX = -normY * maxTilt;

      card.style.setProperty('--glare-x', `${x}px`);
      card.style.setProperty('--glare-y', `${y}px`);
      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* --- 3. Latest Read 3D Book Cover-Open on Tap / Click / Keyboard --- */
function initBookCoverToggle() {
  const selector = '.featured-book__cover, .cr-book-cover-toggle';
  document.querySelectorAll(selector).forEach((cover) => {
    cover.setAttribute('tabindex', '0');
    cover.setAttribute('role', 'button');
    if (!cover.hasAttribute('aria-pressed')) cover.setAttribute('aria-pressed', 'false');
  });

  const toggleOpen = (cover) => {
    const book = cover.querySelector('.book-3d');
    if (!book) return;
    const isOpen = book.classList.toggle('is-open');
    cover.setAttribute('aria-pressed', String(isOpen));
  };

  document.addEventListener('click', (e) => {
    const cover = e.target.closest(selector);
    if (cover) toggleOpen(cover);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const cover = e.target.closest(selector);
    if (!cover) return;
    e.preventDefault();
    toggleOpen(cover);
  });
}

/* --- 4. Stat Counters (Animate on Scroll where real data exists) --- */
function initStatCounters(prefersReducedMotion) {
  const counters = document.querySelectorAll('[data-count-to]');
  if (!counters.length) return;

  const animate = (el) => {
    const target = parseInt(el.getAttribute('data-count-to'), 10);
    if (Number.isNaN(target)) return;
    const suffix = el.getAttribute('data-count-suffix') || '';

    if (prefersReducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 1200;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animate(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.35 });

  counters.forEach((el) => observer.observe(el));
}

/* --- 5. Accessible Mobile Menu Enhancement (supports dynamically mounted nav) --- */
function initAccessibleMobileMenu() {
  document.addEventListener('click', (e) => {
    if (document.body.classList.contains('cr-page')) return;
    const toggle = e.target.closest('#menuToggle');
    if (toggle) {
      const menu = document.getElementById('mobileMenu');
      if (!menu) return;
      // Avoid double-toggle if main.js already attached a direct listener
      if (!toggle.dataset.nhMainBound) {
        toggle.classList.toggle('active');
        menu.classList.toggle('active');
        document.body.style.overflow = menu.classList.contains('active') ? 'hidden' : '';
      }
      toggle.setAttribute('aria-expanded', String(menu.classList.contains('active')));
      return;
    }

    const mobileLink = e.target.closest('.mobile-menu__link');
    if (mobileLink) {
      const menu = document.getElementById('mobileMenu');
      const t = document.getElementById('menuToggle');
      if (menu && t) {
        t.classList.remove('active');
        menu.classList.remove('active');
        document.body.style.overflow = '';
        t.setAttribute('aria-expanded', 'false');
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (document.body.classList.contains('cr-page')) return;
    if (e.key === 'Escape') {
      const menu = document.getElementById('mobileMenu');
      const toggle = document.getElementById('menuToggle');
      if (menu && toggle && menu.classList.contains('active')) {
        toggle.classList.remove('active');
        menu.classList.remove('active');
        document.body.style.overflow = '';
        toggle.setAttribute('aria-expanded', 'false');
      }
    }
  });
}

initAccessibleMobileMenu();

/* --- 6. Keep Fixed Navbar Clear of Top Announcement Banner at y=0 --- */
function initBannerNavOffset() {
  const updateOffset = () => {
    const banner = document.getElementById('nebula-announcement');
    const offset = banner ? Math.max(0, banner.getBoundingClientRect().bottom) : 0;
    document.documentElement.style.setProperty('--nh-nav-top', `${offset}px`);
  };

  updateOffset();
  window.addEventListener('scroll', updateOffset, { passive: true });
  window.addEventListener('resize', updateOffset, { passive: true });

  const bannerClose = document.getElementById('banner-close-btn');
  if (bannerClose) {
    bannerClose.addEventListener('click', () => setTimeout(updateOffset, 380));
  }
}

/* --- 7. Fallback Scroll-Reveal Observer for Pages Without main.js --- */
function initMotionReveals(prefersReducedMotion) {
  const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if (!reveals.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  reveals.forEach((el) => observer.observe(el));
}
