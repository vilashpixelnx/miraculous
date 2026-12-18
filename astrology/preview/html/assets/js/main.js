/* Astrology – landing page interactions (no dependencies) */
(() => {
  const doc = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];

  /* Header state */
  const header = $('[data-header]');
  const buyBar = $('[data-buy-bar]');
  const hero = $('.hero');
  const darkSections = $$('.demos, .shop, .section-dark, .cta-sky');
  const demoSection = $('.demos');
  const onScroll = () => {
    const y = window.scrollY;
    const hh = header.offsetHeight;
    header.classList.toggle('is-scrolled', y > 12);
    header.classList.toggle('is-dark', !doc.classList.contains('nav-open') && darkSections.some((s) => {
      const r = s.getBoundingClientRect();
      return r.top <= hh / 2 && r.bottom >= hh / 2;
    }));
    if (buyBar && hero) {
      buyBar.classList.toggle('is-visible', y > hero.offsetHeight * 0.8);
      // the demo showcase has its own buy button, so keep the bar out of the way there
      const r = demoSection && demoSection.getBoundingClientRect();
      buyBar.classList.toggle('is-suppressed', !!r && r.top < window.innerHeight && r.bottom > 0);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile navigation */
  const toggle = $('[data-nav-toggle]');
  const setNav = (open) => {
    doc.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setNav(!doc.classList.contains('nav-open')));
  $$('.main-nav a').forEach((a) => a.addEventListener('click', () => setNav(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });

  /* Active nav link */
  const navLinks = $$('.main-nav a');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach((a) => { const s = $(a.getAttribute('href')); if (s) sectionObserver.observe(s); });

  /* Count-up numbers */
  const countUp = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const group = 'group' in el.dataset;                    // data-group: 16,250 style thousands separators
    const fmt = (v) => (group ? v.toLocaleString('en-US') : String(v));
    if (reduceMotion || !doc.classList.contains('js')) { el.textContent = fmt(target) + suffix; return; }
    const start = performance.now();
    const dur = group ? 2000 : 1400;
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const n = fmt(Math.round(target * eased));
      el.textContent = ('nopad' in el.dataset || group ? n : n.padStart(String(target).length, '0')) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* Scroll reveal */
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      $$('[data-count]', entry.target).forEach(countUp);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => revealObserver.observe(el));

  /* Hero: curved 3D demo carousel (infinite, auto-drifting, draggable) */
  const initCarousel = (root) => {
    const cards = $$('.c-card', root);
    const N = cards.length;
    if (!N) return;
    const animated = !reduceMotion && doc.classList.contains('js');

    const AUTO_SPEED = 0.00028;       // cards per ms (~3.6s per card)
    let offset = 0;                   // which card sits in the centre (float)
    let velocity = animated ? AUTO_SPEED : 0;
    let targetVelocity = velocity;
    let snapTo = null;
    let spread = animated ? 0 : 1;    // intro: cards fan out from the centre
    let introStart = null;
    let cardW = cards[0].offsetWidth;
    let running = false;
    let last = 0;
    let hovering = false;

    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const wrap = (x) => { x = ((x % N) + N) % N; return x > N / 2 ? x - N : x; };
    const easeOut = (t) => 1 - Math.pow(1 - t, 4);

    const layout = () => {
      const centre = ((Math.round(offset) % N) + N) % N;
      cards.forEach((card, i) => {
        const x = wrap(i - offset) * spread;
        const ax = Math.abs(x);
        const s = Math.sign(x);
        if (ax > 3.4) { card.style.opacity = '0'; card.style.visibility = 'hidden'; return; }
        const dist = ax <= 1 ? ax * 0.9 : 0.9 + (ax - 1) * 0.7;
        const tx = s * dist * cardW;
        const tz = -Math.min(ax, 3.4) * 280;
        const ty = ax * ax * 9;
        const ry = clamp(-x * 30, -62, 62);
        const rz = x * 1.4;
        const op = ax <= 2.3 ? 1 : clamp(1 - (ax - 2.3) / 0.9, 0, 1);
        card.style.visibility = 'visible';
        card.style.opacity = String(op * (animated ? clamp(spread * 1.6, 0, 1) : 1));
        card.style.zIndex = String(100 - Math.round(ax * 10));
        card.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
        const isCentre = i === centre;
        card.classList.toggle('is-center', isCentre);
        card.tabIndex = ax < 1.5 ? 0 : -1;
        card.setAttribute('aria-hidden', ax < 1.5 ? 'false' : 'true');
      });
    };

    const frame = (now) => {
      if (!running) return;
      const dt = Math.min(now - (last || now), 50);
      last = now;

      if (animated && spread < 1) {
        if (introStart === null) introStart = now;
        spread = easeOut(clamp((now - introStart) / 1600, 0, 1));
      }

      if (!dragging) {
        if (snapTo !== null) {
          offset += (snapTo - offset) * Math.min(1, dt * 0.009);
          if (Math.abs(snapTo - offset) < 0.001) { offset = snapTo; snapTo = null; }
        } else {
          targetVelocity = animated && !hovering ? AUTO_SPEED : 0;
          velocity += (targetVelocity - velocity) * Math.min(1, dt * 0.004);
          offset += velocity * dt;
        }
      }
      layout();
      requestAnimationFrame(frame);
    };

    const start = () => { if (running) return; running = true; last = 0; requestAnimationFrame(frame); };
    const stop = () => { running = false; };
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(root);

    /* Hover slows the drift to a stop so a card can be inspected */
    root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hovering = true; });
    root.addEventListener('pointerleave', () => { hovering = false; });

    /* Drag / swipe with inertia */
    let dragging = false, moved = false, startX = 0, startOffset = 0, lastX = 0, lastT = 0, dragVel = 0;
    root.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      dragging = true; moved = false; snapTo = null;
      startX = lastX = e.clientX; startOffset = offset; lastT = performance.now(); dragVel = 0;
      root.setPointerCapture(e.pointerId);
    });
    root.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5) { moved = true; root.classList.add('is-dragging'); }
      offset = startOffset - dx / (cardW * 0.8);
      const t = performance.now();
      dragVel = -(e.clientX - lastX) / (cardW * 0.8) / Math.max(t - lastT, 1);
      lastX = e.clientX; lastT = t;
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      root.classList.remove('is-dragging');
      if (moved) {
        // settle on the card nearest to where the throw would land
        snapTo = Math.round(offset + clamp(dragVel * 260, -2, 2));
      }
    };
    root.addEventListener('pointerup', endDrag);
    root.addEventListener('pointercancel', endDrag);

    /* Click: side card -> bring to centre; centre card -> follow link */
    cards.forEach((card, i) => {
      card.addEventListener('click', (e) => {
        if (moved) { e.preventDefault(); moved = false; return; }
        const d = wrap(i - offset);
        if (Math.abs(d) > 0.5) { e.preventDefault(); snapTo = offset + d; }
      });
    });

    /* Keyboard */
    root.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      snapTo = Math.round(snapTo ?? offset) + (e.key === 'ArrowRight' ? 1 : -1);
      const idx = ((snapTo % N) + N) % N;
      cards[idx].focus({ preventScroll: true });
    });

    window.addEventListener('resize', () => { cardW = cards[0].offsetWidth; layout(); });
    layout();
  };
  $$('[data-carousel]').forEach(initCarousel);

  /* Demos: pinned scroll showcase — the active demo follows scroll progress */
  const ds = $('[data-ds]');
  if (ds) {
    const copies = $$('.ds-left [data-ds-item]', ds);
    const slides = $$('.ds-deck [data-ds-item]', ds);
    const dots = $$('[data-ds-dot]', ds);
    const viewBtn = $('[data-ds-view]', ds);
    const counter = $('[data-ds-current]', ds);
    const N = slides.length;
    let active = -1;

    // Every item is in one of three states: stacked below (future), showing (active), or lifted away (past).
    const setActive = (i) => {
      if (i === active) return;
      active = i;
      [copies, slides].forEach((group) => group.forEach((el, n) => {
        el.classList.toggle('is-active', n === i);
        el.classList.toggle('is-past', n < i);
        el.classList.toggle('is-future', n > i);
        el.setAttribute('aria-hidden', String(n !== i));
      }));
      slides.forEach((el, n) => el.classList.toggle('is-next', n === i + 1));
      dots.forEach((d, n) => { d.classList.toggle('is-active', n === i); d.setAttribute('aria-current', n === i ? 'true' : 'false'); });
      if (counter) counter.textContent = String(i + 1).padStart(2, '0');
      if (viewBtn) viewBtn.href = copies[i].dataset.url || '#';
      // warm up the next screenshot so the swap never shows an empty card
      [i - 1, i + 1, i + 2].forEach((k) => {
        const img = slides[k] && $('img', slides[k]);
        if (img && img.loading !== 'eager') { img.loading = 'eager'; img.decode?.().catch(() => {}); }
      });
    };

    const progress = () => {
      const rect = ds.getBoundingClientRect();
      const range = ds.offsetHeight - window.innerHeight;
      return clamp01(-rect.top / Math.max(range, 1));
    };
    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    let ticking = false;
    const update = () => { ticking = false; setActive(Math.min(N - 1, Math.floor(progress() * N))); };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);

    // Dots jump to the middle of that demo's scroll slot
    dots.forEach((dot) => dot.addEventListener('click', () => {
      const i = Number(dot.dataset.dsDot);
      const range = ds.offsetHeight - window.innerHeight;
      const top = window.scrollY + ds.getBoundingClientRect().top + ((i + 0.5) / N) * range;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    }));
    setActive(0);
    update();
  }

  /* Marquee: duplicate items for a seamless loop */
  $$('[data-marquee] .marquee-track').forEach((track) => {
    [...track.children].forEach((child) => {
      const clone = child.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
  });

  /* Hero background: zodiac wheel (rings, degree ticks, 12 sign glyphs, star) */
  $$('[data-cosmos-wheel]').forEach((wheelHost) => {
    const C = 500, NS = 'http://www.w3.org/2000/svg';
    const signs = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
    const pt = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
    let s = '';
    [[480, 'w-ring-strong'], [440, 'w-ring'], [362, 'w-ring-strong'], [300, 'w-ring'], [170, 'w-ring']].forEach(([r, c]) => { s += `<circle class="w-ring ${c}" cx="${C}" cy="${C}" r="${r}"/>`; });
    for (let d = 0; d < 360; d += 2) {                       // degree scale between the two outer rings
      const len = d % 30 === 0 ? 40 : d % 10 === 0 ? 22 : 10;
      const [x1, y1] = pt(480, d), [x2, y2] = pt(480 - len, d);
      s += `<line class="w-tick" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
    }
    for (let i = 0; i < 12; i++) {                           // house spokes + sign glyphs
      const [x1, y1] = pt(170, i * 30), [x2, y2] = pt(440, i * 30);
      s += `<line class="w-spoke" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
      const [gx, gy] = pt(401, i * 30 + 15);
      s += `<g class="w-glyph-wrap"><text class="w-glyph" x="${gx.toFixed(1)}" y="${gy.toFixed(1)}">${signs[i]}&#xFE0E;</text></g>`;
    }
    let star = '';                                           // 12-point star in the centre
    for (let i = 0; i < 24; i++) { const [x, y] = pt(i % 2 ? 120 : 290, i * 15); star += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }
    s += `<path class="w-star" d="${star}Z"/>`;
    wheelHost.innerHTML = `<svg xmlns="${NS}" viewBox="0 0 1000 1000">${s}</svg>`;
  });

  /* Gentle mouse parallax on the cosmos layer */
  const cosmos = $('[data-cosmos]');
  if (cosmos && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    const heroEl = $('.hero');
    heroEl.addEventListener('pointermove', (e) => {
      const r = heroEl.getBoundingClientRect();
      cosmos.style.setProperty('--px', `${((e.clientX - r.left) / r.width - 0.5) * -28}px`);
      cosmos.style.setProperty('--py', `${((e.clientY - r.top) / r.height - 0.5) * -20}px`);
    });
    heroEl.addEventListener('pointerleave', () => { cosmos.style.setProperty('--px', '0px'); cosmos.style.setProperty('--py', '0px'); });
  }

  /* Zodiac orbit positions */
  $$('.orbit-signs span').forEach((s, i) => s.style.setProperty('--i', i));

  /* Starfields */
  $$('[data-starfield]').forEach((canvas) => {
    const ctx = canvas.getContext('2d');
    const dark = !!canvas.closest('.section-dark, .cta-card');
    const density = Number(canvas.dataset.density) || 0.00008;
    let stars = [];
    let visible = false;
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(width * height * density);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * (dark ? 1.3 : 1.6) + 0.3,
        p: Math.random() * Math.PI * 2,
        s: 0.6 + Math.random() * 1.4,
        hue: Math.random() < 0.25,
      }));
      draw(0);
    };

    /* Optional extras for the hero: constellations that draw themselves + shooting stars */
    const withSky = 'constellations' in canvas.dataset;
    const SHAPES = {
      leo: [[0, .55], [.15, .35], [.32, .3], [.42, .45], [.35, .62], [.6, .58], [.85, .72], [1, .5], [.6, .58]],
      scorpio: [[0, 0], [.12, .12], [.2, .3], [.28, .45], [.4, .55], [.55, .6], [.7, .72], [.78, .9], [.9, 1], [1, .88]],
      dipper: [[0, .2], [.18, .25], [.33, .35], [.48, .45], [.55, .75], [.85, .8], [.9, .5], [.48, .45]],
      cassiopeia: [[0, .2], [.25, .8], [.5, .35], [.75, .85], [1, .25]],
    };
    // placement as fractions of the canvas, kept to the sides so the headline stays clean
    const SKY = [
      { s: 'leo', x: .05, y: .1, w: .16, h: .14, off: 0 },
      { s: 'cassiopeia', x: .8, y: .08, w: .13, h: .1, off: .25 },
      { s: 'scorpio', x: .82, y: .3, w: .13, h: .17, off: .5 },
      { s: 'dipper', x: .04, y: .34, w: .15, h: .12, off: .75 },
    ];
    const CYCLE = 11000;
    let meteors = [];
    let nextMeteor = 2500;

    const drawSky = (t, width, height) => {
      ctx.lineCap = 'round';
      for (const c of SKY) {
        const pts = SHAPES[c.s].map(([px, py]) => [(c.x + px * c.w) * width, (c.y + py * c.h) * height]);
        const phase = ((t / CYCLE) + c.off) % 1;
        const drawn = Math.min(1, phase / 0.35) * (pts.length - 1);   // how many segments are traced
        const fade = phase > 0.75 ? 1 - (phase - 0.75) / 0.25 : 1;
        ctx.strokeStyle = 'rgba(242, 107, 29, 0.38)';
        ctx.lineWidth = 1;
        ctx.globalAlpha = fade;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let k = 1; k <= Math.floor(drawn); k++) ctx.lineTo(pts[k][0], pts[k][1]);
        const part = drawn % 1, k = Math.floor(drawn);
        if (part > 0 && pts[k + 1]) ctx.lineTo(pts[k][0] + (pts[k + 1][0] - pts[k][0]) * part, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * part);
        ctx.stroke();
        pts.forEach(([x, y], n) => {
          const lit = n <= drawn ? fade : 0;
          ctx.globalAlpha = 0.25 + 0.75 * lit;
          ctx.fillStyle = '#f26b1d';
          ctx.beginPath(); ctx.arc(x, y, 1.4 + lit * 1.2, 0, Math.PI * 2); ctx.fill();
          if (lit > 0.5) { ctx.globalAlpha = 0.18 * lit; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill(); }
        });
      }
      // shooting stars
      if (t > nextMeteor) {
        meteors.push({ x: width * (0.35 + Math.random() * 0.6), y: height * Math.random() * 0.3, born: t, ang: (200 + Math.random() * 18) * Math.PI / 180 });
        nextMeteor = t + 3500 + Math.random() * 4500;
      }
      meteors = meteors.filter((m) => t - m.born < 1100);
      for (const m of meteors) {
        const life = (t - m.born) / 1100;
        const dist = life * 520, len = 150;
        // ang ~200–218° points left and slightly down (screen y grows downwards)
        const hx = m.x + Math.cos(m.ang) * dist, hy = m.y - Math.sin(m.ang) * dist;
        const tx = hx - Math.cos(m.ang) * len, ty = hy + Math.sin(m.ang) * len;
        const g = ctx.createLinearGradient(hx, hy, tx, ty);
        g.addColorStop(0, 'rgba(255, 138, 43, 0.9)');
        g.addColorStop(1, 'rgba(255, 138, 43, 0)');
        ctx.globalAlpha = Math.sin(life * Math.PI);
        ctx.strokeStyle = g; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const draw = (t) => {
      const { width, height } = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, width, height);
      for (const st of stars) {
        const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(st.p + (t / 1000) * st.s));
        ctx.globalAlpha = dark ? a * 0.9 : a * 0.55;
        ctx.fillStyle = st.hue ? '#ff9a3c' : dark ? '#ffffff' : '#c7a68e';
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      // constellations need side space; on narrow screens they would sit on top of the headline
      if (withSky && width > 900) drawSky(reduceMotion ? CYCLE * 0.5 : t, width, height);
    };

    const loop = (t) => { draw(t); if (visible) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduceMotion) raf = requestAnimationFrame(loop);
    }).observe(canvas);

    let rt;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
    resize();
  });

  /* ---------- Primary buttons: gooey bubble effect (bubbles ooze out of the top and bottom edges on hover) ---------- */
  if (!$('#bb-goo')) {
    document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><filter id="bb-goo" x="-20%" y="-150%" width="140%" height="400%"><feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur"/><feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo"/><feComposite in="SourceGraphic" in2="goo" operator="atop"/></filter></defs></svg>');
  }
  const BUBBLES = [ // [left %, size px, top/bottom, duration s, delay s]
    [10, 24, 't', 1.5, 0], [22, 30, 'b', 1.7, .25], [36, 22, 't', 1.4, .5], [48, 28, 'b', 1.6, .1],
    [60, 26, 't', 1.8, .35], [72, 22, 'b', 1.4, .6], [84, 30, 't', 1.65, .15], [92, 24, 'b', 1.5, .45],
  ];
  $$('.btn-primary').forEach((btn) => {
    btn.classList.add('bb');
    const bubbles = BUBBLES.map(([x, s, side, d, t]) => `<i class="bb-${side}" style="--x:${x}%;--s:${s}px;--dur:${d}s;--del:${t}s"></i>`).join('');
    btn.insertAdjacentHTML('afterbegin', `<span class="bb-goo" aria-hidden="true">${bubbles}</span>`);
  });

  /* ---------- One travelling buy button ----------
     A single fixed "fly" button visits every buy button on the page:
       banner → (scroll) → header → section buy button while that section is on screen → header → next section …
     It eases toward its current target every frame (frame-rate independent), and while it stays on the same target it
     first moves by exactly as much as that target moved, so it stays glued instead of trailing or wobbling. */
  const headBtn = $('.header-cta .btn-primary');
  const heroBtn = $('.hero-actions .btn-primary');
  const stopBtns = ['.ds-actions .btn-primary', '.shop-copy .btn-primary', '.nc-support .btn-primary', '.cta-actions .btn-primary'].map((s) => $(s)).filter(Boolean);
  if (heroBtn && headBtn && !reduceMotion) {
    const labelOf = (b) => b.textContent.trim();
    const fly = heroBtn.cloneNode(true);
    fly.classList.add('btn-fly');
    fly.setAttribute('aria-hidden', 'true');
    fly.tabIndex = -1;
    // keep the bubbles + arrow, put the label in its own span so it can change per stop
    $$('.bb-goo, svg.ico', fly).forEach((n) => n.remove());
    fly.textContent = '';
    fly.append($('.bb-goo', heroBtn).cloneNode(true));
    const flyLabel = document.createElement('span');
    flyLabel.className = 'fly-label';
    fly.append(flyLabel, $('svg.ico', heroBtn).cloneNode(true));
    document.body.appendChild(fly);

    const RANGE = 360;                                   // scroll px over which the banner button morphs into the header one
    const smooth = (p) => p * p * (3 - 2 * p);
    const lerp = (a, b, p) => a + (b - a) * p;
    const styleCache = new Map();
    const metrics = (b) => {
      if (!styleCache.has(b)) {
        const cs = getComputedStyle(b);
        styleCache.set(b, { fs: parseFloat(cs.fontSize), pad: parseFloat(cs.paddingLeft) });
      }
      return styleCache.get(b);
    };
    const box = (b) => { const r = b.getBoundingClientRect(); const m = metrics(b); return { x: r.left, y: r.top, w: r.width, h: r.height, fs: m.fs, pad: m.pad }; };
    const mix = (a, b, p) => { const o = {}; for (const k in a) o[k] = lerp(a[k], b[k], p); return o; };

    let cur = null;          // what is drawn right now
    let target = null;       // name of the current target, to know when it switches
    let prevBox = null;      // the target's box last frame, to follow exactly how far it moved
    let lastT = performance.now();
    let running = false;
    let enabled = false;

    // where should the button be right now? returns { box, key, attached (moves with the page?), label }
    const desired = () => {
      const head = box(headBtn);
      const hero = box(heroBtn);
      const p = Math.min(1, Math.max(0, 1 - (hero.y - head.y) / RANGE));
      if (p < 1) return { box: mix(hero, head, smooth(p)), key: 'hero', attached: true, label: labelOf(heroBtn) };
      const hb = head.y + head.h + 30;                   // a stop counts once its button is fully below the header…
      for (const b of stopBtns) {
        const r = b.getBoundingClientRect();
        if (r.width && r.top > hb && r.bottom < innerHeight - 30) return { box: box(b), key: b, attached: true, label: labelOf(b) };
      }
      return { box: head, key: 'head', attached: false, label: labelOf(headBtn) };   // …otherwise it waits in the header
    };

    const draw = () => {
      fly.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0)`;
      fly.style.width = `${cur.w}px`;
      fly.style.height = `${cur.h}px`;
      fly.style.fontSize = `${cur.fs}px`;
      fly.style.paddingInline = `${cur.pad}px`;
    };

    const frame = (now) => {
      const d = desired();
      const dt = Math.min(64, now - lastT);
      lastT = now;
      if (!cur) cur = { ...d.box };
      if (d.key === target && prevBox) {
        // same target as last frame: move exactly as far as it moved (scrolling content moves, the header and the
        // pinned demo stage don't), so a parked button never wobbles while you scroll
        cur.x += d.box.x - prevBox.x;
        cur.y += d.box.y - prevBox.y;
      } else {
        target = d.key;
        if (flyLabel.textContent !== d.label) flyLabel.textContent = d.label;
      }
      prevBox = d.box;
      const k = 1 - Math.pow(1 - 0.14, dt / 16.7);      // ~14% of the remaining distance per 60fps frame
      let settled = true;
      for (const key in cur) {
        cur[key] = lerp(cur[key], d.box[key], k);
        if (Math.abs(cur[key] - d.box[key]) > 0.3) settled = false; else cur[key] = d.box[key];
      }
      draw();
      fly.classList.toggle('is-docked', d.key === 'head');
      if (!settled || scrolling) requestAnimationFrame(frame); else running = false;
    };
    const kick = () => {
      // only where the header shows its buy button (phones use the bottom bar instead) and after the banner has revealed
      const ok = getComputedStyle(headBtn).display !== 'none' && hero.querySelector('.hero-actions.is-in');
      if (!ok) { if (enabled) { enabled = false; doc.classList.remove('fly-on'); cur = null; } return; }
      if (!enabled) { enabled = true; doc.classList.add('fly-on'); styleCache.clear(); }
      if (!running) { running = true; lastT = performance.now(); requestAnimationFrame(frame); }
    };
    let scrolling = false;
    let scrollTimer;
    window.addEventListener('scroll', () => { scrolling = true; clearTimeout(scrollTimer); scrollTimer = setTimeout(() => { scrolling = false; }, 120); kick(); }, { passive: true });
    window.addEventListener('resize', () => { styleCache.clear(); kick(); });
    setTimeout(kick, 1400);
    new MutationObserver(() => setTimeout(kick, 1150)).observe($('.hero-actions'), { attributes: true, attributeFilter: ['class'] });
  }
  /* ---------- Cards with a cursor spotlight ---------- */
  $$('[data-glow]').forEach((card) => card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));

  /* ---------- Shop layouts: cards fade in, then drift at their own speed (--s) as the section scrolls ---------- */
  $$('[data-shop]').forEach((shop) => {
    const cards = $$('.sf-img', shop);
    const TILT = [-7, 5, -3, 8, -5, 3];
    // offset from each card's resting spot to the section centre, so the intro can start them in one pile
    const measure = () => {
      const cx = shop.clientWidth / 2;
      const cy = shop.clientHeight / 2;
      cards.forEach((c, i) => {
        c.style.setProperty('--fx', `${(cx - (c.offsetLeft + c.offsetWidth / 2)).toFixed(1)}px`);
        c.style.setProperty('--fy', `${(cy - (c.offsetTop + c.offsetHeight / 2)).toFixed(1)}px`);
        c.style.setProperty('--r', `${TILT[i % TILT.length]}deg`);
        c.style.setProperty('--i', i);
      });
    };
    measure();
    window.addEventListener('resize', measure);

    new IntersectionObserver(([entry], obs) => {
      if (!entry.isIntersecting) return;
      obs.disconnect();
      if (reduceMotion) { shop.classList.add('is-text', 'is-in'); return; }
      shop.classList.add('is-text');                            // text first
      setTimeout(() => shop.classList.add('is-in'), 750);       // then the cards fly out from behind it
    }, { threshold: 0.35 }).observe(shop);
    if (reduceMotion) return;

    let ticking = false;
    const update = () => {
      ticking = false;
      const r = shop.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      // -1 when the section's centre is one viewport below, 0 at viewport centre, +1 one viewport above
      const p = Math.max(-1, Math.min(1, (innerHeight / 2 - (r.top + r.height / 2)) / innerHeight));
      shop.style.setProperty('--p', p.toFixed(4));
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  });

  /* ---------- Elite Author card: gentle 3D tilt + glow that follows the pointer ---------- */
  $$('[data-tilt]').forEach((card) => {
    if (reduceMotion || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.classList.add('tilt-live');
      card.style.setProperty('--ry', ((x - .5) * 10).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((.5 - y) * 8).toFixed(2) + 'deg');
      card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    });
    card.addEventListener('pointerleave', () => {
      card.classList.remove('tilt-live');
      ['--rx', '--ry'].forEach((p) => card.style.setProperty(p, '0deg'));
    });
  });

  /* ---------- Footer wordmark: spotlight follows the cursor ---------- */
  $$('[data-ft-word]').forEach((word) => {
    if (reduceMotion || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const zone = word.closest('footer') || word;
    zone.addEventListener('pointermove', (e) => {
      const r = word.getBoundingClientRect();
      word.classList.add('is-tracking');
      word.style.setProperty('--fx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      word.style.setProperty('--fy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
    zone.addEventListener('pointerleave', () => { word.classList.remove('is-tracking'); word.style.removeProperty('--fx'); word.style.removeProperty('--fy'); });
  });
})();
