// Chapter 3: Location. "Near the main road. Opposite that building." Then the maps page for the owner's own shop.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, R = A.rules;
  // One composition for the whole chapter: the owner's shopfront next to a maps phone. The story only changes the route's state
  // (lost -> wrong way -> clear), so the right side never changes layout when the address form arrives.
  var ROUTE = 'M36 210 H164 V30', HX = [36, 100, 164], HY = [30, 90, 150, 210], uid = 0;
  var PIECES = [ // st = story state it belongs to. lost: unclear dashed route that stops short; bad: wrong turn; ok: the clear route
    { st: 1, d: 'M36 210 V126', c: 'lost', mk: [36, 108, '?'] },
    { st: 2, d: 'M36 210 H100 V136', c: 'lost', mk: [100, 120, '?'], hl: [107, 97, 50, 46] },
    { st: 3, d: 'M36 210 H100 V30 H128', c: 'bad', mk: [138, 30, 'x'], out: 1500 },
    { st: 3, d: 'M36 210 H164 V90', c: 'lost', mk: [164, 74, '?'], delay: 1600 },
    { st: 4, d: 'M36 210 V90 H100 V150 H164 V90 H100 V30 H36 V90', c: 'bad', mk: [36, 72, '?'] },
    { st: 5, d: ROUTE, c: 'ok' }
  ];
  function mapMarkup() {
    var u = ++uid, cells = '', defs = '', paths = '', marks = '', x0 = [0, 36, 100, 164, 200], y0 = [0, 30, 90, 150, 210, 230];
    for (var i = 0; i < 4; i++) for (var j = 0; j < 5; j++) {
      var x = x0[i] + (i ? 7 : 0), y = y0[j] + (j ? 7 : 0), w = x0[i + 1] - (i < 3 ? 7 : 0) - x, ht = y0[j + 1] - (j < 4 ? 7 : 0) - y;
      cells += '<rect class="' + (i === 1 && j === 1 ? 'park' : i === 3 && j === 2 ? 'water' : 'blk') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + ht + '" rx="4"/>';
    }
    PIECES.forEach(function (p, k) {
      var id = 'lm' + u + '_' + k, solid = p.c === 'ok';
      if (solid) paths += '<path class="rt ok" data-p="' + k + '" d="' + p.d + '" pathLength="1"/>';
      else {
        defs += '<mask id="' + id + '" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="230"><path class="mk-p" data-m="' + k + '" d="' + p.d + '" pathLength="1"/></mask>';
        paths += '<path class="rt ' + p.c + '" data-p="' + k + '" d="' + p.d + '" mask="url(#' + id + ')"/>';
      }
      if (p.hl) paths += '<rect class="hl" data-h="' + k + '" x="' + p.hl[0] + '" y="' + p.hl[1] + '" width="' + p.hl[2] + '" height="' + p.hl[3] + '" rx="5"/>';
      if (p.mk) marks += '<g class="qm ' + (p.mk[2] === 'x' ? 'bad' : '') + '" data-q="' + k + '" transform="translate(' + p.mk[0] + ' ' + p.mk[1] + ')"><circle r="7"/><path d="' + (p.mk[2] === 'x' ? 'M-2.6 -2.6 L2.6 2.6 M2.6 -2.6 L-2.6 2.6' : 'M-2.4 -1.6 A2.4 2.4 0 1 1 0.6 0.6 Q0 1.2 0 2.2 M0 4 v.2') + '"/></g>';
    });
    var roads = HY.map(function (y) { return '<path d="M0 ' + y + 'H200"/>'; }).concat(HX.map(function (x) { return '<path d="M' + x + ' 0V230"/>'; })).join('');
    return '<svg viewBox="0 0 200 230" class="map" aria-hidden="true"><defs>' + defs + '</defs><rect class="land" width="200" height="230"/>' + cells +
      '<g class="roads">' + roads + '</g>' + paths + marks +
      '<g class="dest" transform="translate(164 30)"><path d="M0 0c-10-11-10-24 0-24s10 13 0 24z"/><circle cx="0" cy="-13" r="3.6"/></g>' +
      '<g class="you" transform="translate(36 210)"><circle class="ring" r="11"/><circle class="dot" r="5.5"/></g></svg>';
  }

  A.locDemo = function () {
    var alive = true, raf = 0, timers = [], cur = 0;
    var mapSvg = A.svg(mapMarkup()), you = mapSvg.querySelector('.you'), route = mapSvg.querySelector('[data-p="' + (PIECES.length - 1) + '"]');
    function placeYou(p) { var pt = route.getPointAtLength(route.getTotalLength() * p); you.setAttribute('transform', 'translate(' + pt.x + ' ' + pt.y + ')'); }
    var addrEl = h('p', { class: 'ph-addr' }), nameEl = h('b', { class: 'ph-name' }), catEl = h('small', { class: 'ph-cat' });
    var dirBtn = h('button', { class: 'pbtn', type: 'button', on: { click: function () { go(); } } }, U.icon('pin'), t('loc.directions'));
    var sf = A.storefront(), status = h('p', { class: 'loc-status', role: 'status' });
    var phone = U.phone(h('div', { class: 'pg lp' }, h('div', { class: 'pg-h' }, nameEl, catEl), mapSvg, addrEl, dirBtn, h('small', { class: 'pnote' }, t('loc.note'))));
    var el = h('div', { class: 'loc-stage', 'data-s': '1' }, phone, h('div', { class: 'loc-sf' }, sf, status));

    function paint() {
      var s = A.state, line = [s.addrLine, s.area, [s.city, s.pin].filter(Boolean).join(' '), s.stateName].filter(function (x) { return x && x.trim(); }).join(', ');
      nameEl.textContent = s.name || t('demo.yourShop'); catEl.textContent = A.vars().industry;
      addrEl.textContent = line || t('loc.addrEmpty'); addrEl.classList.toggle('ghost', !line); sf.update();
    }
    function anim(from, to, ms, done) {
      cancelAnimationFrame(raf); if (A.reduced()) { placeYou(to); if (done) done(); return; }
      var t0 = performance.now(); (function f(n) { var p = Math.min(1, (n - t0) / ms), e = 1 - Math.pow(1 - p, 2); placeYou(from + (to - from) * e); if (p < 1 && alive) raf = requestAnimationFrame(f); else if (done && alive) done(); })(t0);
    }
    function draw(k, ms, delay, inst) { // the piece's route draws itself from the customer's position
      var p = mapSvg.querySelector('[data-p="' + k + '"]'), m = mapSvg.querySelector('[data-m="' + k + '"]') || p, q = mapSvg.querySelector('[data-q="' + k + '"]'), hl = mapSvg.querySelector('[data-h="' + k + '"]');
      [p, q, hl].forEach(function (n) { if (n) { n.style.transition = 'none'; n.style.opacity = 0; } }); m.style.transition = 'none'; m.style.strokeDashoffset = inst ? 0 : 1; void mapSvg.getBoundingClientRect();
      if (!inst) { m.style.transition = 'stroke-dashoffset ' + ms + 'ms ease-in-out ' + delay + 'ms'; m.style.strokeDashoffset = 0; }
      [p, hl].forEach(function (n) { if (n) { n.style.transition = inst ? 'none' : 'opacity .3s ' + delay + 'ms'; n.style.opacity = 1; } });
      if (q) { q.style.transition = inst ? 'none' : 'opacity .35s ' + (delay + ms) + 'ms'; q.style.opacity = 1; }
      return p;
    }
    function hide(k, inst) {
      ['p', 'q', 'h'].forEach(function (a) { var n = mapSvg.querySelector('[data-' + a + '="' + k + '"]'); if (n) { n.style.transition = inst ? 'none' : 'opacity .3s'; n.style.opacity = 0; } });
    }
    function set(n, inst) { // n = 1..5, the story's state of the route
      timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); inst = !!inst || A.reduced(); cur = n;
      el.dataset.s = n; el.classList.toggle('found', n === 5); el.classList.remove('arrived'); dirBtn.classList.remove('press');
      status.textContent = t('v2.c3.s' + n); status.classList.toggle('ok', n === 5);
      PIECES.forEach(function (p, k) { if (p.st !== n) hide(k, inst); });
      PIECES.forEach(function (p, k) {
        if (p.st !== n) return;
        draw(k, p.c === 'ok' ? 1200 : 900, p.delay || 0, inst);
        if (p.out) timers.push(setTimeout(function () { hide(k); }, p.out));
      });
      if (n < 5) { you.classList.add('seek'); you.setAttribute('transform', 'translate(36 210)'); return; }
      you.classList.remove('seek'); placeYou(0);
      var arrive = function () { el.classList.add('arrived'); status.textContent = t('loc.step.4', { shop: A.state.name || t('demo.yourShop') }); };
      if (inst) { placeYou(1); arrive(); return; }
      timers.push(setTimeout(function () { anim(0, 1, 1800, arrive); }, 1300));
    }
    function go() { dirBtn.classList.add('press'); set(5); } // "Get Directions": the route draws again, the customer reaches the shop
    paint();
    return { el: el, paint: paint, go: go, set: set, state: function () { return cur; }, destroy: function () { alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); } };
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
      function step(n) { return function () { if (demo) demo.set(n, tl.isInstant()); }; }
      tl.run(function () { // the picture is on stage from the first beat: a customer who cannot find the shop
          demo = A.locDemo(); off = A.on(function () { demo.paint(); }); ctx.onDestroy(function () { off(); demo.destroy(); });
          var wrap = h('div', { class: 'reveal fill' }, demo.el); ctx.live.appendChild(wrap); void wrap.offsetWidth; if (tl.isInstant()) wrap.classList.add('instant'); wrap.classList.add('in');
        }, 0)
        .run(step(1), 0).line('b3.1').run(step(2), 0).line('b3.2').run(step(3), 0).line('b3.3')
        .run(step(4), 0).line('b3.4', 'punch').run(step(5), 0).line('b3.5', 'solve')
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
