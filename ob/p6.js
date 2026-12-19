// Page 6: the finish. A celebration modal (a premium dialog on desktop, a bottom sheet on phones) over a quiet summary page.
// The wording follows the real outcome of the request (ob/lead.js). Confetti is shown only when the server confirmed the request.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, P = A.pricing;
  var OK = { received: 1, active: 1 };
  // trial or subscription: the request that was actually made (falls back to the form's choice before anything was sent)
  function kind(c) { return (c && c.kind) || A.state.reqKind || (A.state.flow === 'trial' ? 'trial' : 'subscribe'); }
  function planId(c) { return (c && c.plan) || A.state.reqPlan || (A.state.flow === 'trial' ? P.TRIAL_PLAN : A.state.plan); }
  function sk(c, st, part) { return (kind(c) === 'subscribe' ? 'n6.ss.' : 'n6.st.') + st + '.' + part; }
  function label(c) { var p = P.byId(planId(c)) || P.byId(P.TRIAL_PLAN); return t('plan.' + p.id + '.name') + ' · ' + (kind(c) === 'trial' ? t('pc.trial', { n: p.freeTrialDays }) : A.inr(p.price) + t('plan.perYear') + ' · ' + t('f5.subReq')); }
  function retry(c) { A.lead.submit(kind(c), planId(c)); }

  function summaryText(c) {
    var s = A.state, cat = s.cat === 'other' && s.catOther ? s.catOther : t('i.' + (s.cat || 'other') + '.name');
    return [t(kind(c) === 'trial' ? 'n6.file.t' : 'n6.file.ts'), '', t('f.name') + ': ' + (s.name || ''), t('f.cat') + ': ' + cat, t('f5.custName') + ': ' + (s.custName || ''), t('f5.address') + ': ' + (s.address || ''),
      t('n5.plan') + ': ' + label(c), t('n6.status') + ': ' + t(sk(c, c.state, 't')), c.ref ? t('n6.ref') + ': ' + c.ref : '', '', t(kind(c) === 'trial' ? 'n6.file.note' : 'n6.file.notes'), new Date().toISOString().slice(0, 10)].filter(function (x, i, a) { return x !== '' || a[i - 1] !== ''; }).join('\n');
  }
  function download(c) {
    var u = URL.createObjectURL(new Blob([summaryText(c)], { type: 'text/plain;charset=utf-8' })), a = h('a', { href: u, download: 'aiqr-' + kind(c) + '-summary.txt' });
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
  }
  function confetti(fx) {
    if (A.reduced() || A.lite) return; fx.replaceChildren(); var cols = ['#D9B77C', '#B58B50', '#F0DCB4', '#C9A063'];
    for (var i = 0; i < (window.innerWidth < 600 ? 18 : 28); i++) fx.appendChild(h('i', { style: { '--x': (Math.random() * 2 - 1) * 46 + 'cqw', '--y': -(30 + Math.random() * 42) + 'cqh', '--r': Math.round(Math.random() * 540 - 270) + 'deg', '--d': (Math.random() * .25).toFixed(2) + 's', background: cols[i % 4], width: (4 + Math.random() * 4) + 'px', height: (7 + Math.random() * 6) + 'px' } }));
    setTimeout(function () { fx.replaceChildren(); }, 2600);
  }

  function modal(onClose) {
    var s = A.state, d = h('dialog', { class: 'tm', 'aria-labelledby': 'tmT', 'aria-describedby': 'tmS' });
    var title = h('h2', { id: 'tmT', tabindex: '-1' }), sub = h('p', { id: 'tmS' }), stat = h('p', { class: 'tm-st' }), steps = h('ol', { class: 'tm-steps' }), meta = h('p', { class: 'tm-p' }), acts = h('div', { class: 'tm-a' }), fx = h('div', { class: 'tm-fx', 'aria-hidden': 'true' });
    var mark = h('span', { class: 'tm-mark', 'aria-hidden': 'true' }, h('img', { src: A.assets.mark, alt: '', width: 40, height: 40 }), h('i', { class: 'tm-spin' }));
    var shown = '';
    function close() { if (d.open) d.close(); }
    function btn(cls, key, fn, icon) { return h('button', { class: 'btn ' + cls, type: 'button', on: { click: fn } }, icon ? U.icon(icon) : null, t(key)); }
    function paint(c) {
      var st = c.state, ok = !!OK[st] || st === 'sent'; d.dataset.state = st === 'sending' ? 'sending' : st === 'fail' || st === 'saved' ? 'fail' : 'ok'; d.setAttribute('aria-busy', st === 'sending' ? 'true' : 'false');
      title.textContent = st === 'sending' ? t('n6.st.sending.t') : ok ? t('n6.head') : t('n6.head.no');
      sub.textContent = st === 'sending' ? t('n6.st.sending.d') : t(sk(c, st, 'd'));
      stat.replaceChildren(h('b', null, t('n6.status')), t(sk(c, st, 't')) + (c.ref ? ' · ' + t('n6.ref') + ': ' + c.ref : ''));
      meta.textContent = label(c);
      steps.replaceChildren.apply(steps, (st === 'sending' ? [] : ok ? [1, 2, 3].map(function (i) { return t((kind(c) === 'trial' ? 'n6.next.ok' : 'n6.next.sok') + i); }) : [1, 2].map(function (i) { return t('n6.next.no' + i); })).map(function (x) { return h('li', null, x); }));
      acts.replaceChildren();
      if (st === 'fail' || st === 'saved') acts.append(btn('pri', 'n6.retry', function () { retry(c); }, 'redo'));
      if (st !== 'sending') {
        acts.append(btn(ok ? 'pri' : 'ghost', 'n6.dl', function () { download(c); }, 'save'), btn('text', 'n6.help', function () { close(); A.openAssist(); }, 'help'), btn('text', 'n6.done', close));
        requestAnimationFrame(function () { var f = acts.querySelector('button'); if (f && d.open) f.focus(); });
      } else title.focus();
      if (OK[st] && shown !== st) confetti(fx); shown = st;
    }
    d.append(h('button', { class: 'ibtn tm-x', type: 'button', 'aria-label': t('n6.done'), on: { click: close } }, U.icon('close')), fx,
      h('div', { class: 'tm-c' }, mark, h('div', { class: 'tm-sf' }, A.storefront()), h('b', { class: 'tm-n' }, s.name || t('demo.yourShop')), meta, title, sub, stat, steps, acts));
    d.addEventListener('click', function (e) { if (e.target === d) close(); });
    d.addEventListener('close', function () { off(); d.remove(); if (onClose) onClose(); });
    document.body.appendChild(d); d.showModal();
    var off = A.lead.on(paint); paint(A.lead.cur || { state: A.state.trialState || 'saved', ref: A.state.trialRef, kind: A.state.reqKind, plan: A.state.reqPlan });
    return { close: close, el: d };
  }

  A.chapters[6] = function () {
    return { layout: 'wide', acts: [function (ctx, tl) {
      var m = null, c = function () { return A.lead.cur || { state: A.state.trialState || 'saved', ref: A.state.trialRef }; };
      function open() { if (m && m.el.isConnected) return; m = modal(function () { m = null; var b = ctx.live.querySelector('.reopen'); if (b) b.focus(); }); }
      ctx.onDestroy(function () { if (m) m.close(); });
      tl.line(kind(A.lead.cur) === 'trial' ? 'n6.page' : 'n6.page.s', 'solve').run(function () {
        var st = h('p', { class: 'note', role: 'status' }); function paint() { var x = c(); st.textContent = t(sk(x, x.state, 't')) + (x.ref ? ' · ' + t('n6.ref') + ': ' + x.ref : ''); st.className = 'note' + (x.state === 'fail' || x.state === 'saved' ? ' warn' : ''); }
        paint(); ctx.onDestroy(A.lead.on(paint));
        var w = h('div', { class: 'reveal wrapw t6' }, h('div', { class: 'sum-sf' }, A.storefront()), h('h2', null, A.state.name || t('demo.yourShop')), h('p', { class: 't6-plan' }, label(c())), st,
          h('div', { class: 'row-btns' }, h('button', { class: 'btn pri reopen', type: 'button', on: { click: open } }, U.icon('check'), t('n6.view')), h('button', { class: 'btn', type: 'button', on: { click: function () { download(c()); } } }, U.icon('save'), t('n6.dl')),
            h('button', { class: 'btn text', type: 'button', on: { click: function () { A.openAssist(); } } }, U.icon('help'), t('n6.help'))));
        ctx.live.appendChild(w); ctx.reveal(w); open();
      }, 500);
      return { cta: 'cta.p6', fields: [] };
    }] };
  };
})();
