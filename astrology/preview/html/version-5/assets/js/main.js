/* ============================================================
   Astrology — main.js  (Fixed + Upgraded)
   Fixes: reveal class (.revealed), global particle canvas,
          score bars, chat, compatibility
   ============================================================ */

'use strict';

/* ══════════════════════════════════════════════════════════
   1. GLOBAL PARTICLE CANVAS
   Persists fixed behind the entire page — not just the hero.
   Uses a separate, lighter particle system for performance.
   ══════════════════════════════════════════════════════════ */
const initGlobalParticles = () => {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, stars = [], shootingStars = [], nebulae = [], pulseRings = [], sparkles = [];
  let constellationEdges = [];

  /* ═══════════════════════════════════════
     HELPER — draw a 4-pointed star shape
  ═══════════════════════════════════════ */
  const draw4Star = (cx, cy, OR, IR, rot, color, alpha, blur) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle   = color;
    if (blur > 0) { ctx.shadowColor = color; ctx.shadowBlur = blur; }
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? OR : IR;
      i === 0 ? ctx.moveTo(Math.cos(a)*r, Math.sin(a)*r)
              : ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const PALETTES = [
    { fill:'#ffffff', glow:'#c8d8ff' },
    { fill:'#e8e0ff', glow:'#7c52ff' },
    { fill:'#fff8d0', glow:'#d4a843' },
    { fill:'#c8f0ff', glow:'#00d4c8' },
    { fill:'#ffe8f8', glow:'#ff4fa7' },
  ];
  const SHOOT_PAL = [[255,255,255],[200,218,255],[220,200,255],[255,240,190],[255,220,180]];

  /* ═══════════════════════════════════════
     BUILD SCENE
  ═══════════════════════════════════════ */
  const resize = () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    buildScene();
  };

  const buildScene = () => {
    nebulae = [
      { x:W*0.12, y:H*0.20, r:W*0.36, color:'rgba(124,82,255,0.055)' },
      { x:W*0.85, y:H*0.52, r:W*0.28, color:'rgba(0,212,200,0.042)'  },
      { x:W*0.50, y:H*0.88, r:W*0.26, color:'rgba(212,168,67,0.034)' },
      { x:W*0.68, y:H*0.08, r:W*0.22, color:'rgba(255,79,167,0.026)' },
      { x:W*0.30, y:H*0.65, r:W*0.18, color:'rgba(0,180,255,0.022)'  },
    ];

    /* ── Star field ── */
    stars = [];
    const count = Math.min(Math.floor(W * H / 3200), 260);
    for (let i = 0; i < count; i++) {
      const tier = Math.random();
      const OR   = tier > 0.88 ? Math.random()*3.8+3.0
                 : tier > 0.55 ? Math.random()*2.2+1.4
                                : Math.random()*1.3+0.5;
      const pal  = PALETTES[Math.floor(Math.random()*PALETTES.length)];
      stars.push({
        x: Math.random()*W, y: Math.random()*H,
        OR, IR: OR*(tier>0.88?0.27:0.32),
        rotation: Math.random()*Math.PI/4,
        rotSpeed: (Math.random()-0.5)*0.004,
        alpha: tier>0.88 ? Math.random()*0.35+0.55 : tier>0.55 ? Math.random()*0.30+0.28 : Math.random()*0.22+0.10,
        floatAmp: Math.random()*0.18+0.04,
        floatFreq: Math.random()*0.55+0.18,
        floatPh: Math.random()*Math.PI*2,
        fill: pal.fill, glow: pal.glow,
        blur: tier>0.88 ? OR*3.8 : tier>0.55 ? OR*2.2 : 0,
        vx: (Math.random()-0.5)*0.11,
        vy: (Math.random()-0.5)*0.07,
        tier,
        /* pulse ring probability for big stars */
        canPulse: tier > 0.88 && Math.random() > 0.5,
        nextPulse: Math.random()*300+200,
        pulseFrame: 0,
      });
    }

    /* ── Constellation edges — connect nearby large stars ── */
    buildConstellations();
  };

  /* pick ~8 big stars and connect neighbours within range */
  const buildConstellations = () => {
    constellationEdges = [];
    const big = stars.filter(s => s.tier > 0.88);
    const maxDist = Math.min(W, H) * 0.22;
    for (let i = 0; i < big.length; i++) {
      for (let j = i+1; j < big.length; j++) {
        const dx = big[i].x - big[j].x;
        const dy = big[i].y - big[j].y;
        if (Math.sqrt(dx*dx+dy*dy) < maxDist) {
          constellationEdges.push({ a: big[i], b: big[j] });
          if (constellationEdges.length > 18) return; // cap
        }
      }
    }
  };

  /* ═══════════════════════════════════════
     SHOOTING STARS
  ═══════════════════════════════════════ */
  const spawnShooter = (burst = false) => {
    const [r,g,b] = SHOOT_PAL[Math.floor(Math.random()*SHOOT_PAL.length)];
    const ang  = (Math.random()*30+6)*Math.PI/180;
    const spd  = burst ? Math.random()*18+14 : Math.random()*12+7;
    shootingStars.push({
      x: Math.random()*W, y: Math.random()*H*0.5,
      vx: Math.cos(ang)*spd, vy: Math.sin(ang)*spd,
      r, g, b,
      alpha:0, maxAlpha: burst ? Math.random()*0.7+0.5 : Math.random()*0.9+0.4,
      fadeIn:true, trail:[], trailLen: burst ? Math.floor(Math.random()*18+14) : Math.floor(Math.random()*32+20),
      width: burst ? Math.random()*1.0+0.7 : Math.random()*1.5+0.9,
    });
  };

  const drawShooter = (s) => {
    if (s.trail.length < 2) return;
    const n = s.trail.length;
    for (let i = 1; i < n; i++) {
      const p = i/n;
      ctx.save();
      ctx.globalAlpha = s.alpha * p*p;
      ctx.strokeStyle = `rgb(${s.r},${s.g},${s.b})`;
      ctx.lineWidth   = s.width*(0.2+0.8*p);
      ctx.lineCap     = 'round';
      ctx.shadowColor = `rgb(${s.r},${s.g},${s.b})`;
      ctx.shadowBlur  = 14*p;
      ctx.beginPath();
      ctx.moveTo(s.trail[i-1].x, s.trail[i-1].y);
      ctx.lineTo(s.trail[i].x,   s.trail[i].y);
      ctx.stroke();
      ctx.restore();
    }
    const head = s.trail[n-1];
    draw4Star(head.x, head.y, s.width*2.4, s.width*0.7, Math.PI/4,
              `rgb(${s.r},${s.g},${s.b})`, s.alpha, 18);
  };

  /* ═══════════════════════════════════════
     SPARKLE BURSTS — random pop at any position
  ═══════════════════════════════════════ */
  const spawnSparkle = () => {
    const pal  = PALETTES[Math.floor(Math.random()*PALETTES.length)];
    const arms = Math.floor(Math.random()*3)+5; // 5-7 arms
    const rays = [];
    for (let i=0; i<arms; i++) {
      const ang = (i/arms)*Math.PI*2 + Math.random()*0.4;
      const len = Math.random()*38+18;
      rays.push({ ang, len, speed: Math.random()*0.8+0.5 });
    }
    sparkles.push({
      x: Math.random()*W, y: Math.random()*H,
      alpha:0, maxAlpha: Math.random()*0.65+0.25,
      fadeIn:true, life:0, maxLife: Math.floor(Math.random()*55+35),
      fill:pal.fill, glow:pal.glow, rays,
      size: Math.random()*3+2,
    });
  };

  const drawSparkle = (s) => {
    ctx.save();
    ctx.translate(s.x, s.y);
    /* central star */
    draw4Star(0, 0, s.size*1.6, s.size*0.45, s.life*0.03, s.fill, s.alpha, s.size*5);
    /* radiating rays */
    s.rays.forEach(ray => {
      const curLen = ray.len * Math.min(1, s.life/12) * (1 - Math.max(0,(s.life-s.maxLife*0.6)/(s.maxLife*0.4)));
      ctx.save();
      ctx.globalAlpha = s.alpha*0.55;
      ctx.strokeStyle = s.glow;
      ctx.lineWidth   = 0.9;
      ctx.lineCap     = 'round';
      ctx.shadowColor = s.glow;
      ctx.shadowBlur  = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ray.ang)*curLen, Math.sin(ray.ang)*curLen);
      ctx.stroke();
      /* tiny star at tip */
      draw4Star(Math.cos(ray.ang)*curLen, Math.sin(ray.ang)*curLen,
                s.size*0.55, s.size*0.18, ray.ang, s.fill, s.alpha*0.7, 4);
      ctx.restore();
    });
    ctx.restore();
  };

  /* ═══════════════════════════════════════
     PULSE RINGS — expand from bright stars
  ═══════════════════════════════════════ */
  const spawnPulse = (x, y, color) => {
    pulseRings.push({ x, y, r:0, maxR: Math.random()*90+50, alpha:0.55, color });
  };

  const drawPulse = (p) => {
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.strokeStyle = p.color;
    ctx.lineWidth   = 1.0;
    ctx.shadowColor = p.color;
    ctx.shadowBlur  = 10;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
    ctx.stroke();
    ctx.restore();
  };

  /* ═══════════════════════════════════════
     TIMERS
  ═══════════════════════════════════════ */
  let t=0, frame=0, lastRAF;
