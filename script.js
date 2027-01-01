/**
 * NƏRMİN HƏMİDZADƏ — LIGHTWEIGHT 60 FPS PORTFOLIO & 3D CARDS CASCADE ENGINE
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initSmartHeroVideo();
  initCardsCascade();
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
  const sections = document.querySelectorAll('header[id], section[id]');

  let ticking = false;

  const updateScroll = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (progressBar) progressBar.style.width = `${progress}%`;
    if (nav) nav.classList.toggle('scrolled', scrollTop > 40);
    if (backToTop) backToTop.classList.toggle('visible', scrollTop > 420);

    let currentId = 'home';
    const triggerY = scrollTop + window.innerHeight * 0.35;
    for (let i = 0; i < sections.length; i++) {
      const sec = sections[i];
      if (triggerY >= sec.offsetTop && triggerY < sec.offsetTop + sec.offsetHeight) {
        currentId = sec.id;
        break;
      }
    }

    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });

    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateScroll);
      ticking = true;
    }
  }, { passive: true });
  updateScroll();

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

/* Auto-pause Hero video when scrolled out of view -> Zero lag! */
function initSmartHeroVideo() {
  const hero = document.getElementById('home');
  const video = document.getElementById('heroBgVideo');
  if (!hero || !video) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.pause();
    return;
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    }, { threshold: 0.05 });
    observer.observe(hero);
  } else {
    video.play().catch(() => {});
  }
}

/* ==========================================================================
   3D CARDS CASCADE ENGINE (GetLayers 3-Zone Physics · 60 FPS GPU-Only)
   Zones: Back Stack (d > 0) -> Upright Crest (d ≈ 0) -> Waterfall Pit (d < 0)
   ========================================================================== */
