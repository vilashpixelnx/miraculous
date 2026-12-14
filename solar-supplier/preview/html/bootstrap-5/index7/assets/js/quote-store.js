/* Solar Supplier v7 - quote store: the 8 products, plus a tiny "cart" kept in localStorage so the quote follows the visitor from page to page.
   API: SSQ.products, SSQ.get(id), SSQ.items(), SSQ.add(id, qty), SSQ.setQty(id, qty), SSQ.remove(id), SSQ.count(), SSQ.total(), SSQ.clear(), SSQ.usd(n), SSQ.FREE_AT
   Every change fires `ssq:change` on window; the header badge listens to it. */
(function () {
  var KEY = 'ss-quote-v1', FREE_AT = 5000;
  var P = [
    { id: 'sun-peak', n: 1, name: 'Sun Peak', cat: 'Panel', variant: 'Mono PERC', price: 239, isNew: false, sku: 'SP-450M', rating: 4.9, reviews: 212,
      f: [['450 W', 'Power output'], ['21.9%', 'Efficiency'], ['25 yrs', 'Warranty']],
      d: 'High-efficiency mono PERC cells for steady daily output. A proven choice for rooftops of every size.',
      long: 'Sun Peak is our everyday workhorse panel. Mono PERC cells squeeze more power out of every square foot of roof, hold up in heat, and keep producing in soft morning and evening light. If you want reliable output at a fair price, start here.',
      specs: [['Peak power', '450 W'], ['Cell type', 'Mono PERC, 144 half-cut cells'], ['Efficiency', '21.9%'], ['Dimensions', '78.7 x 41.3 x 1.4 in'], ['Weight', '48 lb'], ['Temperature coefficient', '-0.34% per degree C'], ['Frame', 'Anodised aluminium, black or silver'], ['Wind / snow load', '2,400 Pa / 5,400 Pa']],
      inc: ['1 x Sun Peak 450 W panel', 'Mounting clamps and rail kit', 'Pre-fitted MC4 connectors', 'Printed quick-start guide'],
      war: [['25 years', 'Product warranty'], ['30 years', 'Linear power guarantee (87.4%)'], ['Free', 'Online monitoring setup']],
      pairs: ['grid-link', 'night-cell', 'zero-bill'] },
    { id: 'clear-glass', n: 2, name: 'Clear Glass', cat: 'Panel', variant: 'Bifacial', price: 319, isNew: true, sku: 'CG-550B', rating: 4.9, reviews: 86,
      f: [['550 W', 'Power output'], ['+20%', 'Rear-side gain'], ['30 yrs', 'Warranty']],
      d: 'Capture more sunlight from both sides with advanced bifacial dual-glass technology.',
      long: 'Clear Glass catches sunlight on the front and the light that bounces back from your roof or ground onto the rear. On light-coloured roofs and ground mounts that is up to 20% more energy from the same footprint, in a durable dual-glass build.',
      specs: [['Peak power', '550 W (front side)'], ['Cell type', 'Bifacial mono, 144 half-cut cells'], ['Rear-side gain', 'Up to 20%'], ['Dimensions', '89.2 x 44.6 x 1.4 in'], ['Weight', '63 lb'], ['Glass', 'Dual 2.0 mm tempered'], ['Frame', 'Anodised aluminium'], ['Wind / snow load', '2,400 Pa / 5,400 Pa']],
      inc: ['1 x Clear Glass 550 W panel', 'Mounting clamps and rail kit', 'Pre-fitted MC4 connectors', 'Printed quick-start guide'],
      war: [['30 years', 'Product warranty'], ['30 years', 'Linear power guarantee (87.4%)'], ['Free', 'Online monitoring setup']],
      pairs: ['power-hub', 'night-cell', 'zero-bill'] },
    { id: 'dark-sky', n: 3, name: 'Dark Sky', cat: 'Panel', variant: 'All-black', price: 259, isNew: false, sku: 'DS-410K', rating: 4.8, reviews: 154,
      f: [['410 W', 'Power output'], ['All-black', 'Roof-blend look'], ['25 yrs', 'Warranty']],
      d: 'A clean all-black finish that blends into any roof. Made for homes that care how solar looks.',
      long: 'Dark Sky uses black cells, a black backsheet and a black frame, so the array reads as one smooth surface instead of a grid of silver lines. Same dependable output, with the look homeowners and HOAs prefer.',
      specs: [['Peak power', '410 W'], ['Cell type', 'Mono PERC, all-black'], ['Efficiency', '21.0%'], ['Dimensions', '74.4 x 41.1 x 1.4 in'], ['Weight', '44 lb'], ['Temperature coefficient', '-0.35% per degree C'], ['Frame', 'Black anodised aluminium'], ['Wind / snow load', '2,400 Pa / 5,400 Pa']],
      inc: ['1 x Dark Sky 410 W panel', 'Black mounting clamps and rail kit', 'Pre-fitted MC4 connectors', 'Printed quick-start guide'],
      war: [['25 years', 'Product warranty'], ['25 years', 'Linear power guarantee (86%)'], ['Free', 'Online monitoring setup']],
      pairs: ['grid-link', 'night-cell', 'volt-dock'] },
    { id: 'grid-link', n: 4, name: 'Grid Link', cat: 'Inverter', variant: '5 kW', price: 1150, isNew: false, sku: 'GL-5000', rating: 4.8, reviews: 97,
      f: [['5 kW', 'Power rating'], ['98.4%', 'Efficiency'], ['Wi-Fi', 'Live monitoring']],
      d: 'Turns panel power into clean power for your home. Track every kilowatt from your phone.',
      long: 'Grid Link converts the DC power from your panels into the AC power your home uses. It is quiet, efficient and connected, so you can watch production and savings from your phone, hour by hour.',
      specs: [['Rated output', '5 kW AC'], ['Max efficiency', '98.4%'], ['MPPT inputs', '2'], ['Monitoring', 'Wi-Fi + app'], ['Enclosure', 'IP65, outdoor rated'], ['Dimensions', '17.7 x 14.2 x 6.9 in'], ['Weight', '38 lb'], ['Noise', 'Under 30 dB']],
      inc: ['1 x Grid Link 5 kW inverter', 'Wall mounting bracket', 'Wi-Fi monitoring dongle', 'Printed installation guide'],
      war: [['12 years', 'Product warranty'], ['Up to 20', 'Years with extended plan'], ['Free', 'App and monitoring setup']],
      pairs: ['sun-peak', 'night-cell', 'zero-bill'] },
    { id: 'power-hub', n: 5, name: 'Power Hub', cat: 'Inverter', variant: 'Hybrid 8 kW', price: 2890, isNew: true, sku: 'PH-8000H', rating: 4.9, reviews: 64,
      f: [['8 kW', 'Power rating'], ['Ready', 'Battery storage'], ['10 ms', 'Backup switch']],
      d: 'One inverter for solar, battery and the grid. Keeps the lights on when the grid goes down.',
      long: 'Power Hub runs your solar, your battery and the grid from one box. When the grid fails it switches your home to battery in about 10 milliseconds, so lights, fridge and Wi-Fi never notice.',
      specs: [['Rated output', '8 kW AC'], ['Battery ready', 'Yes, up to 2 batteries'], ['Backup switch time', '10 ms'], ['Max efficiency', '98.0%'], ['Monitoring', 'Wi-Fi + app'], ['Enclosure', 'IP65, outdoor rated'], ['Dimensions', '21.7 x 16.1 x 8.3 in'], ['Weight', '58 lb']],
      inc: ['1 x Power Hub 8 kW hybrid inverter', 'Wall mounting bracket', 'Backup gateway and CT sensors', 'Printed installation guide'],
      war: [['12 years', 'Product warranty'], ['Up to 20', 'Years with extended plan'], ['Free', 'App and monitoring setup']],
      pairs: ['night-cell', 'clear-glass', 'zero-bill'] },
    { id: 'night-cell', n: 6, name: 'Night Cell', cat: 'Battery', variant: '10 kWh', price: 5200, isNew: false, sku: 'NC-10K', rating: 4.9, reviews: 73,
      f: [['10 kWh', 'Storage'], ['6,000', 'Charge cycles'], ['10 yrs', 'Warranty']],
      d: 'Stores the day’s sun for evenings and outages. Slim, silent and wall-mounted.',
      long: 'Night Cell stores the energy your panels make during the day and gives it back after sunset or during an outage. A slim, silent wall unit with 10 kWh of usable storage is enough to run a typical home through the evening.',
      specs: [['Usable capacity', '10 kWh'], ['Chemistry', 'LiFePO4 (lithium iron phosphate)'], ['Continuous power', '5 kW'], ['Cycle life', '6,000 cycles'], ['Round-trip efficiency', '95%'], ['Dimensions', '39.4 x 23.6 x 7.9 in'], ['Weight', '240 lb'], ['Install', 'Wall or floor, indoor or outdoor']],
      inc: ['1 x Night Cell 10 kWh battery', 'Wall mounting plate', 'Communication and power cables', 'Printed installation guide'],
      war: [['10 years', 'Product warranty'], ['70%', 'Capacity retained after 10 years'], ['Free', 'App and monitoring setup']],
      pairs: ['power-hub', 'sun-peak', 'zero-bill'] },
    { id: 'volt-dock', n: 7, name: 'Volt Dock', cat: 'EV charger', variant: '7.4 kW', price: 690, isNew: false, sku: 'VD-74', rating: 4.8, reviews: 118,
      f: [['7.4 kW', 'Charging speed'], ['Solar', 'First charging'], ['IP65', 'Outdoor rated']],
      d: 'Charge your car with your own sunshine. Smart scheduling for the cheapest, cleanest energy.',
      long: 'Volt Dock is a 7.4 kW home EV charger that can prefer your own solar power. Set a schedule, or let it charge when your panels have spare energy, and cut the cost of every mile you drive.',
      specs: [['Charging power', '7.4 kW (32 A, single phase)'], ['Solar-first mode', 'Yes'], ['Connector', 'Type 1 (J1772)'], ['Cable length', '18 ft'], ['Enclosure', 'IP65, outdoor rated'], ['Connectivity', 'Wi-Fi + app'], ['Dimensions', '10.2 x 6.3 x 3.5 in'], ['Weight', '9 lb']],
      inc: ['1 x Volt Dock 7.4 kW charger', 'Wall mounting bracket', 'Cable holder', 'Printed installation guide'],
      war: [['5 years', 'Product warranty'], ['Free', 'App and scheduling setup'], ['Yes', 'Works with any EV']],
      pairs: ['sun-peak', 'power-hub', 'zero-bill'] },
    { id: 'zero-bill', n: 8, name: 'Zero Bill', cat: 'Controller', variant: 'Smart', price: 390, isNew: true, sku: 'ZB-SMART', rating: 4.9, reviews: 41,
      f: [['Live', 'App control'], ['Auto', 'Load shifting'], ['$0', '7-year plan']],
      d: 'The brain of your system, always in balance. Guards your bill, hour by hour.',
      long: 'Zero Bill watches your solar, battery, home and grid, and moves your biggest loads (water heater, EV charger, laundry) to the sunniest hours. It is the brain that squeezes the last dollar out of your system.',
      specs: [['Control', 'Live app, schedules and alerts'], ['Load shifting', 'Automatic'], ['Connectivity', 'Wi-Fi + Ethernet'], ['Works with', 'Grid Link, Power Hub, Night Cell, Volt Dock'], ['Data', 'Hourly and daily reports'], ['Dimensions', '6.1 x 4.3 x 1.4 in'], ['Weight', '1 lb'], ['Power', '12 V adapter included']],
      inc: ['1 x Zero Bill smart controller', 'Power adapter', 'Mounting screws and clip', 'Printed quick-start guide'],
      war: [['7 years', 'Product warranty'], ['$0', 'Software plan for 7 years'], ['Free', 'Remote setup help']],
      pairs: ['grid-link', 'night-cell', 'volt-dock'] }
  ];
  var byId = {}; P.forEach(function (p) { byId[p.id] = p; p.img = 'assets/images/kits/0' + p.n + '.webp'; });

  function read() { try { var v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function write(m) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {} fire(); }
  var mem = null;   /* fallback when localStorage is blocked */
  function fire() { try { window.dispatchEvent(new CustomEvent('ssq:change')); } catch (e) {} }
  var S = window.SSQ = {
    products: P, FREE_AT: FREE_AT,
    get: function (id) { return byId[id] || null; },
    usd: function (n) { return '$' + Math.round(n).toLocaleString('en-US'); },
    map: function () { return read(); },
    items: function () { var m = read(); return Object.keys(m).filter(function (k) { return byId[k] && m[k] > 0; }).map(function (k) { return { p: byId[k], qty: m[k] }; }); },
    add: function (id, qty) { if (!byId[id]) return; var m = read(); m[id] = Math.min(99, (m[id] || 0) + (qty || 1)); write(m); },
    setQty: function (id, qty) { var m = read(); if (qty <= 0) delete m[id]; else m[id] = Math.min(99, qty); write(m); },
    remove: function (id) { var m = read(); delete m[id]; write(m); },
    count: function () { return S.items().reduce(function (a, i) { return a + i.qty; }, 0); },
    total: function () { return S.items().reduce(function (a, i) { return a + i.qty * i.p.price; }, 0); },
    clear: function () { write({}); }
  };

  /* header badge: a bag icon with the number of items, links to the quote page */
  function paint() {
    var n = S.count();
    /* the header button "Get an Instant Quote": goes to your quote when it has items, otherwise to the shop to start one */
    [].forEach.call(document.querySelectorAll('.bar .cta'), function (c) { c.setAttribute('href', n > 0 ? 'quote.html' : 'shop.html#catalog'); });
    [].forEach.call(document.querySelectorAll('.qbag'), function (a) {
      var b = a.querySelector('.qn'); if (!b) return;
      var was = b.textContent; b.textContent = n; a.classList.toggle('has', n > 0);
      a.setAttribute('aria-label', 'Your quote, ' + n + (n === 1 ? ' item' : ' items'));
      if (was !== String(n) && b.animate) b.animate([{ transform: 'scale(.4)' }, { transform: 'scale(1.35)', offset: .6 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
    });
  }
  window.addEventListener('ssq:change', paint);
  window.addEventListener('storage', function (e) { if (e.key === KEY) paint(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();

  /* remember the last page the visitor was on (not the quote page itself), so the quote page can offer a "Back" button */
  try {
    var path = location.pathname.split('/').pop() || 'index.html';
    if (path.indexOf('quote.html') < 0) {
      var nm = path.indexOf('index') === 0 ? 'Home' : (document.title.split('|')[0] || '').trim() || 'previous page';
      sessionStorage.setItem('ss-last-page', JSON.stringify({ href: path + location.search, label: nm }));
    }
  } catch (e) {}
})();
