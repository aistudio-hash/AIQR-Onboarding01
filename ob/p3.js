// Page 3: "Turns out, there's a better way." Seven solutions (A-G), each a live demo for the owner's own business. A row of the seven
// problems from page 2 points at the solutions that answer them. The best-fit three for the category are marked, every solution stays
// reachable, and Continue never waits for a demo. Everything here is illustrative: nothing is connected, booked, issued or verified.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, I = A.industries;
  var ALL = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
  // which problems (page 2 numbers) each solution answers
  var SOLVES = { a: [1, 2, 6], b: [3], c: [3, 4, 6], d: [5], e: [7], f: [1, 6], g: [3] };
  var ICON = { a: 'star', b: 'chat', c: 'heart', d: 'globe', e: 'pin', f: 'gift', g: 'calendar' };

  function list() { return ALL.filter(function (k) { return k !== 'g' || I.hasBooking(A.state.cat); }); }

  // the demo area of one solution; returns { el, destroy, paint }
  function build(k) {
    var D = A.demos, parts = [], destroy = [], paint = [];
    function add(d, wrap) { if (!d) return; parts.push(wrap ? h('div', { class: wrap }, d.el) : d.el); if (d.destroy) destroy.push(d.destroy); if (d.paint) paint.push(d.paint); return d; }
    function sub(items) { // inline tabs; panels are built when first opened
      var made = {}, host = h('div', { class: 'sub-pan' });
      var bar = h('div', { class: 'tabs', role: 'tablist' }, items.map(function (it) {
        return h('button', { class: 'tab', type: 'button', role: 'tab', id: 'st-' + it[0], 'aria-selected': 'false', on: { click: function () { open(it[0]); } } }, t(it[1]));
      }));
      function open(id) {
        items.forEach(function (it) { var on = it[0] === id; bar.querySelector('#st-' + it[0]).setAttribute('aria-selected', on); if (made[it[0]]) made[it[0]].el.hidden = !on; });
        if (!made[id]) { var d = items.filter(function (x) { return x[0] === id; })[0][2](); made[id] = d; host.appendChild(d.el); if (d.start) d.start(); if (d.destroy) destroy.push(d.destroy); if (d.paint) paint.push(d.paint); }
        A.set({ solTab: id }, true);
      }
      var first = items.filter(function (x) { return x[0] === A.state.solTab; })[0] || items[0]; open(first[0]);
      return h('div', { class: 'sub' }, bar, host);
    }
    if (k === 'a') { var p = D.dashboard(); p.dash(true); add({ el: p.el, destroy: p.destroy }); }
    else if (k === 'b') add(D.agent(), 'sol-agent');
    else if (k === 'c') parts.push(sub([['c1', 'n3.c.t1', function () { return D.social(null); }], ['c2', 'n3.c.t2', function () { return D.ads(); }], ['c3', 'n3.c.t3', function () { return D.verify(); }], ['c4', 'n3.c.t4', function () { return D.whatsapp(null); }]]));
    else if (k === 'd') {
      var sd = D.search(), web = D.website(), ph = h('div', { class: 'sq-wrap' }, U.demoTag(), U.phone(sd.pg, 'sm'));
      parts.push(h('div', { class: 'sol-d' }, ph, web.el), h('h3', { class: 'sol-sub' }, t('n3.d.edu')), D.seoTabs().el); paint.push(web.paint); destroy.push(sd.destroy);
      setTimeout(function () { if (A.reduced()) sd.done(); else sd.play(); }, 200);
    }
    else if (k === 'e') { add(D.profile()); add(D.location(), 'sol-loc'); }
    else if (k === 'f') add(D.rewards());
    else if (k === 'g') add(D.booking());
    return { el: h('div', { class: 'sol-demo' }, parts), destroy: function () { destroy.forEach(function (f) { try { f(); } catch (e) {} }); }, paint: function () { paint.forEach(function (f) { f(); }); } };
  }

  A.chapters[3] = function () {
    return { layout: 'wide', acts: [function (ctx, tl) {
      var cur = null, demo = null, tabs = {}, probBtns = [], hit = 0;
      var panel = h('section', { class: 'sol-panel', role: 'tabpanel', tabindex: '-1' });
      var tablist = h('div', { class: 'sol-tabs', role: 'tablist', 'aria-label': t('n3.tabs') });
      var probs = h('div', { class: 'sol-probs', role: 'group', 'aria-label': t('n3.probs') });
      var fit = I.fit(A.state.cat);

      function hits(n) { tablist.querySelectorAll('.sol-t').forEach(function (b) { b.classList.toggle('hit', !!n && SOLVES[b.dataset.k].indexOf(n) !== -1); }); }
      function show(k, focus) {
        if (demo) demo.destroy(); cur = k; A.set({ sol: k }, true);
        Object.keys(tabs).forEach(function (x) { var on = x === k; tabs[x].setAttribute('aria-selected', on); tabs[x].tabIndex = on ? 0 : -1; });
        var v = A.vars({ q: A.ti('agQ'), seoQ: A.ti('seoQ') });
        demo = build(k);
        panel.setAttribute('aria-labelledby', 'sol-' + k);
        panel.replaceChildren(
          h('header', { class: 'sol-h' }, h('p', { class: 'sol-k' }, k.toUpperCase()), h('h2', null, t('n3.' + k + '.hook')),
            h('p', { class: 'sol-u' }, t('n3.' + k + '.use', v)), h('p', { class: 'sol-b' }, h('b', null, t('n3.benefit') + ' '), t('n3.' + k + '.ben')),
            h('p', { class: 'sol-s' }, h('span', null, t('n3.solves')), SOLVES[k].map(function (n) { return h('em', null, t('v5.own.l' + n)); }))),
          demo.el);
        if (focus) panel.focus({ preventScroll: true });
      }
      ctx.onDestroy(function () { if (demo) demo.destroy(); });
      ctx.onDestroy(A.on(function () { if (demo) demo.paint(); }));

      function makeTabs() {
        var ks = list(); if (ks.indexOf(A.state.sol) === -1) A.set({ sol: ks[0] }, true);
        ks.forEach(function (k, i) {
          var b = h('button', { class: 'sol-t', type: 'button', role: 'tab', id: 'sol-' + k, 'data-k': k, 'aria-selected': 'false', tabindex: '-1',
            on: { click: function () { show(k); }, keydown: function (e) {
              var n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (e.key === 'Home') n = -i; if (e.key === 'End') n = ks.length - 1 - i; if (n == null) return;
              e.preventDefault(); var nk = ks[(i + n + ks.length) % ks.length]; show(nk); tabs[nk].focus(); } } },
            h('span', { class: 'sol-i' }, U.icon(ICON[k])), h('span', { class: 'sol-n' }, h('b', null, k.toUpperCase() + ' · ' + t('n3.' + k + '.t')), fit.indexOf(k) !== -1 ? h('small', null, t('n3.fit')) : null));
          tabs[k] = b; tablist.appendChild(b);
        });
        for (var n = 1; n <= 7; n++) (function (n) {
          var b = h('button', { class: 'sol-p', type: 'button', 'aria-pressed': 'false', on: { click: function () {
            var on = hit === n; hit = on ? 0 : n; probBtns.forEach(function (x, i) { x.setAttribute('aria-pressed', hit === i + 1); }); hits(hit);
            if (!on) { var first = ks.filter(function (k) { return SOLVES[k].indexOf(n) !== -1; })[0]; if (first && first !== cur) show(first); }
          } } }, t('v5.own.l' + n));
          probBtns.push(b); probs.appendChild(b);
        })(n);
      }

      tl.line('n3.head', 'solve').run(function () {
        makeTabs(); ctx.live.classList.add('scroll');
        var w = h('div', { class: 'reveal sol' }, h('p', { class: 'sol-lead' }, t('n3.sub') + ' ' + t('n3.probsLead')), probs, tablist, panel); ctx.live.appendChild(w); ctx.reveal(w);
        show(A.state.sol);
      }, 400);
      return { cta: 'cta.p3', fields: [] };
    }] };
  };
})();
