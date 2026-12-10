/* Solar Supplier v7 - Free quote + footer: entrance timeline, form validation with a thank-you state, newsletter signup (vanilla JS, no deps) */
(function () {
  var sec = document.getElementById('quote');
  if (!sec) return;
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var $ = function (s) { return sec.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(sec.querySelectorAll(s)); };
  var E = 'cubic-bezier(.22,1,.36,1)';

  /* ---- quote form (no backend: shows a thank-you, wire `submit` to your endpoint later) ---- */
  var form = $('#qtForm'), ok = $('#qtOk'), tmr = 0;
  function mark(f, bad) { var l = f.closest('.qt-f'); if (l) l.classList.toggle('bad', bad); }
  form.addEventListener('input', function (e) { mark(e.target, false); });
  form.addEventListener('change', function (e) { mark(e.target, false); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    Array.prototype.forEach.call(form.querySelectorAll('input,select'), function (f) { var v = f.checkValidity(); mark(f, !v); if (!v && !bad) bad = f; });
    if (bad) { ok.textContent = 'Please fill in the highlighted fields.'; bad.focus(); return; }
    var name = form.elements.name.value.trim().split(' ')[0];
    form.classList.add('done'); ok.textContent = 'Thank you' + (name ? ', ' + name : '') + '! We will send your solar plan within 24 hours.';
    form.reset(); clearTimeout(tmr); tmr = setTimeout(function () { form.classList.remove('done'); ok.textContent = ''; }, 6000);
  });

  /* ---- newsletter ---- */
  var sub = $('#qfSub'), sok = $('#qfOk');
  sub.addEventListener('submit', function (e) {
    e.preventDefault();
    var inp = sub.querySelector('input');
    if (!inp.checkValidity() || !inp.value) { sok.textContent = 'Please enter a valid email.'; inp.focus(); return; }
    sok.textContent = 'Subscribed. Thanks for joining!'; sub.reset();
    setTimeout(function () { sok.textContent = ''; }, 5000);
  });

  /* ---- entrance (plays once when the section scrolls into view) ---- */
  if (reduce) return;
  sec.classList.add('pre');
  var done = false;
  function intro() {
    sec.classList.remove('pre');
    var up = function (el, y, d, dur) { if (!el) return; el.animate([{ opacity: 0, transform: 'translateY(calc(' + y + ' * var(--ku)))' }, { opacity: 1, transform: 'none' }], { duration: dur || 800, delay: d, easing: E, fill: 'backwards' }); };
    var lf = $('.qt-leafimg');
    lf.animate([{ opacity: 0, transform: 'translateY(calc(-30 * var(--ku))) rotate(-3deg)' }, { opacity: 1, transform: 'none' }], { duration: 1500, delay: 100, easing: E, fill: 'backwards' });
    /* gentle left-right sway, like a branch in the breeze (pivots from the top-left, where it hangs) */
    setTimeout(function () { lf.animate([{ transform: 'translateX(0) rotate(0deg)' }, { transform: 'translateX(calc(16 * var(--ku))) rotate(2.4deg)' }, { transform: 'translateX(calc(-10 * var(--ku))) rotate(-1.6deg)' }, { transform: 'translateX(0) rotate(0deg)' }], { duration: 6200, iterations: Infinity, easing: 'ease-in-out' }); }, 1700);
    var h = $('.qt-house'); h.animate([{ opacity: 0, transform: 'translateX(calc(-80 * var(--ku)))' }, { opacity: 1, transform: 'none' }], { duration: 1300, delay: 200, easing: E, fill: 'backwards' });
    var line = $('.qt-wave .line'); try { var L = line.getTotalLength(); line.animate([{ strokeDasharray: L, strokeDashoffset: L }, { strokeDasharray: L, strokeDashoffset: 0 }], { duration: 1700, delay: 250, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'backwards' }); } catch (e) {}
    up($('.qt-pill'), '16', 120); up($('.qt-h'), '24', 200); up($('.qt-p'), '18', 300); up($('.qt-perks'), '16', 400);
    up($('.qt-form'), '30', 280, 1000);
    $$('.qf-brand,.qf-c1,.qf-c2,.qf-news').forEach(function (c, k) { up(c, '20', 700 + k * 110); });
    [$('.qf-soc'), $('.qf-d1'), $('.qf-d2'), $('.qf-hr'), $('.qf-copy')].forEach(function (e, k) { up(e, '10', 900 + k * 60, 700); });
  }
  new IntersectionObserver(function (en, ob) {
    if (en[0].isIntersecting && !done) { done = true; intro(); ob.disconnect(); }
  }, { threshold: 0.2 }).observe(sec);
})();
