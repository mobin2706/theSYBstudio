/* ============================================================
   theSYBstudio — scrollAnimations.js
   Scroll-triggered reveals, progress bar, parallax, counters
   ============================================================ */

export function initScrollAnimations() {
  initScrollProgress();
  initRevealObserver();
  initParallax();
  initEnhancedCounters();
}

// ── Scroll Progress Bar ────────────────────────────────────
function initScrollProgress() {
  const bar = document.getElementById('scrollProgress');
  if (!bar) return;

  window.addEventListener('scroll', () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    bar.style.width = `${progress}%`;
  }, { passive: true });
}

// ── Enhanced Reveal with Stagger ───────────────────────────
function initRevealObserver() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;

        // If this is a container, stagger its children
        if (el.dataset.stagger !== undefined) {
          const children = el.querySelectorAll('.reveal-child');
          children.forEach((child, i) => {
            setTimeout(() => {
              child.classList.add('visible');
            }, i * 60);
          });
        }

        el.classList.add('visible');
        observer.unobserve(el);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -60px 0px',
  });

  // Observe all reveal elements
  document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, [data-stagger]').forEach((el) => {
    if (!el.closest('.hero-section')) {
      observer.observe(el);
    }
  });
}

// ── Parallax Scrolling ─────────────────────────────────────
function initParallax() {
  const parallaxElements = [
    { selector: '.glow-1', speed: 0.1 },
    { selector: '.glow-2', speed: -0.05 },
    { selector: '.hero-shape', speed: 0.08 },
    { selector: '.services-bg', speed: 0.05 },
    { selector: '.testimonials-bg', speed: 0.03 },
  ];

  window.addEventListener('scroll', () => {
    const y = window.scrollY;

    parallaxElements.forEach(({ selector, speed }) => {
      document.querySelectorAll(selector).forEach((el) => {
        el.style.transform = `translateY(${y * speed}px)`;
      });
    });
  }, { passive: true });
}

// ── Enhanced Number Counters (easeOutExpo) ──────────────────
function initEnhancedCounters() {
  const counters = document.querySelectorAll('.stat-num');
  if (!counters.length) return;

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach((counter) => counterObserver.observe(counter));
}

function animateCounter(el) {
  const target = parseInt(el.dataset.count, 10);
  const duration = 2000;
  const startTime = performance.now();

  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function update(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = easeOutExpo(progress);
    const current = Math.floor(target * easedProgress);

    el.textContent = current;

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = target;
    }
  }

  requestAnimationFrame(update);
}