let nextShoot   = Math.floor(Math.random()*40+20); // more frequent);
  let nextBurst   = Math.floor(Math.random()*400+300); // meteor shower burst
  let nextSparkle = Math.floor(Math.random()*120+60);

  /* ═══════════════════════════════════════
     MAIN DRAW LOOP
  ═══════════════════════════════════════ */
  const draw = () => {
    ctx.clearRect(0, 0, W, H);

    /* — Nebulae — */
    nebulae.forEach(n => {
      const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
      g.addColorStop(0, n.color); g.addColorStop(1,'transparent');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI*2); ctx.fill();
    });

    t += 0.012; frame++;

    /* — Constellation lines — */
    constellationEdges.forEach(e => {
      const aA = Math.max(0.04, Math.min(1, e.a.alpha + e.a.floatAmp*Math.sin(t*e.a.floatFreq+e.a.floatPh)));
      const aB = Math.max(0.04, Math.min(1, e.b.alpha + e.b.floatAmp*Math.sin(t*e.b.floatFreq+e.b.floatPh)));
      const lineAlpha = Math.min(aA, aB) * 0.14;
      const grad = ctx.createLinearGradient(e.a.x, e.a.y, e.b.x, e.b.y);
      grad.addColorStop(0, e.a.fill);
      grad.addColorStop(1, e.b.fill);
      ctx.save();
      ctx.globalAlpha = lineAlpha;
      ctx.strokeStyle = grad;
      ctx.lineWidth   = 0.6;
      ctx.beginPath();
      ctx.moveTo(e.a.x, e.a.y);
      ctx.lineTo(e.b.x, e.b.y);
      ctx.stroke();
      ctx.restore();
    });

    /* — Star field — */
    stars.forEach(s => {
      const drift = s.floatAmp*Math.sin(t*s.floatFreq+s.floatPh);
      const a     = Math.max(0.04, Math.min(1, s.alpha+drift));
      s.x += s.vx; s.y += s.vy;
      s.rotation += s.rotSpeed;
      if (s.x < -10)  s.x = W+10;
      if (s.x > W+10) s.x = -10;
      if (s.y < -10)  s.y = H+10;
      if (s.y > H+10) s.y = -10;
      draw4Star(s.x, s.y, s.OR, s.IR, s.rotation, s.fill, a, s.blur);

      /* pulse ring trigger for big stars */
      if (s.canPulse) {
        s.pulseFrame++;
        if (s.pulseFrame >= s.nextPulse) {
          spawnPulse(s.x, s.y, s.glow);
          s.pulseFrame = 0;
          s.nextPulse  = Math.random()*400+250;
        }
      }
    });

    /* — Pulse rings — */
    pulseRings = pulseRings.filter(p => {
      p.r     += 1.4;
      p.alpha -= 0.55 / (p.maxR / 1.4);
      if (p.alpha > 0.008) { drawPulse(p); return true; }
      return false;
    });

    /* — Sparkle bursts — */
    if (frame >= nextSparkle) {
      spawnSparkle();
      nextSparkle = frame + Math.floor(Math.random()*150+80);
    }
    sparkles = sparkles.filter(s => {
      s.life++;
      if (s.fadeIn) {
        s.alpha += s.maxAlpha/8;
        if (s.alpha >= s.maxAlpha) { s.alpha=s.maxAlpha; s.fadeIn=false; }
      } else {
        s.alpha -= s.maxAlpha/20;
      }
      drawSparkle(s);
      return s.alpha > 0.01 && s.life < s.maxLife+10;
    });

    /* — Shooting stars — */
    if (frame >= nextShoot) {
      spawnShooter();
      nextShoot = frame + Math.floor(Math.random()*170+75);
    }
    /* — Meteor shower burst — */
    if (frame >= nextBurst) {
      const burst = Math.floor(Math.random()*4+3);
      for (let i=0; i<burst; i++) setTimeout(()=>spawnShooter(true), i*120);
      nextBurst = frame + Math.floor(Math.random()*600+400);
    }

    shootingStars = shootingStars.filter(s => {
      if (s.fadeIn) {
        s.alpha += s.maxAlpha/10;
        if (s.alpha>=s.maxAlpha){s.alpha=s.maxAlpha;s.fadeIn=false;}
      } else {
        s.alpha -= s.maxAlpha/26;
      }
      s.trail.push({x:s.x,y:s.y});
      if (s.trail.length>s.trailLen) s.trail.shift();
      s.x += s.vx; s.y += s.vy;
      drawShooter(s);
      return s.alpha>0.01 && s.x<W+350 && s.y<H+350;
    });

    lastRAF = requestAnimationFrame(draw);
  };
  

  window.addEventListener('resize', () => {
    cancelAnimationFrame(lastRAF); resize(); draw();
  }, { passive: true });

  resize();
  draw();
};
const spawnShooter = (burst = false) => {
  const [r,g,b] = SHOOT_PAL[Math.floor(Math.random()*SHOOT_PAL.length)];

  const fromLeft = Math.random() < 0.5; // decide side

  const angBase = (Math.random()*20+10)*Math.PI/180; // 10°–30°
  const ang  = fromLeft ? angBase : Math.PI - angBase;

  const spd  = burst ? Math.random()*18+14 : Math.random()*12+7;

  shootingStars.push({
    x: fromLeft ? -50 : W + 50, // outside screen
    y: Math.random()*H*0.6,

    vx: Math.cos(ang)*spd,
    vy: Math.sin(ang)*spd,

    r, g, b,
    alpha:0,
    maxAlpha: burst ? Math.random()*0.7+0.5 : Math.random()*0.9+0.4,
    fadeIn:true,

    trail:[],
    trailLen: burst ? Math.floor(Math.random()*18+14) : Math.floor(Math.random()*32+20),

    width: burst ? Math.random()*1.0+0.7 : Math.random()*1.5+0.9,
  });
};
/* ══════════════════════════════════════════════════════════
   2. HERO STARFIELD (hero-specific, denser)
   ══════════════════════════════════════════════════════════ */
