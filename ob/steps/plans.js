// Step 7: Plans and the feature video. Three plan cards from the approved matrix (ob/config/pricing.js, a copy of
// config/plan-configuration.json), each with its own Subscribe button; "See AIQR in Action" (ob/services/video.js, an honest placeholder
// until the official video is supplied); the full comparison with green ticks, red crosses and values; and exactly one shared
// "Start Free Trial" below it (Basic only). There are no per-plan trial buttons.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, P = A.pricing;
  function no() { return h('span', { class: 'cn', role: 'img', 'aria-label': t('cmp.no') }, U.icon('x')); }
  function cell(v, field) {
    if (field === 'freeTrialDays') return v > 0 ? h('span', { class: 'cval' }, t('cmp.days', { n: v })) : no();
    if (field === 'annualPriceINR') return h('span', { class: 'cval price-v' }, A.inr(v));
    if (v === true) return h('span', { class: 'cy', role: 'img', 'aria-label': t('cmp.yes') }, U.icon('check'));
    if (v === false) return no();
    return h('span', { class: 'cval' }, A.planValue(v));
  }
  function highlight(p, f) { // a plan card line, or null when the plan does not include it
    var v = p[f];
    if (f === 'freeTrialDays') return v > 0 ? t('pc.trial', { n: v }) : null;
    if (f === 'rewards') return p.coupons && p.spinTheWheel && p.scratchCards && p.loyaltyPoints ? t('pc.rewards') : null;
    if (f === 'businessLinks') return v ? t('pc.links', { n: A.planValue(v) }) : null;
    if (v === false || v == null) return null;
    if (f === 'customers' || f === 'qrScans') return t('pc.' + f, { n: A.planValue(v) });
    if (f === 'whatsappMessages') return t('pc.msgs', { n: A.planValue(v) });
    if (f === 'metaVerificationAssistance') return t('pc.meta');
    return t('cmp.r.' + { crm: 'crm', webtara: 'webtara', appointo: 'appointo', website: 'website', aiSalesAgent24x7: 'agent', domainAndHosting: 'domain' }[f]);
  }
  A.steps[7] = function (ctx) {
    var cards = P.PLANS.map(function (p) {
      var rid = 'plan-' + p.id, lines = P.HIGHLIGHTS.map(function (f) { return highlight(p, f); }).filter(Boolean);
      return h('article', { class: 'plan gl ' + p.id, 'aria-labelledby': rid + 'n' },
        h('div', { class: 'pbadges' }, p.trial ? h('span', { class: 'badge' }, t('pc.trial', { n: p.freeTrialDays })) : null),
        h('h2', { id: rid + 'n' }, t('plan.' + p.id + '.name')), h('p', { class: 'ptag' }, t('plan.' + p.id + '.tag')),
        h('p', { class: 'price' }, h('b', null, A.inr(p.price)), h('span', null, t('plan.perYear'))),
        h('ul', { class: 'pf' }, lines.map(function (x) { return h('li', null, U.icon('check'), x); })),
        h('button', { class: 'btn sec full', type: 'button', 'data-sub': p.id, 'aria-label': t('n4.subscribe') + ': ' + t('plan.' + p.id + '.name'), on: { click: function () { A.subscribe(p.id); } } }, t('n4.subscribe')));
    });
    var head = h('tr', null, h('th', { scope: 'col' }, t('cmp.feature')), P.PLANS.map(function (p) { return h('th', { scope: 'col' }, t('plan.' + p.id + '.name')); }));
    ctx.page.append(h('div', { class: 'wrap' },
      h('header', { class: 'sh center' }, h('span', { class: 'mini-logo' }, h('img', { src: A.assets.mark, alt: 'Amuwa', width: 30, height: 30, decoding: 'async' })), h('p', { class: 'kick' }, t('st.7')), h('h1', null, t('pl.h1')), h('p', { class: 'lede' }, t('plans.lede'))),
      h('div', { class: 'plans' }, cards),
      h('div', { class: 'plan-video' }, U.video()),
      h('section', { class: 'team gl' }, h('div', null, h('h2', null, t('n4.team.t')), h('p', null, t('n4.team.d'))), h('button', { class: 'btn sec', type: 'button', on: { click: function () { A.openSupport(); } } }, U.icon('help'), t('n4.team.cta'))),
      h('section', { class: 'cmp-wrap gl' }, h('h2', { id: 'cmpT' }, t('n4.cmp.t')),
        h('div', { class: 'tscroll', tabindex: '0', role: 'region', 'aria-labelledby': 'cmpT' }, h('table', { class: 'ctab' }, h('thead', null, head),
          h('tbody', null, P.ROWS.map(function (r) { return h('tr', null, h('th', { scope: 'row' }, t(r[0])), P.PLANS.map(function (p) { return h('td', null, cell(p[r[1]], r[1])); })); })))),
        h('p', { class: 'hint' }, t('cmp.note'))),
      h('section', { class: 'trial-cta gl' }, h('div', null, h('h2', null, t('n4.trial.t')), h('p', null, t('n4.trial.d', { n: P.trialDays() }))),
        h('button', { class: 'btn pri lg', type: 'button', id: 'startTrial', 'data-trial': 'bottom', on: { click: function () { A.startTrial(); } } }, t('trial.cta'), U.icon('fwd')))));
    return { hideNext: true };
  };
})();
