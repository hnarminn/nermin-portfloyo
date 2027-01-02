/**
 * NƏRMİN HƏMİDZADƏ — LIGHTWEIGHT 60 FPS PORTFOLIO & 3D CARDS CASCADE ENGINE
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initSmartHeroVideo();
  initHeroWordmarkFX();
  initAboutLightning();
  initMirrorHall();
  initCardsCascade();
  initProjectFilters();
  initModalsAndLightbox();
  initContactForm();
  initFooterMonumentFX();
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

  const tryPlay = () => video.play().catch(() => {});
  tryPlay();
  window.addEventListener('touchstart', tryPlay, { once: true, passive: true });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          tryPlay();
        } else {
          video.pause();
        }
      });
    }, { threshold: 0.05 });
    observer.observe(hero);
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

  // Dynamic scroll height on BOTH desktop and mobile so 3D cascade flips smoothly on scroll!
  const setTrackHeight = () => {
    const stepPx = isMobile() ? 225 : 285;
    track.style.height = `${window.innerHeight + maxIndex * stepPx}px`;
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
    const mob = isMobile();
    const riseStep = mob ? 22 : 44;
    const depthStep = mob ? 90 : 125;
    const dropStep = mob ? 210 : 285;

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
        ty = -compressed * riseStep;        // Rises upward behind crest
        tz = -compressed * depthStep;       // Steps back in 3D space
        sc = Math.max(0.74, 1 - compressed * 0.055);
        // Crest gentle poise (-5deg) curving backward to Back tilt (+44deg)
        rx = d < 0.15 ? -4 * (1 - d / 0.15) : Math.min(46, Math.pow(d, 0.88) * 14.5);
        opacity = d > 4.2 ? Math.max(0, 1 - (d - 4.2) / 1.4) : Math.max(0.32, 1 - d * 0.14);
        zIdx = Math.round(100 - d * 10);
      } else {
        // Zone 3: The Pit (d < 0) — Drops down and folds forward like a waterfall
        const neg = -d;                     // Positive magnitude 0 -> 2
        ty = Math.pow(neg, 1.15) * dropStep; // Drops toward bottom edge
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

    const factor = 1 - Math.pow(1 - 0.16, dt * 60);
    smoothProgress += (targetProgress - smoothProgress) * factor;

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
    const rect = track.getBoundingClientRect();
    const scrollable = track.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;
    const raw = Math.max(0, Math.min(1, -rect.top / scrollable));
    targetProgress = raw * maxIndex;
    kickLoop();
  };

  const jumpToCard = idx => {
    const clamped = Math.max(0, Math.min(maxIndex, idx));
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
    renderDeck(smoothProgress);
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

/* ==========================================================================
   WEBGL LIGHTNING BACKGROUND (SuperDesign GLSL Shader · Mobile-Safe + 2D Fallback)
   Renders behind #about ("Haqqımda") and auto-pauses when scrolled offscreen.
   ========================================================================== */