const initStarfield = () => {
  const canvas = document.getElementById('starfield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, stars = [], nebulae = [];
  let mouseX = 0, mouseY = 0;

  const resize = () => {
    W = canvas.width  = canvas.offsetWidth  || window.innerWidth;
    H = canvas.height = canvas.offsetHeight || window.innerHeight;
    buildStars();
  };

  const buildStars = () => {
    stars = [];
    const count = Math.floor((W * H) / 1600);
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 1.6 + 0.2,
        alpha: Math.random() * 0.75 + 0.2,
        speed: Math.random() * 0.4 + 0.05,
        phase: Math.random() * Math.PI * 2,
        color: ['#ffffff','#c9d8ff','#ffd9c9','#d4c9ff'][Math.floor(Math.random()*4)],
        parallax: Math.random() * 0.8 + 0.2,
      });
    }
    nebulae = [
      { x: W * 0.25, y: H * 0.3,  r: 300, color: 'rgba(124,82,255,0.07)' },
      { x: W * 0.75, y: H * 0.6,  r: 260, color: 'rgba(0,212,200,0.055)' },
      { x: W * 0.5,  y: H * 0.15, r: 200, color: 'rgba(212,168,67,0.045)' },
    ];
  };

  document.addEventListener('mousemove', e => {
    mouseX = (e.clientX / W - 0.5) * 2;
    mouseY = (e.clientY / H - 0.5) * 2;
  }, { passive: true });

  let t = 0;
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    nebulae.forEach(n => {
      const grd = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
      grd.addColorStop(0, n.color); grd.addColorStop(1, 'transparent');
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI*2); ctx.fill();
    });
    t += 0.008;
    stars.forEach(s => {
      const ox = -mouseX * 20 * s.parallax;
      const oy = -mouseY * 20 * s.parallax;
      const twinkle = 0.5 + 0.5 * Math.sin(t * s.speed * 3 + s.phase);
      ctx.save();
      ctx.globalAlpha = s.alpha * (0.6 + 0.4 * twinkle);
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color; ctx.shadowBlur = s.r > 1 ? 5 : 0;
      ctx.beginPath(); ctx.arc(s.x + ox, s.y + oy, s.r * (0.85 + 0.15 * twinkle), 0, Math.PI*2); ctx.fill();
      ctx.restore();
    });
    requestAnimationFrame(draw);
  };

  window.addEventListener('resize', resize, { passive: true });
  resize(); draw();
};

/* ══════════════════════════════════════════════════════════
   3. CUSTOM CURSOR
   ══════════════════════════════════════════════════════════ */
const initCursor = () => {
  const dot  = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  if (!dot || !ring) return;

  let mx = -100, my = -100, rx = -100, ry = -100;

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  const tick = () => {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    dot.style.left  = mx + 'px'; dot.style.top   = my + 'px';
    ring.style.left = rx + 'px'; ring.style.top  = ry + 'px';
    requestAnimationFrame(tick);
  };
  tick();

  document.querySelectorAll('a, button, .feature-card, .horo-card, .tarot-card, select, input, textarea, [data-hover]')
    .forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
};

/* ══════════════════════════════════════════════════════════
   4. PARALLAX — hero planets
   ══════════════════════════════════════════════════════════ */
const initParallax = () => {
  const planets = document.querySelectorAll('.planet');
  if (!planets.length) return;
  document.addEventListener('mousemove', e => {
    const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx, dy = (e.clientY - cy) / cy;
    planets.forEach((p, i) => {
      const depth = (i + 1) * 18;
      p.style.transform = `translate(${dx * depth}px, ${dy * depth}px)`;
    });
  }, { passive: true });
};

/* ══════════════════════════════════════════════════════════
   5. NAVBAR SCROLL
   ══════════════════════════════════════════════════════════ */
const initNavbar = () => {
  const nav = document.querySelector('.navbar');
  if (!nav) return;
  window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 60), { passive: true });
};

/* ══════════════════════════════════════════════════════════
   6. MOBILE MENU
   ══════════════════════════════════════════════════════════ */
