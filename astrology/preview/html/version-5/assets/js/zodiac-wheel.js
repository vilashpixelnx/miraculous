/* ============================================================
   Astrology — zodiac-wheel.js  (Fixed: no text clipping)
   ============================================================ */

'use strict';

const ZodiacWheel = (() => {

const SIGNS = [
    { name:'Aries',       symbol:'♈', emoji:'assets/images/aries.png', dates:'Mar 21 – Apr 19', element:'Fire',  ruler:'Mars',    color:'#ff7b72', traits:['Bold','Brave','Energetic'],   strength:88, passion:95, intuition:62, compat:['Leo','Sagittarius','Gemini'],      desc:'Fearless pioneers who charge into the unknown with boundless courage and infectious enthusiasm.' },
    { name:'Taurus',      symbol:'♉', emoji:'assets/images/taurus.png', dates:'Apr 20 – May 20', element:'Earth', ruler:'Venus',   color:'#7ec77e', traits:['Patient','Loyal','Sensual'],    strength:80, passion:70, intuition:58, compat:['Virgo','Capricorn','Cancer'],      desc:'Steadfast souls deeply rooted in earthly pleasures, guided by an unshakeable determination.' },
    { name:'Gemini',      symbol:'♊', emoji:'assets/images/gemini.png', dates:'May 21 – Jun 20', element:'Air',   ruler:'Mercury', color:'#ffd43b', traits:['Witty','Curious','Adaptable'],  strength:72, passion:78, intuition:82, compat:['Libra','Aquarius','Aries'],        desc:'Mercurial minds dancing between worlds, gifted with the art of connection and endless curiosity.' },
    { name:'Cancer',      symbol:'♋', emoji:'assets/images/cancer.png', dates:'Jun 21 – Jul 22', element:'Water', ruler:'Moon',    color:'#74c0fc', traits:['Nurturing','Intuitive','Deep'],  strength:68, passion:76, intuition:96, compat:['Scorpio','Pisces','Taurus'],       desc:'Lunar children who feel the tides of emotion, sheltering loved ones with fierce, tender devotion.' },
    { name:'Leo',         symbol:'♌', emoji:'assets/images/leo.png', dates:'Jul 23 – Aug 22', element:'Fire',  ruler:'Sun',     color:'#ffa94d', traits:['Regal','Creative','Warm'],       strength:90, passion:92, intuition:68, compat:['Aries','Sagittarius','Gemini'],    desc:'Solar royalty radiating golden light, born to inspire and leave an indelible mark on the world.' },
    { name:'Virgo',       symbol:'♍', emoji:'assets/images/virgo.png', dates:'Aug 23 – Sep 22', element:'Earth', ruler:'Mercury', color:'#a9e34b', traits:['Precise','Wise','Healing'],     strength:78, passion:65, intuition:85, compat:['Taurus','Capricorn','Scorpio'],    desc:'Sacred alchemists who transform chaos into perfection through devotion, intellect, and grace.' },
    { name:'Libra',       symbol:'♎', emoji:'assets/images/libra.png', dates:'Sep 23 – Oct 22', element:'Air',   ruler:'Venus',   color:'#f783ac', traits:['Harmonious','Just','Refined'],  strength:70, passion:80, intuition:78, compat:['Gemini','Aquarius','Leo'],         desc:'Celestial arbiters of beauty and truth, weaving balance into every relationship and creation.' },
    { name:'Scorpio',     symbol:'♏', emoji:'assets/images/scorpio.png', dates:'Oct 23 – Nov 21', element:'Water', ruler:'Pluto',   color:'#cc5de8', traits:['Intense','Magnetic','Deep'],    strength:85, passion:97, intuition:92, compat:['Cancer','Pisces','Virgo'],         desc:'Mythic transformers who descend into darkness only to rise, reborn, carrying ancient wisdom.' },
    { name:'Sagittarius', symbol:'♐', emoji:'assets/images/sagittarius.png', dates:'Nov 22 – Dec 21', element:'Fire',  ruler:'Jupiter', color:'#ff8787', traits:['Free','Wise','Adventurous'],    strength:83, passion:88, intuition:75, compat:['Aries','Leo','Aquarius'],          desc:'Philosophical archers whose arrow seeks the horizon, propelled by an eternal quest for truth.' },
    { name:'Capricorn',   symbol:'♑', emoji:'assets/images/capricorn.png', dates:'Dec 22 – Jan 19', element:'Earth', ruler:'Saturn',  color:'#adb5bd', traits:['Ambitious','Stoic','Wise'],     strength:92, passion:62, intuition:72, compat:['Taurus','Virgo','Scorpio'],        desc:'Mountain climbers of the zodiac, forged in discipline, ascending toward timeless mastery.' },
    { name:'Aquarius',    symbol:'♒', emoji:'assets/images/aquarius.png', dates:'Jan 20 – Feb 18', element:'Air',   ruler:'Uranus',  color:'#4dabf7', traits:['Visionary','Rebel','Humane'],   strength:75, passion:74, intuition:88, compat:['Gemini','Libra','Sagittarius'],    desc:'Future-seers who pour the waters of wisdom onto humanity, electrifying the world with revolution.' },
    { name:'Pisces',      symbol:'♓', emoji:'assets/images/pisces.png', dates:'Feb 19 – Mar 20', element:'Water', ruler:'Neptune', color:'#9775fa', traits:['Mystic','Compassionate','Art'],  strength:65, passion:82, intuition:98, compat:['Cancer','Scorpio','Capricorn'],    desc:'Ethereal dreamers dissolving into the cosmic ocean, channelling divine inspiration and love.' },
  ];


  let canvas, ctx, W, H, cx, cy, R, innerR;
  let rotation   = 0;
  let targetRot  = 0;
  let velocity   = 0;
  let isDragging = false;
  let activeIdx  = 0;
  let autoRotate = true;
  let autoTimer  = null;
  let rafId      = null;

  const init = () => {
    canvas = document.getElementById('zodiac-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    resize();
    bindEvents();
    updateInfo(0);
    loop();
    startAutoRotate();
  };

  const resize = () => {
    // Read the CSS-controlled display size (let CSS/media queries handle sizing)
    const rect = canvas.getBoundingClientRect();
    const size = Math.round(rect.width) || canvas.parentElement.clientWidth || 460;
    const dpr  = Math.min(window.devicePixelRatio || 1, 2);
    // Set the backing store resolution (do NOT override CSS width/height inline)
    canvas.width  = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);
    W = H = size;
    cx = cy = size / 2;
    R      = size * 0.40;   // ← Reduced from 0.46 so labels don't clip
    innerR = size * 0.24;
  };

  const draw = () => {
    ctx.clearRect(0, 0, W, H);

    /* outer glow halo */
    const grd = ctx.createRadialGradient(cx, cy, innerR, cx, cy, R + 28);
    grd.addColorStop(0,   'rgba(124,82,255,0.0)');
    grd.addColorStop(0.5, 'rgba(124,82,255,0.04)');
    grd.addColorStop(1,   'rgba(124,82,255,0.16)');
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(cx, cy, R + 24, 0, Math.PI * 2); ctx.fill();

    /* rings */
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, innerR, 0, Math.PI * 2); ctx.stroke();
    /* mid decorative ring */
    ctx.strokeStyle = 'rgba(212,168,67,0.06)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, (R + innerR) / 2, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    const sliceAngle = (Math.PI * 2) / 12;

    /* slice separators */
    for (let i = 0; i < 12; i++) {
      const angle = rotation * Math.PI / 180 + i * sliceAngle;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.055)'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
      ctx.lineTo(cx + Math.cos(angle) * R,      cy + Math.sin(angle) * R);
      ctx.stroke();
      ctx.restore();
    }

    /* signs */
    SIGNS.forEach((sign, i) => {
      const baseAngle = rotation * Math.PI / 180 + i * sliceAngle;
      const midAngle  = baseAngle + sliceAngle / 2;
      // Symbol sits in middle of ring band
      const bandMid   = innerR + (R - innerR) * 0.5;
      const px = cx + Math.cos(midAngle) * bandMid;
      const py = cy + Math.sin(midAngle) * bandMid;
      const isActive = (i === activeIdx);

      /* active slice fill */
      if (isActive) {
        ctx.save();
        const sliceGrd = ctx.createRadialGradient(px, py, 0, cx, cy, R);
        sliceGrd.addColorStop(0, sign.color + '28');
        sliceGrd.addColorStop(1, 'transparent');
        ctx.fillStyle = sliceGrd;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, R, baseAngle, baseAngle + sliceAngle);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = sign.color + '40';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      /* symbol box — square pill for active, plain for rest */
      if (isActive) {
        const boxSize = W * 0.092;
        const bx = px - boxSize / 2, by = py - boxSize / 2;
        ctx.save();
        ctx.shadowColor = sign.color; ctx.shadowBlur = 22;
        ctx.fillStyle   = sign.color + '20';
        roundRect(ctx, bx, by, boxSize, boxSize, 10);
        ctx.fill();
        ctx.strokeStyle = sign.color + '80';
        ctx.lineWidth = 1.5;
        roundRect(ctx, bx, by, boxSize, boxSize, 10);
        ctx.stroke();
        ctx.restore();
      }

      /* symbol glyph */
      ctx.save();
      const fontSize = isActive ? W * 0.07 : W * 0.055;
      ctx.font = `${fontSize}px serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.globalAlpha = isActive ? 1 : 0.55;
      if (isActive) { ctx.shadowColor = sign.color; ctx.shadowBlur = 16; }
      ctx.fillStyle = isActive ? '#fff' : 'rgba(210,200,255,0.75)';
      ctx.fillText(sign.symbol, px, py);
      ctx.restore();

      /* sign name — same as original but R-8 so never clips canvas edge */
      const labelR = R - 8;
      const lx = cx + Math.cos(midAngle) * labelR;
      const ly = cy + Math.sin(midAngle) * labelR;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(midAngle + Math.PI / 2);
      ctx.font = `${W * 0.025}px 'Outfit', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.globalAlpha = isActive ? 1 : 0.4;
      ctx.fillStyle   = isActive ? sign.color : '#aaa';
      if (isActive) { ctx.shadowColor = sign.color; ctx.shadowBlur = 10; }
      ctx.fillText(sign.name.toUpperCase(), 0, 0);
      ctx.restore();
    });

    /* center filled circle */
    const cGrd = ctx.createRadialGradient(cx, cy, 0, cx, cy, innerR);
    cGrd.addColorStop(0, 'rgba(10,8,32,0.97)');
    cGrd.addColorStop(1, 'rgba(8,6,24,0.88)');
    ctx.fillStyle = cGrd;
    ctx.beginPath(); ctx.arc(cx, cy, innerR - 2, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = 'rgba(212,168,67,0.22)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, innerR - 2, 0, Math.PI * 2); ctx.stroke();

    /* center: big symbol */
    const active = SIGNS[activeIdx];
    ctx.save();
    ctx.font = `${innerR * 0.62}px serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = active.color;
    ctx.shadowColor = active.color; ctx.shadowBlur = 28;
    ctx.fillText(active.symbol, cx, cy - innerR * 0.14);
    ctx.restore();

    /* center: sign name below symbol */
    ctx.save();
    ctx.font = `500 ${innerR * 0.2}px 'Cinzel', serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(242,236,255,0.55)';
    ctx.fillText(active.name.toUpperCase(), cx, cy + innerR * 0.52);
    ctx.restore();

    /* gold pointer triangle at top */
    ctx.save();
    ctx.fillStyle = 'rgba(212,168,67,0.92)';
    ctx.shadowColor = 'rgba(212,168,67,0.8)'; ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(cx,     cy - R + 2);
    ctx.lineTo(cx - 7, cy - R - 12);
    ctx.lineTo(cx + 7, cy - R - 12);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  };

  /* helper: rounded rect path */
  const roundRect = (ctx, x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  const loop = () => {
    if (!isDragging) {
      rotation  += (targetRot - rotation) * 0.08;
      velocity  *= 0.92;
      targetRot += velocity;
    }
    const sliceAngle = 360 / 12;
    const raw = (((-rotation) % 360) + 360) % 360;
    const idx = Math.round(raw / sliceAngle) % 12;
    if (idx !== activeIdx) {
      activeIdx = idx;
      updateInfo(activeIdx);
    }
    draw();
    rafId = requestAnimationFrame(loop);
  };

  /* ── Update Info Panel ── */
  const updateInfo = (idx) => {
    const s = SIGNS[idx];

    const fade = (el) => {
      if (!el) return;
      el.style.transition = 'none';
      el.style.opacity = '0'; el.style.transform = 'translateY(10px)';
      requestAnimationFrame(() => {
        el.style.transition = 'opacity 0.45s ease, transform 0.45s ease';
        el.style.opacity = '1'; el.style.transform = 'translateY(0)';
      });
    };

    // New panel elements
    const emojiEl   = document.getElementById('sign-symbol');   // .zp-sign-emoji
    const nameEl    = document.getElementById('sign-name');
    const datesEl   = document.getElementById('sign-dates');
    const descEl    = document.getElementById('sign-desc');
    const traitsEl  = document.getElementById('sign-traits');
    const compatEl  = document.getElementById('zp-compat-signs');
if (emojiEl)  { 
  emojiEl.innerHTML = `<img src="${s.emoji}" alt="${s.name}">`;
  fade(emojiEl); 
}
    if (nameEl)   { nameEl.textContent   = s.name;                fade(nameEl); }
    if (datesEl)  { datesEl.textContent  = `${s.dates} · ${s.element} · ${s.ruler}`; fade(datesEl); }
    if (descEl)   { descEl.textContent   = s.desc;                fade(descEl); }
    if (traitsEl) {
      traitsEl.innerHTML = s.traits.map(t => `<span class="trait-pill">${t}</span>`).join('');
      fade(traitsEl);
    }
    if (compatEl) {
      compatEl.innerHTML = s.compat.map(c => `<span class="zp-compat-sign">${c}</span>`).join('');
      fade(compatEl);
    }

    // Update meters
    animateMeter('meter-strength',  'mval-strength',  s.strength);
    animateMeter('meter-passion',   'mval-passion',   s.passion);
    animateMeter('meter-intuition', 'mval-intuition', s.intuition);

    // Update glow color
    const glowEl = document.querySelector('.zp-sign-glow');
    if (glowEl) glowEl.style.background = `radial-gradient(circle, ${s.color}25 0%, transparent 70%)`;
  };

  const animateMeter = (fillId, valId, value) => {
    const fill = document.getElementById(fillId);
    const val  = document.getElementById(valId);
    if (fill) {
      fill.style.width = '0%';
      requestAnimationFrame(() => {
        setTimeout(() => { fill.style.width = value + '%'; }, 80);
      });
    }
    if (val) val.textContent = value;
  };

  /* ── Auto Rotate ── */
  const startAutoRotate = () => {
    autoTimer = setInterval(() => {
      if (autoRotate && !isDragging) targetRot -= 0.35;
    }, 30);
  };
  const pauseAutoRotate  = () => { autoRotate = false; };
  const resumeAutoRotate = () => { setTimeout(() => { autoRotate = true; }, 4000); };

  /* ── Events ── */
  const bindEvents = () => {
    let startAngle = 0, startRot = 0, lastTime = 0, lastRot = 0;

    const getAngle = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX ?? e.touches[0].clientX) - r.left - cx;
      const y = (e.clientY ?? e.touches[0].clientY) - r.top  - cy;
      return Math.atan2(y, x) * 180 / Math.PI;
    };

    const onDragStart = (e) => {
      isDragging = true; pauseAutoRotate();
      startAngle = getAngle(e); startRot = rotation;
      lastAngle = startAngle; lastTime = Date.now(); lastRot = rotation;
    };
    const onDragMove = (e) => {
      if (!isDragging) return;
      e.preventDefault();
      const angle = getAngle(e);
      const delta = angle - startAngle;
      rotation = startRot + delta; targetRot = rotation;
      const now = Date.now(), dt = now - lastTime;
      if (dt > 0) velocity = (rotation - lastRot) / dt * 16;
      lastTime = now; lastRot = rotation; lastAngle = angle;
    };
    const onDragEnd = () => {
      isDragging = false;
      const snap = Math.round(targetRot / (360 / 12)) * (360 / 12);
      targetRot = snap;
      resumeAutoRotate();
    };

    canvas.addEventListener('mousedown',  onDragStart);
    window.addEventListener('mousemove',  onDragMove);
    window.addEventListener('mouseup',    onDragEnd);
    canvas.addEventListener('touchstart', onDragStart, { passive: true });
    window.addEventListener('touchmove',  onDragMove,  { passive: false });
    window.addEventListener('touchend',   onDragEnd);

    const section = document.getElementById('zodiac');
    if (section) {
      section.addEventListener('wheel', (e) => {
        pauseAutoRotate();
        targetRot -= e.deltaY * 0.2;
        resumeAutoRotate();
      }, { passive: true });
    }

    window.addEventListener('resize', () => {
      cancelAnimationFrame(rafId);
      resize();
      loop();
    });
  };

  return { init };
})();

document.addEventListener('DOMContentLoaded', ZodiacWheel.init);
