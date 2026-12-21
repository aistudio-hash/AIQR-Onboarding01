// Step 8: One onboarding form for every Subscribe and every Start Free Trial button. A free trial always means the Basic plan
// (15 days); Subscribe keeps the paid plan that was chosen. Five short sub-steps (A personal, B business, C digital, D WhatsApp API,
// E review and send); Back and Next move between them and the answers stay in the draft (A.state.act is the sub-step).
// Answers from steps 2 and 3 (business, category, name, phone) are prefilled and shown as a summary, never asked twice.
// Nothing here asks for passwords, OTPs or API tokens, no payment is taken, and nothing is uploaded unless uploads are configured.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, P = A.pricing, R = A.rules;
  var STEPS = ['a', 'b', 'c', 'd', 'e'];
  var FIELDS = [['custName', 'custPhone', 'refCode'], ['name', 'cat', 'catOther', 'address', 'maps'], ['ig', 'fb', 'links', 'waNum', 'site'], ['apiStatus', 'docs'], ['consent']];
  function plan() { var s = A.state; return s.flow === 'trial' ? P.byId(P.TRIAL_PLAN) : (P.byId(s.plan) || P.byId(P.TRIAL_PLAN)); }
  function isTrial() { return A.state.flow === 'trial'; }
  A.reqLabel = function () { var p = plan(); return t('plan.' + p.id + '.name') + ' · ' + (isTrial() ? t('pc.trial', { n: p.freeTrialDays }) : A.inr(p.price) + t('plan.perYear') + ' · ' + t('f5.subReq')); };

  function planBar(act) {
    var p = plan();
    return h('div', { class: 'f5-top' },
      h('div', { class: 'f5-plan gl' }, h('span', { class: 'badge' }, t(isTrial() ? 'f5.kind.trial' : 'f5.kind.sub')), h('b', null, t('plan.' + p.id + '.name')),
        h('span', null, isTrial() ? t('pc.trial', { n: p.freeTrialDays }) + ' · ' + t('f5.noPay') : A.inr(p.price) + t('plan.perYear') + ' · ' + t('f5.noPaySub')),
        h('button', { class: 'btn text sm', type: 'button', on: { click: function () { A.go(7); } } }, t('f5.change'))),
      h('ol', { class: 'f5-steps', 'aria-label': t('f5.stepsAria') }, STEPS.map(function (k, i) {
        return h('li', { class: i < act ? 'done' : i === act ? 'now' : '', 'aria-current': i === act ? 'step' : null }, h('span', { class: 'n' }, i < act ? U.icon('check') : String(i + 1)), h('span', { class: 'l' }, t('f5.s.' + k)));
      })));
  }
  function toggle(name, labelKey, onChange) { return U.check({ name: name, label: labelKey, onChange: onChange }); }
  function actA() { return h('div', { class: 'form-grid' },
    U.field({ name: 'custName', label: 'f5.custName', ph: 'n1.custNamePh', max: 60, auto: 'name' }),
    U.field({ name: 'custPhone', label: 'f5.custPhone', ph: 'n1.custPhonePh', type: 'tel', mode: 'tel', auto: 'tel', max: 20, hint: 'f5.phoneHint' }),
    U.field({ name: 'refCode', label: 'f5.ref', ph: 'f5.refPh', max: 24, opt: true, hint: 'f5.refHint' })); }
  function actB() {
    var s = A.state, known = s.name && s.cat && !(s.cat === 'other' && !s.catOther), cat = s.cat === 'other' && s.catOther ? s.catOther : s.cat ? t('i.' + s.cat + '.name') : '';
    var top = known
      ? h('div', { class: 'f5-known gl', 'data-f': 'name' }, h('div', null, h('b', null, s.name), h('small', null, cat + (s.city ? ' · ' + s.city : ''))), h('button', { class: 'btn text sm', type: 'button', on: { click: function () { A.go(3); } } }, t('nav.edit')), h('p', { class: 'msg', role: 'alert' }), h('span', { 'data-f': 'cat' }, h('span', { class: 'msg' })))
      : [U.field({ name: 'name', label: 'f.name', ph: 'f.namePh', max: 40, auto: 'organization' }), U.select({ name: 'cat', label: 'f.cat', ph: 'f.catPh', opts: A.industries.LIST.map(function (i) { return [i.id, t('i.' + i.id + '.name')]; }) }), s.cat === 'other' ? U.field({ name: 'catOther', label: 'f.catOther', ph: 'f.catOtherPh', max: 40 }) : null];
    return h('div', { class: 'form-grid' }, top, U.field({ name: 'address', label: 'f5.address', ph: 'f5.addressPh', tag: 'textarea', max: 240, auto: 'street-address', hint: 'f5.addressHint' }),
      U.field({ name: 'maps', label: 'f5.maps', ph: 'f5.mapsPh', type: 'url', mode: 'url', max: 300, opt: true, hint: 'f5.mapsHint' }));
  }
  function actC() {
    var social = h('div', { class: 'form-grid' }, U.field({ name: 'ig', label: 'f5.ig', ph: 'f5.igPh', mode: 'url', max: 200, opt: true }), U.field({ name: 'fb', label: 'f5.fb', ph: 'f5.fbPh', mode: 'url', max: 200, opt: true }), U.field({ name: 'links', label: 'f5.links', ph: 'f5.linksPh', mode: 'url', max: 400, opt: true, hint: 'f5.linksHint' }));
    var wa = U.field({ name: 'waNum', label: 'f5.wa', ph: 'n1.custPhonePh', type: 'tel', mode: 'tel', auto: 'tel', max: 20, opt: true }), same = h('p', { class: 'hint', role: 'status' });
    var site = U.field({ name: 'site', label: 'f5.site', ph: 'f5.sitePh', type: 'url', mode: 'url', max: 200, opt: true });
    function sync() { social.hidden = !!A.state.noSocial; site.hidden = !!A.state.noSite; wa.hidden = !!A.state.waSame; same.hidden = !A.state.waSame; same.textContent = A.state.waSame ? t('f5.waUses', { phone: A.fmtPhone(R.parsePhone(A.state.custPhone) || A.state.custPhone || '') }) : ''; }
    var box = h('div', { class: 'f5-stack' }, h('fieldset', { class: 'f5-set' }, h('legend', null, t('f5.socialT')), toggle('noSocial', 'f5.noSocial', sync), social),
      h('fieldset', { class: 'f5-set' }, h('legend', null, t('f5.waT')), toggle('waSame', 'f5.waSame', sync), same, wa), h('fieldset', { class: 'f5-set' }, h('legend', null, t('f5.siteT')), toggle('noSite', 'f5.noSite', sync), site));
    sync(); return box;
  }
  function actD() {
    var p = plan();
    return h('div', { class: 'f5-stack' }, h('p', { class: 'f5-lead' }, t('f5.api.lead', { n: p.whatsappMessages.toLocaleString('en-IN') })),
      U.choice({ name: 'apiStatus', label: 'f5.api.q', opt: true, opts: [['yes', t('f5.api.yes')], ['no', t('f5.api.no')], ['unsure', t('f5.api.unsure')]] }),
      p.metaVerificationAssistance ? h('p', { class: 'hint' }, t('f5.api.meta')) : null, U.docs(p.id), h('p', { class: 'f5-safe' }, U.icon('shield'), t('f5.never')));
  }
  function actE(goAct) {
    var s = A.state;
    function row(label, value, opt) { return opt && !value ? null : h('div', { class: 'srow' }, h('span', null, t(label)), h('b', null, value || t('f5.none'))); }
    function block(step, rows) { rows = rows.filter(Boolean); if (!rows.length) rows = [h('p', { class: 'hint' }, t('f5.nothing'))];
      return h('section', { class: 'f5-rv' }, h('div', { class: 'f5-rvh' }, h('h3', null, t('f5.s.' + STEPS[step] + '.t')), h('button', { class: 'btn text sm', type: 'button', 'aria-label': t('nav.edit') + ': ' + t('f5.s.' + STEPS[step] + '.t'), on: { click: function () { goAct(step); } } }, t('nav.edit'))), rows); }
    var cat = s.cat === 'other' && s.catOther ? s.catOther : s.cat ? t('i.' + s.cat + '.name') : '';
    var up = Object.keys(s.docs || {}).filter(function (k) { return s.docs[k] && s.docs[k].id; });
    var docs = !U.docsEnabled(plan().id) || s.docsLater || !up.length ? t('f5.docs.laterV') : t('f5.docs.n', { n: up.length });
    return h('div', { class: 'f5-stack' }, h('div', { class: 'f5-rvplan gl' }, h('span', null, t('n5.plan')), h('b', null, A.reqLabel())),
      block(0, [row('f5.custName', s.custName), row('f5.custPhone', A.fmtPhone(R.parsePhone(s.custPhone) || s.custPhone)), row('f5.ref', s.refCode, 1)]),
      block(1, [row('f.name', s.name), row('f.cat', cat), row('f5.address', s.address), row('f5.maps', s.maps, 1)]),
      block(2, [s.noSocial ? row('f5.socialT', t('f5.noneYet')) : null, row('f5.ig', s.noSocial ? '' : s.ig, 1), row('f5.fb', s.noSocial ? '' : s.fb, 1), row('f5.links', s.noSocial ? '' : s.links, 1),
        row('f5.wa', s.waSame ? t('f5.waSameV') : s.waNum && A.fmtPhone(R.parsePhone(s.waNum) || s.waNum), 1), row('f5.site', s.noSite ? t('f5.noneYet') : s.site, 1)]),
      block(3, [row('f5.api.q', s.apiStatus ? t('f5.api.' + s.apiStatus) : '', 1), row('f5.docs.t', docs)]),
      U.check({ name: 'consent', label: isTrial() ? 'f5.consent.trial' : 'f5.consent.sub' }), h('p', { class: 'hint' }, t('n5.privacy')),
      h('p', { class: 'f5-what' }, t(isTrial() ? 'f5.what.trial' : 'f5.what.sub', { n: plan().freeTrialDays })));
  }
  function sent() { var st = A.state.trialState; return (st === 'received' || st === 'sent' || st === 'active') && A.state.reqKind === A.state.flow && A.state.reqPlan === plan().id; }

  A.steps[8] = function (ctx) {
    if (A.state.flow === 'trial' && A.state.plan !== P.TRIAL_PLAN) A.set({ plan: P.TRIAL_PLAN }, true); // a trial is only ever Basic
    var act = Math.max(0, Math.min(4, A.state.act || 0));
    function goAct(i) { A.set({ act: i }, true); ctx.rerender(); }
    var body = [actA, actB, actC, actD, function () { return actE(goAct); }][act]();
    var form = h('form', { class: 'f5', novalidate: true, on: { submit: function (e) { e.preventDefault(); A.next(); } } }, planBar(act),
      h('section', { class: 'f5-card gl', 'aria-labelledby': 'f5T' }, h('h2', { id: 'f5T' }, h('span', { class: 'sr' }, t('f5.step', { n: act + 1, total: STEPS.length }) + ': '), t('f5.s.' + STEPS[act] + '.t')), body));
    ctx.page.append(h('div', { class: 'wrap narrow' }, h('header', { class: 'sh' }, h('p', { class: 'kick' }, t('st.8')), h('h1', null, t(isTrial() ? 'form.h1.trial' : 'form.h1.sub')), h('p', { class: 'lede' }, t('form.lede'))), form,
      act === 4 && sent() ? h('p', { class: 'note', role: 'status' }, t('n5.already')) : null));
    return { fields: FIELDS[act], cta: act === 4 ? (isTrial() ? 'f5.send.trial' : 'f5.send.sub') : 'nav.continue',
      onBack: function () { if (act > 0) { goAct(act - 1); return true; } return false; },
      onNext: function () {
        if (act < 4) { goAct(act + 1); return; }
        var errs = R.errors(A.state, 8), bad = FIELDS.map(function (fs, i) { return fs.some(function (f) { return errs[f]; }) ? i : -1; }).filter(function (i) { return i !== -1; });
        if (bad.length) { U.toast(t('toast.fix')); goAct(bad[0]); setTimeout(function () { U.showErrors(ctx.page, errs, true); }, 50); return; }
        if (sent()) { A.go(9); return; } // already sent: never a second request
        if (A.lead.busy()) return;
        var kind = isTrial() ? 'trial' : 'subscribe';
        if (!A.lead.build(kind, plan().id).body) { U.toast(t('toast.fix')); return; }
        A.lead.submit(kind, plan().id); A.go(9); // the finish step follows the request: sending, then the real outcome
      } };
  };
})();