const initMobileMenu = () => {
  const ham   = document.querySelector('.nav-hamburger');
  const links = document.querySelector('.nav-links');
  if (!ham || !links) return;
  ham.addEventListener('click', () => {
    const open = links.style.display === 'flex';
    links.style.cssText = open
      ? ''
      : 'display:flex;flex-direction:column;position:absolute;top:var(--nav-h);left:0;right:0;background:rgba(3,2,12,0.97);backdrop-filter:blur(24px);padding:20px 5%;border-bottom:1px solid rgba(255,255,255,0.06);gap:18px;z-index:999;';
  });
};

/* ══════════════════════════════════════════════════════════
   7. SCROLL REVEAL — FIXED
   Adds .revealed class. CSS file has matching .reveal.revealed rule.
   ══════════════════════════════════════════════════════════ */
const initScrollReveal = () => {
  const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el    = entry.target;
        const delay = parseFloat(el.dataset.delay || '0');
        setTimeout(() => el.classList.add('revealed'), delay);
        io.unobserve(el);
      }
    });
  }, { threshold: 0.10 });
  els.forEach(el => io.observe(el));
};

/* ══════════════════════════════════════════════════════════
   8. STAGGER REVEAL — FIXED
   ══════════════════════════════════════════════════════════ */
const initStaggerReveal = () => {
  document.querySelectorAll('[data-stagger]').forEach(parent => {
    const children = [...parent.children];
    // Add reveal class to each child
    children.forEach(c => c.classList.add('reveal'));

    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        children.forEach((child, i) => {
          setTimeout(() => child.classList.add('revealed'), i * 90);
        });
        io.disconnect();
      }
    }, { threshold: 0.08 });
    io.observe(parent);
  });
};

/* ══════════════════════════════════════════════════════════
   9. SCORE BARS — uses data-width attribute
   ══════════════════════════════════════════════════════════ */
const initScoreBars = () => {
  const bars = document.querySelectorAll('.score-fill');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const target = e.target.dataset.width || '70%';
        // Small delay so CSS transition fires after paint
        requestAnimationFrame(() => {
          requestAnimationFrame(() => { e.target.style.width = target; });
        });
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });
  bars.forEach(b => { b.style.width = '0%'; io.observe(b); });
};

/* ══════════════════════════════════════════════════════════
   10. HOROSCOPE TABS
   ══════════════════════════════════════════════════════════ */
const initHoroscopeTabs = () => {
  const tabs = document.querySelectorAll('.h-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
    });
  });
};

/* ══════════════════════════════════════════════════════════
   11. TAROT
   ══════════════════════════════════════════════════════════ */
const initTarot = () => {
  const cards     = document.querySelectorAll('.tarot-card');
  const revealBtn = document.getElementById('tarot-reveal-btn');
  let allRevealed = false;

  // Click individual card to flip
  cards.forEach(card => {
    card.addEventListener('click', () => card.classList.toggle('flipped'));
  });

  // Reveal all / reset
  if (revealBtn) {
    revealBtn.addEventListener('click', () => {
      allRevealed = !allRevealed;
      cards.forEach((card, i) => {
        setTimeout(() => {
          card.classList.toggle('flipped', allRevealed);
        }, i * 150);
      });
      revealBtn.textContent = allRevealed ? '↩ Reset Cards' : '✦ Reveal All Cards';
    });
  }
};

/* ══════════════════════════════════════════════════════════
   12. COMPATIBILITY
   ══════════════════════════════════════════════════════════ */
const initCompatibility = () => {
  const s1 = document.getElementById('sign-1');
  const s2 = document.getElementById('sign-2');
  const btn    = document.getElementById('compat-btn');
  const result = document.getElementById('compat-result');
  const pct    = document.getElementById('compat-pct');
  const lbl    = document.getElementById('compat-label');
  const arc    = document.getElementById('compat-arc-path');
  if (!s1 || !s2 || !btn) return;

  const matrix = {
    Aries:{Aries:88,Taurus:60,Gemini:82,Cancer:55,Leo:95,Virgo:58,Libra:72,Scorpio:65,Sagittarius:91,Capricorn:50,Aquarius:78,Pisces:63},
    Taurus:{Aries:60,Taurus:90,Gemini:55,Cancer:85,Leo:68,Virgo:92,Libra:75,Scorpio:82,Sagittarius:50,Capricorn:88,Aquarius:45,Pisces:80},
    Gemini:{Aries:82,Taurus:55,Gemini:85,Cancer:60,Leo:88,Virgo:62,Libra:95,Scorpio:55,Sagittarius:80,Capricorn:48,Aquarius:90,Pisces:52},
    Cancer:{Aries:55,Taurus:85,Gemini:60,Cancer:88,Leo:65,Virgo:80,Libra:58,Scorpio:92,Sagittarius:48,Capricorn:72,Aquarius:42,Pisces:95},
    Leo:{Aries:95,Taurus:68,Gemini:88,Cancer:65,Leo:85,Virgo:60,Libra:90,Scorpio:62,Sagittarius:92,Capricorn:55,Aquarius:78,Pisces:60},
    Virgo:{Aries:58,Taurus:92,Gemini:62,Cancer:80,Leo:60,Virgo:88,Libra:65,Scorpio:85,Sagittarius:52,Capricorn:90,Aquarius:50,Pisces:78},
    Libra:{Aries:72,Taurus:75,Gemini:95,Cancer:58,Leo:90,Virgo:65,Libra:85,Scorpio:68,Sagittarius:82,Capricorn:60,Aquarius:92,Pisces:62},
    Scorpio:{Aries:65,Taurus:82,Gemini:55,Cancer:92,Leo:62,Virgo:85,Libra:68,Scorpio:88,Sagittarius:55,Capricorn:80,Aquarius:48,Pisces:90},
    Sagittarius:{Aries:91,Taurus:50,Gemini:80,Cancer:48,Leo:92,Virgo:52,Libra:82,Scorpio:55,Sagittarius:88,Capricorn:52,Aquarius:85,Pisces:55},
    Capricorn:{Aries:50,Taurus:88,Gemini:48,Cancer:72,Leo:55,Virgo:90,Libra:60,Scorpio:80,Sagittarius:52,Capricorn:90,Aquarius:65,Pisces:75},
    Aquarius:{Aries:78,Taurus:45,Gemini:90,Cancer:42,Leo:78,Virgo:50,Libra:92,Scorpio:48,Sagittarius:85,Capricorn:65,Aquarius:88,Pisces:58},
    Pisces:{Aries:63,Taurus:80,Gemini:52,Cancer:95,Leo:60,Virgo:78,Libra:62,Scorpio:90,Sagittarius:55,Capricorn:75,Aquarius:58,Pisces:88},
  };
  const labels = ['Cosmic Twins ✦','Soul Flame ✦','Star Crossed','Destined Union ✦','Magnetic Bond','Sacred Balance','Passionate Fire','Divine Connection ✦'];

  // Zodiac icon updates on select change
  const signGlyphs = {Aries:'♈',Taurus:'♉',Gemini:'♊',Cancer:'♋',Leo:'♌',Virgo:'♍',Libra:'♎',Scorpio:'♏',Sagittarius:'♐',Capricorn:'♑',Aquarius:'♒',Pisces:'♓'};
  const ic1 = document.getElementById('icon-1');
  const ic2 = document.getElementById('icon-2');
  if (s1 && ic1) s1.addEventListener('change', () => { ic1.textContent = signGlyphs[s1.value] || '☿'; });
  if (s2 && ic2) s2.addEventListener('change', () => { ic2.textContent = signGlyphs[s2.value] || '☿'; });

  btn.addEventListener('click', () => {
    const v1 = s1.value, v2 = s2.value;
    if (!v1 || !v2) return;
    const score = (matrix[v1] && matrix[v1][v2]) || 75;
    const label = labels[Math.floor(score / 13)] || labels[labels.length - 1];

    if (pct) {
      pct.textContent = '0%';
      let curr = 0;
      const iv = setInterval(() => {
        curr += 2; if (curr >= score) { curr = score; clearInterval(iv); }
        pct.textContent = curr + '%';
      }, 20);
    }
    if (lbl) lbl.textContent = label;
    if (result) result.classList.add('visible');
    if (arc) {
      const circ = 352; // full circle r=56
      arc.style.strokeDasharray  = circ;
      arc.style.strokeDashoffset = circ * (1 - score / 100);
    }
    // Animate dimension bars
    setTimeout(() => {
      const vary = (b, d) => Math.min(97, Math.max(22, b + d));
      const r = () => Math.floor(Math.random() * 14) - 7;
      [['cb-love',r()],['cb-trust',r()],['cb-passion',r()],['cb-harmony',r()]].forEach(([id,off]) => {
        const el = document.getElementById(id);
        if (el) el.style.width = vary(score, off) + '%';
      });
    }, 400);
  });
};

