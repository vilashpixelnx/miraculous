/* Pages option A: version switch, auto-playing list and a preview that scrolls through the page. */
(function () {
	'use strict';
	var root = document.getElementById('pages');
	if (!root) { return; }
	var DATA = {
		v2: { label: 'Version 2', dir: 'bootstrap5/version2/', img: 'landing/img/pages-full/', pages: [
			['index', 'Home', 'Banner, about, works, services, process and journal'], ['about', 'About', 'The artist, the numbers and the journey'],
			['services', 'Services', 'What you offer and how you work'], ['portfolio', 'Portfolio', 'Paintings in a grid with a category filter'],
			['works', 'Selected Works', 'An expanding panel gallery'], ['single-portfolio', 'Single Portfolio', 'One project, told in detail'],
			['blog', 'Blog', 'The journal with the latest posts'], ['single-blog', 'Single Blog', 'A post with search and categories'],
			['contact', 'Contact', 'A working contact form'], ['search', 'Search', 'Live search results'], ['error', '404 Error', 'A friendly page not found']] },
		v1: { label: 'Version 1', dir: 'bootstrap5/version1/', img: 'landing/img/pages-v1/', pages: [
			['index', 'Home', 'Big slider, services and latest work'], ['about', 'About', 'About the artist and the team'],
			['services', 'Services', 'Services and skills'], ['portfolio', 'Portfolio', 'Sketch frames with a category filter'],
			['single-portfolio', 'Single Portfolio', 'One portfolio item'], ['blog', 'Blog', 'Blog list with large pictures'],
			['single-blog', 'Single Blog', 'A blog post'], ['contact', 'Contact', 'Contact form and map'],
			['search', 'Search', 'The search page'], ['error', '404 Error', 'The error page']] }
	};
	var STEP = 7000;
	var list = root.querySelector('.pa-list'), sw = root.querySelector('.pa-switch'), pill = root.querySelector('.pa-pill');
	var img = document.getElementById('paImg'), view = img.parentNode, url = document.getElementById('paUrl');
	var num = document.getElementById('paNum'), nameEl = document.getElementById('paName'), desc = document.getElementById('paDesc'), link = document.getElementById('paLink');
	var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var ver = 'v2', idx = 0, anim = null, token = 0, tabs = [], visible = false, timer = null, startedAt = 0, left = STEP;

	root.style.setProperty('--dur', STEP + 'ms');

	function build() {
		list.innerHTML = '';
		DATA[ver].pages.forEach(function (p, i) {
			var b = document.createElement('button');
			b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', 'false');
			b.innerHTML = '<small>' + (i < 9 ? '0' : '') + (i + 1) + '</small><span>' + p[1] + '</span><i><svg viewBox="0 0 12 12" fill="none"><path d="M2 10L10 2M10 2H3.5M10 2v6.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></i>';
			b.addEventListener('click', function () { show(i, true); });
			b.addEventListener('keydown', function (e) {
				var n = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : null;
				if (n === null) { return; }
				e.preventDefault(); n = (n + tabs.length) % tabs.length; tabs[n].focus(); show(n, true);
			});
			list.appendChild(b);
		});
		tabs = Array.prototype.slice.call(list.children);
	}

	function scrollImg() {
		if (anim) { anim.cancel(); anim = null; }
		if (reduced) { return; }
		var d = img.getBoundingClientRect().height - view.clientHeight;
		if (d < 20) { return; }
		anim = img.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-' + d + 'px)' }],
			{ duration: Math.max(8000, d * 13), delay: 700, endDelay: 900, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
		if (root.classList.contains('paused')) { anim.pause(); }
	}

	function restartBar() {
		tabs.forEach(function (b) { b.removeAttribute('data-run'); });
		void list.offsetWidth;
		tabs[idx].setAttribute('data-run', '1');
		left = STEP; startedAt = Date.now();
		schedule();
	}

	function schedule() {
		clearTimeout(timer);
		if (!visible || root.classList.contains('paused')) { return; }
		startedAt = Date.now();
		timer = setTimeout(function () { show((idx + 1) % tabs.length, false); }, left);
	}

	function show(i, user) {
		idx = i;
		var P = DATA[ver], p = P.pages[i], my = ++token;
		tabs.forEach(function (b, k) { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
		if (list.scrollWidth > list.clientWidth + 4) { list.scrollTo({ left: tabs[i].offsetLeft - (list.clientWidth - tabs[i].offsetWidth) / 2, behavior: 'smooth' }); }
		url.textContent = P.dir + p[0] + '.html';
		num.textContent = (i < 9 ? '0' : '') + (i + 1) + ' / ' + P.pages.length + ' \u00b7 ' + P.label;
		nameEl.textContent = p[1]; desc.textContent = p[2];
		link.setAttribute('href', P.dir + p[0] + '.html');
		img.classList.add('out');
		var nx = new Image();
		nx.onload = function () {
			if (my !== token) { return; }
			img.src = nx.src; img.alt = p[1] + ' page of ' + P.label;
			img.classList.remove('out'); scrollImg();
		};
		nx.src = P.img + p[0] + '.jpg';
		restartBar();
	}

	function setVersion(v) {
		if (v === ver) { return; }
		ver = v;
		sw.setAttribute('data-v', v);
		Array.prototype.forEach.call(sw.querySelectorAll('button'), function (b) { b.setAttribute('aria-selected', b.getAttribute('data-v') === v ? 'true' : 'false'); });
		build(); show(0, true);
	}

	function sizePill() {
		var btns = sw.querySelectorAll('button');
		pill.style.width = btns[0].offsetWidth + 'px';
		sw.style.setProperty('--sx', btns[0].offsetWidth + 'px');
		if (ver === 'v1') { pill.style.width = btns[1].offsetWidth + 'px'; sw.style.setProperty('--sx', btns[0].offsetWidth + 'px'); }
	}

	Array.prototype.forEach.call(sw.querySelectorAll('button'), function (b) {
		b.addEventListener('click', function () { setVersion(b.getAttribute('data-v')); sizePill(); });
	});
	document.getElementById('paPrev').addEventListener('click', function () { show((idx - 1 + tabs.length) % tabs.length, true); });
	document.getElementById('paNext').addEventListener('click', function () { show((idx + 1) % tabs.length, true); });

	function pause() { if (root.classList.contains('paused')) { return; } root.classList.add('paused'); clearTimeout(timer); left = Math.max(400, left - (Date.now() - startedAt)); if (anim) { anim.pause(); } }
	function resume() { if (!root.classList.contains('paused')) { return; } root.classList.remove('paused'); schedule(); if (anim) { anim.play(); } }
	var holders = [root.querySelector('.pa-grid')];
	holders.forEach(function (h) { h.addEventListener('mouseenter', pause); h.addEventListener('mouseleave', resume); h.addEventListener('focusin', pause); h.addEventListener('focusout', resume); });

	if ('IntersectionObserver' in window) {
		new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) { schedule(); } else { clearTimeout(timer); } }, { threshold: 0.35 }).observe(root);
	} else { visible = true; }

	build(); sizePill();
	if (reduced) { visible = false; }
	show(0, false);
	window.addEventListener('resize', function () { scrollImg(); sizePill(); });
})();
