/* Solar Supplier v7 - inner pages: sticky header + menu, scroll reveal, counters, FAQ, filters, day/night toggle, shop quote bar, contact form (vanilla JS, no deps) */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---- sticky header + mobile menu (same behaviour as the home page) ---- */
  var bar = $('.bar'), burger = $('#burger');
  if (bar) {
    var closeMenu = function () { bar.classList.remove('open'); if (burger) burger.setAttribute('aria-expanded', 'false'); };
    var onScroll = function () { bar.classList.toggle('scrolled', scrollY > 24); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    if (burger) burger.onclick = function () { burger.setAttribute('aria-expanded', bar.classList.toggle('open')); };
    $$('.links a', bar).forEach(function (a) { a.addEventListener('click', closeMenu); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---- reveal + counters ---- */
  function fmt(el, v) { el.textContent = Math.round(v).toLocaleString('en-US'); }
  function count(el) {
    var to = +el.dataset.to; if (calm) { fmt(el, to); return; }
    var t0 = performance.now(), dur = 1800;
    (function step(t) { var x = Math.min(1, (t - t0) / dur); fmt(el, to * (1 - Math.pow(1 - x, 3))); if (x < 1) requestAnimationFrame(step); })(t0);
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); $$('.cnt', e.target).forEach(count);
      if (e.target.classList.contains('cnt')) count(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: .15 });
  $$('.ip-rv').forEach(function (el) { io.observe(el); });

  /* ---- FAQ accordion ---- */
  $$('.ip-q > button').forEach(function (b) {
    b.addEventListener('click', function () {
      var q = b.parentNode, open = q.classList.toggle('open'); b.setAttribute('aria-expanded', open);
      if (open) $$('.ip-q.open', q.parentNode).forEach(function (o) { if (o !== q) { o.classList.remove('open'); o.firstElementChild.setAttribute('aria-expanded', 'false'); } });
    });
  });

  /* ---- filter chips (shop products, blog posts): buttons data-f, items data-c.
         Cards that leave fade and shrink out, the ones that stay glide to their new spot (FLIP), new ones rise in one after another ---- */
  $$('.ip-filters').forEach(function (bar2) {
    var items = $$(bar2.dataset.target || '.ip-prod');
    var isOut = function (it) { return it.classList.contains('hide') || it.classList.contains('nomatch'); };
    bar2.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.classList.contains('on')) return;
      $$('button', bar2).forEach(function (x) { x.classList.toggle('on', x === b); });
      var f = b.dataset.f, want = function (it) { return f === 'all' || it.dataset.c === f; };
      if (calm || !items[0].animate) { items.forEach(function (it) { it.classList.toggle('hide', !want(it)); }); return; }
      var first = new Map(); items.forEach(function (it) { if (!isOut(it)) first.set(it, it.getBoundingClientRect()); });
      var leaving = items.filter(function (it) { return !it.classList.contains('hide') && !want(it); });
      var entering = items.filter(function (it) { return it.classList.contains('hide') && want(it); });
      leaving.forEach(function (it) { it.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.9) translateY(12px)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }); });
      setTimeout(function () {
        leaving.forEach(function (it) { it.classList.add('hide'); it.getAnimations().forEach(function (a) { a.cancel(); }); });
        entering.forEach(function (it) { it.classList.remove('hide'); it.classList.add('in'); });
        var n = 0;
        items.forEach(function (it) {
          if (isOut(it)) return;
          if (first.has(it) && entering.indexOf(it) < 0) {
            var r1 = first.get(it), r2 = it.getBoundingClientRect(), dx = r1.left - r2.left, dy = r1.top - r2.top;
            if (dx || dy) it.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.22,1,.36,1)' });
          } else {
            it.animate([{ opacity: 0, transform: 'translateY(30px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 640, delay: 80 + n * 70, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); n++;
          }
        });
      }, leaving.length ? 270 : 0);
    });
  });

  /* ---- day / night explainer ---- */
  var dn = $('#ipDn');
  if (dn) {
    var TXT = {
      day: ['Your panels power the whole house, and the extra charges your battery so nothing goes to waste.', ['6.4 kW', 'Solar producing'], ['82%', 'Battery charging'], ['+1.2 kW', 'Exported to the grid']],
      night: ['When the sun sets, the battery takes over. Lights, fridge and AC keep running with no grid bill.', ['0 kW', 'Sun is down'], ['64%', 'Powering your home'], ['0 kW', 'Grid not needed']]
    };
    var setMode = function (m) {
      dn.classList.toggle('night', m === 'night');
      $$('.ip-tog button').forEach(function (b) { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', b.dataset.mode === m); });
      $$('.ip-dn-flow', dn).forEach(function (p) { p.classList.toggle('on', p.dataset.on === m); });
      var t = TXT[m]; $('#ipDnTxt').textContent = t[0];
      $$('.ip-dn-stats div', dn).forEach(function (d, i) { $('b', d).textContent = t[i + 1][0]; $('span', d).textContent = t[i + 1][1]; });
    };
    $$('.ip-tog button').forEach(function (b) { b.addEventListener('click', function () { setMode(b.dataset.mode); }); });
    setMode('day');
  }

  /* ---- shop: "Add to quote" keeps a running total in a floating bar ---- */
  var qbar = $('#ipQbar');
  if (qbar) {
    var paintBar = function () {
      var S = window.SSQ; if (!S) return; var n = S.count();
      $('b', qbar).innerHTML = n + (n === 1 ? ' item' : ' items') + ' &middot; <span>' + S.usd(S.total()) + '</span>';
      qbar.classList.toggle('show', n > 0);
    };
    $$('.js-add').forEach(function (b) {
      b.addEventListener('click', function () {
        if (window.SSQ) { window.SSQ.add(b.dataset.id); paintBar(); }
        var t = b.querySelector('span'); var old = t.textContent; t.textContent = 'Added'; setTimeout(function () { t.textContent = old; }, 1200);
      });
    });
    window.addEventListener('ssq:change', paintBar); window.addEventListener('load', paintBar);
  }

  /* ---- contact form (no backend: shows a thank-you) ---- */
  var cf = $('#ipForm');
  if (cf) {
    var mark = function (f, bad) { var l = f.closest('label'); if (l) l.classList.toggle('bad', bad); };
    cf.addEventListener('input', function (e) { mark(e.target, false); });
    cf.addEventListener('submit', function (e) {
      e.preventDefault(); var bad = null, ok = $('.ok', cf);
      $$('input,select,textarea', cf).forEach(function (f) { var v = f.checkValidity(); mark(f, !v); if (!v && !bad) bad = f; });
      if (bad) { ok.textContent = 'Please fill in the highlighted fields.'; bad.focus(); return; }
      var nm = cf.elements.name.value.trim().split(' ')[0];
      ok.textContent = 'Thank you' + (nm ? ', ' + nm : '') + '! We will get back to you within one business day.'; cf.reset();
      setTimeout(function () { ok.textContent = ''; }, 6000);
    });
  }

  /* ---- contact: showroom map (close the place card, zoom, drift with the mouse, draw the route) ---- */
  (function () {
    var z = $('#mpZoom'), pop = $('#mpPop'), map = $('.mp-map'); if (!z) return;
    /* real map: set data-real="true" on .mp-map and change data-address (or paste a Google Maps embed link into data-embed) */
    var addr = map.getAttribute('data-address') || '', embed = map.getAttribute('data-embed') || '';
    var dir = $('#mpDir'); if (dir && addr) dir.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(addr);
    if (map.getAttribute('data-real') === 'true') {
      var fr = document.createElement('iframe');
      fr.className = 'mp-frame'; fr.loading = 'lazy'; fr.title = 'Map: ' + addr; fr.referrerPolicy = 'no-referrer-when-downgrade'; fr.allowFullscreen = true;
      fr.src = embed || ('https://maps.google.com/maps?q=' + encodeURIComponent(addr) + '&z=15&output=embed');
      map.appendChild(fr); map.classList.add('real'); return;
    }
    var lvl = 1, set = function (v) { lvl = Math.max(1, Math.min(1.8, v)); z.style.setProperty('--z', lvl); };
    $('#mpIn').addEventListener('click', function () { set(lvl + 0.2); });
    $('#mpOut').addEventListener('click', function () { set(lvl - 0.2); });
    $('#mpX').addEventListener('click', function () { pop.classList.add('off'); });
    $('.mp-mark').addEventListener('click', function () { pop.classList.remove('off'); });
    if (!calm) {
      map.addEventListener('pointermove', function (e) {
        var r = map.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        map.classList.add('pan'); z.style.setProperty('--px', (-x * 22).toFixed(1) + 'px'); z.style.setProperty('--py', (-y * 16).toFixed(1) + 'px');
      });
      map.addEventListener('pointerleave', function () { map.classList.remove('pan'); z.style.setProperty('--px', '0px'); z.style.setProperty('--py', '0px'); });
      var rt = $('#mpRoute');
      if (rt && rt.getTotalLength) {
        var L = rt.getTotalLength(); rt.style.strokeDasharray = L; rt.style.strokeDashoffset = L;
        new IntersectionObserver(function (en, ob) {
          if (!en[0].isIntersecting) return; ob.disconnect();
          rt.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 2600, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards', delay: 500 });
        }, { threshold: 0.4 }).observe(map);
      }
    }
  })();

  /* ---- blog: search (works together with the filter chips) and the newsletter box ---- */
  (function () {
    var q = $('#bpSearch'); if (!q) return;
    var cards = $$('.bp-card'), empty = $('#bpEmpty');
    function run() {
      var v = q.value.trim().toLowerCase(), shown = 0;
      cards.forEach(function (c) {
        var ok = !v || c.textContent.toLowerCase().indexOf(v) > -1;
        c.classList.toggle('nomatch', !ok);
        if (ok && !c.classList.contains('hide')) shown++;
      });
      empty.hidden = shown > 0;
    }
    q.addEventListener('input', run);
    $$('.ip-filters button').forEach(function (b) { b.addEventListener('click', function () { setTimeout(run, 340); }); });
    var f = $('#bpNews'), ok = $('#bpNok');
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var i = f.querySelector('input');
      if (!i.checkValidity() || !i.value) { ok.textContent = 'Please enter a valid email.'; i.focus(); return; }
      ok.textContent = 'Subscribed. Thanks for joining!'; f.reset();
    });
  })();

  /* ---- card grids with one active card (data-active = default index): hover/focus moves it, leaving the grid restores it ---- */
  $$('.sv-grid[data-active]').forEach(function (g) {
    var cards = $$('.sv-card', g), def = +g.getAttribute('data-active') || 0;
    var set = function (i) { cards.forEach(function (c, k) { c.classList.toggle('on', k === i); }); };
    cards.forEach(function (c, k) { c.addEventListener('pointerenter', function () { set(k); }); c.addEventListener('focusin', function () { set(k); }); });
    g.addEventListener('pointerleave', function () { set(def); });
    g.addEventListener('focusout', function (e) { if (!g.contains(e.relatedTarget)) set(def); });
    set(def);
  });

  /* ---- shop: open with a category already chosen (shop.html?c=battery#catalog) ---- */
  (function () {
    var c = new URLSearchParams(location.search).get('c'); if (!c) return;
    var b = $('.ip-filters button[data-f="' + c + '"]'); if (b) setTimeout(function () { b.click(); }, 60);
  })();
})();