/* ══════════════════════════════════════════════════════════
   13. AI CHAT
   ══════════════════════════════════════════════════════════ */
const initChat = () => {
  const input   = document.getElementById('chat-input');
  const btn     = document.getElementById('chat-send');
  const chatWin = document.getElementById('chat-window');
  if (!input || !btn || !chatWin) return;

  const responses = [
    "The stars reveal a powerful alignment in your chart today. Jupiter's influence suggests expansion and growth await you.",
    "Mercury is in a favourable position for communication. This is an ideal time to express your deepest truths.",
    "Your ruling planet forms a trine with Venus, indicating harmony in relationships and creative endeavours.",
    "The cosmic energies surrounding you speak of transformation. Embrace the changes coming your way.",
    "Saturn's lessons are profound but purposeful. Trust the process — what feels like restriction is divine redirection.",
    "A lunar eclipse in your sign illuminates hidden truths. Pay attention to your intuition this week.",
    "The universe conspires in your favour. Manifest your deepest desires with intention and belief.",
    "Your natal chart shows remarkable resilience. The challenges you face are forging an extraordinary soul.",
  ];

  const addMsg = (text, isUser) => {
    const row    = document.createElement('div');
    row.className = `chat-message ${isUser ? 'user' : 'ai'}`;
    const av     = document.createElement('div');
    av.className  = `chat-avatar ${isUser ? 'user-avatar' : 'ai-avatar'}`;
    av.textContent = isUser ? '✦' : '★';
    const bub    = document.createElement('div');
    bub.className  = `chat-bubble ${isUser ? 'user-bubble' : 'ai-bubble'}`;
    bub.textContent = text;
    row.appendChild(av); row.appendChild(bub);
    chatWin.appendChild(row);
    chatWin.scrollTop = chatWin.scrollHeight;
  };

  const send = () => {
    const text = input.value.trim();
    if (!text) return;
    addMsg(text, true);
    input.value = '';
    setTimeout(() => addMsg(responses[Math.floor(Math.random() * responses.length)], false), 900 + Math.random() * 400);
  };

  btn.addEventListener('click', send);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
};

/* ══════════════════════════════════════════════════════════
   14. SMOOTH ANCHOR LINKS
   ══════════════════════════════════════════════════════════ */
const initPageLinks = () => {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
    });
  });
};

/* ══════════════════════════════════════════════════════════
   BOOT
   ══════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initGlobalParticles();  // ← NEW: full-page persistent canvas
  initStarfield();        // Hero-specific denser layer
  initCursor();
  initParallax();
  initNavbar();
  initMobileMenu();
  initScrollReveal();     // FIXED: adds .revealed
  initStaggerReveal();    // FIXED: adds .revealed to children
  initScoreBars();
  initHoroscopeTabs();
  initTarot();
  initCompatibility();
  initChat();
  initPageLinks();
});


/* ════════════════════════════════════════════════════════════
   PAGE: HOROSCOPE — Filter
   ════════════════════════════════════════════════════════════ */
const initHoroscopeFilter = () => {
  const btns = document.querySelectorAll('.sign-filter-btn');
  if (!btns.length) return;
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.sign;
      document.querySelectorAll('.full-horo-card').forEach(card => {
        card.style.display = (filter === 'all' || card.dataset.element === filter) ? '' : 'none';
      });
    });
  });
  // Animate energy bars on scroll
  const bars = document.querySelectorAll('.horo-ebar-fill');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.width = e.target.dataset.w || '0%';
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });
  bars.forEach(b => { b.style.width = '0'; io.observe(b); });
};

/* ════════════════════════════════════════════════════════════
   PAGE: KUNDLI — Canvas & Form
   ════════════════════════════════════════════════════════════ */
