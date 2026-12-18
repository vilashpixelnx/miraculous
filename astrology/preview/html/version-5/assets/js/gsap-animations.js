/* ============================================================
   Astrology — gsap-animations.js
   GSAP hero entrance, scroll triggers, parallax, transitions
   ============================================================ */

'use strict';

/* Wait for GSAP to be loaded */
const waitGSAP = (cb) => {
  if (window.gsap) { cb(); return; }
  const interval = setInterval(() => {
    if (window.gsap) { clearInterval(interval); cb(); }
  }, 50);
};

waitGSAP(() => {

  /* Register ScrollTrigger if available */
  if (window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ── Hero Entrance ────────────────────────────────────── */
  const heroTL = gsap.timeline({ defaults: { ease: 'power4.out' } });

  const eyebrow = document.querySelector('.hero-eyebrow');
  const title   = document.querySelector('.hero-title');
  const sub     = document.querySelector('.hero-subtitle');
  const ctas    = document.querySelector('.hero-ctas');
  const hint    = document.querySelector('.hero-scroll-hint');

  if (eyebrow) heroTL.to(eyebrow, { opacity: 1, y: 0, duration: 1 }, 0.3);
  if (title)   heroTL.to(title,   { opacity: 1, y: 0, duration: 1.2 }, 0.5);
  if (sub)     heroTL.to(sub,     { opacity: 1, y: 0, duration: 1 }, 0.8);
  if (ctas)    heroTL.to(ctas,    { opacity: 1, y: 0, duration: 0.9 }, 1.1);
  if (hint)    heroTL.to(hint,    { opacity: 1, duration: 0.8 }, 1.5);

  /* planets entrance */
  gsap.from('.planet', {
    scale: 0, opacity: 0, duration: 1.4, stagger: 0.3,
    ease: 'back.out(1.5)', delay: 0.5
  });

  /* ── Section Scroll Reveals ───────────────────────────── */
  if (window.ScrollTrigger) {

    /* Feature cards */
    gsap.utils.toArray('.feature-card').forEach((card, i) => {
      gsap.from(card, {
        scrollTrigger: { trigger: card, start: 'top 85%', toggleActions: 'play none none none' },
        y: 50, opacity: 0, duration: 0.9, delay: i * 0.1, ease: 'power3.out'
      });
    });

    /* Section headers */
    gsap.utils.toArray('.section-header').forEach(header => {
      gsap.from(header.children, {
        scrollTrigger: { trigger: header, start: 'top 80%', toggleActions: 'play none none none' },
        y: 30, opacity: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out'
      });
    });

    /* Zodiac panel */
    const zodiacPanel = document.querySelector('.zodiac-info-panel');
    if (zodiacPanel) {
      gsap.from(zodiacPanel, {
        scrollTrigger: { trigger: '#zodiac', start: 'top 70%' },
        x: 60, opacity: 0, duration: 1, ease: 'power3.out'
      });
    }

    /* Wheel */
    const wheelWrap = document.querySelector('.zodiac-wheel-wrap');
    if (wheelWrap) {
      gsap.from(wheelWrap, {
        scrollTrigger: { trigger: '#zodiac', start: 'top 70%' },
        x: -60, opacity: 0, duration: 1, ease: 'power3.out'
      });
    }

    /* Horoscope cards */
    gsap.utils.toArray('.horo-card').forEach((card, i) => {
      gsap.from(card, {
        scrollTrigger: { trigger: card, start: 'top 88%' },
        y: 40, opacity: 0, duration: 0.7, delay: i * 0.07, ease: 'power3.out'
      });
    });

    /* Tarot cards */
    gsap.utils.toArray('.tarot-card').forEach((card, i) => {
      gsap.from(card, {
        scrollTrigger: { trigger: '#tarot', start: 'top 75%' },
        rotationY: 90, opacity: 0, duration: 0.9, delay: i * 0.15, ease: 'back.out(1.2)'
      });
    });

    /* Booking CTA */
    const bookingInner = document.querySelector('.booking-inner');
    if (bookingInner) {
      gsap.from(bookingInner.children, {
        scrollTrigger: { trigger: '#booking-cta', start: 'top 70%' },
        y: 40, opacity: 0, duration: 0.9, stagger: 0.18, ease: 'power3.out'
      });
    }

    /* Parallax background sections */
    gsap.utils.toArray('[data-parallax]').forEach(el => {
      const speed = parseFloat(el.dataset.parallax) || 0.3;
      gsap.to(el, {
        scrollTrigger: { trigger: el, scrub: true },
        y: () => el.offsetHeight * speed * -1,
        ease: 'none'
      });
    });

    /* Cosmic divider reveal */
    gsap.utils.toArray('.cosmic-divider').forEach(d => {
      gsap.from(d, {
        scrollTrigger: { trigger: d, start: 'top 90%' },
        scaleX: 0, duration: 1.2, ease: 'power3.out', transformOrigin: 'center'
      });
    });
  }

  /* ── Hover Magnetic Buttons ───────────────────────────── */
  document.querySelectorAll('.btn-primary, .btn-gold').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width  / 2;
      const y = e.clientY - r.top  - r.height / 2;
      gsap.to(btn, { x: x * 0.18, y: y * 0.18, duration: 0.4, ease: 'power2.out' });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,0.5)' });
    });
  });

  /* ── Counter up animation ─────────────────────────────── */
  document.querySelectorAll('[data-count]').forEach(el => {
    if (!window.ScrollTrigger) return;
    const end = parseInt(el.dataset.count);
    ScrollTrigger.create({
      trigger: el, start: 'top 80%', once: true,
      onEnter: () => {
        gsap.to({ val: 0 }, {
          val: end, duration: 1.8, ease: 'power2.out',
          onUpdate: function() { el.textContent = Math.floor(this.targets()[0].val) + (el.dataset.suffix || ''); }
        });
      }
    });
  });

  /* ── Smooth Scroll for anchor links ───────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      gsap.to(window, { scrollTo: { y: target, offsetY: 80 }, duration: 1.2, ease: 'power3.inOut' });
    });
  });

});
