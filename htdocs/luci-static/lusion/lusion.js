/*
 * Lusion — theme runtime (non-LuCI helper: color mode, mobile menu drawer)
 * Licensed under the Apache License 2.0.
 */
(function () {
	'use strict';

	var root = document.documentElement;
	var MODE_KEY = 'lusion-mode';
	var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

	function readMode() {
		try {
			var m = localStorage.getItem(MODE_KEY);
			return (m === 'light' || m === 'dark' || m === 'auto') ? m : 'auto';
		} catch (e) {
			return 'auto';
		}
	}

	function resolveDark(mode) {
		return mode === 'dark' || (mode === 'auto' && !!(mq && mq.matches));
	}

	function applyMode(mode) {
		var dark = resolveDark(mode);
		root.setAttribute('data-theme', dark ? 'dark' : 'light');
		root.setAttribute('data-darkmode', String(dark));

		var btns = document.querySelectorAll('#ls-mode [data-mode]');
		for (var i = 0; i < btns.length; i++)
			btns[i].classList.toggle('active', btns[i].getAttribute('data-mode') === mode);

		var compact = document.getElementById('ls-mode-compact');
		if (compact) {
			compact.setAttribute('data-current', mode);
			compact.setAttribute('title', mode === 'auto' ? '跟随系统' : (mode === 'dark' ? '夜间模式' : '日间模式'));
		}
	}

	function setMode(mode) {
		try { localStorage.setItem(MODE_KEY, mode); } catch (e) {}
		applyMode(mode);
	}

	/* ---------- theme tone (front-end only, persisted in localStorage) ---------- */

	var TONE_KEY = 'lusion-tone';
	var TONES = [
		{ id: 'xinglan', zh: '星蓝', en: 'Star Blue', c1: '#5b7cfa', c2: '#8b5cf6' },
		{ id: 'bihai', zh: '碧海', en: 'Ocean', c1: '#0ea5e9', c2: '#14b8a6' },
		{ id: 'senlv', zh: '森绿', en: 'Forest', c1: '#22c55e', c2: '#059669' },
		{ id: 'hupo', zh: '琥珀', en: 'Amber', c1: '#f59e0b', c2: '#f97316' },
		{ id: 'feiying', zh: '绯樱', en: 'Rose', c1: '#f43f5e', c2: '#ec4899' },
		{ id: 'shimo', zh: '石墨', en: 'Graphite', c1: '#64748b', c2: '#475569' }
	];

	function isEn() {
		return /^en/i.test(root.getAttribute('lang') || '');
	}

	function toneDef(id) {
		for (var i = 0; i < TONES.length; i++)
			if (TONES[i].id === id)
				return TONES[i];
		return null;
	}

	function readTone() {
		try {
			var t = localStorage.getItem(TONE_KEY);
			return toneDef(t) ? t : 'xinglan';
		} catch (e) {
			return 'xinglan';
		}
	}

	function applyTone(id) {
		var tone = toneDef(id) || TONES[0];
		root.setAttribute('data-tone', tone.id);

		var label = isEn() ? tone.en : tone.zh;
		var cur = document.getElementById('ls-tone-current');
		if (cur)
			cur.textContent = isEn() ? 'Current: ' + label : '当前：' + label;

		var btn = document.getElementById('ls-tone-btn');
		if (btn) {
			var title = isEn() ? 'Switch theme tone (current: ' + label + ')' : '切换主题色调（当前：' + label + '）';
			btn.setAttribute('title', title);
			btn.setAttribute('aria-label', title);
			btn.setAttribute('data-current', tone.id);
		}

		var items = document.querySelectorAll('#ls-tone-list .ls-tone-item');
		for (var i = 0; i < items.length; i++) {
			var active = items[i].getAttribute('data-tone') === tone.id;
			items[i].classList.toggle('active', active);
			items[i].setAttribute('aria-selected', active ? 'true' : 'false');
		}
		return tone;
	}

	function setTone(id) {
		var tone = toneDef(id);
		if (!tone)
			return applyTone(readTone());
		try { localStorage.setItem(TONE_KEY, tone.id); } catch (e) {}
		return applyTone(tone.id);
	}

	function renderToneList(list) {
		while (list.firstChild)
			list.removeChild(list.firstChild);

		TONES.forEach(function (t) {
			var item = document.createElement('button');
			item.type = 'button';
			item.className = 'ls-tone-item';
			item.setAttribute('role', 'option');
			item.setAttribute('data-tone', t.id);

			var sw = document.createElement('span');
			sw.className = 'ls-tone-swatch';
			sw.style.background = 'linear-gradient(135deg, ' + t.c1 + ', ' + t.c2 + ')';

			var name = document.createElement('span');
			name.className = 'ls-tone-item-name';
			name.textContent = isEn() ? t.en : t.zh;

			var check = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
			check.setAttribute('class', 'ls-tone-check');
			check.setAttribute('viewBox', '0 0 24 24');
			check.setAttribute('fill', 'none');
			check.setAttribute('stroke', 'currentColor');
			check.setAttribute('stroke-width', '2.2');
			check.setAttribute('stroke-linecap', 'round');
			check.setAttribute('stroke-linejoin', 'round');
			check.setAttribute('aria-hidden', 'true');
			var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
			path.setAttribute('d', 'm5 12.5 4.5 4.5L19 7.5');
			check.appendChild(path);

			item.appendChild(sw);
			item.appendChild(name);
			item.appendChild(check);
			list.appendChild(item);
		});
	}

	function initTone() {
		applyTone(readTone());

		var wrap = document.getElementById('ls-tone-picker');
		if (!wrap)
			return;
		var btn = wrap.querySelector('#ls-tone-btn');
		var pop = wrap.querySelector('#ls-tone-pop');
		var list = wrap.querySelector('#ls-tone-list');
		if (!btn || !pop || !list)
			return;

		renderToneList(list);
		applyTone(readTone());

		function setOpen(open) {
			pop.hidden = !open;
			btn.setAttribute('aria-expanded', open ? 'true' : 'false');
			wrap.classList.toggle('open', !!open);
		}

		btn.addEventListener('click', function (ev) {
			ev.stopPropagation();
			setOpen(pop.hidden);
		});

		list.addEventListener('click', function (ev) {
			var item = ev.target.closest ? ev.target.closest('.ls-tone-item') : null;
			if (!item)
				return;
			setTone(item.getAttribute('data-tone'));
		});

		document.addEventListener('click', function (ev) {
			if (!wrap.contains(ev.target))
				setOpen(false);
		});

		document.addEventListener('keydown', function (ev) {
			if (ev.key === 'Escape')
				setOpen(false);
		});
	}

	function setMenuOpen(open) {
		document.body.classList.toggle('ls-menu-open', !!open);
		var panel = document.getElementById('ls-mobile-panel');
		if (panel)
			panel.setAttribute('aria-hidden', open ? 'false' : 'true');
	}

	function init() {
		applyMode(readMode());
		initTone();

		var modeWrap = document.getElementById('ls-mode');
		if (modeWrap) {
			modeWrap.addEventListener('click', function (ev) {
				var btn = ev.target.closest ? ev.target.closest('[data-mode]') : null;
				if (btn)
					setMode(btn.getAttribute('data-mode'));
			});
		}

		var compact = document.getElementById('ls-mode-compact');
		if (compact) {
			compact.addEventListener('click', function () {
				var order = ['auto', 'light', 'dark'];
				var cur = readMode();
				setMode(order[(order.indexOf(cur) + 1) % order.length]);
			});
		}

		if (mq) {
			var onChange = function () { if (readMode() === 'auto') applyMode('auto'); };
			if (mq.addEventListener) mq.addEventListener('change', onChange);
			else if (mq.addListener) mq.addListener(onChange);
		}

		var menuBtn = document.getElementById('ls-menu-btn');
		if (menuBtn)
			menuBtn.addEventListener('click', function () { setMenuOpen(!document.body.classList.contains('ls-menu-open')); });

		var scrim = document.getElementById('ls-scrim');
		if (scrim)
			scrim.addEventListener('click', function () { setMenuOpen(false); });

		var closeBtn = document.getElementById('ls-mobile-close');
		if (closeBtn)
			closeBtn.addEventListener('click', function () { setMenuOpen(false); });

		document.addEventListener('keydown', function (ev) {
			if (ev.key === 'Escape')
				setMenuOpen(false);
		});

		initTableScroll();
		initIndicators();
	}

	/* The theme renders LuCI indicators (e.g. poll status) as icon-only circular
	   buttons. Keep their native text as an accessible name / hover tooltip. */
	function decorateIndicators() {
		var box = document.getElementById('indicators');
		if (!box)
			return;
		var items = box.querySelectorAll('[data-indicator]');
		for (var i = 0; i < items.length; i++) {
			var el = items[i];
			if (el.getAttribute('title') || el.getAttribute('aria-label'))
				continue;
			var label = (el.textContent || '').trim() || '刷新';
			el.setAttribute('title', label);
			el.setAttribute('aria-label', label);
		}
	}

	function initIndicators() {
		decorateIndicators();
		var box = document.getElementById('indicators');
		if (box && window.MutationObserver)
			new MutationObserver(decorateIndicators).observe(box, { childList: true, subtree: true });
	}

	function isLumenPage() {
		return /\/admin\/services\/lumen(?:\/|$)/.test(window.location.pathname);
	}

	function isOverviewPage() {
		return /\/admin\/lusion\/overview(?:\/|$)/.test(window.location.pathname);
	}

	/* Lumen uses LuCI GridSection tables with many columns. On phones turn each row into a
	   labeled card so all fields and the row actions stay visible without sideways scrolling. */
	function decorateLumenTables(root) {
		var lumen = isLumenPage();
		if (document.body)
			document.body.classList.toggle('ls-lumen', lumen);
		if (!lumen)
			return;
		var tables = root.querySelectorAll('table.cbi-section-table');
		for (var i = 0; i < tables.length; i++) {
			var t = tables[i];
			t.classList.add('ls-card-table');
			var ths = [];
			var th = t.querySelectorAll('thead th');
			for (var h = 0; h < th.length; h++)
				ths.push((th[h].textContent || '').trim());
			var rows = t.querySelectorAll('tbody tr.cbi-section-table-row');
			for (var r = 0; r < rows.length; r++) {
				var cells = rows[r].children;
				for (var c = 0; c < cells.length; c++) {
					if (cells[c].tagName === 'TD')
						cells[c].setAttribute('data-label', ths[c] || '');
				}
			}
		}
	}

	/* Generic CBI / plugin tables: give every body cell a column label so the
	   phone layout can render each row as a readable card instead of making the
	   user scroll sideways. Only tables with a THEAD and plain TD rows qualify. */
	function decorateCardTables(root) {
		var tables = root.querySelectorAll('table');
		for (var i = 0; i < tables.length; i++) {
			var t = tables[i];
			if (t.closest && t.closest('.ls-no-cards'))
				continue;
			if (t.classList.contains('ls-card-table'))
				continue;
			if (t.parentElement && t.parentElement.closest && t.parentElement.closest('table'))
				continue;
			var allRows = Array.prototype.slice.call(t.querySelectorAll('tr'));
			if (!allRows.length)
				continue;
			var theadRows = allRows.filter(function (r) { return !!r.closest('thead'); });
			var bodyRows = allRows.filter(function (r) {
				return !r.closest('thead') && !r.classList.contains('table-titles');
			});
			var headRow = theadRows.length ? theadRows[0] : null;
			if (!headRow) {
				for (var q = 0; q < allRows.length; q++) {
					if (allRows[q].classList.contains('table-titles') || allRows[q].querySelector('th')) {
						headRow = allRows[q];
						break;
					}
				}
			}
			if (headRow)
				bodyRows = bodyRows.filter(function (r) { return r !== headRow; });
			if (!bodyRows.length)
				continue;
			if (bodyRows.some(function (r) { return !!r.querySelector('th'); }))
				continue;
			var labels = [];
			var headerlessActions = false;
			if (headRow) {
				var headCells = Array.prototype.filter.call(headRow.children, function (c) {
					return c.tagName === 'TH' || c.tagName === 'TD';
				});
				labels = headCells.map(function (c) { return (c.textContent || '').trim(); });
			}
			else {
				/* The interfaces table is a headerless GridSection:
				   [status box] [interface details] [row actions].
				   Treat it as a card list on phones instead of leaving a
				   desktop-width table that overflows the viewport. */
				headerlessActions = t.classList.contains('cbi-section-table') &&
					bodyRows.every(function (r) {
						var last = r.lastElementChild;
						return !!last && last.classList && last.classList.contains('cbi-section-actions');
					});
				/* Headerless key/value tables (e.g. Prism diagnostic panels):
				   two cells per row with a single <strong>/<b> label in the first
				   cell. Convert them to cards too, otherwise long badges in the
				   value column squeeze the label into a vertical strip. */
				var headerlessKv = !headerlessActions && bodyRows.every(function (r) {
					var cells = r.children;
					if (!cells || cells.length !== 2 || cells[0].tagName !== 'TD' || cells[1].tagName !== 'TD')
						return false;
					var first = cells[0];
					if (first.children.length !== 1)
						return false;
					var tag = first.children[0].tagName;
					return tag === 'STRONG' || tag === 'B';
				});
				if (!headerlessActions && !headerlessKv)
					continue;
			}
			var kv = !headerlessActions && labels.length < 2;
			if (kv) {
				var twoCols = bodyRows.every(function (r) { return r.children.length === 2; });
				if (!twoCols)
					continue;
			}
			t.classList.add('ls-card-table');
			if (headRow && !headRow.closest('thead') && !headRow.classList.contains('table-titles'))
				headRow.classList.add('ls-card-table-head');
			if (kv)
				t.classList.add('ls-kv-table');
			for (var r2 = 0; r2 < bodyRows.length; r2++) {
				var cells = bodyRows[r2].children;
				for (var c = 0; c < cells.length; c++) {
					if (cells[c].tagName !== 'TD')
						continue;
					if (kv) {
						cells[c].setAttribute('data-label', '');
						continue;
					}
					cells[c].setAttribute('data-label', labels[c] || '');
					/* A grid cell with several bare children puts every child in its own
					   grid slot; fall back to a stacked label/value layout for those. */
					var nodes = 0;
					for (var k = 0; k < cells[c].childNodes.length; k++) {
						var node = cells[c].childNodes[k];
						if (node.nodeType === 1 || (node.nodeType === 3 && node.nodeValue && node.nodeValue.trim()))
							nodes++;
					}
					if (nodes > 1)
						cells[c].classList.add('ls-card-stacked');
				}
			}
		}
	}

	/* On phones, long page/section intro paragraphs take over the whole screen.
	   Fold them to two lines with a 展开/收起 toggle, matching Vantage's help fold. */
	function decorateDescriptions(root) {
		var mobile = document.documentElement.clientWidth <= 900;
		var descs = root.querySelectorAll('.cbi-map-descr, .cbi-section-descr');
		for (var i = 0; i < descs.length; i++) {
			var desc = descs[i];
			var btn = desc.querySelector(':scope > .ls-desc-toggle');
			if (!mobile) {
				if (btn) btn.parentNode.removeChild(btn);
				desc.classList.remove('ls-foldable', 'ls-expanded');
				continue;
			}
			var raw = (desc.textContent || '').replace(/(展开|收起)\s*$/, '').trim();
			if (raw.length < 70 || !desc.clientWidth || desc.querySelector('input, select, textarea, .cbi-dropdown, .cbi-dynlist')) {
				if (btn) btn.parentNode.removeChild(btn);
				desc.classList.remove('ls-foldable', 'ls-expanded');
				continue;
			}
			var wasExpanded = desc.classList.contains('ls-expanded');
			desc.classList.remove('ls-foldable', 'ls-expanded');
			var lh = parseFloat(window.getComputedStyle(desc).lineHeight) || parseFloat(window.getComputedStyle(desc).fontSize) * 1.65 || 20;
			var long = desc.scrollHeight > lh * 2.35;
			if (!long) {
				if (btn) btn.parentNode.removeChild(btn);
				continue;
			}
			if (!btn) {
				btn = document.createElement('button');
				btn.type = 'button';
				btn.className = 'ls-desc-toggle';
				btn.setAttribute('aria-label', '展开或收起说明');
				btn.textContent = '展开';
				btn.setAttribute('aria-expanded', 'false');
				btn.addEventListener('click', function (ev) {
					ev.preventDefault();
					ev.stopPropagation();
					var box = ev.currentTarget.parentNode;
					var expanded = box.classList.toggle('ls-expanded');
					var label = expanded ? '收起' : '展开';
					ev.currentTarget.textContent = label;
					ev.currentTarget.setAttribute('aria-expanded', expanded ? 'true' : 'false');
				});
				btn._lsInit = true;
				desc.appendChild(btn);
			} else if (!btn._lsInit) {
				btn.addEventListener('click', function (ev) {
					ev.preventDefault();
					ev.stopPropagation();
					var box = ev.currentTarget.parentNode;
					var expanded = box.classList.toggle('ls-expanded');
					var label = expanded ? '收起' : '展开';
					ev.currentTarget.textContent = label;
					ev.currentTarget.setAttribute('aria-expanded', expanded ? 'true' : 'false');
				});
			}
			btn._lsInit = true;
			desc.classList.add('ls-foldable');
			if (wasExpanded) desc.classList.add('ls-expanded');
			var want = wasExpanded ? '收起' : '展开';
			if (btn.textContent !== want) btn.textContent = want;
			btn.setAttribute('aria-expanded', wasExpanded ? 'true' : 'false');
		}
	}

	/* LuCI CBI tables are wider than a phone screen; wrap them so they can scroll sideways
	   instead of being clipped. Runs on initial load and whenever LuCI swaps the page view. */
	function wrapTables() {
		var root = document.getElementById('maincontent');
		if (!root)
			return;
		decorateLumenTables(root);
		decorateCardTables(root);
		decorateDescriptions(root);
		if (document.documentElement.clientWidth > 900)
			return;
		var tables = root.querySelectorAll('.table');
		for (var i = 0; i < tables.length; i++) {
			var t = tables[i];
			if (t.classList.contains('ls-card-table'))
				continue;
			var par = t.parentNode;
			if (!par || (par.classList && par.classList.contains('ls-table-scroll')))
				continue;
			var w = document.createElement('div');
			w.className = 'ls-table-scroll';
			par.insertBefore(w, t);
			w.appendChild(t);
		}
	}

	function initTableScroll() {
		wrapTables();
		var root = document.getElementById('maincontent');
		if (!root || !window.MutationObserver)
			return;
		/* Lusion's own dashboard refreshes its DOM every 3 s; there are no CBI
		   tables to wrap there, so don't rescan the whole page on every mutation. */
		if (isOverviewPage())
			return;
		var timer = null;
		new MutationObserver(function () {
			if (timer)
				clearTimeout(timer);
			timer = setTimeout(wrapTables, 30);
		}).observe(root, { childList: true, subtree: true });
		window.addEventListener('resize', function () {
			if (timer)
				clearTimeout(timer);
			timer = setTimeout(wrapTables, 120);
		});
	}

	window.Lusion = {
		mode: readMode,
		setMode: setMode,
		tone: readTone,
		setTone: setTone,
		openMenu: function () { setMenuOpen(true); },
		closeMenu: function () { setMenuOpen(false); }
	};

	if (document.readyState === 'loading')
		document.addEventListener('DOMContentLoaded', init);
	else
		init();
})();