/*
Template Name: Astrology - Tarot Reading HTML5 Template (Version 6)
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
  var clamp = function (v) { return Math.min(1, Math.max(0, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var eInOut = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var DEG = 180 / Math.PI;

  /* ------------------------------------------------------------------
     1. Tarot cards ([data-tc], [data-tc-flip])
     ------------------------------------------------------------------ */
  TAROT.render();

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
     3. Theme toggle (day / night)
     ------------------------------------------------------------------ */
  var THEME_KEY = "arcana-light";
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
  var chips = $$(".hero__slider");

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
    tl.to(ringCards, { opacity: 1, scale: 1, duration: 0.5, stagger: 0.08, ease: "power2.out" }, 0.3);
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
      trigger: el, start: "top 90%", once: true, refreshPriority: -1,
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
    /* inner pages have no preloader: play the intro straight away */
    if (!pre) { root.classList.remove("is-loading"); doc.dispatchEvent(new Event("preloader:done")); return; }
    if (reduce) { root.classList.remove("is-loading"); pre.style.display = "none"; return; }

    var started = false;
    var returning = false;
    try { returning = localStorage.getItem("arcana_preloader_v1") === "1"; localStorage.setItem("arcana_preloader_v1", "1"); } catch (e) {}
    var sp = returning ? 0.2 : 1;

    function start() {
      if (started) return;
      started = true;
      window.scrollTo(0, 0);
      root.style.overflow = "hidden"; body.style.overflow = "hidden";

      var layers = $$(".preloader__box .tc", pre), idx = 0;
      layers.forEach(function (l, i) { l.style.zIndex = i === layers.length - 1 ? 9 : 1; });
      var timer = setInterval(function () {
        layers.forEach(function (l, i) { l.style.zIndex = i === idx ? 9 : 1; });
        idx = (idx + 1) % layers.length;
      }, 500 * sp);

      var counter = $(".preloader__count", pre);
      if (returning) {
        counter.textContent = "Welcome back";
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
          gsap.delayedCall(1 * sp, function () { root.style.overflow = ""; body.style.overflow = ""; ScrollTrigger.refresh(); });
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
     6. Hero ring (cards face outwards like a wheel)
     ------------------------------------------------------------------ */
  var heroSpin = null;
  (function () {
    if (!$(".hero__carousel__in")) return;
    $$(".hero__carousel__deg").forEach(function (h) { gsap.set(h, { rotation: +h.dataset.deg }); });
    if (reduce) return;
    heroSpin = gsap.to(".hero__carousel__in", { rotation: 360, duration: 160, ease: "none", repeat: -1 });
  })();

  /* hero sky: twinkling stars, mouse parallax, today's card flips after the intro */
  (function () {
    var hero = $(".hero"), stars = $("[data-hero-stars]");
    if (!hero || !stars) return;

    var html = "";
    for (var i = 0; i < 70; i++) {
      html += '<i style="left:' + (Math.random() * 100).toFixed(2) + "%;top:" + (Math.random() * 88).toFixed(2) +
        "%;--s:" + (1 + Math.random() * 2).toFixed(1) + "px;--d:" + (1.5 + Math.random() * 3).toFixed(2) +
        "s;--dl:-" + (Math.random() * 4).toFixed(2) + 's"></i>';
    }
    stars.innerHTML = html;

    var flip = $("[data-hero-flip]"), n = TAROT.daily().n;
    $$("[data-hero-name]").forEach(function (el) { el.textContent = TAROT.cards[n].name; });
    var ups = $$("[data-hero-up]");

    if (reduce) { TAROT.reveal(flip, n); return; }

    gsap.set(stars, { opacity: 0 });
    gsap.set(ups, { opacity: 0, y: 24 });
    gsap.set(".hero__today__card", { opacity: 0, scale: 0.8 });
    doc.addEventListener("preloader:done", function () {
      var tl = gsap.timeline();
      tl.to(stars, { opacity: 1, duration: 1.6, ease: "power1.out" }, 0)
        .to(".hero__today__card", { opacity: 1, scale: 1, duration: 0.8, ease: "power3.out" }, 0.5)
        .to(ups, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" }, 0.9)
        .add(function () { TAROT.reveal(flip, n); }, 1.4);
    });

    /* layers drift against the pointer for depth */
    var layers = $$("[data-depth]", hero).map(function (el) {
      return { x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3.out" }), y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3.out" }), k: +el.dataset.depth };
    });
    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      var dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
      layers.forEach(function (l) { l.x(-dx * l.k); l.y(-dy * l.k); });
    });

    /* scroll journey: fly through the ring into today's card, deal a three-card
       reading, then tip the scene back while the next section rises over it */
    var c = TAROT.cards[n], runway = $(".hero__runway"), next = runway.nextElementSibling;
    var copy = $(".hero__portal__copy"), deckCard = $(".hero__today__card");
    var scs = $$(".hero__sc", copy), flips = scs.map(function (el) { return $(".tc", el); }), caps = $$(".hero__sc__cap", copy);
    var picks = [(n + 7) % 22, n, (n + 15) % 22], open = [false, true, false];
    $("[data-portal-art]").src = "assets/images/cards/" + n + ".webp";
    $("[data-portal-name]").textContent = c.name;
    $("[data-portal-msg]").textContent = c.msg;
    $("[data-portal-link]").href = "card.html?n=" + n;
    caps.forEach(function (cap, i) {
      var k = TAROT.cards[picks[i]];
      $("b", cap).textContent = k.name;
      $("span", cap).textContent = k.up.split(" \u00b7 ").slice(0, 2).join(" \u00b7 ");
    });
    TAROT.reveal(flips[1], n);

    /* timeline units are screens of scroll: LEN for the journey, then one more while the next section rises */
    var LEN = 3.8;
    runway.style.height = LEN * 100 + "vh";
    gsap.set(".hero__today", { transformOrigin: "50% " + deckCard.offsetHeight / 2 + "px" });
    gsap.set(".hero__stars", { transformOrigin: "57% 48%" });
    gsap.set(".hero__scene", { transformPerspective: 1300, transformOrigin: "50% 100%" });
    var head = [$("small", copy), $("h2", copy)], tail = [$("blockquote", copy), $(".hero__portal__btns", copy)];
    gsap.set(head.concat(tail), { opacity: 0, y: 24 });
    gsap.set(scs, { opacity: 0 });

    /* offset that puts the present card exactly over today's (zoomed) card */
    function onDeck(axis) {
      var t = deckCard.getBoundingClientRect(), r = scs[1].getBoundingClientRect();
      return axis === "x" ? (t.left + t.width / 2) - (r.left + r.width / 2 - gsap.getProperty(scs[1], "x"))
                          : (t.top + t.height / 2) - (r.top + r.height / 2 - gsap.getProperty(scs[1], "y"));
    }
    var ZOOM = 3.2;
    var fly = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: hero, start: "top top", end: "+=" + (LEN + 1) * 100 + "%", pin: true, pinSpacing: false, scrub: 1, invalidateOnRefresh: true,
        /* once covered, the unpinned hero would peek out under the next section */
        onLeave: function () { gsap.set(hero, { visibility: "hidden" }); },
        onEnterBack: function () { gsap.set(hero, { visibility: "visible" }); }
      }
    });
    fly.to(".hero__intro", { y: "-=110", opacity: 0, duration: 0.6 }, 0)
      .to(".hero__title", { y: -70, duration: 0.6 }, 0)
      /* the intro also fades these in, so their starting state is spelled out */
      .fromTo(".hero__slider", { y: 0, opacity: 1 }, { y: -220, opacity: 0, duration: 0.6, immediateRender: false }, 0)
      .to(".hero__wrap", { opacity: 0, duration: 0.3 }, 0)
      .fromTo(".hero__today__cap", { opacity: 1 }, { opacity: 0, duration: 0.25, immediateRender: false }, 0.1)
      /* 1. through the ring */
      .to(".hero__carousel__in", { scale: 3.4, duration: 1, ease: "power2.in" }, 0.2)
      .to(".hero__carousel__in", { opacity: 0, filter: "blur(6px)", duration: 0.5 }, 0.8)
      .to(".hero__stars", { scale: 2.6, opacity: 0.35, duration: 1.2, ease: "power2.in" }, 0.2)
      .to(".hero__sky", { scale: 1.18, duration: 1.4 }, 0.2)
      .to(".hero__glow", { opacity: 0, duration: 0.3 }, 0.8)
      .to(".hero__today", { scale: ZOOM, duration: 0.8, ease: "power2.in" }, 0.7)
      /* 2. into today's card */
      .to(".hero__portal", { autoAlpha: 1, duration: 0.35 }, 1.4)
      .fromTo(".hero__portal__art", { scale: 1.25 }, { scale: 1, duration: 0.8, ease: "power2.out" }, 1.4)
      .set(".hero__today", { opacity: 0 }, 1.65)
      .set(scs[1], { opacity: 1 }, 1.65)
      .fromTo(scs[1], {
        x: function () { return onDeck("x"); }, y: function () { return onDeck("y"); },
        scale: function () { return deckCard.offsetWidth * ZOOM / scs[1].offsetWidth; }
      }, { x: 0, y: 0, scale: 1, duration: 0.45, ease: "power2.out", immediateRender: false }, 1.65)
      .to(head, { opacity: 1, y: 0, duration: 0.3, stagger: 0.08 }, 1.8)
      /* 3. past and future slide out from behind it */
      .fromTo([scs[0], scs[2]], {
        x: function (i) { return scs[1].offsetLeft - scs[i * 2].offsetLeft; }, opacity: 0, rotation: 0
      }, { x: 0, opacity: 1, rotation: function (i) { return i ? 4 : -4; }, duration: 0.4, ease: "power2.out", immediateRender: false }, 2.05)
      .to(tail, { opacity: 1, y: 0, duration: 0.3, stagger: 0.08 }, 3.1)
      /* 4. tip the scene back while the next section rises over it */
      .to(".hero__scene", { rotationX: 26, scale: 0.88, y: -40, duration: 1 }, LEN)
      .to(".hero__shade", { opacity: 0.8, duration: 1 }, LEN);

    /* flips and captions follow the scroll position in both directions */
    var MARKS = [[2.6, 0], [2.95, 2]];
    fly.eventCallback("onUpdate", function () {
      var t = fly.time();
      caps[1].classList.toggle("is-on", t > 2.2);
      MARKS.forEach(function (m) {
        var i = m[1], on = t > m[0];
        if (on === open[i]) return;
        open[i] = on;
        if (on) TAROT.reveal(flips[i], picks[i]); else TAROT.hide(flips[i]);
        caps[i].classList.toggle("is-on", on);
      });
    });

    /* the centre card: hover tilts it, a click draws the visitor's own card.
       The draw also becomes the card the scroll journey falls into. */
    var pick = $("[data-hero-pick]"), panel = $("[data-hero-draw]"), cur = n, busy = false;
    var tiltY = gsap.quickTo(pick, "rotationY", { duration: 0.6, ease: "power3.out" });
    var tiltX = gsap.quickTo(pick, "rotationX", { duration: 0.6, ease: "power3.out" });
    gsap.set(pick, { transformPerspective: 900 });
    pick.addEventListener("mousemove", function (e) {
      var r = pick.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      tiltY((px - 0.5) * 18); tiltX((0.5 - py) * 18);
      pick.style.setProperty("--sx", px * 100 + "%"); pick.style.setProperty("--sy", py * 100 + "%");
    });
    pick.addEventListener("mouseleave", function () { tiltY(0); tiltX(0); });

    function show(k, rev) {
      var card = TAROT.cards[k], kw = rev ? card.rev : card.up, link = "card.html?n=" + k + (rev ? "&rev=1" : "");
      $("[data-draw-num]", panel).textContent = "No. " + TAROT.roman[k] + " \u00b7 " + (rev ? "Reversed" : "Upright");
      $("[data-draw-name]", panel).textContent = card.name;
      $("[data-draw-kw]", panel).textContent = kw;
      $("[data-draw-msg]", panel).textContent = rev ? card.rmsg : card.msg;
      $("[data-draw-link]", panel).href = link;
      $("[data-hero-cap]").textContent = "Your card";
      $$("[data-hero-name]").forEach(function (el) { el.textContent = card.name; });
      $("[data-hero-hint]").textContent = "Tap to draw again";
      /* the journey now falls into this card and reads it as the present */
      $("[data-portal-art]").src = "assets/images/cards/" + k + ".webp";
      $("[data-portal-name]").textContent = card.name;
      $("[data-portal-msg]").textContent = card.msg;
      $("[data-portal-link]").href = link;
      picks[1] = k;
      TAROT.reveal(flips[1], k);
      $("b", caps[1]).textContent = card.name;
      $("span", caps[1]).textContent = card.up.split(" \u00b7 ").slice(0, 2).join(" \u00b7 ");
      panel.classList.add("is-on");
      hero.classList.add("is-drawn");
    }
    function draw() {
      if (busy) return;
      busy = true;
      var k;
      do { k = Math.floor(Math.random() * TAROT.cards.length); } while (k === cur);
      cur = k;
      var rev = Math.random() < 0.25;
      TAROT.hide(flip);
      if (heroSpin) gsap.fromTo(heroSpin, { timeScale: 1 }, { timeScale: 45, duration: 0.45, ease: "power2.in", yoyo: true, repeat: 1 });
      gsap.timeline()
        .to(pick, { scale: 0.92, duration: 0.3, ease: "power2.in" })
        .to(pick, { scale: 1, duration: 0.6, ease: "back.out(2.2)" }, 0.9);
      gsap.delayedCall(0.95, function () { TAROT.reveal(flip, k, rev); show(k, rev); busy = false; });
    }
    pick.addEventListener("click", draw);
    $("[data-draw-again]", panel).addEventListener("click", draw);
    $("[data-draw-close]", panel).addEventListener("click", function () {
      panel.classList.remove("is-on");
      hero.classList.remove("is-drawn");
    });

    /* the next section arrives small and rounded, then fills the screen */
    gsap.fromTo(next, { scale: 0.84, borderRadius: "2.5rem" }, {
      scale: 1, borderRadius: 0, ease: "none",
      scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true }
    });

    /* header stays light until the next section covers the hero */
    ScrollTrigger.create({ trigger: hero, start: "top 3.5%", endTrigger: next, end: "top 3.5%", toggleClass: { targets: body, className: "on-dark" } });
  })();

  /* ------------------------------------------------------------------
     7. Menu
     ------------------------------------------------------------------ */
  (function () {
    var card = $(".menu__wrap"), btn = $(".menu-btn"), label = $(".menu-btn__label");
    var groups = $$(".menu__item", card), bars = $$(".menu-btn__icon i", btn);
    var isOpen = false, openTl, scrambleTimer;
    var GLYPHS = "♈♉♊♋♌♍♎♏♐♑♒♓";

    function openSize() {
      var r = remPx(), w = window.innerWidth;
      return w <= 991
        ? { width: 16.2 * r, height: 41 * r, paddingTop: 5 * r, paddingRight: r, paddingBottom: r, paddingLeft: r }
        : { width: 18 * r, height: 41 * r, paddingTop: 6.25 * r, paddingRight: 1.25 * r, paddingBottom: 2.5 * r, paddingLeft: 1.25 * r };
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

    /* scramble through zodiac glyphs before settling on the label */
    function scramble(text) {
      clearInterval(scrambleTimer);
      var old = label.textContent, T = 20, f = 0, L = Math.max(old.length, text.length);
      scrambleTimer = setInterval(function () {
        f++;
        if (f > T) { label.textContent = text; clearInterval(scrambleTimer); return; }
        var s = "";
        for (var i = 0; i < L; i++) s += (i < text.length && f / T > i / L) ? text[i] : GLYPHS[(f + i) % GLYPHS.length];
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
     10. Why tarot: four reasons, each turning its own card (pinned, scrubbed)
     ------------------------------------------------------------------ */
  (function () {
    var sec = $(".how"), whys = $$(".how__why"), cards = $$(".how__card");
    if (!sec || !whys.length) return;
    var name = $("[data-why-name]"), line = $("[data-why-line]"), now = -1, pin = null;
    function show(i) {
      if (i === now) return;
      now = i;
      whys.forEach(function (w, k) { w.classList.toggle("is-on", k === i); });
      cards.forEach(function (c, k) { c.classList.toggle("is-on", k === i); c.classList.toggle("is-past", k < i); });
      name.textContent = TAROT.cards[+whys[i].dataset.card].name;
      line.textContent = whys[i].dataset.line;
      if (!reduce) gsap.fromTo([name, line], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: "power2.out" });
    }
    show(0);

    /* a click jumps the scroll to that reason */
    whys.forEach(function (w, i) {
      w.addEventListener("click", function () {
        if (!pin) { show(i); return; }
        window.scrollTo({ top: pin.start + (pin.end - pin.start) * (i + 0.5) / whys.length, behavior: "smooth" });
      });
    });

    /* stats count up the first time they come into view */
    $$("[data-count]", sec).forEach(function (el) {
      var end = parseFloat(el.dataset.count), dec = (el.dataset.count.split(".")[1] || "").length, o = { v: 0 };
      if (reduce) return;
      el.textContent = (0).toFixed(dec);
      ScrollTrigger.create({
        trigger: el, start: "top 90%", once: true,
        onEnter: function () { gsap.to(o, { v: end, duration: 1.6, ease: "power2.out", onUpdate: function () { el.textContent = o.v.toFixed(dec); } }); }
      });
    });

    if (reduce) return;
    pin = ScrollTrigger.create({
      trigger: sec, start: "top top", end: "+=" + whys.length * 60 + "%", pin: true, pinSpacing: true,
      onUpdate: function (self) { show(Math.min(whys.length - 1, Math.floor(self.progress * whys.length))); }
    });
  })();

  /* Featured in: logos drift with the scroll and show a press quote on hover */
  (function () {
    var marq = $("[data-press]");
    if (!marq) return;
    var box = marq.parentNode, tracks = $$(".how__track", marq), bubble = $("[data-press-quote]");
    var x = 0, dir = 1, boost = 0, hold = false, lastY = window.scrollY, lastT = performance.now();

    if (!reduce) {
      /* scroll speed adds to the drift and the scroll direction sets which way it runs */
      window.addEventListener("scroll", function () {
        var now = performance.now(), dy = window.scrollY - lastY, dt = Math.max(16, now - lastT);
        if (dy) dir = dy > 0 ? 1 : -1;
        boost = Math.min(900, Math.max(boost, Math.abs(dy) / dt * 1000 * 0.35));
        lastY = window.scrollY; lastT = now;
      }, { passive: true });
      gsap.ticker.add(function (time, delta) {
        var w = tracks[0].offsetWidth;
        if (!w) return;
        var dt = Math.min(delta, 50) / 1000;
        boost *= 0.94;
        x -= (hold ? 0 : 38 + boost) * dir * dt;
        if (x <= -w) x += w;
        if (x > 0) x -= w;
        gsap.set(tracks, { x: x });
      });
    }

    $$(".how__tile", marq).forEach(function (t) {
      t.addEventListener("mouseenter", function () {
        var r = $(".wm", t).getBoundingClientRect(), b = box.getBoundingClientRect();
        $("p", bubble).textContent = "\u201c" + t.dataset.quote + "\u201d";
        $("small", bubble).textContent = t.dataset.source;
        bubble.style.left = (r.left + r.width / 2 - b.left) + "px";
        bubble.style.top = (r.top - b.top - 14) + "px";
        bubble.classList.add("is-on");
        hold = true;
      });
      t.addEventListener("mouseleave", function () { bubble.classList.remove("is-on"); hold = false; });
    });
  })();

  /* ------------------------------------------------------------------
     11. Know your deck: intro > Major Arcana (fan) > four suits (scatter) > 78 cards (pile > wheel), pinned and scrubbed
     ------------------------------------------------------------------ */
  (function () {
    var stage = $(".deck__stage"), wrap = $(".deck__cards");
    if (!stage || !wrap) return;
    var cards = wrap.dataset.deck.split(",").map(function (n) {
      var el = doc.createElement("div");
      el.className = "tc";
      el.setAttribute("data-tc", n.trim());
      wrap.appendChild(el);
      return el;
    });
    TAROT.render(wrap);
    var copy = $(".deck__copy", stage), caps = $$(".deck__cap", stage), wheelCopy = $(".deck__wheel", stage);
    var major = $("[data-deck-major]", stage), suits = $("[data-deck-suits]", stage);
    var suitEls = $$(".deck__suit", stage), tabs = $$(".deck__tabs span", stage), suitNow = -1;
    /* opacity of a chapter that fades in at a and out at b */
    function band(p, a, b, f) { return Math.min(clamp((p - a) / f), 1 - clamp((p - b) / f)); }
    function fade(el, o, shift) { gsap.set(el, { opacity: o, y: (1 - o) * shift, visibility: o < 0.01 ? "hidden" : "visible" }); }
    var W, H, cw, ch, st = { p: 0 }, rise = { v: reduce ? 1 : 0 };
    var SCAT = [[.13, .3, -14], [.87, .27, 12], [.19, .8, 8], [.81, .8, -10], [.4, .97, -5], [.63, .05, 7]];

    function measure() { W = stage.offsetWidth; H = stage.offsetHeight; cw = cards[0].offsetWidth; ch = cards[0].offsetHeight; }
    function gap(R) { return 2 * Math.asin(Math.min(1, 1.08 * cw / (2 * R))); }
    function hidden() { return [W * 0.5, H + ch, 0, 0]; }

    function fan(i) {
      if (i > 5) return hidden();
      var R = W * 0.9, th = (i - 2.5) * gap(R);
      var y = H * 0.9 + R - R * Math.cos(th);
      var e = clamp(rise.v * 1.6 - i * 0.1);
      return [W * 0.5 + R * Math.sin(th), lerp(H + ch, y, e), th * DEG, 1];
    }
    function scatter(i) {
      if (i > 5) return hidden();
      var s = SCAT[i];
      return [W * s[0], H * s[1], s[2], 1];
    }
    function pile(i) {
      return [W * 0.5 + ((i % 3) - 1) * cw * 0.08, H * 0.5 + (((i * 7) % 5) - 2) * cw * 0.04, (i % 2 ? -1 : 1) * (4 + i * 1.3), 1];
    }
    function wheel(i, rot) {
      var R = Math.max(W * 0.62, ch * 2.6), cy = H * 0.86 + R;
      var slot = ((((i + rot) % 12) + 12) % 12) - 5.5;
      var a = slot * gap(R) * 1.12, d = a * DEG;
      return [W * 0.5 + R * Math.sin(a), cy - R * Math.cos(a), d, clamp((60 - Math.abs(d)) / 6)];
    }
    function mix(A, B, t) { return [lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t), lerp(A[3], B[3], t)]; }

    function render() {
      var p = st.p;
      /* card shapes: fan (Major Arcana) > scatter (frames the suits) > pile > wheel */
      var t1 = eInOut(clamp((p - 0.26) / 0.1)), t2 = eInOut(clamp((p - 0.7) / 0.1)), t3 = eInOut(clamp((p - 0.8) / 0.12));
      var rot = -4 * clamp((p - 0.88) / 0.12);
      cards.forEach(function (c, i) {
        var P = fan(i);
        if (t1 > 0) P = mix(P, scatter(i), t1);
        if (t2 > 0) P = mix(P, pile(i), t2);
        if (t3 > 0) P = mix(P, wheel(i, rot), t3);
        gsap.set(c, { x: P[0] - cw / 2, y: P[1] - ch / 2, rotation: P[2], opacity: P[3] });
      });
      /* chapters */
      fade(copy, 1 - clamp((p - 0.07) / 0.05), -40);
      fade(major, band(p, 0.12, 0.24, 0.04), 30);
      fade(suits, band(p, 0.3, 0.68, 0.04), 30);
      var k = Math.max(0, Math.min(3, Math.floor((p - 0.3) / 0.095)));
      if (k !== suitNow) {
        suitNow = k;
        suitEls.forEach(function (el, i) { el.classList.toggle("is-on", i === k); });
        tabs.forEach(function (el, i) { el.classList.toggle("is-on", i === k); });
      }
      var wo = clamp((p - 0.86) / 0.06);
      gsap.set(caps, { opacity: wo });
      fade(wheelCopy, wo, 40);
    }

    measure(); render();
    window.addEventListener("resize", function () { measure(); render(); });
    if (reduce) return;

    gsap.to(st, {
      p: 1, ease: "none", onUpdate: render,
      scrollTrigger: { trigger: stage, start: "top top", end: "+=520%", pin: true, scrub: 1, invalidateOnRefresh: true, onRefresh: function () { measure(); render(); } }
    });
    ScrollTrigger.create({
      trigger: stage, start: "top 75%", once: true,
      onEnter: function () { gsap.to(rise, { v: 1, duration: 1.4, ease: "power3.out", onUpdate: render }); }
    });
  })();

  /* ------------------------------------------------------------------
     12. Card of the day + three-card spread
     ------------------------------------------------------------------ */
  (function () {
    var C = TAROT.cards, R = TAROT.roman;
    var today = TAROT.daily();
    $$("[data-today]").forEach(function (el) {
      el.textContent = new Date().toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" });
    });

    var dcard = $("[data-daily]"), read = $("[data-daily-read]");
    if (dcard && read) {
      dcard.addEventListener("click", function () {
        if (dcard.classList.contains("is-open")) return;
        TAROT.reveal(dcard, today.n, today.rev);
        $(".daily__hint", read).hidden = true;
        $("[data-daily-num]", read).textContent = "No. " + R[today.n] + " · " + (today.rev ? "Reversed" : "Upright");
        $("[data-daily-name]", read).textContent = C[today.n].name;
        $("[data-daily-kw]", read).textContent = today.rev ? C[today.n].rev : C[today.n].up;
        $("[data-daily-msg]", read).textContent = C[today.n].msg;
        $("[data-daily-link]", read).href = "card.html?n=" + today.n + (today.rev ? "&rev=1" : "");
        var meta = $(".daily__meta", read);
        meta.hidden = false;
        if (!reduce) gsap.fromTo(meta.children, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, delay: 0.45, ease: "power2.out" });
      });
      /* turn it over by itself once the section is in view, so nobody meets an empty panel */
      ScrollTrigger.create({ trigger: dcard, start: "top 70%", once: true, onEnter: function () { setTimeout(function () { dcard.click(); }, reduce ? 0 : 500); } });
    }

    var spread = $("[data-spread]");
    if (!spread) return;
    var btn = $("[data-spread-draw]", spread), msg = $("[data-spread-msg]", spread);
    var slots = $$(".spread__slot", spread), POS = ["Past", "Present", "Future"];
    var wait = reduce ? 0 : 1;

    function caption(slot, c) {
      var cap = $(".spread__cap", slot);
      cap.innerHTML = "<b>" + C[c.n].name + "</b><small" + (c.rev ? ' class="rev">Reversed · ' + C[c.n].rev : ">" + C[c.n].up) + "</small>";
      if (!reduce) gsap.fromTo(cap.children, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.06, delay: 0.4 });
    }

    btn.addEventListener("click", function () {
      btn.disabled = true;
      var anyOpen = slots.some(function (s) { return $(".tc", s).classList.contains("is-open"); });
      slots.forEach(function (s) {
        TAROT.hide($(".tc", s));
        $(".spread__cap", s).innerHTML = "<b>&nbsp;</b><small>&nbsp;</small>";
      });
      var drawn = TAROT.draw(3);
      gsap.delayedCall(anyOpen ? 0.6 * wait : 0, function () {
        slots.forEach(function (s, i) {
          var card = $(".tc", s);
          if (!reduce) gsap.fromTo(card, { y: -24, rotation: -4 }, { y: 0, rotation: 0, duration: 0.6, delay: i * 0.35, ease: "back.out(1.6)" });
          gsap.delayedCall(i * 0.35 * wait + 0.2 * wait, function () {
            TAROT.reveal(card, drawn[i].n, drawn[i].rev);
            caption(s, drawn[i]);
          });
        });
        gsap.delayedCall(1.4 * wait, function () {
          msg.innerHTML = drawn.map(function (c, i) { return "<b>" + POS[i] + ":</b> " + C[c.n].msg; }).join(" ");
          btn.disabled = false;
        });
      });
    });
  })();

  /* ------------------------------------------------------------------
     13. Four steps: pinned 3D stack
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

  /* Learn tarot: one module open at a time */
  $$("[data-acc]").forEach(function (list) {
    var mods = $$(".mod", list);
    mods.forEach(function (m) {
      var head = $(".mod__head", m);
      head.setAttribute("aria-expanded", m.classList.contains("is-open") ? "true" : "false");
      head.addEventListener("click", function () {
        var open = !m.classList.contains("is-open");
        mods.forEach(function (o) { o.classList.remove("is-open"); $(".mod__head", o).setAttribute("aria-expanded", "false"); });
        if (open) { m.classList.add("is-open"); head.setAttribute("aria-expanded", "true"); }
        gsap.delayedCall(0.5, function () { ScrollTrigger.refresh(); });
      });
    });
  });

  /* header turns light while it sits over a dark, full-width block */
  $$(".manifesto,.foot,.learn__panel,[data-on-dark]").forEach(function (sec) {
    /* a pinned block (the hero) scrolls for as long as its pin-spacer */
    var box = sec.parentNode.classList.contains("pin-spacer") ? sec.parentNode : sec;
    ScrollTrigger.create({ trigger: box, start: "top 3.5%", end: "bottom 3.5%", toggleClass: { targets: body, className: "on-dark" }, refreshPriority: -1 });
  });

  /* ------------------------------------------------------------------
     14. Manifesto: horizontal track with popping stickers
     ------------------------------------------------------------------ */
  (function () {
    var man = $(".manifesto");
    if (!man) return;
    var track = $(".track", man), items = $$(".track > .mi", man), trackW = 0, mp = { p: 0 };

    $$(".mw", track).forEach(function (w) {
      var txt = w.textContent;
      w.setAttribute("aria-label", txt);
      w.innerHTML = txt.split("").map(function (c, i) {
        return '<span class="ch" aria-hidden="true" style="--c:' + i + '">' + c + "</span>";
      }).join("");
    });

    if (reduce) { items.forEach(function (it) { it.classList.add("in"); }); return; }

    function measure() { trackW = track.scrollWidth; }
    function update() {
      var W = window.innerWidth;
      var x = lerp(W * 0.06, -(trackW - W * 0.9), mp.p);
      gsap.set(track, { x: x, yPercent: -50 });
      var edge = W * 0.86;
      items.forEach(function (it) {
        if (!it._in && x + it.offsetLeft < edge) { it._in = true; it.classList.add("in"); }
      });
    }

    measure();
    gsap.set(track, { x: window.innerWidth * 0.06, yPercent: -50 });
    window.addEventListener("resize", function () { measure(); update(); });
    gsap.to(mp, {
      p: 1, ease: "none", onUpdate: update,
      scrollTrigger: { trigger: man, start: "top top", end: "bottom bottom", scrub: 0.6, onRefresh: measure }
    });
    ScrollTrigger.create({ trigger: man, start: "top 25%", once: true, onEnter: update });
  })();

})();
