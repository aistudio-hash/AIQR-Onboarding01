// Chapter 8: ROI. "Another business expense? Fair question. Let's do the maths." Inputs are asked one step at a time while the
// result updates live. All maths lives in ob/calc.js; every figure is illustrative.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, C = A.calc, P = A.pricing;
  var FIELDS = [ // [key, label, min, max, step, slider?]
    ['footfall', 'f.footfall', 0, 500, 1, true], ['days', 'f.workdays', 1, 31, 1, true], ['value', 'f.value', 0, 100000, 100, true],
    ['repeat', 'f.repeat', 0, 25, .5, true], ['margin', 'f.margin', 0, 100, 1, true]
  ];
  var COSTS = [['reward', 'f.reward'], ['promo', 'f.promo'], ['setup', 'f.setup']];
  var fmt = function (n) { return (n < 0 ? '−' : '') + A.inr(Math.abs(n)); };
  var num1 = function (n) { return (Math.round(n * 10) / 10).toLocaleString('en-IN'); };

  function roiDemo() {
    function ind() { return (A.industries.byId(A.state.cat || 'other') || A.industries.byId('other')).roi; }
    function get(k) { var r = A.state.roi || {}; return r[k] != null ? r[k] : (k === 'plan' ? 'startup' : k === 'rewardIncluded' ? false : ind()[k]); }
    function put(k, v) { var r = Object.assign({}, A.state.roi); r[k] = v; A.set({ roi: r }); paint(); }
    function inputs() { var o = {}; ['footfall', 'days', 'value', 'repeat', 'margin', 'reward', 'promo', 'setup', 'plan', 'rewardIncluded'].forEach(function (k) { o[k] = get(k); }); return o; }
    var ctl = {};

    function pair(f) {
      var id = 'r' + f[0], num = h('input', { class: 'inp', id: id, type: 'number', inputmode: 'decimal', min: f[2], max: f[3] > 1000 ? '' : f[3], step: f[4] === .5 ? 'any' : f[4], 'aria-describedby': id + 'h' });
      var rng = h('input', { type: 'range', min: f[2], max: f[3], step: f[4], 'aria-label': t(f[1]), class: 'rng' });
      function sync(v, from) { if (from !== 'num') num.value = v; if (from !== 'rng') rng.value = v; }
      num.addEventListener('input', function () {
        var v = num.value === '' ? 0 : Math.max(f[2], Number(num.value)); if (!isFinite(v)) v = f[2];
        if (f[0] === 'repeat' || f[0] === 'margin') v = Math.min(100, v); if (f[0] === 'days') v = Math.min(31, v);
        sync(v, 'num'); put(f[0], v);
      });
      num.addEventListener('blur', function () { sync(get(f[0])); });
      rng.addEventListener('input', function () { var v = Number(rng.value); sync(v, 'rng'); put(f[0], v); });
      ctl[f[0]] = { sync: function () { sync(get(f[0])); } };
      return h('div', { class: 'fld' }, h('label', { for: id }, t(f[1])), h('div', { class: 'pairin' }, num, rng));
    }
    function cost(c) {
      var id = 'r' + c[0], num = h('input', { class: 'inp', id: id, type: 'number', inputmode: 'decimal', min: 0, step: 'any' });
      num.addEventListener('input', function () { var v = Math.max(0, Number(num.value) || 0); put(c[0], v); });
      num.addEventListener('blur', function () { num.value = get(c[0]); });
      ctl[c[0]] = { sync: function () { num.value = get(c[0]); } };
      return h('div', { class: 'fld' }, h('label', { for: id }, t(c[1])), num);
    }
    var planSel = h('select', { class: 'inp', id: 'rplan' }, P.PLANS.map(function (p) { return h('option', { value: p.id }, t('plan.' + p.id + '.name') + ' · ' + A.inr(p.price) + t('plan.perYear')); }));
    planSel.addEventListener('change', function () { put('plan', planSel.value); });
    var eq = h('p', { class: 'hint' });
    var incl = h('input', { type: 'checkbox', id: 'rincl' }); incl.addEventListener('change', function () { put('rewardIncl' + 'uded', incl.checked); });
    var inclNote = h('p', { class: 'hint' });
    var intro = h('p', { class: 'note' });
    var reset = h('button', { class: 'btn text', type: 'button', on: { click: function () { A.set({ roi: {} }); Object.keys(ctl).forEach(function (k) { ctl[k].sync(); }); sync(); paint(); } } }, U.icon('redo'), t('roi.reset'));

    // ----- results -----
    var out = h('div', { class: 'roi-out' });
    var scnIn = {};
    function scnVal(k) { var r = A.state.roi || {}; var rep = get('repeat'); return k === 'c' ? (r.scnC != null ? r.scnC : Math.round(rep / 2 * 10) / 10) : k === 'o' ? (r.scnO != null ? r.scnO : Math.round(rep * 2 * 10) / 10) : rep; }
    function paint() {
      var base = inputs(), r = C.roi(base), s = r.inputs;
      var plan = P.byId(s.plan); eq.textContent = t('roi.monthlyEq', { n: plan.monthly.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) });
      inclNote.textContent = s.rewardIncluded ? t('roi.rewardOff') : '';
      var good = r.contribution >= 0, cols = [['c', 'scn.cons'], ['e', 'scn.exp'], ['o', 'scn.opt']];
      var kpis = [['res.visits', r.visits.toLocaleString('en-IN')], ['res.addP', num1(r.addPurchases)], ['res.addRev', fmt(r.addRevenue)], ['res.addProfit', fmt(r.addProfit)], ['res.invest', fmt(r.annualCost)], ['res.contrib', fmt(r.contribution)], ['res.be', r.breakEvenPerMonth == null ? t('res.na') : num1(r.breakEvenPerMonth)]];
      var bar = r.annualProfit + r.annualCost > 0 ? Math.min(100, r.annualProfit / Math.max(r.annualCost, 1) * 50) : 0;
      var scn = cols.map(function (c) {
        var rep = scnVal(c[0]), x = C.roi(Object.assign({}, base, { repeat: rep }));
        return { k: c[0], label: t(c[1]), rep: rep, x: x };
      });
      var keep = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.scn;
      out.replaceChildren(
        h('div', { class: 'roi-hero ' + (good ? 'pos' : 'neg') }, h('small', null, t('res.roi')), h('b', null, r.roiPct == null ? t('res.na') : Math.round(r.roiPct).toLocaleString('en-IN') + '%'),
          h('span', null, t('res.contrib') + ': ' + fmt(r.contribution))),
        h('div', { class: 'roi-kpis' }, kpis.map(function (k) { return h('div', { class: 'kpi' }, h('b', null, k[1]), h('span', null, t(k[0]))); })),
        h('div', { class: 'roi-vs', 'aria-hidden': 'true' }, h('i', { class: 'gain', style: { width: Math.max(6, Math.min(100, r.annualProfit / Math.max(r.annualProfit, r.annualCost, 1) * 100)) + '%' } }), h('i', { class: 'spend', style: { width: Math.max(6, Math.min(100, r.annualCost / Math.max(r.annualProfit, r.annualCost, 1) * 100)) + '%' } })),
        h('p', { class: 'hint' }, t('res.breakdown', { plan: r.planCost.toLocaleString('en-IN'), promo: r.promoAnnual.toLocaleString('en-IN'), reward: r.rewardAnnual.toLocaleString('en-IN'), setup: s.setup.toLocaleString('en-IN') })),
        h('section', { class: 'card2' }, h('h2', null, t('scn.title')), h('div', { class: 'scn' }, scn.map(function (c) {
          var id = 'scn' + c.k, inp = h('input', { class: 'inp', id: id, type: 'number', min: 0, max: 100, step: 'any', value: c.rep, 'data-scn': c.k });
          inp.addEventListener('input', function () {
            var v = Math.min(100, Math.max(0, Number(inp.value) || 0));
            if (c.k === 'e') { var rr = Object.assign({}, A.state.roi); rr.repeat = v; A.set({ roi: rr }); ctl.repeat.sync(); } else { var r2 = Object.assign({}, A.state.roi); r2[c.k === 'c' ? 'scnC' : 'scnO'] = v; A.set({ roi: r2 }); }
            paint();
          });
          return h('div', { class: 'sc ' + c.k }, h('b', null, c.label), h('label', { for: id }, t('f.repeat').split('(')[0].trim() + ' %'), inp,
            h('p', null, t('res.addP') + ': ', h('b', null, num1(c.x.addPurchases))), h('p', null, t('res.contrib') + ': ', h('b', { class: c.x.contribution < 0 ? 'neg' : '' }, fmt(c.x.contribution))),
            h('p', null, t('res.roi') + ': ', h('b', { class: c.x.contribution < 0 ? 'neg' : '' }, c.x.roiPct == null ? t('res.na') : Math.round(c.x.roiPct).toLocaleString('en-IN') + '%')));
        }))),
        h('p', { class: 'cap warn' }, t('res.disclaimer')));
      if (keep) { var el = out.querySelector('[data-scn="' + keep + '"]'); if (el) { el.focus(); var v = el.value; el.value = ''; el.value = v; } }
    }
    function sync() { planSel.value = get('plan'); incl.checked = !!get('rewardIncluded'); Object.keys(ctl).forEach(function (k) { ctl[k].sync(); }); intro.textContent = t('roi.ind', { industry: A.vars().industry }); }

    // ----- progressive questions: one or two inputs at a time -----
    var STEPS = [['footfall'], ['days'], ['value'], ['repeat', 'margin'], ['reward', 'promo', 'setup'], ['plan']];
    var by = {}; FIELDS.forEach(function (f) { by[f[0]] = pair(f); }); COSTS.forEach(function (c) { by[c[0]] = cost(c); });
    by.plan = h('div', { class: 'stack' }, h('div', { class: 'fld' }, h('label', { for: 'rplan' }, t('f.roiPlan')), planSel, eq), h('label', { class: 'check', for: 'rincl' }, incl, h('span', null, t('f.rewardIncl'))), inclNote);
    var cur = 0, stepBox = h('div', { class: 'roi-step' });
    function renderStep() {
      var last = cur === STEPS.length - 1;
      stepBox.replaceChildren(h('p', { class: 'hint', 'aria-live': 'polite' }, t('roi.step', { n: cur + 1, total: STEPS.length })),
        h('div', { class: 'fgrid' }, STEPS[cur].map(function (k) { return by[k]; })),
        h('div', { class: 'actrow' }, cur ? h('button', { class: 'btn ghost sm', type: 'button', on: { click: function () { cur--; renderStep(); } } }, t('nav.back')) : null,
          last ? reset : h('button', { class: 'btn sec sm', type: 'button', on: { click: function () { cur++; renderStep(); var i = stepBox.querySelector('input,select'); if (i) i.focus({ preventScroll: true }); } } }, t('roi.nextQ'), U.icon('fwd'))));
      sync();
    }
    renderStep();
    return { out: out, steps: stepBox, paint: paint, sync: sync, intro: intro };
  }

  A.chapters[8] = function () {
    return { acts: [function (ctx, tl) {
      var d;
      tl.line('b8.1').line('b8.2').line('b8.3', 'solve')
        .run(function () {
          d = roiDemo(); d.sync(); d.paint(); ctx.live.classList.add('scroll');
          var w = h('div', { class: 'reveal roi' }, h('div', { class: 'j-top' }, U.demoTag(), h('span', { class: 'hint' }, t('demo.illustrative'))), d.out); ctx.live.appendChild(w); ctx.reveal(w);
        }, 500)
        .run(function () { ctx.ask('q.c8', h('div', { class: 'stack' }, d.intro, d.steps)); }, 200);
      return { cta: 'cta.c8' };
    }] };
  };
})();
