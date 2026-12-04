/* Back-to-top button: appears after the banner. */
(function () {
	'use strict';
	var b = document.querySelector('.to-top');
	if (!b) { return; }
	function run() { b.classList.toggle('show', window.pageYOffset > window.innerHeight * 0.8); }
	run();
	window.addEventListener('scroll', run, { passive: true });
})();

/* Mobile menu: the hamburger opens the nav list under the hero header. */
(function () {
	'use strict';
	var head = document.querySelector('.head'), btn = document.querySelector('.menu-btn');
	if (!head || !btn) { return; }
	function set(open) { head.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
	btn.addEventListener('click', function () { set(!head.classList.contains('open')); });
	head.addEventListener('click', function (e) { if (e.target.closest('.nav a')) { set(false); } });
	window.addEventListener('resize', function () { if (window.innerWidth > 991) { set(false); } });
})();

/* Sticky header: slides in once the hero is scrolled past, marks the section in view, and has its own mobile menu. */
(function () {
	'use strict';
	var sh = document.getElementById('sh'), hero = document.getElementById('fit');
	if (!sh || !hero) { return; }
	var btn = sh.querySelector('.sh-menu'), links = Array.prototype.slice.call(sh.querySelectorAll('.sh-nav a'));
	var targets = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
	function set(open) { sh.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
	function run() {
		var y = window.pageYOffset, on = y > hero.offsetHeight - 120;
		sh.classList.toggle('show', on);
		if (!on) { set(false); }
		var cur = -1;
		targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top <= 140) { cur = i; } });
		links.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
	}
	btn.addEventListener('click', function () { set(!sh.classList.contains('open')); });
	sh.addEventListener('click', function (e) { if (e.target.closest('.sh-nav a')) { set(false); } });
	window.addEventListener('scroll', run, { passive: true });
	window.addEventListener('resize', run);
	run();
})();
