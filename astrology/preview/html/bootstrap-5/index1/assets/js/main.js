/*
Template Name: Reshoot - AI Beauty Photography HTML5 Template
Version: 1.0.0
Author: PixelNX
*/
(function () {
  "use strict";

  var doc = document, root = doc.documentElement, body = doc.body;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  gsap.registerPlugin(ScrollTrigger);

  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var remPx = function () { return parseFloat(getComputedStyle(root).fontSize); };
  var cssVar = function (n) { return getComputedStyle(body).getPropertyValue(n).trim(); };

  /* ------------------------------------------------------------------
     1. Image sheets + cover-crop tiles (.ph[data-img="sheet:index"])
     ------------------------------------------------------------------ */
  var IMG_DIR = "assets/images/sheets/";
  var IN = 8;
  var S = {
    pre:    { W: 1360, H: 2048, xs: [[0, 673], [687, 1360]],                 ys: [[0, 1015], [1029, 2048]] },
    ringa:  { W: 2048, H: 2048, xs: [[0, 1014], [1034, 2048]],               ys: [[0, 1016], [1032, 2048]] },
    ringb:  { W: 2048, H: 2048, xs: [[0, 1016], [1032, 2048]],               ys: [[0, 1014], [1030, 2048]] },
    studio: { W: 1360, H: 2048, xs: [[0, 676], [685, 1360]],                 ys: [[0, 1019], [1029, 2048]] },
    life:   { W: 1360, H: 2048, xs: [[0, 672], [688, 1360]],                 ys: [[0, 1016], [1032, 2048]] },
    base:   { W: 2048, H: 1360, xs: [[0, 674], [687, 1361], [1374, 2048]],   ys: [[0, 673], [684, 1360]] },
    styled: { W: 2048, H: 1360, xs: [[0, 677], [685, 1365], [1373, 2048]],   ys: [[0, 676], [684, 1360]] },
    styled2:{ W: 2048, H: 2048, xs: [[0, 1017], [1031, 2048]],               ys: [[0, 1017], [1031, 2048]] },
    prod:   { W: 2048, H: 1360, xs: [[0, 2048]],                             ys: [[0, 1360]] },
    faces:  { W: 2048, H: 1360, xs: [[0, 675], [687, 1361], [1373, 2048]],   ys: [[0, 674], [686, 1360]] }
  };

  function fit(el) {
    var p = el.dataset.img.split(":"), sh = S[p[0]], n = +p[1];
    var col = n % sh.xs.length, row = Math.floor(n / sh.xs.length);
    var x0 = sh.xs[col][0] + IN, x1 = sh.xs[col][1] - IN, y0 = sh.ys[row][0] + IN, y1 = sh.ys[row][1] - IN;
    var w = x1 - x0, h = y1 - y0, ew = el.offsetWidth, eh = el.offsetHeight;
    if (!ew || !eh) return;
    var k = Math.max(ew / w, eh / h);
    var fx = el.dataset.fx !== undefined ? +el.dataset.fx : 0.5;
    var fy = el.dataset.fy !== undefined ? +el.dataset.fy : 0.5;
    el.style.backgroundSize = (sh.W * k) + "px " + (sh.H * k) + "px";
    el.style.backgroundPosition = (-(x0 * k + (w * k - ew) * fx)) + "px " + (-(y0 * k + (h * k - eh) * fy)) + "px";
  }
  var ro = "ResizeObserver" in window ? new ResizeObserver(function (entries) {
    entries.forEach(function (e) { fit(e.target); });
  }) : null;
  $$("[data-img]").forEach(function (el) {
    el.style.backgroundImage = 'url("' + IMG_DIR + el.dataset.img.split(":")[0] + '.webp")';
    fit(el);
    if (ro) ro.observe(el);
  });
  window.addEventListener("resize", function () { $$("[data-img]").forEach(fit); });

  /* ------------------------------------------------------------------
     2. Helpers: word splitting
     ------------------------------------------------------------------ */
  function splitWords(el, cls) {
    var walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    var out = [];
    nodes.forEach(function (node) {
      if (!node.nodeValue.trim()) return;
      var fo = node.parentNode.closest(".u-fonts-50") ? 0.5 : 1;
      var frag = doc.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach(function (piece) {
        if (!piece) return;
        if (!piece.trim()) { frag.appendChild(doc.createTextNode(piece)); return; }
        var s = doc.createElement("span");
        s.className = cls;
        s.style.display = "inline-block";
        s.dataset.finalOpacity = fo;
        s.textContent = piece;
        frag.appendChild(s);
        out.push(s);
      });
      node.parentNode.replaceChild(frag, node);
    });
    return out;
  }

  /* ------------------------------------------------------------------
     3. Theme toggle
     ------------------------------------------------------------------ */
  var THEME_KEY = "reshoot-light";
  function applyTheme(on, initial) {
    body.classList.toggle("light", on);
    try { localStorage.setItem(THEME_KEY, on ? "true" : "false"); } catch (e) {}
    $$("[data-theme-toggle]").forEach(function (b) { b.setAttribute("aria-pressed", on ? "false" : "true"); });
    if (!initial) window.dispatchEvent(new CustomEvent("theme:changed", { detail: on }));
  }
  (function () {
    var v = "true";
    try { var s = localStorage.getItem(THEME_KEY); if (s === "true" || s === "false") v = s; } catch (e) {}
    applyTheme(v === "true", true);
    $$("[data-theme-toggle]").forEach(function (b) {
      b.addEventListener("click", function () { applyTheme(!body.classList.contains("light")); });
    });
  })();

  /* current year */
  $$("[data-current-year]").forEach(function (s) { s.textContent = new Date().getFullYear(); });

  /* ------------------------------------------------------------------
     4. Initial hidden states + word flashes
     ------------------------------------------------------------------ */
  var heroTexts = $$("[data-hero-text]");
  var logoLink = $(".header__logo");
  var pill = $(".header__main");
  var menuHolder = $(".menu__wrap-main");
  var headerBtns = $$(".is-header-btn");
  var ringCards = $$(".hero__card");
  var chips = $$(".hero__chip");

  if (!reduce) {
    heroTexts.forEach(function (el) { gsap.set(el, { opacity: 0 }); });
    gsap.set([logoLink, pill, menuHolder].concat(headerBtns), { opacity: 0, y: 24, scale: 0.9 });
    gsap.set(ringCards, { opacity: 0, scale: 0.5 });
    gsap.set(chips, { opacity: 0, x: 40, scale: 0.9 });
  }

  function flashWords(words, finalColor, at, tl, ease) {
    var A = cssVar("--flash-a"), B = cssVar("--flash-b");
    words.forEach(function (w, i) {
      tl.to(w, {
        keyframes: [
          { opacity: 1, color: A, duration: 0.05 },
          { color: B, duration: 0.05 },
          { opacity: +w.dataset.finalOpacity, color: finalColor, duration: 0.05, clearProps: "color" }
        ],
        ease: ease || "power2.out"
      }, at + i * 0.2);
    });
  }

  function playHeroIntro() {
    if (reduce) return;
    var tl = gsap.timeline();
    heroTexts.forEach(function (el) {
      var final = getComputedStyle(el).color;
      var words = splitWords(el, "hero-flash-word");
      gsap.set(words, { opacity: 0, color: cssVar("--flash-a") });
      gsap.set(el, { opacity: 1 });
      flashWords(words, final, 0, tl);
    });
    tl.to(logoLink, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power2.out" }, 0.1);
    tl.to([pill, menuHolder], { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "power2.out" }, 0.2);
    tl.to(ringCards, { opacity: 1, scale: 1, duration: 0.5, stagger: 0.12, ease: "power2.out" }, 0.3);
    tl.to(headerBtns, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power2.out" }, 0.35);
    tl.to(chips, { opacity: 1, x: 0, scale: 1, duration: 0.5, stagger: 0.12, ease: "power2.out" }, 0.35);
  }
  doc.addEventListener("preloader:done", playHeroIntro);

  /* scroll flashes */
  $$("[data-flash],[data-flash-stb]").forEach(function (el) {
    var words = splitWords(el, "flash-word");
    var final = getComputedStyle(el).color;
    var A = cssVar("--flash-a"), B = cssVar("--flash-b");
    if (reduce) return;
    gsap.set(words, { opacity: 0, color: A });
    ScrollTrigger.create({
      trigger: el, start: "top 90%", once: true,
      onEnter: function () {
        words.forEach(function (w, i) {
          gsap.to(w, {
            keyframes: [
              { opacity: 1, color: A, duration: 0.2, ease: "power2.out" },
              { color: B, duration: 0.05 },
              { color: final, duration: 0.1, clearProps: "color" }
            ],
            delay: i * 0.1
          });
        });
      }
    });
  });

  /* ------------------------------------------------------------------
     5. Preloader
     ------------------------------------------------------------------ */
  (function () {
    var pre = $(".preloader");
    if (!pre) return;
    if (reduce) { root.classList.remove("is-loading"); pre.style.display = "none"; return; }

    var started = false;
    var returning = false;
    try { returning = localStorage.getItem("reshoot_preloader_v1") === "1"; localStorage.setItem("reshoot_preloader_v1", "1"); } catch (e) {}
    var sp = returning ? 0.2 : 1;

    function start() {
      if (started) return;
      started = true;
      window.scrollTo(0, 0);
      root.style.overflow = "hidden"; body.style.overflow = "hidden";

      var layers = $$(".preloader__box .ph", pre), idx = 0;
      layers.forEach(function (l, i) { l.style.zIndex = i === layers.length - 1 ? 9 : 1; });
      var timer = setInterval(function () {
        layers.forEach(function (l, i) { l.style.zIndex = i === idx ? 9 : 1; });
        idx = (idx + 1) % layers.length;
      }, 500 * sp);

      var counter = $(".preloader__count", pre);
      if (returning) {
        counter.textContent = "Synced";
        gsap.fromTo(counter, { opacity: 0, y: 8, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.2, delay: 0.1, ease: "power2.out" });
      } else {
        var steps = [0, 17, 35, 58, 76, 89, 100], T = 2.5, v = { n: 0 };
        var ct = gsap.timeline({ delay: 0.5 });
        for (var i = 1; i < steps.length; i++) {
          ct.fromTo(v, { n: steps[i - 1] }, { n: steps[i], duration: T / 6, ease: "power2.out", onUpdate: function () { counter.textContent = Math.round(v.n); } });
        }
      }

      var kids = Array.prototype.slice.call(pre.children);
      var tl = gsap.timeline({
        onComplete: function () {
          root.classList.remove("is-loading");
          pre.style.visibility = "hidden";
          doc.dispatchEvent(new Event("preloader:done"));
          clearInterval(timer);
          gsap.delayedCall(1 * sp, function () { root.style.overflow = ""; body.style.overflow = ""; });
        }
      });
      tl.set(kids, { visibility: "visible" })
        .fromTo(kids, { opacity: 0, filter: "blur(20px)" }, { opacity: 1, filter: "blur(0px)", duration: 1 * sp, stagger: 0.05 * sp, ease: "power2.out" })
        .to(kids, { opacity: 0, filter: "blur(20px)", duration: 1 * sp, delay: 2.5 * sp, stagger: 0.05 * sp, ease: "power2.in" })
        .to(pre, { opacity: 0, duration: 0.6 * sp, ease: "power2.in" });
    }
    if (doc.readyState === "complete") start(); else window.addEventListener("load", start);
    setTimeout(start, 8000);
  })();

  /* ------------------------------------------------------------------
     6. Hero ring
     ------------------------------------------------------------------ */
  (function () {
    var holders = $$(".hero__carousel__deg");
    holders.forEach(function (h) {
      var d = +h.dataset.deg;
      gsap.set(h, { rotation: d });
      gsap.set($(".ph", h), { rotation: -d });
    });
    if (reduce) return;
    gsap.to(".hero__carousel__in", { rotation: 360, duration: 32, ease: "none", repeat: -1 });
    gsap.to(".hero__carousel__deg .ph", { rotation: "-=360", duration: 32, ease: "none", repeat: -1 });
  })();

  /* ------------------------------------------------------------------
     7. Menu
     ------------------------------------------------------------------ */
  (function () {
    var card = $(".menu__wrap"), btn = $(".menu-btn"), label = $(".menu-btn__label");
    var groups = $$(".menu__item", card), bars = $$(".menu-btn__icon i", btn);
    var isOpen = false, openTl, scrambleTimer;

    function openSize() {
      var r = remPx(), w = window.innerWidth;
      return w <= 991
        ? { width: 16.2 * r, height: 39 * r, paddingTop: 5 * r, paddingRight: r, paddingBottom: r, paddingLeft: r }
        : { width: 18 * r, height: 39 * r, paddingTop: 6.25 * r, paddingRight: 1.25 * r, paddingBottom: 2.5 * r, paddingLeft: 1.25 * r };
    }
    function closedSize() {
      var r = remPx(), m = window.innerWidth <= 767;
      return { width: (m ? 15.5 : 15) * r, height: 2.7 * r, y: (m ? 0.5 : 1.25) * r, paddingTop: 0, paddingRight: 0, paddingBottom: 0, paddingLeft: 0 };
    }
    function build() {
      if (openTl) openTl.kill();
      var o = openSize();
      openTl = gsap.timeline({ paused: true }).to(card, Object.assign({ y: 0, duration: 0.4, ease: "power2.out" }, o));
    }
    gsap.set(card, Object.assign({ overflow: "hidden" }, closedSize()));
    build();

    var burger = gsap.timeline({ paused: true, defaults: { duration: 0.25, ease: "power2.out" } });
    var rem0 = remPx();
    gsap.set(bars[0], { y: -0.2 * rem0 }); gsap.set(bars[1], { y: 0.2 * rem0 });
    burger.to(bars[0], { y: 0.025 * rem0, rotation: 45 }, 0).to(bars[1], { y: -0.025 * rem0, rotation: -45 }, 0);

    function scramble(text) {
      clearInterval(scrambleTimer);
      var old = label.textContent, T = 20, f = 0, L = Math.max(old.length, text.length);
      scrambleTimer = setInterval(function () {
        f++;
        if (f > T) { label.textContent = text; clearInterval(scrambleTimer); return; }
        var s = "";
        for (var i = 0; i < L; i++) s += (i < text.length && f / T > i / L) ? text[i] : "•";
        label.textContent = s;
      }, 20);
    }
    function open() {
      isOpen = true; btn.classList.add("is-open"); burger.play(); scramble("Close");
      btn.setAttribute("aria-label", "Close menu");
      gsap.killTweensOf(groups);
      openTl.play();
      gsap.to(groups, { opacity: 1, stagger: 0.05, duration: 0.3, delay: 0.2 });
    }
    function close() {
      if (!isOpen) return;
      isOpen = false; btn.classList.remove("is-open"); burger.reverse(); scramble("Menu");
      btn.setAttribute("aria-label", "Open menu");
      gsap.killTweensOf(groups);
      gsap.to(groups.slice().reverse(), { opacity: 0, stagger: 0.05, duration: 0.2 });
      openTl.reverse(0.3);
    }
    btn.addEventListener("click", function () { isOpen ? close() : open(); });
    doc.addEventListener("click", function (e) {
      if (isOpen && !card.contains(e.target) && !btn.contains(e.target)) close();
    });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    groups.forEach(function (g) { g.addEventListener("click", close); });
    window.addEventListener("resize", function () {
      if (isOpen) {
        var o = openSize();
        gsap.to(card, Object.assign({ duration: 0.2 }, o));
        build(); openTl.progress(1).pause();
      } else {
        build(); gsap.set(card, closedSize());
      }
    });
  })();

  /* ------------------------------------------------------------------
     8. Hover-stagger roll
     ------------------------------------------------------------------ */
  if (!reduce) {
    $$("[hover-stagger]").forEach(function (el) {
      var wrap = el.closest("[hover-stagger-wrap]") || el;
      var cs = getComputedStyle(el);
      if (cs.position === "static") el.style.position = "relative";
      var text = el.textContent;
      el.textContent = "";
      var a = doc.createElement("span"); a.className = "hs-word"; a.textContent = text; a.style.display = "inline-block";
      var b = a.cloneNode(true);
      b.setAttribute("aria-hidden", "true");
      b.style.cssText = "position:absolute;left:0;top:100%;display:inline-block";
      el.appendChild(a); el.appendChild(b);
      var ca = new SplitType(a, { types: "words,chars" }).chars;
      var cb = new SplitType(b, { types: "words,chars" }).chars;
      var tl = gsap.timeline({ paused: true, defaults: { duration: 0.2, stagger: 0.02, ease: "power1.inOut" } });
      tl.to(ca, { yPercent: -100, opacity: 1 }, 0).to(cb, { yPercent: -100, opacity: 1 }, 0);
      wrap.addEventListener("mouseenter", function () { tl.restart(); });
      wrap.addEventListener("mouseleave", function () { tl.reverse(); });
    });
  }

  /* ------------------------------------------------------------------
     9. Scroll percentage
     ------------------------------------------------------------------ */
  (function () {
    var out = $("#progress");
    function tick() {
      var m = root.scrollHeight - window.innerHeight;
      var v = m <= 0 ? 0 : Math.min(100, Math.max(0, window.scrollY / m * 100));
      out.textContent = Math.round(v) + "%";
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();

  /* ------------------------------------------------------------------
     10. How it works: phrase brightness
     ------------------------------------------------------------------ */
  (function () {
    var win = $(".how__right"), phrases = $$(".how__phrase");
    if (!win) return;
    var fadeFinish = 0.15;
    function tick() {
      var wr = win.getBoundingClientRect(), H = wr.height;
      phrases.forEach(function (p) {
        var r = p.getBoundingClientRect(), top = r.top - wr.top, bottom = top + r.height, o = 0.2;
        if (bottom > 0 && top < H) {
          var n = Math.min(1, Math.max(0, 1 - bottom / H));
          var k = Math.min(1, Math.max(0, n / (1 - fadeFinish)));
          o = 0.2 + 0.8 * k;
        }
        p.style.opacity = o;
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();

  /* ------------------------------------------------------------------
     11. Four steps: pinned 3D stack
     ------------------------------------------------------------------ */
  if (!reduce) {
    var slides = $$(".list__main__slide");
    slides.forEach(function (slide, i) {
      if (i === slides.length - 1) return;
      var wrap = $(".list__main__cwrap", slide), cardEl = $(".list__main__content", slide);
      gsap.to(cardEl, {
        rotationZ: (Math.random() - 0.5) * 10, scale: 0.7, rotationX: 40, ease: "power1.in",
        scrollTrigger: { trigger: slide, pin: wrap, start: "top 0%", end: "+=" + window.innerHeight, scrub: true }
      });
      gsap.to(cardEl, {
        autoAlpha: 0, ease: "power1.in",
        scrollTrigger: { trigger: cardEl, start: "top -80%", end: "+=" + 0.5 * window.innerHeight, scrub: true }
      });
    });
  }
})();
