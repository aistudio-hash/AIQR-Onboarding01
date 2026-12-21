// Step 2: Business category. A searchable grid of every category (18 core + the extended list); search matches names and synonyms.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, I = A.industries;
  A.steps[2] = function (ctx) {
    var nameOf = function (id) { return t('i.' + id + '.name'); }, cards = {};
    var status = h('p', { class: 'cat-count hint', role: 'status', 'aria-live': 'polite' });
    var other = U.field({ name: 'catOther', label: 'f.catOther', ph: 'f.catOtherPh', max: 40 }); other.classList.add('cat-other'); other.hidden = A.state.cat !== 'other';
    var search = h('input', { class: 'inp cat-search', type: 'search', id: 'catq', placeholder: t('cat.searchPh'), 'aria-label': t('cat.search'), autocomplete: 'off', spellcheck: 'false' });
    function card(it) {
      var inp = h('input', { type: 'radio', name: 'cat', value: it.id }); inp.checked = A.state.cat === it.id;
      inp.addEventListener('change', function () {
        A.set({ cat: it.id }); other.hidden = it.id !== 'other'; if (it.id === 'other') other.querySelector('input').focus();
        A.assets.preload([A.assets.storefront(it.id, 'l'), A.assets.owner(it.id)]);
        U.showErrors(ctx.page, {}, false);
      });
      var el = h('label', { class: 'cat-card' }, inp, h('span', { class: 'cat-thumb' }, h('img', { src: A.assets.storefront(it.id, 't'), alt: '', loading: 'lazy', decoding: 'async', width: 560, height: 560 })), h('span', { class: 'cat-nm' }, nameOf(it.id)), h('span', { class: 'cat-tick', 'aria-hidden': 'true' }, U.icon('check')));
      cards[it.id] = el; return el;
    }
    var coreGrid = h('div', { class: 'cat-grid' }, I.LIST.filter(function (i) { return i.core; }).map(card));
    var moreGrid = h('div', { class: 'cat-grid' }, I.LIST.filter(function (i) { return !i.core; }).map(card));
    var coreH = h('h2', { class: 'cat-h' }, t('cat.core')), moreH = h('h2', { class: 'cat-h' }, t('cat.more'));
    var none = h('p', { class: 'cat-none', hidden: true }, t('f.catNone'));
    function filter() {
      var hits = I.search(search.value, nameOf), ok = {}; hits.forEach(function (i) { ok[i.id] = 1; });
      I.LIST.forEach(function (i) { cards[i.id].hidden = !ok[i.id]; });
      var c1 = I.LIST.filter(function (i) { return i.core && ok[i.id]; }).length, c2 = I.LIST.filter(function (i) { return !i.core && ok[i.id]; }).length;
      coreH.hidden = coreGrid.hidden = !c1; moreH.hidden = moreGrid.hidden = !c2; none.hidden = !!(c1 + c2);
      status.textContent = search.value.trim() ? t('cat.found', { n: c1 + c2 }) : '';
    }
    search.addEventListener('input', filter);
    var fld = h('div', { class: 'fld', 'data-f': 'cat' }, h('p', { class: 'msg', role: 'alert' }));
    ctx.page.append(h('div', { class: 'wrap' },
      h('header', { class: 'sh' }, h('p', { class: 'kick' }, t('st.2')), h('h1', null, t('cat.h1')), h('p', { class: 'lede' }, t('cat.lede'))),
      h('div', { class: 'cat-bar gl' }, U.icon('search'), search),
      status, fld, coreH, coreGrid, moreH, moreGrid, none, other));
    filter();
    return { fields: ['cat', 'catOther'], cta: 'nav.continue' };
  };
})();