function initAboutLightning() {
  const section = document.getElementById('about');
  const canvas = document.getElementById('aboutLightningCanvas');
  if (!section || !canvas) return;

  const isSmallScreen = () => window.innerWidth <= 768;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const config = {
    hue: 212,
    xOffset: 0.0,
    speed: 0.85,
    intensity: isSmallScreen() ? 1.55 : 1.25,
    size: 0.9
  };

  // Smooth Canvas 2D electric lightning fallback for phones where WebGL is disabled
  const run2DFallback = () => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = null;
    let isVisible = false;
    const startTime = performance.now();

    const resize2D = () => {
      const w = Math.max(1, Math.floor(section.clientWidth));
      const h = Math.max(1, Math.floor(section.clientHeight));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    const drawBolt = t => {
      resize2D();
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const pulse = 0.65 + 0.35 * Math.sin(t * 9.3) * Math.cos(t * 3.7);

      // Ambient atmospheric blue glow
      const grad = ctx.createRadialGradient(cx, h * 0.48, 10, cx, h * 0.48, Math.max(w, h) * 0.58);
      grad.addColorStop(0, `rgba(48, 140, 255, ${(0.22 * pulse).toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(26, 95, 220, ${(0.09 * pulse).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(5, 5, 5, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Multi-layered procedural lightning path
      const steps = 28;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const y = (i / steps) * h;
        const n =
          Math.sin(i * 0.55 + t * 2.8) * w * 0.12 +
          Math.sin(i * 1.4 - t * 4.5) * w * 0.055 +
          Math.cos(i * 2.9 + t * 6.2) * w * 0.025;
        pts.push({ x: cx + n, y });
      }

      const strokeBolt = (lineW, color, blur) => {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.lineWidth = lineW;
        ctx.strokeStyle = color;
        ctx.shadowColor = '#3090FF';
        ctx.shadowBlur = blur;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.restore();
      };

      strokeBolt(12, `rgba(48, 140, 255, ${(0.22 * pulse).toFixed(3)})`, 26);
      strokeBolt(4.5, `rgba(110, 190, 255, ${(0.55 * pulse).toFixed(3)})`, 14);
      strokeBolt(1.6, `rgba(225, 242, 255, ${(0.88 * pulse).toFixed(3)})`, 6);
    };

    const loop = () => {
      if (!isVisible) {
        rafId = null;
        return;
      }
      drawBolt((performance.now() - startTime) / 1000.0);
      rafId = requestAnimationFrame(loop);
    };

    const start2D = () => {
      if (!rafId) rafId = requestAnimationFrame(loop);
    };
    const stop2D = () => {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    };

    window.addEventListener('resize', resize2D, { passive: true });
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(entries => {
        isVisible = entries[0].isIntersecting;
        if (isVisible) start2D(); else stop2D();
      }, { rootMargin: '150px 0px', threshold: 0.01 });
      obs.observe(section);
    } else {
      isVisible = true;
      start2D();
    }
  };

  const glOpts = { antialias: false, alpha: false, powerPreference: 'default' };
  const gl = canvas.getContext('webgl', glOpts) || canvas.getContext('experimental-webgl', glOpts);
  if (!gl) {
    run2DFallback();
    return;
  }

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, isSmallScreen() ? 1 : 1.5);
    const displayWidth = Math.max(1, Math.floor(section.clientWidth * dpr));
    const displayHeight = Math.max(1, Math.floor(section.clientHeight * dpr));
    if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
      canvas.width = displayWidth;
      canvas.height = displayHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
  };

  const vertexShaderSource = `
    attribute vec2 aPosition;
    void main() {
      gl_Position = vec4(aPosition, 0.0, 1.0);
    }
  `;

  // Use highp when supported (prevents 16-bit mediump overflow on mobile GPUs)
  // and clamp portrait aspect so the lightning stays centered on phones.
  const octaveCount = isSmallScreen() ? 6 : 8;
  const fragmentShaderSource = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
    #else
      precision mediump float;
    #endif

    uniform vec2 iResolution;
    uniform float iTime;
    uniform float uHue;
    uniform float uXOffset;
    uniform float uSpeed;
    uniform float uIntensity;
    uniform float uSize;

    #define OCTAVE_COUNT ${octaveCount}

    vec3 hsv2rgb(vec3 c) {
      vec3 rgb = clamp(abs(mod(c.x * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
      return c.z * mix(vec3(1.0), rgb, c.y);
    }

    float hash11(float p) {
      p = fract(p * 0.1031);
      p *= p + 33.33;
      p *= p + p;
      return fract(p);
    }

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    mat2 rotate2d(float theta) {
      float c = cos(theta);
      float s = sin(theta);
      return mat2(c, -s, s, c);
    }

    float noise(vec2 p) {
      vec2 ip = floor(p);
      vec2 fp = fract(p);
      float a = hash12(ip);
      float b = hash12(ip + vec2(1.0, 0.0));
      float c = hash12(ip + vec2(0.0, 1.0));
      float d = hash12(ip + vec2(1.0, 1.0));
      vec2 t = smoothstep(0.0, 1.0, fp);
      return mix(mix(a, b, t.x), mix(c, d, t.x), t.y);
    }

    float fbm(vec2 p) {
      float value = 0.0;
      float amplitude = 0.5;
      for (int i = 0; i < OCTAVE_COUNT; ++i) {
        value += amplitude * noise(p);
        p *= rotate2d(0.45);
        p *= 2.0;
        amplitude *= 0.5;
      }
      return value;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / iResolution.xy;
      uv = 2.0 * uv - 1.0;
      float aspect = iResolution.x / max(iResolution.y, 1.0);
      uv.x *= max(aspect, 0.95);
      uv.x += uXOffset;

      float time = mod(iTime * uSpeed, 1000.0);
      float warpScale = aspect < 0.85 ? 1.45 : 2.0;
      uv += warpScale * fbm(uv * uSize + 0.8 * time) - (warpScale * 0.5);

      float dist = abs(uv.x);
      vec3 baseColor = hsv2rgb(vec3(uHue / 360.0, 0.72, 0.88));
      float flicker = mix(0.025, 0.075, hash11(floor(time * 24.0) * 0.17 + time * 0.05));
      vec3 col = baseColor * (flicker / max(dist, 0.002)) * uIntensity;
      col = pow(clamp(col, 0.0, 2.5), vec3(1.08));

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const compileShader = (source, type) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const vertexShader = compileShader(vertexShaderSource, gl.VERTEX_SHADER);
  const fragmentShader = compileShader(fragmentShaderSource, gl.FRAGMENT_SHADER);
  if (!vertexShader || !fragmentShader) {
    run2DFallback();
    return;
  }

  const program = gl.createProgram();
  if (!program) {
    run2DFallback();
    return;
  }
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    run2DFallback();
    return;
  }

  gl.useProgram(program);

  const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
  const vertexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

  const aPosition = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(aPosition);
  gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

  const uniforms = {
    iResolution: gl.getUniformLocation(program, 'iResolution'),
    iTime: gl.getUniformLocation(program, 'iTime'),
    uHue: gl.getUniformLocation(program, 'uHue'),
    uXOffset: gl.getUniformLocation(program, 'uXOffset'),
    uSpeed: gl.getUniformLocation(program, 'uSpeed'),
    uIntensity: gl.getUniformLocation(program, 'uIntensity'),
    uSize: gl.getUniformLocation(program, 'uSize')
  };

  const startTime = performance.now();
  let rafId = null;
  let isVisible = false;

  const drawFrame = elapsedSec => {
    resizeCanvas();
    gl.uniform2f(uniforms.iResolution, canvas.width, canvas.height);
    gl.uniform1f(uniforms.iTime, elapsedSec);
    gl.uniform1f(uniforms.uHue, config.hue);
    gl.uniform1f(uniforms.uXOffset, config.xOffset);
    gl.uniform1f(uniforms.uSpeed, config.speed);
    gl.uniform1f(uniforms.uIntensity, config.intensity);
    gl.uniform1f(uniforms.uSize, config.size);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  const renderLoop = () => {
    if (!isVisible) {
      rafId = null;
      return;
    }
    drawFrame((performance.now() - startTime) / 1000.0);
    rafId = requestAnimationFrame(renderLoop);
  };

  const start = () => {
    if (!rafId) {
      rafId = requestAnimationFrame(renderLoop);
    }
  };

  const stop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  // Start immediately if visible or near viewport, plus IntersectionObserver & scroll check
  const checkInView = () => {
    const r = section.getBoundingClientRect();
    const inView = r.bottom > -200 && r.top < window.innerHeight + 200;
    if (inView !== isVisible) {
      isVisible = inView;
      if (isVisible) start();
      else stop();
    }
  };

  drawFrame(0.5);
  checkInView();

  window.addEventListener('scroll', checkInView, { passive: true });
  window.addEventListener('resize', () => {
    resizeCanvas();
    checkInView();
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        isVisible = entry.isIntersecting;
        if (isVisible) start();
        else stop();
      });
    }, { rootMargin: '200px 0px', threshold: 0.01 });
    observer.observe(section);
  }
}

/* ==========================================================================
   HERO WORDMARK CLICK / TAP "WOW" EFFECT
   Distance-based 3D elastic letter wave + bioluminescent light shockwave & sparks
   ========================================================================== */
function initHeroWordmarkFX() {
  const wordmark = document.getElementById('heroWordmark');
  const hero = document.getElementById('home');
  const canvas = document.getElementById('heroFxCanvas');
  if (!wordmark || !hero || !canvas) return;

  // Split text lines into individual interactive spans while preserving <br>
  const lines = ['NƏRMİN', 'HƏMİDZADƏ'];
  wordmark.innerHTML = lines
    .map(line =>
      Array.from(line)
        .map(ch => `<span class="hero-char">${ch}</span>`)
        .join('')
    )
    .join('<br>');

  const chars = Array.from(wordmark.querySelectorAll('.hero-char'));
  const ctx = canvas.getContext('2d');
  const rings = [];
  const particles = [];
  let rafId = null;

  const resizeFx = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, hero.clientWidth);
    const h = Math.max(1, hero.clientHeight);
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  };

  const spawnBurst = (x, y) => {
    rings.push({ x, y, r: 12, maxR: Math.max(hero.clientWidth, 420) * 0.42, alpha: 0.9, lw: 3.2, color: '0, 210, 148' });
    rings.push({ x, y, r: 4, maxR: Math.max(hero.clientWidth, 420) * 0.3, alpha: 0.75, lw: 1.8, color: '240, 235, 227' });

    const palette = ['240, 235, 227', '0, 210, 148', '96, 195, 255', '255, 255, 255'];
    for (let i = 0; i < 38; i++) {
      const angle = (Math.PI * 2 * i) / 38 + (Math.random() - 0.5) * 0.35;
      const speed = 2.4 + Math.random() * 6.8;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.9,
        size: 1.6 + Math.random() * 3.2,
        life: 1,
        decay: 0.015 + Math.random() * 0.018,
        color: palette[i % palette.length]
      });
    }
  };

  const tickFx = () => {
    if (!ctx) return;
    resizeFx();
    const w = hero.clientWidth;
    const h = hero.clientHeight;
    ctx.clearRect(0, 0, w, h);

    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.r += (r.maxR - r.r) * 0.085 + 2.2;
      r.alpha *= 0.92;
      r.lw *= 0.97;
      if (r.alpha < 0.015) {
        rings.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${r.color}, ${r.alpha.toFixed(3)})`;
      ctx.lineWidth = r.lw;
      ctx.stroke();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.96;
      p.vy = p.vy * 0.96 - 0.04; // gentle underwater upward drift
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color}, ${(p.life * 0.92).toFixed(3)})`;
      ctx.shadowColor = `rgba(${p.color}, 0.7)`;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    if (rings.length || particles.length) {
      rafId = requestAnimationFrame(tickFx);
    } else {
      ctx.clearRect(0, 0, w, h);
      rafId = null;
    }
  };

  wordmark.addEventListener('click', e => {
    const heroRect = hero.getBoundingClientRect();
    const clickX = e.clientX || (heroRect.left + heroRect.width * 0.5);
    const clickY = e.clientY || (heroRect.top + heroRect.height * 0.45);

    // Distance-staggered 3D elastic ripple across every letter
    chars.forEach(ch => {
      const r = ch.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.5;
      const dist = Math.hypot(cx - clickX, cy - clickY);
      const delayMs = Math.min(340, Math.round(dist * 0.55));

      ch.classList.remove('is-wave');
      void ch.offsetWidth;
      ch.style.animationDelay = `${delayMs}ms`;
      ch.classList.add('is-wave');
    });

    resizeFx();
    spawnBurst(clickX - heroRect.left, clickY - heroRect.top);
    if (!rafId) rafId = requestAnimationFrame(tickFx);
  });

  window.addEventListener('resize', resizeFx, { passive: true });
}

/* ==========================================================================
   MINIMALIST SCULPTED FOOTER "nermin" — CURSOR & TOUCH GLASS RIM-LIGHT
   ========================================================================== */
function initFooterMonumentFX() {
  const footer = document.getElementById('siteFooter');
  const wrap = document.getElementById('footerMonumentWrap');
  const svg = document.getElementById('footerMonumentSvg');
  const rimGrad = document.getElementById('nerminRimGrad');
  const sheenGrad = document.getElementById('nerminSheenGrad');
  if (!footer || !wrap || !svg || !rimGrad || !sheenGrad) return;

  let targetX = 600;
  let targetY = 140;
  let currX = 600;
  let currY = 140;
  let hovering = false;
  let isVisible = false;
  let rafId = null;

  const updatePointer = (clientX, clientY) => {
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = Math.max(-100, Math.min(1300, ((clientX - rect.left) / rect.width) * 1200));
    targetY = Math.max(-40, Math.min(320, ((clientY - rect.top) / rect.height) * 280));
  };

  const onMove = (x, y) => {
    hovering = true;
    updatePointer(x, y);
    if (!rafId && isVisible) rafId = requestAnimationFrame(animate);
  };

  footer.addEventListener('pointerenter', e => onMove(e.clientX, e.clientY));
  footer.addEventListener('pointermove', e => onMove(e.clientX, e.clientY));
  footer.addEventListener('pointerleave', () => { hovering = false; });
  footer.addEventListener('touchstart', e => {
    if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  footer.addEventListener('touchmove', e => {
    if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  footer.addEventListener('touchend', () => { hovering = false; }, { passive: true });

  const animate = now => {
    if (!isVisible) {
      rafId = null;
      return;
    }
    if (!hovering) {
      const t = now * 0.00075;
      targetX = 600 + Math.sin(t) * 460;
      targetY = 135 + Math.cos(t * 1.35) * 65;
    }
    const ease = hovering ? 0.24 : 0.08;
    currX += (targetX - currX) * ease;
    currY += (targetY - currY) * ease;

    const sx = currX.toFixed(1);
    const sy = currY.toFixed(1);
    rimGrad.setAttribute('cx', sx);
    rimGrad.setAttribute('cy', sy);
    sheenGrad.setAttribute('cx', sx);
    sheenGrad.setAttribute('cy', sy);

    rafId = requestAnimationFrame(animate);
  };

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(entries => {
      isVisible = entries[0].isIntersecting;
      if (isVisible && !rafId) rafId = requestAnimationFrame(animate);
    }, { rootMargin: '180px 0px', threshold: 0.01 });
    obs.observe(footer);
  } else {
    isVisible = true;
    rafId = requestAnimationFrame(animate);
  }
}

/* ==========================================================================
   GETLAYERS MIRROR HALL — INFINITE CONCAVE 3D CYLINDRICAL RING WITH INERTIA
   Center card is deepest; outer cards sweep forward along the concave arc.
   ========================================================================== */
function initMirrorHall() {
  const viewport = document.getElementById('mirrorHallViewport');
  const cards = Array.from(document.querySelectorAll('.mh-card'));
  const currEl = document.getElementById('mhCurr');
  const titleEl = document.getElementById('mhTitle');
  const dotsWrap = document.getElementById('mhDots');
  const prevBtn = document.getElementById('mhPrev');
  const nextBtn = document.getElementById('mhNext');

  if (!viewport || !cards.length) return;

  const N = cards.length;
  const stepAngle = (Math.PI * 2) / N;

  // Build pagination dots
  const dots = [];
  if (dotsWrap) {
    cards.forEach((_, idx) => {
      const btn = document.createElement('button');
      btn.className = 'mh-dot';
      btn.setAttribute('aria-label', `Şəkil ${idx + 1}`);
      btn.addEventListener('click', () => spinToIndex(idx));
      dotsWrap.appendChild(btn);
      dots.push(btn);
    });
  }

  let angle = 0; // current ring rotation in radians
  let velocity = 0;
  let targetAngle = null;
  let isDragging = false;
  let startX = 0;
  let lastX = 0;
  let dragDistance = 0;
  let activeIndex = -1;
  let rafId = null;

  const wrapAngle = a => {
    let r = ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    return r;
  };

  const updateHud = idx => {
    if (idx === activeIndex) return;
    activeIndex = idx;
    if (currEl) currEl.textContent = String(idx + 1).padStart(2, '0');
    if (titleEl) {
      titleEl.classList.add('is-fading');
      const nextTitle = cards[idx].dataset.title || '';
      setTimeout(() => {
        titleEl.textContent = nextTitle;
        titleEl.classList.remove('is-fading');
      }, 90);
    }
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  };

  const renderRing = () => {
    const vw = viewport.clientWidth || window.innerWidth;
    const isMob = vw <= 768;
    // Deep concave 3D oval amphitheater: center card sits deepest & smaller,
    // outer cards sweep forward toward camera and angle sharply inward
    const radiusX = isMob ? Math.max(320, vw * 0.88) : Math.min(680, vw * 0.48);
    const radiusZ = isMob ? 370 : 690;
    const baseDepth = isMob ? -340 : -560;

    let closestIdx = 0;
    let closestAbs = Infinity;

    for (let i = 0; i < N; i++) {
      const card = cards[i];
      const theta = wrapAngle(i * stepAngle - angle);
      const absT = Math.abs(theta);

      if (absT < closestAbs) {
        closestAbs = absT;
        closestIdx = i;
      }

      // Show cards on the visible concave arc (~±105 degrees)
      if (absT > 1.82) {
        card.style.opacity = '0';
        card.style.pointerEvents = 'none';
        continue;
      }

      // Concave oval museum geometry: x spreads along arc, z pulls FORWARD dramatically
      const x = Math.sin(theta) * radiusX;
      const z = baseDepth + (1 - Math.cos(theta)) * radiusZ;
      const rotY = -(theta * 180) / Math.PI * 1.02;
      const opacity = absT > 1.32 ? Math.max(0, 1 - (absT - 1.32) / 0.5) : 1;
      const zIndex = Math.round(50 + (1 - Math.cos(theta)) * 45);

      card.style.transform = `translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg)`;
      card.style.opacity = opacity.toFixed(3);
      card.style.zIndex = String(zIndex);
      card.style.pointerEvents = absT < 1.38 ? 'auto' : 'none';
    }

    updateHud(closestIdx);
  };

  const step = () => {
    let keepGoing = false;

    if (!isDragging) {
      if (targetAngle !== null) {
        const diff = targetAngle - angle;
        angle += diff * 0.12;
        if (Math.abs(diff) > 0.0008) {
          keepGoing = true;
        } else {
          angle = targetAngle;
          targetAngle = null;
        }
      } else if (Math.abs(velocity) > 0.0004) {
        angle += velocity;
        velocity *= 0.935;
        keepGoing = true;
        // Soft magnetic snap to nearest card as momentum settles
        if (Math.abs(velocity) < 0.0035) {
          const snapped = Math.round(angle / stepAngle) * stepAngle;
          targetAngle = snapped;
          velocity = 0;
        }
      }
    } else {
      keepGoing = true;
    }

    renderRing();

    if (keepGoing) {
      rafId = requestAnimationFrame(step);
    } else {
      rafId = null;
    }
  };

  const kick = () => {
    if (!rafId) rafId = requestAnimationFrame(step);
  };

  const spinBy = deltaSteps => {
    const currentStep = Math.round((targetAngle !== null ? targetAngle : angle) / stepAngle);
    targetAngle = (currentStep + deltaSteps) * stepAngle;
    velocity = 0;
    kick();
  };

  const spinToIndex = idx => {
    const currentMod = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const desired = idx * stepAngle;
    const diff = wrapAngle(desired - currentMod);
    targetAngle = angle + diff;
    velocity = 0;
    kick();
  };

  // Pointer drag (desktop mouse + mobile touch)
  viewport.addEventListener('pointerdown', e => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDragging = true;
    targetAngle = null;
    velocity = 0;
    startX = e.clientX;
    lastX = e.clientX;
    dragDistance = 0;
    viewport.classList.add('is-dragging');
    kick();
  });

  window.addEventListener('pointermove', e => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    dragDistance += Math.abs(dx);
    const sensitivity = viewport.clientWidth <= 768 ? 0.0046 : 0.0028;
    const deltaAngle = -dx * sensitivity;
    angle += deltaAngle;
    velocity = deltaAngle * 0.85;
  }, { passive: true });

  const endDrag = () => {
    if (!isDragging) return;
    isDragging = false;
    viewport.classList.remove('is-dragging');
    kick();
  };

  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  // Prevent accidental lightbox open right after dragging
  cards.forEach(card => {
    card.addEventListener('click', e => {
      if (dragDistance > 10) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    }, true);
  });

  if (prevBtn) prevBtn.addEventListener('click', () => spinBy(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => spinBy(1));

  window.addEventListener('resize', renderRing, { passive: true });

  // Initial draw
  renderRing();
}
