// Slide 1: one continuous, scroll-scrubbed photographic film.
// Six supplied photoreal keyframes (img/film) are held in one sticky stage. Scroll position drives a damped "camera"
// (pan + zoom) across each frame and dissolves between them. Every word, price, reward interface, QR and WhatsApp
// message is live HTML/SVG laid over the photo in the photo's own coordinate space, so it moves with the camera.
// Scoped to this slide: nothing here runs once the visitor leaves it. Native scrolling is kept (no scroll hijacking),
// so touch, keyboard, scrollbar and assistive tech all keep working.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, D = A.config.demo;
  var DIR = 'img/film/', IW = 1672, IH = 941, RATIO = IW / IH;

  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function ease(u) { return u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }
  function easeOut(u) { return 1 - Math.pow(1 - u, 3); }
  function smooth(u) { return u * u * (3 - 2 * u); }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rich(s) { return esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>'); }
  function html(s) { var d = document.createElement('div'); d.innerHTML = s.trim(); return d.firstChild; }

  // ---- storyboard: when each frame is on screen, and the camera path over it ----
  // in: dissolve-in window. vis: first and last progress at which the frame is drawn. cam: [from, to] as [centre x, centre y, zoom] in photo coordinates.
  // L = landscape screens, P = portrait (a tall crop of a wide photo, so the camera pans between the people instead of showing them all).
  var SC = [
    { f: '01-customer-enters', in: [0, 0], vis: [0, .18], rep: 0, L: [[.46, .52, 1], [.82, .55, 1.34]], P: [[.30, .50, 1.04], [.80, .50, 1.2]] },
    { f: '02-customer-pays', in: [.13, .18], vis: [.13, .33], ce: .245, L: [[.50, .50, 1.04], [.70, .60, 1.5]], P: [[.40, .50, 1.1], [.72, .62, 1.35]] },
    { f: '03-qr-scan', in: [.29, .33], vis: [.29, .47], ce: .405, L: [[.50, .50, 1], [.595, .57, 2.7]], P: [[.30, .50, 1.04], [.595, .57, 2.6]] },
    { f: '04-reward-phone', in: [.42, .47], vis: [.42, .72], L: [[.52, .50, 1.08], [.52, .50, 1]], P: [[.52, .50, 1], [.52, .50, 1]] },
    { f: '05-customer-offer', in: [.68, .72], vis: [.68, .89], ce: .79, L: [[.42, .50, 1], [.68, .46, 2.4]], P: [[.30, .50, 1.05], [.68, .46, 2.3]] },
    { f: '06-customer-returns', in: [.85, .89], vis: [.85, 1], ce: .96, L: [[.78, .52, 1.6], [.50, .50, 1]], P: [[.86, .50, 1.25], [.60, .50, 1]], pw: 2.2 }
  ];
  // Phone screens in photo coordinates (from asset-manifest.json). Scene 4 is a straight-on rectangle, scene 5 an angled quad.
  var SCREEN4 = { x: .414, y: .064, w: .21, h: .802 };
  var QUAD5 = [[.65, .293], [.731, .3], [.715, .636], [.628, .623]];
  var DW4 = 350, DH4 = 755, DW5 = 300, DH5 = 640, DWS = 180, DHS = 300;
  var QUADS = [[.6908, .6074], [.7673, .6106], [.7488, .8527], [.6673, .8351]]; // the blank tent card in frame 2
  // the hand in frame 5 passes in front of the screen: that part of the photo is drawn again over the phone UI
  var HAND5 = 'polygon(72.05% 45.8%, 76% 45.8%, 76% 70%, 66.5% 70%, 68.17% 64.5%)';

  // ---- projective transform: maps a DW x DH rectangle onto a four-corner quad (CSS matrix3d) ----
  function quadMatrix(w, hh, q) {
    var src = [[0, 0], [w, 0], [w, hh], [0, hh]], m = [], i, r, c, k;
    for (i = 0; i < 4; i++) {
      var x = src[i][0], y = src[i][1], X = q[i][0], Y = q[i][1];
      m.push([x, y, 1, 0, 0, 0, -x * X, -y * X, X]); m.push([0, 0, 0, x, y, 1, -x * Y, -y * Y, Y]);
    }
    for (c = 0; c < 8; c++) {
      var piv = c; for (r = c + 1; r < 8; r++) if (Math.abs(m[r][c]) > Math.abs(m[piv][c])) piv = r;
      var tmp = m[c]; m[c] = m[piv]; m[piv] = tmp;
      for (r = 0; r < 8; r++) if (r !== c) { var f = m[r][c] / m[c][c]; for (k = c; k < 9; k++) m[r][k] -= f * m[c][k]; }
    }
    var v = m.map(function (row, j) { return row[8] / row[j]; });
    return 'matrix3d(' + [v[0], v[3], 0, v[6], v[1], v[4], 0, v[7], 0, 0, 1, 0, v[2], v[5], 0, 1].join(',') + ')';
  }

  // decorative QR-like pattern for the standee: a stand-in, not a scannable code
  function qrSvg() {
    var n = 21, s = 7, seed = 7, o = '';
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    function finder(x, y) { return '<rect x="' + x + '" y="' + y + '" width="7" height="7" fill="#2B2119"/><rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="5" height="5" fill="#fff"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3" fill="#2B2119"/>'; }
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      if ((x < s + 1 && y < s + 1) || (x > n - s - 2 && y < s + 1) || (x < s + 1 && y > n - s - 2)) continue;
      if (rnd() > .52) o += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="#2B2119"/>';
    }
    return '<svg viewBox="0 0 21 21" aria-hidden="true" shape-rendering="crispEdges"><rect width="21" height="21" fill="#fff"/>' + o + finder(0, 0) + finder(14, 0) + finder(0, 14) + '</svg>';
  }

  function lowPower() {
    var c = navigator.connection || {};
    return !!(c.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || /[?&]film=still\b/.test(location.search));
  }

  A.film = function (root, opts) {
    opts = opts || {};
    var still = A.reduced() || lowPower(), alive = true, shop = t('demo.cafe'), mark = A.assets.mark;
    var film = h('div', { class: 'film' + (still ? ' still' : ''), tabindex: '0', role: 'region', 'aria-label': t('film.aria') });
    var track = h('div', { class: 'track' }), stage = h('div', { class: 'stage' });
    track.appendChild(stage); film.appendChild(track);

    // ---------- scene 1 overlay: the one hook, in three beats ----------
    var hook = h('h2', { class: 'hook' },
      h('span', { class: 'beat b1' }, t('film.h1')),
      h('span', { class: 'beat b2' }, t('film.h2')),
      h('span', { class: 'beat b3' }));
    hook.lastChild.innerHTML = rich(t('film.h3'));

    // ---------- scene 2: sample bill + the AIQR standee printed on the blank tent card ----------
    var bill = html('<div class="bill2" style="left:80%;top:70%;width:16.5%"><div class="b2in"><b>' + esc(t('film.sample')) + '</b>' +
      '<p><span>' + esc(t('film.item')) + '</span><span>₹' + D.bill + '</span></p><p class="tot"><span>' + esc(t('film.total')) + '</span><span>₹' + D.bill + '</span></p></div></div>');
    var standee = html('<div class="std" style="width:' + DWS + 'px;height:' + DHS + 'px"><img alt="" src="' + mark + '" width="56" height="56">' + qrSvg() + '</div>');

    // ---------- scene 3: scanning ----------
    var vf = html('<div class="vf" style="left:55.5%;top:49%;width:7.3%;height:14.6%"><i></i><i></i><i></i><i></i><span class="beam"></span></div>');
    var qf = html('<div class="qf" style="left:70.2%;top:54.6%;width:7.4%;height:12.6%"><i></i><i></i><i></i><i></i></div>');
    var ping = html('<div class="ping" style="left:55.5%;top:49%;width:7.3%;height:14.6%"></div>');

    // ---------- scene 4: the customer's reward screen, built live ----------
    var SEG = 6, R = 92, ws = '', i, COLORS = ['#A77B3D', '#F3E3C0', '#C9A15C', '#FFFFFF', '#A77B3D', '#F3E3C0'], INK = ['#fff', '#3a2a14', '#fff', '#3a2a14', '#fff', '#3a2a14'];
    for (i = 0; i < SEG; i++) {
      var a0 = (i * 60 - 90) * Math.PI / 180, a1 = ((i + 1) * 60 - 90) * Math.PI / 180;
      ws += '<path d="M100 100L' + (100 + R * Math.cos(a0)).toFixed(2) + ' ' + (100 + R * Math.sin(a0)).toFixed(2) + 'A' + R + ' ' + R + ' 0 0 1 ' + (100 + R * Math.cos(a1)).toFixed(2) + ' ' + (100 + R * Math.sin(a1)).toFixed(2) + 'Z" fill="' + COLORS[i] + '" stroke="#392A21" stroke-width="1.2"/>';
      ws += '<g transform="rotate(' + (i * 60 + 30) + ' 100 100)"><text x="100" y="34" text-anchor="middle" font-size="10" font-weight="600" fill="' + INK[i] + '">' + esc(t('wh.' + (i + 1))) + '</text></g>';
    }
    var strokes = 'M26 22H274M274 22V44H26M26 44V66H274M274 66V88H26M26 88V110H274', prizeTxt = t('wh.3');
    var phone4 = html('<div class="rwp" style="left:' + SCREEN4.x * 100 + '%;top:' + SCREEN4.y * 100 + '%;width:' + DW4 + 'px;height:' + DH4 + 'px"><div class="scr">' +
      '<div class="rh"><img alt="" src="' + mark + '" width="30" height="30"><div><b>' + esc(shop) + '</b><small>AIQR</small></div></div>' +
      '<div class="tabs" role="tablist"><button type="button" role="tab" data-t="0">' + esc(t('rw.coupon')) + '</button><button type="button" role="tab" data-t="1">' + esc(t('rw.spin')) + '</button><button type="button" role="tab" data-t="2">' + esc(t('rw.scratch')) + '</button></div>' +
      '<div class="pans">' +
      '<div class="pan p0"><div class="cpn"><small>' + esc(t('cp.title')) + '</small><strong>' + esc(t('cp.off', { n: D.pct })) + '</strong><code><span class="typed"></span><u></u></code><div class="claim">' + esc(t('cp.claim')) + '</div></div></div>' +
      '<div class="pan p1"><div class="wheel"><svg viewBox="0 0 200 200" aria-hidden="true"><g class="wg">' + ws + '</g><circle cx="100" cy="100" r="12" fill="#fff" stroke="#392A21" stroke-width="3"/></svg><i class="ptr"></i></div><p class="res">' + esc(prizeTxt) + '</p></div>' +
      '<div class="pan p2"><svg class="scratch" viewBox="0 0 300 132" aria-hidden="true"><defs><mask id="flm-m"><rect width="300" height="132" fill="#fff"/><path class="sp" d="' + strokes + '" fill="none" stroke="#000" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></mask>' +
      '<linearGradient id="flm-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#CDBFA6"/><stop offset=".5" stop-color="#EFE6D3"/><stop offset="1" stop-color="#BBAA8B"/></linearGradient></defs>' +
      '<rect width="300" height="132" rx="14" fill="#FFF8E7" stroke="#E1CFA8"/><text x="150" y="58" text-anchor="middle" font-size="12" fill="#6B5F55">' + esc(t('rw.scratch')) + '</text><text x="150" y="90" text-anchor="middle" font-size="26" font-weight="700" fill="#6F4B1F">' + esc(prizeTxt) + '</text>' +
      '<g mask="url(#flm-m)"><rect width="300" height="132" rx="14" fill="url(#flm-g)"/><text x="150" y="72" text-anchor="middle" font-size="13" font-weight="600" fill="#5b4a3a">' + esc(t('sc.hint')) + '</text></g><circle class="coin" r="11" cx="26" cy="22" fill="#fff" fill-opacity=".85" stroke="#A77B3D" stroke-width="2"/></svg></div>' +
      '</div>' +
      '<div class="bar"><span class="bl">' + esc(t('film.yourbill')) + '</span><span class="amt"><s>₹' + D.bill + '</s><b>₹' + D.bill + '</b></span><span class="chip">' + esc(t('film.saved', { n: D.bill * D.pct / 100 })) + '</span></div>' +
      '<small class="ill">' + esc(t('film.ill')) + '</small></div></div>');

    // ---------- scene 5: opted-in offer on WhatsApp, mapped onto the angled phone ----------
    var phone5 = html('<div class="wap" style="width:' + DW5 + 'px;height:' + DH5 + 'px"><div class="scr">' +
      '<div class="w-opt"><img alt="" src="' + mark + '" width="44" height="44"><b>' + esc(shop) + '</b><div class="w-h">' + esc(t('film.stay')) + '</div>' +
      '<label class="ck"><i class="box"></i><span>' + esc(t('film.optin', { shop: shop })) + '</span></label><small>' + esc(t('film.optnote')) + '</small>' +
      '<div class="cbtn"><span class="c1">' + esc(t('film.connect')) + '</span><span class="c2">' + esc(t('film.connected')) + '</span></div></div>' +
      '<div class="w-chat"><div class="wh"><img alt="" src="' + mark + '" width="30" height="30"><div><b>' + esc(shop) + '</b><small>WhatsApp</small></div></div>' +
      '<div class="wb"><div class="bub"><p>' + esc(t('film.offer')) + '</p><span>10:24</span></div><small class="ill">' + esc(t('film.ill')) + '</small></div></div></div></div>');

    var occ = h('img', { class: 'occ', alt: '', src: DIR + SC[4].f + '.webp', 'aria-hidden': 'true', loading: 'lazy', decoding: 'async', style: { 'clip-path': HAND5 } });

    // ---------- scene 6: welcome back + CTA ----------
    var welcome = html('<div class="wel" style="left:71%;top:19%"><span>' + esc(t('film.welcome')) + '</span></div>');
    var nextday = html('<div class="nd"><span>' + esc(t('film.next')) + '</span></div>');
    var cta = h('button', { class: 'btn pri film-cta', type: 'button', on: { click: function () { A.go(2); } } }, t('film.cta'), U.icon('fwd'));

    // ---------- assemble scenes ----------
    var overlays = [[], [standee, bill], [qf, vf, ping], [phone4], [phone5, occ], [welcome]], scenes = [], idx;
    SC.forEach(function (sc, n) {
      var img = h('img', { alt: '', src: DIR + sc.f + '.webp', decoding: 'async', draggable: 'false', width: IW, height: IH, fetchpriority: n === 0 ? 'high' : 'low' });
      if (n > 0 && still) img.setAttribute('loading', 'lazy');
      var box = h('div', { class: 'box' }, img, h('div', { class: 'dim' }));
      overlays[n].forEach(function (o) { box.appendChild(o); });
      var el = h('div', { class: 'sc s' + (n + 1) }, box);
      if (n === 0) el.appendChild(h('div', { class: 'scrim' })), el.appendChild(hook);
      if (n === 5) { el.appendChild(h('div', { class: 'scrim end' })); el.appendChild(h('div', { class: 'ctawrap' }, cta)); }
      stage.appendChild(el); scenes.push({ d: sc, el: el, box: box, img: img });
    });
    var dip = h('div', { class: 'dip', 'aria-hidden': 'true' }); stage.appendChild(dip); stage.appendChild(nextday);
    var skip = h('button', { class: 'skip-intro', type: 'button', on: { click: function () { A.go(2); } } }, t('film.skip'), U.icon('fwd'));
    var cue = h('div', { class: 'cue', 'aria-hidden': 'true' }, h('i'), h('i'));
    var line = h('div', { class: 'pline', 'aria-hidden': 'true' }, h('i'));
    stage.appendChild(skip); stage.appendChild(cue); stage.appendChild(line);
    var h1 = h('h1', { class: 'sr' }, t('s.1'));
    root.replaceChildren(h1, film);

    // ---------- layout: one cover size for every frame; per-frame overlays are scaled to the photo ----------
    var vw = 1, vh = 1, W0 = 1, H0 = 1, portrait = false;
    var tabs = phone4.querySelectorAll('.tabs button'), pans = phone4.querySelectorAll('.pan'), wg = phone4.querySelector('.wg'), typed = phone4.querySelector('.typed'), claim = phone4.querySelector('.claim'), res = phone4.querySelector('.res');
    var sp = phone4.querySelector('.sp'), coin = phone4.querySelector('.coin'), amtOld = phone4.querySelector('.amt s'), amtNew = phone4.querySelector('.amt b'), chip = phone4.querySelector('.chip'), tabsBox = phone4.querySelector('.tabs'), spLen = 0;
    var beam = vf.querySelector('.beam'), wOpt = phone5.querySelector('.w-opt'), wChat = phone5.querySelector('.w-chat'), ckBox = phone5.querySelector('.box'), cbtn = phone5.querySelector('.cbtn'), bub = phone5.querySelector('.bub');

    function measure() {
      vw = stage.clientWidth || film.clientWidth || 1; vh = (still ? film.clientHeight : stage.clientHeight) || film.clientHeight || 1; portrait = vh > vw * 1.05;
      W0 = Math.max(vw, vh * RATIO); H0 = W0 / RATIO;
      scenes.forEach(function (s) {
        s.box.style.width = W0 + 'px'; s.box.style.height = H0 + 'px';
      });
      phone4.style.transform = 'scale(' + (W0 * SCREEN4.w / DW4) + ')'; phone4.style.transformOrigin = '0 0';
      phone4.style.top = (SCREEN4.y * H0) + 'px'; phone4.style.left = (SCREEN4.x * W0) + 'px';
      var q = QUAD5.map(function (c) { return [c[0] * W0, c[1] * H0]; });
      phone5.style.transform = quadMatrix(DW5, DH5, q); phone5.style.transformOrigin = '0 0';
      standee.style.transform = quadMatrix(DWS, DHS, QUADS.map(function (c) { return [c[0] * W0, c[1] * H0]; }));
      try { spLen = sp.getTotalLength(); } catch (e) { spLen = 0; }
      stage.style.setProperty('--vh', vh + 'px');
    }
    function place(s, cx, cy, z) {
      var W = W0 * z, H = H0 * z, left = clamp(vw / 2 - cx * W, vw - W, 0), top = clamp(vh / 2 - cy * H, vh - H, 0);
      s.box.style.transform = 'translate3d(' + left.toFixed(1) + 'px,' + top.toFixed(1) + 'px,0) scale(' + z.toFixed(4) + ')';
    }

    // ---------- per-frame state ----------
    function setPan(n, on) { pans[n].style.opacity = on.toFixed(3); }
    function updPhone4(p) {
      var tabNow = p < .54 ? 0 : p < .60 ? 1 : 2, c = seg(p, .485, .505);
      // coupon: card settles, the code types itself, the claim button presses
      pans[0].firstChild.style.transform = 'scale(' + lerp(.94, 1, smooth(c)).toFixed(3) + ')';
      var code = D.code, n = Math.round(code.length * seg(p, .50, .526)); typed.textContent = code.slice(0, n);
      claim.classList.toggle('press', p > .532 && p < .545);
      // pan cross-fades
      var a0 = 1 - seg(p, .538, .55), a1 = seg(p, .538, .55) * (1 - seg(p, .595, .607)), a2 = seg(p, .595, .607);
      setPan(0, a0); setPan(1, a1); setPan(2, a2);
      // wheel: rotation follows the scroll and lands on the 10% segment (centre at 150 degrees, so 210 brings it to the pointer)
      var e = easeOut(seg(p, .552, .594)); wg.style.transform = 'rotate(' + (e * (360 * 4 + 210)).toFixed(1) + 'deg)';
      res.style.opacity = seg(p, .59, .598);
      // scratch: strokes draw in along the zig-zag; a coin follows the head
      var sg = seg(p, .612, .652); sp.setAttribute('stroke-dashoffset', (1 - sg).toFixed(4));
      if (spLen) { var pt = sp.getPointAtLength(sg * spLen); coin.setAttribute('cx', pt.x.toFixed(1)); coin.setAttribute('cy', pt.y.toFixed(1)); }
      coin.style.opacity = sg > 0 && sg < .985 ? 1 : 0;
      for (var q = 0; q < 3; q++) { tabs[q].setAttribute('aria-selected', q === tabNow ? 'true' : 'false'); }
      tabsBox.style.setProperty('--on', tabNow);
      // bill: 150 becomes 135, with the saving shown
      var b = ease(seg(p, .658, .688)); amtNew.textContent = '₹' + Math.round(D.bill - D.bill * D.pct / 100 * b);
      amtOld.style.opacity = seg(p, .658, .668); chip.style.opacity = seg(p, .672, .69); chip.style.transform = 'translateY(' + lerp(6, 0, seg(p, .672, .69)).toFixed(1) + 'px)';
      phone4.classList.toggle('won', b > .98);
    }
    function updPhone5(p) {
      var opt = 1 - smooth(seg(p, .792, .812)), chat = smooth(seg(p, .792, .812));
      wOpt.style.opacity = opt.toFixed(3); wChat.style.opacity = chat.toFixed(3);
      ckBox.classList.toggle('on', p > .748); cbtn.classList.toggle('press', p > .768 && p < .779); cbtn.classList.toggle('done', p >= .779);
      var bb = easeOut(seg(p, .815, .845)); bub.style.opacity = bb; bub.style.transform = 'translateY(' + lerp(18, 0, bb).toFixed(1) + 'px) scale(' + lerp(.94, 1, bb).toFixed(3) + ')';
    }
    function updOverlays(p, rep) {
      // scene 1: hook leaves as the visitor scrolls; it returns when they come back to the top
      var o = rep ? 0 : seg(p, .018, .105); hook.style.opacity = (1 - o).toFixed(3); hook.style.transform = 'translate3d(0,' + (-o * 28).toFixed(1) + 'px,0)';
      // scene 2: bill slides in, standee art is printed from the start
      var bl = easeOut(seg(p, .205, .235)); bill.style.opacity = bl; bill.style.transform = 'translateY(' + lerp(14, 0, bl).toFixed(1) + 'px)';
      // scene 3: viewfinder locks on, beam sweeps, a confirmation ring follows
      var lk = seg(p, .325, .352), sw = seg(p, .352, .392);
      var lv = lk * (1 - seg(p, .43, .45)); vf.style.opacity = lv; qf.style.opacity = lv; vf.style.transform = 'scale(' + lerp(1.22, 1, smooth(lk)).toFixed(3) + ')'; qf.style.transform = 'scale(' + lerp(1.3, 1, smooth(lk)).toFixed(3) + ')';
      beam.style.top = (sw * 100).toFixed(1) + '%'; beam.style.opacity = sw > 0 && sw < 1 ? Math.sin(sw * Math.PI).toFixed(3) : 0;
      var pg = seg(p, .392, .43); ping.style.opacity = pg > 0 && pg < 1 ? (1 - pg).toFixed(3) : 0; ping.style.transform = 'scale(' + lerp(1, 1.9, easeOut(pg)).toFixed(3) + ')';
      updPhone4(p); updPhone5(p);
      // scene 6
      var wl = easeOut(seg(p, .905, .93)); welcome.style.opacity = wl; welcome.style.transform = 'translateY(' + lerp(10, 0, wl).toFixed(1) + 'px)';
      var nd = Math.sin(seg(p, .845, .895) * Math.PI); nextday.style.opacity = Math.min(1, nd * 1.6).toFixed(3);
      var cw = easeOut(seg(p, .955, .985)); cta.parentNode.style.opacity = cw; cta.parentNode.style.transform = 'translateY(' + lerp(16, 0, cw).toFixed(1) + 'px)'; cta.parentNode.style.pointerEvents = cw > .6 ? 'auto' : 'none'; cta.tabIndex = cw > .6 ? 0 : -1;
      cue.style.opacity = 1 - seg(p, .012, .04); line.firstChild.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      var sk = 1 - seg(p, .93, .95); skip.style.opacity = sk.toFixed(3); skip.style.pointerEvents = sk > .5 ? 'auto' : 'none'; skip.tabIndex = sk > .5 ? 0 : -1;
    }

    var cur = 0;
    function render(p) {
      cur = p; var dp = 0;
      scenes.forEach(function (s, n) {
        var d = s.d, on = p >= d.vis[0] - .001 && p <= d.vis[1] + .001;
        if (!on) { if (s.on) { s.on = false; s.el.classList.remove('on'); } return; }
        if (!s.on) { s.on = true; s.el.classList.add('on'); }
        // a dissolve is a short dip through a warm wash (honey by day, mocha at night): the two shots never sit half-visible on top of each other
        var w = n === 0 ? 1 : seg(p, d.in[0], d.in[1]), o = n === 0 ? 1 : smooth(seg(w, .3, .9)); s.el.style.opacity = o.toFixed(3);
        if (n > 0 && w > 0 && w < 1) dp = Math.max(dp, Math.sin(w * Math.PI) * .66);
        var k = portrait ? d.P : d.L, u = ease(Math.pow(seg(p, d.vis[0], d.ce || d.vis[1]), portrait && d.pw || 1));
        place(s, lerp(k[0][0], k[1][0], u), lerp(k[0][1], k[1][1], u), lerp(k[0][2], k[1][2], u));
      });
      dip.style.opacity = dp.toFixed(3); updOverlays(p, false);
    }
    // still mode (reduced motion, low power): every frame is its own screen, fixed at its most informative moment; no scroll scrubbing
    function renderStill() {
      scenes.forEach(function (s, n) {
        var d = s.d, k = portrait ? d.P : d.L, u = n === 0 ? 0 : n === 3 ? 1 : .6; s.el.classList.add('on'); s.el.style.opacity = 1;
        place(s, lerp(k[0][0], k[1][0], u), lerp(k[0][1], k[1][1], u), lerp(k[0][2], k[1][2], u));
      });
      updOverlays(.67, false);
      updPhone5(.84); updPhone4(.67);
      var bl = bill; bl.style.opacity = 1; bl.style.transform = 'none'; vf.style.opacity = 1; qf.style.opacity = 1; beam.style.opacity = 0; ping.style.opacity = 0;
      welcome.style.opacity = 1; welcome.style.transform = 'none'; nextday.style.opacity = 0; hook.style.opacity = 1; hook.style.transform = 'none';
      cta.parentNode.style.opacity = 1; cta.parentNode.style.transform = 'none'; cta.parentNode.style.pointerEvents = 'auto'; cta.tabIndex = 0;
      cue.style.opacity = 0; skip.style.opacity = 1; line.style.display = 'none';
    }

    // ---------- scroll -> damped progress -> render, in one loop that sleeps when nothing moves ----------
    var tgt = 0, raf = 0, last = 0;
    function progress() { var m = film.scrollHeight - film.clientHeight; return m > 0 ? clamp(film.scrollTop / m, 0, 1) : 0; }
    function tick(ts) {
      raf = 0; if (!alive) return;
      var dt = last ? Math.min(.05, (ts - last) / 1000) : .016; last = ts;
      var k = 1 - Math.exp(-dt * 9); cur += (tgt - cur) * k;
      if (Math.abs(tgt - cur) < .00012) cur = tgt;
      render(cur);
      if (cur !== tgt) raf = requestAnimationFrame(tick); else last = 0;
    }
    function kick() { tgt = progress(); if (!raf) raf = requestAnimationFrame(tick); }
    function onResize() { measure(); if (still) renderStill(); else { render(cur); } }
    function seek(p, smoothly) { var m = film.scrollHeight - film.clientHeight; film.scrollTo({ top: p * m, behavior: smoothly && !A.reduced() ? 'smooth' : 'auto' }); }

    // tapping a reward tab scrolls the film to that reward
    tabs.forEach(function (b) { b.addEventListener('click', function () { seek([.515, .572, .632][+b.dataset.t], true); }); });

    var ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(function () { if (alive) onResize(); }) : null;
    if (ro) ro.observe(stage); window.addEventListener('resize', onResize);
    if (!still) film.addEventListener('scroll', kick, { passive: true });
    film.addEventListener('keydown', function (e) { if (e.key === 'Escape') A.go(2); }); // never trapped: Escape also leaves the intro

    // ---------- preload: first frame now, the rest one by one when the browser is idle ----------
    var first = scenes[0].img, go = function () { film.classList.add('go'); };
    if (opts.noIntro || still) film.classList.add('go', 'noanim'); else if (first.complete) requestAnimationFrame(go); else { first.addEventListener('load', go, { once: true }); first.addEventListener('error', go, { once: true }); setTimeout(go, 2500); }
    var q = 1, ric = window.requestIdleCallback || function (f) { return setTimeout(f, 200); };
    (function warm() { if (!alive || q >= scenes.length || still) return; var im = new Image(); im.decoding = 'async'; im.onload = im.onerror = function () { ric(warm); }; im.src = scenes[q++].img.src; })();

    measure(); if (still) renderStill(); else { render(0); }
    if (opts.scroll) { film.scrollTop = opts.scroll; tgt = cur = progress(); render(cur); }
    try { film.focus({ preventScroll: true }); } catch (e) {}

    return {
      destroy: function () { alive = false; if (raf) cancelAnimationFrame(raf); if (ro) ro.disconnect(); window.removeEventListener('resize', onResize); },
      scrollTop: function () { return film.scrollTop; },
      progress: function () { return cur; }, still: still, seek: seek, el: film
    };
  };
})();
