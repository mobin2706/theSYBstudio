/* ============================================================
   theSYBstudio — syb.js (Refactored)
   Main application logic — UI, navigation, API integration
   ============================================================ */

import { fetchProjects, fetchTestimonials, submitContact, checkAuth, logout, uploadAvatar, fetchGallery } from './api.js';
import { initAll } from './animations/init.js';

// ── AUTH INIT ───────────────────────────────────────────────
checkAuth().then(user => {
  if (user) {
    if (!user.isGuest) {
      document.getElementById('userProfile').style.display = 'flex';
      const avatarImg = document.getElementById('userAvatar');
      const avatarUrl = user.avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.name) + '&background=7c3aed&color=fff';
      avatarImg.src = avatarUrl;
      
      // Populate Dropdown
      document.getElementById('dropdownUserName').textContent = user.name;
      document.getElementById('dropdownUserEmail').textContent = user.email;
    } else {
      document.getElementById('loginBtn').style.display = 'block';
    }
  }
});

'use strict';

// ── LOADER ──────────────────────────────────────────────────
// ES modules load deferred, so this code runs after DOM is ready
document.body.classList.add('loading');

// Dismiss loader after brief delay for visual effect
setTimeout(() => {
  const loader = document.getElementById('loader');
  if (loader) loader.classList.add('hidden');
  document.body.classList.remove('loading');

  // Trigger hero animations
  document.querySelectorAll('.hero-section .reveal-up').forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), i * 120);
  });

  // Defer heavy 3D initialization to next frame to allow loader fade-out to repaint
  requestAnimationFrame(() => {
    setTimeout(() => {
      initAll();
    }, 100);
  });
}, 2400);

// ── AUTH EVENTS ─────────────────────────────────────────────
const avatarTrigger = document.getElementById('avatarTrigger');
const userDropdown = document.getElementById('userDropdown');
const logoutBtn = document.getElementById('logoutBtn');

if (avatarTrigger && userDropdown) {
  avatarTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    userDropdown.classList.toggle('active');
  });

  // Close dropdown when clicking outside
  document.addEventListener('click', () => {
    userDropdown.classList.remove('active');
  });

  userDropdown.addEventListener('click', (e) => e.stopPropagation());
}

if (logoutBtn) logoutBtn.addEventListener('click', logout);

// ── NAVBAR ──────────────────────────────────────────────────
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  if (navbar) {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }
  updateActiveNav();
  toggleBackToTop();
}, { passive: true });

// Active nav link on scroll
const sections = document.querySelectorAll('section[id]');
function updateActiveNav() {
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 120;
    if (window.scrollY >= sectionTop) current = section.getAttribute('id');
  });
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) link.classList.add('active');
  });
}

// ── SMOOTH SCROLL ───────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
      closeMobileMenu();
    }
  });
});

// ── HAMBURGER / MOBILE MENU ─────────────────────────────────
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileClose = document.getElementById('mobileClose');

if (hamburger) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  });
}

if (mobileClose) mobileClose.addEventListener('click', closeMobileMenu);

document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', closeMobileMenu);
});

function closeMobileMenu() {
  if (hamburger) hamburger.classList.remove('open');
  if (mobileMenu) mobileMenu.classList.remove('open');
  document.body.style.overflow = '';
}

