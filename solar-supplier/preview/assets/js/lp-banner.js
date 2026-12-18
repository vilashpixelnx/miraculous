/* Landing page banner (lp-banner): responsive modes, desktop cover-scaling,
   infinite mosaic and the one-time load entrance. */
(function () {
  var lb = document.getElementById('lpBanner');
  if (!lb) return;
  var cols = Array.prototype.slice.call(lb.querySelectorAll('.lb-col'));
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- mosaic: duplicate each column's cells so the -50% loop is seamless ---- */
  cols.forEach(function (c) {
    c._n = c.children.length;                           /* 7 in c1, 6 in c2/c3, 5 in x1-x3 */
    Array.prototype.slice.call(c.children).forEach(function (cell) { c.appendChild(cell.cloneNode(true)); });
  });

  /* ---- responsive modes (CSS owns --mode; JS mirrors it as classes) ---- */
  var MODES = ['desk', 'mob', 'mob-l', 'tab', 'tab-l', 'tab-p'];
  var EXTRA = ['tall', 'ex1', 'ex2', 'ex3'];
  var readMode = function () { return getComputedStyle(lb).getPropertyValue('--mode').trim() || 'mob'; };

  function fit() {
    var mode = readMode(), vw = document.documentElement.clientWidth, vh = lb.clientHeight;
    MODES.concat(EXTRA).forEach(function (m) { lb.classList.remove(m); });
    lb.classList.add(mode);
    if (mode.indexOf('tab') === 0) lb.classList.add('tab');
    if (mode.indexOf('mob') === 0) lb.classList.add('mob');
    lb.style.setProperty('--vw', vw + 'px');

    if (mode === 'desk') {
      var s = vw / vh > 1280 / 800 ? vh / 800 : vw / 1280;   /* cover - no letterboxing */
      var W = vw / s, H = vh / s;
      lb.style.setProperty('--s', s);
      lb.style.setProperty('--W', W);
      lb.style.setProperty('--H', H);
      if (H > 845) lb.classList.add('tall');
      var extra = Math.max(0, Math.min(3, Math.floor((W - 1294) / 218.33)));
      for (var i = 1; i <= extra; i++) lb.classList.add('ex' + i);
    } else {
      lb.style.removeProperty('--s'); lb.style.removeProperty('--W'); lb.style.removeProperty('--H');
    }
  }

  fit();
  addEventListener('resize', fit);
  addEventListener('orientationchange', fit);

  /* ---- sticky header: fixed once the banner has scrolled out of view ---- */
  var hdr = document.querySelector('.ss-menu-wrapper'), ticking = false;
  /* scroll-spy: each menu link stays active from its section down to the next one; Home covers the banner */
  var spy = hdr ? Array.prototype.slice.call(hdr.querySelectorAll('.ss-navmenu a')).map(function (a) {
    var h = a.getAttribute('href');
    return { li: a.parentNode, el: h.charAt(0) === '#' ? document.querySelector(h) : lb };
  }).filter(function (s) { return s.el; }) : [];
  function stick() {
    ticking = false;
    var y = window.pageYOffset || document.documentElement.scrollTop, cur = spy[0], top;
    hdr.classList.toggle('is-sticky', y > lb.offsetTop + lb.offsetHeight);
    /* the active section is the lowest one whose top has passed the middle of the screen */
    spy.forEach(function (s) { top = s.el.getBoundingClientRect().top; if (top <= innerHeight / 2 && top >= cur.el.getBoundingClientRect().top) cur = s; });
    spy.forEach(function (s) { s.li.classList.toggle('active', s === cur); });
  }
  if (hdr) {
    stick();
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(stick); } }, { passive: true });
    addEventListener('resize', stick);
  }

  /* ---- load entrance (once) ---- */
  if (!lb.classList.contains('intro') || reduce || !lb.animate) {
    lb.classList.remove('intro'); lb.querySelector('.lb-h1').classList.remove('masking'); return;
  }

  var EXPO = 'cubic-bezier(0.16,1,0.3,1)', QUART = 'cubic-bezier(0.25,1,0.5,1)', QUINT = 'cubic-bezier(0.22,1,0.36,1)';
  var HANDOFF = 2.10, LOOP = 100;                  /* s, one column loop - same as --loop in lp-banner.css */
  var $$ = function (s) { return Array.prototype.slice.call(lb.querySelectorAll(s)); };
  var anims = [];
  var run = function (el, kf, delay, dur, ease) {
    anims.push(el.animate(kf, { delay: delay * 1000, duration: dur * 1000, easing: ease, fill: 'backwards' }));
  };
  var drop = function (px) { return [{ opacity: 0, transform: 'translateY(' + px + 'px)' }, { opacity: 1, transform: 'none' }]; };

  function entrance() {
    if (!lb.classList.contains('intro')) return;        /* safety timer already revealed it */
    var h1 = lb.querySelector('.lb-h1');

    $$('.lb-ln').forEach(function (el, i) { run(el, [{ transform: 'translateY(110%)' }, { transform: 'none' }], .30 + i * .085, 1, EXPO); });
    run(lb.querySelector('.lb-p'), drop(14), .78, .9, QUART);
    $$('.lb-acts > *').forEach(function (el, i) { run(el, drop(12), .92 + i * .08, .8, QUART); });

    /* columns: glide in and arrive at the marquee's own speed, then hand off to CSS */
    cols.filter(function (c) { return getComputedStyle(c).display !== 'none'; }).forEach(function (c, k) {
      var up = /\b(c2|x1|x3)\b/.test(c.className), base = up ? -50 : 0, dir = up ? -1 : 1, kf = [];
      /* %/s of the column height, and the 8%-of-a-5-cell-column drift kept the same in px */
      var CRUISE = 50 / LOOP, DRIFT = 8 * 5 / c._n;
      for (var n = 0; n <= 40; n++) {
        var t = HANDOFF * n / 40, x = 1 - t / HANDOFF;
        var off = CRUISE * (HANDOFF - t) + DRIFT * x * x * x * x * x;   /* linear cruise + quint-out drift */
        kf.push({ transform: 'translate3d(0,' + (base + dir * off).toFixed(3) + '%,0)' });
      }
      c.style.animationPlayState = 'paused';
      anims.push(c.animate(kf, { duration: HANDOFF * 1000, easing: 'linear' }));
      run(c, [{ opacity: 0 }, { opacity: 1 }], .12 + k * .08, .9, QUART);
    });
    var t0 = performance.now();
    setTimeout(function () { cols.forEach(function (c) { c.style.animationPlayState = ''; }); }, Math.max(0, t0 + HANDOFF * 1000 - performance.now()));

    lb.classList.remove('intro');                        /* fill:backwards now holds every start state */
    Promise.all(anims.map(function (a) { return a.finished; })).then(function () {
      h1.classList.remove('masking');
      lb.setAttribute('data-entrance', 'done');
    });
  }

  /* the landing page shows a loader until window load - start after it fades */
  if (document.readyState === 'complete') setTimeout(entrance, 150);
  else addEventListener('load', function () { setTimeout(entrance, 250); });
})();

/* footer copyright: always the current year */
Array.prototype.forEach.call(document.querySelectorAll('.ss-year'), function (el) { el.textContent = new Date().getFullYear(); });
