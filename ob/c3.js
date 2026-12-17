// Chapter 3: Location. "Near the main road. Opposite that building." Then the maps page for the owner's own shop.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, R = A.rules;
  var ROUTE = 'M26 108 L26 78 L92 78 L92 48 L152 48 L152 30';

  A.locDemo = function () {
    var alive = true, raf = 0, timers = [];
    var mapSvg = A.svg('<svg viewBox="0 0 200 130" class="map" aria-hidden="true">' +
      '<rect width="200" height="130" fill="#E8EFE4"/><rect x="118" y="70" width="70" height="46" rx="6" fill="#D5E6EE"/>' +
      '<g fill="#F7F3EA"><rect x="6" y="8" width="52" height="30" rx="4"/><rect x="104" y="8" width="40" height="22" rx="4"/><rect x="164" y="8" width="30" height="48" rx="4"/><rect x="38" y="88" width="42" height="34" rx="4"/><rect x="100" y="56" width="50" height="8" rx="3"/></g>' +
      '<g stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"><path d="M0 78H200"/><path d="M92 0V130"/><path d="M26 130V60"/><path d="M152 20V130"/></g>' +
      '<path class="route" d="' + ROUTE + '" fill="none" stroke="#A77B3D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>' +
      '<g transform="translate(152 30)"><path d="M0 0c-9-10-9-22 0-22s9 12 0 22z" fill="#BA5947"/><circle cx="0" cy="-12" r="3.5" fill="#fff"/></g>' +
      '<g class="you"><circle r="9" fill="#A77B3D" opacity=".2"/><circle r="5" fill="#392A21" stroke="#fff" stroke-width="2"/></g></svg>');
    var route = mapSvg.querySelector('.route'), you = mapSvg.querySelector('.you');
    function placeYou(p) { var pt = route.getPointAtLength(route.getTotalLength() * p); you.setAttribute('transform', 'translate(' + pt.x + ' ' + pt.y + ')'); }
    placeYou(0); route.style.strokeDashoffset = 1; route.style.opacity = 0;
    var addrEl = h('p', { class: 'ph-addr' }), nameEl = h('b', { class: 'ph-name' }), catEl = h('small', { class: 'ph-cat' });
    var dirBtn = h('button', { class: 'pbtn', type: 'button', on: { click: go } }, U.icon('pin'), t('loc.directions'));
    var sf = A.storefront(), arrived = h('p', { class: 'arrive-note', role: 'status' });
    var phone = U.phone(h('div', { class: 'pg lp' }, h('div', { class: 'pg-h' }, nameEl, catEl), mapSvg, addrEl, dirBtn, h('small', { class: 'pnote' }, t('loc.note'))), 'sm');
    // one composition: faint map tile, the phone, a dashed route leading across to the owner's own shopfront
    var routeSvg = A.svg('<svg class="loc-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M30 84 C 40 98, 48 66, 62 86"/></svg>');
    var el = h('div', { class: 'loc-stage' }, routeSvg, phone, h('div', { class: 'loc-sf' }, sf, arrived));

    function paint() {
      var s = A.state, line = [s.addrLine, s.area, [s.city, s.pin].filter(Boolean).join(' '), s.stateName].filter(function (x) { return x && x.trim(); }).join(', ');
      nameEl.textContent = s.name || t('demo.yourShop'); catEl.textContent = A.vars().industry;
      addrEl.textContent = line || t('loc.addrEmpty'); addrEl.classList.toggle('ghost', !line); sf.update();
    }
    function anim(from, to, ms, done) {
      cancelAnimationFrame(raf); if (A.reduced()) { placeYou(to); if (done) done(); return; }
      var t0 = performance.now(); (function f(n) { var p = Math.min(1, (n - t0) / ms), e = 1 - Math.pow(1 - p, 2); placeYou(from + (to - from) * e); if (p < 1 && alive) raf = requestAnimationFrame(f); else if (done && alive) done(); })(t0);
    }
    function go() { // press "Get Directions": the route draws, the customer walks, and arrives at the storefront
      timers.forEach(clearTimeout); timers = []; arrived.textContent = ''; el.classList.remove('arrived', 'routed'); placeYou(0);
      el.classList.add('routed'); dirBtn.classList.add('press'); route.style.transition = A.reduced() ? 'none' : 'stroke-dashoffset 1.2s ease, opacity .3s'; route.style.opacity = 1; route.style.strokeDashoffset = 0;
      timers.push(setTimeout(function () { dirBtn.classList.remove('press'); anim(0, 1, 1800, function () { el.classList.add('arrived'); arrived.textContent = t('loc.step.4', { shop: A.state.name || t('demo.yourShop') }); }); }, A.reduced() ? 0 : 500));
    }
    paint();
    return { el: el, paint: paint, go: go, destroy: function () { alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); } };
  };

  // Address fields arrive in three steps so the question never looks like a long form: street, then the rest of the address, then the optional map link.
  function addressForm(ctx) {
    var addr = U.field({ name: 'addrLine', label: 'f.addr', ph: 'f.addrPh', auto: 'street-address', max: 120 });
    var g1 = h('div', { class: 'fgrid' }, addr);
    var g2 = h('div', { class: 'reveal-fld' }, h('div', { class: 'fgrid' },
      U.field({ name: 'area', label: 'f.area', auto: 'address-level3', max: 60 }),
      U.field({ name: 'city', label: 'f.city', auto: 'address-level2', max: 50 }),
      U.select({ name: 'stateName', label: 'f.state', ph: 'f.statePh', opts: R.STATES.map(function (x) { return [x, x]; }), auto: 'address-level1' }),
      U.field({ name: 'pin', label: 'f.pin', mode: 'numeric', auto: 'postal-code', max: 6 })));
    var g3 = h('div', { class: 'reveal-fld' }, h('div', { class: 'fgrid' }, U.field({ name: 'maps', label: 'f.maps', ph: 'f.mapsPh', type: 'url', hint: 'f.mapsHelp', auto: 'off' })));
    addr.classList.add('span2'); g3.querySelector('.fld').classList.add('span2');
    function sync() {
      var s = A.state, e = R.errors(s, 3);
      if (!e.addrLine) g2.classList.add('in');
      if (g2.classList.contains('in') && !e.area && !e.city && !e.stateName && !e.pin) g3.classList.add('in');
    }
    var off = A.on(sync); ctx.onDestroy(off);
    return { el: h('div', { class: 'loc-form' }, g1, g2, g3), sync: sync, openAll: function () { [g2, g3].forEach(function (g) { if (!g.classList.contains('in')) g.classList.add('in'); }); } }; // guarded: re-adding a class still queues a mutation record, which would re-trigger the observer
  }

  A.chapters[3] = function () {
    return { acts: [function (ctx, tl) {
      var demo, off;
      tl.line('b3.1').line('b3.2').line('b3.3')
        .line('b3.4', 'punch').line('b3.5', 'solve')
        .run(function () {
          demo = A.locDemo(); off = A.on(function () { demo.paint(); }); ctx.onDestroy(function () { off(); demo.destroy(); });
          var wrap = h('div', { class: 'reveal fill' }, demo.el); ctx.live.appendChild(wrap); ctx.reveal(wrap);
          if (!tl.isInstant()) setTimeout(function () { if (demo) demo.go(); }, 900); else demo.go();
        }, 500)
        .run(function () {
          var f = addressForm(ctx), q = ctx.ask('q.c3', f.el, { plain: true });
          if (tl.isInstant()) { f.el.querySelectorAll('.reveal-fld').forEach(function (g) { g.classList.add('instant'); }); }
          f.sync();
          // a failed Continue must show every error, including the ones in steps that are still folded away
          var mo = new MutationObserver(function () { if (q.querySelector('.fld.err')) f.openAll(); });
          mo.observe(q, { subtree: true, attributes: true, attributeFilter: ['class'] }); ctx.onDestroy(function () { mo.disconnect(); });
        }, 200);
      return { cta: 'cta.c3', fields: ['addrLine', 'area', 'city', 'stateName', 'pin', 'maps'] };
    }] };
  };
})();
