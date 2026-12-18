/*
Template Name: Tidewell - Coastal Motion Studio HTML5 Template
Version: 1.0.0
Author: PixelNX
*/

(function () {
    "use strict";

    var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var FINE = window.matchMedia("(pointer: fine)").matches;
    var root = document.documentElement;
    var body = document.body;

    var $ = function (s, c) { return (c || document).querySelector(s); };
    var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

    /* ---------- math ---------- */
    var DEG = 180 / Math.PI;
    var clamp = function (v, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return v < a ? a : v > b ? b : v; };
    var lerp = function (a, b, t) { return a + (b - a) * t; };
    var eOut = function (t) { return 1 - Math.pow(1 - t, 3); };
    var eInOut = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var backOut = function (t, s) { s = s || 1.15; var c = s + 1; return 1 + c * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); };

    function bezier(x1, y1, x2, y2) {
        var f = function (t, a, b) { return 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t; };
        return function (x) {
            if (x <= 0) return 0;
            if (x >= 1) return 1;
            var lo = 0, hi = 1, t = x;
            for (var i = 0; i < 24; i++) {
                t = (lo + hi) / 2;
                if (f(t, x1, x2) < x) lo = t; else hi = t;
            }
            return f(t, y1, y2);
        };
    }
    var eGlide = bezier(.25, .75, .2, 1);
    var chase = function (w, dt) { return 1 - Math.pow(1 - w, dt / 16.67); };

    /* ---------- elements ---------- */
    var story = $("#story");
    var hero = $(".hero");
    var hl = $(".hl");
    var row = $(".row");
    var iconLayer = $(".icons");
    var plane = $(".plane");
    var stage = $(".stage");
    var proc = $(".process");
    var cardsWrap = $(".cards");
    var sky = $(".sky");
    var skyMedia = $(".sky-media");
    var video = $(".sky-video");
    var cam = $(".cam");
    var blackout = $(".blackout");
    var man = $("#manifesto");
    var track = $(".track");
    var logo = $(".logo");
    var linkItems = $$(".links li");
    var links = $$(".links a");
    var navBtn = $(".nav .btn");

    /* ---------- sizes ---------- */
    var W, H, mob, n, u, hfs, ic, pfs, sfs, mfs, camw, cw, navH;

    function measureSizes() {
        W = window.innerWidth;
        H = stage.clientHeight || window.innerHeight;
        if (RM) H = window.innerHeight;
        mob = W < 820 && W < H * 1.1;
        root.classList.toggle("is-mobile", mob);
        u = Math.min(W / 1440, H / 800);
        n = mob ? Math.min(1, W / 560) : clamp(W / 1440, .62, 1.25);
        hfs = mob ? Math.min(W * .12, H * .09) : Math.min(W * .074, H * .135);
        ic = hfs * .62;
        pfs = mob ? Math.min(W * .085, 40) : Math.min(W * .0335, H * .062);
        sfs = mob ? Math.min(W * .09, 44) : Math.min(W * .042, H * .078);
        mfs = mob ? Math.min(W * .11, H * .075) : Math.min(W * .05, H * .1);
        camw = mob ? Math.min(W * .62, H * .34) : Math.min(W * .19, H * .36);
        cw = mob ? Math.min(W * .30, H * .2) : Math.min(W / 1440, H / 780) * 218;
        navH = 86 * n;

        var s = root.style;
        s.setProperty("--u", u + "px");
        s.setProperty("--n", n);
        s.setProperty("--hfs", hfs + "px");
        s.setProperty("--ic", ic + "px");
        s.setProperty("--pfs", pfs + "px");
        s.setProperty("--sfs", sfs + "px");
        s.setProperty("--mfs", mfs + "px");
        s.setProperty("--camw", camw + "px");
        cardsWrap.style.setProperty("--cw", cw);
    }

    /* ---------- hero headline: pixel icons -> letters ---------- */
    var PAL = { k: "#1F2430", b: "#7DA3BB", w: "#ffffff", p: "#DDAD95" };
    var ICONS = [
        ["........k", "......kkb", "....kkwkb", "..kkwwkb.", "kkwwwkbb.", "..kkkbb..", "....kb...", "....k....", "........."],
        ["...kkk...", "..kbwbk..", ".kbwbwbk.", "kbwbwbwbk", "kwbwbwbwk", ".kbwbwbk.", "..kbbbk..", "...kkk...", "........."],
        ["....k....", "....kb...", "....kbb..", "...wkbbb.", "..wwkbbb.", "....k....", "kkkkkkkkk", ".kpppppk.", "..kkkkk.."],
        ["...kkk...", "..kbbbk..", "...kwk...", "...kbk...", "...kwk...", "...kbk...", "..kwwwk..", "..kbbbk..", ".kkkkkkk."],
        [".........", "...kkk..k", "..kbbbkkk", ".kbwbbbbk", "kbbbbbkkk", ".kbbbbk.k", "..kkkk...", ".........", "........."],
        [".........", "...kkk...", "..kbbbk..", ".kbwwbbk.", "kbw..kbbk", "kb....kbk", "bbbbbbbbb", "kkkkkkkkk", "........."],
        ["....p....", ".p..k..p.", "...kpk...", "..kpppk..", "pkpppppkp", "..kpppk..", "...kpk...", ".p..k..p.", "....p...."]
    ];

    function pixelSvg(rows) {
        var r = "";
        rows.forEach(function (line, y) {
            line.split("").forEach(function (c, x) {
                if (PAL[c]) r += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02" fill="' + PAL[c] + '"/>';
            });
        });
        return '<svg viewBox="0 0 9 9" shape-rendering="crispEdges">' + r + "</svg>";
    }

    var CH = "Tides in Motion".split("");
    row.innerHTML = CH.map(function (c) { return "<span>" + (c === " " ? "&nbsp;" : c) + "</span>"; }).join("");
    var letters = $$("span", row);
    iconLayer.innerHTML = ICONS.map(function (rows) { return '<div class="pi">' + pixelSvg(rows) + "</div>"; }).join("");
    var icons = $$(".pi", iconLayer);

    // icons left after m characters are shown
    var iconsAfter = [];
    (function () {
        for (var m = 0; m <= CH.length; m++) {
            var left = 0;
            for (var j = m; j < CH.length; j++) if (CH[j] !== " ") left++;
            iconsAfter[m] = Math.ceil(7 * left / 13);
        }
    })();

    var lx = [], lw = [];
    function measureHero() {
        var r0 = row.getBoundingClientRect().left;
        letters.forEach(function (s, i) {
            var r = s.getBoundingClientRect();
            lx[i] = r.left - r0;
            lw[i] = r.width;
        });
        planePts = null;
    }

    function layout(m) {
        var k = iconsAfter[m];
        var gapI = .2 * ic, gapLI = 1.6 * gapI;
        var lettersEnd = m ? lx[m - 1] + lw[m - 1] : 0;
        var join = m && k ? gapLI : 0;
        var iconsW = k ? k * ic + (k - 1) * gapI : 0;
        var gs = -(lettersEnd + join + iconsW) / 2;
        var xs = {};
        var x = gs + lettersEnd + join;
        for (var j = 7 - k; j < 7; j++) { xs[j] = x; x += ic + gapI; }
        return { gs: gs, xs: xs };
    }

    var T0 = 1.9, ST = .22, HERO_END = T0 + CH.length * ST;
    var iconIn = [1.27, 1.30, 1.37, 1.44, 1.51, 1.58, 1.65];

    function setLetter(i, c) {
        letters[i].style.clipPath = c >= 1 ? "none" : "inset(0 " + (100 - c * 100) + "% 0 0)";
    }

    function setIcon(j, x, op, sx, sy, rot, br) {
        var s = icons[j].style;
        s.opacity = op;
        s.transform = "translate3d(" + x + "px,0,0) rotate(" + (rot || 0) + "deg) scale(" + sx + "," + (sy === undefined ? sx : sy) + ")";
        s.filter = br === undefined || br >= 1 ? "" : "brightness(" + br + ")";
    }

    function heroAt(t) {
        var j, i, A, B;
        if (t >= HERO_END) {
            B = layout(CH.length);
            row.style.transform = "translate3d(" + B.gs + "px,0,0)";
            for (i = 0; i < CH.length; i++) setLetter(i, 1);
            for (j = 0; j < 7; j++) icons[j].style.opacity = 0;
            return;
        }
        if (t < T0) {
            A = layout(0);
            row.style.transform = "translate3d(" + A.gs + "px,0,0)";
            for (i = 0; i < CH.length; i++) setLetter(i, 0);
            for (j = 0; j < 7; j++) {
                var a = t - iconIn[j];
                var sc = a <= 0 ? 0 : backOut(clamp(a / .32));
                if (j === 0) sc = a <= 0 ? 0 : lerp(.6, 1, eOut(clamp(a / .06)));
                setIcon(j, A.xs[j], clamp(a / (j === 0 ? .06 : .12)), sc);
            }
            return;
        }
        var s = Math.floor((t - T0) / ST);
        var lt = (t - T0 - s * ST) / ST;
        var e = eGlide(lt);
        A = layout(s);
        B = layout(s + 1);
        var gs = lerp(A.gs, B.gs, e);
        row.style.transform = "translate3d(" + gs + "px,0,0)";
        for (i = 0; i < CH.length; i++) setLetter(i, i < s ? 1 : i > s ? 0 : clamp((lt - .32) / .58));

        var consumed = iconsAfter[s] > iconsAfter[s + 1] ? 7 - iconsAfter[s] : -1;
        for (j = 0; j < 7; j++) {
            if (j === consumed) {
                var tx = lerp(A.xs[j], gs + lx[s] + lw[s] / 2 - ic / 2, e);
                if (lt < .45) {
                    var q = eOut(lt / .45);
                    setIcon(j, tx, 1, lerp(1, 1.25, q), lerp(1, .16, q), -28 * q, 1 - q);
                } else {
                    var b = (lt - .45) / .55;
                    setIcon(j, tx, 1 - b, 1.25, .16, -28 - 62 * eOut(b), 0);
                }
            } else if (B.xs[j] !== undefined) {
                setIcon(j, lerp(A.xs[j], B.xs[j], e), 1, 1);
            } else {
                icons[j].style.opacity = 0;
            }
        }
    }

    /* ---------- paper plane ---------- */
    var PATH = [[.33, -3, 73], [.45, 4, 71], [.60, 13, 65], [.70, 22, 55], [.80, 31, 44], [.87, 32.5, 47.5], [.93, 26, 48], [1.00, 21.5, 45], [1.07, 22.5, 51.5], [1.15, 27, 52]];
    var planePts = null, planeAng = 0;

    function getPlanePts() {
        if (planePts) return planePts;
        var hh = hero.offsetHeight;
        var L = layout(0);
        planePts = PATH.map(function (p) { return [p[0], p[1] / 100 * W, p[2] / 100 * hh]; });
        planePts.push([1.27, W / 2 + L.xs[0] + ic / 2, hh * .41]);
        return planePts;
    }

    function cr(p0, p1, p2, p3, t) {
        var t2 = t * t, t3 = t2 * t;
        return .5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
    }

    function planeXY(P, t) {
        var i = 0;
        while (i < P.length - 2 && t > P[i + 1][0]) i++;
        var a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
        var k = clamp((t - b[0]) / (c[0] - b[0]));
        return [cr(a[1], b[1], c[1], d[1], k), cr(a[2], b[2], c[2], d[2], k)];
    }

    function planeAt(t) {
        var P = getPlanePts();
        if (t < P[0][0] || t > 1.33) { plane.style.opacity = 0; return; }
        var pos, sc = 1, op = 1;
        if (t <= 1.27) {
            pos = planeXY(P, t);
            var ah = planeXY(P, Math.min(1.27, t + .012));
            if (t < 1.258) planeAng = Math.atan2(ah[1] - pos[1], ah[0] - pos[0]) * DEG + 18;
        } else {
            var f = (t - 1.27) / .06;
            pos = [P[P.length - 1][1], P[P.length - 1][2]];
            sc = lerp(1, .6, f);
            op = 1 - f;
        }
        plane.style.opacity = op;
        plane.style.transform = "translate3d(" + pos[0] + "px," + pos[1] + "px,0) rotate(" + planeAng + "deg) scale(" + sc + ")";
    }

    /* ---------- cards ---------- */
    // [grid, col, row]
    var ART = [["b", 1, 1], ["a", 1, 0], ["a", 0, 1], ["a", 1, 1], ["b", 0, 0], ["b", 1, 0], ["c", 1, 0], ["c", 0, 0], ["b", 0, 1], ["a", 0, 0], ["c", 0, 1], ["c", 1, 1]];
    var cards = ART.map(function (a) {
        var el = document.createElement("div");
        el.className = "card grid-" + a[0];
        el.style.backgroundPosition = (a[1] * 100) + "% " + (a[2] * 100) + "%";
        cardsWrap.appendChild(el);
        return el;
    });
    var cur = cards.map(function () { return null; });

    var RISE = { 5: .53, 2: .60, 0: .63, 1: .70, 3: .80, 4: .86 };
    var SCAT_D = [[.08, .46, -20], [.20, .86, -12], [.80, .84, 14], [.38, 1.04, -8], [.92, .42, 16], [.62, 1.04, 9]];
    var SCAT_M = [[.06, .60, -20], [.45, .66, 12], [.94, .60, 16], [.22, .93, -14], [.72, .96, 9], [.5, 1.3, 0]];

    var gapStep = function (R) { return 2 * Math.asin(Math.min(1, 1.05 * cw / (2 * R))); };
    var hidden = function () { return [W * .5, H * 1.4, 0, 1, 0]; };

    function fanPose(i, t) {
        if (i > 5) return hidden();
        var R, th, x, y;
        if (mob) {
            R = W * 1.35; th = (i - 2.5) * gapStep(R);
            x = W * .5 + R * Math.sin(th);
            y = H * .86 + R - R * Math.cos(th) + cw * .2;
        } else {
            R = 1250 * W / 1440; th = (i - 2.5) * gapStep(R);
            x = W * .55 + R * Math.sin(th) - W * .02;
            y = H * .86 + R - R * Math.cos(th);
        }
        var r = th * DEG;
        var a = t - RISE[i];
        if (a < .7) {
            var e = a <= 0 ? 0 : backOut(a / .7);
            y = lerp(H + cw * 1.2, y, e);
            r = lerp(r + 8, r, e);
        }
        return [x, y, r, 1, 1];
    }

    function scatterPose(i) {
        if (i > 5) return hidden();
        var s = (mob ? SCAT_M : SCAT_D)[i];
        var fy = s[1];
        if (H < 500 && fy < .1) fy += .08;
        return [W * s[0], H * fy, s[2], 1, 1];
    }

    function pilePose(i) {
        return [W * .5 + ((i % 3) - 1) * cw * .08, H * .62 + (((i * 7) % 5) - 2) * cw * .04, (i % 2 ? -1 : 1) * (4 + i * 1.3), 1, 1];
    }

    function wheelPose(i, rot) {
        var R = mob ? W * 1.2 : 900 * W / 1440;
        var cx = W * .5, cy = (mob ? H * .76 : H * .82) + R;
        var slot = (((i + rot) % 12) + 12) % 12 - 5.5;
        var a = slot * gapStep(R), d = a * DEG;
        return [cx + R * Math.sin(a), cy - R * Math.cos(a), d, 1, clamp((62 - Math.abs(d)) / 6)];
    }

    function mix(A, B, t) {
        return [lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t), lerp(A[3], B[3], t), lerp(A[4], B[4], t)];
    }

    function cardTarget(i, p, t) {
        var P = fanPose(i, t);
        if (p > .004) P = mix(P, scatterPose(i), eInOut(clamp((p - .004) / .081)));
        if (p > .21) P = mix(P, pilePose(i), eInOut(clamp((p - .21) / .1)));
        if (p > .31) {
            var rot = -3 * eInOut(clamp((p - .41) / .16));
            P = mix(P, wheelPose(i, rot), eGlide(clamp((p - .31) / .1)));
        }
        return P;
    }

    var settled = false;
    function updateCards(p, t, dt, direct) {
        settled = true;
        for (var i = 0; i < 12; i++) {
            var T = cardTarget(i, p, t);
            var C = cur[i];
            if (!C || direct || (T[4] === 0 && C[4] < .02)) {
                C = cur[i] = T.slice();
            } else {
                var k = chase(.055 + (i % 4) * .008, dt);
                for (var q = 0; q < 5; q++) C[q] += (T[q] - C[q]) * k;
                if (Math.abs(T[0] - C[0]) > 3 || Math.abs(T[1] - C[1]) > 3 || Math.abs(T[2] - C[2]) > 1) settled = false;
            }
            var s = cards[i].style;
            s.transform = "translate3d(" + C[0].toFixed(2) + "px," + C[1].toFixed(2) + "px,0) rotate(" + C[2].toFixed(3) + "deg) scale(" + C[3] + ")";
            s.opacity = C[4] < .002 ? 0 : C[4].toFixed(3);
        }
    }

    /* ---------- manifesto: split words into characters ---------- */
    $$(".mw", track).forEach(function (w) {
        var txt = w.textContent;
        w.setAttribute("aria-label", txt);
        w.innerHTML = txt.split("").map(function (c, i) {
            return '<span class="ch" aria-hidden="true" style="--c:' + i + '">' + c + "</span>";
        }).join("");
    });
    var items = $$(".track > .mi");
    var trackW = 0;

    /* ---------- sky video ---------- */
    var videoOk = false;
    if (!RM && video) {
        video.src = video.getAttribute("data-src");
        video.preload = "auto";
        video.muted = true;
        var rate = function () { video.playbackRate = .6; };
        video.addEventListener("loadedmetadata", rate);
        video.addEventListener("play", rate);
        video.addEventListener("playing", function () { video.classList.add("on"); });
        videoOk = true;
    }

    /* ---------- smooth scroll ---------- */
    var smooth = FINE && !RM;
    var sy = window.scrollY, ty = sy, lastWheel = -1e9;
    var maxScroll = function () { return document.documentElement.scrollHeight - window.innerHeight; };

    if (smooth) {
        window.addEventListener("wheel", function (e) {
            if (e.ctrlKey) return;
            e.preventDefault();
            var d = e.deltaY * (e.deltaMode === 1 ? 32 : 1) * .75;
            ty = clamp(ty + d, 0, maxScroll());
            lastWheel = performance.now();
        }, { passive: false });
    }

    function goTo(y) {
        y = clamp(y, 0, maxScroll());
        if (smooth) { ty = y; lastWheel = performance.now(); }
        else window.scrollTo({ top: y, behavior: RM ? "auto" : "smooth" });
    }

    $$("[data-go]").forEach(function (a) {
        a.addEventListener("click", function (e) {
            e.preventDefault();
            var g = a.getAttribute("data-go");
            if (g === "m") return goTo(man.offsetTop);
            if (RM) {
                var el = g === "0" ? null : g === ".2" ? proc : sky;
                return goTo(el ? el.getBoundingClientRect().top + window.scrollY - navH : 0);
            }
            goTo(story.offsetTop + parseFloat(g) * (story.offsetHeight - H));
        });
    });

    /* ---------- resize ---------- */
    function onResize() {
        measureSizes();
        measureHero();
        trackW = track.scrollWidth;
        heroDirty = true;
    }
    var heroDirty = true;
    window.addEventListener("resize", onResize);

    /* ---------- state ---------- */
    var t0 = null, last = performance.now();
    var procIn = false, spd = 0, wordsIn = false, introDone = false;

    function navIntro(t) {
        if (introDone) return;
        if (t > .7) {
            logo.style.opacity = "";
            linkItems.forEach(function (li) { li.style.opacity = ""; li.style.transform = ""; });
            navBtn.style.clipPath = "none";
            logo.style.opacity = 1;
            linkItems.forEach(function (li) { li.style.opacity = 1; });
            introDone = true;
            return;
        }
        logo.style.opacity = eOut(clamp((t - .15) / .2));
        linkItems.forEach(function (li, i) {
            var e = eOut(clamp((t - .2 - i * .03) / .22));
            li.style.opacity = e;
            li.style.transform = "translateY(" + (6 * (1 - e)) + "px)";
        });
        var b = eOut(clamp((t - .23) / .19));
        navBtn.style.clipPath = "inset(0 0 0 " + ((1 - b) * 100) + "% round " + (12 * n) + "px)";
    }

    function setCurrent(idx) {
        links.forEach(function (a, i) { a.classList.toggle("cur", i === idx); });
    }

    /* ---------- frame ---------- */
    function frame(now) {
        var dt = Math.min(64, now - last);
        last = now;
        var t = RM ? 99 : t0 === null ? 0 : (now - t0) / 1000;

        // scroll
        if (smooth) {
            if (now - lastWheel > 250 && Math.abs(ty - sy) < .5) {
                sy = ty = window.scrollY;
            } else {
                sy += (ty - sy) * chase(.06, dt);
                if (Math.abs(ty - sy) < .5) sy = ty;
                window.scrollTo(0, sy);
            }
        } else {
            sy = window.scrollY;
        }

        var sTop = story.offsetTop, sH = story.offsetHeight;
        var p = RM ? 0 : clamp((sy - sTop) / (sH - H));

        // nav + hero intro
        navIntro(t);
        if (heroDirty || t < HERO_END + .1) {
            heroAt(t);
            heroDirty = false;
        }
        if (t < 1.4) planeAt(t);

        // hero headline fades before it reaches the nav
        var hTop = hero.offsetHeight * .41 - hfs * .5 - (sy - sTop);
        hl.style.opacity = RM ? 1 : clamp((hTop - (navH + .55 * hfs)) / (1.35 * hfs));

        // process
        if (RM) {
            proc.style.opacity = 1;
            if (!procIn) { procIn = true; proc.classList.add("in", "live"); }
        } else if (p < .05) {
            proc.style.opacity = 0;
            proc.classList.remove("live");
            if (procIn) { procIn = false; proc.classList.remove("in"); }
        } else {
            proc.style.opacity = clamp((p - .05) / .025);
            proc.classList.add("live");
            if (p > .078 && !procIn) { procIn = true; proc.classList.add("in"); }
        }

        // cards
        updateCards(p, t, dt, RM || (t < 2 && p < .004));

        // sky panel (gated on the wheel finishing)
        var raw = clamp((p - .62) / .12);
        var tgt = p >= .57 && settled ? raw : 0;
        spd = RM ? 1 : spd + (tgt - spd) * chase(.09, dt);
        if (Math.abs(tgt - spd) < .0005) spd = tgt;
        var e = eInOut(spd);

        if (!RM) {
            sky.style.visibility = spd > .001 ? "visible" : "hidden";
            var ww = mob ? .42 : .17, wh = mob ? .16 : .2, off = mob ? .06 : .12;
            var cy = H * (.5 - off);
            var top0 = cy - H * wh / 2, bot0 = H - (cy + H * wh / 2), side0 = W * (1 - ww) / 2;
            var k = 1 - e;
            sky.style.clipPath = "inset(" + (top0 * k) + "px " + (side0 * k) + "px " + (bot0 * k) + "px " + (side0 * k) + "px round " + (14 * k) + "px)";
            skyMedia.style.transform = "scale(" + lerp(1.18, 1, e) + ")";
        }

        if (videoOk) {
            if (spd > .001) { if (video.paused) { var pr = video.play(); if (pr && pr.catch) pr.catch(function () {}); } }
            else if (!video.paused) video.pause();
        }

        if (spd > .995 && !wordsIn) { wordsIn = true; sky.classList.add("words"); }
        else if (spd < .5 && wordsIn) { wordsIn = false; sky.classList.remove("words"); }

        // camera
        var yaw = RM ? 0 : -10 + 20 * clamp((p - .74) / .14);
        var bob = RM ? 0 : Math.sin(now / 1000 * 1.6) * 6 * n;
        var q = RM ? 0 : Math.pow(clamp((p - .88) / .09), 1.6) * clamp((spd - .9) / .1);
        var zoom = 1 + q * q * 28;
        cam.classList.toggle("zoom", q > .02);
        cam.style.transform = "translate3d(0," + bob.toFixed(2) + "px,0) perspective(900px) rotateY(" + yaw.toFixed(3) + "deg) scale(" + (lerp(.5, 1, e) * zoom) + ")";
        blackout.style.opacity = clamp((q - .45) / .4);

        // manifesto
        var mt = man.offsetTop, mh = man.offsetHeight;
        var inMan = sy >= mt - navH;
        body.classList.toggle("dark-nav", p > .985 || inMan);
        setCurrent(inMan ? 5 : p < .15 ? 0 : p < .6 ? 2 : 3);

        if (RM) {
            items.forEach(function (it) { it.classList.add("in"); });
        } else if (sy > mt - H * 1.2) {
            var mp = clamp((sy - mt) / (mh - H));
            var x = lerp(W * (mob ? .08 : .06), -(trackW - W * .9), mp);
            track.style.transform = "translate3d(" + x + "px,-50%,0)";
            if (mt - sy <= H * .2) {
                var edge = W * (mob ? .92 : .86);
                for (var i = 0; i < items.length; i++) {
                    var it = items[i];
                    if (!it._in && x + it.offsetLeft < edge) { it._in = true; it.classList.add("in"); }
                }
            }
        }

        requestAnimationFrame(frame);
    }

    /* ---------- boot ---------- */
    onResize();
    requestAnimationFrame(frame);

    var started = false;
    var start = function () {
        if (started) return;
        started = true;
        onResize();
        t0 = performance.now();
    };
    if (document.fonts && document.fonts.load) {
        document.fonts.load('560 40px "Inter"').then(function () { return document.fonts.ready; }).then(start, start);
        setTimeout(start, 1200);
    } else {
        start();
    }
})();
