// Page 4: "Choose what works for your business." Three plan cards from the approved matrix (ob/pricing.js, a copy of
// config/plan-configuration.json), each with its own Subscribe button; the official feature video (or an honest placeholder); a way to
// reach the team; the full comparison; and exactly one shared "Start Free Trial" below it (Basic only, 15 days). No per-plan trial buttons.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, P = A.pricing;

  // one comparison cell: green check / red cross with an accessible label, otherwise the real value. Never a dash.
  function cell(v, field) {
    if (field === 'freeTrialDays') return v > 0 ? h('span', { class: 'cval' }, t('cmp.days', { n: v })) : no();
    if (field === 'annualPriceINR') return h('span', { class: 'cval price-v' }, A.inr(v));
    if (v === true) return h('span', { class: 'cy', role: 'img', 'aria-label': t('cmp.yes') }, U.icon('check'));
    if (v === false) return no();
    return h('span', { class: 'cval' }, A.planValue(v, field));
  }
  function no() { return h('span', { class: 'cn', role: 'img', 'aria-label': t('cmp.no') }, U.icon('x')); }

  function highlight(p, f) { // a plan card line, or null when the plan does not include it
    var v = p[f];
    if (f === 'freeTrialDays') return v > 0 ? t('pc.trial', { n: v }) : null;
    if (f === 'rewards') return p.coupons && p.spinTheWheel && p.scratchCards && p.loyaltyPoints ? t('pc.rewards') : null;
    if (f === 'businessLinks') return v ? t('pc.links', { n: A.planValue(v, f) }) : null;
    if (v === false || v == null) return null;
    if (f === 'customers' || f === 'qrScans') return t('pc.' + f, { n: A.planValue(v, f) });
    if (f === 'whatsappMessages') return t('pc.msgs', { n: A.planValue(v, f) });
    if (f === 'metaVerificationAssistance') return t('pc.meta');
    return t('cmp.r.' + { crm: 'crm', webtara: 'webtara', appointo: 'appointo', website: 'website', aiSalesAgent24x7: 'agent', domainAndHosting: 'domain' }[f]);
  }

  // ---------- feature video: the official file when one is configured, otherwise an honest placeholder ----------
  function videoBlock() {
    var u = String(A.config.featureVideo || ''), cap = String(A.config.featureVideoCaptions || ''), box = h('section', { class: 'vid', 'aria-labelledby': 'vidT' }, h('h3', { id: 'vidT' }, t('n4.vid.t')));
    if (/^https?:\/\/.+\.(mp4|webm)(\?.*)?$/i.test(u) || /^[\w./-]+\.(mp4|webm)$/i.test(u)) {
      var v = h('video', { class: 'vid-v', controls: true, preload: 'none', playsinline: true, 'aria-label': t('n4.vid.t'), src: u }); // never autoplays
      if (cap) v.appendChild(h('track', { kind: 'captions', src: cap, srclang: 'en', label: 'English', default: true }));
      box.appendChild(v);
    } else if (/^https:\/\/(www\.youtube\.com|www\.youtube-nocookie\.com|player\.vimeo\.com)\//i.test(u)) {
      var b = h('button', { class: 'vid-ph', type: 'button', on: { click: function () { b.replaceWith(h('iframe', { class: 'vid-v', src: u, title: t('n4.vid.t'), allow: 'fullscreen; picture-in-picture', loading: 'lazy', referrerpolicy: 'strict-origin-when-cross-origin' })); } } }, U.icon('play'), h('span', null, t('n4.vid.play')));
      box.appendChild(b);
    } else {
      box.appendChild(h('div', { class: 'vid-ph soon' }, h('span', { class: 'vid-ic', 'aria-hidden': 'true' }, U.icon('play')), h('b', null, t('n4.vid.soon')), h('small', null, t('n4.vid.soonD'))));
    }
    return box;
  }

  A.chapters[4] = function () {
    return { layout: 'wide', acts: [function (ctx, tl) {
      tl.line('n4.head', 'solve').run(function () {
        ctx.live.classList.add('scroll');
        var cards = P.PLANS.map(function (p) {
          var rid = 'plan-' + p.id, lines = P.HIGHLIGHTS.map(function (f) { return highlight(p, f); }).filter(Boolean);
          return h('article', { class: 'pcard ' + p.id + (p.trial ? ' has-trial' : ''), 'aria-labelledby': rid + 'n' },
            h('div', { class: 'pbadges' }, p.trial ? h('span', { class: 'badge gold' }, t('pc.trial', { n: p.freeTrialDays })) : null),
            h('h2', { id: rid + 'n' }, t('plan.' + p.id + '.name')), h('p', { class: 'ptag' }, t('plan.' + p.id + '.tag')),
            h('p', { class: 'price' }, h('b', null, A.inr(p.price)), h('span', null, t('plan.perYear'))),
            h('ul', { class: 'pf' }, lines.map(function (x) { return h('li', null, U.icon('check'), x); })),
            h('button', { class: 'btn pri full', type: 'button', 'data-sub': p.id, 'aria-label': t('n4.subscribe') + ': ' + t('plan.' + p.id + '.name'), on: { click: function () { A.subscribe(p.id); } } }, t('n4.subscribe')));
        });
        var team = h('section', { class: 'team' }, h('div', null, h('h3', null, t('n4.team.t')), h('p', null, t('n4.team.d'))),
          h('button', { class: 'btn', type: 'button', on: { click: function () { A.openAssist(); } } }, U.icon('phone'), t('n4.team.cta')));
        var head = h('tr', null, h('th', { scope: 'col' }, t('cmp.feature')), P.PLANS.map(function (p) { return h('th', { scope: 'col' }, t('plan.' + p.id + '.name')); }));
        var table = h('section', { class: 'cmp-wrap', 'aria-labelledby': 'cmpT' }, h('h3', { id: 'cmpT' }, t('n4.cmp.t')),
          h('div', { class: 'tscroll' }, h('table', { class: 'ctab', 'aria-labelledby': 'cmpT' }, h('thead', null, head),
            h('tbody', null, P.ROWS.map(function (r) {
              return h('tr', null, h('th', { scope: 'row' }, t(r[0])), P.PLANS.map(function (p) { return h('td', null, cell(p[r[1]], r[1])); }));
            })))),
          h('p', { class: 'hint pad' }, t('cmp.note')));
        var trial = h('section', { class: 'trial-cta' }, h('div', null, h('h3', null, t('n4.trial.t')), h('p', null, t('n4.trial.d', { n: P.trialDays() }))),
          h('button', { class: 'btn pri lg', type: 'button', id: 'startTrial', 'data-trial': 'bottom', on: { click: function () { A.startTrial(); } } }, t('trial.cta'), U.icon('fwd')));
        var w = h('div', { class: 'reveal wrapw p4' }, h('div', { class: 'plans' }, cards), videoBlock(), team, table, trial); ctx.live.appendChild(w); ctx.reveal(w);
      }, 500);
      return { cta: 'cta.p4', fields: [], hideNext: true };
    }] };
  };
})();
