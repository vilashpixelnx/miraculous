/* Solar Supplier v7 - About section: heading entrance (each line rises out of a blur, once, when it scrolls into view) */
(function () {
  var sec = document.getElementById('about'), title = sec && sec.querySelector('.ab-title');
  if (!title || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  sec.classList.add('ab-pre');
  var ran = false;
  new IntersectionObserver(function (en, ob) {
    if (ran || !en[0].isIntersecting) return;
    ran = true; ob.disconnect();
    title.querySelectorAll('span').forEach(function (el, i) {
      el.animate([
        { opacity: 0, transform: 'translateY(.75em)', filter: 'blur(14px)' },
        { opacity: 1, transform: 'none', filter: 'blur(0px)' }
      ], { duration: 900, delay: 120 + i * 140, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });
    });
  }, { threshold: 0.5 }).observe(title);
})();