// ── PORTFOLIO FILTER ────────────────────────────────────────
const filterBtns = document.querySelectorAll('.filter-btn');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    document.querySelectorAll('.portfolio-card').forEach(card => {
      const item = card.closest('.portfolio-item');
      const cat = item ? item.dataset.category : '';
      if (filter === 'all' || cat.includes(filter)) {
        card.style.display = '';
        card.style.opacity = '0';
        card.style.transform = 'scale(0.95)';
        setTimeout(() => {
          card.style.transition = 'opacity 0.35s, transform 0.35s';
          card.style.opacity = '1';
          card.style.transform = 'scale(1)';
        }, 10);
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// ── TESTIMONIALS SLIDER ─────────────────────────────────────
function initTestimonialSlider() {
  const track = document.getElementById('testimonialsTrack');
  const cards = track ? track.querySelectorAll('.testimonial-card') : [];
  const dotsWrap = document.getElementById('sliderDots');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');

  if (dotsWrap) dotsWrap.innerHTML = '';
  if (!cards.length) return;

  let currentSlide = 0;
  let perView = window.innerWidth >= 900 ? 2 : 1;
  const totalSlides = cards.length;
  let maxSlide = Math.max(0, totalSlides - perView);

  // Build dots
  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    maxSlide = Math.max(0, totalSlides - (window.innerWidth >= 900 ? 2 : 1));
    for (let i = 0; i <= maxSlide; i++) {
      const dot = document.createElement('div');
      dot.className = 'slider-dot' + (i === currentSlide ? ' active' : '');
      dot.addEventListener('click', () => goToSlide(i));
      dotsWrap.appendChild(dot);
    }
  }

  buildDots();

  function updateSlider() {
    if (!track) return;
    perView = window.innerWidth >= 900 ? 2 : 1;
    maxSlide = Math.max(0, totalSlides - perView);

    // Keep currentSlide within valid bounds on screen resize
    if (currentSlide > maxSlide) {
      currentSlide = maxSlide;
    }

    const cardWidth = cards[0] ? cards[0].offsetWidth : 0;
    const gap = 24;
    const offset = currentSlide * (cardWidth + gap);
    track.style.transform = `translateX(-${offset}px)`;

    document.querySelectorAll('.slider-dot').forEach((d, i) => {
      d.classList.toggle('active', i === currentSlide);
    });

    if (prevBtn) prevBtn.style.opacity = currentSlide === 0 ? '0.35' : '1';
    if (nextBtn) nextBtn.style.opacity = currentSlide >= maxSlide ? '0.35' : '1';
  }

  function goToSlide(index) {
    maxSlide = Math.max(0, totalSlides - (window.innerWidth >= 900 ? 2 : 1));
    currentSlide = Math.max(0, Math.min(index, maxSlide));
    updateSlider();
  }

  if (prevBtn) prevBtn.onclick = () => goToSlide(currentSlide - 1);
  if (nextBtn) nextBtn.onclick = () => goToSlide(currentSlide + 1);

  // Auto-play
  if (window.autoPlayInterval) clearInterval(window.autoPlayInterval);
  window.autoPlayInterval = setInterval(() => {
    goToSlide(currentSlide >= maxSlide ? 0 : currentSlide + 1);
  }, 5000);

  if (track) {
    track.onmouseenter = () => clearInterval(window.autoPlayInterval);
    track.onmouseleave = () => {
      window.autoPlayInterval = setInterval(() => {
        goToSlide(currentSlide >= maxSlide ? 0 : currentSlide + 1);
      }, 5000);
    };
  }

  // Touch support
  let touchStartX = 0;
  if (track) {
    track.ontouchstart = e => { touchStartX = e.changedTouches[0].screenX; };
    track.ontouchend = e => {
      const diff = touchStartX - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 40) goToSlide(diff > 0 ? currentSlide + 1 : currentSlide - 1);
    };
  }

  window.addEventListener('resize', () => {
    buildDots();
    updateSlider();
  });
  setTimeout(updateSlider, 100);
}

// ── CONTACT FORM ────────────────────────────────────────────
const contactForm = document.getElementById('contactForm');

if (contactForm) {
  contactForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    let valid = true;

    // Validation
    const name = document.getElementById('name');
    const email = document.getElementById('email');
    const msg = document.getElementById('message');

    if (!name.value.trim() || name.value.trim().length < 2) {
      name.parentElement.classList.add('error');
      valid = false;
    } else {
      name.parentElement.classList.remove('error');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.value.trim())) {
      email.parentElement.classList.add('error');
      valid = false;
    } else {
      email.parentElement.classList.remove('error');
    }

    if (!msg.value.trim() || msg.value.trim().length < 10) {
      msg.parentElement.classList.add('error');
      valid = false;
    } else {
      msg.parentElement.classList.remove('error');
    }

    if (!valid) return;

    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    btnText.textContent = 'Sending...';
    submitBtn.disabled = true;

    try {
      const data = await submitContact({
        name: name.value.trim(),
        email: email.value.trim(),
        subject: document.getElementById('subject').value.trim() || 'Website Inquiry',
        service: document.getElementById('service').value,
        message: msg.value.trim(),
      });

      if (data.success) {
        contactForm.reset();
        btnText.textContent = 'Send Message';
        submitBtn.disabled = false;
        const success = document.getElementById('formSuccess');
        if (success) {
          success.classList.add('show');
          setTimeout(() => success.classList.remove('show'), 5000);
        }
      } else {
        btnText.textContent = 'Try Again';
        submitBtn.disabled = false;
      }
    } catch (err) {
      console.error(err);
      btnText.textContent = 'Send Message';
      submitBtn.disabled = false;
    }
  });

  // Live validation clear
  ['name', 'email', 'message'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => el.parentElement.classList.remove('error'));
  });
}

// ── BACK TO TOP ─────────────────────────────────────────────
const backToTop = document.getElementById('backToTop');

function toggleBackToTop() {
  if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 400);
}

