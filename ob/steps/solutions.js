// Step 5: Interactive solutions and the customer's phone. Left: a grid of sixteen solutions (icon, name, short benefit) grouped in four;
// a card opens its detail with "Back to Solutions". Right: the phone, "Try Your Customer's Experience", with thirteen working demos.
// Below 1100px a switch toggles between the two panes, and a phone tap opens the phone full size in a bottom sheet.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, S = A.solutions, P = A.pricing;
  function has(k) { return A.strings.en[k] != null; }

  // where a solution is included, only from the plan matrix; nothing is implied when the matrix does not list it
  function availability(s) {
    if (!s.field) return null;
    var name = function (p) { return t('plan.' + p.id + '.name'); }, ids = P.plansWith(s.field);
    if (s.field === 'businessLinks' || s.field === 'whatsappMessages') return t('sol.avail.vals', { label: t(s.field === 'businessLinks' ? 'cmp.r.links' : 'cmp.r.msgs'), list: P.PLANS.map(function (p) { return name(p) + ': ' + (p[s.field] ? A.planValue(p[s.field]) : t('cmp.no')); }).join(' · ') });
    if (ids.length === P.PLANS.length) return t('sol.avail.all');
    return t('sol.avail.some', { plans: P.PLANS.filter(function (p) { return ids.indexOf(p.id) !== -1; }).map(name).join(', ') });
  }

  // small illustrations for the solutions that have no phone screen of their own (all labelled illustrative)
  function visual(s) {
    var v = A.vars();
    if (s.id === 'crm') return h('div', { class: 'viz crm' }, h('p', { class: 'demo-note' }, t('sol.illus')),
      h('div', { class: 'kpis' }, [['sol.crm.k1', 'users', '248'], ['sol.crm.k2', 'qr', '1,420'], ['sol.crm.k3', 'gift', '96']].map(function (k) { return h('div', { class: 'kpi' }, U.icon(k[1]), h('b', null, k[2]), h('small', null, t(k[0]))); })),
      h('div', { class: 'bars', role: 'img', 'aria-label': t('sol.crm.bars') }, [38, 52, 44, 66, 58, 80, 72].map(function (n) { return h('i', { style: { height: n + '%' } }); })));
    if (s.id === 'meta') return h('ol', { class: 'viz steps3' }, [1, 2, 3].map(function (n) { return h('li', null, h('span', { class: 'n' }, n), h('span', null, t('sol.meta.s' + n))); }));
    if (s.id === 'smm') return h('div', { class: 'viz flow' }, h('p', { class: 'demo-note' }, t('sol.illus')), [['megaphone', 'sol.smm.f1'], ['arrow', ''], ['users', 'sol.smm.f2'], ['arrow', ''], ['wa', 'sol.smm.f3']].map(function (f) { return f[1] ? h('div', { class: 'fl' }, U.icon(f[0]), h('span', null, t(f[1]))) : h('span', { class: 'fa', 'aria-hidden': 'true' }, U.icon('arrow')); }));
    return null;
  }

  A.steps[5] = function (ctx) {
    var wide = function () { return window.matchMedia('(min-width: 1100px)').matches; }, cat = A.state.cat || 'other', fit = A.industries.fit(cat);
    var phone, pane = h('div', { class: 'sol-pane' });
    function expand(id, opts) {
      if (wide()) return false;
      var big = A.phone.create({ cls: 'big', expanded: true }); if (id !== 'home') big.open(id, opts);
      U.sheet(h('div', { class: 'phone-wrap' }, big.el), { cls: 'phone-sheet', label: t('ph.aria'), onClose: big.destroy }); return true;
    }
    function tryOn(id) { if (!expand(id)) { phone.open(id); var e = ctx.page.querySelector('.ph-col'); if (e && e.scrollIntoView) e.scrollIntoView({ block: 'nearest', behavior: A.reduced() ? 'auto' : 'smooth' }); } }
    phone = A.phone.create({ expand: expand });
    ctx.onDestroy(phone.destroy);

    function grid() {
      return h('div', { class: 'sol-groups' }, S.GROUPS.map(function (g) {
        return h('section', { class: 'sol-g', 'aria-labelledby': 'sg-' + g }, h('h2', { id: 'sg-' + g }, t('sol.g.' + g)),
          h('div', { class: 'sol-grid' }, S.LIST.filter(function (s) { return s.group === g; }).map(function (s) {
            var rec = fit.indexOf(s.id) !== -1;
            return h('button', { class: 'scard gl' + (rec ? ' rec' : ''), type: 'button', 'data-sol': s.id, on: { click: function () { show(s.id); } } },
              h('span', { class: 'sc-ic', 'aria-hidden': 'true' }, U.icon(s.icon)), h('span', { class: 'sc-t' }, t('sol.' + s.id + '.t')), h('span', { class: 'sc-b' }, t('sol.' + s.id + '.b')),
              rec ? h('span', { class: 'sc-rec' }, t('sol.fit')) : null);
          })));
      }));
    }
    function detail(s) {
      var av = availability(s), viz = visual(s), v = A.vars();
      return h('article', { class: 'sdet gl', 'aria-labelledby': 'sdT' },
        h('button', { class: 'btn text sm back', type: 'button', id: 'solBack', on: { click: function () { show(''); } } }, U.icon('back'), t('n3.back')),
        h('div', { class: 'sd-h' }, h('span', { class: 'sc-ic lg', 'aria-hidden': 'true' }, U.icon(s.icon)), h('h2', { id: 'sdT', tabindex: '-1' }, t('sol.' + s.id + '.t'))),
        h('p', { class: 'sd-d' }, t('sol.' + s.id + '.d')),
        h('p', { class: 'sd-u' }, h('b', null, t('sol.inYours')), ' ', t('sol.' + s.id + '.u', v)),
        viz,
        s.phone ? h('button', { class: 'btn pri', type: 'button', on: { click: function () { tryOn(s.phone); } } }, U.icon('phone'), t('sol.try')) : null,
        av ? h('p', { class: 'sd-av' }, h('b', null, t('n3.avail') + ': '), av) : null,
        s.note ? h('p', { class: 'hint' }, t(s.note)) : null);
    }
    function show(id) {
      A.set({ sol: id }, true); var s = id && S.byId(id);
      pane.replaceChildren(s ? detail(s) : grid());
      var f = pane.querySelector(s ? '#sdT' : '.scard'); if (s && f) f.focus({ preventScroll: true });
      if (s) pane.scrollIntoView && ctx.view.scrollTo({ top: 0, behavior: A.reduced() ? 'auto' : 'smooth' });
    }
    var tabs = h('div', { class: 'seg2', role: 'tablist' }, ['sol', 'ph'].map(function (k) {
      return h('button', { type: 'button', role: 'tab', 'data-pane': k, 'aria-selected': String(k === 'sol'), on: { click: function () { setPane(k); } } }, t(k === 'sol' ? 'sol.tab' : 'ph.tab'));
    }));
    function setPane(k) { ctx.page.dataset.pane = k; [].forEach.call(tabs.children, function (b) { b.setAttribute('aria-selected', String(b.dataset.pane === k)); }); }
    ctx.page.dataset.pane = 'sol';
    ctx.page.append(h('div', { class: 'wrap sol-wrap' },
      h('header', { class: 'sh' }, h('p', { class: 'kick' }, t('st.5')), h('h1', null, t('sol.h1')), h('p', { class: 'lede' }, t('sol.lede', A.vars()))), tabs,
      h('div', { class: 'sol-cols' }, h('div', { class: 'sol-col' }, pane),
        h('aside', { class: 'ph-col', 'aria-labelledby': 'phH' }, h('h2', { id: 'phH' }, t('ph.h')), h('p', { class: 'hint' }, t('ph.hint')), phone.el))));
    show(A.state.sol && S.byId(A.state.sol) ? A.state.sol : '');
    return { cta: 'sol.cta' };
  };
})();