function initCardsCascade() {
  const track = document.getElementById('cascadeTrack');
  const stage = document.getElementById('cascadeStage');
  const cards = Array.from(document.querySelectorAll('.cascade-card'));
  const railTrack = document.getElementById('cascadeRailTrack');
  const railFill = document.getElementById('cascadeRailFill');
  const railOrb = document.getElementById('cascadeRailOrb');
  const currNumEl = document.getElementById('cascadeCurrNum');
  const vertLabelEl = document.getElementById('cascadeVerticalLabel');
  const activeTagEl = document.getElementById('cascadeActiveTag');
  const activeTitleEl = document.getElementById('cascadeActiveTitle');
  const activeCapEl = document.getElementById('cascadeActiveCaption');
  const activePillsEl = document.getElementById('cascadeActivePills');
  const prevBtn = document.getElementById('cascadePrev');
  const nextBtn = document.getElementById('cascadeNext');
  const openBtn = document.getElementById('cascadeOpenActive');
  const extLinkEl = document.getElementById('cascadeExtLink');

  if (!track || !stage || !cards.length) return;

  const N = cards.length;
  const maxIndex = N - 1;
  const isMobile = () => window.innerWidth <= 960;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Dynamic scroll height on desktop (~285px per card step + 100vh)
  const setTrackHeight = () => {
    if (isMobile()) {
      track.style.height = 'auto';
    } else {
      track.style.height = `${window.innerHeight + maxIndex * 285}px`;
    }
  };
  setTrackHeight();

  // Build clickable tick dots on right progress rail
  const ticks = [];
  if (railTrack) {
    cards.forEach((_, idx) => {
      const btn = document.createElement('button');
      btn.className = 'cascade-tick';
      btn.setAttribute('aria-label', `Kart ${idx + 1}`);
      btn.addEventListener('click', () => jumpToCard(idx));
      railTrack.appendChild(btn);
      ticks.push(btn);
    });
  }

  let targetProgress = 0;
  let smoothProgress = 0;
  let lastActiveIdx = -1;
  let rafId = null;
  let lastTime = performance.now();

  const updateMetaUI = idx => {
    if (idx === lastActiveIdx) return;
    lastActiveIdx = idx;
    const card = cards[idx];
    if (!card) return;

    const padded = String(idx + 1).padStart(2, '0');
    if (currNumEl) currNumEl.textContent = padded;
    if (vertLabelEl) vertLabelEl.textContent = card.dataset.short || '';
    if (activeTagEl) activeTagEl.textContent = card.dataset.tag || '';
    if (activeTitleEl) activeTitleEl.textContent = card.dataset.title || '';
    if (activeCapEl) activeCapEl.textContent = card.dataset.sub || '';
    if (activePillsEl) {
      const pills = (card.dataset.pills || '').split('|').filter(Boolean);
      activePillsEl.innerHTML = pills.map(p => `<span>${p}</span>`).join('');
    }
    if (openBtn) {
      openBtn.textContent = card.dataset.actionLabel || 'Bax ↗';
    }
    if (extLinkEl) {
      if (card.dataset.link) {
        extLinkEl.href = card.dataset.link;
        extLinkEl.textContent = card.dataset.linkLabel || 'Keçid ↗';
        extLinkEl.classList.remove('is-hidden');
      } else {
        extLinkEl.classList.add('is-hidden');
      }
    }

    ticks.forEach((t, i) => t.classList.toggle('active', i === idx));
  };

  // Core 3-Zone GetLayers Cascade Transform Solver
  const renderDeck = progress => {
    const activeIdx = Math.max(0, Math.min(maxIndex, Math.round(progress)));
    updateMetaUI(activeIdx);

    // Update right rail fill & glowing orb
    const ratio = maxIndex > 0 ? progress / maxIndex : 0;
    const pct = Math.max(0, Math.min(100, ratio * 100));
    if (railFill) railFill.style.height = `calc(${pct}% - 4px)`;
    if (railOrb) railOrb.style.top = `calc(4px + ${pct}% * 0.965)`;

    for (let i = 0; i < N; i++) {
      const card = cards[i];
      const d = i - progress;

      // Cull cards far out of visible stack for ultra-high FPS
      if (d < -2.1 || d > 5.8) {
        card.style.opacity = '0';
        card.style.pointerEvents = 'none';
        card.style.transform = 'translate3d(0, 500px, -400px) scale(0.7)';
        card.style.zIndex = '0';
        continue;
      }

      let tx = 0;
      let ty = 0;
      let tz = 0;
      let rx = 0;
      let sc = 1;
      let opacity = 1;
      let zIdx = 20;

      if (d >= 0) {
        // Zone 1 & 2: Crest (d ≈ 0) -> Back Stack (d > 0)
        // Fan compression = 0.8 (sublinear rise & depth compression)
        const compressed = Math.pow(d, 0.82);
        ty = -compressed * 44;              // Rises upward behind crest
        tz = -compressed * 125;             // Steps back in 3D space
        sc = Math.max(0.74, 1 - compressed * 0.055);
        // Crest gentle poise (-5deg) curving backward to Back tilt (+44deg)
        rx = d < 0.15 ? -4 * (1 - d / 0.15) : Math.min(46, Math.pow(d, 0.88) * 14.5);
        opacity = d > 4.2 ? Math.max(0, 1 - (d - 4.2) / 1.4) : Math.max(0.32, 1 - d * 0.14);
        zIdx = Math.round(100 - d * 10);
      } else {
        // Zone 3: The Pit (d < 0) — Drops down and folds forward like a waterfall
        const neg = -d;                     // Positive magnitude 0 -> 2
        ty = Math.pow(neg, 1.15) * 285;     // Drops toward bottom edge
        tz = Math.min(90, neg * 55);        // Leans slightly toward viewer
        rx = -Math.min(105, neg * 68);      // Folds forward toward -105deg
        sc = Math.max(0.86, 1 - neg * 0.07);
        // Fade start = 1.25, Fade end = 1.95
        if (neg > 1.2) {
          opacity = Math.max(0, 1 - (neg - 1.2) / 0.75);
        }
        zIdx = Math.round(110 + neg * 10);
      }

      card.style.transform = `translate3d(${tx}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      card.style.opacity = opacity.toFixed(3);
      card.style.zIndex = String(zIdx);
      card.style.pointerEvents = Math.abs(d) < 0.55 ? 'auto' : 'none';
    }
  };

  const animate = now => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (prefersReduced) {
      smoothProgress = targetProgress;
    } else {
      // Frame-rate-independent exponential smoothing (GetLayers Follow ≈ 0.14)
      const factor = 1 - Math.pow(1 - 0.14, dt * 60);
      smoothProgress += (targetProgress - smoothProgress) * factor;
    }

    renderDeck(smoothProgress);

    if (Math.abs(targetProgress - smoothProgress) > 0.0015) {
      rafId = requestAnimationFrame(animate);
    } else {
      smoothProgress = targetProgress;
      renderDeck(smoothProgress);
      rafId = null;
    }
  };

  const kickLoop = () => {
    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(animate);
    }
  };

  const syncFromScroll = () => {
    if (isMobile()) return;
    const rect = track.getBoundingClientRect();
    const scrollable = track.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;
    const raw = Math.max(0, Math.min(1, -rect.top / scrollable));
    targetProgress = raw * maxIndex;
    kickLoop();
  };

  const jumpToCard = idx => {
    const clamped = Math.max(0, Math.min(maxIndex, idx));
    if (isMobile()) {
      targetProgress = clamped;
      kickLoop();
      return;
    }
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const scrollable = track.offsetHeight - window.innerHeight;
    const destY = trackTop + (maxIndex > 0 ? (clamped / maxIndex) * scrollable : 0);
    window.scrollTo({ top: destY, behavior: 'smooth' });
  };

  if (prevBtn) prevBtn.addEventListener('click', () => jumpToCard(Math.round(targetProgress) - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => jumpToCard(Math.round(targetProgress) + 1));
  if (openBtn) {
    openBtn.addEventListener('click', () => {
      const idx = Math.max(0, Math.min(maxIndex, Math.round(smoothProgress)));
      const activeCard = cards[idx];
      if (!activeCard) return;
      if (activeCard.classList.contains('media-lightbox-trigger')) {
        activeCard.click();
      } else if (activeCard.dataset.link) {
        window.open(activeCard.dataset.link, '_blank', 'noopener,noreferrer');
      }
    });
  }

  // Allow clicking non-lightbox project cards directly to open their external URL
  cards.forEach(card => {
    if (!card.classList.contains('media-lightbox-trigger') && card.dataset.link) {
      card.addEventListener('click', () => {
        window.open(card.dataset.link, '_blank', 'noopener,noreferrer');
      });
    }
  });

  // Touch swipe on mobile cascade
  let touchStartY = 0;
  let touchStartX = 0;
  stage.addEventListener('touchstart', e => {
    touchStartY = e.touches[0].clientY;
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (!isMobile()) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      jumpToCard(Math.round(targetProgress) + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });

  window.addEventListener('scroll', syncFromScroll, { passive: true });
  window.addEventListener('resize', () => {
    setTrackHeight();
    syncFromScroll();
  });

  // Initial render
  renderDeck(0);
  syncFromScroll();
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
      e.stopPropagation();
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
