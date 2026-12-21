// Step 9: Completion. An order-style confirmation that follows the real outcome of the request (ob/services/lead.js): sending, received,
// active (only when the server says so), sent, saved on this device, or failed with a retry. It never shows an active trial,
// a payment or an order number that a server did not return.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, P = A.pricing;
  var OK = { received: 1, active: 1 };
  function kind(c) { return (c && c.kind) || A.state.reqKind || (A.state.flow === 'trial' ? 'trial' : 'subscribe'); }
  function planId(c) { return (c && c.plan) || A.state.reqPlan || (A.state.flow === 'trial' ? P.TRIAL_PLAN : A.state.plan); }
  function sk(c, st, part) { return (kind(c) === 'subscribe' ? 'n6.ss.' : 'n6.st.') + st + '.' + part; }
  function label(c) { var p = P.byId(planId(c)) || P.byId(P.TRIAL_PLAN); return t('plan.' + p.id + '.name') + ' · ' + (kind(c) === 'trial' ? t('pc.trial', { n: p.freeTrialDays }) : A.inr(p.price) + t('plan.perYear') + ' · ' + t('f5.subReq')); }
  function cur() { return A.lead.cur || { state: A.state.trialState || 'saved', ref: A.state.trialRef, kind: A.state.reqKind, plan: A.state.reqPlan }; }
  function summaryText(c) {
    var s = A.state, cat = s.cat === 'other' && s.catOther ? s.catOther : t('i.' + (s.cat || 'other') + '.name');
    return [t(kind(c) === 'trial' ? 'n6.file.t' : 'n6.file.ts'), '', t('f.name') + ': ' + (s.name || ''), t('f.cat') + ': ' + cat, t('f5.custName') + ': ' + (s.custName || ''), t('f5.address') + ': ' + (s.address || ''),
      t('n5.plan') + ': ' + label(c), t('n6.status') + ': ' + t(sk(c, c.state, 't')), c.ref ? t('n6.ref') + ': ' + c.ref : '', '', t(kind(c) === 'trial' ? 'n6.file.note' : 'n6.file.notes'), new Date().toISOString().slice(0, 10)].filter(function (x, i, a) { return x !== '' || a[i - 1] !== ''; }).join('\n');
  }
  function download(c) {
    var u = URL.createObjectURL(new Blob([summaryText(c)], { type: 'text/plain;charset=utf-8' })), a = h('a', { href: u, download: 'aiqr-' + kind(c) + '-summary.txt' });
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
  }
  A.steps[9] = function (ctx) {
    var s = A.state, cat = s.cat === 'other' && s.catOther ? s.catOther : t('i.' + (s.cat || 'other') + '.name');
    var title = h('h1', { tabindex: '-1' }), sub = h('p', { class: 'lede' }), stat = h('p', { class: 'dn-status', role: 'status', 'aria-live': 'polite' }), steps = h('ol', { class: 'dn-steps' }), acts = h('div', { class: 'dn-acts' });
    var check = h('span', { class: 'dn-check', 'aria-hidden': 'true' }, h('svg', { viewBox: '0 0 52 52', ns: 1 }, h('circle', { cx: 26, cy: 26, r: 23, class: 'c', ns: 1 }), h('path', { d: 'M15 27l8 8 15-17', class: 'k', ns: 1 })), h('i', { class: 'ring' }));
    var plan = h('b', null), rows = h('dl', { class: 'dn-rows' });
    function row(k, v) { return [h('dt', null, t(k)), h('dd', null, v)]; }
    function btn(cls, key, fn, icon) { return h('button', { class: 'btn ' + cls, type: 'button', on: { click: fn } }, icon ? U.icon(icon) : null, t(key)); }
    function paint(c) {
      var st = c.state, ok = !!OK[st] || st === 'sent', trial = kind(c) === 'trial', p = P.byId(planId(c)) || P.byId(P.TRIAL_PLAN);
      ctx.page.dataset.state = st === 'sending' ? 'sending' : (st === 'fail' || st === 'saved') ? 'warn' : 'ok'; ctx.page.setAttribute('aria-busy', st === 'sending' ? 'true' : 'false');
      title.textContent = st === 'sending' ? t('n6.st.sending.t') : ok ? t('n6.head') : t('n6.head.no');
      sub.textContent = st === 'sending' ? t('n6.st.sending.d') : t(sk(c, st, 'd'));
      stat.replaceChildren(h('b', null, t('n6.status') + ': '), t(sk(c, st, 't')) + (c.ref ? ' · ' + t('n6.ref') + ': ' + c.ref : ''));
      rows.replaceChildren.apply(rows, [].concat(row('f.name', s.name || t('demo.yourShop')), row('f.cat', cat), row('n5.plan', t('plan.' + p.id + '.name')), trial ? row('dn.trial', t('cmp.days', { n: p.freeTrialDays })) : row('dn.price', A.inr(p.price) + t('plan.perYear')), row('n6.status', t(sk(c, st, 't')))));
      steps.replaceChildren.apply(steps, (st === 'sending' ? [] : ok ? [1, 2, 3].map(function (i) { return t((trial ? 'n6.next.ok' : 'n6.next.sok') + i); }) : [1, 2].map(function (i) { return t('n6.next.no' + i); })).map(function (x) { return h('li', null, x); }));
      acts.replaceChildren();
      if (st === 'fail' || st === 'saved') acts.append(btn('pri', 'n6.retry', function () { A.lead.submit(kind(c), planId(c)); }, 'redo'));
      if (st !== 'sending') acts.append(btn(ok ? 'pri' : 'ghost', 'n6.dl', function () { download(c); }, 'save'), btn('text', 'n6.help', function () { A.openSupport(); }, 'help'), btn('sec', 'n6.done', function () { A.go(1); }));
    }
    ctx.onDestroy(A.lead.on(paint));
    ctx.page.append(h('div', { class: 'wrap narrow dn' }, h('div', { class: 'dn-card gl' }, h('span', { class: 'mini-logo' }, h('img', { src: A.assets.mark, alt: 'Amuwa', width: 30, height: 30, decoding: 'async' })), check, h('figure', { class: 'dn-sf' }, h('img', { src: A.assets.storefront(s.cat, 's'), alt: '', width: 560, height: 560 })), title, sub, stat, rows, h('h2', { class: 'dn-h' }, t('dn.next')), steps, acts, h('p', { class: 'hint' }, t('dn.local')))));
    paint(cur());
    return { hideNext: true };
  };
})();
