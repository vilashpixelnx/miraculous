/* Solar Supplier v7 - realistic "one whole day": scroll = time. Four real photos (sunrise, midday, sunset, night) cross-fade, the house swaps from its day to its night render, and the numbers follow a small solar + battery model. */
(function () {
  var sec = document.getElementById('dayReal');
  if (!sec) return;
  var wrap = sec.querySelector('.dy-wrap');
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var $ = function (s) { return sec.querySelector(s); };
  var H0 = 5, H1 = 24;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var gauss = function (x, m, s) { return Math.exp(-Math.pow((x - m) / s, 2)); };

  /* ---- sky keyframes: [hour, which photo] ---- */
  var KEYS = [[5, 3], [6.4, 0], [12.4, 1], [18.3, 2], [21, 3], [24, 3]];     /* 0 sunrise, 1 midday, 2 sunset, 3 night */
  function skyW(h) {
    var w = [0, 0, 0, 0], i = 0;
    while (i < KEYS.length - 2 && h > KEYS[i + 1][0]) i++;
    var a = KEYS[i], b = KEYS[i + 1], t = smooth(a[0], b[0], h);
    w[a[1]] += 1 - t; w[b[1]] += t; return w;
  }
  var nightF = function (h) { return h < 6.2 ? 1 - smooth(5, 6.6, h) : smooth(17.9, 20.6, h); };
  var warmF = function (h) { return Math.max(gauss(h, 6.4, 1.4), gauss(h, 18.4, 1.5)); };

  /* ---- solar + battery model ---- */
  var CAP = 13.5, PEAK = 6.4, STEP = 0.05, SIM = [];
  var solar = function (h) { return (h <= 5.8 || h >= 18.6) ? 0 : PEAK * Math.pow(Math.sin(Math.PI * (h - 5.8) / 12.8), 1.2); };
  var usage = function (h) { return 0.45 + 1.0 * gauss(h, 7.4, 0.9) + 0.55 * gauss(h, 13.2, 2.4) + 2.1 * gauss(h, 20, 1.5) + 0.35 * gauss(h, 23.2, 1.2); };
  (function () {
    var b = 0.2 * CAP;
    for (var h = H0; h <= H1 + 0.001; h += STEP) {
      var s = solar(h), u = usage(h), net = s - u, ch = 0, dis = 0, exp = 0, imp = 0;
      if (net > 0) { ch = Math.min(net, 3.8, (CAP - b) / STEP); b += ch * STEP * 0.95; exp = net - ch; }
      else { var need = -net; dis = Math.min(need, 4.2, Math.max(0, (b - 0.08 * CAP)) / STEP); b -= dis * STEP; imp = need - dis; }
      SIM.push({ h: h, s: s, u: u, b: b / CAP, ch: ch, dis: dis, exp: exp, imp: imp });
    }
  })();
  function sim(h) {
    var f = (h - H0) / STEP, i = clamp(Math.floor(f), 0, SIM.length - 2), t = clamp(f - i, 0, 1), A = SIM[i], B = SIM[i + 1], o = {};
    for (var k in A) o[k] = lerp(A[k], B[k], t);
    return o;
  }

  var bWave = $('#drWave'), bWp = $('#drWaveP'), bBolt = $('#drBolt'), bDown = $('#drDown');
  var bLevel = -1;
  var pole = $('.dr-pole img'), fEx = $('#drFex'), fIm = $('#drFim');
  var skies = [].slice.call(sec.querySelectorAll('.dr-sky')), dayImg = $('.dr-house .d'), nightImg = $('.dr-house .n'), houseEl = $('.dr-house'), tint = $('.dr-tint');
  var el = { time: $('#drTime'), phase: $('#drPhase'), capT: $('#drCapT'), capP: $('#drCapP'),
    vS: $('#drVs'), vU: $('#drVu'), vB: $('#drVb'), vG: $('#drVg'), lB: $('#drLb'), lG: $('#drLg'), bS: $('#drBs'), bU: $('#drBu'), bB: $('#drBb'), bG: $('#drBg'),
    pS: $('#drPs'), pU: $('#drPu'), pB: $('#drPb'), fill: $('#drFill'), knob: $('#drKnob') };
  var PHASES = [[5, 'Sunrise', 'The panels wake up with the first light, and the house starts its day.'], [7.2, 'Morning', 'Solar ramps up faster than the kettle and geyser can use it.'],
    [10, 'Midday', 'Peak sun. The house runs free, the battery tops up and the extra goes to the grid.'], [15.2, 'Afternoon', 'Still producing. The battery stays full, ready for tonight.'],
    [18, 'Sunset', 'The sun fades and the battery quietly takes over.'], [20.4, 'Night', 'Lights, fridge and AC run on stored sunshine. No sun, no problem.']];
  var lastPhase = -1;
  var fmtTime = function (h) { var m = Math.round(h * 60) % 1440, hh = Math.floor(m / 60), mm = m % 60, ap = hh >= 12 && hh < 24 ? 'PM' : 'AM', h12 = hh % 12 || 12; return h12 + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap; };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };

  function render(p) {
    var h = H0 + p * (H1 - H0), n = nightF(h), S = sim(h), w = skyW(h), warm = warmF(h);
    skies.forEach(function (im, i) { im.style.opacity = w[i].toFixed(3); });
    /* the same house, day render under, night render fading in on top */
    nightImg.style.opacity = n.toFixed(3);
    dayImg.style.filter = 'brightness(' + lerp(1.04, 0.92, warm).toFixed(3) + ') saturate(' + lerp(1.02, 1.18, warm).toFixed(3) + ') sepia(' + (warm * 0.22).toFixed(3) + ')';
    nightImg.style.filter = 'none';
    houseEl.style.setProperty('--sh', (0.7 * (1 - n) * (0.5 + 0.5 * Math.sin(Math.PI * clamp((h - 5.4) / 13.8, 0, 1)))).toFixed(2));
    tint.style.opacity = (warm * 0.5).toFixed(2);
    pole.style.filter = 'brightness(' + lerp(1.04, 0.5, n).toFixed(3) + ') saturate(' + lerp(1.05, 0.8, n).toFixed(3) + ') sepia(' + (warm * 0.2).toFixed(3) + ')';
    fEx.style.opacity = S.exp > 0.2 ? 0.95 : 0; fIm.style.opacity = S.imp > 0.2 ? 0.95 : 0;
    $('#drPg').textContent = S.imp > 0.2 ? '-' + f1(S.imp) + ' kW' : S.exp > 0.2 ? '+' + f1(S.exp) + ' kW' : '0.0 kW';
    $('#drPgl').textContent = S.imp > 0.2 ? 'From the grid' : S.exp > 0.2 ? 'Sent to the grid' : 'Grid idle';
    el.time.textContent = fmtTime(h);
    var pi = 0; for (var k = 0; k < PHASES.length; k++) if (h >= PHASES[k][0]) pi = k;
    if (pi !== lastPhase) { lastPhase = pi; el.phase.textContent = PHASES[pi][1]; el.capT.textContent = PHASES[pi][1]; el.capP.textContent = PHASES[pi][2]; }
    el.vS.textContent = f1(S.s) + ' kW'; el.bS.style.width = clamp(S.s / PEAK * 100, 0, 100) + '%';
    el.vU.textContent = f1(S.u) + ' kW'; el.bU.style.width = clamp(S.u / 3.2 * 100, 0, 100) + '%';
    el.vB.textContent = Math.round(S.b * 100) + '%'; el.bB.style.width = clamp(S.b * 100, 0, 100) + '%';
    el.lB.textContent = S.ch > 0.2 ? 'Battery charging' : S.dis > 0.2 ? 'Battery powering home' : 'Battery standby';
    if (S.imp > 0.2) { el.vG.textContent = f1(S.imp) + ' kW'; el.lG.textContent = 'Grid backup in use'; el.bG.style.width = clamp(S.imp / 3 * 100, 0, 100) + '%'; }
    else if (S.exp > 0.2) { el.vG.textContent = '+' + f1(S.exp) + ' kW'; el.lG.textContent = 'Sent to the grid'; el.bG.style.width = clamp(S.exp / 3.2 * 100, 0, 100) + '%'; }
    else { el.vG.textContent = '0.0 kW'; el.lG.textContent = 'Grid not needed'; el.bG.style.width = '0%'; }
    el.pS.textContent = f1(S.s) + ' kW'; el.pU.textContent = f1(S.u) + ' kW'; el.pB.textContent = Math.round(S.b * 100) + '%';
    bLevel += ((S.b) - bLevel) * (bLevel < 0 ? 1 : 0.25);
    bWave.setAttribute('transform', 'translate(0 ' + (67 - 54 * clamp(bLevel, 0, 1)).toFixed(2) + ')');
    bWp.setAttribute('fill', S.b < 0.2 ? '#f0a64a' : S.b < 0.45 ? '#d8ee8e' : '#bcef2c');
    bBolt.classList.toggle('on', S.ch > 0.2); bDown.classList.toggle('on', S.dis > 0.2 && S.ch <= 0.2);
    $('#drPbl').textContent = S.ch > 0.2 ? 'Charging +' + f1(S.ch) + ' kW' : S.dis > 0.2 ? 'Powering home' : S.b > 0.97 ? 'Full' : 'Standby';
    el.fill.style.width = (p * 100).toFixed(2) + '%'; el.knob.style.left = (p * 100).toFixed(2) + '%';
  }

  var target = reduce ? 0.46 : 0, cur = -1, running = false;
  function readScroll() {
    if (reduce) return;
    var r = wrap.getBoundingClientRect(), span = wrap.offsetHeight - window.innerHeight;
    target = clamp(-r.top / Math.max(1, span), 0, 1);
    if (target > 0.012) sec.classList.add('moved');
  }
  function tick() {
    readScroll();
    var diff = target - cur;
    if (cur < 0 || Math.abs(diff) > 0.0003) { cur = cur < 0 ? target : cur + diff * 0.14; render(cur); }
    if (running) requestAnimationFrame(tick);
  }
  new IntersectionObserver(function (en) {
    var vis = en[0].isIntersecting;
    if (vis && !running) { running = true; requestAnimationFrame(tick); }
    if (!vis) running = false;
  }, { rootMargin: '200px 0px' }).observe(sec);
  render(reduce ? 0.46 : 0); cur = reduce ? 0.46 : 0;

  var timeToP = function (t) { return (t - H0) / (H1 - H0); };
  [].slice.call(sec.querySelectorAll('.dy-ticks button')).forEach(function (b) {
    b.style.left = (timeToP(+b.getAttribute('data-t')) * 100) + '%';
    b.addEventListener('click', function () {
      var p = timeToP(+b.getAttribute('data-t'));
      if (reduce) { target = p; return; }
      var top = wrap.getBoundingClientRect().top + window.pageYOffset, span = wrap.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + p * span, behavior: 'smooth' });
    });
  });
})();