const initKundli = () => {
  const canvas = document.getElementById('kundli-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const cx = W / 2, cy = H / 2;

  const drawChart = (planets = []) => {
    ctx.clearRect(0, 0, W, H);
    const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx);
    bg.addColorStop(0, 'rgba(13,11,30,0.95)');
    bg.addColorStop(1, 'rgba(4,3,10,0.98)');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    const pad = 18, s = (W - pad * 2) / 4;
    ctx.strokeStyle = 'rgba(201,168,67,0.28)'; ctx.lineWidth = 1;
    for (let r = 0; r <= 4; r++) { ctx.beginPath(); ctx.moveTo(pad, pad + r*s); ctx.lineTo(W-pad, pad + r*s); ctx.stroke(); }
    for (let c = 0; c <= 4; c++) { ctx.beginPath(); ctx.moveTo(pad + c*s, pad); ctx.lineTo(pad + c*s, H-pad); ctx.stroke(); }

    ctx.fillStyle = 'rgba(124,82,255,0.1)';
    ctx.fillRect(pad+s, pad+s, s*2, s*2);
    ctx.strokeStyle = 'rgba(124,82,255,0.22)';
    ctx.strokeRect(pad+s, pad+s, s*2, s*2);

    // Diagonal lines in corners
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    [[0,0],[3,0],[0,3],[3,3]].forEach(([c,r]) => {
      ctx.beginPath(); ctx.moveTo(pad+c*s, pad+r*s); ctx.lineTo(pad+c*s+s, pad+r*s+s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad+c*s+s, pad+r*s); ctx.lineTo(pad+c*s, pad+r*s+s); ctx.stroke();
    });

    ctx.fillStyle = 'rgba(212,168,67,0.4)';
    ctx.font = '500 13px Cinzel, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Astrology', cx, cy - 10);
    ctx.font = '11px Outfit, sans-serif'; ctx.fillStyle = 'rgba(242,236,255,0.22)';
    ctx.fillText('Kundli Chart', cx, cy + 10);

    const hPos = [[0,0],[1,0],[2,0],[3,0],[3,1],[3,2],[3,3],[2,3],[1,3],[0,3],[0,2],[0,1]];
    const hNums = [12,1,2,3,4,5,6,7,8,9,10,11];
    ctx.fillStyle = 'rgba(212,168,67,0.45)'; ctx.font = '10px Outfit,sans-serif';
    hPos.forEach(([c,r], i) => ctx.fillText(hNums[i], pad+c*s+s/2, pad+r*s+s/2));

    // Draw planets if provided
    if (planets.length) {
      ctx.fillStyle = 'rgba(0,212,200,0.85)'; ctx.font = 'bold 10px Outfit,sans-serif';
      planets.forEach((p, i) => {
        const [c, r] = hPos[((p.house - 1) % 12)];
        const offset = (i % 4) * 14;
        ctx.fillText(p.symbol, pad+c*s+s/2 + (offset - 20), pad+r*s+s/2 + 14);
      });
    }
  };
  drawChart();

  const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  const PLANETS_DEF = [
    {name:'Sun',symbol:'☉'},   {name:'Moon',symbol:'☽'},
    {name:'Mars',symbol:'♂'},  {name:'Mercury',symbol:'☿'},
    {name:'Venus',symbol:'♀'}, {name:'Jupiter',symbol:'♃'},
    {name:'Saturn',symbol:'♄'},{name:'Rahu',symbol:'☊'},
    {name:'Ketu',symbol:'☋'},
  ];

  const btn = document.getElementById('generate-kundli');
  if (btn) {
    btn.addEventListener('click', () => {
      const dob = document.getElementById('dob')?.value;
      if (!dob) { alert('Please enter your date of birth'); return; }

      // Generate deterministic but varied placements from DOB
      const seed = dob.replace(/-/g,'').split('').reduce((a,c) => a + c.charCodeAt(0), 0);
      const planetData = PLANETS_DEF.map((p, i) => ({
        name: p.name, symbol: p.symbol,
        sign: SIGNS[(seed + i * 31) % 12],
        house: ((seed + i * 17) % 12) + 1,
        deg: ((seed + i * 43) % 30).toFixed(1),
      }));

      drawChart(planetData);

      const tbody = document.getElementById('planet-tbody');
      if (tbody) {
        tbody.innerHTML = planetData.map(p => `
          <tr>
            <td>${p.symbol} ${p.name}</td>
            <td>${p.sign}</td>
            <td>House ${p.house}</td>
            <td>${p.deg}°</td>
          </tr>
        `).join('');
      }

      const rs = document.getElementById('kundli-result');
      if (rs) rs.classList.add('visible');
    });
  }
};

/* ════════════════════════════════════════════════════════════
   PAGE: COMPATIBILITY — Calculator
   ════════════════════════════════════════════════════════════ */
const initCompatibilityPage = () => {
  const btn = document.getElementById('calc-compat');
  if (!btn) return;

  const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  const MATRIX = [
    [88,60,82,55,95,58,72,65,91,50,78,63],
    [60,90,55,85,68,92,75,82,50,88,45,80],
    [82,55,85,60,88,62,95,55,80,48,90,52],
    [55,85,60,88,65,80,58,92,48,72,42,95],
    [95,68,88,65,85,60,90,62,92,55,78,60],
    [58,92,62,80,60,88,65,85,52,90,50,78],
    [72,75,95,58,90,65,85,68,82,60,92,62],
    [65,82,55,92,62,85,68,88,55,80,48,90],
    [91,50,80,48,92,52,82,55,88,52,85,55],
    [50,88,48,72,55,90,60,80,52,90,65,75],
    [78,45,90,42,78,50,92,48,85,65,88,58],
    [63,80,52,95,60,78,62,90,55,75,58,88],
  ];
  const TITLES = ['Curious Spark','Magnetic Tension','Gentle Harmony','Rising Flame','Sacred Bond','Destined Union','Soul Flame','Twin Flames','Cosmic Marriage'];
  const EMOJIS = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];

  btn.addEventListener('click', () => {
    const v1 = document.getElementById('big-sign1')?.value;
    const v2 = document.getElementById('big-sign2')?.value;
    if (!v1 || !v2) return;

    const idx1 = SIGNS.findIndex(s => v1.includes(s));
    const idx2 = SIGNS.findIndex(s => v2.includes(s));
    if (idx1 < 0 || idx2 < 0) return;

    const total = MATRIX[idx1][idx2];
    const vary  = (b, d) => Math.min(98, Math.max(22, b + d));
    const r     = () => Math.floor(Math.random() * 14) - 7;
    const love  = vary(total, r()), trust = vary(total, r());
    const passion = vary(total, r()), harmony = vary(total, r());

    // Pair display
    const pd = document.getElementById('pair-display');
    if (pd) pd.innerHTML = `
      <div class="pair-sign"><div class="pair-symbol">${EMOJIS[idx1]}</div><div class="pair-name">${SIGNS[idx1]}</div></div>
      <div class="pair-plus">✦</div>
      <div class="pair-sign"><div class="pair-symbol">${EMOJIS[idx2]}</div><div class="pair-name">${SIGNS[idx2]}</div></div>
    `;

    // Score circle
    const circle = document.getElementById('score-circle');
    if (circle) {
      const deg = (total / 100) * 360;
      setTimeout(() => circle.style.setProperty('--deg', deg + 'deg'), 100);
    }
    const numEl = document.getElementById('score-number');
    if (numEl) {
      numEl.textContent = '0%'; let curr = 0;
      const iv = setInterval(() => { curr += 2; if (curr >= total) { curr = total; clearInterval(iv); } numEl.textContent = curr + '%'; }, 18);
    }

    // Title
    const titleEl = document.getElementById('match-title');
    if (titleEl) titleEl.textContent = TITLES[Math.floor(total / 12)] || TITLES[TITLES.length-1];

    // Dimension bars
    const setBar = (id, val) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.querySelector('.dim-score').textContent = val + '%';
      setTimeout(() => { el.querySelector('.dim-fill').style.width = val + '%'; }, 300);
    };
    setBar('dim-love', love); setBar('dim-trust', trust);
    setBar('dim-passion', passion); setBar('dim-harmony', harmony);

    document.getElementById('result-panel')?.classList.add('visible');
  });
};

