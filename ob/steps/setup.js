// Step 3: Personalised business setup. The business name, city, owner details and three products or services feed every later demo.
// The storefront on the right follows the category and the theme; the name appears on a live glass nameplate (signs inside the art stay as drawn).
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui;
  A.steps[3] = function (ctx) {
    if (!A.state.cat) { A.set({ cat: 'other' }, true); } // a link straight to this step still gets a neutral scene
    var img = h('img', { class: 'sf-img', alt: '', decoding: 'async', width: 1024, height: 1024 }), nm = h('b', { class: 'sf-name' }), ct = h('span', { class: 'sf-cat' });
    var frame = h('figure', { class: 'sf gl', 'aria-label': t('set.sfAria') }, h('div', { class: 'sf-art' }, img), h('figcaption', { class: 'sf-plate' }, nm, ct));
    var chips = h('ul', { class: 'sf-items', 'aria-label': t('set.itemsAria') });
    function paint() {
      var s = A.state, url = A.assets.storefront(s.cat, window.innerWidth < 700 ? 's' : 'l');
      if (img.getAttribute('src') !== url) img.src = url;
      nm.textContent = s.name || t('demo.yourShop'); frame.classList.toggle('ghost', !s.name);
      ct.textContent = (s.cat === 'other' && s.catOther) ? s.catOther : t('i.' + (s.cat || 'other') + '.name') + (s.city ? ' · ' + s.city : '');
      chips.replaceChildren.apply(chips, A.items().map(function (x) { return h('li', null, x); }));
    }
    function itemField(i) {
      var id = 'item' + i, inp = h('input', { class: 'inp', id: id, maxlength: 40, autocomplete: 'off', placeholder: t('i.' + (A.state.cat || 'other') + '.svc' + (i + 1)) });
      inp.value = (A.state.items || [])[i] || '';
      inp.addEventListener('input', function () { var l = (A.state.items || ['', '', '']).slice(); l[i] = inp.value; A.set({ items: l }); });
      return h('div', { class: 'fld' }, h('label', { for: id }, t('set.item', { n: i + 1 })), inp);
    }
    var off = A.on(paint); ctx.onDestroy(off);
    ctx.page.append(h('div', { class: 'wrap split' },
      h('div', { class: 'col-form' },
        h('header', { class: 'sh' }, h('p', { class: 'kick' }, t('st.3')), h('h1', null, t('set.h1')), h('p', { class: 'lede' }, t('set.lede'))),
        h('div', { class: 'form-grid' },
          U.field({ name: 'name', label: 'f.name', ph: 'f.namePh', max: 40, auto: 'organization' }),
          U.field({ name: 'city', label: 'set.city', ph: 'set.cityPh', max: 40, auto: 'address-level2', opt: true }),
          U.field({ name: 'custName', label: 'n1.custName', ph: 'n1.custNamePh', max: 40, auto: 'name', opt: true }),
          U.field({ name: 'custPhone', label: 'n1.custPhone', ph: 'n1.custPhonePh', type: 'tel', mode: 'tel', auto: 'tel', max: 20, opt: true, hint: 'n1.custPhoneHint' })),
        h('fieldset', { class: 'grp items' }, h('legend', null, t('set.items'), h('span', { class: 'opt' }, ' (' + t('opt.optional') + ')')), h('p', { class: 'hint' }, t('set.itemsHint')), h('div', { class: 'form-grid three' }, [0, 1, 2].map(itemField)))),
      h('div', { class: 'col-art' }, frame, chips, h('p', { class: 'hint center' }, t('set.preview')))));
    paint();
    return { fields: ['name', 'custPhone'], cta: 'nav.continue' };
  };
})();
