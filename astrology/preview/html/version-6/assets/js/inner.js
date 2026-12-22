/*
Template Name: Astrology - Tarot Reading HTML5 Template (Version 6)
Version: 1.0.0
Author: PixelNX
Inner pages. Loaded after tarot.js and before main.js, so cards added here
are rendered by main.js. Each block returns early when its page is absent.
*/
(function () {
  "use strict";

  var doc = document;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var C = TAROT.cards, R = TAROT.roman;
  var qs = new URLSearchParams(window.location.search);
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function refresh() { if (window.ScrollTrigger) ScrollTrigger.refresh(); }
  function reveal(els) {
    if (reduce || !els.length) return;
    gsap.fromTo(els, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.03, ease: "power2.out", overwrite: true });
  }
  function radios(group, on) {
    $$(".chip", group).forEach(function (b) { b.classList.toggle("is-on", b === on); });
  }
  function libItem(n) {
    var c = C[n];
    return '<a class="lib__item" href="card.html?n=' + n + '">' +
      '<div class="lib__art"><div class="tc" data-tc="' + n + '"></div></div>' +
      '<div class="lib__info"><span class="lib__n">' + R[n] + '</span><h3 class="lib__name">' + c.name + "</h3>" +
      '<p class="lib__kw is-up">' + c.up + "</p></div></a>";
  }

  /* ------------------------------------------------------------------
     1. Card library: act filter, search, reversed switch
     ------------------------------------------------------------------ */
  (function () {
    var lib = $("[data-lib]");
    if (!lib) return;
    var grid = $(".lib__grid", lib), items = $$(".lib__item", lib), empty = $(".lib__empty", lib);
    var search = $("[data-lib-search]", lib), rev = $("[data-lib-rev]", lib);
    var f = "all", q = "";
    items.forEach(function (it) { it.dataset.href = it.getAttribute("href"); });

    function apply() {
      var shown = items.filter(function (it) {
        var ok = (f === "all" || it.dataset.act === f) && (!q || it.dataset.q.indexOf(q) > -1);
        it.hidden = !ok;
        return ok;
      });
      empty.hidden = shown.length > 0;
      $("span", empty).textContent = q;
      reveal(shown);
      refresh();
    }
    $$(".chip[data-f]", lib).forEach(function (b) {
      b.addEventListener("click", function () { radios(b.parentNode, b); f = b.dataset.f; apply(); });
    });
    search.addEventListener("input", function () { q = search.value.trim().toLowerCase(); apply(); });
    rev.addEventListener("click", function () {
      var on = rev.getAttribute("aria-pressed") !== "true";
      rev.setAttribute("aria-pressed", on ? "true" : "false");
      grid.classList.toggle("is-rev", on);
      items.forEach(function (it) { it.href = it.dataset.href + (on ? "&rev=1" : ""); });
    });
  })();

  /* ------------------------------------------------------------------
     2. Card single: fill from ?n= and switch upright / reversed
     ------------------------------------------------------------------ */
  (function () {
    var cs = $("[data-card]");
    if (!cs) return;
    var n = parseInt(qs.get("n"), 10);
    if (!(n >= 0 && n < C.length)) n = +cs.dataset.card;
    var c = C[n], prev = (n + C.length - 1) % C.length, next = (n + 1) % C.length;
    var text = function (sel, v) { $$(sel).forEach(function (el) { el.textContent = v; }); };

    doc.title = c.name + " — Card Meaning — Arcana Tarot";
    var words = c.name.split(" "), last = words.pop();
    $("[data-c-title]").innerHTML = (words.length ? words.join(" ") + " " : "") + '<span class="it">' + last + "</span>";
    $$("[data-c-card],[data-c-mini]").forEach(function (el) { el.setAttribute("data-tc", n); });
    text("[data-c-name],[data-c-askname]", c.name);
    text("[data-c-num]", "No. " + R[n] + " · Major Arcana");
    text("[data-c-el],[data-c-elh]", c.el);
    text("[data-c-astro]", c.astro);
    text("[data-c-yes]", c.yes);
    text("[data-c-n]", n);
    text("[data-c-love]", c.love);
    text("[data-c-work]", c.work);
    text("[data-c-ask]", c.ask);
    var p = $("[data-c-prev]"), nx = $("[data-c-next]");
    p.href = "card.html?n=" + prev; $("span", p).textContent = "← " + C[prev].name;
    nx.href = "card.html?n=" + next; $("span", nx).textContent = C[next].name + " →";

    var rel = [];
    C.forEach(function (o, i) { if (i !== n && o.el === c.el && rel.length < 6) rel.push(libItem(i)); });
    /* most elements have only 4 other cards: top the row up to 6 with the next cards in the deck */
    for (var k = 1; rel.length < 6 && k < C.length; k++) {
      var j = (n + k) % C.length;
      if (C[j].el !== c.el) rel.push(libItem(j));
    }
    $("[data-c-rel]").innerHTML = rel.join("");

    var kw = $("[data-c-kw]"), lead = $("[data-c-msg]"), btns = $$("[data-c-side]");
    function side(r, animate) {
      cs.classList.toggle("is-rev", r);
      btns.forEach(function (b) { b.classList.toggle("is-on", (b.dataset.cSide === "rev") === r); });
      kw.innerHTML = (r ? c.rev : c.up).split(" · ").map(function (k) { return "<span>" + k + "</span>"; }).join("");
      lead.textContent = r ? c.rmsg : c.msg;
      if (animate && !reduce) gsap.fromTo([kw, lead], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: "power2.out" });
    }
    side(qs.get("rev") === "1", false);
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var r = b.dataset.cSide === "rev";
        if (r === cs.classList.contains("is-rev")) return;
        side(r, true);
        try { history.replaceState(null, "", "card.html?n=" + n + (r ? "&rev=1" : "")); } catch (e) {}
      });
    });
  })();

  /* ------------------------------------------------------------------
     3. Reading tool: choose a spread, shuffle, deal and reveal
     ------------------------------------------------------------------ */
  (function () {
    var rd = $("[data-reading]");
    if (!rd) return;
    /* x %, y %, rotation for every position */
    var LAY = {
      one: { cw: "11rem", name: "One-card pull", pos: ["Your card"], xy: [[50, 56, 0]] },
      three: { cw: "9.5rem", name: "Three-card spread", pos: ["Past", "Present", "Future"], xy: [[29, 54, 0], [50, 54, 0], [71, 54, 0]] },
      love: { cw: "7.5rem", name: "Love spread", pos: ["You", "Them", "The bond", "The challenge", "Where it's heading"], xy: [[17, 60, -8], [33.5, 53, -4], [50, 50, 0], [66.5, 53, 4], [83, 60, 8]] },
      celtic: {
        cw: "5.6rem", name: "Celtic Cross",
        pos: ["Present", "Challenge", "Foundation", "Recent past", "Crown", "Near future", "Yourself", "Surroundings", "Hopes & fears", "Outcome"],
        xy: [[38, 55, 0], [38, 55, 90], [38, 80.5, 0], [22, 55, 0], [38, 29.5, 0], [54, 55, 0], [78, 87, 0], [78, 63, 0], [78, 39, 0], [78, 15, 0]]
      }
    };
    var type = "three", busy = false;
    var slotsEl = $("[data-rd-slots]", rd), deck = $("[data-rd-deck]", rd), go = $("[data-rd-go]", rd);
    var qIn = $("[data-rd-q]", rd), qShow = $("[data-rd-show] span", rd);
    var res = $("[data-rd-res]"), list = $("[data-rd-list]"), resTag = $("[data-rd-res-tag]");
    var deckCards = $$(".tc", deck);
    var k = reduce ? 0 : 1;

    deckCards.forEach(function (d, i) { gsap.set(d, { x: i * 1.5, y: -i * 1.5 }); });

    function layout() {
      var L = LAY[type];
      slotsEl.className = "rd__slots is-" + type;
      slotsEl.style.setProperty("--cw", L.cw);
      slotsEl.innerHTML = L.xy.map(function (p, i) {
        return '<div class="rd__ph' + (p[2] === 90 ? " is-x" : "") + '" style="left:' + p[0] + "%;top:" + p[1] + "%;--r:" + p[2] + 'deg">' +
          '<span class="rd__num">' + (i + 1) + '</span><span class="rd__lab">' + L.pos[i] + "</span></div>";
      }).join("");
      if (type !== "celtic") $$(".rd__num", slotsEl).forEach(function (s) { s.remove(); });
    }
    function clearTable(done) {
      var old = $$(".rd__ph .tc", slotsEl);
      gsap.to(deck, { opacity: 1, duration: 0.3 * k });
      if (!old.length) { done(); return; }
      gsap.to(old, { opacity: 0, y: -12, duration: 0.25 * k, stagger: 0.02 * k, onComplete: function () { old.forEach(function (o) { o.remove(); }); done(); } });
    }

    $$("[data-sp]", rd).forEach(function (b) {
      b.addEventListener("click", function () {
        if (busy || b.dataset.sp === type) return;
        $$("[data-sp]", rd).forEach(function (o) { o.classList.toggle("is-on", o === b); o.setAttribute("aria-checked", o === b ? "true" : "false"); });
        type = b.dataset.sp;
        clearTable(function () { layout(); });
        go.textContent = "Shuffle the deck";
      });
    });
    /* ?spread=one|three|love|celtic arrives with that spread chosen (links from the home page steps) */
    var want = qs.get("spread"), pre = want && $('[data-sp="' + want + '"]', rd);
    if (pre) pre.click();
    $$("[data-rd-idea]", rd).forEach(function (b) {
      b.addEventListener("click", function () { qIn.value = b.dataset.rdIdea; qIn.focus(); });
    });

    function shuffle(tl) {
      var odd = deckCards.filter(function (d, i) { return i % 2; }), even = deckCards.filter(function (d, i) { return !(i % 2); });
      for (var r = 0; r < 3; r++) {
        tl.to(even, { x: "-=46", rotation: -7, duration: 0.16, ease: "power2.out" })
          .to(odd, { x: "+=46", rotation: 7, duration: 0.16, ease: "power2.out" }, "<")
          .to(deckCards, { x: function (i) { return i * 1.5; }, rotation: 0, duration: 0.16, ease: "power2.in" });
      }
    }

    function results(drawn) {
      var L = LAY[type];
      resTag.textContent = L.name + (qIn.value.trim() ? " · “" + qIn.value.trim() + "”" : "");
      list.innerHTML = drawn.map(function (d, i) {
        var c = C[d.n];
        return '<article class="rcard"><div class="tc" data-tc="' + d.n + '"' + (d.rev ? " data-rev" : "") + "></div><div>" +
          '<div class="rcard__pos">' + (i + 1) + " · " + L.pos[i] + "</div><h3>" + c.name + "</h3>" +
          '<div class="rcard__kw' + (d.rev ? ' rev">Reversed · ' + c.rev : '">' + c.up) + "</div>" +
          "<p>" + (d.rev ? c.rmsg : c.msg) + "</p>" +
          '<a href="card.html?n=' + d.n + (d.rev ? "&rev=1" : "") + '">Full meaning &rarr;</a></div></article>';
      }).join("");
      TAROT.render(list);
      res.hidden = false;
      reveal($$(".rcard", list));
      refresh();
    }

    function draw() {
      if (busy) return;
      busy = true; go.disabled = true;
      var q = qIn.value.trim();
      qShow.textContent = q ? "“" + q + "”" : "Show me what I need to see right now.";
      clearTable(function () {
        var L = LAY[type], slots = $$(".rd__ph", slotsEl), drawn = TAROT.draw(slots.length);
        var tl = gsap.timeline();
        if (!reduce) shuffle(tl);
        var dr = deck.getBoundingClientRect(), dx0 = dr.left + dr.width / 2, dy0 = dr.top + dr.height / 2;
        slots.forEach(function (s, i) {
          var card = doc.createElement("div");
          card.className = "tc flip";
          card.setAttribute("data-tc-flip", "");
          s.appendChild(card);
          TAROT.render(s);
          var sr = s.getBoundingClientRect(), a = -L.xy[i][2] * Math.PI / 180;
          var dx = dx0 - (sr.left + sr.width / 2), dy = dy0 - (sr.top + sr.height / 2);
          var lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a);
          tl.fromTo(card, { x: lx, y: ly, rotation: -L.xy[i][2], scale: dr.width / s.offsetWidth, opacity: 0 },
            { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.6 * k, ease: "power3.out" }, (reduce ? 0 : ">-0.45"));
        });
        tl.to(deck, { opacity: 0, duration: 0.3 * k });
        slots.forEach(function (s, i) {
          tl.call(function () { TAROT.reveal($(".tc", s), drawn[i].n, drawn[i].rev); }, null, ">" + (i ? 0.22 * k : 0.1 * k));
        });
        tl.call(function () {
          results(drawn);
          busy = false; go.disabled = false; go.textContent = "Shuffle again";
        }, null, ">" + 0.9 * k);
      });
    }

    go.addEventListener("click", draw);
    $("[data-rd-again]").addEventListener("click", function () {
      rd.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      setTimeout(draw, reduce ? 0 : 600);
    });
    layout();
  })();

  /* ------------------------------------------------------------------
     4. Booking: options, two weeks of days, times and a live summary
     ------------------------------------------------------------------ */
  (function () {
    var bk = $("[data-booking]");
    if (!bk) return;
    var form = $(".bk__form", bk), sum = $("[data-bk-sum]", bk), msg = $("[data-bk-msg]", bk);
    var daysEl = $("[data-bk-days]", bk), timesEl = $("[data-bk-times]", bk);
    var name = $("#bk-name"), mail = $("#bk-mail");
    var day = "", time = "";

    ["plan", "reader"].forEach(function (k) {
      var v = qs.get(k), r = v && $('input[name="' + k + '"][value="' + v.replace(/[^a-z]/g, "") + '"]', form);
      if (r) r.checked = true;
    });

    /* next 14 days, Sundays closed */
    var html = "", d = new Date();
    for (var i = 0; i < 14; i++) {
      var wd = d.toLocaleDateString("en-US", { weekday: "short" });
      var label = wd + " " + d.getDate() + " " + d.toLocaleDateString("en-US", { month: "short" });
      html += '<button class="day" type="button" data-d="' + label + '"' + (d.getDay() === 0 ? " disabled" : "") + "><small>" + wd + "</small><b>" + d.getDate() + "</b></button>";
      d.setDate(d.getDate() + 1);
    }
    daysEl.innerHTML = html;

    function S(k, v, empty) {
      var el = $('[data-s="' + k + '"]', sum);
      el.textContent = v;
      el.classList.toggle("is-empty", !!empty);
    }
    function update() {
      var pl = $('input[name="plan"]:checked', form), rd = $('input[name="reader"]:checked', form);
      S("plan", pl.dataset.label);
      S("format", pl.dataset.format);
      S("reader", rd.dataset.label);
      S("day", day || "Choose a day", !day);
      S("time", time || "Choose a time", !time);
      S("price", "$" + pl.dataset.price);
    }
    form.addEventListener("change", update);

    function pick(group, sel, set) {
      group.addEventListener("click", function (e) {
        var b = e.target.closest(sel);
        if (!b || b.disabled) return;
        $$(sel, group).forEach(function (o) { o.classList.toggle("is-on", o === b); });
        group.classList.remove("is-err");
        set(b);
        update();
      });
    }
    pick(daysEl, ".day", function (b) { day = b.dataset.d; });
    pick(timesEl, ".chip", function (b) { time = b.dataset.t; });
    [name, mail].forEach(function (f) { f.addEventListener("input", function () { f.classList.remove("is-err"); }); });

    $("[data-bk-go]", bk).addEventListener("click", function () {
      var miss = [];
      [[daysEl, !day, "a day"], [timesEl, !time, "a time"], [name, !name.value.trim(), "your name"], [mail, !EMAIL.test(mail.value.trim()), "a valid email"]].forEach(function (c) {
        c[0].classList.toggle("is-err", c[1]);
        if (c[1]) miss.push(c[2]);
      });
      if (miss.length) {
        msg.textContent = "Please add " + miss.join(", ").replace(/, ([^,]*)$/, " and $1") + ".";
        msg.classList.add("is-err");
        return;
      }
      var rd = $('input[name="reader"]:checked', form).dataset.label;
      $("[data-bk-done]", sum).textContent = "See you on " + day + " at " + time + " with " + rd + ". The details are on their way to " + mail.value.trim() + ".";
      $(".bk__sum-in", sum).hidden = true;
      var done = $(".bk__done", sum);
      done.hidden = false;
      if (!reduce) gsap.fromTo(done.children, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out" });
    });
    update();
  })();

  /* ------------------------------------------------------------------
     5. Shop: filter, sort and a small bag
     ------------------------------------------------------------------ */
  (function () {
    var st = $("[data-store]");
    if (!st) return;
    var grid = $(".store__grid", st), prods = $$(".prod", grid), sort = $("[data-store-sort]", st), count = $("[data-store-count]", st);
    var bag = $("[data-bag]"), n = 0, total = 0, f = "all";
    prods.forEach(function (p, i) { p.dataset.i = i; });

    function apply() {
      var m = sort.value;
      prods.slice().sort(function (a, b) {
        return m === "low" ? a.dataset.price - b.dataset.price : m === "high" ? b.dataset.price - a.dataset.price : a.dataset.i - b.dataset.i;
      }).forEach(function (p) { grid.appendChild(p); });
      var shown = prods.filter(function (p) { p.hidden = !(f === "all" || p.dataset.cat === f); return !p.hidden; });
      count.textContent = shown.length + (shown.length === 1 ? " product" : " products");
      reveal(shown);
      refresh();
    }
    $$(".chip[data-f]", st).forEach(function (b) {
      b.addEventListener("click", function () { radios(b.parentNode, b); f = b.dataset.f; apply(); });
    });
    sort.addEventListener("change", apply);

    grid.addEventListener("click", function (e) {
      var add = e.target.closest(".prod__add");
      if (!add) return;
      var p = add.closest(".prod");
      n++; total += +p.dataset.price;
      $("[data-bag-n]", bag).textContent = n;
      $("[data-bag-total]", bag).textContent = "$" + total;
      $("[data-bag-last]", bag).textContent = "Added " + $(".prod__name", p).textContent;
      bag.classList.add("is-on");
      bag.classList.remove("bump"); void bag.offsetWidth; bag.classList.add("bump");
      add.textContent = "✓";
      setTimeout(function () { add.textContent = "+"; }, 1200);
    });
  })();

  /* ------------------------------------------------------------------
     6. Journal: category filter
     ------------------------------------------------------------------ */
  (function () {
    var bl = $("[data-blog]");
    if (!bl) return;
    var items = $$(".feat,.blog__grid .post", bl), empty = $(".lib__empty", bl);
    $$(".chip[data-f]", bl).forEach(function (b) {
      b.addEventListener("click", function () {
        radios(b.parentNode, b);
        var shown = items.filter(function (it) { it.hidden = !(b.dataset.f === "all" || it.dataset.cat === b.dataset.f); return !it.hidden; });
        empty.hidden = shown.length > 0;
        reveal(shown);
        refresh();
      });
    });
  })();

  /* ------------------------------------------------------------------
     7. Article: highlight the current heading in the contents
     ------------------------------------------------------------------ */
  (function () {
    var links = $$(".art__toc a");
    if (!links.length) return;
    var heads = links.map(function (a) { return $(a.getAttribute("href")); });
    function tick() {
      var cur = 0;
      heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < window.innerHeight * 0.4) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle("is-on", i === cur); });
    }
    window.addEventListener("scroll", tick, { passive: true });
    tick();
  })();

  /* ------------------------------------------------------------------
     8. Contact form
     ------------------------------------------------------------------ */
  (function () {
    var ct = $("[data-ct]");
    if (!ct) return;
    var topic = $("[data-ct-topic]", ct), note = $("[data-ct-msg]", ct);
    var fields = ["#ct-name", "#ct-mail", "#ct-msg"].map(function (s) { return $(s, ct); });
    topic.addEventListener("click", function (e) { var b = e.target.closest(".chip"); if (b) radios(topic, b); });
    fields.forEach(function (f) { f.addEventListener("input", function () { f.classList.remove("is-err"); }); });
    ct.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = fields.filter(function (f) { return f.id === "ct-mail" ? !EMAIL.test(f.value.trim()) : !f.value.trim(); });
      fields.forEach(function (f) { f.classList.toggle("is-err", bad.indexOf(f) > -1); });
      if (bad.length) { note.textContent = "Please fill in the highlighted fields."; note.classList.add("is-err"); return; }
      $(".ct__fields", ct).hidden = true;
      var done = $(".ct__done", ct);
      done.hidden = false;
      if (!reduce) gsap.fromTo(done.children, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out" });
    });
  })();

  /* ------------------------------------------------------------------
     9. 404: the zero is The Fool; click to draw another card
     ------------------------------------------------------------------ */
  (function () {
    var nf = $("[data-nf]");
    if (!nf) return;
    var card = $(".nf__card .tc", nf);
    setTimeout(function () { TAROT.reveal(card, 0, false); }, reduce ? 0 : 900);
    card.addEventListener("click", function () {
      TAROT.hide(card);
      setTimeout(function () { var d = TAROT.draw(1)[0]; TAROT.reveal(card, d.n, false); }, reduce ? 0 : 700);
    });
  })();

  /* ------------------------------------------------------------------
     10. Reader profile: fill from ?r=mira|theo|ana|jonah
     ------------------------------------------------------------------ */
  var READERS = {
    mira: { name: "Mira Solenne", role: "Tarot & lunar cycles", rate: "4.9", count: "1.2k", since: 2012, price: "$2.40", status: ["on", "Online now"], sig: 18,
      lang: "English, French", style: "Gentle, practical", tags: ["Moon cycles", "Love & relationships", "New beginnings"], revs: 214,
      bio: "Mira grew up reading cards at her grandmother's kitchen table in Lyon. Today she pairs tarot with the moon's rhythm, helping people notice what wants to begin and what is ready to end." },
    theo: { name: "Theo Vance", role: "Career & life direction", rate: "4.8", count: "860", since: 2016, price: "$1.90", status: ["on", "Online now"], sig: 9,
      lang: "English, German", style: "Clear, direct", tags: ["Career moves", "Big decisions", "Money mindset"], revs: 158,
      bio: "A former product designer, Theo uses tarot as a thinking tool for crossroads moments: new jobs, new cities, new chapters. Expect clear questions and a practical plan." },
    ana: { name: "Ana Lucero", role: "Love & relationships", rate: "5.0", count: "2.1k", since: 2010, price: "$2.90", status: ["busy", "In a session"], sig: 6,
      lang: "English, Spanish", style: "Warm, intuitive", tags: ["Love & soulmates", "Family ties", "Healing after a breakup"], revs: 389,
      bio: "Ana has spent fifteen years reading for matters of the heart. Her sessions feel like a long talk with a wise friend: honest, tender and never fearful." },
    jonah: { name: "Jonah Okafor", role: "Healing & shadow work", rate: "4.9", count: "640", since: 2018, price: "$2.10", status: ["", "Back at 6 pm"], sig: 17,
      lang: "English", style: "Calm, reflective", tags: ["Shadow work", "Grief & letting go", "Self-worth"], revs: 121,
      bio: "Jonah is a trained counsellor who came to tarot through journaling. He reads slowly and leaves room for silence, especially for grief, change and learning to trust yourself." }
  };
  var QUOTES = [
    ["%s read The Star for me after a hard year. I still keep the recording on my phone.", "Hannah R.", "Three-card spread"],
    ["Clear, kind and surprisingly practical. I left with a plan, not a prophecy.", "Daniel K.", "Single card"],
    ["The most grounding hour I have spent in months. Worth every minute.", "Sofia L.", "Celtic Cross live"]
  ];
  (function () {
    var box = $("[data-reader]");
    if (!box) return;
    var id = READERS[qs.get("r")] ? qs.get("r") : "mira", r = READERS[id], parts = r.name.split(" ");
    var set = function (k, v) { $$("[data-r-" + k + "]").forEach(function (el) { el.textContent = v; }); };
    document.title = r.name + " — Tarot Reader | Arcana";
    $("[data-r-img]").src = "assets/images/readers/" + id + ".webp";
    $("[data-r-img]").alt = r.name;
    set("name", r.name); set("role", r.role); set("rate", r.rate); set("rate2", r.rate); set("count", r.count);
    set("since", "Reading since " + r.since); set("price", r.price); set("lang", r.lang); set("style", r.style);
    set("signame", C[r.sig].name); set("revcount", "from " + r.revs + " reviews"); set("bio", r.bio);
    $("[data-r-title]").innerHTML = parts[0] + ' <span class="it">' + parts.slice(1).join(" ") + "</span>";
    var st = $("[data-r-status]"); st.className = "reader__status " + r.status[0]; st.textContent = r.status[1];
    $("[data-r-sig]").setAttribute("data-tc", r.sig);
    $("[data-r-book]").href = $("[data-r-chat]").href = "booking.html?reader=" + id;
    $("[data-r-tags]").innerHTML = r.tags.map(function (t) { return '<span class="chip">' + t + "</span>"; }).join("");

    /* seven days from today; a few slots are already taken */
    var week = $("[data-r-week]"), html = "", seed = id.length;
    var TIMES = ["10:00", "11:30", "14:00", "16:30", "19:00"];
    for (var d = 0; d < 7; d++) {
      var day = new Date(); day.setDate(day.getDate() + d);
      html += '<div class="rp-day"><b>' + day.toLocaleDateString("en-US", { weekday: "short" }) + "</b><span>" + day.getDate() + "</span>";
      TIMES.forEach(function (t, i) {
        var taken = (i * 7 + d * 3 + seed) % 5 === 0 || day.getDay() === 0;
        html += taken ? "<i>" + t + "</i>" : '<a href="booking.html?reader=' + id + '">' + t + "</a>";
      });
      html += "</div>";
    }
    week.innerHTML = html;

    $("[data-r-reviews]").innerHTML = QUOTES.map(function (q) {
      return '<figure class="rp-q"><blockquote>&ldquo;' + q[0].replace("%s", parts[0]) + '&rdquo;</blockquote><figcaption><b>' + q[1] + "</b><span>&#9733;&#9733;&#9733;&#9733;&#9733;</span>" + q[2] + "</figcaption></figure>";
    }).join("");
    $("[data-r-more]").innerHTML = Object.keys(READERS).filter(function (k) { return k !== id; }).map(function (k) {
      var o = READERS[k];
      return '<a class="rp-mini" href="reader.html?r=' + k + '"><img src="assets/images/readers/' + k + '.webp" alt="' + o.name + '"><div><b>' + o.name + "</b><small>" + o.role + "</small><em>&#9733; " + o.rate + " &middot; " + o.price + "/min</em></div></a>";
    }).join("");
  })();

  /* ------------------------------------------------------------------
     11. Product single: fill from ?p=, options, quantity and add to bag
     ------------------------------------------------------------------ */
  var PRODUCTS = {
    deck: { name: "Arcana Deck", cat: "Decks", price: 48, img: "deck", cut: 1, badge: "Bestseller", rate: "4.9", revs: 312,
      desc: "78 cards with gilded edges, matte linen finish and a 120-page guidebook written in plain, kind language.",
      opt: ["Edition", [["Standard", 0], ["Gilded box", 12]]], details: "78 cards, 70 x 120 mm. 350 gsm card stock with gold-foiled edges. Guidebook, 120 pages. Rigid magnetic box.", care: "Keep away from damp. Wipe the edges with a dry cloth; never use water on the gilding." },
    incense: { name: "Moon Incense Set", cat: "Rituals", price: 14, img: "incense", cut: 1, badge: "New", rate: "4.8", revs: 96,
      desc: "Twenty hand-rolled sticks and a brass holder engraved with the phases of the moon.",
      opt: ["Scent", [["Lavender", 0], ["Sandalwood", 0], ["Amber", 2]]], details: "20 sticks, about 45 minutes each. Natural resins, no synthetic fragrance. Brass holder, 26 cm.", care: "Burn on a heat-safe surface in a ventilated room. Never leave burning unattended." },
    crystal: { name: "Crystal Ritual Set", cat: "Crystals", price: 22, img: "crystal", cut: 1, badge: "", rate: "4.9", revs: 141,
      desc: "Amethyst, rose quartz, citrine and labradorite in a brass bowl, chosen by hand for your reading table.",
      opt: ["Set", [["Four stones", 0], ["Seven stones", 14]]], details: "Four tumbled stones, 2 to 4 cm each, with a 12 cm brass bowl and a card on each stone's meaning.", care: "Cleanse under moonlight. Keep amethyst out of strong sunlight to protect its colour." },
    cloth: { name: "Night Sky Cloth", cat: "Rituals", price: 29, img: "cloth", cut: 1, badge: "", rate: "4.9", revs: 87,
      desc: "A soft velvet reading cloth embroidered with a gold sun, crescent moons and fringed edges.",
      opt: ["Size", [["60 x 60 cm", 0], ["90 x 90 cm", 10]]], details: "Cotton velvet with metallic embroidery and a short gold fringe. Folds into its own pouch.", care: "Hand wash cold, dry flat. Iron on the reverse side only." },
    heart: { name: "Rose Quartz Heart", cat: "Crystals", price: 18, img: "heart", cut: 1, badge: "", rate: "4.8", revs: 64,
      desc: "A polished rose quartz heart for love readings and gentle self-care rituals.",
      opt: ["Size", [["4 cm", 0], ["6 cm", 8]]], details: "Natural rose quartz, hand polished. Each stone is unique in tone and pattern.", care: "Cleanse under moonlight or with sound. Avoid harsh cleaners." },
    candle: { name: "Full Moon Candle", cat: "Rituals", price: 16, img: "candle", cut: 1, badge: "Hand-poured", rate: "4.9", revs: 203,
      desc: "Beeswax candle in an engraved glass with the moon's phases, poured by hand in small batches.",
      opt: ["Scent", [["Unscented", 0], ["Lavender", 0], ["Rose", 0]]], details: "Pure beeswax, cotton wick, about 30 hours of burn time. Glass is reusable.", care: "Trim the wick to 5 mm before each use and burn for at least an hour at a time." },
    journal: { name: "Tarot Journal", cat: "Rituals", price: 24, img: "journal", cut: 1, badge: "", rate: "4.9", revs: 118,
      desc: "120 guided pages for daily pulls, spreads and reflections, bound in plum linen with gold foil.",
      opt: ["Cover", [["Plum", 0], ["Ink", 0]]], details: "A5, 120 pages of 120 gsm paper. Spread templates, moon calendar and a ribbon marker.", care: "Store flat. The linen cover can be spot-cleaned with a damp cloth." },
    pocket: { name: "Pocket Deck", cat: "Decks", price: 26, img: "pocket", cut: 1, badge: "", rate: "4.7", revs: 75,
      desc: "The full Arcana Deck at travel size, packed in a slim tin for readings on the go.",
      opt: ["Finish", [["Matte", 0], ["Gilded", 6]]], details: "78 cards, 50 x 86 mm, in a 1 cm tin. Mini guide included.", care: "Keep the tin closed when travelling to protect the edges." },
    pouch: { name: "Velvet Card Pouch", cat: "Rituals", price: 19, img: "pouch", cut: 1, badge: "", rate: "4.9", revs: 58,
      desc: "A drawstring pouch in deep purple velvet, embroidered with a gold sun and the phases of the moon, sized for a full tarot deck.",
      opt: ["Colour", [["Plum", 0], ["Midnight", 0]]], details: "Cotton velvet with satin lining, 12 x 16 cm. Gold drawstring with tassels. Fits decks up to 75 x 125 mm.", care: "Spot clean only. Keep the embroidery away from rough surfaces." },
    oracle: { name: "Moon Phase Oracle", cat: "Decks", price: 36, img: "oracle", cut: 1, badge: "New", rate: "4.8", revs: 44,
      desc: "44 oracle cards that follow the moon's rhythm, with a gold-foil box and an illustrated guidebook for each phase.",
      opt: ["Edition", [["Standard", 0], ["With cloth", 14]]], details: "44 cards, 70 x 120 mm, gold-foiled midnight backs. 96-page guidebook. Rigid lift-off box.", care: "Shuffle gently and store in the box to keep the corners crisp." }
  };
  (function () {
    var box = $("[data-product]");
    if (!box) return;
    var id = PRODUCTS[qs.get("p")] ? qs.get("p") : "deck", p = PRODUCTS[id], extra = 0, qty = 1;
    var set = function (k, v) { $$("[data-p-" + k + "]").forEach(function (el) { el.textContent = v; }); };
    var src = "assets/images/shop/" + p.img + ".webp";
    document.title = p.name + " — Shop | Arcana";
    set("name", p.name); set("title", p.name); set("cat", p.cat); set("desc", p.desc); set("details", p.details); set("care", p.care);
    set("rate", p.rate); set("revs", "(" + p.revs + " reviews)"); set("optname", p.opt[0]);
    var badge = $("[data-p-badge]"); if (p.badge) badge.textContent = p.badge; else badge.remove();
    $("[data-p-img]").src = src; $("[data-p-img]").alt = p.name;
    /* transparent cut-out products sit on a tinted panel instead of filling it */
    if (p.cut) { $(".pd__main", box).classList.add("is-cut"); $("[data-p-thumbs]", box).classList.add("is-cut"); }
    var thumbs = $$("[data-p-thumbs] button");
    thumbs.forEach(function (b, i) {
      var img = $("img", b); img.src = src;
      b.addEventListener("click", function () {
        thumbs.forEach(function (t) { t.classList.toggle("is-on", t === b); });
        var main = $("[data-p-img]");
        main.style.objectPosition = img.style.objectPosition || "50% 50%";
        main.style.transform = i ? "scale(1.6)" : "";
      });
    });
    function total() {
      var each = p.price + extra;
      set("price", "$" + each); set("total", "$" + each * qty); set("qty", qty);
    }
    var opts = $("[data-p-opts]");
    opts.innerHTML = p.opt[1].map(function (o, i) {
      return '<button class="chip' + (i ? "" : " is-on") + '" type="button" data-extra="' + o[1] + '">' + o[0] + (o[1] ? " <small>+$" + o[1] + "</small>" : "") + "</button>";
    }).join("");
    set("optval", p.opt[1][0][0]);
    $$(".chip", opts).forEach(function (b, i) {
      b.addEventListener("click", function () { radios(opts, b); extra = +b.dataset.extra; set("optval", p.opt[1][i][0]); total(); });
    });
    $("[data-p-minus]").addEventListener("click", function () { qty = Math.max(1, qty - 1); total(); });
    $("[data-p-plus]").addEventListener("click", function () { qty = Math.min(9, qty + 1); total(); });
    var add = $("[data-p-add]"), label = add.innerHTML;
    add.addEventListener("click", function () {
      add.innerHTML = "Added to bag &#10003;";
      add.classList.add("is-done");
      setTimeout(function () { add.innerHTML = label; add.classList.remove("is-done"); total(); }, 1800);
    });
    total();

    $("[data-p-more]").innerHTML = Object.keys(PRODUCTS).filter(function (k) { return k !== id; }).slice(0, 4).map(function (k) {
      var o = PRODUCTS[k];
      return '<article class="prod"><div class="prod__art"><a class="prod__link" href="product.html?p=' + k + '" aria-hidden="true" tabindex="-1"></a><img class="prod__img' + (o.cut ? " is-cut" : "") + '" src="assets/images/shop/' + o.img + '.webp" alt="' + o.name + '" loading="lazy"></div>' +
        '<div class="prod__body"><div><h3 class="prod__name"><a href="product.html?p=' + k + '">' + o.name + '</a></h3><p class="prod__cat">' + o.cat + "</p></div>" +
        '<div class="prod__buy"><span class="prod__price">$' + o.price + "</span></div></div></article>";
    }).join("");
  })();

})();
