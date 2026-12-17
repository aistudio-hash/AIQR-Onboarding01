// Chapter 2: the only chapter that is a form on purpose. One headline, a searchable category list, the business name,
// an optional referral code, and the storefront changing live beside it.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, I = A.industries;

  function combo(onPick) {
    var s = A.state, nameOf = function (id) { return t('i.' + id + '.name'); }, open = false, act = -1, items = [];
    var id = 'cat' + Math.random().toString(36).slice(2, 6);
    var inp = h('input', { class: 'combo-in', id: id, type: 'text', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': id + 'l', 'aria-autocomplete': 'list', 'aria-describedby': id + 'e', autocomplete: 'off', spellcheck: 'false', placeholder: t('f.catPh') });
    var list = h('ul', { class: 'combo-list', id: id + 'l', role: 'listbox', 'aria-label': t('f.cat') });
    var wrap = h('div', { class: 'combo' }, inp, list);
    var field = h('div', { class: 'fld', 'data-f': 'cat' }, h('label', { for: id }, t('f.cat')), wrap, h('p', { class: 'msg', id: id + 'e', role: 'alert' }));
    function label() { return s.cat ? nameOf(s.cat) : ''; }
    function render(q) {
      items = I.search(q, nameOf); list.replaceChildren();
      if (!items.length) list.appendChild(h('li', { class: 'none', role: 'presentation' }, t('f.catNone')));
      items.forEach(function (it, i) {
        list.appendChild(h('li', { role: 'option', id: id + 'o' + i, 'aria-selected': String(A.state.cat === it.id), class: i === act ? 'act' : '', on: { mousedown: function (e) { e.preventDefault(); pick(it.id); } } }, nameOf(it.id)));
      });
      if (act >= 0) inp.setAttribute('aria-activedescendant', id + 'o' + act); else inp.removeAttribute('aria-activedescendant');
    }
    // open downwards when there is room inside the stage, otherwise upwards, and never taller than the room that is there
    function place() {
      var st = wrap.closest('.stg') || document.documentElement, b = st.getBoundingClientRect(), r = inp.getBoundingClientRect();
      var below = b.bottom - r.bottom - 12, above = r.top - b.top - 12, up = below < 200 && above > below;
      wrap.classList.toggle('up', up); list.style.maxHeight = Math.max(120, Math.min(260, up ? above : below)) + 'px';
    }
    function show(v) { open = v; if (v) place(); wrap.classList.toggle('open', v); inp.setAttribute('aria-expanded', v); }
    function pick(cat) { A.set({ cat: cat }); inp.value = nameOf(cat); show(false); onPick(cat); }
    inp.addEventListener('focus', function () { inp.select(); act = -1; render(''); show(true); });
    inp.addEventListener('click', function () { if (!open) { render(''); show(true); } });
    inp.addEventListener('input', function () { act = 0; render(inp.value); show(true); });
    inp.addEventListener('blur', function () { show(false); inp.value = label(); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!open) { render(inp.value === label() ? '' : inp.value); show(true); } act = (act + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % Math.max(items.length, 1); render(inp.value === label() ? '' : inp.value); var o = list.children[act]; if (o && o.scrollIntoView) o.scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter' && open && items[act]) { e.preventDefault(); pick(items[act].id); }
      else if (e.key === 'Escape' && open) { e.preventDefault(); show(false); inp.value = label(); }
    });
    inp.value = label(); field.focus = function () { inp.focus(); };
    return field;
  }

  A.chapters[2] = function () {
    return { layout: 'form', acts: [function (ctx, tl) {
      var sf = A.storefront(), other, nameF, refF, rest, off;
      var cat = combo(function (c) { other.hidden = c !== 'other'; if (c === 'other') other.querySelector('input').focus(); else openRest(true); });
      other = U.field({ name: 'catOther', label: 'f.catOther', ph: 'f.catOtherPh', max: 40 }); other.hidden = A.state.cat !== 'other';
      nameF = U.field({ name: 'name', label: 'f.name', ph: 'f.namePh', max: 40, auto: 'organization' });
      refF = U.field({ name: 'ref', label: 'f.ref', ph: 'f.refPh', max: 20, auto: 'off' });
      rest = h('div', { class: 'reveal-fld fields' }, nameF, refF);
      function openRest(focus) { if (rest.classList.contains('in')) return; ctx.reveal(rest, 'in'); if (focus && !A.reduced()) setTimeout(function () { var i = nameF.querySelector('input'); if (i) i.focus({ preventScroll: true }); }, 420); }
      off = A.on(function () { sf.update(); if (A.state.cat === 'other') openRest(); }); ctx.onDestroy(off);

      tl.line('b2.head').run(function () {
        var f = h('div', { class: 'fields reveal' }, cat, other, rest); ctx.copy.appendChild(f); ctx.reveal(f);
        var w = h('div', { class: 'reveal sf-wrap fill' }, sf); ctx.live.appendChild(w); ctx.reveal(w);
        if (A.state.cat) openRest(false);
      }, 300);
      return { cta: 'cta.c2', fields: ['cat', 'catOther', 'name', 'ref'] };
    }] };
  };
})();