/* ════════════════════════════════════════════════════════════
   PAGE: BOOKING — Form
   ════════════════════════════════════════════════════════════ */
const initBooking = () => {
  if (!document.querySelector('.service-card')) return;

  window.selectService = (el, name, price) => {
    document.querySelectorAll('.service-card').forEach(c => c.classList.remove('selected'));
    el.classList.add('selected');
    const s = document.getElementById('sum-service'); if (s) s.textContent = name;
    const p = document.getElementById('sum-price');   if (p) p.textContent = price;
  };

  window.selectAstro = (el, name) => {
    document.querySelectorAll('.astrologer-card').forEach(c => c.classList.remove('selected'));
    el.classList.add('selected');
    const a = document.getElementById('sum-astro'); if (a) a.textContent = name;
  };

  window.submitBooking = () => {
    const fname = document.getElementById('fname')?.value.trim();
    const email = document.getElementById('email')?.value.trim();
    if (!fname || !email) { alert('Please enter your name and email.'); return; }
    document.getElementById('success-overlay')?.classList.add('visible');
  };
};

/* ════════════════════════════════════════════════════════════
   PAGE: TAROT — Full page spread
   ════════════════════════════════════════════════════════════ */
const initTarotPage = () => {
  const spreadArea = document.getElementById('spread-area');
  if (!spreadArea) return;

const MAJOR_ARCANA = [
  {name:'The Fool',          icon:'assets/images/card-1.png', num:'0',    keys:'New beginnings · Adventure · Spontaneity',   meaning:'A leap of faith awaits. The universe invites you into uncharted territory with open arms.'},
  {name:'The Magician',      icon:'assets/images/card-2.png', num:'I',    keys:'Willpower · Skill · Manifestation',          meaning:'You possess all the tools you need. The time to act with focused intention is now.'},
  {name:'The High Priestess',icon:'assets/images/card-3.png', num:'II',   keys:'Intuition · Mystery · Inner knowing',        meaning:'Trust what cannot be seen. Your intuition holds ancient wisdom beyond rational thought.'},
  {name:'The Empress',       icon:'assets/images/card-4.png', num:'III',  keys:'Fertility · Abundance · Nurture',            meaning:'Creation and abundance flow through you. Embrace your capacity to nurture and grow.'},
  {name:'The Emperor',       icon:'assets/images/card-5.png', num:'IV',   keys:'Authority · Structure · Leadership',         meaning:'Establish order in your world. Your strength and clarity are urgently needed now.'},

  {name:'The Hierophant',    icon:'assets/images/card-1.png', num:'V',    keys:'Tradition · Guidance · Sacred wisdom',      meaning:'Seek counsel from those who have walked this path before. Wisdom awaits in tradition.'},
  {name:'The Lovers',        icon:'assets/images/card-2.png', num:'VI',   keys:'Union · Choice · Heart alignment',           meaning:'A profound choice lies before you — choose with your whole heart, not your mind alone.'},
  {name:'The Chariot',       icon:'assets/images/card-3.png', num:'VII',  keys:'Victory · Willpower · Determination',        meaning:'Harness your opposing forces. Victory belongs to those who persist through resistance.'},
  {name:'Strength',          icon:'assets/images/card-4.png', num:'VIII', keys:'Courage · Patience · Inner power',           meaning:'True power flows from compassion, not force. Your gentle strength will overcome all.'},
  {name:'The Hermit',        icon:'assets/images/card-5.png', num:'IX',   keys:'Solitude · Reflection · Inner light',        meaning:'Withdraw from the noise of the world. The answers you seek lie quietly within you.'},

  {name:'Wheel of Fortune',  icon:'assets/images/card-1.png', num:'X',    keys:'Change · Cycles · Destiny',                  meaning:'The wheel is turning in your favour. Embrace the natural cycles of life with faith.'},
  {name:'Justice',           icon:'assets/images/card-2.png', num:'XI',   keys:'Truth · Karma · Balance',                    meaning:'What is owed shall be returned. Integrity and honesty will serve you best now.'},
  {name:'The Hanged Man',    icon:'assets/images/card-3.png', num:'XII',  keys:'Surrender · New perspective · Pause',        meaning:'Release control and gain a perspective that will transform everything you believe.'},
  {name:'Death',             icon:'assets/images/card-4.png', num:'XIII', keys:'Transformation · Ending · Glorious rebirth', meaning:'One chapter closes so something magnificent can be born. Embrace this transformation.'},
  {name:'Temperance',        icon:'assets/images/card-5.png', num:'XIV',  keys:'Balance · Patience · Sacred alchemy',        meaning:'Blend opposing energies with patience. The middle path leads to true alchemy of spirit.'},

  {name:'The Devil',         icon:'assets/images/card-1.png', num:'XV',   keys:'Shadow · Illusion · Liberation ahead',       meaning:'Examine the chains that bind you — many are illusions of your own creation. Break free.'},
  {name:'The Tower',         icon:'assets/images/card-2.png', num:'XVI',  keys:'Upheaval · Revelation · Breakthrough',       meaning:'Sudden change clears what no longer serves you. Liberation always follows the storm.'},
  {name:'The Star',          icon:'assets/images/card-3.png', num:'XVII', keys:'Hope · Renewal · Divine serenity',           meaning:'After every storm, the star appears. Hope is being luminously restored within you.'},
  {name:'The Moon',          icon:'assets/images/card-4.png', num:'XVIII',keys:'Illusion · Fear · Subconscious depths',      meaning:'The shadows are speaking truths. Face your fears bravely and the fog will part for you.'},
  {name:'The Sun',           icon:'assets/images/card-5.png', num:'XIX',  keys:'Joy · Clarity · Radiant success',            meaning:'Radiant success and joy are yours. Step fully into the golden light with confidence.'},

  {name:'Judgement',         icon:'assets/images/card-1.png', num:'XX',   keys:'Awakening · Soul calling · Renewal',         meaning:'You are being called to your highest purpose. Answer with courage and your whole being.'},
  {name:'The World',         icon:'assets/images/card-2.png', num:'XXI',  keys:'Completion · Integration · Wholeness',       meaning:'You have arrived at a moment of completion. Celebrate the fullness of your journey.'},
];
  const POSITIONS = {
    3: ['Past', 'Present', 'Future'],
    5: ['Situation', 'Challenge', 'Past Influence', 'Best Outcome', 'Final Result'],
    1: ['Your Message Today'],
    7: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  };
const BACK_ICONS = [
  'assets/images/card-1.png',
  'assets/images/card-2.png',
  'assets/images/card-3.png',
  'assets/images/card-4.png',
  'assets/images/card-5.png'
];

  let currentSpread = 3, currentCards = [];

  const renderSpread = () => {
    spreadArea.innerHTML = '';
    const posEl = document.getElementById('spread-positions');
    const positions = POSITIONS[currentSpread] || POSITIONS[3];
    const shuffled  = [...MAJOR_ARCANA].sort(() => Math.random() - 0.5);
    currentCards    = shuffled.slice(0, currentSpread);

    // if (posEl) {
    //   const w = Math.floor(100 / currentSpread);
    //   posEl.innerHTML = positions.map(p => `<span style="width:${w}%">${p}</span>`).join('');
    // }

    currentCards.forEach((card, i) => {
      const isCenter = currentSpread >= 3 && i === Math.floor(currentSpread / 2);
      const div = document.createElement('div');
      div.className = 'tarot-card' + (isCenter ? ' tarot-card--center' : '');
      
      div.innerHTML = `
       <!-- ✅ POSITION LABEL TOP -->
    <div class="tarot-pos-label spread-positions"><span>${positions[i] || ''}</span></div>
      <div class="tarot-inner">
      
        <div class="tarot-back">
          <div class="tarot-back-pattern"></div>
          
          <span class="tarot-back-icon">
            <img src="${BACK_ICONS[i % BACK_ICONS.length]}" alt="back-icon">
          </span>

        </div>

        <div class="tarot-face">
          <div class="tarot-face-num">${card.num}</div>

          <div class="tarot-icon">
            <img src="${card.icon}" alt="${card.name}">
          </div>

          <div class="tarot-name">${card.name}</div>
          <div class="tarot-meaning">${card.keys}</div>
          <div class="tarot-pos-label">${positions[i] || ''}</div>
        </div>
      </div>`;
      div.addEventListener('click', () => {
        div.classList.toggle('flipped');
        checkAllRevealed();
      });
      spreadArea.appendChild(div);
    });

    const ra = document.getElementById('tarot-reading-area');
    if (ra) ra.classList.remove('visible');
  };

  const checkAllRevealed = () => {
    const cards = spreadArea.querySelectorAll('.tarot-card');
    if ([...cards].every(c => c.classList.contains('flipped'))) showReading();
  };

  const showReading = () => {
    const positions = POSITIONS[currentSpread] || POSITIONS[3];
    const rc = document.getElementById('reading-content');
    if (rc) rc.innerHTML = currentCards.map((card, i) => `
      <div class="reading-card glass-card">
        <h3>${card.icon} ${positions[i] || ''} — ${card.name}</h3>
        <p>${card.meaning}</p>
      </div>`).join('');
    const ra = document.getElementById('tarot-reading-area');
    if (ra) { ra.classList.add('visible'); ra.scrollIntoView({ behavior:'smooth', block:'start' }); }
  };

  window.revealAll = () => {
    spreadArea.querySelectorAll('.tarot-card').forEach((c, i) =>
      setTimeout(() => { c.classList.add('flipped'); }, i * 180)
    );
    setTimeout(showReading, currentSpread * 180 + 500);
  };

  window.shuffleCards = () => {
    spreadArea.querySelectorAll('.tarot-card').forEach(c => {
      c.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
      c.style.transform = 'scale(0.8) rotateY(90deg)';
      c.style.opacity = '0';
    });
    setTimeout(renderSpread, 350);
  };

  // Spread selector
  document.querySelectorAll('.spread-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.spread-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentSpread = parseInt(btn.dataset.spread);
      renderSpread();
    });
  });

  renderSpread();
};

