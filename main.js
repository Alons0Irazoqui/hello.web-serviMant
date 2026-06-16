/* ═══════════════════════════════════════════════════════════════
   SERVIMANT — main.js  v2  |  Big Tech Level Animations
   100% JavaScript Nativo — sin librerías externas
   ═══════════════════════════════════════════════════════════════ */

/* ─── UTILIDADES ─────────────────────────────────────────────── */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* Ease functions */
const ease = {
  outExpo:  t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
  outBack:  t => { const c1=1.70158, c3=c1+1; return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2); },
  inOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  outCubic:  t => 1 - Math.pow(1 - t, 3),
};

/* Animador RAF nativo */
function animate({ duration = 600, easing = ease.outExpo, from = 0, to = 1, onUpdate, onComplete }) {
  const start = performance.now();
  function frame(now) {
    const elapsed = Math.min((now - start) / duration, 1);
    const value   = from + (to - from) * easing(elapsed);
    onUpdate(value, elapsed);
    if (elapsed < 1) requestAnimationFrame(frame);
    else onComplete?.();
  }
  requestAnimationFrame(frame);
}

/* ─── LOADER PREMIUM ──────────────────────────────────────────── */
const loader = qs('#pageLoader');

function hideLoader() {
  document.body.classList.remove('loading');
  document.body.querySelectorAll('.navbar, main, footer').forEach(el => {
    el.style.visibility = '';
  });

  /* Fade out suave */
  let start = null;
  const dur  = 700;
  function step(ts) {
    if (!start) start = ts;
    const p = Math.min((ts - start) / dur, 1);
    loader.style.opacity = 1 - ease.outCubic(p);
    if (p < 1) {
      requestAnimationFrame(step);
    } else {
      loader.classList.add('hidden');
      loader.style.opacity = '';
      /* Lanzar animaciones del hero tras ocultar el loader */
      launchHeroAnimations();
    }
  }
  requestAnimationFrame(step);
}

/* Duración mínima del loader para que se vea premium */
const LOADER_MIN = 1800; /* ms */
const loadStart  = performance.now();

window.addEventListener('load', () => {
  const elapsed = performance.now() - loadStart;
  const wait    = Math.max(0, LOADER_MIN - elapsed);
  setTimeout(hideLoader, wait);
});

/* ─── PARTÍCULAS EN CANVAS ────────────────────────────────────── */
function initParticles() {
  const canvas = qs('#heroCanvas');
  if (!canvas) return;
  const ctx    = canvas.getContext('2d');

  let W, H, particles = [];

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  /* Crear partículas */
  const COUNT = window.innerWidth < 768 ? 30 : 60;
  for (let i = 0; i < COUNT; i++) {
    particles.push({
      x:     Math.random() * W,
      y:     Math.random() * H,
      r:     Math.random() * 1.5 + 0.3,
      vx:    (Math.random() - 0.5) * 0.25,
      vy:    (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.5 + 0.1,
      hue:   Math.random() > 0.5 ? 210 : 190,  /* azul o cian */
    });
  }

  /* Conexiones entre partículas cercanas */
  function drawConnections() {
    const MAX_DIST = 120;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < MAX_DIST) {
          const alpha = (1 - dist / MAX_DIST) * 0.12;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(0,180,255,${alpha})`;
          ctx.lineWidth   = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function drawFrame() {
    ctx.clearRect(0, 0, W, H);

    particles.forEach(p => {
      /* Movimiento */
      p.x += p.vx;
      p.y += p.vy;

      /* Rebote en bordes */
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;

      /* Pulso de alpha */
      p.alpha += Math.sin(Date.now() * 0.001 + p.x) * 0.002;
      p.alpha  = Math.max(0.05, Math.min(0.6, p.alpha));

      /* Dibujar punto */
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue},100%,70%,${p.alpha})`;
      ctx.fill();
    });

    drawConnections();
    requestAnimationFrame(drawFrame);
  }

  drawFrame();
}

