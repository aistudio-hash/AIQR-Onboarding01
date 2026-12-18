// Chapter 7: Analytics. "Guesswork is not analytics." One pane on the right is on stage from the first line and never changes size:
// the story lines drive it (customers come -> QR scans count up -> coupons are claimed and redeemed -> "How many?" turns the live feed
// into the dashboard). All numbers are sample data, labelled as such.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui;
  // Sample values (monthly). Day and week views are scaled from these.
  var BASE = { scans: 1250, reg: 450, claimed: 280, redeemed: 180, enq: 95, book: 35, ret: 120 };
  var FACT = { day: 1 / 30, week: 7 / 30, month: 1 };
  var SERIES = {
    day: { labels: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14'], scans: [31, 28, 35, 38, 33, 44, 52, 29, 34, 36, 39, 37, 46, 42] },
    week: { labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'], scans: [196, 214, 232, 221, 248, 265, 276, 292] },
    month: { labels: ['1', '2', '3', '4', '5', '6'], scans: [640, 760, 880, 990, 1110, 1250] }
  };
  var RW = [['rw.coupon', 120, 80], ['rw.spin', 95, 60], ['rw.scratch', 65, 40]];
  var KPIS = [['scans', 'kpi.scans'], ['reg', 'v2.c7.kpi.reg'], ['claimed', 'kpi.claimed'], ['redeemed', 'kpi.redeemed'], ['enq', 'v2.c7.kpi.enq'], ['book', 'kpi.book'], ['ret', 'v2.c7.kpi.ret']];
  var FUNNEL = [['fn.scan', 'scans'], ['fn.reg', 'reg'], ['fn.claim', 'claimed'], ['fn.redeem', 'redeemed']];
  var MONTHS = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN', hing: 'en-IN', mren: 'mr-IN' };
  var QR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18h2"/></svg>';
  var EV = { visit: ['v2.c7.ev.visit', function () { return U.icon('user'); }], scan: ['v2.c7.ev.scan', function () { return A.svg(QR); }],
    claim: ['v2.c7.ev.claim', function () { return U.icon('gift'); }], redeem: ['v2.c7.ev.redeem', function () { return U.icon('check'); }] };

  function pane(ctx) {
    var range = 'month', dash = false, timers = [], clock = 10 * 60 + 38, shown = {}, ro;
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function stop() { timers.splice(0).forEach(clearTimeout); }
    function val(key) { return Math.round(BASE[key] * FACT[range]); }

    var kpiEls = {}, tiles = {};
    var kpiGrid = h('div', { class: 'kpis' }, KPIS.map(function (k) {
      var v = h('b', { 'data-v': 0 }, '–'); kpiEls[k[0]] = v; tiles[k[0]] = h('div', { class: 'kpi dim' }, v, h('span', null, t(k[1]))); return tiles[k[0]];
    }));
    function kpi(key, animate) { // light a tile and count it up
      tiles[key].classList.remove('dim'); shown[key] = true; U.count(kpiEls[key], val(key), animate ? 1000 : 0);
    }

    // ----- live activity feed (story phase) -----
    var evs = h('ul', { class: 'evs', 'aria-hidden': 'true' }), counter = h('b', { 'data-v': 0 }, '0');
    var feed = h('section', { class: 'card2 an-feed' }, h('h2', null, t('v2.c7.feed'), h('span', { class: 'pill' }, t('v2.c7.counter') + ' ', counter)), evs);
    function addEv(type) {
      var d = EV[type]; clock += 1 + Math.floor(Math.random() * 3);
      var hh = String(Math.floor(clock / 60)), mm = String(clock % 60).padStart(2, '0');
      evs.insertBefore(h('li', { class: 'ev ' + type }, h('span', { class: 'ic' }, d[1]()), h('span', null, t(d[0])), h('time', null, hh + ':' + mm)), evs.firstChild);
      while (evs.children.length > 5) evs.lastChild.remove();
    }
    function burst(types, gap) { types.forEach(function (ty, i) { later(function () { addEv(ty); }, i * gap); }); }

    // ----- trend chart (dashboard phase), drawn at the real width so text stays readable -----
    var tip = h('div', { class: 'tip', role: 'status', hidden: true }), chartBox = h('div', { class: 'chart' }, tip);
    function bucketLabel(i) {
      var s = SERIES[range];
      if (range === 'month') { var d = new Date(); d.setMonth(d.getMonth() - (s.labels.length - 1 - i), 1); try { return d.toLocaleDateString(MONTHS[A.state.lang] || 'en-IN', { month: 'short' }); } catch (e) { return s.labels[i]; } }
      return s.labels[i];
    }
    function drawChart() {
      var s = SERIES[range], n = s.scans.length, W = Math.max(280, Math.round(chartBox.clientWidth) || 360), H = 140, pl = 6, pb = 20, pt = 6, bw = (W - pl * 2) / n, max = Math.max.apply(null, s.scans) * 1.1, out = '';
      var cl = s.scans.map(function (v) { return Math.round(v * BASE.claimed / BASE.scans); }), rd = s.scans.map(function (v) { return Math.round(v * BASE.redeemed / BASE.scans); });
      var y = function (v) { return pt + (H - pt - pb) * (1 - v / max); };
      for (var g = 0; g <= 3; g++) { var gy = pt + (H - pt - pb) * g / 3; out += '<line x1="' + pl + '" x2="' + (W - pl) + '" y1="' + gy + '" y2="' + gy + '" stroke="var(--edu-line)" stroke-width="1"/>'; }
      s.scans.forEach(function (v, i) {
        var x = pl + i * bw, w = bw * .26, gx = x + bw * .12;
        out += '<g class="bk" tabindex="0" data-i="' + i + '" style="--k:' + i + '" role="img" aria-label="' + bucketLabel(i) + ': ' + t('ch.scans') + ' ' + v + ', ' + t('ch.claimed') + ' ' + cl[i] + ', ' + t('ch.redeemed') + ' ' + rd[i] + '">' +
          '<rect x="' + x + '" y="0" width="' + bw + '" height="' + H + '" fill="transparent"/>' +
          '<rect class="b" x="' + gx + '" y="' + y(v) + '" width="' + w + '" height="' + (H - pb - y(v)) + '" rx="2" fill="var(--chart1)"/>' +
          '<rect class="b" x="' + (gx + w + 1) + '" y="' + y(cl[i]) + '" width="' + w + '" height="' + (H - pb - y(cl[i])) + '" rx="2" fill="var(--chart2)"/>' +
          '<rect class="b" x="' + (gx + 2 * w + 2) + '" y="' + y(rd[i]) + '" width="' + w + '" height="' + (H - pb - y(rd[i])) + '" rx="2" fill="var(--chart3)"/>' +
          '<text x="' + (x + bw / 2) + '" y="' + (H - 5) + '" text-anchor="middle" font-size="10.5" fill="var(--text2)">' + bucketLabel(i) + '</text></g>';
      });
      var svg = A.svg('<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" class="bars" role="group" aria-label="' + t('chart.trend') + '">' + out + '</svg>');
      var old = chartBox.querySelector('svg'); if (old) old.remove(); chartBox.insertBefore(svg, tip);
      svg.querySelectorAll('.bk').forEach(function (g) {
        function show() { var i = +g.dataset.i, r = g.getBoundingClientRect(), b = chartBox.getBoundingClientRect(); tip.hidden = false;
          tip.replaceChildren(h('b', null, bucketLabel(i)), h('span', null, t('ch.scans') + ': ' + s.scans[i]), h('span', null, t('ch.claimed') + ': ' + cl[i]), h('span', null, t('ch.redeemed') + ': ' + rd[i]));
          tip.style.left = Math.max(4, Math.min(b.width - 130, r.left - b.left + r.width / 2 - 62)) + 'px'; }
        g.addEventListener('pointerenter', show); g.addEventListener('focus', show); g.addEventListener('click', show);
        g.addEventListener('pointerleave', function () { tip.hidden = true; }); g.addEventListener('blur', function () { tip.hidden = true; });
      });
    }

    // ----- funnel + reward performance: present from the start, filled as the story reaches them -----
    var funnelRows = FUNNEL.map(function (f) {
      var bar = h('i', { style: { width: '0%' } }), v = h('b', null, '–');
      return { key: f[1], bar: bar, v: v, el: h('div', { class: 'fn-r' }, h('span', null, t(f[0])), h('div', { class: 'fn-bar' }, bar), v) };
    });
    function paintFunnel() {
      funnelRows.forEach(function (r, i) {
        if (!shown[r.key]) { r.bar.style.width = '0%'; r.v.textContent = '–'; return; }
        var v = val(r.key), prev = i ? Math.round(v / Math.max(1, val(FUNNEL[i - 1][1])) * 100) : 100;
        r.bar.style.width = Math.max(v / Math.max(1, val('scans')) * 100, 4) + '%'; r.v.textContent = v.toLocaleString('en-IN') + (i ? ' · ' + prev + '%' : '');
      });
    }
    var mx = Math.max.apply(null, RW.map(function (r) { return r[1]; }));
    var rwRows = RW.map(function (r) {
      var a = h('i', { class: 'a', style: { width: '0%' } }), b = h('i', { class: 'b', style: { width: '0%' } }), v = h('b', null, '–');
      return { r: r, a: a, b: b, v: v, el: h('div', { class: 'rp-r' }, h('span', null, t(r[0])), h('div', { class: 'rp-b' }, a, b), v) };
    });
    function paintRewards() {
      rwRows.forEach(function (x) {
        x.a.style.width = dash ? x.r[1] / mx * 100 + '%' : '0%'; x.b.style.width = dash ? x.r[2] / mx * 100 + '%' : '0%';
        x.v.textContent = dash ? Math.round(x.r[1] * FACT[range]) + ' / ' + Math.round(x.r[2] * FACT[range]) : '–';
      });
    }

    var rangeSeg = h('div', { class: 'seg sm', role: 'radiogroup', 'aria-label': t('chart.trend') }, ['day', 'week', 'month'].map(function (r) {
      var i = h('input', { type: 'radio', name: 'rng', value: r }); i.checked = r === range;
      i.addEventListener('change', function () { range = r; KPIS.forEach(function (k) { if (shown[k[0]]) kpi(k[0], true); }); paintFunnel(); paintRewards(); drawChart(); });
      return h('label', null, i, h('span', null, t('range.' + r)));
    }));

    var el = h('div', { class: 'an-pane' },
      h('div', { class: 'an-head' }, U.demoTag('v2.c7.sample'), rangeSeg),
      kpiGrid,
      h('div', { class: 'an-main' }, feed,
        h('section', { class: 'card2 an-chart' }, h('h2', null, t('chart.trend')), h('div', { class: 'legend' }, h('span', { class: 'l1' }, t('ch.scans')), h('span', { class: 'l2' }, t('ch.claimed')), h('span', { class: 'l3' }, t('ch.redeemed'))), chartBox, h('small', { class: 'hint' }, t('tip.hint')))),
      h('div', { class: 'dash-2' }, h('section', { class: 'card2' }, h('h2', null, t('chart.funnel')), h('div', { class: 'funnel' }, funnelRows.map(function (r) { return r.el; }))),
        h('section', { class: 'card2' }, h('h2', null, t('chart.rewards')), h('div', { class: 'legend' }, h('span', { class: 'l2' }, t('ch.claimed')), h('span', { class: 'l3' }, t('ch.redeemed'))), h('div', { class: 'rwperf' }, rwRows.map(function (x) { return x.el; })))),
      h('p', { class: 'an-note' }, t('v2.c7.note')));

    // ----- story phases, one per line (each is called as its line appears; skipping jumps straight to the dashboard) -----
    var api = { el: el,
      visits: function () { burst(['visit', 'visit', 'visit', 'visit'], 230); U.count(counter, 64, 950); },
      scans: function () { burst(['visit', 'scan', 'scan', 'scan'], 230); kpi('scans', true); later(function () { shown.scans = true; paintFunnel(); }, 150); },
      rewards: function () { burst(['claim', 'redeem', 'claim', 'redeem'], 250); kpi('claimed', true); kpi('redeemed', true); shown.claimed = shown.redeemed = true; paintFunnel(); },
      dash: function (inst) {
        stop(); dash = true; if (inst) el.classList.add('instant');
        U.count(counter, 64, 0);
        KPIS.forEach(function (k) { kpi(k[0], !inst); });
        shown.reg = true; paintFunnel(); paintRewards(); el.classList.add('is-dash'); drawChart();
        if (window.ResizeObserver) { var w0 = chartBox.clientWidth; ro = new ResizeObserver(function () { if (Math.abs(chartBox.clientWidth - w0) > 8) { w0 = chartBox.clientWidth; drawChart(); } }); ro.observe(chartBox); }
      },
      destroy: function () { stop(); if (ro) ro.disconnect(); } };
    return api;
  }

  A.chapters[7] = function () {
    return { acts: [function (ctx, tl) {
      var p = pane(ctx);
      ctx.onDestroy(p.destroy);
      tl.run(function () {
        ctx.live.classList.add('scroll'); p.el.classList.add('reveal'); ctx.live.appendChild(p.el);
        if (tl.isInstant()) p.el.classList.add('instant'); void p.el.offsetWidth; p.el.classList.add('in');
      }, 250)
        .run(function (i) { if (!i) p.visits(); }, 0).line('b7.1')
        .run(function (i) { if (!i) p.scans(); }, 0).line('b7.2')
        .run(function (i) { if (!i) p.rewards(); }, 0).line('b7.3')
        .run(function (i) { p.dash(i); }, 0).line('b7.4')
        .line('b7.5', 'punch').line('b7.6', 'solve')
        .run(function () { ctx.root.classList.add('live-on'); }, 400);
      return { cta: 'cta.c7' };
    }] };
  };
})();