if (backToTop) {
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ── MARQUEE PAUSE ON HOVER ──────────────────────────────────
const marqueeTrack = document.querySelector('.marquee-track');
if (marqueeTrack) {
  marqueeTrack.addEventListener('mouseenter', () => { marqueeTrack.style.animationPlayState = 'paused'; });
  marqueeTrack.addEventListener('mouseleave', () => { marqueeTrack.style.animationPlayState = 'running'; });
}

// ── SERVICE CARD MOUSE TILT ─────────────────────────────────
document.querySelectorAll('.service-card, .team-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const tiltX = (y / rect.height) * 6;
    const tiltY = -(x / rect.width) * 6;
    card.style.transform = `translateY(-6px) perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform 0.5s ease';
  });
});

// ── SERVICE CARD STAGGER DELAYS ─────────────────────────────
document.querySelectorAll('.service-card').forEach((card, i) => {
  card.style.transitionDelay = `${(i % 3) * 0.1}s`;
});

// ── RENDER PROJECTS ─────────────────────────────────────────
function renderProjects(projects) {
  const grid = document.getElementById('portfolioGrid');
  if (!grid) return;
  grid.innerHTML = '';

  projects.forEach((proj, idx) => {
    let catFilter = 'brand';
    if (proj.category.includes('Web')) catFilter = 'web';
    if (proj.category.includes('Video')) catFilter = 'video';
    if (proj.category.includes('Photo')) catFilter = 'photo';
    if (proj.category === 'Brand + Web') catFilter = 'brand web';
    if (proj.category.includes('E-Commerce')) catFilter = 'web';

    const colors = proj.image ? proj.image.split(',') : ['#7c3aed', '#ec4899'];
    const c1 = colors[0] || '#7c3aed';
    const c2 = colors[1] || '#ec4899';
    const delay = (idx % 3) + 1;
    const isWide = catFilter === 'brand web' ? 'portfolio-card-wide' : '';

    grid.innerHTML += `
      <div class="portfolio-item reveal-up delay-${delay}" data-category="${catFilter}">
        <div class="portfolio-card ${isWide}">
          <div class="portfolio-visual" style="--c1:${c1};--c2:${c2}">
            <div class="portfolio-pattern"></div>
            <div class="portfolio-label-float">${catFilter.toUpperCase()}</div>
          </div>
          <div class="portfolio-overlay">
            <div class="portfolio-info">
              <span class="portfolio-cat">${proj.category}</span>
              <h3>${proj.title}</h3>
              <p>${proj.description}</p>
              <a href="${proj.projectUrl || '#'}" class="portfolio-view">View Project <i class="fas fa-external-link-alt"></i></a>
            </div>
          </div>
        </div>
      </div>
    `;
  });

  // Re-observe reveals
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('#portfolioGrid .reveal-up').forEach(el => observer.observe(el));
}

// ── RENDER TESTIMONIALS ─────────────────────────────────────
function renderTestimonials(testimonials) {
  const track = document.getElementById('testimonialsTrack');
  if (!track || !testimonials.length) return;
  track.innerHTML = '';

  testimonials.forEach(testi => {
    const initial = testi.clientName ? testi.clientName.charAt(0).toUpperCase() : 'U';
    let starsHtml = '';
    for (let i = 0; i < testi.rating; i++) starsHtml += '<i class="fas fa-star"></i>';

    track.innerHTML += `
      <div class="testimonial-card">
        <div class="testi-quote"><i class="fas fa-quote-left"></i></div>
        <p>${testi.content}</p>
        <div class="testi-author">
          <div class="testi-avatar" style="--hue:${testi.avatarColorHue}">${initial}</div>
          <div>
            <strong>${testi.clientName}</strong>
            <span>${testi.clientRole}</span>
          </div>
          <div class="testi-stars">${starsHtml}</div>
        </div>
      </div>
    `;
  });

  initTestimonialSlider();
}

// ── RENDER GALLERY ──────────────────────────────────────────
function renderGallery(items) {
  const photoGrid = document.getElementById('photoGrid');
  const videoGrid = document.getElementById('videoGrid');
  if (!photoGrid || !videoGrid) return;

  photoGrid.innerHTML = '';
  videoGrid.innerHTML = '';

  items.forEach((item, idx) => {
    const isVideo = item.type === 'video';
    const grid = isVideo ? videoGrid : photoGrid;
    const delay = (idx % 3) + 1;

    const mediaHtml = isVideo 
      ? `<video src="${item.url}" muted loop class="gallery-video" style="width:100%;height:100%;object-fit:cover;" onmouseover="this.play()" onmouseout="this.pause()"></video>`
      : `<img src="${item.url}" alt="${item.title}" class="gallery-img" style="width:100%;height:100%;object-fit:cover;" />`;

    grid.innerHTML += `
      <div class="portfolio-item reveal-up delay-${delay}">
        <div class="portfolio-card">
          <div class="portfolio-visual">
            ${mediaHtml}
          </div>
          <div class="portfolio-overlay">
            <div class="portfolio-info">
              <span class="portfolio-cat">${item.type.toUpperCase()}</span>
              <h3>${item.title}</h3>
              <p>${item.description}</p>
            </div>
          </div>
        </div>
      </div>
    `;
  });
}

// ── INITIAL API LOAD ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  const projects = await fetchProjects();
  renderProjects(projects);

  const testimonials = await fetchTestimonials();
  renderTestimonials(testimonials);

  const galleryItems = await fetchGallery();
  renderGallery(galleryItems);
});
