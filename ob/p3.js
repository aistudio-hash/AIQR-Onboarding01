// Page 3: "Turns out, there's a better way." First only seven solution cards. A card opens its own detail view: the problems it answers,
// a short explanation, where it is available (from the approved plan matrix in ob/pricing.js) and a working demo personalised to the
// owner's business. "Back to Solutions" returns to the cards with scroll and focus restored. Everything here is illustrative: nothing
// is connected, booked, issued or verified. Continue ("Find My Plan") never waits for a demo.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, P = A.pricing;
  var ALL = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
  // which problems (page 2 numbers) each solution answers
  var SOLVES = { a: [1, 2], b: [3], c: [3, 4], d: [5], e: [7], f: [6], g: [3] };
  var ICON = { a: 'star', b: 'chat', c: 'heart', d: 'globe', e: 'pin', f: 'gift', g: 'calendar' };
  // matrix fields that say where each solution is available; notes add what the matrix does not cover
  var AVAIL = {
    a: { rows: [['cmp.r.crm', 'crm']] },
    b: { rows: [['cmp.r.webtara', 'webtara'], ['cmp.r.agent', 'aiSalesAgent24x7']], note: 'n3.b.planNote' },
    c: { rows: [['cmp.r.msgs', 'whatsappMessages'], ['cmp.r.meta', 'metaVerificationAssistance']], note: 'n3.c.planNote' },
    d: { rows: [['cmp.r.website', 'website'], ['cmp.r.domain', 'domainAndHosting']] },
    e: { rows: [['cmp.r.links', 'businessLinks']] },
    f: { rows: [['cmp.r.coupons', 'coupons'], ['cmp.r.spin', 'spinTheWheel'], ['cmp.r.scratch', 'scratchCards'], ['cmp.r.loyalty', 'loyaltyPoints']] },
    g: { rows: [['cmp.r.appointo', 'appointo']] }
  };

  A.planValue = function (v, field) { // a matrix value as words, shared with page 4
    if (field === 'annualPriceINR') return A.inr(v) + t('plan.perYear');
    if (field === 'freeTrialDays') return v > 0 ? t('cmp.days', { n: v }) : t('cmp.no');
    if (v === true) return t('cmp.yes'); if (v === false) return t('cmp.no');
    if (v === 'Unlimited') return t('cmp.unlimited'); if (v === 'Limited') return t('cmp.limited');
    if (typeof v === 'number') return v.toLocaleString('en-IN');
    return String(v);
  };
  function availability(k) {
    var cfg = AVAIL[k];
    return h('section', { class: 'sd-avail', 'aria-labelledby': 'sdA' }, h('h3', { id: 'sdA' }, t('n3.avail')),
      h('ul', null, cfg.rows.map(function (r) {
        var vals = P.PLANS.map(function (p) { return p[r[1]]; }), allBool = vals.every(function (v) { return typeof v === 'boolean'; });
        var txt = allBool ? (P.plansWith(r[1]).map(function (id) { return t('plan.' + id + '.name'); }).join(', ') || t('cmp.no'))
          : P.PLANS.map(function (p) { return t('plan.' + p.id + '.name') + ': ' + A.planValue(p[r[1]], r[1]); }).join(' · ');
        if (allBool && P.plansWith(r[1]).length === P.PLANS.length) txt = t('n3.allPlans');
        return h('li', null, h('b', null, t(r[0])), h('span', null, txt));
      })), cfg.note ? h('p', { class: 'hint' }, t(cfg.note)) : null);
  }

  // small live illustrations for the cards: drawn from HTML and the approved WebTara mascot, no text baked into pictures
  function art(k) {
    var x = h('div', { class: 'sc-art sc-art-' + k, 'aria-hidden': 'true' });
    if (k === 'a') x.append(h('div', { class: 'ca-bars' }, [38, 56, 44, 72, 64, 88].map(function (v, i) { return h('i', { style: { '--v': v + '%', '--i': i } }); })), h('div', { class: 'ca-kpi' }, h('b'), h('i'), h('i')));
    else if (k === 'b') { x.append(A.tara.el('wave', 76, { still: false }), h('div', { class: 'cb-chat' }, h('i', { class: 'q' }), h('i', { class: 'a' }), h('i', { class: 'a s' }))); }
    else if (k === 'c') x.append(h('div', { class: 'cc-post' }, h('i', { class: 'img' }), h('i'), h('i', { class: 's' })), h('div', { class: 'cc-wa' }, U.icon('chat')), h('div', { class: 'cc-heart' }, U.icon('heart')));
    else if (k === 'd') x.append(h('div', { class: 'cd-bar' }, U.icon('search'), h('i')), h('div', { class: 'cd-res' }, h('i', { class: 't' }), h('i'), h('i', { class: 's' })), h('div', { class: 'cd-res dim' }, h('i', { class: 't' }), h('i')));
    else if (k === 'e') x.append(h('div', { class: 'ce-map' }, h('i', { class: 'road r1' }), h('i', { class: 'road r2' }), h('span', { class: 'ce-pin' }, U.icon('pin'))), h('div', { class: 'ce-qr' }, Array.from({ length: 16 }, function (_, i) { return h('i', { class: [0, 2, 5, 7, 8, 11, 13, 14, 15].indexOf(i) !== -1 ? 'on' : '' }); })));
    else if (k === 'f') x.append(h('div', { class: 'cf-wheel' }, h('i')), h('div', { class: 'cf-ticket' }, h('b'), h('i')));
    else if (k === 'g') x.append(h('div', { class: 'cg-cal' }, h('div', { class: 'cg-h' }), h('div', { class: 'cg-g' }, Array.from({ length: 14 }, function (_, i) { return h('i', { class: i === 9 ? 'on' : i === 4 ? 'busy' : '' }); }))));
    return x;
  }

  // the demo area of one solution; returns { el, destroy, paint }
  function build(k) {
    var D = A.demos, parts = [], destroy = [], paint = [];
    function add(d, wrap) { if (!d) return; parts.push(wrap ? h('div', { class: wrap }, d.el) : d.el); if (d.destroy) destroy.push(d.destroy); if (d.paint) paint.push(d.paint); return d; }
    function sub(items) { // inline tabs, one short demo each; panels are built when first opened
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
      var tm = setTimeout(function () { if (A.reduced()) sd.done(); else sd.play(); }, 200); destroy.push(function () { clearTimeout(tm); });
    }
    else if (k === 'e') { add(D.profile()); add(D.location(), 'sol-loc'); }
    else if (k === 'f') add(D.rewards());
    else if (k === 'g') add(D.booking());
    return { el: h('div', { class: 'sol-demo' }, parts), destroy: function () { destroy.forEach(function (f) { try { f(); } catch (e) {} }); }, paint: function () { paint.forEach(function (f) { f(); }); } };
  }

  A.chapters[3] = function () {
    return { layout: 'wide', acts: [function (ctx, tl) {
      var demo = null, grid, detail, wrap, lastScroll = 0;
      var scroller = function () { return ctx.live; };

      function cards() {
        return h('ul', { class: 'sc-grid', role: 'list', 'aria-label': t('n3.tabs') }, ALL.map(function (k, i) {
          return h('li', { style: { '--i': i } }, h('button', { class: 'sc', type: 'button', 'data-k': k, 'aria-describedby': 'scb-' + k, on: { click: function () { openSol(k); } } },
            art(k),
            h('span', { class: 'sc-t' }, h('span', { class: 'sc-i', 'aria-hidden': 'true' }, U.icon(ICON[k])), h('b', null, t('n3.' + k + '.t'))),
            h('span', { class: 'sc-b', id: 'scb-' + k }, t('n3.' + k + '.card')),
            h('span', { class: 'sc-go', 'aria-hidden': 'true' }, t('n3.explore'), U.icon('fwd'))));
        }));
      }
      function openSol(k, restoring) {
        if (demo) { demo.destroy(); demo = null; }
        if (!restoring) lastScroll = scroller().scrollTop;
        A.set({ solOpen: k, sol: k }, true);
        var v = A.vars({ q: A.ti('agQ'), seoQ: A.ti('seoQ') });
        demo = build(k);
        var back = h('button', { class: 'btn ghost sd-back', type: 'button', on: { click: closeSol } }, U.icon('back'), t('n3.back'));
        detail = h('section', { class: 'sd sd-' + k, 'aria-labelledby': 'sdT' },
          back,
          h('header', { class: 'sd-h' },
            h('span', { class: 'sd-i', 'aria-hidden': 'true' }, U.icon(ICON[k])),
            h('div', null, h('p', { class: 'sd-k' }, t('n3.' + k + '.t')), h('h2', { id: 'sdT', tabindex: '-1' }, t('n3.' + k + '.hook')))),
          h('div', { class: 'sd-why' },
            h('div', { class: 'sd-p' }, h('h3', null, t('n3.solves')), h('ul', null, SOLVES[k].map(function (n) { return h('li', null, t('v5.own.l' + n)); }))),
            h('div', { class: 'sd-u' }, h('p', null, t('n3.' + k + '.use', v)), h('p', { class: 'sd-ben' }, h('b', null, t('n3.benefit') + ' '), t('n3.' + k + '.ben')))),
          availability(k),
          h('div', { class: 'sd-demo' }, demo.el));
        wrap.replaceChildren(detail); wrap.classList.add('is-detail');
        scroller().scrollTop = 0;
        if (!restoring) detail.querySelector('h2').focus({ preventScroll: true });
      }
      function closeSol() {
        var k = A.state.solOpen;
        if (demo) { demo.destroy(); demo = null; }
        A.set({ solOpen: '' }, true);
        grid = cards(); wrap.replaceChildren(h('p', { class: 'sol-lead' }, t('n3.lead')), grid); wrap.classList.remove('is-detail'); grid.classList.add('instant');
        scroller().scrollTop = lastScroll;
        var b = grid.querySelector('[data-k="' + k + '"]'); if (b) b.focus({ preventScroll: true });
      }
      ctx.onDestroy(function () { if (demo) demo.destroy(); });
      ctx.onDestroy(A.on(function () { if (demo) demo.paint(); }));

      tl.line('n3.head', 'solve').run(function () {
        ctx.live.classList.add('scroll');
        grid = cards(); wrap = h('div', { class: 'reveal sol2' }, h('p', { class: 'sol-lead' }, t('n3.lead')), grid);
        ctx.live.appendChild(wrap); ctx.reveal(wrap); if (tl.isInstant()) grid.classList.add('instant');
        if (A.state.solOpen && ALL.indexOf(A.state.solOpen) !== -1) openSol(A.state.solOpen, true); // resume (or a language / theme change) keeps the open solution
      }, 400);
      return { cta: 'cta.p3', fields: [] };
    }] };
  };
})();
