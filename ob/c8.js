// Chapter 8: ROI calculator. Left: editable assumptions. Right: a live estimate that updates on every keystroke or slider move.
// All maths lives in ob/calc.js; every figure is an illustrative estimate built from the owner's own inputs.
// Saved answers stay under state.roi (footfall, days, value, repeat, margin, reward, promo, setup, plan, rewardIncluded) for the plan chapter and the summary.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, C = A.calc, P = A.pricing, L = C.LIMITS;
  // [key, label, slider min, slider max, step]; fields with a slider also take a typed number
  var FIELDS = [['footfall', 'f.footfall', 0, 500, 1], ['days', 'f.workdays', 1, 31, 1], ['value', 'f.value', 0, 100000, 100], ['repeat', 'f.repeat', 0, 20, .5], ['margin', 'f.margin', 0, 100, 1]];
  // extra benefit sources (% of monthly visits). Each one counts only for a plan that lists the feature (ob/calc.js SOURCES)
  var SRC = [['reengage', 'v3.f.reengage', 0, 5, .1], ['website', 'v3.f.website', 0, 5, .1], ['ai', 'v3.f.ai', 0, 5, .1], ['booking', 'v3.f.booking', 0, 5, .1]];
  var COSTS = [['reward', 'f.reward'], ['promo', 'f.promo'], ['setup', 'f.setup']];
  var KEYS = ['reengage', 'website', 'ai', 'booking', 'footfall', 'days', 'value', 'repeat', 'margin', 'reward', 'promo', 'setup'];
  var sgn = function (n) { return n < 0 ? '−' : ''; };
  var money = function (n) { return sgn(Math.round(n)) + A.inr(Math.abs(n)); };
  var num1 = function (n) { return (Math.round(n * 10) / 10).toLocaleString('en-IN'); };
  var int = function (n) { return Math.round(n).toLocaleString('en-IN'); };
  var pct = function (n) { return sgn(Math.round(n)) + Math.abs(Math.round(n)).toLocaleString('en-IN') + '%'; };

  // subtle count to the new value; a newer value takes over from whatever is on screen
  function tween(el, to, fmt) {
    cancelAnimationFrame(el._raf);
    var from = el._cur == null ? to : el._cur; el._cur = to;
    if (A.reduced() || from === to) { el.textContent = fmt(to); return; }
    var t0 = performance.now();
    (function step(now) {
      var p = Math.min(1, (now - t0) / 320), v = from + (to - from) * (1 - Math.pow(1 - p, 3)); el.textContent = fmt(v);
      if (p < 1) el._raf = requestAnimationFrame(step);
    })(t0);
  }

  function calculator() {
    function ind() { return (A.industries.byId(A.state.cat || 'other') || A.industries.byId('other')).roi; }
    function inputs() { return C.resolve(A.state.roi, ind()); }
    function get(k) { return inputs()[k]; }
    function put(k, v) { var r = Object.assign({}, A.state.roi); r[k] = v; A.set({ roi: r }); paint(); }
    var ctl = {};

    // ----- inputs -----
    function field(f, slider) {
      var k = f[0], id = 'r' + k, lim = L[k], hid = id + 'e';
      var num = h('input', { class: 'inp', id: id, type: 'number', inputmode: 'decimal', min: lim[0], step: 'any', 'aria-describedby': hid });
      var rng = slider ? h('input', { type: 'range', min: f[2], max: f[3], step: f[4], 'aria-label': t(f[1]), class: 'rng' }) : null;
      var msg = h('p', { class: 'msg', id: hid, role: 'alert' }), box = h('div', { class: 'fld' + (slider ? '' : ' cost') }, h('label', { for: id }, t(f[1])), slider ? h('div', { class: 'pairin' }, num, rng) : num, msg);
      function show(v) { num.value = v; if (rng) rng.value = v; }
      function invalid(bad) { box.classList.toggle('err', bad); if (bad) num.setAttribute('aria-invalid', 'true'); else num.removeAttribute('aria-invalid'); msg.textContent = bad ? t('v2.c8.range', { min: lim[0].toLocaleString('en-IN'), max: lim[1].toLocaleString('en-IN') }) : ''; }
      num.addEventListener('input', function () {
        var typed = num.value, v = typed === '' ? 0 : Number(typed); if (!isFinite(v)) v = lim[0];
        invalid(typed !== '' && !!C.check((function () { var o = {}; o[k] = typed; return o; })())[k]);
        v = Math.min(lim[1], Math.max(lim[0], v)); if (rng) rng.value = v; put(k, v); // the estimate always uses the clamped value; the field is corrected on blur
      });
      num.addEventListener('blur', function () { invalid(false); show(get(k)); });
      if (rng) { rng.addEventListener('input', function () { var v = Number(rng.value); num.value = v; invalid(false); put(k, v); }); }
      ctl[k] = { sync: function () { show(get(k)); invalid(false); }, num: num };
      return box;
    }
    var planInputs = {};
    var planPick = h('fieldset', { class: 'grp plan-pick' }, h('legend', { class: 'sr' }, t('v2.c8.planPick')), h('div', { class: 'pp' }, P.PLANS.map(function (p) {
      var i = h('input', { type: 'radio', name: 'rplan', value: p.id }); planInputs[p.id] = i;
      i.addEventListener('change', function () { if (i.checked) put('plan', p.id); });
      return h('label', null, i, h('b', null, t('plan.' + p.id + '.name')), h('span', null, A.inr(p.price) + t('plan.perYear')));
    })));
    var eq = h('p', { class: 'hint' });
    var incl = h('input', { type: 'checkbox', id: 'rincl' }); incl.addEventListener('change', function () { put('rewardIncluded', incl.checked); });
    var reset = h('button', { class: 'btn text sm', type: 'button', on: { click: function () { A.set({ roi: {} }); sync(); paint(); } } }, U.icon('redo'), t('roi.reset'));
    var intro = h('p', { class: 'hint' });
    var inPanel = h('section', { class: 'card2 roi-in', 'aria-labelledby': 'roiInH' }, h('div', { class: 'pnl-h' }, h('h2', { id: 'roiInH' }, t('v2.c8.inputs')), reset), intro,
      h('div', { class: 'rgrid' }, FIELDS.map(function (f) { return field(f, true); }), COSTS.map(function (c) { return field(c, false); })),
      h('h3', { class: 'src-h' }, t('v3.c8.srcH')), h('p', { class: 'hint' }, t('v3.c8.srcHint')),
      h('div', { class: 'rgrid src' }, SRC.map(function (f) { return field(f, true); })),
      h('label', { class: 'check', for: 'rincl' }, incl, h('span', null, t('f.rewardIncl'))),
      h('div', { class: 'plan-row' }, h('div', { class: 'plan-h' }, h('span', null, t('v2.c8.planPick')), eq), planPick));

    // ----- results -----
    var N = {}; // value elements, kept for the whole life of the calculator so they can count smoothly
    function val(k) { return (N[k] = N[k] || h('b', { class: 'v' }, '0')); }
    function row(k, label, tag, cls) { return h('div', { class: 'lr ' + (cls || '') }, h('dt', null, label, tag ? h('i', { class: 'tg tg-' + tag }, t('v2.c8.tag' + tag)) : null), h('dd', null, val(k))); }
    var heroV = h('b', { class: 'hv' }, '0'), hero = h('div', { class: 'roi-hero' }, h('small', null, t('res.roi')), heroV);
    var ladder = h('div', { class: 'ladder' },
      h('p', { class: 'lh' }, t('v2.c8.perMonth')),
      h('dl', null, row('visits', t('res.visits')), row('addP', t('res.addP')), row('addRev', t('res.addRev'), 'Rev'), row('addProfit', t('res.addProfit'), 'GP')),
      h('p', { class: 'lh' }, t('v2.c8.perYear')),
      h('dl', null, row('annGP', t('v2.c8.annualGP'), 'GP'), row('invest', t('res.invest')), row('contrib', t('v2.c8.contrib'), 'Net', 'net'), row('be', t('res.be'))));
    var gainBar = h('i', { class: 'gain' }), costBar = h('i', { class: 'spend' }), gainV = h('b', null), costV = h('b', null), brk = h('p', { class: 'hint' });
    var chart = h('div', { class: 'roi-vs', role: 'img' }, h('p', { class: 'lh' }, t('v2.c8.chart')),
      h('div', { class: 'vs-r' }, h('span', null, t('v2.c8.gain')), h('div', { class: 'vs-b' }, gainBar), gainV),
      h('div', { class: 'vs-r' }, h('span', null, t('v2.c8.cost')), h('div', { class: 'vs-b' }, costBar), costV), brk);
    var outPanel = h('section', { class: 'card2 roi-out', 'aria-labelledby': 'roiOutH' }, h('h2', { id: 'roiOutH' }, t('v2.c8.results')), hero, ladder, chart, h('p', { class: 'roi-disc' }, t('v2.c8.disc')));
    // on a phone the estimate sits below the inputs, so a slim summary stays pinned while they are edited
    var miniV = h('b', null), miniC = h('b', null);
    var mini = h('div', { class: 'roi-mini', 'aria-hidden': 'true' }, h('span', null, t('res.roi') + ' ', miniV), h('span', null, t('res.contrib') + ' ', miniC));

    // ----- side-by-side comparison of the three plans: same shop numbers, plan fee and included features differ -----
    var CN = {}, cmpCards = {};
    function cn(id, k) { var m = CN[id] = CN[id] || {}; return (m[k] = m[k] || h('b', { class: 'v' }, '0')); }
    var cmp = h('section', { class: 'card2 roi-cmp', 'aria-labelledby': 'roiCmpH' }, h('h2', { id: 'roiCmpH' }, t('v3.c8.cmpH')), h('p', { class: 'hint' }, t('v3.c8.cmpHint')),
      h('div', { class: 'cmp-g' }, P.PLANS.map(function (p) {
        var b = h('button', { class: 'cmp-c', type: 'button', 'aria-pressed': 'false', on: { click: function () { put('plan', p.id); } } },
          h('span', { class: 'cc-h' }, h('b', null, t('plan.' + p.id + '.name')), h('em', null, A.inr(p.price) + t('plan.perYear')), h('i', { class: 'cc-sel' }, t('v3.c8.sel'))),
          h('span', { class: 'cc-n' }, h('small', null, t('v3.c8.net')), cn(p.id, 'net')),
          h('span', { class: 'cc-r' }, h('small', null, t('res.roi')), cn(p.id, 'roi')),
          h('dl', { class: 'cc-l' }, h('dt', null, t('res.addP')), h('dd', null, cn(p.id, 'addP')), h('dt', null, t('v2.c8.annualGP')), h('dd', null, cn(p.id, 'gp')), h('dt', null, t('res.invest')), h('dd', null, cn(p.id, 'cost'))),
          h('ul', { class: 'cc-s' }, C.SOURCES.map(function (x) { var li = h('li', { 'data-s': x[0] }, h('span', null, t('v3.c8.src.' + x[0])), h('i', null)); return li; })));
        cmpCards[p.id] = b; return b;
      })), h('p', { class: 'roi-disc' }, t('v3.c8.hyp')));
    function paintCmp(s) {
      C.compare(s).forEach(function (r) {
        var id = r.inputs.plan, b = cmpCards[id];
        b.setAttribute('aria-pressed', String(id === r.inputs.plan && id === s.plan)); b.classList.toggle('neg', r.contribution < 0);
        tween(cn(id, 'net'), r.contribution, money); tween(cn(id, 'addP'), r.addPurchases, num1); tween(cn(id, 'gp'), r.annualProfit, money); tween(cn(id, 'cost'), r.annualCost, money);
        if (r.roiPct == null) cn(id, 'roi').textContent = t('res.na'); else tween(cn(id, 'roi'), r.roiPct, pct);
        r.sources.forEach(function (x) {
          var li = b.querySelector('li[data-s="' + x.id + '"]'); li.classList.toggle('off', !x.on);
          li.lastChild.textContent = x.on ? (Math.round(x.purchases * 10) / 10).toLocaleString('en-IN') : t('v3.c8.notIn');
        });
      });
    }

    function paint() {
      var s = inputs(), r = C.roi(s), z = r.inputs, plan = P.byId(z.plan);
      paintCmp(s);
      eq.textContent = t('roi.monthlyEq', { n: plan.monthly.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) });
      planInputs[z.plan].checked = true; incl.checked = z.rewardIncluded; ctl.reward.num.disabled = z.rewardIncluded;
      var good = r.contribution >= 0, na = t('res.na');
      outPanel.classList.toggle('neg', !good); mini.classList.toggle('neg', !good);
      if (r.roiPct == null) { heroV.textContent = na; miniV.textContent = na; } else { tween(heroV, r.roiPct, pct); miniV.textContent = pct(r.roiPct); }
      miniC.textContent = money(r.contribution);
      tween(N.visits, r.visits, int); tween(N.addP, r.addPurchases, num1); tween(N.addRev, r.addRevenue, money); tween(N.addProfit, r.addProfit, money);
      tween(N.annGP, r.annualProfit, money); tween(N.invest, r.annualCost, money); tween(N.contrib, r.contribution, money);
      if (r.breakEvenPerMonth == null) { N.be.textContent = na; N.be._cur = null; } else tween(N.be, r.breakEvenPerMonth, num1);
      var top = Math.max(r.annualProfit, r.annualCost, 1);
      gainBar.style.width = Math.max(r.annualProfit > 0 ? 2 : 0, r.annualProfit / top * 100) + '%'; costBar.style.width = Math.max(r.annualCost > 0 ? 2 : 0, r.annualCost / top * 100) + '%';
      gainV.textContent = money(r.annualProfit); costV.textContent = money(r.annualCost);
      brk.textContent = t('res.breakdown', { plan: int(r.planCost), promo: int(r.promoAnnual), reward: int(r.rewardAnnual), setup: int(z.setup) });
      chart.setAttribute('aria-label', t('v2.c8.chart') + ': ' + t('v2.c8.gain') + ' ' + money(r.annualProfit) + ', ' + t('v2.c8.cost') + ' ' + money(r.annualCost));
    }
    function sync() { KEYS.forEach(function (k) { ctl[k].sync(); }); intro.textContent = t('roi.ind', { industry: A.vars().industry }); }
    sync(); paint();
    return { el: h('div', { class: 'roi2' }, mini, h('div', { class: 'roi-top' }, inPanel, outPanel), cmp) };
  }

  A.chapters[8] = function () {
    return { layout: 'wide', acts: [function (ctx, tl) {
      tl.line('b8.1').line('b8.2')
        .run(function () { var d = calculator(); ctx.live.appendChild(d.el); d.el.classList.add('reveal'); ctx.reveal(d.el); }, 0)
        .line('b8.3', 'solve');
      return { cta: 'cta.c8' };
    }] };
  };
})();
