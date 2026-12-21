// Reusable UI: icons, form fields, dialogs (drawer, sheet), chat bubbles, toast.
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
    full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', fullx: 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5', demo: 'M4 5h16v11H4zM9 20h6M12 16v4M10 8.5v4l3.5-2z',
    qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2zM7 7h0M17 7h0M7 17h0',
    wa: 'M4 20l1.4-4.200A8 8 0 1 1 8.300 18.700zM9 9c0 3 3 6 6 6l1.200-1.500-2-1-1 .700c-.800-.400-1.500-1.100-1.900-1.900l.700-1-1-2z',
    store: 'M4 9l1.500-5h13L20 9M4 9v11h16V9M4 9c0 2 3 2 4 0 1 2 3 2 4 0 1 2 3 2 4 0 1 2 4 2 4 0M10 20v-5h4v5',
    tag: 'M3 12V4h8l10 10-8 8zM7.500 8.500h0', gift2: 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13', bag: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',
    wheel: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18M3 12h18M5.600 5.600l12.800 12.800M18.400 5.600L5.600 18.400',
    scratch: 'M4 6h16v12H4zM7 15l3-4 2 2 3-4 2 3', trophy: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v2a3 3 0 0 0 3 3M16 6h3v2a3 3 0 0 1-3 3M12 13v4M8 20h8M10 17h4',
    chart: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3', users: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2 20a7 7 0 0 1 14 0M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14a6 6 0 0 1 4 6',
    megaphone: 'M3 10v4h4l8 5V5L7 10zM18 9a4 4 0 0 1 0 6', shield: 'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z M9 12l2.500 2.500L16 10', link: 'M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1',
    sparkle: 'M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
    list: 'M8 6h12M8 12h12M8 18h12M4 6h0M4 12h0M4 18h0', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', video: 'M4 6h11v12H4zM15 10l5-3v10l-5-3', mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4',
    printer: 'M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z', thumb: 'M8 11v9H4v-9zM8 11l4-8c2 0 3 1 3 3l-.5 3H19a2 2 0 0 1 2 2.300l-1 6A2 2 0 0 1 18 20H8',
    info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h0', arrow: 'M5 12h14M13 6l6 6-6 6', globe2: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18',
    phoneoff: 'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2zM4 4l16 16', bolt: 'M13 3L5 14h6l-1 7 8-11h-6z', bell: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21a2 2 0 0 0 4 0'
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

  U.slug = function (x) { return String(x || '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 24) || 'yourbusiness'; };
  U.bubble = function (text, who, meta) { return h('div', { class: 'bub ' + who }, h('span', null, text), meta ? h('small', null, meta) : null); };
  U.typing = function () { return h('div', { class: 'bub in typing', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')); };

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

// a plan-matrix value as words ('Unlimited', 'Limited', 5,000), shared by the solutions and plans steps
window.AIQR.planValue = function (v) { var A = window.AIQR; if (v === 'Unlimited') return A.t('cmp.unlimited'); if (v === 'Limited') return A.t('cmp.limited'); if (typeof v === 'number') return v.toLocaleString('en-IN'); return String(v); };
