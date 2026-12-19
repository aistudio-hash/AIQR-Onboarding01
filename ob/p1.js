// Page 1: "Let's build your business." Four fields (business name, category, and the owner's optional name and phone) with the
// storefront changing live beside them. The business name is rendered as real signboard text on the category's storefront.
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

  A.chapters[1] = function () {
    return { layout: 'form', acts: [function (ctx, tl) {
      var sf = A.storefront(), other, off, warm = '';
      var nameF = U.field({ name: 'name', label: 'f.name', ph: 'f.namePh', max: 40, auto: 'organization' });
      var cat = combo(function (c) { other.hidden = c !== 'other'; if (c === 'other') other.querySelector('input').focus(); });
      other = U.field({ name: 'catOther', label: 'f.catOther', ph: 'f.catOtherPh', max: 40 }); other.hidden = A.state.cat !== 'other';
      var cn = U.field({ name: 'custName', label: 'n1.custName', ph: 'n1.custNamePh', max: 40, auto: 'name', opt: true });
      var cp = U.field({ name: 'custPhone', label: 'n1.custPhone', ph: 'n1.custPhonePh', type: 'tel', mode: 'tel', auto: 'tel', max: 20, opt: true, hint: 'n1.custPhoneHint' });
      off = A.on(function () { sf.update(); var u = A.state.cat && A.assets.scene('owner').url; if (u && u !== warm) { warm = u; A.assets.preload([u]); } }); // the owner photo of the chosen category is ready before Continue
      ctx.onDestroy(off);
      tl.line('n1.head').run(function () {
        var intro = h('p', { class: 'n1-sub reveal' }, t('n1.sub')), f = h('div', { class: 'fields reveal' }, nameF, cat, other, cn, cp);
        ctx.copy.appendChild(intro); ctx.reveal(intro); ctx.copy.appendChild(f); ctx.reveal(f);
        var w = h('div', { class: 'reveal sf-wrap fill' }, sf); ctx.live.appendChild(w); ctx.reveal(w);
      }, 300);
      return { cta: 'cta.p1', fields: ['name', 'cat', 'catOther', 'custPhone'] };
    }] };
  };
})();
