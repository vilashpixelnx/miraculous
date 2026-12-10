/* Solar Supplier v7 - Savings calculator: bill + system size + battery drive the savings, the monthly cost chart and the impact bar (vanilla JS, no deps) */
(function () {
  var sec = document.getElementById('calculator');
  if (!sec) return;
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };
  var usd = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var SEASON = [.92, .88, .9, .9, 1.0, 1.06, 1.12, 1.14, 1.08, 1.0, .94, .93];
  var avg = SEASON.reduce(function (a, b) { return a + b; }, 0) / 12; SEASON = SEASON.map(function (v) { return v / avg; });

  var bill = $('clBill'), batt = $('clBatt'), kwOut = $('clKw'), billOut = $('clBillOut');
  var state = { kw: 0, auto: true };

  /* ---- model (same sizing / payback rules as before, now with an editable system size) ---- */
  function autoKw(b) { return Math.max(3, Math.round(b / 0.17 * 12 / 1450 * 10) / 10); }
  function model() {
    var b = +bill.value, hasB = batt.checked;
    if (state.auto) state.kw = autoKw(b);
    var kw = state.kw, usage = b / 0.17 * 12, cov = Math.min(1, kw * 1450 / usage), eff = cov * (hasB ? 1 : .85);
    var net = (kw * 2600 + (hasB ? 9500 : 0)) * 0.7, yearly = b * 12 * eff;
    var before = SEASON.map(function (s) { return b * s; });
    var after = before.map(function (v) { return v * (1 - eff) + (eff > .99 ? 6 : 0); });
    var co = usage * cov * .386 / 1000;
    return { save: yearly * 7, after: b * (1 - eff), pay: yearly > 0 ? net / yearly : 0, kw: kw, co: co, trees: co / .022, before: before, after12: after };
  }

  /* ---- chart ---- */
  var W = { l: 52, r: 592, t: 14, b: 206 };
  var gridG = $('clGridG'), bArea = $('clBArea'), bLine = $('clBLine'), aLine = $('clALine'), bDots = $('clBDots'), aDots = $('clADots');
  var NS = 'http://www.w3.org/2000/svg';
  var el = function (n, at, p) { var e = document.createElementNS(NS, n); for (var k in at) e.setAttribute(k, at[k]); if (p) p.appendChild(e); return e; };
  var dots = [];
  for (var i = 0; i < 12; i++) {
    dots.push({ b: el('circle', { r: 3.2 }, bDots), a: el('circle', { r: 3.4 }, aDots) });
  }
  var labels = MONTHS.map(function (m, i) { return el('text', { x: W.l + (W.r - W.l) * i / 11, y: 232, 'text-anchor': 'middle' }, gridG); });
  labels.forEach(function (t, i) { t.textContent = MONTHS[i]; });
  var gridLines = [];
  for (i = 0; i <= 6; i++) { gridLines.push({ ln: el('line', { class: 'gl', x1: W.l, x2: W.r }, gridG), tx: el('text', { x: W.l - 10, 'text-anchor': 'end' }, gridG) }); }
  var niceMax = function (v) { var steps = [10, 20, 25, 50, 100, 200, 250, 500], s = 500; for (var k = 0; k < steps.length; k++) if (steps[k] * 6 >= v * 1.06) { s = steps[k]; break; } return s * 6; };
  var X = function (i) { return W.l + (W.r - W.l) * i / 11; };
  function smooth(p) {
    var d = 'M' + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1);
    for (var k = 0; k < p.length - 1; k++) {
      var p0 = p[k - 1] || p[k], p1 = p[k], p2 = p[k + 1], p3 = p[k + 2] || p2;
      d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }
  function drawChart(c) {
    var Y = function (v) { return W.b - Math.max(0, v) / c.max * (W.b - W.t); };
    gridLines.forEach(function (g, k) {
      var y = W.b - (W.b - W.t) * k / 6;
      g.ln.setAttribute('y1', y); g.ln.setAttribute('y2', y);
      g.tx.setAttribute('y', y + 4); g.tx.textContent = '$' + Math.round(c.max * k / 6);
    });
    var bp = c.b.map(function (v, k) { return [X(k), Y(v)]; }), ap = c.a.map(function (v, k) { return [X(k), Y(v)]; });
    var bd = smooth(bp);
    bLine.setAttribute('d', bd); aLine.setAttribute('d', smooth(ap));
    bArea.setAttribute('d', bd + 'L' + W.r + ' ' + W.b + 'L' + W.l + ' ' + W.b + 'Z');
    dots.forEach(function (d, k) { d.b.setAttribute('cx', bp[k][0]); d.b.setAttribute('cy', bp[k][1]); d.a.setAttribute('cx', ap[k][0]); d.a.setAttribute('cy', ap[k][1]); });
  }

  /* ---- rendering with one tween for numbers + chart ---- */
  var cur = { save: 0, after: 0, pay: 0, kw: 0, co: 0, trees: 0, max: 60, b: new Array(12).fill(0), a: new Array(12).fill(0) }, raf = 0;
  var T = {};
  function paint(c) {
    $('clSave').textContent = usd(c.save); $('clTot').textContent = usd(c.save);
    $('clAfter').textContent = usd(c.after);
    $('clPay').textContent = c.pay.toFixed(1) + ' yrs';
    $('clSys').textContent = c.kw.toFixed(1) + ' kW';
    $('clCo').textContent = '≈ ' + c.co.toFixed(1) + ' t'; $('clCo2').textContent = c.co.toFixed(1) + ' t';
    $('clTrees').textContent = Math.round(c.trees);
    drawChart(c);
  }
  function compute() { var m = model(); T = { save: m.save, after: m.after, pay: m.pay, kw: m.kw, co: m.co, trees: m.trees, b: m.before, a: m.after12, max: niceMax(Math.max.apply(null, m.before)) }; return m; }
  function tweenTo(dur) {
    cancelAnimationFrame(raf);
    if (reduce || !dur) { cur = { save: T.save, after: T.after, pay: T.pay, kw: T.kw, co: T.co, trees: T.trees, max: T.max, b: T.b.slice(), a: T.a.slice() }; paint(cur); return; }
    var f = { save: cur.save, after: cur.after, pay: cur.pay, kw: cur.kw, co: cur.co, trees: cur.trees, max: cur.max, b: cur.b.slice(), a: cur.a.slice() }, t0 = performance.now();
    (function tick(t) {
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3), mix = function (x, y) { return x + (y - x) * e; };
      cur = { save: mix(f.save, T.save), after: mix(f.after, T.after), pay: mix(f.pay, T.pay), kw: mix(f.kw, T.kw), co: mix(f.co, T.co), trees: mix(f.trees, T.trees), max: mix(f.max, T.max),
        b: T.b.map(function (v, j) { return mix(f.b[j], v); }), a: T.a.map(function (v, j) { return mix(f.a[j], v); }) };
      paint(cur);
      if (k < 1) raf = requestAnimationFrame(tick);
    })(t0);
  }
  function syncInputs() {
    billOut.textContent = usd(+bill.value); kwOut.textContent = state.kw.toFixed(1) + ' kW';
    bill.style.setProperty('--p', ((bill.value - bill.min) / (bill.max - bill.min) * 100) + '%');
  }
  function update(dur) { compute(); syncInputs(); tweenTo(dur); }

  bill.addEventListener('input', function () { state.auto = true; update(450); });
  batt.addEventListener('change', function () { update(550); });
  $('clMinus').addEventListener('click', function () { state.auto = false; state.kw = Math.max(2, Math.round((state.kw - .5) * 10) / 10); update(450); });
  $('clPlus').addEventListener('click', function () { state.auto = false; state.kw = Math.min(25, Math.round((state.kw + .5) * 10) / 10); update(450); });
  /* "Calculate Savings" replays the numbers and the chart from zero */
  $('clGo').addEventListener('click', function () {
    cur = { save: 0, after: 0, pay: 0, kw: 0, co: 0, trees: 0, max: T.max, b: T.b.map(function () { return 0; }), a: T.a.map(function () { return 0; }) };
    tweenTo(1300);
  });

  /* ---- init: set values, then play the intro when the section scrolls into view ---- */
  compute(); syncInputs(); cur = { save: 0, after: 0, pay: 0, kw: 0, co: 0, trees: 0, max: T.max, b: T.b.map(function () { return 0; }), a: T.a.map(function () { return 0; }) }; paint(cur);
  if (!reduce) sec.classList.add('pre');
  var started = false;
  new IntersectionObserver(function (en, ob) {
    if (!en[0].isIntersecting || started) return; started = true; ob.disconnect();
    if (reduce) { sec.classList.remove('pre'); tweenTo(0); return; }
    sec.classList.remove('pre');
    var up = function (e, y, d) { e.animate([{ opacity: 0, transform: 'translateY(calc(' + y + ' * var(--ku)))' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: d, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); };
    up(sec.querySelector('.cl-top'), '20', 60); up(sec.querySelector('.cl-in'), '34', 260); up(sec.querySelector('.cl-out'), '34', 400); up(sec.querySelector('.cl-bar'), '24', 700);
    sec.querySelector('.cl-house').animate([{ opacity: 0, transform: 'translateX(calc(70 * var(--ku)))' }, { opacity: 1, transform: 'none' }], { duration: 1200, delay: 650, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    setTimeout(function () { tweenTo(1700); }, 650);
  }, { threshold: 0.3 }).observe(sec);
})();
