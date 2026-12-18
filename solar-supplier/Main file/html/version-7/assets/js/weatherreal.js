/* Solar Supplier v7 - "Whatever the weather" (realistic): chips set data-w on the stage (CSS does the sky / house / cloud looks); this file draws the cloud textures, the rain + splashes, the lightning, and rolls the numbers. Cycles on its own until you click. */
(function () {
  var sec = document.getElementById('weatherReal');
  if (!sec) return;
  var $ = function (s) { return sec.querySelector(s); };
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var stage = $('#wrStage'), chips = [].slice.call(sec.querySelectorAll('.wx-chips button'));
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  var W = {
    sunny:  { name: 'Sunny', s: 5.6, u: 1.1, b: '+3.2 kW', bl: 'Charging from spare sun', g: '+1.3 kW', gl: 'Sent to the grid', down: false, lv: 0.94, mode: 'ch', ch: 'Charging +3.2 kW', gp: ['+1.3 kW', 'Sent to the grid'], nb: 'Neighbour (no backup)', msg: 'Full sun. The house runs free, the battery charges, and the extra earns you credit.' },
    cloudy: { name: 'Cloudy', s: 2.4, u: 1.1, b: '+0.9 kW', bl: 'Still charging, slowly', g: '0.0 kW', gl: 'Grid not needed', down: false, lv: 0.88, mode: 'ch', ch: 'Charging +0.9 kW', gp: ['0.0 kW', 'Grid idle'], nb: 'Neighbour (no backup)', msg: 'Clouds cut the output by half, but panels still work in soft light. Your home is covered.' },
    rain:   { name: 'Heavy rain', s: 1.2, u: 1.3, b: '-0.1 kW', bl: 'Battery fills the gap', g: '0.0 kW', gl: 'Grid not needed', down: false, lv: 0.72, mode: 'dis', ch: 'Powering home', gp: ['0.0 kW', 'Grid idle'], nb: 'Neighbour (no backup)', msg: 'Low sun, but the battery bridges the gap. Rain even cleans the panels for the next sunny day.' },
    outage: { name: 'Storm and power cut', s: 0.3, u: 1.4, b: '-1.1 kW', bl: 'Powering your home', g: 'DOWN', gl: 'Street power is out', down: true, lv: 0.58, mode: 'dis', ch: 'Powering home', gp: ['DOWN', 'Power cut'], nb: 'Neighbour: no power', msg: 'The grid is down across the street. Your battery switches over in under a second, and your lights stay on while the neighbour waits in the dark.' }
  };
  var seq = ['sunny', 'cloudy', 'rain', 'outage'], idx = 0, auto = !reduce, timer = 0, cur = 'sunny';
  var f1 = function (v) { return v.toFixed(1); };
  function roll(el, to, fmt) {
    var from = el._v == null ? 0 : el._v; el._v = to; cancelAnimationFrame(el._r); var t0 = performance.now();
    (function step(ts) { var k = Math.min(1, (ts - t0) / 600), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e); if (k < 1) el._r = requestAnimationFrame(step); })(t0);
  }

  /* ---- soft cloud textures (drawn once into canvases, used as background images) ---- */
  function cloudTex(seed, blobs) {
    var c = document.createElement('canvas'); c.width = 1800; c.height = 360; var g = c.getContext('2d');
    var r = seed, rnd = function () { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    for (var i = 0; i < blobs; i++) {
      var cx = rnd() * 1800, cy = 60 + rnd() * 200, n = 7 + Math.floor(rnd() * 6), sc = 0.7 + rnd() * 0.9;
      for (var j = 0; j < n; j++) {
        var x = cx + (rnd() - 0.5) * 260 * sc, y = cy + (rnd() - 0.5) * 70 * sc, rad = (46 + rnd() * 70) * sc;
        var gr = g.createRadialGradient(x, y, 0, x, y, rad);
        gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(.55, 'rgba(240,244,250,.28)'); gr.addColorStop(1, 'rgba(235,240,248,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 6.2832); g.fill();
        /* wrap around so the texture tiles seamlessly */
        [-1800, 1800].forEach(function (off) {
          if ((off > 0 && x < rad) || (off < 0 && x > 1800 - rad)) {
            var g2 = g.createRadialGradient(x + off, y, 0, x + off, y, rad);
            g2.addColorStop(0, 'rgba(255,255,255,.55)'); g2.addColorStop(.55, 'rgba(240,244,250,.28)'); g2.addColorStop(1, 'rgba(235,240,248,0)');
            g.fillStyle = g2; g.beginPath(); g.arc(x + off, y, rad, 0, 6.2832); g.fill();
          }
        });
      }
    }
    return 'url(' + c.toDataURL('image/png') + ')';
  }
  try { $('.wr-cl.c1').style.backgroundImage = cloudTex(7, 15); $('.wr-cl.c2').style.backgroundImage = cloudTex(23, 12); } catch (e) {}

  /* ---- rain canvas: depth-sorted streaks, splashes on the ground ---- */
  var cv = $('.wr-rain'), ctx = cv.getContext('2d'), drops = [], splashes = [], rainK = 0, raf = 0, last = 0, W0 = 0, H0 = 0;
  var N = 520;
  function size() { var r = stage.getBoundingClientRect(); W0 = cv.width = Math.round(r.width); H0 = cv.height = Math.round(r.height); }
  function mk(first) {
    var z = 0.35 + Math.random() * 0.65;
    return { x: Math.random() * (W0 + 160) - 40, y: first ? Math.random() * H0 : -30 - Math.random() * 80, z: z, gy: H0 * (0.74 + Math.random() * 0.22), v: 520 + z * 900 };
  }
  function frame(ts) {
    var dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
    ctx.clearRect(0, 0, W0, H0);
    var count = Math.round(N * rainK);
    ctx.lineCap = 'round';
    for (var i = 0; i < count; i++) {
      var d = drops[i] || (drops[i] = mk(true));
      var len = 10 + d.z * 22;
      ctx.strokeStyle = 'rgba(214,230,255,' + (0.18 + d.z * 0.5) + ')'; ctx.lineWidth = 0.7 + d.z * 1.3;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - len * 0.3, d.y + len); ctx.stroke();
      d.y += d.v * dt; d.x -= d.v * dt * 0.3;
      if (d.y >= d.gy) { if (d.z > 0.55 && splashes.length < 90) splashes.push({ x: d.x, y: d.gy, t: 0, z: d.z }); drops[i] = mk(false); drops[i].x = Math.random() * (W0 + 160); }
    }
    for (var s = splashes.length - 1; s >= 0; s--) {
      var p = splashes[s]; p.t += dt;
      if (p.t > 0.38) { splashes.splice(s, 1); continue; }
      var k = p.t / 0.38; ctx.strokeStyle = 'rgba(220,235,255,' + (0.5 * (1 - k)) + ')'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, 2 + k * 9 * p.z, (2 + k * 9 * p.z) * 0.32, 0, 0, 6.2832); ctx.stroke();
    }
    if (rainK > 0 || splashes.length) raf = requestAnimationFrame(frame); else { raf = 0; ctx.clearRect(0, 0, W0, H0); }
  }
  function setRain(k) { rainK = reduce ? Math.min(k, 0.25) : k; if (rainK > 0 && !raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  /* ---- lightning ---- */
  var bolt = $('.wr-bolt'), flash = $('.wr-flash'), boltT = 0;
  function strike() {
    if (cur !== 'outage' || reduce || !visible) return;
    var x = 700 + Math.random() * 480, y = 0, pts = [[x, 0]], br = '';
    while (y < 330) { x += (Math.random() - 0.5) * 70; y += 28 + Math.random() * 30; pts.push([x, y]); if (Math.random() < 0.22) { var bx = x, by = y, d = ''; for (var k = 0; k < 4; k++) { bx += (Math.random() - 0.2) * 50; by += 20 + Math.random() * 20; d += ' L' + bx.toFixed(0) + ' ' + by.toFixed(0); } br += '<path d="M' + x.toFixed(0) + ' ' + y.toFixed(0) + d + '" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>'; } }
    var path = 'M' + pts.map(function (p) { return p[0].toFixed(0) + ' ' + p[1].toFixed(0); }).join(' L');
    bolt.innerHTML = '<path d="' + path + '" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" style="filter:drop-shadow(0 0 10px #bcd4ff)"/>' + br;
    bolt.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0.15 }, { opacity: 1 }, { opacity: 0 }], { duration: 520, easing: 'linear' });
    flash.animate([{ opacity: 0 }, { opacity: 0.5 }, { opacity: 0.08 }, { opacity: 0.38 }, { opacity: 0 }], { duration: 560, easing: 'linear' });
  }
  function scheduleStrike() { clearTimeout(boltT); if (cur !== 'outage' || reduce) return; boltT = setTimeout(function () { strike(); scheduleStrike(); }, 2600 + Math.random() * 3200); }

  /* ---- switching the weather ---- */
  var batW = $('#wrWave'), batP = $('#wrWaveP'), batB = $('#wrBolt'), batD = $('#wrDown'), batLv = -1;
  function show(key) {
    var w = W[key]; cur = key; idx = seq.indexOf(key);
    stage.setAttribute('data-w', key);
    chips.forEach(function (c) { var on = c.getAttribute('data-w') === key; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
    $('#wrName').textContent = w.name;
    roll($('#wrS'), w.s, function (v) { return f1(v) + ' kW'; }); roll($('#wrU'), w.u, function (v) { return f1(v) + ' kW'; });
    $('#wrB').textContent = w.b; $('#wrBl').textContent = w.bl; $('#wrG').textContent = w.g; $('#wrGl').textContent = w.gl; $('#wrGm').classList.toggle('down', w.down);
    $('#wrMsgT').textContent = w.msg; $('#wrNb').textContent = w.nb;
    $('#wrPs').textContent = f1(w.s) + ' kW'; $('#wrPb').textContent = Math.round(w.lv * 100) + '%'; $('#wrPbl').textContent = w.ch;
    $('#wrPg').textContent = w.gp[0]; $('#wrPgl').textContent = w.gp[1];
    batLv = w.lv; batW.setAttribute('transform', 'translate(0 ' + (67 - 54 * w.lv).toFixed(1) + ')');
    batP.setAttribute('fill', w.lv < 0.2 ? '#f0a64a' : w.lv < 0.45 ? '#d8ee8e' : '#bcef2c');
    batB.classList.toggle('on', w.mode === 'ch'); batD.classList.toggle('on', w.mode === 'dis');
    $('#wrFex').style.opacity = key === 'sunny' ? 0.95 : 0;
    setRain(key === 'rain' ? 0.7 : key === 'outage' ? 1 : 0);
    clearTimeout(boltT); if (key === 'outage') boltT = setTimeout(function () { strike(); scheduleStrike(); }, 900);
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { auto = false; clearInterval(timer); show(c.getAttribute('data-w')); }); });

  var visible = false;
  size(); addEventListener('resize', size);
  show('sunny');
  new IntersectionObserver(function (en) {
    visible = en[0].isIntersecting; clearInterval(timer);
    if (visible) { size(); setRain(rainK); if (auto) timer = setInterval(function () { if (auto) show(seq[(idx + 1) % seq.length]); }, 5200); if (cur === 'outage') scheduleStrike(); }
    else { cancelAnimationFrame(raf); raf = 0; clearTimeout(boltT); }
  }, { threshold: 0.35 }).observe(stage);
})();
