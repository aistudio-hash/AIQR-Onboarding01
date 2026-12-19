// Page 5: one onboarding form for every Subscribe and every Start Free Trial button. A free trial always means the Basic plan
// (15 days); Subscribe keeps the paid plan that was chosen. Five short steps, each an act of the stage, so Back / Continue move
// between them and the values stay in the draft: A personal, B business, C digital, D WhatsApp API setup, E review and send.
// Documents: no upload, consent or storage contract has been supplied, so nothing is uploaded unless A.config.upload is set up.
// Nothing here asks for passwords, OTPs or API tokens, and no payment is taken.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, P = A.pricing, R = A.rules;
  var STEPS = ['a', 'b', 'c', 'd', 'e'];
  var FIELDS = [['custName', 'custPhone', 'refCode'], ['name', 'cat', 'catOther', 'address', 'maps'], ['ig', 'fb', 'links', 'waNum', 'site'], ['apiStatus'], ['consent']];
  A.docFiles = A.docFiles || {}; // chosen files live in memory only (never in the draft); sent only through a configured upload endpoint

  function plan() { var s = A.state; return s.flow === 'trial' ? P.byId(P.TRIAL_PLAN) : (P.byId(s.plan) || P.byId(P.TRIAL_PLAN)); }
  function isTrial() { return A.state.flow === 'trial'; }
  A.reqLabel = function () { // "Basic · 15-day free trial" or "Startup · ₹10,000/year · subscription request"
    var p = plan(); return t('plan.' + p.id + '.name') + ' · ' + (isTrial() ? t('pc.trial', { n: p.freeTrialDays }) : A.inr(p.price) + t('plan.perYear') + ' · ' + t('f5.subReq'));
  };

  function planBar(step) {
    var p = plan();
    return h('div', { class: 'f5-top' },
      h('div', { class: 'f5-plan' }, h('span', { class: 'f5-pk' }, t(isTrial() ? 'f5.kind.trial' : 'f5.kind.sub')),
        h('b', null, t('plan.' + p.id + '.name')), h('span', null, isTrial() ? t('pc.trial', { n: p.freeTrialDays }) + ' · ' + t('f5.noPay') : A.inr(p.price) + t('plan.perYear') + ' · ' + t('f5.noPaySub')),
        h('button', { class: 'btn text', type: 'button', on: { click: function () { A.go(4); } } }, t('f5.change'))),
      h('ol', { class: 'f5-steps', 'aria-label': t('f5.stepsAria') }, STEPS.map(function (k, i) {
        return h('li', { class: i < step ? 'done' : i === step ? 'now' : '', 'aria-current': i === step ? 'step' : null }, h('span', { class: 'n' }, i < step ? U.icon('check') : String(i + 1)), h('span', { class: 'l' }, t('f5.s.' + k)));
      })));
  }
  function section(step, body) {
    return h('section', { class: 'f5-card', 'aria-labelledby': 'f5T' }, h('h2', { id: 'f5T' }, h('span', { class: 'f5-n' }, t('f5.step', { n: step + 1, total: STEPS.length })), t('f5.s.' + STEPS[step] + '.t')), body);
  }
  function wrap(ctx, step, body) {
    ctx.live.classList.add('scroll');
    var w = h('form', { class: 'reveal f5', novalidate: true, on: { submit: function (e) { e.preventDefault(); A.next(); } } }, planBar(step), section(step, body));
    ctx.live.appendChild(w); ctx.reveal(w); return w;
  }
  function toggle(name, labelKey, onChange) { return U.check({ name: name, label: labelKey, onChange: onChange }); }

  // ---------- A personal ----------
  function actA(ctx, tl) {
    tl.line('n5.head', 'solve').run(function () {
      wrap(ctx, 0, h('div', { class: 'f5-grid' },
        U.field({ name: 'custName', label: 'f5.custName', ph: 'n1.custNamePh', max: 60, auto: 'name' }),
        U.field({ name: 'custPhone', label: 'f5.custPhone', ph: 'n1.custPhonePh', type: 'tel', mode: 'tel', auto: 'tel', max: 20, hint: 'f5.phoneHint' }),
        U.field({ name: 'refCode', label: 'f5.ref', ph: 'f5.refPh', max: 24, opt: true, hint: 'f5.refHint' })));
    }, 300);
    return { cta: 'nav.continue', fields: FIELDS[0] };
  }
  // ---------- B business ----------
  function actB(ctx, tl) {
    tl.line('n5.head', 'solve').run(function () {
      var other = U.field({ name: 'catOther', label: 'f.catOther', ph: 'f.catOtherPh', max: 40 }); other.hidden = A.state.cat !== 'other';
      var cat = A.ui.catCombo(function (c) { other.hidden = c !== 'other'; });
      wrap(ctx, 1, h('div', { class: 'f5-grid' },
        U.field({ name: 'name', label: 'f.name', ph: 'f.namePh', max: 40, auto: 'organization' }), cat, other,
        U.field({ name: 'address', label: 'f5.address', ph: 'f5.addressPh', tag: 'textarea', max: 240, auto: 'street-address', hint: 'f5.addressHint' }),
        U.field({ name: 'maps', label: 'f5.maps', ph: 'f5.mapsPh', type: 'url', mode: 'url', max: 300, opt: true, hint: 'f5.mapsHint' })));
    }, 300);
    return { cta: 'nav.continue', fields: FIELDS[1] };
  }
  // ---------- C digital ----------
  function actC(ctx, tl) {
    tl.line('n5.head', 'solve').run(function () {
      var social = h('div', { class: 'f5-grid' },
        U.field({ name: 'ig', label: 'f5.ig', ph: 'f5.igPh', mode: 'url', max: 200, opt: true }),
        U.field({ name: 'fb', label: 'f5.fb', ph: 'f5.fbPh', mode: 'url', max: 200, opt: true }),
        U.field({ name: 'links', label: 'f5.links', ph: 'f5.linksPh', mode: 'url', max: 400, opt: true, hint: 'f5.linksHint' }));
      var wa = U.field({ name: 'waNum', label: 'f5.wa', ph: 'n1.custPhonePh', type: 'tel', mode: 'tel', auto: 'tel', max: 20, opt: true });
      var site = U.field({ name: 'site', label: 'f5.site', ph: 'f5.sitePh', type: 'url', mode: 'url', max: 200, opt: true });
      function sync() {
        social.hidden = !!A.state.noSocial; site.hidden = !!A.state.noSite;
        wa.input.disabled = !!A.state.waSame; if (A.state.waSame) wa.input.value = A.state.custPhone || '';
        else if (wa.input.value === (A.state.custPhone || '') && !A.state.waNum) wa.input.value = '';
      }
      wrap(ctx, 2, h('div', { class: 'f5-stack' },
        h('fieldset', { class: 'f5-set' }, h('legend', null, t('f5.socialT')), toggle('noSocial', 'f5.noSocial', sync), social),
        h('fieldset', { class: 'f5-set' }, h('legend', null, t('f5.waT')), toggle('waSame', 'f5.waSame', sync), wa),
        h('fieldset', { class: 'f5-set' }, h('legend', null, t('f5.siteT')), toggle('noSite', 'f5.noSite', sync), site)));
      sync();
    }, 300);
    return { cta: 'nav.continue', fields: FIELDS[2] };
  }
  // ---------- D WhatsApp API setup ----------
  function docsBlock() {
    var up = A.config.upload || {}, p = plan();
    var docs = (up.docs || []).filter(function (d) { return !d.plans || d.plans.indexOf(p.id) !== -1; });
    if (!up.url || !docs.length) { // no approved upload, consent or storage contract: say so, and keep everything for later
      if (!A.state.docsLater) A.set({ docsLater: true }, true);
      return h('div', { class: 'f5-docs pending', role: 'note' }, U.icon('save'), h('div', null, h('b', null, t('f5.docs.pendingT')), h('p', null, t('f5.docs.pending'))));
    }
    var list = h('div', { class: 'f5-doclist' }, docs.map(function (d) {
      var id = 'doc-' + d.id, inp = h('input', { type: 'file', id: id, accept: d.accept || 'image/*,application/pdf', 'aria-describedby': id + 'h' });
      var name = h('span', { class: 'f5-file' }, A.docFiles[d.id] ? A.docFiles[d.id].name : '');
      inp.addEventListener('change', function () { var f = inp.files && inp.files[0]; var max = (up.maxMB || 5) * 1048576; if (f && f.size > max) { inp.value = ''; U.toast(t('f5.docs.big', { n: up.maxMB || 5 })); return; } if (f) A.docFiles[d.id] = f; else delete A.docFiles[d.id]; name.textContent = f ? f.name : ''; });
      return h('div', { class: 'fld' }, h('label', { for: id }, d.label && (d.label[A.state.lang] || d.label.en) || d.id), inp, name, h('p', { class: 'hint', id: id + 'h' }, t('f5.docs.types')));
    }));
    var later = toggle('docsLater', 'f5.docs.later', function (v) { list.hidden = v; });
    list.hidden = !!A.state.docsLater;
    return h('div', { class: 'f5-docs' }, h('p', { class: 'hint' }, up.consentText ? (up.consentText[A.state.lang] || up.consentText.en) : t('f5.docs.secure')), up.allowLater === false ? null : later, list);
  }
  function actD(ctx, tl) {
    tl.line('n5.head', 'solve').run(function () {
      var p = plan();
      wrap(ctx, 3, h('div', { class: 'f5-stack' },
        h('p', { class: 'f5-lead' }, t('f5.api.lead', { n: p.whatsappMessages.toLocaleString('en-IN') })),
        U.choice({ name: 'apiStatus', label: 'f5.api.q', opts: [['yes', t('f5.api.yes')], ['no', t('f5.api.no')], ['unsure', t('f5.api.unsure')]] }),
        p.metaVerificationAssistance ? h('p', { class: 'hint' }, t('f5.api.meta')) : h('p', { class: 'hint' }, t('f5.api.metaNo')),
        docsBlock(),
        h('p', { class: 'f5-safe' }, U.icon('user'), t('f5.never'))));
    }, 300);
    return { cta: 'nav.continue', fields: FIELDS[3] };
  }
  // ---------- E review and send ----------
  function actE(ctx, tl) {
    var s = A.state, ctl = A.stage.ctl;
    function row(label, value) { return h('div', { class: 'srow' }, h('span', null, t(label)), h('b', null, value || t('f5.none'))); }
    function block(step, rows) {
      return h('section', { class: 'f5-rv' }, h('div', { class: 'f5-rvh' }, h('h3', null, t('f5.s.' + STEPS[step] + '.t')),
        h('button', { class: 'btn text', type: 'button', 'aria-label': t('nav.edit') + ': ' + t('f5.s.' + STEPS[step] + '.t'), on: { click: function () { ctl.goAct(step); } } }, t('nav.edit'))), rows);
    }
    var cat = s.cat === 'other' && s.catOther ? s.catOther : s.cat ? t('i.' + s.cat + '.name') : '';
    var sent = function () { var st = A.state.trialState; return (st === 'received' || st === 'sent' || st === 'active') && A.state.reqKind === A.state.flow && A.state.reqPlan === plan().id; };
    tl.line('n5.head', 'solve').run(function () {
      var docs = A.config.upload && A.config.upload.url && !A.state.docsLater ? Object.keys(A.docFiles).length + ' ' + t('f5.docs.files') : t('f5.docs.laterV');
      wrap(ctx, 4, h('div', { class: 'f5-stack' },
        h('div', { class: 'f5-rvplan' }, h('span', null, t('n5.plan')), h('b', null, A.reqLabel())),
        block(0, [row('f5.custName', s.custName), row('f5.custPhone', R.parsePhone(s.custPhone) || s.custPhone), row('f5.ref', s.refCode)]),
        block(1, [row('f.name', s.name), row('f.cat', cat), row('f5.address', s.address), row('f5.maps', s.maps)]),
        block(2, [row('f5.ig', s.noSocial ? t('f5.noneYet') : s.ig), row('f5.fb', s.noSocial ? t('f5.noneYet') : s.fb), row('f5.links', s.noSocial ? t('f5.noneYet') : s.links),
          row('f5.wa', s.waSame ? t('f5.waSameV') : s.waNum), row('f5.site', s.noSite ? t('f5.noneYet') : s.site)]),
        block(3, [row('f5.api.q', s.apiStatus ? t('f5.api.' + s.apiStatus) : ''), row('f5.docs.t', docs)]),
        U.check({ name: 'consent', label: isTrial() ? 'f5.consent.trial' : 'f5.consent.sub' }),
        h('p', { class: 'hint' }, t('n5.privacy')),
        sent() ? h('p', { class: 'note', role: 'status' }, t('n5.already')) : null,
        h('p', { class: 'f5-what' }, t(isTrial() ? 'f5.what.trial' : 'f5.what.sub', { n: plan().freeTrialDays }))));
    }, 300);
    return { cta: isTrial() ? 'f5.send.trial' : 'f5.send.sub', fields: FIELDS[4], onNext: function () {
      var errs = R.errors(A.state, 5), bad = FIELDS.map(function (fs, i) { return fs.some(function (f) { return errs[f]; }) ? i : -1; }).filter(function (i) { return i !== -1; });
      if (bad.length) { U.toast(t('toast.fix')); ctl.goAct(bad[0]); setTimeout(function () { U.showErrors(ctx.root, errs, true); }, 50); return; }
      if (sent()) { A.go(6); return; } // already sent: never a second request
      if (A.lead.busy()) return;
      A.lead.submit(A.state.flow === 'trial' ? 'trial' : 'subscribe', plan().id); A.go(6);
    } };
  }

  A.chapters[5] = function () {
    if (A.state.flow === 'trial' && A.state.plan !== P.TRIAL_PLAN) A.set({ plan: P.TRIAL_PLAN }, true); // a trial is only ever Basic
    return { layout: 'wide', acts: [actA, actB, actC, actD, actE] };
  };
})();
