/* Solar Supplier v7 - section headings: same entrance as the About heading (each line / phrase rises out of a blur, once, when the heading scrolls into view) */
(function () {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var sels = ['.kq-h', '.pj-h', '.hw-h', '.cl-h', '.kp-h', '.qt-h', '.ip-h2'];
  sels.forEach(function (sel) { Array.prototype.forEach.call(document.querySelectorAll(sel), function (h) {
    /* lines = existing block spans, otherwise loose text and inline elements become the units */
    var units = Array.prototype.slice.call(h.children).filter(function (c) { return c.tagName === 'SPAN'; });
    if (!units.length) {
      Array.prototype.slice.call(h.childNodes).forEach(function (n) {
        if (n.nodeType === 3 && n.textContent.trim()) {
          var w = document.createElement('span'); w.style.cssText = 'display:inline-block;white-space:pre';
          n.parentNode.insertBefore(w, n); w.appendChild(n); units.push(w);
        } else if (n.nodeType === 1) { n.style.display = 'inline-block'; units.push(n); }
      });
    } else if (h.childNodes.length > units.length) {
      Array.prototype.slice.call(h.childNodes).forEach(function (n) {
        if (n.nodeType === 3 && n.textContent.trim()) {
          var w = document.createElement('span'); w.style.cssText = 'display:inline-block;white-space:pre';
          n.parentNode.insertBefore(w, n); w.appendChild(n); units.splice(0, 0, w);
        }
      });
      units = Array.prototype.slice.call(h.children);
    }
    units.forEach(function (u) { u.style.opacity = '0'; });
    var sec = h.closest('section'), ran = false;
    function play() {
      /* wait until the section's own intro has revealed it */
      if (sec && sec.classList.contains('pre')) { requestAnimationFrame(play); return; }
      units.forEach(function (el, i) {
        el.animate([
          { opacity: 0, transform: 'translateY(.75em)', filter: 'blur(14px)' },
          { opacity: 1, transform: 'none', filter: 'blur(0px)' }
        ], { duration: 900, delay: 120 + i * 140, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });
        setTimeout(function () { el.style.opacity = ''; }, 120 + i * 140 + 960);
      });
    }
    new IntersectionObserver(function (en, ob) {
      if (ran || !en[0].isIntersecting) return;
      ran = true; ob.disconnect(); play();
    }, { threshold: 0.5 }).observe(h);
  }); });
})();
