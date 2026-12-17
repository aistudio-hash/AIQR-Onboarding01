// Chapter 7: Analytics. "Guesswork is not analytics." An illustrative dashboard (labelled demo): KPI counters, trend chart with tooltips, funnel, reward comparison.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui;
  // Illustrative values (monthly). Day and week views are scaled from these. Clearly labelled as demo data.
  var BASE = { scans: 1250, reg: 450, claimed: 280, redeemed: 180, enq: 95, book: 35, ret: 120 };
  var FACT = { day: 1 / 30, week: 7 / 30, month: 1 };
  var SERIES = {
    day: { labels: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14'], scans: [31, 28, 35, 38, 33, 44, 52, 29, 34, 36, 39, 37, 46, 42] },
    week: { labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'], scans: [196, 214, 232, 221, 248, 265, 276, 292] },
    month: { labels: ['1', '2', '3', '4', '5', '6'], scans: [640, 760, 880, 990, 1110, 1250] }
  };
  var RW = [['rw.coupon', 120, 80], ['rw.spin', 95, 60], ['rw.scratch', 65, 40]];
  var KPIS = [['scans', 'kpi.scans'], ['reg', 'kpi.reg'], ['claimed', 'kpi.claimed'], ['redeemed', 'kpi.redeemed'], ['enq', 'kpi.enq'], ['book', 'kpi.book'], ['ret', 'kpi.ret']];
  var EVENTS = ['scans', 'reg', 'coupon', 'spin', 'scratch', 'wa', 'appt', 'ret'];
  var MONTHS = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN', hing: 'en-IN', mren: 'mr-IN' };

  function dashDemo() {
    var range = 'month';
    var kpiEls = {}, kpiGrid = h('div', { class: 'kpis' }, KPIS.map(function (k) {
      var v = h('b', { 'data-v': 0 }, '0'); kpiEls[k[0]] = v; return h('div', { class: 'kpi' }, v, h('span', null, t(k[1])));
    }));
    var tip = h('div', { class: 'tip', role: 'status', hidden: true }), chartBox = h('div', { class: 'chart' }, tip);
    var funnel = h('div', { class: 'funnel' }), rewards = h('div', { class: 'rwperf' });
    var rangeSeg = h('div', { class: 'seg sm', role: 'radiogroup', 'aria-label': t('chart.trend') }, ['day', 'week', 'month'].map(function (r) {
      var i = h('input', { type: 'radio', name: 'rng', value: r }); i.checked = r === range; i.addEventListener('change', function () { range = r; paint(true); }); return h('label', null, i, h('span', null, t('range.' + r))); }));

    function val(key) { return Math.round(BASE[key] * FACT[range]); }
    function bucketLabel(i) {
      var s = SERIES[range];
      if (range === 'month') { var d = new Date(); d.setMonth(d.getMonth() - (s.labels.length - 1 - i), 1); try { return d.toLocaleDateString(MONTHS[A.state.lang] || 'en-IN', { month: 'short' }); } catch (e) { return s.labels[i]; } }
      return s.labels[i];
    }
    function drawChart() {
      var s = SERIES[range], n = s.scans.length, W = 360, H = 170, pl = 8, pb = 22, pt = 8, bw = (W - pl * 2) / n, max = Math.max.apply(null, s.scans) * 1.1, out = '';
      var cl = s.scans.map(function (v) { return Math.round(v * BASE.claimed / BASE.scans); }), rd = s.scans.map(function (v) { return Math.round(v * BASE.redeemed / BASE.scans); });
      var y = function (v) { return pt + (H - pt - pb) * (1 - v / max); };
      for (var g = 0; g <= 3; g++) { var gy = pt + (H - pt - pb) * g / 3; out += '<line x1="' + pl + '" x2="' + (W - pl) + '" y1="' + gy + '" y2="' + gy + '" stroke="var(--edu-line)" stroke-width="1"/>'; }
      s.scans.forEach(function (v, i) {
        var x = pl + i * bw, w = bw * .26, gx = x + bw * .12;
        out += '<g class="bk" tabindex="0" data-i="' + i + '" role="img" aria-label="' + bucketLabel(i) + ': ' + t('ch.scans') + ' ' + v + ', ' + t('ch.claimed') + ' ' + cl[i] + ', ' + t('ch.redeemed') + ' ' + rd[i] + '">' +
          '<rect x="' + x + '" y="0" width="' + bw + '" height="' + H + '" fill="transparent"/>' +
          '<rect class="b" x="' + gx + '" y="' + y(v) + '" width="' + w + '" height="' + (H - pb - y(v)) + '" rx="2" fill="var(--chart1)"/>' +
          '<rect class="b" x="' + (gx + w + 1) + '" y="' + y(cl[i]) + '" width="' + w + '" height="' + (H - pb - y(cl[i])) + '" rx="2" fill="var(--chart2)"/>' +
          '<rect class="b" x="' + (gx + 2 * w + 2) + '" y="' + y(rd[i]) + '" width="' + w + '" height="' + (H - pb - y(rd[i])) + '" rx="2" fill="var(--chart3)"/>' +
          '<text x="' + (x + bw / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="9.5" fill="var(--text2)">' + bucketLabel(i) + '</text></g>';
      });
      var svg = A.svg('<svg viewBox="0 0 ' + W + ' ' + H + '" class="bars" role="group" aria-label="' + t('chart.trend') + '">' + out + '</svg>');
      var old = chartBox.querySelector('svg'); if (old) old.remove(); chartBox.insertBefore(svg, tip);
      svg.querySelectorAll('.bk').forEach(function (g) {
        function show() { var i = +g.dataset.i, r = g.getBoundingClientRect(), b = chartBox.getBoundingClientRect(); tip.hidden = false;
          tip.replaceChildren(h('b', null, bucketLabel(i)), h('span', null, t('ch.scans') + ': ' + s.scans[i]), h('span', null, t('ch.claimed') + ': ' + cl[i]), h('span', null, t('ch.redeemed') + ': ' + rd[i]));
          tip.style.left = Math.max(4, Math.min(b.width - 130, r.left - b.left + r.width / 2 - 62)) + 'px'; }
        g.addEventListener('pointerenter', show); g.addEventListener('focus', show); g.addEventListener('click', show);
        g.addEventListener('pointerleave', function () { tip.hidden = true; }); g.addEventListener('blur', function () { tip.hidden = true; });
      });
    }
    function paint(animate) {
      KPIS.forEach(function (k) { U.count(kpiEls[k[0]], val(k[0]), animate === false ? 0 : 900); });
      drawChart();
      var f = [['fn.scan', 'scans'], ['fn.reg', 'reg'], ['fn.claim', 'claimed'], ['fn.redeem', 'redeemed']];
      funnel.replaceChildren.apply(funnel, f.map(function (x, i) {
        var v = val(x[1]), pct = v / Math.max(1, val('scans')) * 100, prev = i ? Math.round(v / Math.max(1, val(f[i - 1][1])) * 100) : 100;
        return h('div', { class: 'fn-r' }, h('span', null, t(x[0])), h('div', { class: 'fn-bar' }, h('i', { style: { width: Math.max(pct, 4) + '%' } })), h('b', null, v.toLocaleString('en-IN') + (i ? ' · ' + prev + '%' : '')));
      }));
      var mx = Math.max.apply(null, RW.map(function (r) { return r[1]; }));
      rewards.replaceChildren.apply(rewards, RW.map(function (r) {
        var c = Math.round(r[1] * FACT[range]), d = Math.round(r[2] * FACT[range]);
        return h('div', { class: 'rp-r' }, h('span', null, t(r[0])), h('div', { class: 'rp-b' }, h('i', { class: 'a', style: { width: r[1] / mx * 100 + '%' } }), h('i', { class: 'b', style: { width: r[2] / mx * 100 + '%' } })), h('b', null, c + ' / ' + d));
      }));
    }
    var dash = h('div', { class: 'dash' },
      h('div', { class: 'dash-h' }, U.demoTag(), h('span', { class: 'hint' }, t('an.demo')), rangeSeg),
      kpiGrid,
      h('section', { class: 'card2' }, h('h2', null, t('chart.trend')), h('div', { class: 'legend' }, h('span', { class: 'l1' }, t('ch.scans')), h('span', { class: 'l2' }, t('ch.claimed')), h('span', { class: 'l3' }, t('ch.redeemed'))), chartBox, h('small', { class: 'hint' }, t('tip.hint'))),
      h('div', { class: 'dash-2' }, h('section', { class: 'card2' }, h('h2', null, t('chart.funnel')), funnel),
        h('section', { class: 'card2' }, h('h2', null, t('chart.rewards')), h('div', { class: 'legend' }, h('span', { class: 'l2' }, t('ch.claimed')), h('span', { class: 'l3' }, t('ch.redeemed'))), rewards)));
    return { el: dash, paint: paint };
  }

  A.chapters[7] = function () {
    return { acts: [function (ctx, tl) {
      tl.line('b7.1').line('b7.2').line('b7.3').line('b7.4').line('b7.5', 'punch').line('b7.6', 'solve')
        .run(function () {
          var d = dashDemo(); ctx.live.classList.add('scroll');
          var w = h('div', { class: 'reveal dash-wrap' }, d.el, h('p', { class: 'note' }, t('s7.plan'))); ctx.live.appendChild(w); ctx.reveal(w); d.paint(!tl.isInstant());
        }, 500);
      return { cta: 'cta.c7' };
    }] };
  };
})();
