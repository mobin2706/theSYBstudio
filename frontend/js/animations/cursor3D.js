/* ============================================================
   theSYBstudio — cursor3D.js
   Magnetic cursor, particle trail, click ripples
   Pure CSS/JS — no Three.js canvas needed
   ============================================================ */

const TRAIL_COUNT = 15;
const MAGNETIC_RANGE = 80;

let trailDots = [];
let ripples = [];
let mouseHistory = [];
let currentHue = 260; // Start purple

// Section theme hues for color morphing
const sectionHues = {
  home: 270,
  about: 280,
  services: 330,
  portfolio: 190,
  testimonials: 200,
  contact: 270,
};

export function initCursor3D() {
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  
  // Optimization: Abort early if the primary pointer is coarse (touch screen)
  if (window.matchMedia('(pointer: coarse)').matches) {
    if (dot) dot.style.display = 'none';
    if (ring) ring.style.display = 'none';
    return;
  }

  if (!dot || !ring) return;

  // ── Create Trail Dots ────────────────────────────────────
  const trailContainer = document.createElement('div');
  trailContainer.className = 'cursor-trail-container';
  document.body.appendChild(trailContainer);

  for (let i = 0; i < TRAIL_COUNT; i++) {
    const el = document.createElement('div');
    el.className = 'cursor-trail-dot';
    el.style.opacity = (1 - i / TRAIL_COUNT) * 0.4;
    el.style.width = el.style.height = `${4 - (i / TRAIL_COUNT) * 2}px`;
    trailContainer.appendChild(el);
    trailDots.push({ el, x: 0, y: 0 });
  }

  // ── Mouse Move Handler ───────────────────────────────────
  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;
  let magnetTarget = null;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    // Update mouse history for trail
    mouseHistory.unshift({ x: mouseX, y: mouseY });
    if (mouseHistory.length > TRAIL_COUNT + 5) {
      mouseHistory.pop();
    }
  });

  // ── Magnetic Effect Setup ────────────────────────────────
  const magneticElements = document.querySelectorAll(
    'a, button, .btn-primary, .btn-ghost, .nav-cta, .filter-btn, .service-link, .slider-btn'
  );

  magneticElements.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      magnetTarget = el;
      ring.classList.add('hover');
    });
    el.addEventListener('mouseleave', () => {
      magnetTarget = null;
      ring.classList.remove('hover');
    });
  });

  // ── Click Ripple ─────────────────────────────────────────
  document.addEventListener('mousedown', (e) => {
    createRipple(e.clientX, e.clientY);
  });

  // ── Section Color Detection ──────────────────────────────
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        if (sectionHues[id] !== undefined) {
          currentHue = sectionHues[id];
        }
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('section[id]').forEach((section) => {
    sectionObserver.observe(section);
  });

  // ── Animation Loop (CSS transforms — very performant) ────
  function animate() {
    // Magnetic pull
    let targetX = mouseX;
    let targetY = mouseY;

    if (magnetTarget) {
      const rect = magnetTarget.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.sqrt((mouseX - cx) ** 2 + (mouseY - cy) ** 2);

      if (dist < MAGNETIC_RANGE) {
        const strength = 1 - dist / MAGNETIC_RANGE;
        targetX = mouseX + (cx - mouseX) * strength * 0.3;
        targetY = mouseY + (cy - mouseY) * strength * 0.3;
      }
    }

    // Update dot
    dot.style.left = targetX + 'px';
    dot.style.top = targetY + 'px';

    // Ring smooth follow
    ringX += (targetX - ringX) * 0.12;
    ringY += (targetY - ringY) * 0.12;
    ring.style.left = ringX + 'px';
    ring.style.top = ringY + 'px';

    // Color morphing
    const hsl = `hsl(${currentHue}, 70%, 55%)`;
    dot.style.background = hsl;
    ring.style.borderColor = hsl;

    // Update trail dots
    trailDots.forEach((td, i) => {
      const histIndex = Math.min(i * 2 + 2, mouseHistory.length - 1);
      const point = mouseHistory[histIndex] || { x: mouseX, y: mouseY };
      td.x += (point.x - td.x) * (0.3 - i * 0.015);
      td.y += (point.y - td.y) * (0.3 - i * 0.015);
      td.el.style.transform = `translate(${td.x - 2}px, ${td.y - 2}px)`;
      td.el.style.background = `hsla(${currentHue}, 70%, 55%, ${(1 - i / TRAIL_COUNT) * 0.3})`;
    });

    // Update ripples
    ripples = ripples.filter((r) => {
      r.age += 0.02;
      if (r.age >= 1) {
        r.el.remove();
        return false;
      }
      const scale = r.age * 3;
      r.el.style.transform = `translate(-50%, -50%) scale(${scale})`;
      r.el.style.opacity = 1 - r.age;
      return true;
    });

    requestAnimationFrame(animate);
  }

  animate();
}

function createRipple(x, y) {
  const el = document.createElement('div');
  el.className = 'cursor-ripple';
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.style.borderColor = `hsl(${currentHue}, 70%, 55%)`;
  document.body.appendChild(el);
  ripples.push({ el, age: 0 });
}
