/**
 * NƏRMİN HƏMİDZADƏ — PORTFOLIO INTERACTIVE SCRIPT
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initScrollReveal();
  initHeroParallax();
  initProjectFilters();
  initModalsAndLightbox();
  initContactForm();
});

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
    if (nav) nav.classList.toggle('scrolled', scrollTop > 40);
    if (backToTop) backToTop.classList.toggle('visible', scrollTop > 420);

    let currentId = 'home';
    const triggerY = scrollTop + window.innerHeight * 0.35;
    sections.forEach(sec => {
      if (triggerY >= sec.offsetTop && triggerY < sec.offsetTop + sec.offsetHeight) {
        currentId = sec.id;
      }
    });

    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
    railItems.forEach(item => {
      item.classList.toggle('active', item.dataset.rail === currentId);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  if (mobileBtn && navLinksWrap) {
    mobileBtn.addEventListener('click', () => {
      const open = navLinksWrap.classList.toggle('open');
      mobileBtn.textContent = open ? '✕' : '☰';
    });
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navLinksWrap.classList.remove('open');
        mobileBtn.textContent = '☰';
      });
    });
  }
}

function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal');
  if (!targets.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
  targets.forEach(el => observer.observe(el));
}

function initHeroParallax() {
  const hero = document.getElementById('home');
  const video = document.getElementById('heroBgVideo');
  if (!hero || !video) return;

  video.play().catch(() => {});
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  hero.addEventListener('mousemove', e => {
    const rect = hero.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * -12;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -8;
    video.style.transform = `scale(1.05) translate3d(${x}px, ${y}px, 0)`;
  });
  hero.addEventListener('mouseleave', () => {
    video.style.transform = 'scale(1.03) translate3d(0, 0, 0)';
  });
}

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
        const cats = (card.dataset.category || '').split(' ');
        card.classList.toggle('is-hidden', !(filter === 'all' || cats.includes(filter)));
      });
    });
  });
}

function initModalsAndLightbox() {
  const lightbox = document.getElementById('lightboxModal');
  const lightboxContainer = document.getElementById('lightboxMediaContainer');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const cvModal = document.getElementById('cvModal');
  const printCvBtn = document.getElementById('printCvBtn');

  const openLightbox = (type, src, caption) => {
    if (!lightbox || !lightboxContainer) return;
    lightboxContainer.innerHTML = '';
    if (type === 'video') {
      const v = document.createElement('video');
      v.src = src;
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      lightboxContainer.appendChild(v);
    } else {
      const i = document.createElement('img');
      i.src = src;
      i.alt = caption || 'Media';
      lightboxContainer.appendChild(i);
    }
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  document.querySelectorAll('.media-lightbox-trigger').forEach(el => {
    el.addEventListener('click', () => openLightbox(el.dataset.type || 'image', el.dataset.src, el.dataset.caption));
  });

  document.querySelectorAll('.open-video-trigger').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      openLightbox('video', btn.dataset.video, btn.dataset.caption);
    });
  });

  document.querySelectorAll('.trigger-cv-modal').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      if (cvModal) {
        cvModal.classList.add('open');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  if (printCvBtn) printCvBtn.addEventListener('click', () => window.print());

  document.querySelectorAll('.modal-overlay').forEach(modal => {
    const close = () => {
      modal.classList.remove('open');
      document.body.style.overflow = '';
      if (modal === lightbox && lightboxContainer) lightboxContainer.innerHTML = '';
    };
    const btn = modal.querySelector('.modal-close');
    if (btn) btn.addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.open').forEach(m => {
        m.classList.remove('open');
        if (m === lightbox && lightboxContainer) lightboxContainer.innerHTML = '';
      });
      document.body.style.overflow = '';
    }
  });
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('senderName')?.value.trim() || '';
    const email = document.getElementById('senderEmail')?.value.trim() || '';
    const subject = document.getElementById('senderSubject')?.value.trim() || 'Portfolyo Əlaqə';
    const message = document.getElementById('senderMessage')?.value.trim() || '';

    const body = `Salam Nərmin,%0D%0A%0D%0A${encodeURIComponent(message)}%0D%0A%0D%0AGöndərən: ${encodeURIComponent(name)} (${encodeURIComponent(email)})`;
    window.location.href = `mailto:hemidzadenernin@gmail.com?subject=${encodeURIComponent(subject)}&body=${body}`;
    showToast('Email tətbiqiniz açıldı — mesajınız göndərilməyə hazırdır.');
    form.reset();
  });
}

function showToast(msg) {
  let toast = document.querySelector('.toast-notice');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast-notice';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3600);
}
