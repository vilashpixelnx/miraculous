/* ------------------------------------------------------------------
   Hall of the Arcana (cards.html)
   A first-person walk round a ring-shaped gallery, built with three.js r149.
   - The 22 Major Arcana hang on the outer wall, card backs on the inner pillar.
   - The section is pinned: scrolling the page walks forward past every card.
   - Click a card to glide up to it, click it again to open its meaning page.
   - Esc, a click on empty space or more scrolling steps back.
   Note: WebGL refuses images opened straight from the disk (file://),
   so view the page through a local or live server.
   ------------------------------------------------------------------ */
(function () {
  "use strict";

  var sec = document.querySelector("[data-hall]");
  if (!sec || !window.THREE || !window.gsap || !window.TAROT) return;
  /* opened from the disk, WebGL cannot read the card images: fall back to the list */
  if (location.protocol === "file:") { sec.classList.add("is-off"); return; }

  var T = window.THREE, doc = document, body = doc.body;
  /* treat hex colours as sRGB so they match the CSS palette */
  if (T.ColorManagement) T.ColorManagement.legacyMode = false;
  var stage = sec.querySelector("[data-hall-stage]"), canvas = sec.querySelector("[data-hall-canvas]");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var small = window.matchMedia("(max-width: 819px), (orientation: portrait) and (max-width: 1100px)").matches;

  var renderer;
  try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true }); }
  catch (e) { sec.classList.add("is-off"); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;

  /* ---------- room: metres, ring centred on the origin ---------- */
  var R = 18, RIN = 12.2, H = 6.2, N = 22, BACKS = 16, STEP = Math.PI * 2 / N;
  var PW = 1.2, PH = PW / 0.58, PY = 2.15, D = small ? 0.14 + 0.9 * STEP : 0.34;
  var FOG = 0x1a1424;

  var scene = new T.Scene();
  scene.background = new T.Color(FOG);
  scene.fog = new T.Fog(FOG, 10, 46);
  var camera = new T.PerspectiveCamera(56, 1, 0.05, 100);

  function tex(cv) { var t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t; }
  function paper(w, h) { var c = doc.createElement("canvas"); c.width = w; c.height = h; return c; }
  function vertical(stops) {
    var c = paper(4, 256), g = c.getContext("2d"), lg = g.createLinearGradient(0, 0, 0, 256);
    stops.forEach(function (s) { lg.addColorStop(s[0], s[1]); });
    g.fillStyle = lg; g.fillRect(0, 0, 4, 256);
    return tex(c);
  }
  function radial(size, stops, r0) {
    var c = paper(size, size), g = c.getContext("2d"), h = size / 2, rg = g.createRadialGradient(h, h, r0 || 0, h, h, h);
    stops.forEach(function (s) { rg.addColorStop(s[0], s[1]); });
    g.fillStyle = rg; g.fillRect(0, 0, size, size);
    return tex(c);
  }

  /* walls, pillar, floor and ceiling are unlit; their shading lives in gradient textures */
  var wall = new T.Mesh(new T.CylinderGeometry(R, R, H, 160, 1, true),
    new T.MeshBasicMaterial({ map: vertical([[0, "#14101b"], [0.2, "#241d30"], [0.6, "#241d30"], [0.86, "#1f1929"], [1, "#130f18"]]), side: T.BackSide }));
  wall.position.y = H / 2; scene.add(wall);
  var pillar = new T.Mesh(new T.CylinderGeometry(RIN, RIN, H, 120, 1, true),
    new T.MeshBasicMaterial({ map: vertical([[0, "#16121d"], [0.3, "#2a2236"], [0.8, "#251e30"], [1, "#141019"]]), side: T.FrontSide }));
  pillar.position.y = H / 2; scene.add(pillar);
  var floor = new T.Mesh(new T.CircleGeometry(R, 160),
    new T.MeshBasicMaterial({ map: radial(1024, [[0, "#100c15"], [0.55, "#1b1624"], [1, "#130f18"]], 512 * RIN / R) }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  var ceil = new T.Mesh(new T.CircleGeometry(R, 160), new T.MeshBasicMaterial({ color: 0x18131f, side: T.BackSide }));
  ceil.rotation.x = -Math.PI / 2; ceil.position.y = H; scene.add(ceil);

  /* picture light: warm glow that pours down from above each frame */
  var glowTex = (function () {
    var c = paper(256, 512), g = c.getContext("2d");
    g.save(); g.translate(128, 186); g.scale(1, 1.3);
    var rg = g.createRadialGradient(0, 0, 0, 0, 0, 128);
    rg.addColorStop(0, "rgba(255,196,120,0.95)"); rg.addColorStop(0.32, "rgba(255,196,120,0.59)");
    rg.addColorStop(0.66, "rgba(255,196,120,0.19)"); rg.addColorStop(1, "rgba(255,196,120,0)");
    g.fillStyle = rg; g.fillRect(-128, -186, 256, 512); g.restore();
    g.globalCompositeOperation = "destination-in";
    var m = g.createLinearGradient(0, 0, 0, 512);
    m.addColorStop(0, "#000"); m.addColorStop(0.4, "#000"); m.addColorStop(0.7, "rgba(0,0,0,.16)"); m.addColorStop(0.9, "rgba(0,0,0,0)");
    g.fillStyle = m; g.fillRect(0, 0, 256, 512);
    return tex(c);
  })();
  var shadowTex = radial(256, [[0, "rgba(0,0,0,0.5)"], [0.25, "rgba(0,0,0,0.5)"], [1, "rgba(0,0,0,0)"]]);

  function bent(w, h, rr, sign) {
    var geo = new T.PlaneGeometry(w, h, 32, 1), p = geo.attributes.position;
    for (var i = 0; i < p.count; i++) { var x = p.getX(i); p.setZ(i, sign * (rr - Math.sqrt(rr * rr - x * x))); }
    p.needsUpdate = true;
    return geo;
  }

  /* label under each card: numeral, name and keywords, drawn once the fonts are ready */
  function label(card, n) {
    var c = paper(640, 260), g = c.getContext("2d"), t = tex(c);
    function draw() {
      g.clearRect(0, 0, 640, 260);
      g.fillStyle = "#e7c98a"; g.font = 'italic 400 54px "Instrument Serif", Georgia, serif';
      g.fillText(window.TAROT.roman[n], 30, 70);
      g.fillStyle = "#f1e8d8"; g.font = 'italic 400 62px "Instrument Serif", Georgia, serif';
      g.fillText(card.name, 30, 140);
      g.globalAlpha = 0.7; g.font = '400 28px "Inter", Arial, sans-serif';
      g.fillText(card.up.toUpperCase(), 30, 205);
      g.globalAlpha = 1; t.needsUpdate = true;
    }
    draw();
    if (doc.fonts) Promise.all([doc.fonts.load('italic 62px "Instrument Serif"'), doc.fonts.load('28px "Inter"')]).then(draw, draw);
    return t;
  }

  var loader = new T.TextureLoader(), pending = N + 1, picks = [];
  function loaded() { if (--pending === 0) ready(); }
  function art(src) {
    var t = loader.load(src, loaded, undefined, loaded);
    t.encoding = T.sRGBEncoding;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }
  var backTex = art("assets/images/cards/back.webp");

  function hang(angle, rr, inner, map, labelTex) {
    var grp = new T.Group(), sign = inner ? -1 : 1;
    grp.position.set(rr * Math.cos(angle), 0, rr * Math.sin(angle));
    if (inner) grp.lookAt(grp.position.x * 2, 0, grp.position.z * 2); else grp.lookAt(0, 0, 0);

    var glow = new T.Mesh(bent(PW * 1.75, PH * 1.6, rr, sign), new T.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false }));
    glow.position.set(0, PY + 0.276 * PH, 0.005);
    var shade = new T.Mesh(new T.PlaneGeometry(PW * 1.25, PH * 1.18), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    shade.position.set(0.05, PY - 0.06, 0.01);
    var frame = new T.Mesh(new T.BoxGeometry(PW + 0.07, PH + 0.07, 0.06), new T.MeshBasicMaterial({ color: 0xc9a052 }));
    frame.position.set(0, PY, 0.045);
    var face = new T.Mesh(new T.PlaneGeometry(PW, PH), new T.MeshBasicMaterial({ map: map }));
    face.position.set(0, PY, 0.077);
    grp.add(glow, shade, frame, face);
    if (labelTex) {
      var lab = new T.Mesh(new T.PlaneGeometry(1.05, 1.05 * 260 / 640), new T.MeshBasicMaterial({ map: labelTex, transparent: true, depthWrite: false }));
      lab.position.set(-PW / 2 + 0.525, PY - PH / 2 - 0.42, 0.02);
      grp.add(lab);
    }
    scene.add(grp);
    return face;
  }

  /* outer wall: card i sits at -i steps, so walking forward meets 0, I, II ... in order */
  window.TAROT.cards.forEach(function (card, i) {
    var a = -i * STEP;
    var face = hang(a, R - 0.02, false, art("assets/images/cards/" + i + ".webp"), label(card, i));
    face.userData = { i: i, a: a };
    picks.push(face);
  });
  for (var k = 0; k < BACKS; k++) hang((k + 0.5) * Math.PI * 2 / BACKS, RIN + 0.02, true, backTex, null);

  /* ---------- camera poses: (th, r, yaw, y, pitch) ---------- */
  var WALK = small ? { r: 15.4, yaw: -0.42, y: 1.9, pitch: -0.1 } : { r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 };
  var FOCUS = small ? { r: R - 5.4, y: PY - 1.05, pitch: 0 } : { r: R - 4.5, y: PY - 0.52, pitch: 0 };
  function walkPose(th) { return { th: th, r: WALK.r, yaw: WALK.yaw, y: WALK.y, pitch: WALK.pitch }; }
  function focusPose(th) { return { th: th, r: FOCUS.r, yaw: Math.PI / 2, y: FOCUS.y, pitch: FOCUS.pitch }; }

  var dir = new T.Vector3();
  function place(p) {
    var c = Math.cos(p.th), s = Math.sin(p.th);
    camera.position.set(p.r * c, p.y, p.r * s);
    /* tangent (sin, 0, -cos) looks down the passage; normal (cos, 0, sin) faces the outer wall */
    dir.set(Math.cos(p.yaw) * s + Math.sin(p.yaw) * c, p.pitch, -Math.cos(p.yaw) * c + Math.sin(p.yaw) * s);
    camera.lookAt(camera.position.x + dir.x, camera.position.y + dir.y, camera.position.z + dir.z);
  }

  /* ---------- motion state ---------- */
  var target = D, pose = walkPose(D + 0.16), glide = null, focused = -1;
  pose.r -= 0.35;
  var GLIDE = reduce ? 0 : 950;
  var quart = function (t) { return 1 - Math.pow(1 - t, 4); };
  var quad = function (t) { return 1 - Math.pow(1 - t, 2); };
  var cubic = function (t) { return 1 - Math.pow(1 - t, 3); };
  var expo = function (t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); };

  function glideTo(to, ms, ease) {
    if (!ms) { pose = to; glide = null; return; }
    glide = { from: { th: pose.th, r: pose.r, yaw: pose.yaw, y: pose.y, pitch: pose.pitch }, to: to, t0: performance.now(), ms: ms, ease: ease };
  }
  function stepGlide(now) {
    var g = glide, t = Math.min(1, (now - g.t0) / g.ms), f = g.from, to = g.to;
    var a = g.ease ? g.ease(t) : null;
    function mix(k, e) { return f[k] + (to[k] - f[k]) * (a === null ? e(t) : a); }
    pose = { th: mix("th", quart), r: mix("r", cubic), yaw: mix("yaw", quad), y: mix("y", cubic), pitch: mix("pitch", cubic) };
    if (t >= 1) glide = null;
  }

  /* ---------- UI ---------- */
  var ui = {
    num: sec.querySelector("[data-hall-num]"), name: sec.querySelector("[data-hall-name]"), idx: sec.querySelector("[data-hall-i]"),
    hintA: sec.querySelector("[data-hint-a]"), hintB: sec.querySelector("[data-hint-b]"), pill: sec.querySelector("[data-hall-pill]")
  };
  var shown = -1;
  function nowShowing(i) {
    if (i === shown) return;
    shown = i;
    ui.num.textContent = window.TAROT.roman[i];
    ui.name.textContent = window.TAROT.cards[i].name;
    ui.idx.textContent = (i < 9 ? "0" : "") + (i + 1);
  }
  function hints(focus) {
    ui.hintA.textContent = focus ? "Click the card to open it" : "Scroll to walk the hall";
    ui.hintB.textContent = focus ? "Esc or click away to step back" : "Click a card to look closer";
  }

  function focusOn(i) {
    var a = picks[i].userData.a;
    a += Math.PI * 2 * Math.round((pose.th - a) / (Math.PI * 2));
    focused = i; nowShowing(i); hints(true);
    glideTo(focusPose(a), GLIDE);
  }
  function stepBack() {
    if (focused < 0) return;
    focused = -1; hints(false); ui.pill.classList.remove("is-on");
    glideTo(walkPose(target), GLIDE);
  }

  /* ---------- scroll walks the hall ---------- */
  var st = ScrollTrigger.create({
    trigger: sec, start: "top top", end: "+=" + N * 45 + "%", pin: true, pinSpacing: true,
    onUpdate: function (self) {
      target = D - self.progress * (N - 1) * STEP;
      if (focused >= 0) stepBack();
    }
  });

  function cardAt(i) {
    i = Math.max(0, Math.min(N - 1, i));
    window.scrollTo({ top: st.start + (st.end - st.start) * i / (N - 1), behavior: reduce ? "auto" : "smooth" });
  }
  sec.querySelector("[data-hall-prev]").addEventListener("click", function () { cardAt(shown - 1); });
  sec.querySelector("[data-hall-next]").addEventListener("click", function () { cardAt(shown + 1); });
  doc.addEventListener("keydown", function (e) { if (e.key === "Escape") stepBack(); });

  /* ---------- pointer: hover, pill and click ---------- */
  var ray = new T.Raycaster(), pt = new T.Vector2(), down = null;
  function hit(e) {
    var r = canvas.getBoundingClientRect();
    pt.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pt, camera);
    var h = ray.intersectObjects(picks, false)[0];
    return h ? h.object.userData.i : -1;
  }
  canvas.addEventListener("pointermove", function (e) {
    var i = hit(e);
    canvas.classList.toggle("is-hover", i >= 0);
    var on = focused >= 0 && i === focused && !glide;
    ui.pill.classList.toggle("is-on", on);
    if (on) ui.pill.style.transform = "translate(" + (e.clientX + 14) + "px," + (e.clientY + 14) + "px)";
  });
  canvas.addEventListener("pointerleave", function () { ui.pill.classList.remove("is-on"); canvas.classList.remove("is-hover"); });
  canvas.addEventListener("pointerdown", function (e) { down = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener("pointerup", function (e) {
    if (!down || Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) > 6) { down = null; return; }
    down = null;
    var i = hit(e);
    if (i < 0) stepBack();
    else if (i === focused) window.location.href = "card.html?n=" + i;
    else focusOn(i);
  });

  /* ---------- size, loop and entrance ---------- */
  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w >= h ? 56 : 70;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  var last = performance.now(), live = false;
  function tick() {
    var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (glide) stepGlide(now);
    else if (focused < 0) {
      pose.th += (target - pose.th) * (reduce ? 1 : 1 - Math.exp(-dt / 0.36));
      pose.r = WALK.r; pose.yaw = WALK.yaw; pose.y = WALK.y; pose.pitch = WALK.pitch;
    }
    if (focused < 0) nowShowing(Math.max(0, Math.min(N - 1, Math.round((D - pose.th) / STEP))));
    place(pose);
    renderer.render(scene, camera);
  }
  /* only draw while the hall is on screen; the header turns light while the hall sits under it */
  var dark = false;
  function frame() {
    var r = sec.getBoundingClientRect(), under = r.top <= 30 && r.bottom >= 30;
    if (under !== dark) { dark = under; body.classList.toggle("on-dark", under); }
    if (live) tick();
  }
  new IntersectionObserver(function (list) {
    var on = list[0].isIntersecting;
    if (on && !live) last = performance.now();
    live = on;
  }).observe(sec);
  gsap.ticker.add(frame);

  var started = false;
  function ready() {
    if (started) return;
    started = true;
    sec.classList.add("is-ready");
    glideTo(walkPose(target), reduce ? 0 : 1400, expo);
  }
  setTimeout(ready, 4000);
  place(pose); renderer.render(scene, camera);
})();
