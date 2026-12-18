/* Solar Supplier v7 - Ready packages: arch stage + timeline slider, every package re-themes the arch (vanilla JS, no deps) */
(function () {
  var sec = document.getElementById('packages');
  if (!sec) return;
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var fine = matchMedia('(pointer:fine)').matches;
  var KIT = 'https://dummyimage.com/1200x800/', PHOTO = 'https://dummyimage.com/800x1200/';     /* placeholders - KIT: 1200x800 product cut-outs, PHOTO: 800x1200 scene photos */
  var KEYS = ['bg', 'bg2', 'arch', 'arch2', 'archInk', 'ink', 'sub', 'acc', 'btn', 'btnInk'];
  /* page colours: soft sage; only the arch + accent change per package */
  var T = {
    sun:   ['#EAF0DC', '#D6E0BC', '#FFD76B', '#F2BC2E', '#0B1426', '#0B1426', '#44483A', '#7A5600', '#0B1426', '#F7F3EA'],
    green: ['#EAF0DC', '#D6E0BC', '#3F6B0E', '#567F1E', '#F7F3EA', '#0B1426', '#44483A', '#3F6B0E', '#0B1426', '#F7F3EA'],
    night: ['#EAF0DC', '#D6E0BC', '#10200A', '#1F3814', '#D8EE8E', '#0B1426', '#44483A', '#3F6B0E', '#0B1426', '#F7F3EA']
  };
  var P = [
    { name: 'Starter', cat: 'Package', variant: '5 kW', theme: 'sun', price: 7900, tag: '', photo: '01.jpg', cut: '01.webp',
      f: [['5 kW solar panels', 'POWER'], ['Smart inverter', 'INVERTER'], ['25-year panel warranty', 'WARRANTY']],
      d: ['For apartments and small homes.', 'Mobile monitoring app included.'] },
    { name: 'Home Plus', cat: 'Package', variant: '8 kW + battery', theme: 'green', price: 16400, tag: 'Most popular', photo: '05.jpg', cut: '06.webp',
      f: [['8 kW solar panels', 'POWER'], ['13.5 kWh battery', 'STORAGE'], ['Backup in outages', 'BACKUP']],
      d: ['For family homes with night-time power.', '10-year workmanship, free annual check-up.'] },
    { name: 'Total Energy', cat: 'Package', variant: '12 kW + 2 batteries', theme: 'night', price: 24900, tag: '', photo: '07.jpg', cut: '05.webp',
      f: [['12 kW solar panels', 'POWER'], ['2 × battery storage', 'STORAGE'], ['EV charger included', 'EV READY']],
      d: ['For large homes and full independence.', 'Whole-home backup, priority 24/7 support.'] }
  ];
  var AUTOPLAY = false;   /* set to true to step to the next package every 4.6 s (paused for now) */
  var N = P.length, CELL = 1248 / N;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || sec).querySelectorAll(s)); };
  var stage = $('.kp-stage'), U = function () { return stage.offsetWidth / 1440; };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var fmt = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };

  /* ---- refs ---- */
  var shadow = $('#kpShadow'), floatEl = $('#kpFloat'), nav = $('#kpNav'), prog = $('#kpProg'), photos = $('#kpPhotos');
  var numEl = $('#kpNum'), nameEl = $('#kpName'), capEl = $('#kpCap'), d1 = $('#kpD1'), d2 = $('#kpD2'), newEl = $('#kpNew'), priceEl = $('#kpPrice'), btnEl = $('#kpBtn');
  var rows = $$('#kpSpecs li').map(function (li) { return { l: $('.kp-sl .kp-s', li), v: $('.kp-sv .kp-s', li) }; });

  /* ---- build: scene photos, product cut-outs, timeline nodes ---- */
  var layers = [], pics = [], nodes = [];
  P.forEach(function (p, i) {
    var ph = document.createElement('img'); ph.src = PHOTO; ph.alt = ''; ph.draggable = false; photos.appendChild(ph); pics.push(ph);
    var l = document.createElement('div'); l.className = 'kp-shoe'; l.innerHTML = '<img src="' + KIT + '" alt="' + p.name + ' package equipment" draggable="false">';
    floatEl.appendChild(l); layers.push(l);
    var b = document.createElement('button'); b.className = 'kp-nb'; b.type = 'button'; b.setAttribute('aria-label', p.name);
    b.innerHTML = '<span class="n">' + pad(i + 1) + '</span><span class="t">' + p.name + '</span>';
    b.addEventListener('click', function () { stopAuto(); go(i); });
    nav.appendChild(b); nodes.push(b);
  });

  /* ---- state + helpers ---- */
  var cur = 0, busy = false, queued = null, auto = true, autoT = 0, visible = false, introDone = false;
  var setTheme = function (key) { KEYS.forEach(function (k, j) { sec.style.setProperty('--kp-' + k, T[key][j]); }); };
  var slide = function (s, text, delay) {
    if (reduce) { s.textContent = text; return; }
    var a = s.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-100%)', opacity: 0 }], { duration: 260, delay: delay || 0, easing: 'ease-in', fill: 'forwards' });
    a.onfinish = function () { s.textContent = text; a.cancel(); s.animate([{ transform: 'translateY(100%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' }); };
  };
  function paintStatic(i) {
    nodes.forEach(function (n, j) { n.classList.toggle('sel', j === i); n.classList.toggle('done', j < i); });
    pics.forEach(function (im, j) { im.classList.toggle('on', j === i); });
    prog.parentNode.style.setProperty('--pg', 'calc(' + (i * CELL) + ' * var(--ku))');
    prog.parentNode.style.setProperty('--pgf', i);   /* unitless step index, used by the responsive layer */
    if (P[i].tag) newEl.textContent = P[i].tag;
    newEl.classList.toggle('off', !P[i].tag);
    $('#kpAdd').setAttribute('aria-label', 'Choose the ' + P[i].name + ' package');
  }
  function paintText(i) {
    var p = P[i];
    slide(numEl, pad(i + 1)); slide(capEl, p.cat + ' · ' + p.variant); slide(nameEl, p.name, 40);
    slide(d1, p.d[0], 80); slide(d2, p.d[1], 120);
    rows.forEach(function (r, j) { slide(r.l, p.f[j][1], 120 + j * 60); slide(r.v, p.f[j][0], 150 + j * 60); });
    slide(priceEl, fmt(p.price), 200); slide(btnEl, 'Choose ' + p.name, 220);
  }

  /* ---- switch package ---- */
  function go(i, dir) {
    if (i < 0 || i >= N || i === cur) return;
    if (busy) { queued = { i: i, dir: dir }; return; }
    busy = true; var old = cur; cur = i; dir = dir || (i > old ? 1 : -1);
    setTheme(P[i].theme); paintStatic(i); paintText(i);
    var lo = layers[old], ln = layers[i];
    if (reduce) { lo.classList.remove('on'); ln.classList.add('on'); busy = false; return; }
    var out = lo.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + (-dir * 46) + '%) scale(.9)' }], { duration: 420, easing: 'cubic-bezier(.55,0,.7,.2)', fill: 'forwards' });
    out.onfinish = function () { lo.classList.remove('on'); out.cancel(); };
    ln.classList.add('on');
    ln.animate([{ opacity: 0, transform: 'translateX(' + (dir * 46) + '%) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 340, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    shadow.animate([{ opacity: 1 }, { opacity: .25, offset: .35 }, { opacity: 1 }], { duration: 1200 });
    setTimeout(function () { busy = false; if (queued) { var q = queued; queued = null; go(q.i, q.dir); } }, 1200);
  }
  var step = function (d) { var n = cur + d; if (n >= 0 && n < N) go(n, d); };

  /* ---- inputs (no wheel hijack: the page keeps scrolling normally) ---- */
  function stopAuto() { auto = false; clearInterval(autoT); }
  function startAuto() { if (reduce || !AUTOPLAY) return; clearInterval(autoT); autoT = setInterval(function () { if (auto && visible && !busy) go((cur + 1) % N, 1); }, 4600); }
  $('#kpPrev').addEventListener('click', function () { stopAuto(); step(-1); });
  $('#kpNext').addEventListener('click', function () { stopAuto(); step(1); });
  addEventListener('keydown', function (e) {
    if (!visible || /input|textarea|select/i.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') { stopAuto(); step(-1); }
    else if (e.key === 'ArrowRight') { stopAuto(); step(1); }
  });
  var sx = 0, sy = 0;
  stage.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { stopAuto(); step(dx < 0 ? 1 : -1); }
  }, { passive: true });

  /* ---- hover parallax + idle float (one rAF loop, only while visible) ---- */
  var mx = 0, my = 0, tx = 0, ty = 0, raf = 0;
  if (fine && !reduce) {
    sec.addEventListener('pointermove', function (e) { var r = sec.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 2; ty = ((e.clientY - r.top) / r.height - .5) * 2; });
    sec.addEventListener('pointerleave', function () { tx = ty = 0; });
  }
  function loop(t) {
    if (!visible) { raf = 0; return; }
    var u = U(); mx += (tx - mx) * .07; my += (ty - my) * .07;
    var bob = introDone ? Math.sin(t / 1000 * 2 * Math.PI / 4.4) : 0;
    floatEl.style.transform = 'translate3d(' + (mx * 14 * u) + 'px,' + (bob * -8 * u) + 'px,0) rotateY(' + (mx * 8) + 'deg) rotateX(' + (-my * 4) + 'deg)';
    photos.style.translate = (-mx * 10 * u) + 'px ' + (-my * 6 * u) + 'px';
    shadow.style.scale = (1 + bob * .05) + ' 1';
    raf = requestAnimationFrame(loop);
  }

  /* ---- intro (one timeline, when the section first scrolls into view) ---- */
  function intro() {
    sec.classList.remove('pre');
    var up = function (el, y, delay) { el.animate([{ opacity: 0, transform: 'translateY(calc(' + y + ' * var(--ku)))' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); };
    var order = ['.kp-eyebrow', '.kp-meta', '.kp-name', '.kp-desc', '.kp-specs', '.kp-buy', '.kp-quote', '.kp-nav'];
    order.forEach(function (s, k) { up($(s), k === 8 ? '16' : '22', 120 + k * 90); });
    $('.kp-arch').animate([{ clipPath: 'inset(100% 0 0 0 round 292px 292px 30px 30px)' }, { clipPath: 'inset(0 0 0 0 round 292px 292px 30px 30px)' }], { duration: 1200, delay: 160, easing: 'cubic-bezier(.77,0,.18,1)', fill: 'backwards' });
    photos.animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 1800, delay: 300, easing: 'cubic-bezier(.22,1,.36,1)' });
    $('.kp-shoeWrap').animate([{ opacity: 0, transform: 'translate(-50%,-50%) translateY(-12%) scale(.94) rotate(-3deg)' }, { opacity: 1, offset: .35 }, { transform: 'translate(-50%,-50%) translateY(1.2%) scale(1.004) rotate(.3deg)', offset: .72 }, { transform: 'translate(-50%,-50%)' }], { duration: 1500, delay: 760, easing: 'cubic-bezier(.33,1,.68,1)', fill: 'backwards' });
    shadow.animate([{ opacity: 0, transform: 'scale(.5,.6)' }, { opacity: 1, transform: 'none' }], { duration: 1300, delay: 900, fill: 'backwards' });
    up($('.kp-sel'), '14', 1200);
    nodes.forEach(function (n, k) { n.animate([{ opacity: 0, transform: 'translateY(calc(10 * var(--ku)))' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 900 + k * 60, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); });
    setTimeout(function () { introDone = true; startAuto(); }, 2600);
  }

  /* ---- init ---- */
  sec.classList.add('notr'); setTheme(P[0].theme);
  layers[0].classList.add('on'); paintStatic(0);
  numEl.textContent = '01'; nameEl.textContent = P[0].name; capEl.textContent = P[0].cat + ' · ' + P[0].variant; priceEl.textContent = fmt(P[0].price); btnEl.textContent = 'Choose ' + P[0].name;
  rows.forEach(function (r, j) { r.l.textContent = P[0].f[j][1]; r.v.textContent = P[0].f[j][0]; });
  d1.textContent = P[0].d[0]; d2.textContent = P[0].d[1];
  requestAnimationFrame(function () { requestAnimationFrame(function () { sec.classList.remove('notr'); }); });
  if (!reduce) sec.classList.add('pre');
  var started = false;
  new IntersectionObserver(function (en) {
    visible = en[0].isIntersecting;
    if (visible && !raf && !reduce) raf = requestAnimationFrame(loop);
    if (visible && !started) { started = true; if (reduce) { introDone = true; } else { intro(); } }
  }, { threshold: 0.3 }).observe(sec);
})();
