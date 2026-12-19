// Page 4: "Choose what works for your business." Official plans (ob/pricing.js is the only source of prices and entitlements), one Subscribe
// button per plan, the official feature video (or an honest placeholder), a way to reach the team, a 3-plan comparison of confirmed
// entitlements, and exactly one shared "Start Free Trial" button for the Basic plan. Nothing here marks a feature as active.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, P = A.pricing, R = A.rules;

  function cell(v) {
    if (v === true) return h('span', { class: 'cy' }, U.icon('check'), h('span', { class: 'sr' }, t('cmp.yes')));
    if (v === false) return h('span', { class: 'cn' }, '✕', h('span', { class: 'sr' }, t('cmp.no')));
    if (v === null) return h('span', { class: 'cu', title: t('cmp.nl') }, '–', h('span', { class: 'sr' }, t('cmp.nl')));
    if (v === 'sub') return h('span', { class: 'cy' }, U.icon('check'), h('small', null, '*'));
    if (v === 'limited') return h('small', null, t('ft.limitedLinks'));
    if (v === '15') return h('small', null, t('ft.links15'));
    if (v.n) return h('small', null, v.n.toLocaleString('en-IN'));
    return '';
  }
  function featText(f) { return Array.isArray(f) ? t(f[0], { n: f[1].toLocaleString('en-IN') }) : t(f); }

  // ---------- feature video: the official file when one is configured, otherwise an honest placeholder ----------
  function videoBlock() {
    var u = String(A.config.featureVideo || ''), box = h('section', { class: 'vid', 'aria-labelledby': 'vidT' }, h('h3', { id: 'vidT' }, t('n4.vid.t')));
    if (/^https?:\/\/.+\.(mp4|webm)(\?.*)?$/i.test(u) || /^[\w./-]+\.(mp4|webm)$/i.test(u)) {
      box.appendChild(h('video', { class: 'vid-v', controls: true, preload: 'none', playsinline: true, 'aria-label': t('n4.vid.t'), src: u }));
    } else if (/^https:\/\/(www\.youtube\.com|www\.youtube-nocookie\.com|player\.vimeo\.com)\//i.test(u)) {
      var b = h('button', { class: 'vid-ph', type: 'button', on: { click: function () { b.replaceWith(h('iframe', { class: 'vid-v', src: u, title: t('n4.vid.t'), allow: 'fullscreen; picture-in-picture', loading: 'lazy', referrerpolicy: 'strict-origin-when-cross-origin' })); } } }, U.icon('play'), h('span', null, t('n4.vid.play')));
      box.appendChild(b);
    } else {
      box.appendChild(h('div', { class: 'vid-ph soon' }, h('span', { class: 'vid-ic', 'aria-hidden': 'true' }, U.icon('play')), h('b', null, t('n4.vid.soon')), h('small', null, t('n4.vid.soonD'))));
    }
    return box;
  }

  // ---------- Subscribe: a request, never a payment ----------
  function subscribe(planId) {
    var p = P.byId(planId), body = h('div', { class: 'sub-form' }), d, statusEl = h('p', { class: 'note', role: 'status', 'aria-live': 'polite' }), go;
    function report(c) {
      var st = c.state; statusEl.className = 'note' + (st === 'fail' || st === 'saved' ? ' warn' : ''); go.disabled = st === 'sending';
      statusEl.textContent = st === 'sending' ? t('n6.st.sending.d') : t('n6.st.' + st + '.t') + '. ' + t('n6.sub.' + st);
      if (st === 'fail') go.textContent = t('n6.retry'); else if (st !== 'sending') go.textContent = t('n6.sub.done');
    }
    go = h('button', { class: 'btn pri full', type: 'button', on: { click: function () {
      if (go.dataset.done) { d.close(); return; }
      var errs = R.errors(A.state, 5); if (Object.keys(errs).length) { U.showErrors(body, errs, true); return; }
      go.dataset.done = ''; A.lead.submit('subscribe', planId).then(function (c) { report(c); if (c.state !== 'fail') go.dataset.done = '1'; });
    } } }, t('n4.subscribe'));
    body.append(h('p', { class: 'sub-plan' }, h('b', null, t('plan.' + planId + '.name')), ' · ', A.inr(p.price), t('plan.perYear')), h('p', { class: 'hint' }, t('n4.sub.note')),
      U.field({ name: 'custName', label: 'n1.custName', ph: 'n1.custNamePh', max: 40, auto: 'name' }), U.field({ name: 'custPhone', label: 'n1.custPhone', ph: 'n1.custPhonePh', type: 'tel', mode: 'tel', auto: 'tel', max: 20 }),
      U.field({ name: 'city', label: 'n5.city', ph: 'n5.cityPh', max: 40, auto: 'address-level2' }), consentField(), statusEl, go);
    d = U.drawer('n4.sub.title', body); d.addEventListener('close', function () { if (A.lead.cur && A.lead.cur.kind === 'subscribe' && A.lead.cur.state === 'sending') return; });
    return d;
  }
  function consentField() { return U.check({ name: 'consent', label: 'n5.consent' }); }
  A.subscribe = subscribe;

  A.chapters[4] = function () {
    return { layout: 'wide', acts: [function (ctx, tl) {
      tl.line('n4.head', 'solve').run(function () {
        ctx.live.classList.add('scroll');
        var cards = P.PLANS.map(function (p) {
          var rid = 'plan-' + p.id;
          return h('article', { class: 'pcard ' + p.id + (p.best ? ' best' : ''), 'aria-labelledby': rid + 'n' },
            h('div', { class: 'pbadges' }, p.best ? h('span', { class: 'badge gold' }, t('plan.bestValue')) : null),
            h('h2', { id: rid + 'n' }, t('plan.' + p.id + '.name')), h('p', { class: 'ptag' }, t('plan.' + p.id + '.tag')),
            h('p', { class: 'price' }, h('b', null, A.inr(p.price)), h('span', null, t('plan.perYear'))),
            h('ul', { class: 'pf' }, p.feats.map(function (f) { return h('li', null, U.icon('check'), featText(f)); }), p.excl.map(function (f) { return h('li', { class: 'no' }, h('span', { class: 'x', 'aria-hidden': 'true' }, '–'), t(f)); })),
            p.id === 'enterprise' ? h('p', { class: 'addon-line' }, t('addon.croco')) : null,
            h('button', { class: 'btn pri full', type: 'button', 'aria-label': t('n4.subscribe') + ': ' + t('plan.' + p.id + '.name'), on: { click: function () { subscribe(p.id); } } }, t('n4.subscribe')));
        });
        var team = h('section', { class: 'team' }, h('div', null, h('h3', null, t('n4.team.t')), h('p', null, t('n4.team.d'))),
          h('button', { class: 'btn', type: 'button', on: { click: function () { A.openAssist(); } } }, U.icon('phone'), t('n4.team.cta')));
        var head = h('tr', null, h('th', { scope: 'col' }, t('cmp.feature')), P.PLANS.map(function (p) { return h('th', { scope: 'col' }, t('plan.' + p.id + '.name')); }));
        var table = h('section', { class: 'cmp-wrap', 'aria-labelledby': 'cmpT' }, h('h3', { id: 'cmpT' }, t('n4.cmp.t')), h('div', { class: 'tscroll' }, h('table', { class: 'ctab' }, h('thead', null, head),
          h('tbody', null, P.ROWS.map(function (r) {
            var lbl = r[0] === 'ft.msgs' ? t('ft.msgs', { n: '' }).trim() : t(r[0]);
            return h('tr', null, h('th', { scope: 'row' }, lbl), [1, 2, 3].map(function (i) { return h('td', { 'data-l': t('plan.' + P.PLANS[i - 1].id + '.name') }, cell(r[i])); }));
          })))), h('p', { class: 'hint pad' }, '* ' + t('ft.meta')), h('p', { class: 'hint pad' }, t('cmp.legend')));
        var trial = h('section', { class: 'trial-cta' }, h('div', null, h('h3', null, t('n4.trial.t')), h('p', null, t('n4.trial.d'))),
          h('button', { class: 'btn pri lg', type: 'button', id: 'startTrial', on: { click: function () { A.set({ plan: 'basic' }); A.go(5); } } }, t('n4.trial.cta'), U.icon('fwd')));
        var w = h('div', { class: 'reveal wrapw p4' }, h('p', { class: 'n1-sub' }, t('n4.sub')), h('div', { class: 'plans' }, cards), videoBlock(), team, table, trial); ctx.live.appendChild(w); ctx.reveal(w);
      }, 500);
      return { cta: 'cta.p4', fields: [], hideNext: true };
    }] };
  };
})();
