// Chapter 1: Rewards. A café story, then the customer's phone with three reward mechanics you can actually try.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui;

  function esc(x) { return String(x).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }

  // The customer's reward page: Coupon / Wheel / Scratch. Everything is illustrative and says so.
  A.rewardPhone = function (shop) {
    var D = A.config.demo, pct = D.pct, save = D.bill * pct / 100, fin = D.bill - save, alive = true, timers = [];
    var tabs = h('div', { class: 'ptabs', role: 'tablist', 'aria-label': t('rw.pick') }), pans = {}, ids = ['coupon', 'spin', 'scratch'], ctx2, revealed = false, scratching = false, lastCheck = 0;

    // coupon
    var calc = h('p', { class: 'calc', 'aria-live': 'polite' }), claimed = false;
    var claimBtn = h('button', { class: 'pbtn', type: 'button', on: { click: function () { claimed = true; paintClaim(); } } }, t('cp.claim'));
    function paintClaim() {
      calc.textContent = claimed ? t('cp.calc', { bill: D.bill, pct: pct, save: save, final: fin }) : '';
      claimBtn.textContent = claimed ? t('cp.claimed') : t('cp.claim'); claimBtn.disabled = claimed; calc.classList.toggle('on', claimed);
    }
    pans.coupon = h('div', { class: 'ppan', id: 'pp-coupon', role: 'tabpanel', 'aria-labelledby': 'pt-coupon' },
      h('div', { class: 'coupon' }, h('small', null, t('cp.title')), h('strong', null, t('cp.off', { n: pct })), h('code', null, D.code), claimBtn), calc, h('small', { class: 'pnote' }, t('cp.note')));

    // wheel: the result is read from the wheel's real final angle, so it always matches the pointer
    var SEG = 6, rot = 0, spinning = false, wheelRes = h('p', { class: 'wres', 'aria-live': 'polite' });
    var COLORS = ['#A77B3D', '#F3E3C0', '#C9A15C', '#FFFFFF', '#A77B3D', '#F3E3C0'], INK = ['#fff', '#3a2a14', '#fff', '#3a2a14', '#fff', '#3a2a14'];
    var ws = '', R = 92, i;
    for (i = 0; i < SEG; i++) {
      var a0 = (i * 60 - 90) * Math.PI / 180, a1 = ((i + 1) * 60 - 90) * Math.PI / 180;
      ws += '<path d="M100 100L' + (100 + R * Math.cos(a0)).toFixed(2) + ' ' + (100 + R * Math.sin(a0)).toFixed(2) + 'A' + R + ' ' + R + ' 0 0 1 ' + (100 + R * Math.cos(a1)).toFixed(2) + ' ' + (100 + R * Math.sin(a1)).toFixed(2) + 'Z" fill="' + COLORS[i] + '" stroke="#392A21" stroke-width="1.2"/>';
      ws += '<g transform="rotate(' + (i * 60 + 30) + ' 100 100)"><text x="100" y="36" text-anchor="middle" font-size="11" font-weight="600" fill="' + INK[i] + '" font-family="Poppins,Noto Sans Devanagari,sans-serif">' + esc(t('wh.' + (i + 1))) + '</text></g>';
    }
    var wheelBox = h('div', { class: 'wheel' }, A.svg('<svg viewBox="0 0 200 200" aria-hidden="true"><g class="wg">' + ws + '</g><circle cx="100" cy="100" r="13" fill="#fff" stroke="#392A21" stroke-width="3"/></svg>'), h('i', { class: 'ptr', 'aria-hidden': 'true' }));
    var wheelG = wheelBox.querySelector('.wg');
    var spinBtn = h('button', { class: 'pbtn', type: 'button', on: { click: spin } }, t('sp.spin'));
    function segAt(deg) { var a = ((360 - (deg % 360)) % 360 + 360) % 360; return Math.floor(a / 60) % SEG; }
    function spin() {
      if (spinning) return; spinning = true; spinBtn.disabled = true; spinBtn.textContent = t('sp.spinning'); wheelRes.textContent = '';
      var k = Math.floor(Math.random() * SEG), j = (Math.random() - .5) * 36, want = (360 - (k * 60 + 30 + j) + 720) % 360;
      var next = Math.ceil(rot / 360) * 360 + 5 * 360 + want, ms = A.reduced() ? 500 : 4200, done = false;
      wheelG.style.transition = 'transform ' + ms + 'ms cubic-bezier(.12,.62,.08,1)'; wheelG.style.transform = 'rotate(' + next + 'deg)'; rot = next;
      function fin() {
        if (done) return; done = true; spinning = false; spinBtn.disabled = false; spinBtn.textContent = t('sp.again');
        var r = segAt(rot); wheelBox.setAttribute('data-stop', r); wheelRes.textContent = t('sp.result', { r: t('wh.' + (r + 1)) });
      }
      wheelG.addEventListener('transitionend', fin, { once: true }); timers.push(setTimeout(fin, ms + 250));
    }
    pans.spin = h('div', { class: 'ppan', id: 'pp-spin', role: 'tabpanel', 'aria-labelledby': 'pt-spin', hidden: true }, wheelBox, spinBtn, wheelRes, h('small', { class: 'pnote' }, t('sp.note')));

    // scratch card: mouse and touch, a threshold, and a button for anyone who cannot scratch
    var cv = h('canvas', { class: 'sc-cv', 'aria-hidden': 'true' }), prize = h('div', { class: 'sc-prize', 'aria-hidden': 'true' }, h('small', null, t('rw.scratch')), h('b', null, t('sc.prize')));
    var scRes = h('p', { class: 'wres', 'aria-live': 'polite' }), scBox = h('div', { class: 'sc-box' }, prize, cv);
    function drawFoil() {
      var w = scBox.clientWidth || 200, hh = scBox.clientHeight || 96, dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = w * dpr; cv.height = hh * dpr; ctx2 = cv.getContext('2d', { willReadFrequently: true }); ctx2.scale(dpr, dpr);
      var g = ctx2.createLinearGradient(0, 0, w, hh); g.addColorStop(0, '#CDBFA6'); g.addColorStop(.5, '#EFE6D3'); g.addColorStop(1, '#BBAA8B');
      ctx2.globalCompositeOperation = 'source-over'; ctx2.fillStyle = g; ctx2.fillRect(0, 0, w, hh);
      for (var n = 0; n < 160; n++) { ctx2.fillStyle = 'rgba(' + (n % 2 ? '255,255,255' : '90,70,50') + ',.18)'; ctx2.fillRect(Math.random() * w, Math.random() * hh, 2, 2); }
      ctx2.fillStyle = '#5b4a3a'; ctx2.font = '600 ' + Math.round(w * .075) + 'px Poppins, Noto Sans Devanagari, sans-serif'; ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle'; ctx2.fillText(t('sc.hint'), w / 2, hh / 2);
      revealed = false; scBox.classList.remove('done'); prize.setAttribute('aria-hidden', 'true'); scRes.textContent = '';
    }
    function cleared() { var d = ctx2.getImageData(0, 0, cv.width, cv.height).data, n = 0, c = 0; for (var q = 3; q < d.length; q += 4 * 23) { n++; if (d[q] < 40) c++; } return c / n; }
    function reveal() { if (revealed) return; revealed = true; scBox.classList.add('done'); prize.removeAttribute('aria-hidden'); scRes.textContent = t('sc.won', { r: t('sc.prize') }); }
    function scratchAt(e) {
      if (revealed || !ctx2) return; var r = cv.getBoundingClientRect();
      ctx2.globalCompositeOperation = 'destination-out'; ctx2.beginPath(); ctx2.arc(e.clientX - r.left, e.clientY - r.top, 15, 0, 7); ctx2.fill();
      var now = performance.now(); if (now - lastCheck > 90) { lastCheck = now; if (cleared() > .5) reveal(); }
    }
    cv.addEventListener('pointerdown', function (e) { scratching = true; cv.setPointerCapture(e.pointerId); scratchAt(e); });
    cv.addEventListener('pointermove', function (e) { if (scratching) scratchAt(e); });
    ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { scratching = false; if (ctx2 && !revealed && cleared() > .5) reveal(); }); });
    pans.scratch = h('div', { class: 'ppan', id: 'pp-scratch', role: 'tabpanel', 'aria-labelledby': 'pt-scratch', hidden: true }, scBox,
      h('div', { class: 'two' }, h('button', { class: 'pbtn ghost', type: 'button', on: { click: reveal } }, t('sc.reveal')), h('button', { class: 'pbtn ghost', type: 'button', on: { click: drawFoil } }, t('nav.replay'))), scRes, h('small', { class: 'pnote' }, t('sc.note')));

    function selectTab(id) {
      ids.forEach(function (k) { pans[k].hidden = k !== id; var b = tabs.querySelector('#pt-' + k); b.setAttribute('aria-selected', k === id); b.tabIndex = k === id ? 0 : -1; });
      if (id === 'scratch' && !ctx2) requestAnimationFrame(drawFoil);
    }
    [['coupon', 'rw.coupon'], ['spin', 'rw.spin'], ['scratch', 'rw.scratch']].forEach(function (x) {
      var b = h('button', { type: 'button', role: 'tab', id: 'pt-' + x[0], 'aria-controls': 'pp-' + x[0], on: { click: function () { selectTab(x[0]); } } }, t(x[1]));
      b.addEventListener('keydown', function (e) { var n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { e.preventDefault(); var to = ids[(ids.indexOf(x[0]) + n + 3) % 3]; selectTab(to); tabs.querySelector('#pt-' + to).focus(); } });
      tabs.appendChild(b);
    });

    var el = U.phone(h('div', { class: 'pg' }, h('div', { class: 'pg-h' }, h('b', null, shop), h('span', null, t('rw.title'))), tabs, pans.coupon, pans.spin, pans.scratch), 'rwphone');
    selectTab('coupon');
    return { el: el, select: selectTab, destroy: function () { alive = false; timers.forEach(clearTimeout); } };
  };

  A.chapters[1] = function () {
    return { acts: [function (ctx, tl) {
      var phone;
      tl.scene('cafe-billing').line('b1.1').line('b1.2').line('b1.3')
        .scene('customer-leaves').line('b1.4')
        .line('b1.5', 'punch')
        .scene('qr-scan').line('b1.6', 'solve')
        .line('b1.sub', 'sub')
        .run(function () {
          phone = A.rewardPhone(t('demo.cafe'));
          var wrap = h('div', { class: 'reveal rw-wrap' }, phone.el, h('p', { class: 'skip-hint' }, t('rw.example')));
          ctx.live.appendChild(wrap); ctx.reveal(wrap); ctx.onDestroy(function () { phone.destroy(); });
        }, 700);
      return { cta: 'cta.c1' };
    }] };
  };
})();