/* ─── ORBES ANIMADOS (MOUSE REACTIVE) ────────────────────────── */
function initGlowOrbs() {
  const orbs = qsa('.glow-orb');
  if (!orbs.length) return;

  let mx = 0, my = 0;
  let cx = 0, cy = 0;

  document.addEventListener('mousemove', e => {
    mx = (e.clientX / window.innerWidth  - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  function updateOrbs() {
    /* Suavizado para movimiento fluido */
    cx += (mx - cx) * 0.04;
    cy += (my - cy) * 0.04;

    orbs[0]?.style.setProperty('transform', `translate(${cx * 30}px, ${cy * 20}px)`);
    orbs[1]?.style.setProperty('transform', `translate(${-cx * 20}px, ${-cy * 15}px)`);
    orbs[2]?.style.setProperty('transform', `translate(${cx * 15}px, ${cy * 25}px)`);

    requestAnimationFrame(updateOrbs);
  }
  updateOrbs();
}

/* ─── PARALLAX DEL MOUSE EN TARJETAS FLOTANTES ───────────────── */
function initParallax() {
  const hero       = qs('#inicio');
  const parallaxEls = qsa('[data-parallax]', hero);
  if (!parallaxEls.length) return;

  let tx = 0, ty = 0;
  let cx = 0, cy = 0;

  hero.addEventListener('mousemove', e => {
    const rect = hero.getBoundingClientRect();
    tx = ((e.clientX - rect.left) / rect.width  - 0.5) * 2;
    ty = ((e.clientY - rect.top)  / rect.height - 0.5) * 2;
  }, { passive: true });

  hero.addEventListener('mouseleave', () => {
    tx = 0; ty = 0;
  });

  const photoBgEl = document.querySelector('.hero-photo-bg');

  function updateParallax() {
    cx += (tx - cx) * 0.06;
    cy += (ty - cy) * 0.06;

    parallaxEls.forEach(el => {
      const depth = parseFloat(el.dataset.depth || 0.05);
      const xMove = cx * depth * 80;
      const yMove = cy * depth * 60;
      el.style.transform = `translate(${xMove}px, ${yMove}px)`;
    });

    /* Parallax sutil en la foto de fondo — efecto de profundidad */
    if (photoBgEl) {
      const px = cx * 12;
      const py = cy * 8;
      photoBgEl.style.backgroundPosition = `calc(center + ${px}px) calc(30% + ${py}px)`;
    }

    requestAnimationFrame(updateParallax);
  }
  updateParallax();
}

/* ─── TILT 3D EN TARJETAS ────────────────────────────────────── */
function initCardTilt() {
  const cards = qsa('.service-card, .benefit-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const cx     = (e.clientX - rect.left) / rect.width  - 0.5;
      const cy     = (e.clientY - rect.top)  / rect.height - 0.5;
      const rotX   = cy * -8;
      const rotY   = cx *  8;
      card.style.transform = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ─── ANIMACIONES DE ENTRADA DEL HERO ────────────────────────── */
function launchHeroAnimations() {
  /* 1. Animar elementos hero-anim con delay escalonado */
  const heroAnims = qsa('.hero-anim');
  heroAnims.forEach(el => {
    const delay = parseInt(el.dataset.delay || 0);
    setTimeout(() => {
      el.classList.add('is-visible');
    }, delay);
  });

  /* 2. Tarjeta visual central */
  const visualCard = qs('.hero-visual-card');
  if (visualCard) {
    setTimeout(() => visualCard.classList.add('is-visible'), 350);
  }

  /* 3. Tarjetas flotantes */
  setTimeout(() => {
    qsa('.float-card').forEach(card => card.classList.add('is-visible'));
  }, 700);

  /* 4. Scroll indicator */
  setTimeout(() => {
    const si = qs('#scrollIndicator');
    if (si) si.classList.add('is-visible');
  }, 1200);

  /* 5. Animar chips de forma individual en cascada */
  setTimeout(() => {
    qsa('.service-chip').forEach((chip, i) => {
      chip.style.opacity = '0';
      chip.style.transform = 'translateY(10px) scale(0.92)';
      chip.style.transition = `opacity 0.4s ease, transform 0.4s var(--ease-out-back)`;
      setTimeout(() => {
        chip.style.opacity = '1';
        chip.style.transform = 'translateY(0) scale(1)';
      }, i * 80);
    });
  }, 500);

  /* 6. Efecto de reveal en el título letra por letra */
  animateTitleWords();

  /* 7. Revelar foto de fondo con fade elegante */
  const photoBg = document.querySelector('.hero-photo-bg');
  if (photoBg) {
    requestAnimationFrame(() => {
      setTimeout(() => photoBg.classList.add('photo-revealed'), 80);
    });
  }

  /* 8. Iniciar sistemas */
  initParticles();
  initGlowOrbs();
  initParallax();
  initTitleEffect();
}

/* Animación de palabras del título principal */
function animateTitleWords() {
  const title = qs('.hero-title');
  if (!title) return;

  /* Envolver texto en spans por línea (nodos de texto) */
  /* El título ya tiene <br> y <span>, no tocamos el DOM interno */
  /* Solo añadimos la clase de visibilidad después de .is-visible */
}

/* ─── NAVBAR SCROLL ──────────────────────────────────────────── */
function initNavbar() {
  const navbar = qs('#navbar');
  const toggle = qs('#menuToggle');
  const menu   = qs('#mobileMenu');

  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    lastScroll = y;
  }, { passive: true });

  toggle?.addEventListener('click', () => {
    const isOpen = !menu.classList.contains('hidden');
    if (isOpen) {
      menu.style.maxHeight = menu.scrollHeight + 'px';
      requestAnimationFrame(() => {
        menu.style.maxHeight = '0';
        menu.style.opacity   = '0';
        setTimeout(() => menu.classList.add('hidden'), 300);
      });
    } else {
      menu.classList.remove('hidden');
      menu.style.maxHeight = '0';
      menu.style.opacity   = '0';
      menu.style.overflow  = 'hidden';
      menu.style.transition = 'max-height 0.35s ease, opacity 0.3s ease';
      requestAnimationFrame(() => {
        menu.style.maxHeight = menu.scrollHeight + 'px';
        menu.style.opacity   = '1';
      });
    }
  });

  menu?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      menu.style.maxHeight = '0';
      menu.style.opacity   = '0';
      setTimeout(() => menu.classList.add('hidden'), 300);
    });
  });
}

