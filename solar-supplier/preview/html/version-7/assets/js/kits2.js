/* Solar Supplier v7 - Solar Kit Picker, version B: kit index + scene panel + info card + quote bar (vanilla JS, no deps) */
(function () {
  var sec = document.getElementById('kits2');
  if (!sec) return;
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var fine = matchMedia('(pointer:fine)').matches;
  var DIR = 'assets/images/kits/', EXT = 'webp';
  var P = [
    { name: 'Sun Peak', cat: 'Panel', variant: 'Mono PERC', price: 239, isNew: false,
      f: [['450 W', 'Power Output', 'bolt'], ['21.9%', 'Efficiency', 'sun'], ['25 Years', 'Warranty', 'shield']],
      d: 'High-efficiency mono PERC cells for steady daily output. A proven choice for rooftops of every size.' },
    { name: 'Clear Glass', cat: 'Panel', variant: 'Bifacial', price: 319, isNew: true,
      f: [['550 W', 'Power Output', 'bolt'], ['+20%', 'Rear-side Gain', 'sun'], ['30 Years', 'Warranty', 'shield']],
      d: 'Capture more sunlight from both sides with advanced bifacial dual-glass technology.' },
    { name: 'Dark Sky', cat: 'Panel', variant: 'All-black', price: 259, isNew: false,
      f: [['410 W', 'Power Output', 'bolt'], ['All-black', 'Roof-blend Look', 'spark'], ['25 Years', 'Warranty', 'shield']],
      d: 'A clean all-black finish that blends into any roof. Made for homes that care how solar looks.' },
    { name: 'Grid Link', cat: 'Inverter', variant: '5 kW', price: 1150, isNew: false,
      f: [['5 kW', 'Power Rating', 'bolt'], ['98.4%', 'Efficiency', 'sun'], ['Wi-Fi', 'Live Monitoring', 'spark']],
      d: 'Turns panel power into clean power for your home. Track every kilowatt from your phone.' },
    { name: 'Power Hub', cat: 'Inverter', variant: 'Hybrid 8 kW', price: 2890, isNew: true,
      f: [['8 kW', 'Power Rating', 'bolt'], ['Ready', 'Battery Storage', 'battery'], ['10 ms', 'Backup Switch', 'shield']],
      d: 'One inverter for solar, battery and the grid. Keeps the lights on when the grid goes down.' },
    { name: 'Night Cell', cat: 'Battery', variant: '10 kWh', price: 5200, isNew: false,
      f: [['10 kWh', 'Storage', 'battery'], ['6,000', 'Charge Cycles', 'sun'], ['10 Years', 'Warranty', 'shield']],
      d: 'Stores the day’s sun for evenings and outages. Slim, silent and wall-mounted.' },
    { name: 'Volt Dock', cat: 'EV charger', variant: '7.4 kW', price: 690, isNew: false,
      f: [['7.4 kW', 'Charging Speed', 'bolt'], ['Solar', 'First Charging', 'plug'], ['IP65', 'Outdoor Rated', 'shield']],
      d: 'Charge your car with your own sunshine. Smart scheduling for the cheapest, cleanest energy.' },
    { name: 'Zero Bill', cat: 'Controller', variant: 'Smart', price: 390, isNew: true,
      f: [['Live', 'App Control', 'spark'], ['Auto', 'Load Shifting', 'bolt'], ['$0', '7-year Plan', 'shield']],
      d: 'The brain of your system, always in balance. Guards your bill, hour by hour.' }
  ];
  var IDS = ['sun-peak', 'clear-glass', 'dark-sky', 'grid-link', 'power-hub', 'night-cell', 'volt-dock', 'zero-bill'];
  var AUTOPLAY = false;   /* set to true to step to the next kit every 4.6 s (paused for now) */
  var N = P.length, TH_TOTAL = 5000, sub = 0, ROW = 68;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || sec).querySelectorAll(s)); };
  var stage = $('.kq-stage'), U = function () { return stage.offsetWidth / 1440; };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var src = function (i) { return DIR + pad(i + 1) + '.' + EXT; };
  var fmt = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };

  var rowsEl = $('#kqRows'), pill = $('#kqPill'), dotsEl = $('#kqDots'), floatEl = $('#kqFloat'), shadow = $('#kqShadow');
  var numEl = $('#kqNum'), nameEl = $('#kqName'), capEl = $('#kqCap'), descEl = $('#kqDesc'), newEl = $('#kqNew'), priceEl = $('#kqPrice');
  var specs = $$('#kqSpecs li').map(function (li) { return { ic: $('use', li), v: $('.kq-sv .kq-s', li), l: $('.kq-sl .kq-s', li) }; });
  var amt = $('#kqAmt'), fill = $('#kqFill'), pct = $('#kqPct'), freeTxt = $('#kqFree'), badge = $('#kqBadge'), qChip = $('#kqQ');

  /* ---- build: index rows, product layers, dots ---- */
  var rows = [], layers = [], dots = [];
  var arrow = '<svg class="kq-ra" viewBox="0 0 24 24" aria-hidden="true"><use href="#kq-arrow"/></svg>';
  P.forEach(function (p, i) {
    var r = document.createElement('button'); r.className = 'kq-row'; r.type = 'button'; r.setAttribute('aria-label', p.name + ', ' + p.cat + ' ' + p.variant);
    r.innerHTML = '<span class="kq-rn">' + pad(i + 1) + '</span><span class="kq-rt"><img src="' + src(i) + '" alt="" draggable="false"></span><span class="kq-rx"><b>' + p.name + '</b><span>' + p.cat + '  •  ' + p.variant + '</span></span>' + arrow;
    r.addEventListener('click', function () { stopAuto(); go(i); });
    rowsEl.appendChild(r); rows.push(r);
    var l = document.createElement('div'); l.className = 'kq-prod'; l.innerHTML = '<img src="' + src(i) + '" alt="' + p.name + ' ' + p.cat.toLowerCase() + '" draggable="false">';
    floatEl.appendChild(l); layers.push(l);
    var d = document.createElement('button'); d.className = 'kq-dot'; d.type = 'button'; d.setAttribute('aria-label', 'Show ' + p.name);
    d.addEventListener('click', function () { stopAuto(); go(i); });
    dotsEl.appendChild(d); dots.push(d);
  });

  /* ---- state + helpers ---- */
  var cur = 0, busy = false, queued = null, auto = true, autoT = 0, visible = false, introDone = false, flying = false;
  var slide = function (s, text, delay) {
    if (reduce) { s.textContent = text; return; }
    var a = s.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-100%)', opacity: 0 }], { duration: 260, delay: delay || 0, easing: 'ease-in', fill: 'forwards' });
    a.onfinish = function () { s.textContent = text; a.cancel(); s.animate([{ transform: 'translateY(100%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' }); };
  };
  function paintStatic(i) {
    rows.forEach(function (r, j) { r.classList.toggle('sel', j === i); });
    dots.forEach(function (d, j) { d.classList.toggle('sel', j === i); });
    pill.style.transform = 'translateY(calc(' + (i * ROW) + ' * var(--ku)))';
    /* phone/tablet: the kit index is a horizontal strip, keep the selected chip in view (no effect on desktop) */
    if (rowsEl.scrollWidth > rowsEl.clientWidth + 2) rowsEl.scrollTo({ left: Math.max(0, rows[i].offsetLeft - (rowsEl.clientWidth - rows[i].offsetWidth) / 2), behavior: reduce ? 'auto' : 'smooth' });
    $('#kqAdd').setAttribute('aria-label', 'Add ' + P[i].name + ' to quote');
    newEl.classList.toggle('off', !P[i].isNew);
  }
  function paintText(i) {
    var p = P[i];
    slide(numEl, pad(i + 1)); slide(capEl, p.cat + '  •  ' + p.variant); slide(nameEl, p.name, 40); slide(descEl, p.d, 90);
    specs.forEach(function (s, j) {
      slide(s.v, p.f[j][0], 130 + j * 60); slide(s.l, p.f[j][1], 170 + j * 60);
      if (reduce) { s.ic.setAttribute('href', '#kq-' + p.f[j][2]); return; }
      var svg = s.ic.parentNode, a = svg.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.6)' }], { duration: 220, delay: 110 + j * 60, fill: 'forwards' });
      a.onfinish = function () { s.ic.setAttribute('href', '#kq-' + p.f[j][2]); a.cancel(); svg.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.34,1.56,.64,1)' }); };
    });
    slide(priceEl, fmt(p.price), 220);
  }

  /* ---- switch kit ---- */
  function go(i, dir) {
    if (i < 0 || i >= N || i === cur) return;
    if (busy) { queued = { i: i, dir: dir }; return; }
    busy = true; var old = cur; cur = i; dir = dir || (i > old ? 1 : -1);
    paintStatic(i); paintText(i);
    var lo = layers[old], ln = layers[i];
    if (reduce) { lo.classList.remove('on'); ln.classList.add('on'); busy = false; return; }
    var out = lo.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + (-dir * 42) + '%) scale(.9)' }], { duration: 420, easing: 'cubic-bezier(.55,0,.7,.2)', fill: 'forwards' });
    out.onfinish = function () { lo.classList.remove('on'); out.cancel(); };
    ln.classList.add('on');
    ln.animate([{ opacity: 0, transform: 'translateX(' + (dir * 42) + '%) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 340, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    shadow.animate([{ opacity: 1 }, { opacity: .25, offset: .35 }, { opacity: 1 }], { duration: 1200 });
    setTimeout(function () { busy = false; if (queued) { var q = queued; queued = null; go(q.i, q.dir); } }, 1200);
  }
  var step = function (d) { var n = cur + d; if (n >= 0 && n < N) go(n, d); };

  /* ---- inputs (no wheel hijack: the page keeps scrolling normally) ---- */
  function stopAuto() { auto = false; clearInterval(autoT); }
  function startAuto() { if (reduce || !AUTOPLAY) return; clearInterval(autoT); autoT = setInterval(function () { if (auto && visible && !busy) go((cur + 1) % N, 1); }, 4600); }
  $('#kqPrev').addEventListener('click', function () { stopAuto(); step(-1); });
  $('#kqNext').addEventListener('click', function () { stopAuto(); step(1); });
  addEventListener('keydown', function (e) {
    if (!visible || /input|textarea|select/i.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') { stopAuto(); step(-1); }
    else if (e.key === 'ArrowRight') { stopAuto(); step(1); }
  });
  var sx = 0, sy = 0, media = $('.kq-media');
  media.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  media.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { stopAuto(); step(dx < 0 ? 1 : -1); }
  }, { passive: true });
  $('#kqAdd').addEventListener('click', function () { stopAuto(); addToQuote(); });

  /* ---- add to quote: the product flies into the quote bag ---- */
  function setSub(v) {
    sub = v; amt.innerHTML = '<b>' + fmt(v) + '</b> / ' + fmt(TH_TOTAL);
    var p = Math.min(100, v / TH_TOTAL * 100); fill.style.setProperty('--p', p + '%'); pct.textContent = Math.round(p) + '% Complete';
    freeTxt.textContent = v >= TH_TOTAL ? 'Free Installation Unlocked' : 'Free Installation';
  }
  var count = 0;
  function addToQuote() {
    if (flying) return; flying = true;
    var land = function () {
      if (window.SSQ) { SSQ.add(IDS[cur]); count = SSQ.count(); } else count++;
      badge.textContent = count; badge.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.35)', offset: .6 }, { transform: 'scale(1)' }], { duration: 480, fill: 'forwards', easing: 'ease-out' });
      qChip.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22,.84)', offset: .3 }, { transform: 'scale(.92,1.08)', offset: .6 }, { transform: 'scale(1)' }], { duration: 520, easing: 'ease-out' });
      var from = sub, to = Math.min(TH_TOTAL, window.SSQ ? SSQ.total() : sub + P[cur].price), t0 = performance.now();
      (function tick(t) { var k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); setSub(from + (to - from) * e); if (k < 1) requestAnimationFrame(tick); })(t0);
      flying = false;
    };
    if (reduce) { land(); return; }
    var wrap = $('.kq-prodWrap'), r = wrap.getBoundingClientRect(), kr = qChip.getBoundingClientRect();
    var fl = document.createElement('div'); fl.className = 'kq-flyer';
    fl.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
    fl.innerHTML = '<img src="' + src(cur) + '" alt="">'; document.body.appendChild(fl);
    var ex = kr.left + kr.width / 2 - r.width / 2, ey = kr.top + kr.height / 2 - r.height / 2, cx = (r.left + ex) / 2 + 160, cy = Math.max(r.top, ey) + 60, fr = [];
    for (var i = 0; i <= 16; i++) {
      var t = i / 16, x = (1 - t) * (1 - t) * r.left + 2 * (1 - t) * t * cx + t * t * ex, y = (1 - t) * (1 - t) * r.top + 2 * (1 - t) * t * cy + t * t * ey;
      fr.push({ transform: 'translate(' + (x - r.left) + 'px,' + (y - r.top) + 'px) scale(' + (1 - .92 * t) + ') rotate(' + (-14 * t) + 'deg)', opacity: t > .92 ? 0 : 1 });
    }
    var a = fl.animate(fr, { duration: 950, easing: 'cubic-bezier(.45,0,.35,1)' });
    a.onfinish = function () { fl.remove(); land(); };
  }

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
    floatEl.style.transform = 'translate3d(' + (mx * 12 * u) + 'px,' + (bob * -7 * u) + 'px,0) rotateY(' + (mx * 7) + 'deg) rotateX(' + (-my * 4) + 'deg)';
    shadow.style.scale = (1 + bob * .05) + ' 1';
    raf = requestAnimationFrame(loop);
  }

  /* ---- intro (one timeline, when the section first scrolls into view) ---- */
  function intro() {
    sec.classList.remove('pre');
    var up = function (el, y, delay) { el.animate([{ opacity: 0, transform: 'translateY(calc(' + y + ' * var(--ku)))' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); };
    up($('.kq-top'), '22', 80); up($('.kq-index'), '30', 260); up($('.kq-info'), '30', 420); up($('.kq-bar'), '24', 700);
    $('.kq-scene').animate([{ opacity: 0, clipPath: 'inset(0 100% 0 0 round 36px)' }, { opacity: 1, clipPath: 'inset(0 0 0 0 round 36px)' }], { duration: 1100, delay: 320, easing: 'cubic-bezier(.77,0,.18,1)', fill: 'backwards' });
    up($('.kq-count'), '14', 900); up($('.kq-ctrl'), '14', 1000);
    $('.kq-prodWrap').animate([{ opacity: 0, transform: 'translate(-50%,-50%) translateY(-12%) scale(.94) rotate(-3deg)' }, { opacity: 1, offset: .35 }, { transform: 'translate(-50%,-50%) translateY(1.2%) scale(1.004) rotate(.3deg)', offset: .72 }, { transform: 'translate(-50%,-50%)' }], { duration: 1500, delay: 700, easing: 'cubic-bezier(.33,1,.68,1)', fill: 'backwards' });
    shadow.animate([{ opacity: 0, transform: 'scale(.5,.6)' }, { opacity: 1, transform: 'none' }], { duration: 1300, delay: 860, fill: 'backwards' });
    rows.forEach(function (r, k) { r.animate([{ opacity: 0, transform: 'translateX(calc(-16 * var(--ku)))' }, { opacity: 1, transform: 'none' }], { duration: 650, delay: 520 + k * 55, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); });
    pill.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 700, fill: 'backwards' });
    setTimeout(function () { introDone = true; startAuto(); }, 2600);
  }

  /* ---- init ---- */
  layers[0].classList.add('on'); paintStatic(0);
  numEl.textContent = '01'; nameEl.textContent = P[0].name; capEl.textContent = P[0].cat + '  •  ' + P[0].variant; descEl.textContent = P[0].d; priceEl.textContent = fmt(P[0].price);
  specs.forEach(function (s, j) { s.v.textContent = P[0].f[j][0]; s.l.textContent = P[0].f[j][1]; s.ic.setAttribute('href', '#kq-' + P[0].f[j][2]); });
  if (window.SSQ) { sub = SSQ.total(); count = SSQ.count(); if (count) { badge.textContent = count; badge.style.transform = 'scale(1)'; } }
  setSub(sub);
  /* the picker's product card links to its detail page and follows the current kit */
  var det = $('#kqDet'); if (det) { var upd = function () { det.href = 'product.html?id=' + IDS[cur]; }; upd(); setInterval(upd, 250); }
  if (!reduce) sec.classList.add('pre');
  var started = false;
  new IntersectionObserver(function (en) {
    visible = en[0].isIntersecting;
    if (visible && !raf && !reduce) raf = requestAnimationFrame(loop);
    if (visible && !started) { started = true; if (reduce) { introDone = true; } else { intro(); } }
  }, { threshold: 0.25 }).observe(sec);
})();
