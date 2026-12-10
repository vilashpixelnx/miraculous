/* Solar Supplier v7 - Featured projects: 4 slots show 4 of 8 projects, the arrows rotate them (vanilla JS, no deps) */
(function () {
  var sec = document.getElementById('projects');
  if (!sec) return;
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var DIR = 'assets/images/reels/';           /* 800x1200 portrait photos cropped to each card; swap for 1600x1000 landscape for sharper cards */
  var P = [
    { cat: 'Residential', ic: 'home', city: 'Austin, TX', kw: '10 kW', img: '01.jpg', pos: ['50% 38%', '50% 44%'] },
    { cat: 'Commercial', ic: 'building', city: 'Phoenix, AZ', kw: '50 kW', img: '03.jpg', pos: ['50% 40%', '50% 44%'] },
    { cat: 'Industrial', ic: 'factory', city: 'Denver, CO', kw: '100 kW', img: '02.jpg', pos: ['50% 30%', '50% 25%'] },
    { cat: 'Agriculture', ic: 'leaf', city: 'Fresno, CA', kw: '25 kW', img: '08.jpg', pos: ['50% 62%', '50% 50%'] },
    { cat: 'Residential', ic: 'home', city: 'Orlando, FL', kw: '85 kW', img: '07.jpg', pos: ['50% 50%', '50% 50%'] },
    { cat: 'EV Home', ic: 'home', city: 'San Diego, CA', kw: '12 kW', img: '05.jpg', pos: ['50% 30%', '50% 24%'] },
    { cat: 'Telecom', ic: 'tower', city: 'Las Vegas, NV', kw: '5 kW', img: '06.jpg', pos: ['50% 55%', '50% 50%'] },
    { cat: 'Municipal', ic: 'lamp', city: 'Atlanta, GA', kw: '40 kW', img: '04.jpg', pos: ['50% 50%', '50% 30%'] }
  ];
  var N = P.length, off = 0, busy = false, queued = 0, introDone = false;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || sec).querySelectorAll(s)); };
  var slots = $$('.pj-card').map(function (el, s) {
    return { el: el, ph: $('.pj-ph', el), icon: $('.pj-badge use', el), bt: $('.pj-bt', el), lt: $('.pj-lt', el), kn: $('.pj-kn', el), texts: [$('.pj-badge', el), $('.pj-loc', el), $('.pj-kw', el)], img: null, wide: s === 1 };
  });
  var mk = function (p, wide) {
    var i = new Image(); i.src = DIR + p.img; i.alt = p.cat + ' solar installation, ' + p.city; i.draggable = false;
    i.style.objectPosition = p.pos[wide ? 1 : 0]; return i;
  };
  var setText = function (s, p) { s.icon.setAttribute('href', '#pj-' + p.ic); s.bt.textContent = p.cat + ' Project'; s.lt.textContent = p.city; s.kn.textContent = p.kw; };

  function render(s, k, animate, delay) {
    var p = P[(off + k + N * 8) % N], ni = mk(p, s.wide);
    if (!animate || reduce) { s.ph.innerHTML = ''; s.ph.appendChild(ni); s.img = ni; setText(s, p); return; }
    var old = s.img; s.ph.appendChild(ni);
    ni.animate([{ opacity: 0, transform: 'scale(1.14)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 1100, delay: delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    if (old) { var o = old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: delay, fill: 'forwards' }); o.onfinish = function () { if (old.parentNode) old.parentNode.removeChild(old); }; }
    s.img = ni;
    s.texts.forEach(function (t, j) {
      var out = t.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(8px)' }], { duration: 220, delay: delay + j * 50, fill: 'forwards', easing: 'ease-in' });
      out.onfinish = function () { if (j === 0) setText(s, p); out.cancel(); t.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 640, easing: 'cubic-bezier(.22,1,.36,1)' }); };
    });
  }
  function rotate(d) {
    if (busy) { queued = d; return; }
    busy = true; off = (off + d + N) % N;
    slots.forEach(function (s, k) { render(s, k, true, k * 110); });
    setTimeout(function () { busy = false; if (queued) { var q = queued; queued = 0; rotate(q); } }, 1300);
  }
  $('#pjNext').addEventListener('click', function () { rotate(1); });
  $('#pjPrev').addEventListener('click', function () { rotate(-1); });

  /* ---- intro: heading, cards (clip reveal, staggered), footer row ---- */
  function intro() {
    sec.classList.remove('pre');
    var up = function (el, y, d) { el.animate([{ opacity: 0, transform: 'translateY(calc(' + y + ' * var(--ku)))' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: d, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); };
    up($('.pj-eyebrow'), '16', 60); up($('.pj-h'), '22', 140); up($('.pj-lead'), '18', 260);
    slots.forEach(function (s, k) {
      s.el.animate([{ opacity: 0, transform: 'translateY(calc(34 * var(--ku))) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: 300 + k * 120, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
      s.img.animate([{ transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 1600, delay: 300 + k * 120, easing: 'cubic-bezier(.22,1,.36,1)' });
    });
    up($('.pj-foot'), '22', 900);
    setTimeout(function () { introDone = true; }, 1600);
  }

  /* ---- init ---- */
  slots.forEach(function (s, k) { render(s, k, false); });
  if (!reduce) sec.classList.add('pre');
  var started = false;
  new IntersectionObserver(function (en) {
    if (en[0].isIntersecting && !started) { started = true; if (!reduce) intro(); }
  }, { threshold: 0.25 }).observe(sec);
})();
