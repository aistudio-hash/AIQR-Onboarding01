// Reusable UI: icons, form fields, tabs, phone mockup, drawer, step player, toast.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = (A.ui = {});

  var P = {
    back: 'M15 5l-7 7 7 7', fwd: 'M9 5l7 7-7 7', save: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6', bookmark: 'M7 3.5h10a1 1 0 0 1 1 1V21l-6-4.2L6 21V4.5a1 1 0 0 1 1-1z', moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
    sun: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
    help: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4zM17 14h3v5h-3zM17 19c0 1.5-1.5 2-4 2', close: 'M6 6l12 12M18 6L6 18',
    phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z',
    chat: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', check: 'M5 12.5l4.5 4.5L19 7.5',
    pin: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
    play: 'M7 4l13 8-13 8z', pause: 'M7 5v14M17 5v14', redo: 'M20 5v5h-5M20 10A8 8 0 1 0 18 17', send: 'M4 12l16-8-6 16-3-7z',
    star: 'M12 3l2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z', calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
    globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', heart: 'M12 20s-8-5-8-11a4.500 4.500 0 0 1 8-2.500A4.500 4.500 0 0 1 20 9c0 6-8 11-8 11z',
    gift: 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-3 0-5-1-4-3s4 0 4 3zm0 0c3 0 5-1 4-3s-4 0-4 3z', x: 'M6 6l12 12M18 6L6 18', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
    camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z', upload: 'M12 16V4M7 9l5-5 5 5M5 20h14',
    doc: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6', mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
    vol: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11', mute: 'M4 9h4l5-4v14l-5-4H4zM16 9l5 6M21 9l-5 6',
    full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', fullx: 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5', demo: 'M4 5h16v11H4zM9 20h6M12 16v4M10 8.5v4l3.5-2z'
  };
  U.icon = function (n, cls) { return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', class: cls }, h('path', { d: P[n], ns: 1 })); };

  // ---------- fields ----------
  var uid = 0;
  function errSlot(id) { return h('p', { class: 'msg', id: id, role: 'alert' }); }
  U.field = function (o) {
    var id = 'f' + (++uid), v = A.state[o.name], tag = o.tag || 'input';
    var inp = h(tag, { class: 'inp', id: id, name: o.name, type: o.type || 'text', placeholder: o.ph ? t(o.ph) : null, inputmode: o.mode, autocomplete: o.auto || 'off', maxlength: o.max, 'aria-describedby': id + 'e', spellcheck: 'false' });
    inp.value = v == null ? '' : v;
    inp.addEventListener('input', function () { var p = {}; p[o.name] = inp.value; A.set(p); if (o.onInput) o.onInput(inp.value); });
    var wrap = h('div', { class: 'fld', 'data-f': o.name }, h('label', { for: id }, t(o.label), o.opt ? h('span', { class: 'opt' }, ' (' + t('opt.optional') + ')') : null), inp, errSlot(id + 'e'));
    if (o.hint) wrap.insertBefore(h('p', { class: 'hint' }, t(o.hint)), wrap.lastChild);
    wrap.input = inp; return wrap;
  };
  U.select = function (o) {
    var id = 'f' + (++uid), sel = h('select', { class: 'inp', id: id, name: o.name, 'aria-describedby': id + 'e', autocomplete: o.auto || 'off' });
    if (o.ph) sel.appendChild(h('option', { value: '' }, t(o.ph)));
    o.opts.forEach(function (x) { sel.appendChild(h('option', { value: x[0] }, x[1])); });
    sel.value = A.state[o.name] == null ? '' : A.state[o.name];
    sel.addEventListener('change', function () { var p = {}; p[o.name] = o.num ? +sel.value : sel.value; A.set(p); if (o.onInput) o.onInput(sel.value); });
    return h('div', { class: 'fld', 'data-f': o.name }, o.label ? h('label', { for: id }, t(o.label)) : null, sel, errSlot(id + 'e'));
  };
  // radio group: opts = [[value, labelText]]
  U.choice = function (o) {
    var g = 'g' + (++uid), id = g + 'e', cur = A.state[o.name];
    var box = h('fieldset', { class: 'grp', 'data-f': o.name, 'aria-describedby': id }, h('legend', null, t(o.label), o.opt ? h('span', { class: 'opt' }, ' (' + t('opt.optional') + ')') : null),
      h('div', { class: 'seg' }, o.opts.map(function (x) {
        var i = h('input', { type: 'radio', name: g, value: x[0] }); i.checked = cur === x[0];
        i.addEventListener('change', function () { var p = {}; p[o.name] = x[0]; A.set(p); if (o.onChange) o.onChange(x[0]); });
        return h('label', null, i, h('span', null, x[1]));
      })), errSlot(id));
    return box;
  };
  // multi-select chips for an array in state
  U.chips = function (o) {
    var g = 'g' + (++uid), id = g + 'e';
    return h('fieldset', { class: 'grp', 'data-f': o.name, 'aria-describedby': id }, h('legend', null, t(o.label)),
      h('div', { class: 'chips' }, o.opts.map(function (x) {
        var i = h('input', { type: 'checkbox', value: x[0] }); i.checked = (A.state[o.name] || []).indexOf(x[0]) !== -1;
        i.addEventListener('change', function () {
          var list = (A.state[o.name] || []).filter(function (y) { return y !== x[0]; }); if (i.checked) list.push(x[0]);
          if (o.order) list.sort(function (a, b) { return o.order.indexOf(a) - o.order.indexOf(b); });
          var p = {}; p[o.name] = list; A.set(p); if (o.onChange) o.onChange(list);
        });
        return h('label', { class: 'chip' }, i, h('span', null, x[1]));
      })), errSlot(id));
  };
  U.check = function (o) {
    var i = h('input', { type: 'checkbox', name: o.name }); i.checked = !!A.state[o.name];
    i.addEventListener('change', function () { var p = {}; p[o.name] = i.checked; A.set(p); if (o.onChange) o.onChange(i.checked); });
    var id = 'c' + (++uid);
    return h('div', { class: 'fld', 'data-f': o.name }, h('label', { class: 'check' }, i, h('span', null, o.text || t(o.label))), errSlot(id));
  };
  // show errors ({field: msgKey}) inside a root; focuses the first one. Returns true when there were none.
  U.showErrors = function (root, errs, focus) {
    var first = null;
    root.querySelectorAll('[data-f]').forEach(function (n) {
      var k = n.getAttribute('data-f'), key = errs[k], m = n.querySelector('.msg');
      n.classList.toggle('err', !!key);
      var inp = n.querySelector('input,select,textarea');
      if (key) { if (m) m.textContent = t(key); if (inp) inp.setAttribute('aria-invalid', 'true'); if (!first) first = inp || n; }
      else { if (m) m.textContent = ''; if (inp) inp.removeAttribute('aria-invalid'); }
    });
    if (first && focus) { first.scrollIntoView({ block: 'center', behavior: A.reduced() ? 'auto' : 'smooth' }); first.focus({ preventScroll: true }); }
    return !Object.keys(errs).length;
  };

  // ---------- tabs ----------
  // items: [{ id, label, panel }]  returns the container; .select(id) switches programmatically
  U.tabs = function (items, active, onChange) {
    var g = 't' + (++uid), list = h('div', { class: 'tabs', role: 'tablist' }), panels = h('div', { class: 'panels', style: { width: '100%' } }), btns = {}, pans = {};
    function select(id, focus) {
      Object.keys(btns).forEach(function (k) { var on = k === id; btns[k].setAttribute('aria-selected', on); btns[k].tabIndex = on ? 0 : -1; pans[k].hidden = !on; });
      if (focus) btns[id].focus();
      if (onChange) onChange(id);
    }
    items.forEach(function (it, i) {
      var b = h('button', { class: 'tab', role: 'tab', type: 'button', id: g + it.id, 'aria-controls': g + it.id + 'p' }, it.label);
      b.addEventListener('click', function () { select(it.id); });
      b.addEventListener('keydown', function (e) {
        var n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (e.key === 'Home') n = -i; if (e.key === 'End') n = items.length - 1 - i;
        if (n == null) return; e.preventDefault(); select(items[(i + n + items.length) % items.length].id, true);
      });
      btns[it.id] = b; list.appendChild(b);
      pans[it.id] = h('div', { class: 'panel', role: 'tabpanel', id: g + it.id + 'p', 'aria-labelledby': g + it.id, tabindex: 0 }, it.panel); panels.appendChild(pans[it.id]);
    });
    var box = h('div', { class: 'tabset', style: { width: '100%', display: 'grid', gap: '16px', 'justify-items': 'center' } }, list, panels);
    box.select = select; select(active || items[0].id); return box;
  };

  // ---------- device mockup ----------
  U.phone = function (body, cls) {
    return h('div', { class: 'phone ' + (cls || ''), role: 'group', 'aria-label': t('demo.tag') }, h('div', { class: 'scr' },
      h('div', { class: 'sb' }, h('span', null, '9:41'), h('i'), h('em')), h('div', { class: 'body' }, body)));
  };
  U.demoTag = function (key) { return h('span', { class: 'badge' }, t('demo.tag') + (key ? ' · ' + t(key) : '')); };

  // ---------- drawer dialog ----------
  U.drawer = function (titleKey, body) {
    var d = h('dialog', { class: 'drawer', 'aria-labelledby': 'dlgT' + (++uid) });
    d.appendChild(h('div', { class: 'dlg-h' }, h('h2', { id: d.getAttribute('aria-labelledby') }, t(titleKey)),
      h('button', { class: 'ibtn', type: 'button', 'aria-label': t('nav.close'), on: { click: function () { d.close(); } } }, U.icon('close'))));
    d.appendChild(h('div', { class: 'dlg-b' }, body));
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('close', function () { d.remove(); });
    document.body.appendChild(d); d.showModal(); return d;
  };


  // ---------- popup sheet: a larger centred modal on desktop, a bottom sheet on phones (CSS). Focus returns to the opener on close. ----------
  // opts: { cls, label (text for aria-label) or labelledby (id), opener (element to refocus), onClose }
  U.sheet = function (content, opts) {
    opts = opts || {};
    var opener = opts.opener || document.activeElement;
    var d = h('dialog', { class: 'sheet ' + (opts.cls || ''), 'aria-labelledby': opts.labelledby || null, 'aria-label': opts.label || null });
    var x = h('button', { class: 'ibtn sheet-x', type: 'button', 'aria-label': t('nav.close'), on: { click: function () { d.close(); } } }, U.icon('close'));
    d.append(h('div', { class: 'sheet-grip', 'aria-hidden': 'true' }), x, h('div', { class: 'sheet-b' }, content));
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('close', function () { d.remove(); if (opts.onClose) opts.onClose(); if (opener && opener.isConnected && opener.focus) opener.focus({ preventScroll: true }); });
    document.body.appendChild(d); d.showModal();
    var f = d.querySelector('[autofocus]') || d.querySelector('h2'); if (f) { if (!f.hasAttribute('tabindex') && f.tagName === 'H2') f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
    d.replace = function (c) { d.querySelector('.sheet-b').replaceChildren(c); var g = d.querySelector('.sheet-b h2'); if (g) { g.setAttribute('tabindex', '-1'); g.focus({ preventScroll: true }); } };
    return d;
  };

  // ---------- step player: captions + dots + play/pause for short educational sequences ----------
  // prefix: i18n key prefix ('loc.step.' -> 'loc.step.1'..), durs: ms per step, onStep(i) paints the scene
  U.player = function (prefix, n, durs, onStep, vars) {
    var step = 1, playing = false, timer = 0, alive = true;
    var cap = h('p', { class: 'jcap', 'aria-live': 'polite' }), dots = h('div', { class: 'dots', role: 'group', 'aria-label': t('hdr.progress') });
    var btn = h('button', { class: 'ibtn sm', type: 'button', on: { click: function () { if (playing) pause(); else { if (step >= n) goto(1); play(); } } } });
    for (var i = 1; i <= n; i++) (function (i) { dots.appendChild(h('button', { type: 'button', class: 'dot', 'aria-label': t('j.step', { n: i, total: n }) + ': ' + t(prefix + i, vars && vars()), on: { click: function () { pause(); goto(i); } } })); })(i);
    function paint() {
      cap.textContent = t(prefix + step, vars && vars());
      dots.querySelectorAll('.dot').forEach(function (d, i) { d.classList.toggle('now', i + 1 === step); d.classList.toggle('done', i + 1 < step); });
      btn.replaceChildren(U.icon(playing ? 'pause' : (step >= n ? 'redo' : 'play'))); btn.setAttribute('aria-label', playing ? t('nav.pause') : (step >= n ? t('nav.replay') : t('nav.play')));
    }
    function goto(i) { step = Math.max(1, Math.min(n, i)); paint(); onStep(step); }
    function tick() { clearTimeout(timer); if (!playing || !alive) return; timer = setTimeout(function () { if (step >= n) { playing = false; paint(); return; } goto(step + 1); tick(); }, durs[Math.min(step - 1, durs.length - 1)]); }
    function play() { playing = true; paint(); tick(); }
    function pause() { if (playing) { playing = false; clearTimeout(timer); paint(); } }
    var el = h('div', { class: 'j-ctl' }, btn, h('div', { class: 'j-txt' }, cap), dots);
    return { el: el, goto: goto, play: play, pause: pause, step: function () { return step; }, refresh: paint, start: function () { goto(1); if (A.reduced()) goto(n); else play(); }, destroy: function () { alive = false; clearTimeout(timer); } };
  };


  U.slug = function (x) { return String(x || '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 24) || 'yourbusiness'; };
  U.bubble = function (text, who, meta) { return h('div', { class: 'bub ' + who }, h('span', null, text), meta ? h('small', null, meta) : null); };
  U.typing = function () { return h('div', { class: 'bub in typing', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')); };
  U.tile = function (i) { // simple product tile for mock feeds: colour + shape, no text
    var c = ['#EBD9F5', '#F6E3C4', '#D8EBE3', '#F7D9DD', '#DCE6F5', '#F3EAC8'][i % 6], d = ['#6946A1', '#C28A2C', '#23875C', '#B84F4F', '#3F6FB5', '#9A8420'][i % 6];
    var shape = [ '<circle cx="20" cy="20" r="9" fill="' + d + '"/>', '<rect x="11" y="11" width="18" height="18" rx="4" fill="' + d + '"/>', '<path d="M20 9l10 18H10z" fill="' + d + '"/>' ][i % 3];
    return A.svg('<svg viewBox="0 0 40 40" preserveAspectRatio="xMidYMid slice" class="tile" aria-hidden="true"><rect width="40" height="40" fill="' + c + '"/>' + shape + '</svg>');
  };

  var toastT = 0;
  U.toast = function (msg) {
    var n = document.getElementById('toast'); if (!n) return;
    n.textContent = msg; n.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { n.classList.remove('show'); }, 3200);
  };
  U.toast.hide = function () { var n = document.getElementById('toast'); if (n) n.classList.remove('show'); clearTimeout(toastT); };
  U.count = function (el, to, dur, fmt) { // number count-up; jumps straight to the value when motion is reduced
    fmt = fmt || function (n) { return Math.round(n).toLocaleString('en-IN'); };
    if (A.reduced() || !dur) { el.textContent = fmt(to); return; }
    var t0 = performance.now(), from = +el.dataset.v || 0; el.dataset.v = to;
    (function step(now) { var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); })(t0);
  };
})();
