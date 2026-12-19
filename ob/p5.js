// Page 5: the Basic plan free trial. Only what a trial request genuinely needs: who to contact, a phone, a city, and consent. Business name and
// category come from page 1. The footer button sends the request; the result (page 6) says only what is actually true.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, P = A.pricing, R = A.rules;

  A.chapters[5] = function () {
    return { layout: 'wide', acts: [function (ctx, tl) {
      var plan = P.byId('basic');
      function row(label, value, page) {
        return h('div', { class: 'srow' }, h('span', null, t(label)), h('b', null, value || '–'),
          h('button', { class: 'btn text', type: 'button', 'aria-label': t('nav.edit') + ': ' + t(label), on: { click: function () { A.go(page); } } }, t('nav.edit')));
      }
      function review() {
        var s = A.state, cat = s.cat === 'other' && s.catOther ? s.catOther : s.cat ? t('i.' + s.cat + '.name') : '';
        return h('section', { class: 'ssec t-review', 'aria-labelledby': 'trvT' }, h('h2', { id: 'trvT' }, t('n5.review')),
          row('f.name', s.name, 1), row('f.cat', cat, 1),
          h('div', { class: 'srow' }, h('span', null, t('n5.plan')), h('b', null, t('plan.basic.name') + ' · ' + A.inr(plan.price) + t('plan.perYear')), h('span')),
          h('div', { class: 'srow' }, h('span', null, t('n5.len')), h('b', null, t('n5.lenV')), h('span')));
      }
      var already = h('p', { class: 'note', role: 'status', hidden: true }, t('n5.already'));
      function sync() { already.hidden = !(A.state.trialState === 'received' || A.state.trialState === 'sent' || A.state.trialState === 'active'); }
      ctx.onDestroy(A.on(function (p) { if (p && ('trialState' in p)) sync(); }));
      tl.line('n5.head', 'solve').run(function () {
        ctx.live.classList.add('scroll');
        var form = h('form', { class: 'tform', novalidate: true, 'aria-labelledby': 'tfT', on: { submit: function (e) { e.preventDefault(); A.next(); } } },
          h('h2', { id: 'tfT' }, t('n5.form')),
          U.field({ name: 'custName', label: 'n1.custName', ph: 'n1.custNamePh', max: 40, auto: 'name' }),
          U.field({ name: 'custPhone', label: 'n1.custPhone', ph: 'n1.custPhonePh', type: 'tel', mode: 'tel', auto: 'tel', max: 20, hint: 'n5.phoneHint' }),
          U.field({ name: 'city', label: 'n5.city', ph: 'n5.cityPh', max: 40, auto: 'address-level2' }),
          U.check({ name: 'consent', label: 'n5.consent' }), h('p', { class: 'hint' }, t('n5.privacy')), already);
        var side = h('aside', { class: 't-side' }, h('h2', null, t('n5.incl')), h('ul', { class: 'pf' }, plan.feats.map(function (f) { return h('li', null, U.icon('check'), Array.isArray(f) ? t(f[0], { n: f[1].toLocaleString('en-IN') }) : t(f)); })), h('p', { class: 'hint' }, t('n5.noPay')));
        var w = h('div', { class: 'reveal wrapw t5' }, h('div', { class: 't-main' }, h('p', { class: 'n1-sub' }, t('n5.sub')), review(), form), side); ctx.live.appendChild(w); ctx.reveal(w); sync();
      }, 400);
      return { cta: 'cta.p5', fields: ['custName', 'custPhone', 'city', 'consent'], onNext: function () {
        var st = A.state.trialState;
        if (st === 'received' || st === 'sent' || st === 'active') { A.go(6); return; } // already sent: never a second request
        if (A.lead.busy()) return;
        A.lead.submit('trial', 'basic'); A.go(6);
      } };
    }] };
  };
})();
