/* Solar Supplier v7 - About journey: when the timeline scrolls into view the line draws itself with a sun riding its tip and the milestones pop in one by one */
(function () {
  var jr = document.getElementById('jr');
  if (!jr) return;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { jr.classList.add('in', 'done'); return; }
  new IntersectionObserver(function (en, ob) {
    if (!en[0].isIntersecting) return;
    ob.disconnect();
    jr.classList.add('in');
    setTimeout(function () { jr.classList.add('done'); }, 4600);   /* line finished: hover/other transitions run without the staggered delays */
  }, { threshold: 0.35 }).observe(jr);
})();
