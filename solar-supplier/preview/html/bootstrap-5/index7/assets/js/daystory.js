/* Solar Supplier v7 - "One scroll, one whole day": scroll position = time of day. Sky, sun/moon, house lights and the energy meters all follow a small solar + battery simulation. */
(function () {
  var sec = document.getElementById('dayStory');
  if (!sec) return;
  var wrap = sec.querySelector('.dy-wrap');
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var $ = function (s) { return sec.querySelector(s); };
  var NS = 'http://www.w3.org/2000/svg';
  var H0 = 5, H1 = 24;                       /* the story runs from 5 AM to midnight */

  /* ---------- small helpers ---------- */
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var hex = function (h) { if (h.charAt(0) === 'r') { var m = h.match(/\d+/g); return [+m[0], +m[1], +m[2]]; } h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; };
  var mix = function (c1, c2, t) { var a = hex(c1), b = hex(c2); return 'rgb(' + Math.round(lerp(a[0], b[0], t)) + ',' + Math.round(lerp(a[1], b[1], t)) + ',' + Math.round(lerp(a[2], b[2], t)) + ')'; };
  var gauss = function (x, m, s) { return Math.exp(-Math.pow((x - m) / s, 2)); };

  /* ---------- sky colour keyframes: [hour, top, bottom] ---------- */
  var SKY = [[5, '#0f1a3b', '#4a3f78'], [6.4, '#34548f', '#ffa46b'], [8.5, '#4b95d8', '#bfe3f5'], [12.5, '#2c82d3', '#a6daf6'], [16, '#4a8fd2', '#cde5ee'],
    [18.2, '#586cae', '#ff9552'], [19.4, '#2b2f6b', '#c4567a'], [21, '#0c1631', '#1d2c5a'], [24, '#070d21', '#11204a']];
  function sky(h) {
    var i = 0; while (i < SKY.length - 2 && h > SKY[i + 1][0]) i++;
    var a = SKY[i], b = SKY[i + 1], t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
    return [mix(a[1], b[1], t), mix(a[2], b[2], t)];
  }
  var nightF = function (h) { return h < 6.2 ? 1 - smooth(5, 6.6, h) : smooth(17.8, 20.4, h); };

  /* ---------- tiny solar + battery simulation (precomputed every 0.05 h) ---------- */
  var CAP = 13.5, PEAK = 6.4;
  var solar = function (h) { return (h <= 5.8 || h >= 18.6) ? 0 : PEAK * Math.pow(Math.sin(Math.PI * (h - 5.8) / 12.8), 1.2); };
  var usage = function (h) { return 0.45 + 1.0 * gauss(h, 7.4, 0.9) + 0.55 * gauss(h, 13.2, 2.4) + 2.1 * gauss(h, 20, 1.5) + 0.35 * gauss(h, 23.2, 1.2); };
  var STEP = 0.05, SIM = [];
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

  /* ---------- scene: stars + roof panels ---------- */
  var svg = $('.dy-svg'), stars = [], panels = [];
  (function () {
    var gS = $('#dyStars'), seed = 7, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (var i = 0; i < 70; i++) {
      var c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', (rnd() * 1280).toFixed(0)); c.setAttribute('cy', (rnd() * 330).toFixed(0)); c.setAttribute('r', (0.7 + rnd() * 1.6).toFixed(1));
      c.setAttribute('fill', '#fff'); c.setAttribute('class', 'dy-star'); c.style.animationDelay = (-rnd() * 3.4).toFixed(2) + 's'; c.style.animationDuration = (2.4 + rnd() * 2.4).toFixed(1) + 's';
      gS.appendChild(c); stars.push(c);
    }
    var gP = $('#dyPanels'), R = 2, C = 5, yt = 274, yb = 346, xtl = 568, xtr = 712, xbl = 470, xbr = 810, gap = 0.035;
    var pt = function (u, v) { var y = yt + v * (yb - yt), xl = xtl + v * (xbl - xtl), xr = xtr + v * (xbr - xtr); return [xl + u * (xr - xl), y]; };
    for (var r = 0; r < R; r++) for (var c2 = 0; c2 < C; c2++) {
      var u0 = c2 / C + gap / 2, u1 = (c2 + 1) / C - gap / 2, v0 = r / R + gap, v1 = (r + 1) / R - gap;
      var p = [pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)].map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ');
      var poly = document.createElementNS(NS, 'polygon'); poly.setAttribute('points', p); poly.setAttribute('class', 'dy-panel'); gP.appendChild(poly); panels.push(poly);
    }
  })();

  /* ---------- element handles ---------- */
  var el = {
    s0: $('#dyS0'), s1: $('#dyS1'), s2: $('#dyS2'), sun: $('#dySun'), sunGlow: $('#dySunGlow'), sunCore: $('#dySunCore'), moon: $('#dyMoon'),
    hillB: $('#dyHillB'), hillF: $('#dyHillF'), lawn: $('#dyLawn'), wall: $('#dyWall'), roof: $('#dyRoof'), wins: [].slice.call(sec.querySelectorAll('.dy-win')),
    batt: $('#dyBattFill'), clouds: $('#dyClouds'), stars: $('#dyStars'), shade: $('#dyShade'),
    fPB: $('#dyFpb'), fBH: $('#dyFbh'), fEX: $('#dyFex'), fIM: $('#dyFim'),
    time: $('#dyTime'), phase: $('#dyPhase'), cap: $('#dyCap'), capT: $('#dyCapT'), capP: $('#dyCapP'),
    vS: $('#dyVs'), vU: $('#dyVu'), vB: $('#dyVb'), vG: $('#dyVg'), lS: $('#dyLs'), lU: $('#dyLu'), lB: $('#dyLb'), lG: $('#dyLg'),
    bS: $('#dyBs'), bU: $('#dyBu'), bB: $('#dyBb'), bG: $('#dyBg'), fill: $('#dyFill'), knob: $('#dyKnob')
  };
  var PHASES = [[5, 'Sunrise', 'The panels wake up with the first light, and the house starts its day.'], [7.2, 'Morning', 'Solar ramps up faster than the kettle and geyser can use it.'],
    [10, 'Midday', 'Peak sun. The house runs free, the battery tops up and the extra goes to the grid.'], [15.2, 'Afternoon', 'Still producing. The battery stays full, ready for tonight.'],
    [18, 'Sunset', 'The sun fades and the battery quietly takes over.'], [20.4, 'Night', 'Lights, fridge and AC run on stored sunshine. No sun, no problem.']];
  var lastPhase = -1, lastTxt = '';

  var fmtTime = function (h) { var m = Math.round(h * 60) % 1440, hh = Math.floor(m / 60), mm = m % 60, ap = hh >= 12 && hh < 24 ? 'PM' : 'AM', h12 = hh % 12 || 12; return h12 + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap; };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };

  /* ---------- render one frame for progress p (0..1) ---------- */
  function render(p) {
    var h = H0 + p * (H1 - H0), n = nightF(h), d = 1 - n, S = sim(h);
    var sk = sky(h);
    el.s0.setAttribute('stop-color', sk[0]); el.s2.setAttribute('stop-color', sk[1]); el.s1.setAttribute('stop-color', mix(sk[0], sk[1], 0.5));
    /* sun */
    var u = (h - 5.4) / (19.2 - 5.4), sx = 130 + 1020 * u, sy = 410 - Math.sin(Math.PI * u) * 300, alt = Math.sin(Math.PI * clamp(u, 0, 1));
    var sunVis = (u > -0.12 && u < 1.12) ? 1 : 0;
    el.sun.setAttribute('transform', 'translate(' + sx.toFixed(1) + ' ' + Math.min(sy, 520).toFixed(1) + ')'); el.sun.style.opacity = sunVis;
    el.sunCore.setAttribute('fill', mix('#ff7a2e', '#fff6c2', smooth(0.05, 0.55, alt)));
    el.sunGlow.setAttribute('r', (150 - 60 * alt).toFixed(0)); el.sunGlow.style.opacity = (0.5 + 0.35 * (1 - alt)).toFixed(2);
    /* moon */
    var v = (h - 18.3) / 12.1, mx = 130 + 1020 * v, my = 410 - Math.sin(Math.PI * clamp(v, 0, 1)) * 300;
    el.moon.setAttribute('transform', 'translate(' + mx.toFixed(1) + ' ' + Math.min(my, 520).toFixed(1) + ')'); el.moon.style.opacity = (v > -0.08 && v < 1.0) ? 1 : 0;
    /* stars, clouds, hills, house colours */
    el.stars.style.opacity = Math.pow(n, 1.4).toFixed(2); el.clouds.style.opacity = (0.95 * d).toFixed(2);
    el.hillB.setAttribute('fill', mix('#82bb4a', '#17381f', n)); el.hillF.setAttribute('fill', mix('#5a9a2b', '#0f2a16', n)); el.lawn.setAttribute('fill', mix('#4e8d22', '#0b2212', n));
    el.wall.setAttribute('fill', mix('#f6efdc', '#3d4259', n * 0.92)); el.roof.setAttribute('fill', mix('#566b86', '#1d2740', n * 0.9));
    el.shade.style.opacity = (n * 0.28).toFixed(2);
    var fs = S.s / PEAK;
    panels.forEach(function (pn, i) { pn.style.fill = mix('#1b3a78', '#3c78d8', clamp(fs * 1.1, 0, 1)); pn.style.opacity = (0.82 + 0.18 * fs).toFixed(2); });
    var lit = clamp(n * 1.1, 0, 1) * (0.6 + 0.4 * clamp(S.u / 2.4, 0, 1)) + (n < 0.3 && S.u > 1.2 ? 0.25 : 0);
    el.wins.forEach(function (w) { w.style.opacity = clamp(lit, 0, 1).toFixed(2); });
    el.batt.setAttribute('height', (60 * clamp(S.b, 0, 1)).toFixed(1)); el.batt.setAttribute('y', (464 - 60 * clamp(S.b, 0, 1)).toFixed(1));
    el.batt.setAttribute('fill', S.b < 0.2 ? '#f0a64a' : '#bcef2c');
    /* flows */
    el.fPB.style.opacity = S.ch > 0.2 ? 0.95 : 0; el.fBH.style.opacity = S.dis > 0.2 ? 0.95 : 0;
    el.fEX.style.opacity = S.exp > 0.2 ? 0.95 : 0; el.fIM.style.opacity = S.imp > 0.2 ? 0.95 : 0;
    /* clock + caption */
    el.time.textContent = fmtTime(h);
    var pi = 0; for (var k = 0; k < PHASES.length; k++) if (h >= PHASES[k][0]) pi = k;
    if (pi !== lastPhase) { lastPhase = pi; el.phase.textContent = PHASES[pi][1]; el.capT.textContent = PHASES[pi][1]; el.capP.textContent = PHASES[pi][2]; }
    /* meters */
    el.vS.textContent = f1(S.s) + ' kW'; el.bS.style.width = clamp(S.s / PEAK * 100, 0, 100) + '%';
    el.vU.textContent = f1(S.u) + ' kW'; el.bU.style.width = clamp(S.u / 3.2 * 100, 0, 100) + '%';
    el.vB.textContent = Math.round(S.b * 100) + '%'; el.bB.style.width = clamp(S.b * 100, 0, 100) + '%';
    el.lB.textContent = S.ch > 0.2 ? 'Battery charging' : S.dis > 0.2 ? 'Battery powering home' : 'Battery standby';
    if (S.imp > 0.2) { el.vG.textContent = f1(S.imp) + ' kW'; el.lG.textContent = 'Grid backup in use'; el.bG.style.width = clamp(S.imp / 3 * 100, 0, 100) + '%'; }
    else if (S.exp > 0.2) { el.vG.textContent = '+' + f1(S.exp) + ' kW'; el.lG.textContent = 'Sent to the grid'; el.bG.style.width = clamp(S.exp / 3.2 * 100, 0, 100) + '%'; }
    else { el.vG.textContent = '0.0 kW'; el.lG.textContent = 'Grid not needed'; el.bG.style.width = '0%'; }
    /* rail */
    el.fill.style.width = (p * 100).toFixed(2) + '%'; el.knob.style.left = (p * 100).toFixed(2) + '%';
  }

  /* ---------- scroll -> progress, eased ---------- */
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

  /* ---------- rail ticks: jump to a time ---------- */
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
