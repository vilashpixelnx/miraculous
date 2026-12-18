/* Solar Supplier v7 - "Run your home": click appliances on/off; a small model decides if the sun, the battery or the grid is powering them. */
(function () {
  var sec = document.getElementById('homePlay');
  if (!sec) return;
  var $ = function (s) { return sec.querySelector(s); }, $$ = function (s) { return [].slice.call(sec.querySelectorAll(s)); };
  var aps = $$('.ap'), segB = $$('.hp-seg button'), mode = 'day';
  var SUN = 5.6, BATT_MAX = 4.2, USABLE = 11.5, PRICE = 0.16;   /* kW of sun at midday, battery power limit, usable kWh at nightfall, $ per kWh */
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* tween numbers so they roll instead of jumping */
  function roll(el, to, fmt) {
    var from = el._v == null ? 0 : el._v; el._v = to; cancelAnimationFrame(el._r);
    var t0 = performance.now();
    (function step(ts) { var k = clamp((ts - t0) / 450, 0, 1), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e); if (k < 1) el._r = requestAnimationFrame(step); })(t0);
  }
  var kw1 = function (v) { return v.toFixed(1); };
  var dur = function (h) { if (!isFinite(h) || h > 48) return '48h+'; var m = Math.round(h * 60); return Math.floor(m / 60) + 'h ' + ('0' + (m % 60)).slice(-2) + 'm'; };

  function update() {
    var load = 0.1, daily = 0.1 * 24;                                    /* always-on standby */
    aps.forEach(function (a) { if (a.classList.contains('on')) { load += +a.getAttribute('data-kw'); daily += +a.getAttribute('data-kw') * +a.getAttribute('data-hrs'); } });
    var solar = mode === 'day' ? SUN : 0, direct = Math.min(solar, load), deficit = load - direct, surplus = solar - direct;
    var batt = Math.min(deficit, BATT_MAX), grid = deficit - batt, charge = Math.min(surplus, 3.8), exp = surplus - charge;
    roll($('#hpLoad'), load, kw1);
    var sh = load > 0 ? [direct / load, batt / load, grid / load] : [0, 0, 0];
    $('#hpMs').style.width = (sh[0] * 100) + '%'; $('#hpMb').style.width = (sh[1] * 100) + '%'; $('#hpMg').style.width = (sh[2] * 100) + '%';
    roll($('#hpLs'), direct, kw1); roll($('#hpLb'), batt, kw1); roll($('#hpLg'), grid, kw1);
    /* battery card */
    var bt = $('#hpBt'), bl = $('#hpBl'), bv = $('#hpBv');
    if (mode === 'night') {
      var hrs = batt > 0.05 ? USABLE / batt : Infinity; bt.textContent = dur(hrs);
      bl.textContent = batt > 0.05 ? (grid > 0.05 ? 'Battery at full power, grid helps' : 'Battery lasts at this load') : 'Battery standby';
      bv.style.width = '94%';
    } else {
      bt.textContent = charge > 0.15 ? '+' + kw1(charge) + ' kW' : (deficit > 0.05 ? '-' + kw1(batt) + ' kW' : 'Full');
      bl.textContent = charge > 0.15 ? 'Charging from spare sun' : (deficit > 0.05 ? 'Battery topping up the sun' : 'Battery is full'); bv.style.width = (charge > 0.15 ? 82 : 100) + '%';
    }
    /* grid card */
    var gc = $('#hpGc'), gb = $('#hpGb'), gl = $('#hpGl'), cost = grid * PRICE;
    gc.textContent = '$' + cost.toFixed(2) + ' /hr'; gc.classList.toggle('hot', grid > 0.05);
    gl.textContent = grid > 0.05 ? 'Grid is covering ' + kw1(grid) + ' kW' : (exp > 0.15 ? 'Earning: ' + kw1(exp) + ' kW exported' : 'Grid not needed');
    /* message */
    var msg = $('#hpMsg'), warn = grid > 0.05;
    if (load <= 0.15) msg.textContent = 'Nothing is running. Switch something on.';
    else if (mode === 'day' && !warn) msg.textContent = batt > 0.05 ? 'Sun and battery are carrying everything. No grid bill.' : 'Everything is powered straight from the sun.';
    else if (!warn) msg.textContent = 'The battery is running the whole home. No grid bill tonight.';
    else msg.textContent = 'Heavy load: the grid is helping with ' + kw1(grid) + ' kW. A bigger battery would cover it.';
    msg.classList.toggle('warn', warn);
    /* suggested system for the chosen appliances */
    var solarKw = Math.max(3, Math.ceil(daily / 4.5 * 1.2 * 2) / 2), battKwh = Math.max(5, Math.ceil(daily * 0.5 * 2) / 2);
    roll($('#hpPs'), solarKw, kw1); roll($('#hpPb'), battKwh, kw1);
    $('#hpPd').textContent = 'Based on about ' + Math.round(daily) + ' kWh of daily use.';
  }

  aps.forEach(function (a) {
    a.addEventListener('click', function () { var on = !a.classList.contains('on'); a.classList.toggle('on', on); a.setAttribute('aria-pressed', on); update(); });
  });
  segB.forEach(function (b) {
    b.addEventListener('click', function () { mode = b.getAttribute('data-m'); segB.forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); update(); });
  });
  function setMode(m) { segB.forEach(function (x) { if (x.getAttribute('data-m') === m) x.click(); }); }
  var PRE = {
    quiet: { m: 'night', on: ['light', 'fridge', 'tv'] },
    morning: { m: 'day', on: ['light', 'fridge', 'geyser', 'wash', 'tv'] },
    all: { m: null, on: ['light', 'fridge', 'tv', 'ac', 'geyser', 'wash', 'pump', 'ev'] },
    clear: { m: null, on: [] }
  };
  $$('.hp-presets button').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = PRE[b.getAttribute('data-p')]; if (p.m) setMode(p.m);
      aps.forEach(function (a) { var on = p.on.indexOf(a.getAttribute('data-id')) > -1; a.classList.toggle('on', on); a.setAttribute('aria-pressed', on); });
      update();
    });
  });
  update();
})();