/* ── Boot all page inits ── */
document.addEventListener('DOMContentLoaded', () => {
  initHoroscopeFilter();
  initKundli();
  initCompatibilityPage();
  initBooking();
  initTarotPage();
});

/* ── Compatibility Matrix Table Builder ── */
const initCompatMatrix = () => {
  const tbody = document.getElementById('compat-matrix-body');
  if (!tbody) return;
  const SIGNS = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
  const M = [
    [88,60,82,55,95,58,72,65,91,50,78,63],
    [60,90,55,85,68,92,75,82,50,88,45,80],
    [82,55,85,60,88,62,95,55,80,48,90,52],
    [55,85,60,88,65,80,58,92,48,72,42,95],
    [95,68,88,65,85,60,90,62,92,55,78,60],
    [58,92,62,80,60,88,65,85,52,90,50,78],
    [72,75,95,58,90,65,85,68,82,60,92,62],
    [65,82,55,92,62,85,68,88,55,80,48,90],
    [91,50,80,48,92,52,82,55,88,52,85,55],
    [50,88,48,72,55,90,60,80,52,90,65,75],
    [78,45,90,42,78,50,92,48,85,65,88,58],
    [63,80,52,95,60,78,62,90,55,75,58,88],
  ];
  tbody.innerHTML = M.map((row,i) =>
    `<tr><th>${SIGNS[i]}</th>` +
    row.map(v => {
      const cls = v >= 85 ? 'score-high' : v >= 70 ? 'score-mid' : 'score-low';
      return `<td class="${cls}">${v}</td>`;
    }).join('') + '</tr>'
  ).join('');
};

/* ── Kundli result visibility ── */
const initKundliResult = () => {
  const btn = document.getElementById('generate-kundli');
  if (!btn) return;
  btn.addEventListener('click', () => {
    setTimeout(() => {
      const r = document.getElementById('kundli-result');
      if (r) r.style.display = 'block';
    }, 150);
  });
};

document.addEventListener('DOMContentLoaded', () => {
  initCompatMatrix();
  initKundliResult();
});


// const rockPodcastSmoke = () => {
//   if (!window.ga) {
//     window.ga = function (...args) {
//       window.ga.q = window.ga.q || [];
//       window.ga.q.push(args);
//     };
//   }
// };