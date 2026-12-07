/* Loader: shown on every load. A 0 to 100% counter runs while the logo is drawn; when the page has loaded it reaches 100%, then the loader blurs and fades away. */
(function () {
	'use strict';
	var ld = document.getElementById('ld'), html = document.documentElement;
	if (!ld) { return; }
	var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var MIN = reduced ? 200 : 2100, start = Date.now(), loaded = document.readyState === 'complete', p = 0, over = false;
	var num = ld.querySelector('[data-ld-num]');
	function finish() {
		if (over) { return; }
		over = true; ld.classList.add('done');
		setTimeout(function () { ld.hidden = true; html.classList.remove('ld-on'); }, reduced ? 50 : 1300);
	}
	function tick() {
		if (over) { return; }
		var t = Date.now() - start;
		var target = loaded && t >= MIN ? 100 : Math.min(88, t / MIN * 88);
		p += (target - p) * 0.14;
		if (target === 100 && p > 99.4) { p = 100; }
		if (num) { num.textContent = Math.round(p); }
		if (p === 100) { setTimeout(finish, 350); } else { requestAnimationFrame(tick); }
	}
	window.addEventListener('load', function () { loaded = true; });
	setTimeout(finish, 7000);
	tick();
})();
