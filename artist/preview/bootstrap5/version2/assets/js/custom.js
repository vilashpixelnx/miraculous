/*--------------------- Copyright (c) 2026 -----------------------
[Master Javascript]
Project: Artist
Version: 2.0.0
Assigned to: Theme Forest
Dependencies: GSAP 3, ScrollTrigger, Lenis, Bootstrap 5 (bundle)
-------------------------------------------------------------------*/
(function() {
    "use strict";

    var $ = function(s, c) { return (c || document).querySelector(s); };
    var $$ = function(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    var Artist = {
        initialised: false,
        version: 2.0,
        lenis: null,
        slideTimer: null,
        autoplay: false, // set true to enable slide autoplay

        init: function() {
            if (this.initialised) { return; }
            this.initialised = true;

            gsap.registerPlugin(ScrollTrigger);
            gsap.config({ nullTargetWarn: false });

            /*-----------------------------------------------------
                Function Calling
            -----------------------------------------------------*/
            // preloader always runs, even if a page-specific init throws, so it can never hang at 0%
            try {
                this.smoothScroll();
                this.headerState();
                this.customCursor();
                this.magnetic();
                this.hasBanner = !!$('.hs3_banner');
                if (this.hasBanner) {
                    this.bannerPrepare();
                    this.cloudDrift();
                    this.bgLumen();
                    this.bannerParallax();
                    this.bannerSlider();
                } else {
                    this.innerPrepare();
                }
                this.showreelModal();
                this.scrollAnimations();
                this.innerPages();
            } catch (err) {
                if (window.console) { console.error(err); }
            }
            this.preLoader();
        },

        /*-----------------------------------------------------
            Inner pages: hero intro
        -----------------------------------------------------*/
        innerPrepare: function() {
            gsap.set('.hs3_ph .inner', { yPercent: 115 });
            gsap.set('.hs3_ph .js-in', { autoAlpha: 0, y: 30 });
            gsap.set('.hs3_ph_bg', { autoAlpha: 0 });
            gsap.set(['.hs3_header', '.hs3_social'], { autoAlpha: 0 });
        },

        innerIntro: function() {
            var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
            tl.to('.hs3_ph_bg', { autoAlpha: 1, duration: 2 }, 0)
                .to('.hs3_header', { autoAlpha: 1, duration: 1 }, .2)
                .fromTo('.hs3_header .hs3_nav li, .hs3_header_right > *', { y: -24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: .06 }, .3)
                .to('.hs3_ph .hs3_crumb', { autoAlpha: 1, y: 0, duration: 1 }, .4)
                .to('.hs3_ph .inner', { yPercent: 0, duration: 1.4, stagger: .13 }, .45)
                .to('.hs3_ph .js-in:not(.hs3_crumb)', { autoAlpha: 1, y: 0, duration: 1.1, stagger: .15 }, 1)
                .to('.hs3_social', { autoAlpha: 1, duration: 1 }, 1.2);
            return tl;
        },

        /*-----------------------------------------------------
            Inner pages: filter, skills, timeline, forms, search
        -----------------------------------------------------*/
        innerPages: function() {
            // generic reveal
            $$('.js-rv').forEach(function(el) {
                gsap.from(el, { autoAlpha: 0, y: 50, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
            });
            $$('.js-rv-group').forEach(function(g) {
                gsap.from(g.children, { autoAlpha: 0, y: 60, duration: 1.1, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: g, start: 'top 88%' } });
            });

            // portfolio: category filter + pagination (9 per page)
            var chips = $$('.hs3_pf_filter button'), cards = $$('.hs3_pf_card'), pagi = $('.js-pagi'), PER = 9, curF = 'all', curP = 1;
            var renderPf = function(animate) {
                var list = cards.filter(function(c) { return curF === 'all' || c.getAttribute('data-cat') === curF; });
                var pages = Math.max(1, Math.ceil(list.length / PER));
                curP = Math.min(curP, pages);
                var show = list.slice((curP - 1) * PER, curP * PER);
                cards.forEach(function(c) { c.style.display = show.indexOf(c) > -1 ? '' : 'none'; });
                if (pagi) {
                    var html = '';
                    if (pages > 1) {
                        for (var i = 1; i <= pages; i++) { html += '<a href="#" data-p="' + i + '" class="' + (i === curP ? 'is-on' : '') + '" data-cursor>' + i + '</a>'; }
                        if (curP < pages) { html += '<a href="#" data-p="' + (curP + 1) + '" data-cursor>Next</a>'; }
                    }
                    pagi.innerHTML = html;
                }
                if (animate) { gsap.fromTo(show, { autoAlpha: 0, y: 40, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: .8, ease: 'expo.out', stagger: .07, overwrite: true }); }
                ScrollTrigger.refresh();
            };
            chips.forEach(function(b) {
                b.addEventListener('click', function() {
                    chips.forEach(function(c) { c.classList.toggle('is-on', c === b); });
                    // on phones the chips scroll sideways: keep the chosen one in view
                    var bar = b.parentNode;
                    if (bar.scrollWidth > bar.clientWidth) { bar.scrollTo({ left: b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); }
                    curF = b.getAttribute('data-f'); curP = 1; renderPf(true);
                });
            });
            if (pagi) {
                pagi.addEventListener('click', function(e) {
                    var a = e.target.closest('a'); if (!a) { return; }
                    e.preventDefault(); curP = +a.getAttribute('data-p'); renderPf(true);
                    var top = $('.hs3_pf_filter'); if (top) { if (self.lenis) { self.lenis.scrollTo(top, { offset: -120 }); } else { top.scrollIntoView({ behavior: 'smooth' }); } }
                });
            }
            if (cards.length) { renderPf(false); }

            // belief cards: cursor spotlight
            $$('.hs3_gl').forEach(function(card) {
                if (!$('.rule_art', card)) { return; }
                card.addEventListener('pointermove', function(e) {
                    var r = card.getBoundingClientRect();
                    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
                    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
                });
            });

            // skill bars
            $$('.js-skill').forEach(function(el) {
                var v = +el.getAttribute('data-v'), bar = $('i', el), num = $('.v', el), o = { n: 0 };
                gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 90%', once: true } })
                    .to(bar, { scaleX: v / 100, duration: 1.8, ease: 'expo.out' }, 0)
                    .to(o, { n: v, duration: 1.8, ease: 'power2.out', onUpdate: function() { num.textContent = Math.round(o.n) + '%'; } }, 0);
            });

            // timeline
            var tl = $$('.js-tl');
            if (tl.length) {
                tl.forEach(function(el, i) {
                    gsap.from(el, window.innerWidth > 991 ? { autoAlpha: 0, x: (i % 2 ? 60 : -60), duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } } : { autoAlpha: 0, y: 40, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
                });
                var line = $('.hs3_tl_fill');
                if (line) { gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.hs3_tl', start: 'top 70%', end: 'bottom 60%', scrub: true } }); }
            }

            // contact form (posts to ajaxmail.php)
            var form = $('.js-form');
            if (form) {
                var qs = new URLSearchParams(location.search), sbj = qs.get('subject'), sf = $('input[name=subject]', form);
                if (sbj && sf) { sf.value = sbj; }
                var note = $('.js-form-note', form), btn = $('button[type=submit]', form);
                var say = function(msg, ok) { note.textContent = msg; note.className = 'js-form-note ' + (ok ? 'is-ok' : 'is-err'); };
                form.addEventListener('submit', function(e) {
                    e.preventDefault();
                    var bad = false;
                    $$('[required]', form).forEach(function(f) {
                        var ok = f.value.trim() && (f.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value));
                        f.closest('.hs3_field').classList.toggle('has-err', !ok);
                        if (!ok) { bad = true; }
                    });
                    if (bad) { say('Please fill the highlighted fields.', false); return; }
                    btn.disabled = true; say('Sending...', true);
                    fetch(form.getAttribute('action'), { method: 'POST', body: new FormData(form) })
                        .then(function(r) { return r.text(); })
                        .then(function(t) {
                            if (t.trim() === '1') { say('Thank you! Your message has been sent. I will reply within 24 hours.', true); form.reset(); }
                            else { say('Sorry, the message could not be sent. Please email me directly.', false); }
                        })
                        .catch(function() { say('Sorry, the message could not be sent. Please email me directly.', false); })
                        .then(function() { btn.disabled = false; });
                });
                $$('input, textarea, select', form).forEach(function(f) { f.addEventListener('input', function() { f.closest('.hs3_field').classList.remove('has-err'); }); });
            }

            // search page: live filter
            var si = $('.js-search-input');
            if (si) {
                var rows = $$('.js-search-item'), cnt = $('.js-search-count'), empty = $('.js-search-empty');
                var run = function() {
                    var q = si.value.trim().toLowerCase(), n = 0;
                    rows.forEach(function(r) {
                        var ok = !q || r.textContent.toLowerCase().indexOf(q) > -1;
                        r.style.display = ok ? '' : 'none';
                        if (ok) { n++; }
                    });
                    cnt.textContent = n;
                    empty.style.display = n ? 'none' : '';
                };
                si.addEventListener('input', run);
                var q0 = new URLSearchParams(location.search).get('q');
                if (q0) { si.value = q0; run(); }
                $('.js-search-form').addEventListener('submit', function(e) { e.preventDefault(); run(); });
            }
        },

        /*-----------------------------------------------------
            Lenis Smooth Scroll
        -----------------------------------------------------*/
        smoothScroll: function() {
            if (reduced || typeof Lenis === 'undefined') { return; }
            var lenis = this.lenis = new Lenis({ duration: 1.2, smoothWheel: true });
            lenis.on('scroll', ScrollTrigger.update);
            gsap.ticker.add(function(t) { lenis.raf(t * 1000); });
            gsap.ticker.lagSmoothing(0);
            lenis.stop();

            $$('a[href^="#"]').forEach(function(a) {
                a.addEventListener('click', function(e) {
                    var id = a.getAttribute('href');
                    if (id.length < 2 || a.hasAttribute('data-bs-toggle')) { return; }
                    var t = $(id);
                    if (!t) { return; }
                    e.preventDefault();
                    // let offcanvas close first so body scroll is unlocked
                    setTimeout(function() { lenis.scrollTo(t, { offset: -40, duration: 1.4 }); }, a.hasAttribute('data-bs-dismiss') ? 350 : 0);
                });
            });
        },

        /*-----------------------------------------------------
            Sticky + hide-on-scroll header
        -----------------------------------------------------*/
        headerState: function() {
            var header = $('.hs3_header');
            var last = 0;
            window.addEventListener('scroll', function() {
                var y = window.pageYOffset;
                header.classList.toggle('is-stuck', y > 60);
                header.classList.toggle('is-hidden', y > last && y > 500);
                last = y;
            }, { passive: true });
        },

        /*-----------------------------------------------------
            Custom Cursor (dot + ring, labels, hover states)
        -----------------------------------------------------*/
        customCursor: function() {
            if (!finePointer) { return; }
            var dot = $('.hs3_cursor_dot'),
                ring = $('.hs3_cursor_ring'),
                label = $('.hs3_cursor_label');
            document.documentElement.classList.add('has-cursor');

            // cursor style: 'classic' (dot + ring), 'brush' (paintbrush + paint blob), 'blob' (liquid paint blob)
            // 'trail' (dot + ring, plus a paint-stroke trail inside the banner), 'palette' (orbiting colour dots)
            // or 'frame' (canvas-frame corners that frame images / a brush underline for text)
            var style = 'frame';
            document.documentElement.classList.add('cur-' + style);
            var brush = null;
            if (style === 'brush') {
                dot.innerHTML = '<svg width="48" height="56" viewBox="0 0 48 56" aria-hidden="true"><g transform="translate(8 52) rotate(40)">' +
                    '<path d="M-3.600 -22L-2.200 -50H2.200L3.600 -22Z" fill="#c98a5b"/><path d="M-1.200 -24L-.6 -48H.2L.6 -24Z" fill="#e8b88a" opacity=".7"/>' +
                    '<rect x="-4.500" y="-31" width="9" height="9.500" rx="1.600" fill="#cfd0d6"/><rect x="-4.500" y="-28.500" width="9" height="1.400" fill="#8e8f98"/>' +
                    '<path d="M0 0C-3.600 -4.200 -4.800 -10 -4.200 -16.500L-4.500 -22H4.500L4.200 -16.500C4.800 -10 3.600 -4.200 0 0Z" fill="#ff7b61"/>' +
                    '<path d="M0 0C-1.400 -3.600 -1.800 -8 -1.400 -13" stroke="#ffc2b2" stroke-width="1.100" fill="none" stroke-linecap="round"/></g></svg>';
                brush = dot.firstChild;
                gsap.set(brush, { transformOrigin: '8px 52px' });
            }
            var pal = null;
            if (style === 'palette') {
                ring.insertAdjacentHTML('afterbegin', '<span class="pal"><i></i><i></i><i></i></span>');
                pal = $('.pal', ring);
            }
            if (style === 'frame') {
                var fr = document.createElement('div');
                fr.className = 'hs3_cframe';
                fr.innerHTML = '<i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i><b class="ul"></b><span class="lbl"></span>';
                document.body.appendChild(fr);
                var fx = gsap.quickTo(fr, 'x', { duration: .45, ease: 'power3' }), fy = gsap.quickTo(fr, 'y', { duration: .45, ease: 'power3' }),
                    fw = gsap.quickTo(fr, 'width', { duration: .45, ease: 'power3' }), fh = gsap.quickTo(fr, 'height', { duration: .45, ease: 'power3' });
                var flbl = $('.lbl', fr), ftarget = null;
                var place = function() {
                    if (!ftarget) { return; }
                    var r = ftarget.getBoundingClientRect(), line = fr.classList.contains('is-line'), pad = line ? 0 : 10;
                    fx(r.left - pad); fy(line ? r.bottom + 4 : r.top - pad); fw(r.width + pad * 2); fh(line ? 6 : r.height + pad * 2);
                };
                document.addEventListener('pointerover', function(e) {
                    var t = e.target.closest ? e.target.closest('[data-cursor]') : null;
                    if (!t || t === ftarget) { return; }
                    ftarget = t;
                    var isImg = !!(t.querySelector('img') || t.tagName === 'IMG');
                    fr.classList.toggle('is-line', !isImg);
                    var txt = t.getAttribute('data-cursor-label');
                    flbl.textContent = txt || '';
                    fr.classList.toggle('has-lbl', !!txt && isImg);
                    var r = t.getBoundingClientRect();
                    if (!fr.classList.contains('is-on')) {
                        var line = !isImg, pad = line ? 0 : 10;
                        gsap.set(fr, { x: r.left - pad, y: line ? r.bottom + 4 : r.top - pad, width: r.width + pad * 2, height: line ? 6 : r.height + pad * 2 });
                    }
                    fr.classList.add('is-on'); place();
                });
                document.addEventListener('pointerout', function(e) {
                    var t = e.target.closest ? e.target.closest('[data-cursor]') : null;
                    if (!t || (e.relatedTarget && t.contains(e.relatedTarget))) { return; }
                    ftarget = null; fr.classList.remove('is-on');
                });
                window.addEventListener('pointermove', place, { passive: true });
                window.addEventListener('scroll', place, { passive: true });
            }
            var brushRot = brush ? gsap.quickTo(brush, 'rotation', { duration: .45, ease: 'power3' }) : null, brushIdle = null;

            var dx = gsap.quickTo(dot, 'x', { duration: .08, ease: 'none' }),
                dy = gsap.quickTo(dot, 'y', { duration: .08, ease: 'none' }),
                rx = gsap.quickTo(ring, 'x', { duration: .55, ease: 'power3' }),
                ry = gsap.quickTo(ring, 'y', { duration: .55, ease: 'power3' });

            var shown = false;
            window.addEventListener('pointermove', function(e) {
                if (!shown) {
                    shown = true;
                    gsap.set([dot, ring], { x: e.clientX, y: e.clientY });
                    gsap.to([dot, ring], { opacity: 1, duration: .4 });
                }
                dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
                if (brushRot) {
                    brushRot(Math.max(-22, Math.min(22, e.movementX * 1.1)));
                    clearTimeout(brushIdle);
                    brushIdle = setTimeout(function() { brushRot(0); }, 90);
                }
                if (style === 'blob') {
                    // liquid stretch: the blob elongates along the direction of travel
                    var sp = Math.sqrt(e.movementX * e.movementX + e.movementY * e.movementY);
                    if (sp > 1) { ring.style.setProperty('--rot', Math.atan2(e.movementY, e.movementX) + 'rad'); }
                    ring.style.setProperty('--st', 1 + Math.min(sp * .035, .85));
                    clearTimeout(brushIdle);
                    brushIdle = setTimeout(function() { ring.style.setProperty('--st', 1); }, 110);
                }
            });

            // paint-stroke trail (banner only). Canvas draws only while there are live points.
            var banner0 = $('.hs3_banner');
            if (style === 'trail' && banner0 && !reduced) {
                var cv = document.createElement('canvas');
                cv.className = 'hs3_trail';
                document.body.appendChild(cv);
                var cx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 1.5), pts = [], running = false, LIFE = 900;
                var fit = function() { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
                fit(); window.addEventListener('resize', fit);
                var lerpC = function(a, b, t) { return Math.round(a + (b - a) * t); };
                var col = function(t) {   // young = coral, old = violet
                    return 'rgb(' + lerpC(255, 166, t) + ',' + lerpC(123, 120, t) + ',' + lerpC(97, 232, t) + ')';
                };
                var frame = function() {
                    var now = performance.now();
                    while (pts.length && now - pts[0].t > LIFE) { pts.shift(); }
                    cx.clearRect(0, 0, innerWidth, innerHeight);
                    cx.lineCap = 'round'; cx.lineJoin = 'round';
                    for (var i = 1; i < pts.length; i++) {
                        var a = pts[i - 1], b = pts[i], age = (now - b.t) / LIFE, k = i / pts.length;
                        cx.globalAlpha = Math.max(0, (1 - age)) * .85;
                        cx.strokeStyle = col(age);
                        cx.lineWidth = Math.max(1, (b.w) * (1 - age * .8) * (.35 + k * .65));
                        cx.beginPath(); cx.moveTo(a.x, a.y);
                        cx.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2);
                        cx.lineTo(b.x, b.y); cx.stroke();
                    }
                    if (pts.length) { requestAnimationFrame(frame); } else { running = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
                };
                var lastP = null;
                window.addEventListener('pointermove', function(e) {
                    var r = banner0.getBoundingClientRect();
                    if (e.clientY < r.top || e.clientY > r.bottom) { lastP = null; return; }
                    var sp = lastP ? Math.hypot(e.clientX - lastP.x, e.clientY - lastP.y) : 0;
                    if (lastP && sp < 3) { return; }
                    pts.push({ x: e.clientX, y: e.clientY, t: performance.now(), w: Math.max(5, 20 - sp * .25) });
                    if (pts.length > 48) { pts.shift(); }
                    lastP = { x: e.clientX, y: e.clientY };
                    if (!running) { running = true; requestAnimationFrame(frame); }
                });
            }
            document.addEventListener('mouseleave', function() { gsap.to([dot, ring], { opacity: 0, duration: .3 }); shown = false; });
            var splatCols = ['#ff7b61', '#ff9a82', '#f2b84b', '#a678e8', '#ff5a3c'];
            var splat = function(x, y) {
                for (var i = 0; i < 7; i++) {
                    var s = document.createElement('i'), sz = gsap.utils.random(5, 12), a = gsap.utils.random(0, 6.283), r = gsap.utils.random(26, 70);
                    s.className = 'hs3_splat';
                    s.style.cssText = 'width:' + sz + 'px;height:' + sz + 'px;background:' + splatCols[i % splatCols.length] + ';left:' + x + 'px;top:' + y + 'px';
                    document.body.appendChild(s);
                    gsap.fromTo(s, { x: 0, y: 0, scale: 1, opacity: .95 }, { x: Math.cos(a) * r, y: Math.sin(a) * r, scale: 0, opacity: 0, duration: gsap.utils.random(.5, .8), ease: 'power2.out', onComplete: (function(el) { return function() { el.remove(); }; })(s) });
                }
            };
            window.addEventListener('mousedown', function(e) {
                gsap.to(ring, { scale: .8, duration: .2 });
                if (brush) { gsap.to(brush, { scale: .86, duration: .15 }); }
                if (pal) { gsap.fromTo(pal, { scale: 1 }, { scale: 1.7, duration: .18, ease: 'power2.out', yoyo: true, repeat: 1 }); }
                if (style !== 'classic') { splat(e.clientX, e.clientY); }
            });
            window.addEventListener('mouseup', function() {
                gsap.to(ring, { scale: 1, duration: .3, ease: 'back.out(3)' });
                if (brush) { gsap.to(brush, { scale: 1, duration: .35, ease: 'back.out(3)' }); }
            });

            document.addEventListener('pointerover', function(e) {
                var t = e.target.closest ? e.target.closest('[data-cursor]') : null;
                if (!t) { return; }
                var txt = t.getAttribute('data-cursor-label');
                ring.classList.add(txt ? 'has-label' : 'is-hover');
                if (txt) { label.textContent = txt; }
                document.documentElement.classList.toggle('cur-label', !!txt);
            });
            document.addEventListener('pointerout', function(e) {
                var t = e.target.closest ? e.target.closest('[data-cursor]') : null;
                if (!t) { return; }
                ring.classList.remove('has-label', 'is-hover');
                document.documentElement.classList.remove('cur-label');
            });
        },

        /*-----------------------------------------------------
            Magnetic buttons
        -----------------------------------------------------*/
        magnetic: function() {
            if (!finePointer || reduced) { return; }
            $$('[data-magnetic]').forEach(function(el) {
                var xTo = gsap.quickTo(el, 'x', { duration: .8, ease: 'elastic.out(1,.45)' }),
                    yTo = gsap.quickTo(el, 'y', { duration: .8, ease: 'elastic.out(1,.45)' });
                el.addEventListener('pointermove', function(e) {
                    var r = el.getBoundingClientRect();
                    xTo((e.clientX - (r.left + r.width / 2)) * .35);
                    yTo((e.clientY - (r.top + r.height / 2)) * .45);
                });
                el.addEventListener('pointerleave', function() { xTo(0); yTo(0); });
            });
        },

        /*-----------------------------------------------------
            Split text into words (keeps <em> styling)
        -----------------------------------------------------*/
        splitWords: function(el) {
            if (el.dataset.split) { return $$('.sp-line > span', el); }
            el.dataset.split = '1';
            (function walk(node) {
                Array.prototype.slice.call(node.childNodes).forEach(function(n) {
                    if (n.nodeType === 3) {
                        var frag = document.createDocumentFragment();
                        n.textContent.split(/(\s+)/).forEach(function(w) {
                            if (!w) { return; }
                            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
                            var o = document.createElement('span'), i = document.createElement('span');
                            o.className = 'sp-line'; i.textContent = w; o.appendChild(i); frag.appendChild(o);
                        });
                        node.replaceChild(frag, n);
                    } else if (n.nodeType === 1) { walk(n); }
                });
            })(el);
            return $$('.sp-line > span', el);
        },

        /*-----------------------------------------------------
            Banner initial (pre-reveal) state
        -----------------------------------------------------*/
        bannerPrepare: function() {
            gsap.set('.hs3_slide.is-active .inner', { yPercent: 115 });
            gsap.set('.hs3_slide.is-active .js-in', { autoAlpha: 0, y: 36 });
            gsap.set('.hs3_slide.is-active .hs3_eyebrow i', { scaleX: 0 });
            gsap.set('.hs3_art.is-active', { autoAlpha: 0, scale: 1.08, xPercent: 6 });
            gsap.set(['.hs3_header', '.hs3_social', '.hs3_pager', '.hs3_scroll'], { autoAlpha: 0 });
        },

        /*-----------------------------------------------------
            Preloader (sketch logo + counter -> blur fade -> intro)
        -----------------------------------------------------*/
        preLoader: function() {
            var self = this;
            var count = $('.js-count'), line = $('.js-pre-line');
            var state = { v: 0 }, loaded = false, minDone = false;

            var finish = function() {
                if (!(loaded && minDone)) { return; }
                gsap.to(state, { v: 100, duration: .5, ease: 'power2.out', onUpdate: render, onComplete: reveal });
            };
            var render = function() {
                if (count) { count.textContent = Math.round(state.v); }
                if (line) { gsap.set(line, { scaleX: state.v / 100 }); }
            };

            gsap.to(state, { v: 88, duration: 2, ease: 'power2.out', onUpdate: render, onComplete: function() { minDone = true; finish(); } });
            if (document.readyState === 'complete') { loaded = true; finish(); }
            else {
                window.addEventListener('load', function() { loaded = true; finish(); });
                setTimeout(function() { loaded = true; finish(); }, 6000); // don't wait forever on slow assets
            }

            function reveal() {
                // the loader blurs and fades away (no curtain opening from the middle)
                var tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
                tl.to('.hs3_pre_inner', { autoAlpha: 0, filter: 'blur(14px)', scale: 1.06, duration: 1, delay: .35 })
                    .to('.hs3_preloader', { autoAlpha: 0, duration: 1.1 }, '-=.7')
                    .set('.hs3_preloader', { display: 'none' })
                    .add(function() {
                        document.body.classList.remove('is-loading');
                        if (self.lenis) { self.lenis.start(); }
                        ScrollTrigger.refresh();
                    }, '-=.5')
                    .add(self.hasBanner ? self.bannerIntro() : self.innerIntro(), '-=.9');
            }
        },

        /*-----------------------------------------------------
            Banner entrance
        -----------------------------------------------------*/
        bannerIntro: function() {
            var self = this;
            var tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: function() { self.startAutoplay(0); } });
            tl.to('.hs3_art.is-active', { autoAlpha: 1, scale: 1, xPercent: 0, duration: 2 }, .1)
                .to('.hs3_header', { autoAlpha: 1, duration: 1 }, .3)
                .fromTo('.hs3_header .hs3_nav li, .hs3_header_right > *', { y: -24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: .06 }, .4)
                .to('.hs3_slide.is-active .hs3_eyebrow', { autoAlpha: 1, y: 0, duration: 1 }, .5)
                .to('.hs3_slide.is-active .hs3_eyebrow i', { scaleX: 1, duration: 1.4 }, .6)
                .to('.hs3_slide.is-active .inner', { yPercent: 0, duration: 1.4, stagger: .13 }, .55)
                .to('.hs3_slide.is-active .js-in:not(.hs3_eyebrow)', { autoAlpha: 1, y: 0, duration: 1.1, stagger: .15 }, 1.1)
                .to(['.hs3_social', '.hs3_pager', '.hs3_scroll'], { autoAlpha: 1, duration: 1, stagger: .12 }, 1.4)
                .from('.hs3_social > *', { y: 20, autoAlpha: 0, stagger: .08, duration: .9 }, 1.4);
            return tl;
        },

        /*-----------------------------------------------------
            Banner background: breathing moon glow and drifting smoke wisps
        -----------------------------------------------------*/
        bgLumen: function() {
            var banner = $('.hs3_banner');
            if (reduced) { return; }
            var rand = gsap.utils.random;
            var host = document.createElement('div');
            host.className = 'hs3_lumen';
            host.innerHTML = '<div class="hs3_lumen_glow"></div>';
            banner.insertBefore(host, $('.hs3_art_wrap', banner));
            var glow = $('.hs3_lumen_glow', host);

            // glow breathes (opacity only, no scaling)
            gsap.fromTo(glow, { opacity: .7 }, { opacity: 1, duration: 4.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });

            // smoke / cloud wisps: rise, swirl, thicken and dissolve (transform + opacity only = GPU cheap)
            var front = document.createElement('div');
            front.className = 'hs3_smoke hs3_smoke_front';
            banner.insertBefore(front, $('.hs3_container', banner));
            var back = document.createElement('div');
            back.className = 'hs3_smoke';
            host.appendChild(back);

            var wisp = function(layer, o) {
                var img = new Image();
                img.src = 'assets/images/banner/smoke-' + Math.ceil(rand(0, 3)) + '.webp';
                img.alt = ''; img.decoding = 'async';
                var size = rand(o.min, o.max), dir = Math.random() < .5 ? -1 : 1;
                img.style.width = size + 'vw';
                img.style.left = rand(o.x[0], o.x[1]) + '%'; img.style.top = rand(o.y[0], o.y[1]) + '%';
                layer.appendChild(img);
                var tl = gsap.timeline({ repeat: -1 });
                tl.fromTo(img, { opacity: 0, scale: .7, rotation: rand(-25, 25), xPercent: -12 * dir, yPercent: 8 },
                    { opacity: o.alpha, scale: 1, xPercent: 0, yPercent: 0, duration: rand(7, 11), ease: 'sine.inOut' })
                  .to(img, { scale: 1.2, rotation: '+=' + rand(-18, 18), xPercent: 10 * dir, yPercent: -10, duration: rand(6, 9), ease: 'none' })
                  .to(img, { opacity: 0, scale: 1.45, xPercent: 24 * dir, yPercent: -22, duration: rand(7, 11), ease: 'sine.inOut' });
                tl.progress(Math.random());
            };
            var many = window.innerWidth < 768 ? .5 : 1;
            for (var i = 0; i < Math.max(1, Math.round(3 * many)); i++) { wisp(back, { min: 34, max: 60, x: [-12, 72], y: [-15, 65], alpha: rand(.35, .6) }); }
            for (var k = 0; k < Math.max(1, Math.round(1 * many)); k++) { wisp(front, { min: 36, max: 58, x: [10, 75], y: [58, 90], alpha: rand(.2, .34) }); }
        },

        /*-----------------------------------------------------
            Slow cloud drift
        -----------------------------------------------------*/
        cloudDrift: function() {
            if (reduced) { return; }
            gsap.to('.hs3_cloud_a', { xPercent: 6, yPercent: 3, duration: 26, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        },

        /*-----------------------------------------------------
            Mouse parallax on banner art
        -----------------------------------------------------*/
        bannerParallax: function() {
            if (!finePointer || reduced) { return; }
            var banner = $('.hs3_banner');
            var layers = $$('.hs3_art .l-moon, .hs3_art .l-woman, .hs3_art .l-castle').map(function(img) {
                var d = +img.getAttribute('data-depth') || 0;
                return { art: img.closest('.hs3_art'), x: gsap.quickTo(img, 'x', { duration: 1.4, ease: 'power3' }), y: gsap.quickTo(img, 'y', { duration: 1.4, ease: 'power3' }), d: d };
            });
            banner.addEventListener('pointermove', function(e) {
                var nx = e.clientX / window.innerWidth - .5, ny = e.clientY / window.innerHeight - .5;
                layers.forEach(function(l) { if (l.art.classList.contains('is-active')) { l.x(nx * l.d); l.y(ny * l.d * .7); } });
            });
            // scroll parallax
            gsap.to('.hs3_art_wrap', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: banner, start: 'top top', end: 'bottom top', scrub: true } });
            gsap.to('.hs3_slides', { yPercent: -14, autoAlpha: .2, ease: 'none', scrollTrigger: { trigger: banner, start: 'top top', end: 'bottom top', scrub: true } });
        },

        /*-----------------------------------------------------
            Banner slider (4 slides, autoplay + progress bars)
        -----------------------------------------------------*/
        bannerSlider: function() {
            var self = this;
            var slides = $$('.hs3_slide'), arts = $$('.hs3_art'), bars = $$('.hs3_pager_bars button'), cur = $('.js-cur');
            self.slideIndex = 0; self.slideBusy = false; self.slideCount = slides.length;
            self.slideEls = { slides: slides, arts: arts, bars: bars, cur: cur };

            bars.forEach(function(b, i) {
                b.addEventListener('click', function() { if (i !== self.slideIndex) { self.goTo(i); } });
            });
            // pause autoplay while tab hidden
            document.addEventListener('visibilitychange', function() {
                if (!self.slideTween) { return; }
                document.hidden ? self.slideTween.pause() : self.slideTween.resume();
            });
        },

        startAutoplay: function(i) {
            var self = this, bar = self.slideEls.bars[i].querySelector('i');
            self.slideEls.bars.forEach(function(b, k) { b.querySelector('i').style.setProperty('--p', k < i ? 1 : 0); });
            if (!self.autoplay) { bar.style.setProperty('--p', .35); return; }
            if (self.slideTween) { self.slideTween.kill(); }
            var o = { p: 0 };
            self.slideTween = gsap.to(o, { p: 1, duration: 6.5, ease: 'none', onUpdate: function() { bar.style.setProperty('--p', o.p); }, onComplete: function() { self.goTo((self.slideIndex + 1) % self.slideCount); } });
        },

        goTo: function(n) {
            var self = this, E = self.slideEls;
            if (self.slideBusy) { return; }
            self.slideBusy = true;
            if (self.slideTween) { self.slideTween.kill(); }

            var from = self.slideIndex, outS = E.slides[from], inS = E.slides[n], outA = E.arts[from], inA = E.arts[n];
            $$('img[data-src]', inA).forEach(function(im) { im.src = im.getAttribute('data-src'); im.removeAttribute('data-src'); });
                        E.bars.forEach(function(b, k) { b.querySelector('i').style.setProperty('--p', k < n ? 1 : 0); });

            var inStatic = inA.classList.contains('hs3_art_static'), outStatic = outA.classList.contains('hs3_art_static');
            var tl = gsap.timeline({ onComplete: function() { self.slideBusy = false; self.slideIndex = n; self.startAutoplay(n); } });
            tl.to($$('.inner', outS), { yPercent: -115, duration: .7, ease: 'power3.in', stagger: .06 }, 0)
                .to($$('.js-in', outS), { autoAlpha: 0, y: -24, duration: .5, ease: 'power2.in', stagger: .04 }, 0)
                .to(outA, outStatic ? { autoAlpha: 0, duration: .5, ease: 'none' } : { autoAlpha: 0, scale: 1.05, xPercent: -4, duration: .8, ease: 'power2.in' }, 0)
                .add(function() {
                    outS.classList.remove('is-active'); outA.classList.remove('is-active');
                    inS.classList.add('is-active'); inA.classList.add('is-active');
                    E.cur.textContent = ('0' + (n + 1)).slice(-2);
                    gsap.set($$('.inner', inS), { yPercent: 115 });
                    gsap.set($$('.js-in', inS), { autoAlpha: 0, y: 36 });
                    gsap.set($$('.hs3_eyebrow i', inS), { scaleX: 0 });
                    gsap.set(inA, inStatic ? { autoAlpha: 0, scale: 1, xPercent: 0 } : { autoAlpha: 0, scale: 1.08, xPercent: 6 });
                }, .85)
                .to($$('.hs3_eyebrow', inS), { autoAlpha: 1, y: 0, duration: .9, ease: 'expo.out' }, .9)
                .to($$('.hs3_eyebrow i', inS), { scaleX: 1, duration: 1.2, ease: 'expo.out' }, .9)
                .to($$('.inner', inS), { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: .12 }, .9)
                .to($$('.js-in:not(.hs3_eyebrow)', inS), { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: .12 }, 1.35)
                .to(inA, { autoAlpha: 1, scale: 1, xPercent: 0, duration: inStatic ? .5 : 1.6, ease: inStatic ? 'none' : 'expo.out' }, .9);
        },

        /*-----------------------------------------------------
            Showreel modal (lazy load iframe)
        -----------------------------------------------------*/
        showreelModal: function() {
            var modal = $('#hs3Reel'); if (!modal) { return; }
            var frame = $('iframe', modal);
            // YouTube refuses to play embeds on pages opened straight from disk (file://), so open it on YouTube instead
            modal.addEventListener('show.bs.modal', function(e) {
                if (location.protocol !== 'file:') { return; }
                e.preventDefault();
                window.open('https://www.youtube.com/watch?v=' + frame.getAttribute('data-src').match(/embed\/([\w-]+)/)[1], '_blank', 'noopener');
            });
            modal.addEventListener('shown.bs.modal', function() { frame.src = frame.getAttribute('data-src'); });
            modal.addEventListener('hidden.bs.modal', function() { frame.removeAttribute('src'); });
        },

        /*-----------------------------------------------------
            Scroll-triggered animations
        -----------------------------------------------------*/
        scrollAnimations: function() {
            var self = this;

            // headline word reveal
            $$('.js-split').forEach(function(el) {
                var words = self.splitWords(el);
                gsap.set(words, { yPercent: 110 });
                gsap.to(words, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: el, start: 'top 85%' } });
            });
            // paragraphs: reveal line by line with the same mask as the headlines
            $$('p.js-fade, .hs3_tl_lead').forEach(function(el) {
                var words = self.splitWords(el), lines = [], tops = [];
                words.forEach(function(w) {
                    var t = Math.round(w.parentNode.offsetTop), k = tops.indexOf(t);
                    if (k < 0) { tops.push(t); k = tops.length - 1; }
                    lines.push(k);
                });
                gsap.set(words, { yPercent: 110 });
                gsap.to(words, { yPercent: 0, duration: 1.1, ease: 'expo.out', delay: function(i) { return lines[i] * .12; }, scrollTrigger: { trigger: el, start: 'top 90%' } });
            });
            $$('.js-split-fade, .js-fade').forEach(function(el) {
                if (el.tagName === 'P') { return; }
                gsap.from(el, { autoAlpha: 0, y: 30, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
            });

            // section labels slide in; card text follows its card
            $$('.hs3_main .hs3_label').forEach(function(el) {
                gsap.from(el, { autoAlpha: 0, x: -28, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
            });
            $$('.hs3_gl, .hs3_tl_card .body').forEach(function(box) {
                if (!box.classList.contains('body') && !$('.rule_art', box)) { return; }
                var kids = box.classList.contains('body') ? box.children : [$('h4', box), $('p', box)];
                gsap.from(kids, { autoAlpha: 0, y: 26, duration: 1, ease: 'expo.out', stagger: .12, delay: .3, scrollTrigger: { trigger: box, start: 'top 88%' } });
            });

            // about arch: frame fades up, painting drifts inside the frame while scrolling
            $$('.js-arch').forEach(function(box) {
                gsap.from(box, { autoAlpha: 0, y: 70, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: box, start: 'top 85%' } });
                gsap.fromTo('.hs3_arch_img', { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true } });

                // flower: grows in from the corner, then sways gently; follows the mouse a little
                var wrap = $('.js-flower', box), fl = $('.hs3_flower', box);
                gsap.from(wrap, { autoAlpha: 0, y: 80, x: -40, scale: .85, duration: 1.8, delay: .25, ease: 'expo.out', scrollTrigger: { trigger: box, start: 'top 85%' } });
                if (reduced) { return; }
                gsap.to(fl, { rotation: 4.5, y: -10, duration: 4.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
                gsap.to(fl, { scale: 1.03, duration: 6.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
                if (!finePointer) { return; }
                var fx = gsap.quickTo(wrap, 'x', { duration: 1.4, ease: 'power3' }), fy = gsap.quickTo(wrap, 'y', { duration: 1.4, ease: 'power3' });
                ($('#about') || document).addEventListener('pointermove', function(e) {
                    var r = box.getBoundingClientRect();
                    fx(((e.clientX - r.left) / r.width - .5) * -34);
                    fy(((e.clientY - r.top) / r.height - .5) * -22);
                });
            });

            // counters
            $$('.js-num').forEach(function(el) {
                var o = { v: 0 }, to = +el.getAttribute('data-to');
                gsap.to(o, { v: to, duration: 2.2, ease: 'power2.out', onUpdate: function() { el.textContent = Math.round(o.v); }, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
            });

            // works: desktop - section pins and scrolling moves the row one card at a time (both directions);
            // tablet / phone - the row is a normal swipeable strip, so the section is only as tall as its content
            var track = $('.hs3_wk_track'), cards = $$('.hs3_wk_card');
            if (track && cards.length > 1) {
                var N = cards.length, cur = $('.js-wk-cur'), bar = $('.js-wk-bar'), active = -1;
                var stage = $('.hs3_wk_stage'), hint = $('.hs3_works .hs3_wk_hint');
                var step = function() { return cards[1].offsetLeft - cards[0].offsetLeft; };
                var setActive = function(i) {
                    if (i === active) { return; }
                    active = i;
                    cards.forEach(function(c, k) { c.classList.toggle('is-active', k === i); });
                    cur.textContent = ('0' + (i + 1)).slice(-2);
                    gsap.fromTo(cur, { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .6, ease: 'expo.out', overwrite: true });
                };
                setActive(0);
                var mm = gsap.matchMedia();
                mm.add('(min-width: 992px)', function() {
                    gsap.timeline({
                        scrollTrigger: {
                            trigger: '.hs3_works',
                            start: 'top top',
                            end: function() { return '+=' + Math.round(window.innerHeight * .75 * (N - 1)); },
                            pin: true,
                            scrub: .6,
                            anticipatePin: 1,
                            invalidateOnRefresh: true,
                            snap: { snapTo: 1 / (N - 1), duration: { min: .25, max: .7 }, delay: .05, ease: 'power2.inOut' },
                            onUpdate: function(self) {
                                setActive(Math.round(self.progress * (N - 1)));
                                gsap.set(bar, { scaleX: self.progress });
                            }
                        }
                    }).to(track, { x: function() { return -step() * (N - 1); }, ease: 'none' });
                });
                mm.add('(max-width: 991px)', function() {
                    var onScroll = function() {
                        var max = stage.scrollWidth - stage.clientWidth, p = max > 0 ? stage.scrollLeft / max : 0;
                        setActive(Math.round(stage.scrollLeft / step()));
                        gsap.set(bar, { scaleX: p });
                    };
                    stage.addEventListener('scroll', onScroll, { passive: true });
                    if (hint) { hint.textContent = 'Swipe'; }
                    onScroll();
                    return function() {
                        stage.removeEventListener('scroll', onScroll);
                        stage.scrollLeft = 0;
                        if (hint) { hint.textContent = 'Scroll'; }
                    };
                });
            }

            // process + journal
            // ===== selected works: 5 variations =====
            // Case studies deck: pinned, top card flies off, the next ones move forward
            var dk = $('#case-studies');
            if (dk) {
                var dkCards = $$('.hs3_dk_card', dk), dkInfo = $$('.hs3_dk_info', dk), dkN = dkCards.length, dkCtr = $('.js-ctr', dk), dkBar = $('.js-bar', dk), dkAct = 0;
                var dkPose = function(d) {
                    return { y: d * 20, scale: 1 - d * .05, rotation: (d % 2 ? 1 : -1) * d * 1.8, autoAlpha: d > 3 ? 0 : 1 - d * .2 };
                };
                dkCards.forEach(function(c, k) { gsap.set(c, Object.assign({ zIndex: dkN - k }, dkPose(k))); });
                var dkPrev = $('.js-dk-prev', dk), dkNext = $('.js-dk-next', dk);
                var dkEnds = function(i) { dkPrev.disabled = i === 0; dkNext.disabled = i === dkN - 1; };
                var dkSet = function(i) {
                    if (i === dkAct) { return; }
                    dkAct = i;
                    dkInfo.forEach(function(e, k) { e.classList.toggle('is-on', k === i); });
                    dkCtr.textContent = ('0' + (i + 1)).slice(-2);
                    dkEnds(i);
                };
                dkEnds(0);
                var dkTl = gsap.timeline({
                    scrollTrigger: {
                        trigger: dk, start: 'top top',
                        end: function() { return '+=' + Math.round(window.innerHeight * .8 * (dkN - 1)); },
                        pin: true, scrub: .6, anticipatePin: 1, invalidateOnRefresh: true,
                        snap: { snapTo: 1 / (dkN - 1), duration: { min: .25, max: .7 }, delay: .05, ease: 'power2.inOut' },
                        onUpdate: function(s) { dkSet(Math.round(s.progress * (dkN - 1))); gsap.set(dkBar, { scaleX: s.progress }); }
                    }
                });
                // prev / next buttons scroll to the matching point of the pinned scroll
                var dkGo = function(i) {
                    i = Math.max(0, Math.min(dkN - 1, i));
                    var st = dkTl.scrollTrigger, y = st.start + (st.end - st.start) * (i / (dkN - 1));
                    if (self.lenis) { self.lenis.scrollTo(y, { duration: 1.1 }); } else { window.scrollTo({ top: y, behavior: 'smooth' }); }
                };
                dkPrev.addEventListener('click', function() { dkGo(dkAct - 1); });
                dkNext.addEventListener('click', function() { dkGo(dkAct + 1); });
                for (var di = 0; di < dkN - 1; di++) {
                    dkTl.to(dkCards[di], { xPercent: -125, yPercent: -6, rotation: -16, autoAlpha: 0, duration: 1, ease: 'power1.in' }, di);
                    for (var dj = di + 1; dj < dkN; dj++) {
                        dkTl.to(dkCards[dj], Object.assign({ duration: 1, ease: 'power1.inOut' }, dkPose(dj - di - 1)), di);
                    }
                }
            }

            // Prints & collections: parallax frames + lightbox
            var wl = $('#prints');
            if (wl) {
                var wlItems = $$('.hs3_wl_item', wl);
                gsap.from(wlItems, { autoAlpha: 0, y: 60, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.hs3_wl', start: 'top 82%' } });
                if (!reduced && window.innerWidth > 767) {
                    wlItems.forEach(function(it) {
                        gsap.to(it, { yPercent: +it.getAttribute('data-speed') || 0, ease: 'none', scrollTrigger: { trigger: '.hs3_wl', start: 'top bottom', end: 'bottom top', scrub: true } });
                    });
                }
                var lb = $('.hs3_lb', wl), lbData = JSON.parse($('.js-lb-data', wl).textContent), lbI = 0;
                var lbSizes = [], lbSize = 'A4', lbFrame = 'Unframed';
                var MULT = { A4: 1, A3: 1.7, A2: 2.6 }, FRAME = { Unframed: 0, Black: 30, Oak: 35 };
                var lbPrice = function(d) {
                    var base = parseInt(String(d.p).replace('$', ''), 10) || 0;
                    var total = Math.round((base * (MULT[lbSize] || 1) + (FRAME[lbFrame] || 0)) / 5) * 5;
                    $('.js-lb-price', lb).textContent = '$' + total;
                    var q = 'subject=' + encodeURIComponent(d.t + ' print (' + lbSize + ', ' + lbFrame.toLowerCase() + ', $' + total + ')');
                    $('.js-lb-buy', lb).setAttribute('href', 'contact.html?' + q);
                };
                var lbShow = function(i) {
                    lbI = (i + lbData.length) % lbData.length;
                    var d = lbData[lbI], im = $('img', lb);
                    im.src = d.s; im.alt = d.t;
                    $('.js-lb-c', lb).textContent = d.c; $('.js-lb-t', lb).textContent = d.t; $('.js-lb-x2', lb).textContent = d.x;
                    $('.js-lb-i', lb).textContent = ('0' + (lbI + 1)).slice(-2) + ' / ' + ('0' + lbData.length).slice(-2);
                    lbSizes = d.z.split(' \u00b7 '); lbSize = lbSizes[0]; lbFrame = 'Unframed';
                    $('.js-lb-sz', lb).innerHTML = lbSizes.map(function(z, k) { return '<button type="button" data-v="' + z + '" class="' + (k ? '' : 'is-on') + '" data-cursor>' + z + '</button>'; }).join('');
                    $$('.js-lb-fr button', lb).forEach(function(bt) { bt.classList.toggle('is-on', bt.getAttribute('data-v') === 'Unframed'); });
                    lbPrice(d);
                    $('.js-lb-ed', lb).textContent = 'Edition of ' + d.e + ' \u00b7 ' + d.l + ' left';
                    $('.js-lb-bar', lb).style.width = Math.round((d.e - d.l) / d.e * 100) + '%';
                    gsap.fromTo($('.hs3_lb_fig', lb), { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .7, ease: 'expo.out', overwrite: true });
                };
                var lbOpen = function(i) {
                    lbShow(i); lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false');
                    if (self.lenis) { self.lenis.stop(); } else { document.body.style.overflow = 'hidden'; }
                };
                var lbClose = function() {
                    lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true');
                    if (self.lenis) { self.lenis.start(); } else { document.body.style.overflow = ''; }
                };
                wlItems.forEach(function(it) {
                    it.addEventListener('click', function(e) { e.preventDefault(); lbOpen(+it.getAttribute('data-i')); });
                });
                lb.addEventListener('click', function(e) {
                    var bt = e.target.closest ? e.target.closest('.js-lb-sz button, .js-lb-fr button') : null;
                    if (!bt) { return; }
                    var grp = bt.parentNode;
                    $$('button', grp).forEach(function(x) { x.classList.toggle('is-on', x === bt); });
                    if (grp.classList.contains('js-lb-sz')) { lbSize = bt.getAttribute('data-v'); } else { lbFrame = bt.getAttribute('data-v'); }
                    lbPrice(lbData[lbI]);
                    gsap.fromTo($('.js-lb-price', lb), { y: 8, autoAlpha: .3 }, { y: 0, autoAlpha: 1, duration: .4, ease: 'expo.out', overwrite: true });
                });
                $('.js-lb-x', lb).addEventListener('click', lbClose);
                $('.js-lb-p', lb).addEventListener('click', function() { lbShow(lbI - 1); });
                $('.js-lb-n', lb).addEventListener('click', function() { lbShow(lbI + 1); });
                lb.addEventListener('click', function(e) { if (e.target === lb) { lbClose(); } });
                document.addEventListener('keydown', function(e) {
                    if (!lb.classList.contains('is-open')) { return; }
                    if (e.key === 'Escape') { lbClose(); } else if (e.key === 'ArrowLeft') { lbShow(lbI - 1); } else if (e.key === 'ArrowRight') { lbShow(lbI + 1); }
                });
            }

            // Works accordion (works.html): hovered / focused panel opens
            var wa = $('.hs3_wv4');
            if (wa) {
                var waP = $$('.hs3_wa_p', wa);
                var waSet = function(p) { waP.forEach(function(e) { e.classList.toggle('is-on', e === p); }); };
                waP.forEach(function(p) {
                    p.addEventListener('mouseenter', function() { waSet(p); });
                    p.addEventListener('focus', function() { waSet(p); });
                    p.addEventListener('click', function(e) { if (!p.classList.contains('is-on')) { e.preventDefault(); waSet(p); } });
                });
                gsap.from(waP, { autoAlpha: 0, y: 70, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.hs3_wa', start: 'top 85%' } });
            }

            // services: rows rise in one by one
            gsap.from('.js-sv', { autoAlpha: 0, y: 50, duration: 1.1, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '.hs3_sv_list', start: 'top 85%' } });

            // testimonials: cards rise in, rating counts up, spotlight follows the cursor
            gsap.from('.js-tm', { autoAlpha: 0, y: 70, duration: 1.2, ease: 'expo.out', stagger: .15, scrollTrigger: { trigger: '.hs3_tm_row', start: 'top 85%' } });
            $$('.js-tm-num').forEach(function(el) {
                var o = { v: 0 }, to = +el.getAttribute('data-to'), dec = +el.getAttribute('data-dec') || 0;
                gsap.to(o, { v: to, duration: 2, ease: 'power2.out', onUpdate: function() { el.textContent = o.v.toFixed(dec); }, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
            });
            if (finePointer && !reduced) {
                $$('.js-tm').forEach(function(c) {
                    c.addEventListener('pointermove', function(e) {
                        var r = c.getBoundingClientRect();
                        c.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
                        c.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
                    });
                });
            }

            // process: cards rise in, connector line draws and activates each step as you scroll
            var pcs = $$('.js-pc');
            if (pcs.length) {
                var links = $$('.hs3_pc_link b'), linkDots = $$('.hs3_pc_link'), row = $('.hs3_pc_row'), act = -1;
                gsap.from(pcs, { autoAlpha: 0, y: 70, duration: 1.2, ease: 'expo.out', stagger: .14, scrollTrigger: { trigger: row, start: 'top 88%' } });
                ScrollTrigger.create({
                    trigger: row,
                    start: 'top 50%',
                    end: 'bottom 50%',
                    onUpdate: function(self) {
                        var n = pcs.length, p = self.progress * (n - 1) + .001, idx = Math.min(n - 1, Math.floor(p + .5));
                        links.forEach(function(b, i) { gsap.set(b, { scaleX: Math.max(0, Math.min(1, p - i)) }); });
                        linkDots.forEach(function(d, i) { d.classList.toggle('is-lit', p - i >= .98); });
                        if (idx === act) { return; }
                        act = idx;
                        pcs.forEach(function(c, k) { c.classList.toggle('is-active', k === idx); c.classList.toggle('is-done', k < idx); });
                    }
                });
                pcs[0].classList.add('is-active'); act = 0;

                gsap.set('.js-pc-flower', { scaleX: -1, rotation: 0 });   // horizontally flipped
                if (!reduced) {
                    // floating icons
                    $$('.hs3_pc_icon').forEach(function(ic, i) {
                        gsap.to(ic, { y: -9, duration: 2.6 + i * .3, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * .25 });
                    });
                    // corner flower sways, smoke drifts
                    gsap.to('.js-pc-flower', { rotation: -4, y: -8, duration: 4.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
                    gsap.to('.hs3_pc_smoke', { xPercent: -8, yPercent: 6, duration: 22, ease: 'sine.inOut', yoyo: true, repeat: -1 });
                }

                // hover: spotlight follows cursor + soft tilt
                if (finePointer && !reduced) {
                    pcs.forEach(function(c) {
                        var rx = gsap.quickTo(c, 'rotationX', { duration: .6, ease: 'power3' }), ry = gsap.quickTo(c, 'rotationY', { duration: .6, ease: 'power3' }), ty = gsap.quickTo(c, 'y', { duration: .6, ease: 'power3' });
                        gsap.set(c, { transformPerspective: 900 });
                        c.addEventListener('pointermove', function(e) {
                            var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
                            c.style.setProperty('--mx', (x * 100) + '%'); c.style.setProperty('--my', (y * 100) + '%');
                            ry((x - .5) * 8); rx(-(y - .5) * 8); ty(-8);
                        });
                        c.addEventListener('pointerleave', function() { rx(0); ry(0); ty(0); });
                    });
                }
            }
            // journal (4 variations): items rise in, featured image settles
            $$('.hs3_jv').forEach(function(sec) {
                var items = $$('.js-jc', sec);
                if (items.length) {
                    gsap.from(items, { autoAlpha: 0, y: 60, duration: 1.1, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: items[0], start: 'top 88%' } });
                }
            });
            if ($('.hs3_jf')) { gsap.from('.hs3_jf img', { scale: 1.2, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: '.hs3_jf', start: 'top 85%' } }); }

            // journal variation 3: drag / buttons / progress bar
            var jt = $('.hs3_js_track');
            if (jt) {
                var jbar = $('.hs3_js_bar i'), moved = false, down = false, sx = 0, sl = 0;
                var jprog = function() {
                    var max = jt.scrollWidth - jt.clientWidth;
                    gsap.set(jbar, { scaleX: Math.max(.12, max > 0 ? jt.scrollLeft / max : 1) });
                };
                jt.addEventListener('scroll', jprog, { passive: true });
                jprog();
                jt.addEventListener('pointerdown', function(e) {
                    if (e.pointerType !== 'mouse') { return; }
                    down = true; moved = false; sx = e.clientX; sl = jt.scrollLeft;
                });
                window.addEventListener('pointermove', function(e) {
                    if (!down) { return; }
                    var dx = e.clientX - sx;
                    if (Math.abs(dx) > 5) { moved = true; jt.classList.add('is-drag'); }
                    if (moved) { jt.scrollLeft = sl - dx; }
                });
                window.addEventListener('pointerup', function() {
                    if (!down) { return; }
                    down = false; jt.classList.remove('is-drag');
                });
                jt.addEventListener('click', function(e) { if (moved) { e.preventDefault(); moved = false; } }, true);
                $$('.hs3_js_btn').forEach(function(b) {
                    b.addEventListener('click', function() {
                        var w = $('.hs3_jc', jt).offsetWidth + 24;
                        jt.scrollBy({ left: w * (+b.getAttribute('data-dir')), behavior: 'smooth' });
                    });
                });
            }

            // journal variation 4: floating preview image follows the cursor
            var jf = $('.hs3_jfloat'), jl = $('.hs3_jr_list');
            if (jf && jl && finePointer && !reduced) {
                var jimg = $('img', jf), jx = gsap.quickTo(jf, 'x', { duration: .6, ease: 'power3' }), jy = gsap.quickTo(jf, 'y', { duration: .6, ease: 'power3' }), jrot = gsap.quickTo(jf, 'rotation', { duration: .5, ease: 'power3' }), lastX = 0;
                jl.addEventListener('pointermove', function(e) {
                    jx(e.clientX + 40); jy(e.clientY);
                    jrot(Math.max(-8, Math.min(8, (e.clientX - lastX) * .5))); lastX = e.clientX;
                });
                $$('.hs3_jr', jl).forEach(function(r) {
                    r.addEventListener('pointerenter', function() {
                        jimg.src = r.getAttribute('data-img');
                        gsap.to(jf, { opacity: 1, scale: 1, duration: .5, ease: 'expo.out', overwrite: 'auto' });
                    });
                });
                jl.addEventListener('pointerleave', function() { gsap.to(jf, { opacity: 0, scale: .85, duration: .4, overwrite: 'auto' }); });
            }
        }
    };

    document.addEventListener('DOMContentLoaded', function() { Artist.init(); });
})();
