// Demos F (rewards), E (QR business profile), C (Meta Ads and Meta verification panels). All illustrative: no coupon is issued, no ad runs,
// no link opens, no verification happens. Every screen says so.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, D = A.config.demo;
  A.demos = A.demos || {};
  var later = function (fn, ms) { return setTimeout(fn, A.reduced() ? 0 : ms); };

  // ---------- F: coupon, spin wheel, scratch card the visitor can actually use ----------
  function rewards() {
    var timers = [], sel = 'coupon', pans = {}, svc = function () { return A.ti('svc1'); };
    var out = h('p', { class: 'rw-out', role: 'status', 'aria-live': 'polite' });

    // coupon
    var codeEl = h('code', { class: 'rw-code' }, '••••••••'), claim = h('button', { class: 'btn pri sm', type: 'button' }, t('cp.claim'));
    var cp = h('div', { class: 'rw-card rw-coupon' }, h('small', null, t('cp.title')), h('strong', null, t('cp.off', { n: D.pct })), h('span', { class: 'rw-valid' }, t('n3.rw.valid', { svc: svc() })), codeEl, claim);
    claim.addEventListener('click', function () { codeEl.textContent = D.code; claim.textContent = t('cp.claimed'); claim.disabled = true; out.textContent = t('n3.rw.optin'); });
    pans.coupon = cp;

    // spin wheel: six labelled segments, the pointer stops where the wheel does (the result is a sample, picked at random)
    var SEG = 6, R = 92, ws = '', COL = ['#A77B3D', '#F3E3C0', '#C9A15C', '#FFFFFF', '#A77B3D', '#F3E3C0'], INK = ['#fff', '#3a2a14', '#fff', '#3a2a14', '#fff', '#3a2a14'];
    for (var i = 0; i < SEG; i++) {
      var a0 = (i * 60 - 90) * Math.PI / 180, a1 = ((i + 1) * 60 - 90) * Math.PI / 180;
      ws += '<path d="M100 100L' + (100 + R * Math.cos(a0)).toFixed(2) + ' ' + (100 + R * Math.sin(a0)).toFixed(2) + 'A' + R + ' ' + R + ' 0 0 1 ' + (100 + R * Math.cos(a1)).toFixed(2) + ' ' + (100 + R * Math.sin(a1)).toFixed(2) + 'Z" fill="' + COL[i] + '" stroke="#392A21" stroke-width="1.2"/>' +
        '<g transform="rotate(' + (i * 60 + 30) + ' 100 100)"><text x="100" y="36" text-anchor="middle" font-size="10" font-weight="600" fill="' + INK[i] + '">' + t('n3.rw.w' + (i + 1)) + '</text></g>';
    }
    var wheel = A.svg('<svg viewBox="0 0 200 200" class="rw-wheel" aria-hidden="true"><g class="wg">' + ws + '</g><circle cx="100" cy="100" r="12" fill="#fff" stroke="#392A21" stroke-width="3"/></svg>');
    var wg = wheel.querySelector('.wg'), spinBtn = h('button', { class: 'btn pri sm', type: 'button' }, U.icon('redo'), t('n3.rw.spin')), rot = 0, spinning = false;
    spinBtn.addEventListener('click', function () {
      if (spinning) return; spinning = true; spinBtn.disabled = true; out.textContent = '';
      var pick = Math.floor(Math.random() * SEG); rot += 360 * 4 + (360 - (pick * 60 + 30)) - (rot % 360);
      wg.style.transition = A.reduced() ? 'none' : 'transform 3.2s cubic-bezier(.12,.7,.15,1)'; wg.style.transform = 'rotate(' + rot + 'deg)';
      timers.push(setTimeout(function () { spinning = false; spinBtn.disabled = false; spinBtn.lastChild.textContent = t('n3.rw.again'); out.textContent = t('n3.rw.won', { prize: t('n3.rw.w' + (pick + 1)) }); }, A.reduced() ? 0 : 3300));
    });
    pans.spin = h('div', { class: 'rw-card rw-spin' }, h('div', { class: 'rw-wheelbox' }, wheel, h('i', { class: 'rw-ptr', 'aria-hidden': 'true' })), spinBtn);

    // scratch card: canvas covering the prize; pointer scratch, or the Reveal button for keyboard and switch users
    var cv = h('canvas', { class: 'rw-cv', width: 300, height: 120, 'aria-hidden': 'true' }), ctx2 = cv.getContext('2d'), scratched = false, down = false;
    function cover() {
      ctx2.globalCompositeOperation = 'source-over'; var g = ctx2.createLinearGradient(0, 0, 300, 120); g.addColorStop(0, '#CDBFA6'); g.addColorStop(.5, '#EFE6D3'); g.addColorStop(1, '#BBAA8B');
      ctx2.fillStyle = g; ctx2.fillRect(0, 0, 300, 120); ctx2.fillStyle = '#5b4a3a'; ctx2.font = '600 14px sans-serif'; ctx2.textAlign = 'center'; ctx2.fillText(t('sc.hint'), 150, 66); scratched = false; cv.classList.remove('gone');
    }
    function done() { if (scratched) return; scratched = true; cv.classList.add('gone'); out.textContent = t('n3.rw.won', { prize: t('n3.rw.w3') }); }
    function dig(e) {
      if (!down || scratched) return; var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * 300 / r.width, y = (e.clientY - r.top) * 120 / r.height;
      ctx2.globalCompositeOperation = 'destination-out'; ctx2.beginPath(); ctx2.arc(x, y, 16, 0, 6.3); ctx2.fill();
      var d = ctx2.getImageData(0, 0, 300, 120).data, n = 0; for (var k = 3; k < d.length; k += 64) if (d[k] === 0) n++;
      if (n > (d.length / 64) * .4) done();
    }
    cv.addEventListener('pointerdown', function (e) { down = true; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); dig(e); });
    cv.addEventListener('pointermove', dig); cv.addEventListener('pointerup', function () { down = false; }); cv.addEventListener('pointercancel', function () { down = false; });
    var rev = h('button', { class: 'btn ghost sm', type: 'button', on: { click: done } }, t('n3.rw.reveal')), again = h('button', { class: 'btn ghost sm', type: 'button', on: { click: function () { cover(); out.textContent = ''; } } }, t('n3.rw.again'));
    pans.scratch = h('div', { class: 'rw-card rw-scratch' }, h('div', { class: 'rw-prize' }, h('b', null, t('n3.rw.w3')), h('small', null, t('n3.rw.valid', { svc: svc() })), cv), h('div', { class: 'rw-btns' }, rev, again));
    cover();

    var tabs = ['coupon', 'spin', 'scratch'].map(function (k) {
      return h('button', { class: 'tab', type: 'button', role: 'tab', 'aria-selected': k === sel, on: { click: function () { pick(k); } } }, t('rw.' + k));
    });
    function pick(k) { sel = k; out.textContent = ''; tabs.forEach(function (b, i) { b.setAttribute('aria-selected', ['coupon', 'spin', 'scratch'][i] === k); }); Object.keys(pans).forEach(function (x) { pans[x].hidden = x !== k; }); }
    pick('coupon');
    return { el: h('div', { class: 'rw-demo' }, U.demoTag(), h('div', { class: 'tabs', role: 'tablist' }, tabs), h('div', { class: 'rw-stage' }, pans.coupon, pans.spin, pans.scratch), out, h('p', { class: 'cap' }, t('n3.rw.note'))),
      destroy: function () { timers.forEach(clearTimeout); }, paint: function () {} };
  }

  // ---------- E: scan a (sample) QR, open the business profile ----------
  function profile() {
    var s = A.state, name = function () { return A.state.name || t('demo.yourShop'); };
    var scanBtn = h('button', { class: 'qp-scan', type: 'button', 'aria-label': t('n3.qr.scan') }, A.svg('<svg viewBox="0 0 7 7" fill="currentColor" aria-hidden="true">' + ['1110101', '1010010', '1110111', '0001010', '1011101', '0100110', '1101011'].map(function (r, j) { return r.split('').map(function (c, i) { return c === '1' ? '<rect x="' + i + '" y="' + j + '" width="1" height="1"/>' : ''; }).join(''); }).join('') + '</svg>'), h('i', { class: 'laser' }));
    var avatar = h('span', { class: 'qp-av' }), nameEl = h('b'), catEl = h('small');
    function link(icon, label) { return h('span', { class: 'qp-l', role: 'img', 'aria-label': label + ' · ' + t('n3.qr.sample') }, U.icon(icon), h('span', null, label)); }
    var prof = h('div', { class: 'qp-prof', hidden: true }, h('div', { class: 'qp-h' }, avatar, h('div', null, nameEl, catEl)),
      h('div', { class: 'qp-links' }, link('globe', t('n3.qr.ig')), link('globe', t('n3.qr.fb')), link('chat', t('n3.qr.wa')), link('pin', t('n3.qr.dir'))), h('small', { class: 'qp-n' }, t('n3.qr.sample')));
    var intro = h('div', { class: 'qp-intro' }, h('p', null, t('n3.qr.hint')), scanBtn);
    var phone = U.phone(h('div', { class: 'pg qp' }, intro, prof), 'sm');
    function paint() { avatar.textContent = (name().trim()[0] || 'A').toUpperCase(); nameEl.textContent = name(); catEl.textContent = A.vars().industry; }
    scanBtn.addEventListener('click', function () { scanBtn.classList.add('on'); later(function () { intro.hidden = true; prof.hidden = false; prof.classList.add('in'); }, 700); });
    paint();
    return { el: h('div', { class: 'qp-demo' }, h('div', { class: 'qp-phone' }, phone), h('p', { class: 'cap' }, t('n3.qr.note'))), paint: paint, destroy: function () {} };
  }

  // ---------- C: Meta Ads, simulated ad to enquiry ----------
  function ads() {
    var step = 0, log = h('div', { class: 'ad-log', 'aria-live': 'polite' }), timers = [];
    var ad = h('div', { class: 'ad-card' }, h('div', { class: 'ad-top' }, h('span', { class: 'qp-av' }), h('div', null, h('b'), h('small', null, t('n3.ad.sponsored')))), h('div', { class: 'ad-img' }), h('p', { class: 'ad-tx' }), h('button', { class: 'btn pri sm', type: 'button' }, U.icon('chat'), t('n3.ad.cta')));
    var chips = h('div', { class: 'ad-aud' }, h('span', null, t('n3.ad.a1')), h('span', null, t('n3.ad.a2', { industry: A.vars().industry })), h('span', null, t('n3.ad.a3')));
    function paint() {
      var nm = A.state.name || t('demo.yourShop'); ad.querySelector('b').textContent = nm; ad.querySelector('.qp-av').textContent = (nm.trim()[0] || 'A').toUpperCase();
      ad.querySelector('.ad-tx').textContent = A.ti('tag'); var u = A.assets.storefront(A.state.cat || 'other').url; ad.querySelector('.ad-img').style.backgroundImage = 'url(' + u + ')';
    }
    ad.querySelector('button').addEventListener('click', function () {
      if (step) return; step = 1; log.replaceChildren(U.bubble(t('n3.ad.chat', { svc: A.ti('svc1') }), 'out'));
      var ty = U.typing(); log.appendChild(ty);
      timers.push(later(function () { ty.replaceWith(U.bubble(t('n3.ad.reply'), 'in')); log.appendChild(h('div', { class: 'ad-lead' }, U.icon('check'), h('span', null, t('n3.ad.lead')))); }, 1000));
    });
    paint();
    return { el: h('div', { class: 'ad-demo' }, U.demoTag(), h('div', { class: 'ad-row' }, ad, h('div', { class: 'ad-side' }, h('small', null, t('n3.ad.audience')), chips, log)), h('p', { class: 'cap' }, t('n3.ad.sim'))), paint: paint, destroy: function () { timers.forEach(clearTimeout); } };
  }

  // ---------- C: Meta verification assistance (a process, never a promise) ----------
  function verify() {
    var cur = 1, desc = h('p', { class: 'vf-d', 'aria-live': 'polite' });
    var btns = [1, 2, 3].map(function (i) { return h('button', { class: 'vf-s', type: 'button', 'aria-pressed': i === 1, on: { click: function () { go(i); } } }, h('i', null, String(i)), h('span', null, t('n3.vf.s' + i))); });
    function go(i) { cur = i; btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k + 1 === i); }); desc.textContent = t('n3.vf.d' + i); }
    go(1);
    return { el: h('div', { class: 'vf-demo' }, h('div', { class: 'vf-steps', role: 'group', 'aria-label': t('n3.vf.t') }, btns), desc, h('p', { class: 'note warn' }, t('n3.vf.note'))), paint: function () {}, destroy: function () {} };
  }

  A.demos.rewards = rewards; A.demos.profile = profile; A.demos.ads = ads; A.demos.verify = verify;
})();
