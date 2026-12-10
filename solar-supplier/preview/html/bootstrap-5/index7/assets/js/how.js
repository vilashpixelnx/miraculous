/* Solar Supplier v7 - How it works: one entrance timeline when the section scrolls into view (vanilla JS, no deps) */
(function () {
  var sec = document.getElementById('how');
  if (!sec) return;
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (reduce) return;
  var $ = function (s) { return sec.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(sec.querySelectorAll(s)); };
  var E = 'cubic-bezier(.22,1,.36,1)';
  var up = function (el, y, d, dur) { el.animate([{ opacity: 0, transform: 'translateY(calc(' + y + ' * var(--ku)))' }, { opacity: 1, transform: 'none' }], { duration: dur || 800, delay: d, easing: E, fill: 'backwards' }); };

  sec.classList.add('pre');
  var done = false;
  function intro() {
    sec.classList.remove('pre');
    $$('.hw-lfi').forEach(function (l, k) { l.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, delay: 100 + k * 140, fill: 'backwards' }); });
    var top = $('.hw-top'); up($('.hw-eyebrow'), '14', 60); up($('.hw-h'), '22', 150); up($('.hw-sub'), '16', 260);
    $$('.hw-card').forEach(function (c, k) {
      var d = 380 + k * 220;
      c.animate([{ opacity: 0, transform: 'translateY(calc(46 * var(--ku))) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: d, easing: E, fill: 'backwards' });
      c.querySelector('.hw-ph img').animate([{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 1700, delay: d, easing: E });
      c.querySelector('.hw-no').animate([{ transform: 'scale(0) rotate(-40deg)' }, { transform: 'scale(1.18) rotate(6deg)', offset: .6 }, { transform: 'none' }], { duration: 800, delay: d + 380, easing: 'ease-out', fill: 'backwards' });
      c.querySelector('.hw-ic').animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, delay: d + 560, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' });
    });
    /* hand-drawn arrows: the curve draws itself, then the head */
    $$('.hw-arrow').forEach(function (a, k) {
      var d = 900 + k * 260, ps = a.querySelectorAll('path');
      ps[0].animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 800, delay: d, easing: 'ease-out', fill: 'both' });
      ps[1].animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 350, delay: d + 650, easing: 'ease-out', fill: 'both' });
    });
    var bar = $('.hw-bar'); up(bar, '24', 1150, 900);
    $$('.hw-bi').forEach(function (b, k) { up(b, '10', 1350 + k * 90, 700); });
    up($('.hw-cta'), '10', 1650, 700);
  }
  new IntersectionObserver(function (en, ob) {
    if (en[0].isIntersecting && !done) { done = true; intro(); ob.disconnect(); }
  }, { threshold: 0.25 }).observe(sec);
})();
