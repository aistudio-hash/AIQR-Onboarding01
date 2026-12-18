// Chapter 9: official plans, recommendation, comparison and the personalised summary (every section has an Edit that jumps back to its chapter).
// Prices and entitlements come only from ob/pricing.js. Nothing here marks a feature as active.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, C = A.calc, P = A.pricing, R = A.rules;
  var LOC = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN', hing: 'en-IN', mren: 'mr-IN' };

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

  // activation uses the existing lead workflow (CONFIG.saveUrl + local queue) from story.html
  function activate(planId, setStatus) {
    var s = A.state, L = window.AIQRLogic;
    var rec = L.buildLead({ shop: s.name, category: s.cat === 'other' ? s.catOther : s.cat, lang: s.lang, choice: planId, owner: '', city: s.city, phone: s.waCC + s.wa });
    rec.summary = JSON.parse(JSON.stringify(s)); rec.addon = s.croco && planId === 'enterprise' ? 'croco' : '';
    var url = window.CONFIG && window.CONFIG.saveUrl;
    if (!url) { try { L.queueLead(localStorage, rec); } catch (e) {} setStatus('queued'); return; }
    setStatus('sending');
    fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(rec) })
      .then(function () { setStatus('sent'); }, function () { try { L.queueLead(localStorage, rec); } catch (e) {} setStatus('fail'); });
  }

  // ---------- completion modal: honest about what actually happened (sending, request sent, saved on this device only, failed) ----------
  // The request itself still goes through activate() unchanged. With a no-cors POST the page cannot read the reply, so "sent" means the request left this
  // device; it never says "active", never shows a request ID and never claims payment or an order.
  function txtSummary(planId, state) {
    var s = A.state, plan = P.byId(planId), cat = s.cat === 'other' && s.catOther ? s.catOther : t('i.' + (s.cat || 'other') + '.name');
    return [t('v3.m.fTitle'), '', t('v3.m.fBiz') + ': ' + (s.name || ''), t('v3.m.fCat') + ': ' + cat, t('v3.m.fCity') + ': ' + (s.city || ''),
      t('v3.m.fPlan') + ': ' + t('plan.' + planId + '.name') + ' · ' + A.inr(plan.price) + t('plan.perYear'), t('v3.m.fStatus') + ': ' + t('v3.m.pending'), '', t('v3.m.fNote'), new Date().toISOString().slice(0, 10)].join('\n');
  }
  function completionModal(planId, o) {
    var s = A.state, plan = P.byId(planId), d = h('dialog', { class: 'tm', 'aria-labelledby': 'tmT', 'aria-describedby': 'tmS' });
    var title = h('h2', { id: 'tmT', tabindex: '-1' }), sub = h('p', { id: 'tmS' }), acts = h('div', { class: 'tm-a' }), fx = h('div', { class: 'tm-fx', 'aria-hidden': 'true' });
    var mark = h('span', { class: 'tm-mark', 'aria-hidden': 'true' }, h('img', { src: A.assets.mark, alt: '', width: 40, height: 40 }), h('i', { class: 'tm-spin' }));
    function close() { if (d.open) d.close(); }
    function btn(cls, key, fn, icon) { return h('button', { class: 'btn ' + cls, type: 'button', on: { click: fn } }, icon ? U.icon(icon) : null, t(key)); }
    function confetti() {
      if (A.reduced()) return; fx.replaceChildren();
      var cols = ['#D9B77C', '#B58B50', '#F0DCB4', '#C9A063'];
      for (var i = 0; i < 26; i++) fx.appendChild(h('i', { style: { '--x': (Math.random() * 2 - 1) * 46 + 'cqw', '--y': -(30 + Math.random() * 42) + 'cqh', '--r': Math.round(Math.random() * 540 - 270) + 'deg', '--d': (Math.random() * .25).toFixed(2) + 's', background: cols[i % 4], width: (4 + Math.random() * 4) + 'px', height: (7 + Math.random() * 6) + 'px' } }));
      setTimeout(function () { fx.replaceChildren(); }, 2600);
    }
    var cur = '';
    function set(st) {
      cur = st; d.dataset.state = st === 'sending' ? 'sending' : st === 'fail' ? 'fail' : 'ok'; d.setAttribute('aria-busy', st === 'sending' ? 'true' : 'false');
      var key = st === 'sending' ? ['prep', 'prepS'] : st === 'sent' ? ['sentT', 'sentS'] : st === 'fail' ? ['failT', 'failS'] : ['readyT', 'readyS'];
      title.textContent = t('v3.m.' + key[0]); sub.textContent = t('v3.m.' + key[1]);
      acts.replaceChildren();
      if (st === 'sent' || st === 'queued') {
        acts.append(btn('pri', 'v3.m.view', function () { close(); var el = o.summaryEl(); if (el) el.scrollIntoView({ block: 'start', behavior: A.reduced() ? 'auto' : 'smooth' }); }, 'check'),
          btn('', 'v3.m.dl', function () { var u = URL.createObjectURL(new Blob([txtSummary(planId, st)], { type: 'text/plain;charset=utf-8' })), a = h('a', { href: u, download: 'aiqr-summary.txt' }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000); }, 'save'),
          btn('text', 'v3.m.contact', function () { close(); if (A.openAssist) A.openAssist(); }, 'help'));
        confetti();
      } else if (st === 'fail') {
        acts.append(btn('pri', 'v3.m.retry', function () { o.retry(); }, 'redo'), btn('text', 'v3.m.contact', function () { close(); if (A.openAssist) A.openAssist(); }, 'help'), btn('text', 'v3.m.close', close));
      }
      if (st !== 'sending') requestAnimationFrame(function () { var f = acts.querySelector('button'); if (f) f.focus(); });
      else title.focus();
    }
    d.append(h('button', { class: 'ibtn tm-x', type: 'button', 'aria-label': t('v3.m.close'), on: { click: close } }, U.icon('close')), fx,
      h('div', { class: 'tm-c' }, mark, h('div', { class: 'tm-sf' }, A.storefront()), h('b', { class: 'tm-n' }, s.name || t('demo.yourShop')),
        h('span', { class: 'tm-p' }, t('v3.m.plan') + ': ' + t('plan.' + planId + '.name') + ' · ' + A.inr(plan.price) + t('plan.perYear')), title, sub, acts));
    d.addEventListener('click', function (e) { if (e.target === d) close(); });
    d.addEventListener('close', function () { d.remove(); if (o.onClose) o.onClose(); });
    document.body.appendChild(d); d.showModal(); set(o.state || 'sending');
    return { set: set, close: close, el: d };
  }

  function plansPanel() {
    var root = h('div', { class: 'wrapw' }), statusEl = h('p', { class: 'note', role: 'status', hidden: true });
    function reqs() { return C.requirements(A.state); }
    function recPlan() { return C.recommend(reqs()); }
    function chosen() { return A.state.plan || recPlan().plan; }

    function render() {
      var s = A.state, rec = recPlan(), rq = reqs(), sel = chosen();
      var mm = C.mismatches(rq, sel), tbc = rec.unknown;
      if (!s.plan) A.set({ plan: rec.plan }, true);   // pre-select the recommendation; the owner can change it any time
      sel = A.state.plan;

      // ----- recommendation -----
      var recBox = h('div', { class: 'recbox' },
        h('b', null, t('rec.title', { plan: t('plan.' + rec.plan + '.name') })),
        rec.because.length ? h('p', null, t('rec.why') + ' ', rec.because.map(function (r, i) { return (i ? ', ' : '') + t('rq.' + r.id); }).join('')) : h('p', null, t('rec.none')),
        tbc.length ? h('p', { class: 'tbc' }, t('rec.confirm') + ' ' + tbc.map(function (r) { return t('rq.' + r.id); }).join(', ')) : null);
      var mmBox = mm.length ? h('div', { class: 'note warn', role: 'status' }, h('b', null, t('mm.title', { plan: t('plan.' + sel + '.name') })), h('ul', { class: 'mmlist' }, mm.map(function (r) { return h('li', null, t('rq.' + r.id) + ' → ' + t('plan.' + r.minPlan + '.name')); }))) : null;

      // ----- cards -----
      var cards = P.PLANS.map(function (p) {
        var on = sel === p.id, isRec = rec.plan === p.id, nm = t('plan.' + p.id + '.name'), rid = 'plan-' + p.id;
        var radio = h('input', { type: 'radio', name: 'plan', id: rid, value: p.id }); radio.checked = on;
        radio.addEventListener('change', function () { A.set({ plan: p.id, croco: p.id === 'enterprise' ? A.state.croco : false }); render(); });
        return h('article', { class: 'pcard ' + p.id + (on ? ' chosen' : '') + (p.best ? ' best' : ''), 'aria-labelledby': rid + 'n' },
          h('div', { class: 'pbadges' }, p.best ? h('span', { class: 'badge gold' }, t('plan.bestValue')) : null, isRec ? h('span', { class: 'badge rec' }, t('plan.rec')) : null),
          h('h2', { id: rid + 'n' }, nm), h('p', { class: 'ptag' }, t('plan.' + p.id + '.tag')),
          h('p', { class: 'price' }, h('b', null, A.inr(p.price)), h('span', null, t('plan.perYear'))),
          h('ul', { class: 'pf' }, p.feats.map(function (f) { return h('li', null, U.icon('check'), featText(f)); }), p.excl.map(function (f) { return h('li', { class: 'no' }, h('span', { class: 'x', 'aria-hidden': 'true' }, '–'), t(f)); })),
          p.id === 'enterprise' ? h('p', { class: 'addon-line' }, t('addon.croco')) : null,
          h('label', { class: 'pick', for: rid }, radio, h('span', null, on ? t('plan.selected') : t('plan.select'))),
          h('button', { class: 'btn pri full', type: 'button', on: { click: function () { start(p.id); } } }, t('plan.cta')));
      });

      // ----- add-on -----
      var addon = sel === 'enterprise' ? h('div', { class: 'addon' }, U.check({ name: 'croco', label: 'addon.croco' }), h('small', null, t('addon.note'))) : null;

      // ----- comparison -----
      var head = h('tr', null, h('th', { scope: 'col' }, t('cmp.feature')), P.PLANS.map(function (p) { return h('th', { scope: 'col', class: p.id === sel ? 'on' : '' }, t('plan.' + p.id + '.name')); }));
      var table = h('details', { class: 'ex cmpd' }, h('summary', null, t('cmp.show')), h('div', { class: 'tscroll' }, h('table', { class: 'ctab' }, h('thead', null, head),
        h('tbody', null, P.ROWS.map(function (r) {
          var lbl = r[0] === 'ft.msgs' ? t('ft.msgs', { n: '' }).trim() : r[0] === 'ft.customers' ? t('ft.customers') : t(r[0]);
          return h('tr', null, h('th', { scope: 'row' }, lbl), [1, 2, 3].map(function (i) { return h('td', { class: P.PLANS[i - 1].id === sel ? 'on' : '' }, cell(r[i])); })); }))),
        h('p', { class: 'hint pad' }, '* ' + t('ft.meta')), h('p', { class: 'hint pad' }, t('cmp.legend'))));
      var wasOpen = root.querySelector('.cmpd') && root.querySelector('.cmpd').open; if (wasOpen) table.open = true;
      table.querySelector('summary').addEventListener('click', function () { setTimeout(function () { table.querySelector('summary').textContent = table.open ? t('cmp.hide') : t('cmp.show'); }); });
      if (wasOpen) table.querySelector('summary').textContent = t('cmp.hide');

      root.replaceChildren.apply(root, [recBox, mmBox, h('div', { class: 'plans' }, cards), addon, table, summary(sel, rec), statusEl].filter(Boolean));
    }

    // ----- personalised summary -----
    function chip(k) { var cls = { provided: 'ok', configured: 'ok', requested: 'req', notRequired: 'mute', pendingVerification: 'warn', pendingActivation: 'warn', active: 'ok', notProvided: 'mute', undecided: 'warn' }[k]; return h('span', { class: 'st ' + cls }, t('st.' + k)); }
    function row(label, value, st) { return h('div', { class: 'srow' }, h('span', null, t(label)), h('b', null, value || '–'), st ? chip(st) : null); }
    function section(titleKey, slide, rows) {
      var sl = [].concat(slide);
      return h('section', { class: 'ssec' }, h('div', { class: 'ssec-h' }, h('h3', null, t(titleKey)), h('button', { class: 'btn text', type: 'button', 'aria-label': t('nav.edit') + ': ' + t(titleKey), on: { click: function () { A.go(sl[0], { act: sl[1] || 0 }); } } }, t('nav.edit'))), rows);
    }
    var yn = function (v) { return v === 'yes' ? t('opt.yes') : v === 'no' ? t('opt.no') : v === 'info' ? t('opt.need') : v === 'unsure' ? t('opt.unsure') : ''; };
    function summary(sel, rec) {
      var s = A.state, v = A.vars(), rr = C.roi(Object.assign({}, { plan: 'startup' }, s.roi, (function () { var o = {}, base = (A.industries.byId(s.cat || 'other') || A.industries.byId('other')).roi; Object.keys(base).forEach(function (k) { o[k] = s.roi && s.roi[k] != null ? s.roi[k] : base[k]; }); return o; })()));
      var cat = s.cat === 'other' && s.catOther ? s.catOther : v.industry, addr = [s.addrLine, s.area, s.city, s.stateName, s.pin].filter(Boolean).join(', ');
      var apptOn = s.appt === 'yes', days = (s.apptDays || []).map(function (d) { return t('day.' + d); }).join(', ');
      var sections = [
        section('sm.business', 2, [row('sk.category', s.cat ? cat : '', s.cat ? 'provided' : 'notProvided'), row('sk.name', s.name, s.name ? 'provided' : 'notProvided'), row('sk.ref', s.ref, s.ref ? 'pendingVerification' : 'notRequired')]),
        section('sm.location', 3, [row('sk.address', addr, addr ? 'provided' : 'notProvided'), row('sk.maps', s.maps, s.maps ? 'provided' : 'notProvided')]),
        section('sm.social', 4, [row('sk.ig', s.noIg ? t('f.noIg') : s.ig, s.ig ? 'provided' : s.noIg ? 'notRequired' : 'notProvided'), row('sk.fb', s.noFb ? t('f.noFb') : s.fb, s.fb ? 'provided' : s.noFb ? 'notRequired' : 'notProvided')]),
        section('sm.whatsapp', [4, 1], [row('sk.wa', s.wa ? s.waCC + ' ' + s.wa : '', s.wa ? 'provided' : 'notProvided'), row('sk.api', yn(s.waApi), s.waApi === 'yes' ? 'pendingVerification' : s.waApi === 'no' ? 'requested' : s.waApi ? 'undecided' : 'notProvided')]),
        section('sm.web', 5, [row('sk.site', s.site === 'yes' ? s.siteUrl : yn(s.site), s.site === 'yes' ? 'provided' : s.site ? 'notRequired' : 'notProvided'),
          s.site === 'yes' ? row('sk.improve', yn(s.siteImprove), s.siteImprove === 'yes' ? 'requested' : 'notRequired') : row('sk.create', yn(s.siteCreate), s.siteCreate === 'yes' ? 'requested' : 'notRequired'),
          s.site === 'no' ? row('sk.domain', yn(s.siteDomain), s.siteDomain === 'yes' ? 'requested' : 'notRequired') : null,
          row('sk.agent', yn(s.agent), s.agent === 'yes' ? 'requested' : s.agent === 'info' ? 'undecided' : s.agent ? 'notRequired' : 'notProvided')]),
        section('sm.appt', 6, [row('sk.appt', yn(s.appt), apptOn ? 'requested' : s.appt ? 'notRequired' : 'notProvided')].concat(apptOn ? [
          row('sk.apptSvc', (s.apptSvc || []).map(function (k) { return A.ti(k); }).join(', '), 'provided'), row('sk.apptDays', days, 'provided'), row('sk.apptHours', s.apptFrom + ' – ' + s.apptTo, 'provided'),
          row('sk.apptDur', t('min', { n: s.apptDur }), 'provided'), row('sk.apptConf', t(s.apptConf === 'auto' ? 'conf.auto' : 'conf.manual'), 'provided')] : [])),
        section('sm.roi', 8, [row('sk.roiVisits', rr.visits.toLocaleString('en-IN'), 'provided'), row('sk.roiRev', A.inr(rr.addRevenue) + ' (' + t('demo.tag').toLowerCase() + ')', 'provided'), row('sk.roiRoi', rr.roiPct == null ? t('res.na') : Math.round(rr.roiPct) + '%', 'provided'), row('sk.roiPlan', t('plan.' + rr.inputs.plan + '.name'), 'provided')]),
        h('section', { class: 'ssec' }, h('div', { class: 'ssec-h' }, h('h3', null, t('sm.plan'))), row('sk.plan', t('plan.' + sel + '.name') + ' · ' + A.inr(P.byId(sel).price) + t('plan.perYear'), 'pendingActivation'), s.croco && sel === 'enterprise' ? row('sk.addon', t('addon.croco'), 'requested') : null)
      ];
      var pv = [], pc = [];
      if (s.ref) pv.push('pv.ref'); if (s.metaHelp || sel !== 'basic') pv.push('pv.meta'); if (s.waApi === 'yes') pv.push('pv.api');
      if (s.waApi === 'no' || s.waApi === 'unsure') pc.push('pc.api'); if (s.site === 'no' && s.siteCreate === 'yes') pc.push('pc.web'); if (s.site === 'no' && s.siteDomain === 'yes') pc.push('pc.domain');
      if (s.agent === 'yes') pc.push('pc.agent'); if (apptOn) pc.push('pc.appt'); if (s.croco && sel === 'enterprise') pc.push('pc.croco'); pc.push('pc.plan');
      var list = function (title, a) { return h('div', { class: 'plist' }, h('b', null, t(title)), a.length ? h('ul', null, a.map(function (k) { return h('li', null, t(k)); })) : h('p', { class: 'hint' }, t('sum.none'))); };
      var ok = h('input', { type: 'checkbox', id: 'sumok' }); ok.checked = !!s.confirmed;
      ok.addEventListener('change', function () { A.set({ confirmed: ok.checked }); });
      return h('div', { class: 'summary' }, h('div', { class: 'sum-head' }, h('div', { class: 'sum-sf' }, A.storefront()), h('h2', null, t('sum.title'))), h('div', { class: 'sgrid' }, sections), h('div', { class: 'pends' }, list('sum.pendingV', pv), list('sum.pendingC', pc)),
        h('div', { class: 'fld', 'data-f': 'confirmed' }, h('label', { class: 'check', for: 'sumok' }, ok, h('span', null, t('sum.confirm'))), h('p', { class: 'msg', role: 'alert' })),
        h('p', { class: 'hint' }, t('sum.note')),
        h('button', { class: 'btn pri lg', type: 'button', on: { click: function () { start(sel); } } }, t('plan.cta')));
    }

    var sending = false;
    function start(planId) {
      A.set({ plan: planId, croco: planId === 'enterprise' ? A.state.croco : false });
      var errs = R.errors(A.state, 9);
      if (errs.confirmed) { render(); U.showErrors(root, errs, true); U.toast(t('toast.fix')); return; }
      if (sending) return; // one request at a time: a second click while one is in flight does nothing
      sending = true;
      var t0 = Date.now(), m = completionModal(planId, { summaryEl: function () { return root.querySelector('.summary'); }, retry: function () { m.close(); start(planId); },
        onClose: function () { var b = root.querySelector('.summary .btn.pri.lg'); if (b && b.isConnected) b.focus(); } });
      activate(planId, function (st) {
        statusEl.hidden = false; statusEl.className = 'note ' + (st === 'fail' ? 'warn' : '');
        statusEl.textContent = st === 'sending' ? t('act.sending') : st === 'sent' ? t('act.sent') : st === 'fail' ? t('act.fail') : t('act.queued');
        if (st === 'sending') return;
        // keep "Preparing your setup" on screen long enough to read, then show the real outcome
        setTimeout(function () { sending = false; if (m.el.isConnected) m.set(st); }, A.reduced() ? 0 : Math.max(0, 900 - (Date.now() - t0)));
      });
    }
    render();
    return { el: root, render: render };
  }

  A.chapters[9] = function () {
    return { layout: 'wide', acts: [function (ctx, tl) {
      tl.line('b9.1').line('b9.2').line('b9.3', 'solve')
        .run(function () {
          var p = plansPanel(); ctx.live.classList.add('scroll');
          var w = h('div', { class: 'reveal wrapw' }, p.el); ctx.live.appendChild(w); ctx.reveal(w);
        }, 500);
      return {};
    }] };
  };
})();