/* ─── SCROLL REVEAL PARA SECCIONES ───────────────────────────── */
function initScrollReveal() {
  /* Añadir stagger delay a las cards dentro de grids */
  qsa('.service-card, .benefit-card, .stat-item, .process-step').forEach((el, i) => {
    const mod = i % 4;
    el.style.setProperty('--stagger', mod * 80 + 'ms');
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el    = entry.target;
        const delay = el.style.getPropertyValue('--stagger') || '0ms';
        el.style.transitionDelay = delay;
        el.classList.add('revealed');
        revealObserver.unobserve(el);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  qsa('.reveal-on-scroll').forEach(el => revealObserver.observe(el));
}

/* ─── CONTADORES ANIMADOS ────────────────────────────────────── */
function initCounters() {
  const countersObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll('.stat-number').forEach(el => {
        const target = parseInt(el.dataset.target);
        animate({
          duration: 1800,
          easing:   ease.outCubic,
          from: 0,
          to: target,
          onUpdate: v => { el.textContent = Math.round(v); },
        });
      });
      countersObserver.unobserve(entry.target);
    });
  }, { threshold: 0.4 });

  const statsSection = qs('.stats-section');
  if (statsSection) countersObserver.observe(statsSection);
}

/* ─── FORMULARIO → WHATSAPP ──────────────────────────────────── */
function initContactForm() {
  const form = qs('#contactForm');
  if (!form) return;

  const btn = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', e => {
    e.preventDefault();
    const fd       = new FormData(form);
    const nombre   = fd.get('nombre')   || '';
    const telefono = fd.get('telefono') || '';
    const servicio = fd.get('servicio') || '';
    const mensaje  = fd.get('mensaje')  || '';

    /* Feedback visual en el botón */
    const original = btn.innerHTML;
    btn.innerHTML = '<svg class="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" stroke-dasharray="40" stroke-dashoffset="10"/></svg> Abriendo WhatsApp...';
    btn.disabled = true;

    setTimeout(() => {
      const text = encodeURIComponent(
        `Hola ServiMant, soy ${nombre}.\n` +
        (telefono ? `Tel: ${telefono}\n`      : '') +
        (servicio ? `Servicio: ${servicio}\n` : '') +
        (mensaje  ? `Mensaje: ${mensaje}`     : '')
      );
      window.open(`https://wa.me/5215538652893?text=${text}`, '_blank');
      btn.innerHTML = original;
      btn.disabled  = false;
      form.reset();
    }, 600);
  });
}

