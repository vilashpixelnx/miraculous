/* Solar Supplier v7 - product detail page: builds the page for ?id=<product> from SSQ.products (quote-store.js), gallery, quantity, add to quote, tabs, pairs, sticky buy pill. */
(function () {
  var S = window.SSQ, root = document.getElementById('pdRoot');
  if (!S || !root) return;
  var id = new URLSearchParams(location.search).get('id'), p = S.get(id) || S.products[0];
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  document.title = p.name + ' ' + p.cat.toLowerCase() + ' | Solar Supplier';
  try { sessionStorage.setItem('ss-last-page', JSON.stringify({ href: 'product.html?id=' + p.id, label: p.name })); } catch (e) {}

  var I = {
    bolt: '<path d="M13 2L5 13.5h6L10 22l9-12h-6z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
    shield: '<path d="M12 3l7.5 3v5.5c0 4.6-3.1 8.2-7.5 9.5-4.4-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M8.6 12.2l2.5 2.5 4.4-4.6"/>',
    truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7M7 19.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zM17 19.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M15 9.5c-.7-.8-1.7-1.2-3-1.2-1.7 0-2.8.8-2.8 2s1 1.8 2.8 2.2 2.8.9 2.8 2.2-1.1 2-2.8 2c-1.4 0-2.4-.5-3.1-1.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
  };
  var svg = function (k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[k] + '</svg>'; };
  var star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
  var gIcons = ['bolt', 'sun', 'shield'];

  var pairs = p.pairs.map(S.get).filter(Boolean);
  var cards = pairs.map(function (q) {
    return '<article class="pd-card ip-rv"><a class="pic" href="product.html?id=' + q.id + '" aria-label="View ' + q.name + '"><img src="' + q.img + '" alt="' + q.name + '" loading="lazy" decoding="async"></a>' +
      '<small>' + q.cat + ' &middot; ' + q.variant + '</small><h3><a href="product.html?id=' + q.id + '">' + q.name + '</a></h3>' +
      '<div class="rw"><b>' + S.usd(q.price) + '</b><button class="pd-mini" type="button" data-add="' + q.id + '">Add to quote</button></div></article>';
  }).join('');
  var gl = p.f.map(function (f, i) { return '<div class="pd-gl"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">' + I[gIcons[i]] + '</svg></span><div><b>' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span></div></div>'; }).join('');
  var specs = p.specs.map(function (r) { return '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('');
  var war = p.war.map(function (w) { return '<div><b>' + esc(w[0]) + '</b><span>' + esc(w[1]) + '</span></div>'; }).join('');
  var inc = p.inc.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');

  root.innerHTML =
    '<section class="pd"><div class="pd-wrap pd-top">' +
    '<nav class="pd-crumb" aria-label="Breadcrumb"><a href="index.html">Home</a><i></i><a href="shop.html">Shop</a><i></i><span>' + p.cat + '</span><i></i><span>' + p.name + '</span></nav>' +
    '<div class="pd-grid">' +
    '<div class="pd-gal"><div class="pd-stage" id="pdStage">' + (p.isNew ? '<span class="pd-new">New</span>' : '') +
    '<div class="pd-view on" data-v="0"><img class="cut" src="' + p.img + '" alt="' + p.name + ' ' + p.cat.toLowerCase() + '"></div>' +
    '<div class="pd-view scene" data-v="1"><img class="bg" src="assets/images/v7/sky-morning.webp" alt="" loading="lazy" decoding="async"><img class="cut" src="' + p.img + '" alt=""></div>' +
    '<div class="pd-view glance" data-v="2"><h3>At a glance</h3>' + gl + '</div></div>' +
    '<div class="pd-thumbs"><button class="pd-th on" type="button" data-t="0" aria-label="Product view"><img src="' + p.img + '" alt=""></button>' +
    '<button class="pd-th scene" type="button" data-t="1" aria-label="In the field"><img src="assets/images/v7/sky-morning.webp" alt=""><img src="' + p.img + '" alt=""></button>' +
    '<button class="pd-th" type="button" data-t="2" aria-label="At a glance">At a glance</button></div></div>' +
    '<div class="pd-info"><div class="pd-eyebrow"><i></i>' + p.cat + ' &middot; ' + p.variant + '</div>' +
    '<h1 class="pd-h1">' + p.name + '</h1>' +
    '<div class="pd-rate"><span class="pd-stars" aria-hidden="true">' + star + star + star + star + star + '</span><b>' + p.rating + '</b><span>' + p.reviews + ' reviews</span><i class="dot"></i><span>SKU ' + p.sku + '</span></div>' +
    '<p class="pd-desc">' + esc(p.d) + '</p>' +
    '<div class="pd-feats">' + p.f.map(function (f) { return '<div><b>' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span></div>'; }).join('') + '</div>' +
    '<div class="pd-buy" id="pdBuy"><div class="pd-price"><b id="pdPrice">' + S.usd(p.price) + '</b><span>per unit</span><em>Free install over $5,000</em></div>' +
    '<div class="pd-row"><div class="pd-qty" role="group" aria-label="Quantity"><button type="button" id="pdMinus" aria-label="Fewer">&minus;</button><b id="pdQ">1</b><button type="button" id="pdPlus" aria-label="More">+</button></div>' +
    '<button class="pd-add" type="button" id="pdAdd"><span>Add to quote</span>' + svg('plus') + '</button></div>' +
    '<a class="pd-now" href="quote.html" id="pdNow"><span>Get a quote now</span>' + svg('arrow') + '</a>' +
    '<div class="pd-trust"><div><span>' + svg('shield') + '</span><p style="margin:0"><b>' + esc(p.war[0][0]) + '</b>warranty</p></div><div><span>' + svg('truck') + '</span><p style="margin:0"><b>5 to 7 days</b>delivery</p></div><div><span>' + svg('coin') + '</span><p style="margin:0"><b>30% credit</b>federal tax</p></div></div></div>' +
    '</div></div></div>' +
    '<div class="pd-mid"><div class="pd-wrap"><div class="pd-tabbar" role="tablist"><button type="button" role="tab" aria-selected="true" data-p="0">Overview</button><button type="button" role="tab" aria-selected="false" data-p="1">Specifications</button><button type="button" role="tab" aria-selected="false" data-p="2">Warranty and support</button><button type="button" role="tab" aria-selected="false" data-p="3">What is included</button></div>' +
    '<div class="pd-panel" data-p="0"><h2>Why you will like it</h2><p>' + esc(p.long) + '</p><ul class="pd-tick">' + p.f.map(function (f) { return '<li>' + esc(f[0]) + ' ' + esc(f[1].toLowerCase()) + '</li>'; }).join('') + '<li>Quoted, delivered and installed by our certified crews</li></ul></div>' +
    '<div class="pd-panel" data-p="1" hidden><h2>Specifications</h2><table class="pd-spec"><tbody>' + specs + '</tbody></table></div>' +
    '<div class="pd-panel" data-p="2" hidden><h2>Warranty and support</h2><p>Every product is backed by the manufacturer and by us. If something is wrong, you call one team.</p><div class="pd-war" style="margin-top:22px">' + war + '</div></div>' +
    '<div class="pd-panel" data-p="3" hidden><h2>What is included</h2><ul class="pd-tick" style="margin-top:6px">' + inc + '</ul></div></div></div></section>' +
    '<section class="pd-pairs"><div class="pd-wrap"><div class="ip-head ip-center ip-rv"><div class="ip-eyebrow"><i></i>Complete your system<i></i></div><h2 class="ip-h2">Pairs <em>well with</em></h2><p class="ip-lead">Customers who chose ' + p.name + ' often add these.</p></div><div class="pd-cards">' + cards + '</div></div></section>' +
    '<div class="pd-sticky" id="pdSticky" aria-hidden="true"><span class="t"><img src="' + p.img + '" alt=""></span><div><b>' + p.name + '</b><small>' + p.cat + ' &middot; ' + p.variant + '</small></div><strong>' + S.usd(p.price) + '</strong><button type="button" id="pdAdd2" tabindex="-1">Add to quote</button></div>' +
    '<div class="ss-toast" id="ssToast" role="status" aria-live="polite"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><div><b id="ssToastT">Added to your quote</b><span id="ssToastS"></span></div><a href="quote.html">View quote</a></div>';

  /* ---- gallery ---- */
  var views = $$('.pd-view'), ths = $$('.pd-th');
  function view(i) { views.forEach(function (v, k) { v.classList.toggle('on', k === i); }); ths.forEach(function (t, k) { t.classList.toggle('on', k === i); }); }
  ths.forEach(function (t) { t.addEventListener('click', function () { view(+t.dataset.t); }); });

  /* ---- tabs ---- */
  var tabs = $$('.pd-tabbar button'), panels = $$('.pd-panel');
  tabs.forEach(function (b) { b.addEventListener('click', function () { tabs.forEach(function (x) { x.setAttribute('aria-selected', x === b); }); panels.forEach(function (pn) { pn.hidden = pn.dataset.p !== b.dataset.p; }); }); });

  /* ---- quantity + add to quote ---- */
  var qty = 1, qEl = $('#pdQ'), priceEl = $('#pdPrice');
  function setQ(v) { qty = Math.max(1, Math.min(20, v)); qEl.textContent = qty; priceEl.textContent = S.usd(p.price * qty); }
  $('#pdMinus').addEventListener('click', function () { setQ(qty - 1); });
  $('#pdPlus').addEventListener('click', function () { setQ(qty + 1); });
  var toast = $('#ssToast'), tt = 0;
  function say(name, n) {
    $('#ssToastT').textContent = name + ' added to your quote';
    $('#ssToastS').textContent = S.count() + (S.count() === 1 ? ' item' : ' items') + ' \u00b7 ' + S.usd(S.total());
    toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('show'); }, 4200);
  }
  function fly(fromEl, src) {
    var bag = $('.qbag'); if (calm || !bag || !fromEl) return;
    var a = fromEl.getBoundingClientRect(), b = bag.getBoundingClientRect(), f = document.createElement('div');
    f.className = 'ss-fly'; f.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:64px;height:64px'; f.innerHTML = '<img src="' + src + '" alt="">'; document.body.appendChild(f);
    var dx = b.left + b.width / 2 - (a.left + 32), dy = b.top + b.height / 2 - (a.top + 32);
    var an = f.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + dx * .5 + 'px,' + (dy * .5 - 80) + 'px) scale(.8)', opacity: 1, offset: .55 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.25)', opacity: .2 }], { duration: 850, easing: 'cubic-bezier(.45,0,.3,1)' });
    an.onfinish = function () { f.remove(); };
  }
  function add(prod, n, from, btn, label) {
    S.add(prod.id, n); fly(from, prod.img); say(prod.name, n);
    if (btn) { var s = btn.querySelector('span') || btn, old = label; s.textContent = 'Added'; btn.classList.add('done'); setTimeout(function () { s.textContent = old; btn.classList.remove('done'); }, 1400); }
  }
  var addBtn = $('#pdAdd'), stage = $('#pdStage');
  addBtn.addEventListener('click', function () { add(p, qty, stage, addBtn, 'Add to quote'); });
  $('#pdAdd2').addEventListener('click', function () { add(p, qty, $('#pdSticky .t'), $('#pdAdd2'), 'Add to quote'); });
  $('#pdNow').addEventListener('click', function () { if (!S.map()[p.id]) S.add(p.id, qty); });
  $$('[data-add]').forEach(function (b) { b.addEventListener('click', function () { var q = S.get(b.dataset.add); add(q, 1, b.closest('.pd-card').querySelector('.pic'), b, 'Add to quote'); }); });

  /* ---- sticky buy pill once the buy box has scrolled away ---- */
  var sticky = $('#pdSticky');
  new IntersectionObserver(function (en) {
    var away = !en[0].isIntersecting && en[0].boundingClientRect.top < 0;
    sticky.classList.toggle('show', away); sticky.setAttribute('aria-hidden', !away); $('#pdAdd2').tabIndex = away ? 0 : -1;
  }, { threshold: 0 }).observe($('#pdBuy'));

  /* reveal for the cards injected above (inner.js ran before they existed) */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .15 });
  $$('.ip-rv', root).forEach(function (el) { io.observe(el); });
})();
