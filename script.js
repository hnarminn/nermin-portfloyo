/**
 * NƏRMİN HƏMİDZADƏ — KINETIC STUDIO PORTFOLIO ENGINE
 * Resflow × Philipp Antoni Interactive Core
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initScrollReveal();
  initCounters();
  initHeroParallax();
  initProjectFilters();
  initModalsAndLightbox();
  initContactForm();
});

/* ==========================================================================
   1. NAVIGATION, SCROLL PROGRESS & RIGHT-EDGE NUMBERED RAIL
   ========================================================================== */
function initNavigation() {
  const nav = document.getElementById('siteNav');
  const progressBar = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navLinksWrap = document.getElementById('navLinks');
  const navLinks = document.querySelectorAll('.nav-link');
  const railItems = document.querySelectorAll('.rail-item');
  const sections = document.querySelectorAll('header[id], section[id]');

  const onScroll = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (progressBar) progressBar.style.width = `${progress}%`;

    if (nav) {
      nav.classList.toggle('scrolled', scrollTop > 40);
    }

    if (backToTop) {
      backToTop.classList.toggle('visible', scrollTop > 420);
    }

    // Active section tracking for top nav & right rail
    let currentId = 'home';
    const triggerY = scrollTop + window.innerHeight * 0.35;

    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (triggerY >= top && triggerY < top + height) {
        currentId = sec.id;
      }
    });

    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${currentId}`);
    });

    railItems.forEach(item => {
      item.classList.toggle('active', item.dataset.rail === currentId);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (mobileBtn && navLinksWrap) {
    mobileBtn.addEventListener('click', () => {
      const isOpen = navLinksWrap.classList.toggle('open');
      mobileBtn.textContent = isOpen ? '✕' : '☰';
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navLinksWrap.classList.remove('open');
        mobileBtn.textContent = '☰';
      });
    });
  }
}

/* ==========================================================================
   2. SMOOTH SCROLL REVEAL (RESPECTS REDUCED MOTION)
   ========================================================================== */
function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal');
  if (!targets.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach(el => observer.observe(el));
}

/* ==========================================================================
   3. ARCHITECTURAL METRICS COUNTER
   ========================================================================== */
function initCounters() {
  const counters = document.querySelectorAll('[data-counter]');
  if (!counters.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) return;

  const animateCounter = el => {
    const target = parseInt(el.dataset.counter, 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duration = 1200;
    const startTime = performance.now();

    const step = now => {
      const elapsed = now - startTime;
      const ratio = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - ratio, 3);
      const current = Math.round(eased * target);
      el.textContent = `${prefix}${current}${suffix}`;
      if (ratio < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${prefix}${target}${suffix}`;
      }
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.45 }
  );

  counters.forEach(el => observer.observe(el));
}

/* ==========================================================================
   4. SUBTLE MOUSE PARALLAX FOR SKYLIGHT FISH SWARM HERO BACKDROP
   ========================================================================== */
function initHeroParallax() {
  const hero = document.getElementById('home');
  const video = document.getElementById('heroBgVideo');
  if (!hero || !video) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  // Ensure autoplay starts cleanly on browsers with strict media policies
  video.play().catch(() => {});

  hero.addEventListener('mousemove', e => {
    const rect = hero.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    const shiftX = relX * -14;
    const shiftY = relY * -10;
    video.style.transform = `scale(1.22) translate3d(${shiftX}px, ${shiftY}px, 0)`;
  });

  hero.addEventListener('mouseleave', () => {
    video.style.transform = 'scale(1.22) translate3d(0, 0, 0)';
  });
}

/* ==========================================================================
   5. PROJECT CATEGORY FILTER PILLS
   ========================================================================== */
function initProjectFilters() {
  const pills = document.querySelectorAll('.filter-pill');
  const cards = document.querySelectorAll('.project-card');
  if (!pills.length || !cards.length) return;

  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      const filter = pill.dataset.filter;
      cards.forEach(card => {
        const categories = (card.dataset.category || '').split(' ');
        const match = filter === 'all' || categories.includes(filter);
        card.classList.toggle('is-hidden', !match);
      });
    });
  });
}

/* ==========================================================================
   6. LIGHTBOX & PRINTABLE CV MODAL
   ========================================================================== */
function initModalsAndLightbox() {
  const lightbox = document.getElementById('lightboxModal');
  const lightboxContainer = document.getElementById('lightboxMediaContainer');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const cvModal = document.getElementById('cvModal');
  const cvTriggers = document.querySelectorAll('.trigger-cv-modal');
  const printCvBtn = document.getElementById('printCvBtn');

  const openLightbox = (type, src, caption) => {
    if (!lightbox || !lightboxContainer) return;
    lightboxContainer.innerHTML = '';

    if (type === 'video') {
      const vid = document.createElement('video');
      vid.src = src;
      vid.controls = true;
      vid.autoplay = true;
      vid.playsInline = true;
      lightboxContainer.appendChild(vid);
    } else {
      const img = document.createElement('img');
      img.src = src;
      img.alt = caption || 'Portfolio media';
      lightboxContainer.appendChild(img);
    }

    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  // Gallery slices, archive slots, and LinkedIn post media triggers
  document.querySelectorAll('.media-lightbox-trigger').forEach(el => {
    el.addEventListener('click', () => {
      openLightbox(el.dataset.type || 'image', el.dataset.src, el.dataset.caption);
    });
  });

  // Project video demo triggers
  document.querySelectorAll('.open-video-trigger').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      openLightbox('video', btn.dataset.video, btn.dataset.caption);
    });
  });

  // CV Modal triggers
  cvTriggers.forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      if (cvModal) {
        cvModal.classList.add('open');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  if (printCvBtn) {
    printCvBtn.addEventListener('click', () => window.print());
  }

  // Close buttons & backdrop click
  document.querySelectorAll('.modal-overlay').forEach(modal => {
    const closeBtn = modal.querySelector('.modal-close');
    const closeModal = () => {
      modal.classList.remove('open');
      document.body.style.overflow = '';
      if (modal === lightbox && lightboxContainer) {
        lightboxContainer.innerHTML = '';
      }
    };

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', e => {
      if (e.target === modal) closeModal();
    });
  });

  // Escape key closes active modal
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.open').forEach(modal => {
        modal.classList.remove('open');
        if (modal === lightbox && lightboxContainer) {
          lightboxContainer.innerHTML = '';
        }
      });
      document.body.style.overflow = '';
    }
  });
}

/* ==========================================================================
   7. CONTACT FORM (MAILTO + TOAST FEEDBACK)
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('senderName')?.value.trim() || '';
    const email = document.getElementById('senderEmail')?.value.trim() || '';
    const subject = document.getElementById('senderSubject')?.value.trim() || 'Portfolyo Əlaqə';
    const message = document.getElementById('senderMessage')?.value.trim() || '';

    const mailBody = `Salam Nərmin,%0D%0A%0D%0A${encodeURIComponent(message)}%0D%0A%0D%0AGöndərən: ${encodeURIComponent(name)} (${encodeURIComponent(email)})`;
    window.location.href = `mailto:hemidzadenernin@gmail.com?subject=${encodeURIComponent(subject)}&body=${mailBody}`;

    showToast('Email tətbiqiniz açıldı — mesajınız göndərilməyə hazırdır.');
    form.reset();
  });
}

function showToast(message) {
  let toast = document.querySelector('.toast-notice');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast-notice';
    document.body.appendChild(toast);
  }
  toast.textContent = `✓ ${message}`;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3600);
}
