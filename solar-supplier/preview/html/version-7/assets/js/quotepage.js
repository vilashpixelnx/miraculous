/* Solar Supplier v7 - quote review page: list with quantities, live summary (tax credit estimate, free-installation progress), request form and a thank-you state. No backend: wire the submit handler to your endpoint. */
(function () {
  var S = window.SSQ, main = document.getElementById('qrMain');
  if (!S || !main) return;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var list = $('#qrList'), empty = $('#qrEmpty'), done = $('#qrDone');
  var AR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function paint() {
    var it = S.items();
    main.hidden = it.length === 0 && done.hidden; empty.hidden = it.length > 0 || !done.hidden;
    if (!it.length) return;
    list.innerHTML = it.map(function (i) {
      return '<article class="qr-item" data-id="' + i.p.id + '"><a class="pic" href="product.html?id=' + i.p.id + '"><img src="' + i.p.img + '" alt="' + i.p.name + '"></a>' +
        '<div><small>' + i.p.cat + ' &middot; ' + i.p.variant + '</small><h3><a href="product.html?id=' + i.p.id + '">' + i.p.name + '</a></h3>' +
        '<div class="mt"><div class="qr-qty" role="group" aria-label="Quantity for ' + i.p.name + '"><button type="button" data-d="-1" aria-label="Fewer">&minus;</button><b>' + i.qty + '</b><button type="button" data-d="1" aria-label="More">+</button></div><button class="qr-rm" type="button" data-rm="1">Remove</button></div></div>' +
        '<div class="qr-line"><b>' + S.usd(i.p.price * i.qty) + '</b><span>' + S.usd(i.p.price) + ' each</span></div></article>';
    }).join('');
    var sub = S.total(), credit = sub * 0.3, free = sub >= S.FREE_AT;
    $('#qrSub').textContent = S.usd(sub); $('#qrCredit').textContent = '-' + S.usd(credit); $('#qrNet').textContent = S.usd(sub - credit);
    $('#qrInst').textContent = free ? 'Free' : 'Quoted after site visit';
    $('#qrFreeT').textContent = free ? 'Installation is free on this quote.' : 'Add ' + S.usd(S.FREE_AT - sub) + ' more to get free installation.';
    $('#qrBar').style.width = Math.min(100, sub / S.FREE_AT * 100) + '%';
    $('#qrCount').textContent = S.count() + (S.count() === 1 ? ' item' : ' items');
  }
  list.addEventListener('click', function (e) {
    var row = e.target.closest('.qr-item'); if (!row) return; var id = row.dataset.id, m = S.map();
    var d = e.target.closest('[data-d]'), rm = e.target.closest('[data-rm]');
    if (d) S.setQty(id, (m[id] || 1) + +d.dataset.d);
    if (rm) { row.classList.add('out'); setTimeout(function () { S.remove(id); }, 380); }
  });
  window.addEventListener('ssq:change', paint);

  /* ---- form ---- */
  var f = $('#qrForm'), err = $('#qrErr');
  var mark = function (el, bad) { var l = el.closest('label'); if (l) l.classList.toggle('bad', bad); };
  f.addEventListener('input', function (e) { mark(e.target, false); });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); var bad = null;
    $$('input,select,textarea', f).forEach(function (el) { var v = el.checkValidity(); mark(el, !v); if (!v && !bad) bad = el; });
    if (!S.items().length) { err.textContent = 'Your quote is empty. Add some equipment first.'; return; }
    if (bad) { err.textContent = 'Please fill in the highlighted fields.'; bad.focus(); return; }
    err.textContent = '';
    var it = S.items(), sub = S.total(), ref = 'SS-' + (10000 + Math.floor(Math.random() * 89999));
    var data = { ref: ref, customer: { name: f.elements.name.value, phone: f.elements.phone.value, email: f.elements.email.value, address: f.elements.address.value, roof: f.elements.roof.value, bill: f.elements.bill.value, notes: f.elements.notes.value }, items: it.map(function (i) { return { id: i.p.id, name: i.p.name, qty: i.qty, price: i.p.price }; }), subtotal: sub };
    /* TODO: send `data` to your server here, e.g. fetch('/api/quote', { method: 'POST', body: JSON.stringify(data) }) */
    try { sessionStorage.setItem('ss-last-quote', JSON.stringify(data)); } catch (x) {}
    $('#qrRef').textContent = ref; $('#qrName').textContent = f.elements.name.value.trim().split(' ')[0];
    $('#qrSnap').innerHTML = it.map(function (i) { return '<div><span>' + i.qty + ' x ' + i.p.name + '</span><span>' + S.usd(i.p.price * i.qty) + '</span></div>'; }).join('') + '<div><span>Equipment total</span><span>' + S.usd(sub) + '</span></div>';
    main.hidden = true; empty.hidden = true; done.hidden = false; S.clear(); f.reset(); scrollTo({ top: 0, behavior: 'smooth' });
    $$('.qr-steps span').forEach(function (s, k) { s.classList.toggle('on', k === 2); });
  });
  $('#qrPrint').addEventListener('click', function () { print(); });
  /* back button: returns to the page the visitor came from (falls back to the shop) */
  try {
    var last = JSON.parse(sessionStorage.getItem('ss-last-page') || 'null'), bk = $('#qrBack');
    if (last && last.href) { bk.href = last.href; bk.querySelector('span').textContent = 'Back to ' + last.label; }
    else bk.querySelector('span').textContent = 'Back to shop';
  } catch (x) {}
  paint();
})();
