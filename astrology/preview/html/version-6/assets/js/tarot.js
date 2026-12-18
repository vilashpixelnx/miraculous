/*
Template Name: Astrology - Tarot Reading HTML5 Template (Version 6)
Version: 1.0.0
Author: PixelNX
*/

/* ------------------------------------------------------------------
   Tarot deck data + card renderer
   - <div class="tc" data-tc="19"></div>            face of card 19
   - <div class="tc" data-tc="19" data-rev></div>   reversed face
   - <div class="tc" data-tc="back"></div>          card back
   - <div class="tc flip" data-tc-flip></div>        flippable (back now, face via TAROT.reveal)
   Symbols live in the SVG sprite at the top of every page (#a-0 ... #a-21, #tc-back).
   ------------------------------------------------------------------ */
(function () {
  "use strict";

  var CARDS = [
    { name: "The Fool",           up: "Beginnings · Faith · Freedom",        rev: "Hesitation · Recklessness",       msg: "Take the first step before you feel ready. The path appears as you walk it." },
    { name: "The Magician",       up: "Will · Skill · Focus",                rev: "Scattered energy · Doubt",        msg: "Everything you need is already on the table. Choose, then act." },
    { name: "The High Priestess", up: "Intuition · Silence · Mystery",       rev: "Noise · Hidden motives",          msg: "Quiet the room. The answer is softer than your questions." },
    { name: "The Empress",        up: "Abundance · Care · Creation",         rev: "Depletion · Overgiving",          msg: "Tend to what you love and let it grow at its own pace." },
    { name: "The Emperor",        up: "Structure · Authority · Stability",   rev: "Rigidity · Control",              msg: "Build the frame first. Freedom lives inside good boundaries." },
    { name: "The Hierophant",     up: "Tradition · Learning · Guidance",     rev: "Rebellion · Dogma",               msg: "Seek a teacher, or become one. Wisdom grows when it is shared." },
    { name: "The Lovers",         up: "Union · Choice · Alignment",          rev: "Imbalance · Indecision",          msg: "Choose with your values, not your fears. Love follows alignment." },
    { name: "The Chariot",        up: "Drive · Victory · Direction",         rev: "Drift · Opposition",              msg: "Hold both reins. Momentum is yours to steer." },
    { name: "Strength",           up: "Courage · Patience · Compassion",     rev: "Self-doubt · Force",              msg: "Real strength is gentle. Meet the lion with an open hand." },
    { name: "The Hermit",         up: "Solitude · Insight · Reflection",     rev: "Isolation · Withdrawal",          msg: "Step back from the crowd. Your lantern only needs to light the next step." },
    { name: "Wheel of Fortune",   up: "Cycles · Change · Luck",              rev: "Resistance · Setbacks",           msg: "What turns down will turn up. Move with the wheel, not against it." },
    { name: "Justice",            up: "Truth · Fairness · Cause & effect",   rev: "Bias · Avoidance",                msg: "Be honest with yourself first. Balance returns when truth is spoken." },
    { name: "The Hanged Man",     up: "Pause · Surrender · New view",        rev: "Stalling · Resistance",           msg: "Pause on purpose. A new angle changes the whole picture." },
    { name: "Death",              up: "Endings · Release · Renewal",         rev: "Clinging · Stagnation",           msg: "Let the old chapter close. Something truer is waiting to begin." },
    { name: "Temperance",         up: "Balance · Healing · Flow",            rev: "Excess · Haste",                  msg: "Blend, don't force. The right mix takes a little patience." },
    { name: "The Devil",          up: "Attachment · Desire · Shadow",        rev: "Release · Awareness",             msg: "Name what holds you. The chains are looser than they look." },
    { name: "The Tower",          up: "Upheaval · Revelation · Breakthrough", rev: "Fear of change · Delay",         msg: "What falls was not built to last. Clear ground makes stronger walls." },
    { name: "The Star",           up: "Hope · Renewal · Serenity",           rev: "Discouragement · Doubt",          msg: "Rest and refill. The light you are looking for is already on its way." },
    { name: "The Moon",           up: "Intuition · Dreams · Uncertainty",    rev: "Clarity · Release of fear",       msg: "Not everything needs to be clear tonight. Trust your inner tide." },
    { name: "The Sun",            up: "Joy · Clarity · Success",             rev: "Delay · A dimmed spark",          msg: "Let yourself be seen. Warmth returns the moment you stop hiding." },
    { name: "Judgement",          up: "Awakening · Calling · Reckoning",     rev: "Self-doubt · Ignoring the call",  msg: "Answer the call you keep hearing. You are ready to rise." },
    { name: "The World",          up: "Completion · Wholeness · Travel",     rev: "Loose ends · Delay",              msg: "A cycle closes in harmony. Celebrate, then begin again." }
  ];

  /* extra detail for the card meaning page + reading tool:
     [element, astrology, yes/no, love, career, reversed message, journal prompt] */
  var MORE = [
    ["Air", "Uranus", "Yes", "A fresh start or a playful new connection. Say yes to the invitation.", "A new role, a leap or a side project worth trying. Plan lightly, then begin.", "Look before you leap, but do not let fear keep you on the cliff forever.", "What would I try if I could not fail?"],
    ["Air", "Mercury", "Yes", "Clear words win hearts. Say what you want, plainly and kindly.", "You have the skills. Focus them on one goal and start today.", "Your energy is scattered. Pick one thing and finish it.", "Which tool am I forgetting I already have?"],
    ["Water", "The Moon", "Maybe", "Something is unspoken. Listen for the quiet signals.", "Keep plans private a little longer and trust your read of the room.", "You are ignoring your inner voice. Turn the noise down.", "What do I already know but haven't said?"],
    ["Earth", "Venus", "Yes", "Warmth, care and comfort. Nurture the bond and let it bloom.", "Creative growth. Projects ripen when you tend them gently.", "You have given too much. Refill your own cup first.", "Where can I let myself receive?"],
    ["Fire", "Aries", "Yes", "Steady commitment and clear, healthy boundaries.", "Lead with structure. Make the plan and own it.", "Control is tightening into rigidity. Loosen your grip.", "Which boundary would protect my peace?"],
    ["Earth", "Taurus", "Maybe", "Shared values and commitment; perhaps meeting the family.", "Learn from a mentor or follow the method that already works.", "Question the rule that no longer fits who you are.", "Whose rules am I still living by?"],
    ["Air", "Gemini", "Yes", "Deep alignment and a meaningful choice of the heart.", "A partnership, or a decision that must match your values.", "Mixed signals, or a choice you keep postponing.", "What choice would honour my values?"],
    ["Water", "Cancer", "Yes", "Move forward together, or decide which way you are going.", "Push through. Discipline and focus bring the win.", "You are pulled in two directions. Pause and realign.", "Where am I really trying to go?"],
    ["Fire", "Leo", "Yes", "Patience and gentleness soften what force cannot.", "Quiet confidence carries you through the pressure.", "Self-doubt is louder than it deserves to be.", "Where can I be gentle and brave at once?"],
    ["Earth", "Virgo", "Maybe", "Time alone helps you know what you truly want.", "Step back, study and grow a deeper skill.", "Solitude has turned into hiding. Reach out to someone.", "What does my inner voice say when the room is quiet?"],
    ["Fire", "Jupiter", "Yes", "Fate stirs. A turning point in your love life is near.", "Luck shifts in your favour. Be ready to move.", "A rough turn. It will pass, so don't fight the cycle.", "What cycle keeps repeating in my life?"],
    ["Air", "Libra", "Maybe", "Honesty and fairness keep the scales level.", "Contracts, decisions and fair outcomes. Read the fine print.", "Something is out of balance or being avoided.", "Where am I not being fully honest?"],
    ["Water", "Neptune", "Maybe", "Pause. Look at the relationship from a new angle.", "Wait before you act. A clearer view is coming.", "You are stalling to avoid a decision.", "What changes if I look at this upside down?"],
    ["Water", "Scorpio", "No", "An old pattern ends so something truer can grow.", "A chapter closes. Make room for the next one.", "Holding on is costing you more than letting go.", "What am I ready to release?"],
    ["Fire", "Sagittarius", "Yes", "Balance, healing and a steady, gentle rhythm.", "Blend your skills and find the middle way.", "Too much, too fast. Slow down and rebalance.", "What in my life needs a softer mix?"],
    ["Earth", "Capricorn", "No", "Intense attraction, or a pattern that binds you.", "Watch for unhealthy habits or golden handcuffs.", "You are seeing the chain clearly and starting to break free.", "What am I attached to that no longer serves me?"],
    ["Fire", "Mars", "No", "A sudden truth shakes things up, then clears the air.", "Unexpected change. Rebuild on stronger ground.", "You sense change coming and are resisting it.", "What false structure is ready to fall?"],
    ["Air", "Aquarius", "Yes", "Healing, hope and an open heart.", "Renewed purpose. Share your gifts generously.", "Hope feels far away. Start with one small act of faith.", "What gives me hope right now?"],
    ["Water", "Pisces", "Maybe", "Not everything is clear yet. Go slowly and trust your gut.", "Hidden factors are at play. Gather facts before deciding.", "The fog is lifting and old fears lose their grip.", "Which fear is shaping my choices?"],
    ["Fire", "The Sun", "Yes", "Joy, warmth and being fully seen.", "Success and recognition. Your work shines.", "Joy is delayed, not denied. Look for small sunshine.", "Where can I let more joy in?"],
    ["Fire", "Pluto", "Yes", "A second chance, or a deeper commitment awakens.", "Answer your calling. A big decision lands well.", "You are doubting yourself or ignoring the call.", "What is my life asking of me now?"],
    ["Earth", "Saturn", "Yes", "Wholeness and a happy completion.", "A goal is reached. Travel or expansion may follow.", "Almost there. Tie up the loose ends.", "What do I need to complete before I begin again?"]
  ];
  CARDS.forEach(function (c, i) {
    var m = MORE[i];
    c.el = m[0]; c.astro = m[1]; c.yes = m[2]; c.love = m[3]; c.work = m[4]; c.rmsg = m[5]; c.ask = m[6];
  });

  var ROMAN = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];

  /* painted card art (assets/images/cards/n.webp); cards without art fall back to the SVG symbol */
  var ART = "assets/images/cards/";
  var HAS_ART = 22;

  function face(n, rev) {
    var art = n < HAS_ART;
    return '<div class="tcf' + (art ? " has-art" : "") + (rev ? " is-rev" : "") + '">' +
      (art ? '<img class="tcf__art" src="' + ART + n + '.webp" alt="" loading="lazy" decoding="async">' : "") +
      '<span class="tcf__num">' + ROMAN[n] + "</span>" +
      (art ? "" : '<svg class="tcf__sym" aria-hidden="true"><use href="#a-' + n + '"/></svg>') +
      '<span class="tcf__name">' + CARDS[n].name + "</span>" +
      "</div>";
  }

  function back() {
    return '<div class="tcb"><img src="' + ART + 'back.webp" alt="" loading="lazy" decoding="async"></div>';
  }

  function render(scope) {
    var els = (scope || document).querySelectorAll("[data-tc]");
    Array.prototype.forEach.call(els, function (el) {
      var v = el.getAttribute("data-tc");
      el.innerHTML = v === "back" ? back() : face(+v, el.hasAttribute("data-rev"));
      if (v !== "back") el.setAttribute("aria-label", CARDS[+v].name);
    });
    var flips = (scope || document).querySelectorAll("[data-tc-flip]");
    Array.prototype.forEach.call(flips, function (el) {
      el.innerHTML = '<div class="tc__in">' + back() + '<div class="tc__face"></div></div>';
    });
  }

  /* turn a flippable card face-up */
  function reveal(el, n, rev) {
    el.querySelector(".tc__face").innerHTML = face(n, rev);
    el.setAttribute("aria-label", CARDS[n].name + (rev ? " (reversed)" : ""));
    el.classList.add("is-open");
  }

  function hide(el) { el.classList.remove("is-open"); }

  /* n unique random cards, 1 in 4 reversed */
  function draw(count) {
    var pool = CARDS.map(function (c, i) { return i; }), out = [];
    for (var i = 0; i < count; i++) {
      var k = Math.floor(Math.random() * pool.length);
      out.push({ n: pool.splice(k, 1)[0], rev: Math.random() < 0.25 });
    }
    return out;
  }

  /* same card for everyone on a given day */
  function daily(date) {
    var d = date || new Date();
    var key = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    var h = key;
    h = ((h >>> 16) ^ h) * 0x45d9f3b; h = ((h >>> 16) ^ h) * 0x45d9f3b; h = (h >>> 16) ^ h;
    h = Math.abs(h);
    return { n: h % CARDS.length, rev: (h >> 5) % 4 === 0 };
  }

  window.TAROT = { cards: CARDS, roman: ROMAN, face: face, back: back, render: render, reveal: reveal, hide: hide, draw: draw, daily: daily };
})();
