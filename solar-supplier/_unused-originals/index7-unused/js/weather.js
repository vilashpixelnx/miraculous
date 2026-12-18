/* Solar Supplier v7 - "Whatever the weather": the chips set data-w on the stage (CSS does the scenery), this file rolls the numbers and swaps the message. Cycles on its own until you click. */
(function () {
  var sec = document.getElementById('weatherPlay');
  if (!sec) return;
  var stage = sec.querySelector('.wx-stage'), chips = [].slice.call(sec.querySelectorAll('.wx-chips button'));
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var $ = function (s) { return sec.querySelector(s); };
  var W = {
    sunny:  { name: 'Sunny', s: 5.6, u: 1.1, b: '+3.2 kW', bl: 'Charging from spare sun', g: '+1.3 kW', gl: 'Sent to the grid', down: false, msg: 'Full sun. The house runs free, the battery charges, and the extra earns you credit.' },
    cloudy: { name: 'Cloudy', s: 2.4, u: 1.1, b: '+0.9 kW', bl: 'Still charging, slowly', g: '0.0 kW', gl: 'Grid not needed', down: false, msg: 'Clouds cut the output by half, but panels still work in soft light. Your home is covered.' },
    rain:   { name: 'Heavy rain', s: 1.2, u: 1.3, b: '-0.1 kW', bl: 'Battery fills the gap', g: '0.0 kW', gl: 'Grid not needed', down: false, msg: 'Low sun, but the battery bridges the gap. Rain even cleans the panels for the next sunny day.' },
    outage: { name: 'Storm and power cut', s: 0.3, u: 1.4, b: '-1.1 kW', bl: 'Powering your home', g: 'DOWN', gl: 'Street power is out', down: true, msg: 'The grid is down across the street. Your battery switches over in under a second, and your lights stay on while the neighbour waits in the dark.' }
  };
  var seq = ['sunny', 'cloudy', 'rain', 'outage'], idx = 0, auto = !reduce, timer = 0;

  var f1 = function (v) { return v.toFixed(1); };
  function roll(el, to, fmt) {
    var from = el._v == null ? 0 : el._v; el._v = to; cancelAnimationFrame(el._r); var t0 = performance.now();
    (function step(ts) { var k = Math.min(1, (ts - t0) / 600), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e); if (k < 1) el._r = requestAnimationFrame(step); })(t0);
  }
  function show(key) {
    var w = W[key]; idx = seq.indexOf(key);
    stage.setAttribute('data-w', key);
    chips.forEach(function (c) { var on = c.getAttribute('data-w') === key; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
    $('#wxName').textContent = w.name;
    roll($('#wxS'), w.s, function (v) { return f1(v) + ' kW'; }); roll($('#wxU'), w.u, function (v) { return f1(v) + ' kW'; });
    $('#wxB').textContent = w.b; $('#wxBl').textContent = w.bl;
    $('#wxG').textContent = w.g; $('#wxGl').textContent = w.gl; $('#wxGm').classList.toggle('down', w.down);
    $('#wxMsgT').textContent = w.msg;
    $('#wxNb').textContent = w.down ? 'Neighbour: no power' : 'Neighbour (no solar)'; $('#wxYou').textContent = w.down ? 'Your home: lights on' : 'Your solar home';
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { auto = false; clearInterval(timer); show(c.getAttribute('data-w')); }); });

  /* rain streaks */
  (function () {
    var g = $('#wxRain'), seed = 3, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }, s = '';
    for (var i = 0; i < 90; i++) { var x = (rnd() * 1360 - 40).toFixed(0), y = (rnd() * 120).toFixed(0), l = 16 + rnd() * 18; s += '<line x1="' + x + '" y1="' + y + '" x2="' + (x - l * 0.35).toFixed(0) + '" y2="' + (+y + l).toFixed(0) + '" style="animation-delay:-' + (rnd() * 0.75).toFixed(2) + 's;animation-duration:' + (0.55 + rnd() * 0.4).toFixed(2) + 's"/>'; }
    g.innerHTML = s;
  })();

  show('sunny');
  new IntersectionObserver(function (en) {
    clearInterval(timer);
    if (en[0].isIntersecting && auto) timer = setInterval(function () { if (auto) show(seq[(idx + 1) % seq.length]); }, 4200);
  }, { threshold: 0.4 }).observe(stage);
})();