/* ─── SMOOTH SCROLL ──────────────────────────────────────────── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();

      const startY  = window.scrollY;
      const endY    = target.getBoundingClientRect().top + startY - 80;
      const dist    = endY - startY;

      animate({
        duration: 900,
        easing:   ease.inOutSine,
        from: 0, to: 1,
        onUpdate: t => window.scrollTo(0, startY + dist * t),
      });
    });
  });
}

/* ─── HOVER MAGNÉTICO EN BOTONES CTA ────────────────────────── */
function initMagneticButtons() {
  qsa('.btn-primary, .btn-secondary, .whatsapp-float').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const cx   = (e.clientX - rect.left - rect.width  / 2) * 0.25;
      const cy   = (e.clientY - rect.top  - rect.height / 2) * 0.25;
      btn.style.transform = `translate(${cx}px, ${cy}px) translateY(-2px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transition = 'transform 0.4s var(--ease-out-back)';
      btn.style.transform  = '';
      setTimeout(() => { btn.style.transition = ''; }, 400);
    });
  });
}

/* ─── NAVBAR ACTIVE HIGHLIGHT ────────────────────────────────── */
function initNavHighlight() {
  const sections = qsa('section[id]');
  const navLinks = qsa('.nav-link');

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          const active = link.getAttribute('href') === `#${id}`;
          link.style.color = active ? 'var(--cyan)' : '';
          link.style.fontWeight = active ? '600' : '';
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => obs.observe(s));
}

/* ─── GRADIENTE ANIMADO DE FONDO ─────────────────────────────── */
function initAnimatedGradient() {
  const heroBg = qs('.hero-bg');
  if (!heroBg) return;

  let angle = 0;
  function tick() {
    angle = (angle + 0.08) % 360;
    /* Mueve suavemente el punto focal del gradiente */
    const x = 50 + Math.sin(angle * Math.PI / 180) * 10;
    const y = 50 + Math.cos(angle * Math.PI / 180) * 8;
    heroBg.style.background = `
      radial-gradient(ellipse at ${x}% ${y}%, rgba(0,119,255,0.1) 0%, transparent 55%),
      radial-gradient(ellipse at ${100-x}% ${100-y}%, rgba(0,212,255,0.07) 0%, transparent 50%),
      #080c14
    `;
    requestAnimationFrame(tick);
  }
  tick();
}

/* ─── EFECTO GLITCH SUAVE EN TÍTULO ─────────────────────────── */
function initTitleEffect() {
  const title = qs('.hero-title');
  if (!title) return;

  /* Brillo periódico en el texto gradiente */
  const gradSpan = title.querySelector('.text-gradient');
  if (!gradSpan) return;

  function pulse() {
    gradSpan.style.filter = 'brightness(1.3) drop-shadow(0 0 8px rgba(0,212,255,0.6))';
    setTimeout(() => {
      gradSpan.style.filter = '';
    }, 200);
  }

  /* Pulso cada 4 segundos */
  setInterval(pulse, 4000);
}

/* ─── INICIALIZACIÓN PRINCIPAL ───────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  /* Marcar body como loading */
  document.body.classList.add('loading');

  /* Inits que no dependen del loader */
  initNavbar();
  initScrollReveal();
  initCounters();
  initContactForm();
  initSmoothScroll();
  initMagneticButtons();
  initNavHighlight();
  initAnimatedGradient();
  initCardTilt();

  /* El resto lo lanza hideLoader() → launchHeroAnimations() */
});

/* Fallback por si 'load' no dispara (ej. CDN lento) */
setTimeout(() => {
  if (document.body.classList.contains('loading')) {
    hideLoader();
  }
}, 4000);
