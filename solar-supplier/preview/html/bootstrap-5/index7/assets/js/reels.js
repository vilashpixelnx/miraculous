/* Solar Supplier v7 - Real homes section: curved, draggable photo carousel + entrance (vanilla JS, no deps) */
(function () {
  var sec = document.getElementById('reels');
  if (!sec) return;
  var frame = sec.querySelector('.rm-frame'), row = document.getElementById('rmCards');
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var IMG_DIR = 'assets/images/reels/', IMG_EXT = 'jpg';   /* 01.jpg ... 10.jpg - set IMG_EXT to 'webp' after converting (a missing .jpg falls back to .png) */
  var ALT = ['Home with a rooftop solar array and a lit garden path at dusk', 'Warehouse with solar roof panels and delivery trucks at sunset', 'Fuel station with a solar panel canopy at dusk', 'Solar-powered street lights along a road at twilight', 'Electric car charging at a solar-powered home', 'Telecom tower with a small solar array on a hilltop at sunset', 'Aerial view of a neighbourhood with solar rooftops', 'Rows of solar panels in a field at sunset', 'Installer fitting solar panels on a roof', 'Home battery mounted on a wall with a green status light'];
  var N = 10, PITCH = 196, LOOP = N * PITCH, CX = 720, HALF = 706, SPEED = reduce ? 0 : 50;
  var U = 1, EXT = 0, SECW = 1440, YOFF = 0, mq = matchMedia('(max-width:900px)');

  /* time-based clock: a long-running Web Animations timeline */
  var clock = document.documentElement.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 1e9 });
  var now = function () { return clock.currentTime || performance.now(); };

  /* ---- build the ten cards (one photo each, cover-fitted) ---- */
  var cards = [];
  for (var i = 0; i < N; i++) {
    var el = document.createElement('div');
    el.className = 'rm-card';
    el.innerHTML = '<img src="' + IMG_DIR + (i < 9 ? '0' : '') + (i + 1) + '.' + IMG_EXT + '" alt="' + ALT[i] + '" draggable="false" decoding="async" loading="lazy">';
    el.firstChild.addEventListener('error', function () { if (!/\.png$/.test(this.src)) this.src = this.src.replace(/\.[a-z]+$/, '.png'); });   /* a missing .jpg falls back to .png */
    row.appendChild(el);
    cards.push({ el: el });
  }

  /* ---- geometry: the inside of a cylinder ---- */
  function geo(t) {
    var x = CX + t * (1 + 0.083 * Math.pow(t / HALF, 2));          /* pushed-out centre */
    var d = Math.min(1.8, Math.abs(x - CX) / HALF);
    var w = 170 + 48 * d * d;
    var xl = x - w / 2, xr = x + w / 2;
    var ql = Math.min(1.45, Math.abs(xl - CX) / HALF), qr = Math.min(1.45, Math.abs(xr - CX) / HALF);
    return { w: w, xl: xl, xr: xr, hl: 280 + 92 * Math.pow(ql, 2.6), hr: 280 + 92 * Math.pow(qr, 2.6), cy: 687 - 12 * d * d };
  }
  function roundedQuad(p, r) {
    var d = '', n = p.length;
    for (var i = 0; i < n; i++) {
      var a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n];
      var ax = a[0] - b[0], ay = a[1] - b[1], cx = c[0] - b[0], cy = c[1] - b[1];
      var l1 = Math.hypot(ax, ay), l2 = Math.hypot(cx, cy), k1 = Math.min(r, l1 / 2) / l1, k2 = Math.min(r, l2 / 2) / l2;
      d += (i ? 'L' : 'M') + (b[0] + ax * k1).toFixed(1) + ' ' + (b[1] + ay * k1).toFixed(1) +
        'Q' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + ' ' + (b[0] + cx * k2).toFixed(1) + ' ' + (b[1] + cy * k2).toFixed(1);
    }
    return d + 'Z';
  }
  var wrap = function (v) { return (((v + LOOP / 2) % LOOP) + LOOP) % LOOP - LOOP / 2; };

  function render(pos) {
    for (var i = 0; i < N; i++) {
      var c = cards[i], g = geo(wrap(i * PITCH - pos));
      if ((g.xr * U + EXT) < -40 || (g.xl * U + EXT) > SECW + 40) { c.el.style.display = 'none'; continue; }
      c.el.style.display = '';
      var H = Math.max(g.hl, g.hr) * U, W = g.w * U, left = g.xl * U + EXT, top = (g.cy - Math.max(g.hl, g.hr) / 2) * U;
      var y1l = (g.cy - g.hl / 2) * U - top, y2l = (g.cy + g.hl / 2) * U - top, y1r = (g.cy - g.hr / 2) * U - top, y2r = (g.cy + g.hr / 2) * U - top;
      c.el.style.width = W + 'px';
      c.el.style.height = H + 'px';
      c.el.style.transform = 'translate3d(' + left.toFixed(2) + 'px,' + (top - YOFF).toFixed(2) + 'px,0)';
      c.el.style.clipPath = "path('" + roundedQuad([[0, y1l], [W, y1r], [W, y2r], [0, y2l]], 15 * U) + "')";
    }
  }

  /* ---- motion: auto-scroll + drag with momentum ---- */
  var pos = 0, vel = 0, dragging = false, lastX = 0, lastT = 0, last = now(), running = false, hover = false, sp = 1;   /* sp: auto-scroll speed factor (eases to 0 while a card is hovered) */
  function frameLoop() {
    if (!running) return;
    var t = now(), dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t;
    sp += ((hover || dragging ? 0 : 1) - sp) * Math.min(1, dt * 7);
    if (!dragging) { pos += (SPEED * sp + vel) * dt; vel *= Math.pow(0.05, dt); }  /* ~95% of the fling is gone after 1s */
    render(pos);
    requestAnimationFrame(frameLoop);
  }
  row.addEventListener('pointerdown', function (e) {
    dragging = true; vel = 0; lastX = e.clientX; lastT = now();
    row.classList.add('drag'); row.setPointerCapture(e.pointerId);
  });
  /* hover a card (mouse only) = the slider pauses; leave the cards = it slides on again */
  row.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && !dragging) hover = !!e.target.closest('.rm-card'); });
  row.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hover = false; });
  row.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var t = now(), dx = e.clientX - lastX, dt = Math.max(1, t - lastT) / 1000;
    pos -= dx / U;                                           /* follows the pointer 1:1 */
    vel = Math.max(-3000, Math.min(3000, 0.6 * vel + 0.4 * (-dx / U / dt)));
    lastX = e.clientX; lastT = t;
  });
  var release = function (e) {
    if (!dragging) return;
    dragging = false; row.classList.remove('drag');
    if (now() - lastT > 90) vel = 0;                         /* held still before letting go */
  };
  row.addEventListener('pointerup', release);
  row.addEventListener('pointercancel', release);
  row.addEventListener('lostpointercapture', release);

  /* ---- layout + visibility ---- */
  var subEl = sec.querySelector('.rm-sub'), subHTML = subEl ? subEl.innerHTML : '', subMode = false;
  function measure() {
    if (subEl && subMode !== mq.matches) { subMode = mq.matches; subEl.innerHTML = subMode ? subHTML.replace(/<br\s*\/?>/g, ' ') : subHTML; }   /* phones: let the sub-line wrap naturally */
    SECW = sec.clientWidth;
    if (mq.matches) {                                        /* phones / tablets: the strip sits in the page flow, scaled so ~3 cards show */
      U = Math.max(0.56, Math.min(1, SECW / 640)); EXT = (SECW - 1440 * U) / 2; YOFF = (687 - 210) * U;
      row.style.left = ''; row.style.width = ''; row.style.height = Math.round(400 * U) + 'px';
    } else {
      U = frame.offsetWidth / 1440; EXT = (SECW - frame.offsetWidth) / 2; YOFF = 0;
      row.style.left = -EXT + 'px'; row.style.width = SECW + 'px'; row.style.height = '';     /* full-bleed carousel */
    }
    render(pos);
  }
  addEventListener('resize', measure);
  measure();
  new IntersectionObserver(function (en) {
    var vis = en[0].isIntersecting;
    if (vis && !running) { running = true; last = now(); requestAnimationFrame(frameLoop); }
    if (!vis) running = false;
  }, { threshold: 0.05 }).observe(sec);

  /* ---- entrance (one time, when the section scrolls into view) ---- */
  if (reduce) return;
  sec.classList.add('rm-pre');
  var ru = 'var(--ru)';
  var rise = function (el, from, d, dur, ease) {
    return el.animate([from, { opacity: 1, transform: 'none', filter: 'blur(0px)' }], { duration: dur || 700, delay: d || 0, easing: ease || 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });
  };
  var ran = false;
  new IntersectionObserver(function (en, ob) {
    if (ran || !en[0].isIntersecting) return;
    ran = true; ob.disconnect();
    var q = function (s) { return sec.querySelectorAll(s); };
    rise(sec.querySelector('.rm-badge'), { opacity: 0, transform: 'scale(.7)' }, 250, 700, 'cubic-bezier(.3,1.5,.5,1)');
    q('.rm-title span').forEach(function (el, i) { rise(el, { opacity: 0, transform: 'translateY(calc(46*' + ru + '))', filter: 'blur(14px)' }, 380 + i * 140, 900); });
    rise(sec.querySelector('.rm-sub'), { opacity: 0, transform: 'translateY(calc(20*' + ru + '))' }, 780, 800);
    rise(sec.querySelector('.rm-sun'), { opacity: 0, transform: 'translateY(calc(90*' + ru + ')) scale(.85)' }, 500, 1600, 'cubic-bezier(.22,1,.36,1)');
    rise(row, { opacity: 0, transform: 'translateY(calc(120*' + ru + '))' }, 700, 1100);
    q('.rm-feats li').forEach(function (el, i) { rise(el, { opacity: 0, transform: 'translateY(calc(18*' + ru + '))' }, 1050 + i * 110, 700); });
    rise(sec.querySelector('.rm-tag'), { opacity: 0, transform: 'translateY(calc(18*' + ru + '))' }, 1200, 700);
    rise(sec.querySelector('.rm-btn'), { opacity: 0, transform: 'translateY(calc(18*' + ru + ')) scale(.92)' }, 1350, 800, 'cubic-bezier(.3,1.4,.5,1)');
  }, { threshold: 0.3 }).observe(sec);
})();
