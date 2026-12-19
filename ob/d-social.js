// Demo C (digital marketing and WhatsApp): Instagram / Facebook profile simulation and the opted-in WhatsApp conversation.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, R = A.rules;

  function handle() {
    var s = A.state, v = (s.ig || '').trim();
    if (v && !s.noIg) { var m = v.replace(/\/+$/, '').split('/').pop().replace(/^@/, '').split('?')[0]; if (m) return '@' + m; }
    return '@' + U.slug(s.name);
  }
  var QR = ['1110101', '1010010', '1110111', '0001010', '1011101', '0100110', '1101011'];
  function qrSvg() { return A.svg('<svg viewBox="0 0 7 7" fill="currentColor" aria-hidden="true">' + QR.map(function (r, j) { return r.split('').map(function (c, i) { return c === '1' ? '<rect x="' + i + '" y="' + j + '" width="1" height="1"/>' : ''; }).join(''); }).join('') + '</svg>'); }
  function initial() { return ((A.state.name || '').trim()[0] || 'A').toUpperCase(); }

  // Instagram + Facebook profile simulations: original layouts, category photos from the registry, labelled as demo data.
  function ic(d, cls) { return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', class: cls }, h('path', { d: d, ns: 1 })); }
  var D = { grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', reel: 'M4 5h16v14H4zM10 9l5 3-5 3z', tag: 'M4 4h16v16H4zM8 18a4 4 0 0 1 8 0M12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
    plus: 'M4 4h16v16H4zM12 8v8M8 12h8', menu: 'M4 7h16M4 12h16M4 17h16', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
    ig: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17.500 6.500h.01' };
  function fbLogo() { return A.svg('<svg viewBox="0 0 24 24" class="fbl" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1877F2"/><path fill="#fff" d="M13.200 20v-6.600h2.200l.4-2.600h-2.600V9.200c0-.8.3-1.300 1.400-1.300h1.300V5.600c-.3 0-1-.1-1.900-.1-2 0-3.300 1.200-3.300 3.400v1.900H8.500v2.600h2.200V20z"/></svg>'); }
  function ph(entry, alt) { return h('span', { class: 'ph' }, A.photos.img(entry, alt || '')); }
  function num(n) { return n.toLocaleString('en-IN'); }
  var IG0 = 1248, FB0 = 2431;

  // narrow screens: the photograph is a small banner, so only its on-screen profile is replaced by a plain personalised one (name, follow, sample photos)

  function socialDemo(host) {
    var S = {}; // per-phone live nodes, rebuilt by paint() so the category photos and business name stay current
    var igRoot = h('div', { class: 'pg c4p ig', 'data-step': 1 }), fbRoot = h('div', { class: 'pg c4p fb', 'data-step': 1 });
    var igPhone = U.phone(igRoot, host ? 'bare' : ''), fbPhone = U.phone(fbRoot, host ? 'bare' : '');
    if (host) { host.dataset.view = 'ig'; host.append(igPhone, fbPhone); }
    function scan() { return h('div', { class: 'scan' }, h('div', { class: 'qrf' }, qrSvg()), h('i', { class: 'laser' })); }
    function tap() { return h('i', { class: 'tap', 'aria-hidden': 'true' }); }
    function btns(key) {
      var f = h('button', { class: 'fbtn', type: 'button', tabindex: -1 }, t(key + '.follow'));
      return { f: f, row: h('div', { class: 'acts' }, f, h('span', { class: 'fbtn ghost' }, t('v2.c4.message')), tap()) };
    }
    function build() {
      var set = A.photos.set(A.state.cat), it = set.items, name = A.state.name || t('demo.yourShop'), v = A.vars(), store = A.assets.storefront(A.state.cat || 'other').url;
      function avatar() { return h('span', { class: 'c4av', style: { 'background-image': 'url(' + store + ')' } }); }
      // ---- Instagram ----
      var ib = btns('ig'); S.igFollowers = h('b', null, num(IG0)); S.igBtn = ib.f;
      var hl = [[it[0], A.ti('svc1')], [it[1], A.ti('svc2')], [it[2], A.ti('svc3')], [it[3], t('v2.c4.new')]];
      igRoot.replaceChildren(scan(),
        h('div', { class: 'ig-top' }, ic(D.ig, 'glyph'), h('b', null, handle()), ic(D.plus), ic(D.menu)),
        h('div', { class: 'ig-head' }, avatar(), h('div', { class: 'stats' }, h('span', null, h('b', null, '128'), t('ig.posts')), h('span', null, S.igFollowers, t('v2.c4.followers')), h('span', null, h('b', null, '312'), t('v2.c4.following')))),
        h('div', { class: 'ig-bio' }, h('b', null, name), h('small', null, v.industry), h('span', null, v.tag)),
        ib.row,
        h('div', { class: 'ig-hl' }, hl.map(function (x) { return h('span', null, ph(x[0]), h('small', null, x[1])); })),
        h('div', { class: 'ig-tabs' }, ic(D.grid, 'on'), ic(D.reel), ic(D.tag)),
        h('div', { class: 'ig-grid' }, it.map(function (e, i) { return ph(e, i < 3 ? A.ti('svc' + (i + 1)) : ''); })));
      // ---- Facebook ----
      var fb = btns('fb'); S.fbFollowers = h('b', null, num(FB0)); S.fbBtn = fb.f;
      fbRoot.replaceChildren(scan(),
        h('div', { class: 'fb-top' }, fbLogo(), h('span'), ic(D.search), ic(D.menu)),
        h('div', { class: 'fb-cover' }, ph(set.hero), avatar()),
        h('div', { class: 'fb-id' }, h('b', null, name), h('small', null, v.industry + ' · ' + v.city), h('small', null, S.fbFollowers, ' ' + t('v2.c4.followers'))),
        fb.row,
        h('div', { class: 'fb-tabs' }, h('span', { class: 'on' }, t('ig.posts')), h('span', null, t('v2.c4.about')), h('span', null, t('v2.c4.photos'))),
        h('div', { class: 'fb-post' },
          h('div', { class: 'fb-ph' }, avatar(), h('div', null, h('b', null, name), h('small', null, '2h · ', ic('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18')))),
          h('p', null, v.tag),
          h('div', { class: 'fb-img' }, ph(it[1], A.ti('svc2'))),
          h('div', { class: 'fb-re' }, h('span', null, U.icon('heart'), '86'), h('span', null, U.icon('chat'), '12'), h('span', null, U.icon('send'), '5'))));
    }
    build();
    function setStep(n) {
      igRoot.dataset.step = n; fbRoot.dataset.step = n;
      var on = n >= 3;
      S.igBtn.textContent = on ? t('ig.following') : t('ig.follow'); S.fbBtn.textContent = on ? t('fb.following') : t('fb.follow');
      [S.igBtn, S.fbBtn].forEach(function (b) { b.classList.toggle('on', on); });
      S.igFollowers.textContent = num(IG0 + (on ? 1 : 0)); S.fbFollowers.textContent = num(FB0 + (on ? 1 : 0));
    }
    var player = U.player('v2.c4.step.', 3, [2200, 2400, 3400], setStep);
    var view = 'ig', root = h('div', { class: 'c4s', 'data-view': 'ig' });
    function sw(id, key) { var b = h('button', { class: 'tab', type: 'button', 'aria-pressed': id === view, on: { click: function () { view = id; root.dataset.view = id; if (host) host.dataset.view = id; sws.forEach(function (x) { x.b.setAttribute('aria-pressed', x.id === id); }); } } }, t(key)); return { id: id, b: b }; }
    var sws = [sw('ig', 'tab.ig'), sw('fb', 'tab.fb')];
    root.append(U.demoTag(), h('div', { class: 'tabs c4sw', role: 'group', 'aria-label': t('tab.ig') + ' / ' + t('tab.fb') }, sws.map(function (x) { return x.b; })),
      host ? '' : h('div', { class: 'c4ph' }, igPhone, fbPhone), player.el, h('p', { class: 'cap' }, t('v2.c4.sample')));
    function paint() { build(); setStep(player.step()); player.refresh(); }
    return { el: root, paint: paint, start: player.start, destroy: player.destroy };
  }

  // WhatsApp night shift: a customer message at 11:02 PM and an automated reply. Simulated, nothing is sent.
  function waDemo(host) {
    var chat = h('div', { class: 'chat' }), waAv = h('span', { class: 'av' }), waName = h('b'), timer = 0;
    var closedCard = h('div', { class: 'closed' }, A.svg('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="#E9DCCB"/></svg>'), h('b', null, t('wa.closed')));
    var phone = U.phone(h('div', { class: 'pg wa', 'data-step': 1 }, h('div', { class: 'wa-h' }, waAv, waName), closedCard, chat), host ? 'bare' : '');
    if (host) host.appendChild(phone);
    var root = phone.querySelector('.pg');
    function paint(n) {
      root.dataset.step = n; chat.replaceChildren(); clearTimeout(timer);
      if (n >= 2) chat.appendChild(U.bubble(A.ti('chatQ'), 'out', t('wa.you') + ' · 11:02 PM'));
      if (n === 3) { var ty = U.typing(); chat.appendChild(ty); timer = setTimeout(function () { ty.replaceWith(U.bubble(A.ti('chatA'), 'in', t('wa.auto') + ' · 11:02 PM')); }, A.reduced() ? 0 : 1100); }
      chat.scrollTop = chat.scrollHeight;
    }
    var player = U.player('wa.step.', 3, [2000, 2400, 4200], paint);
    function names() { waName.textContent = A.state.name || t('demo.yourShop'); waAv.textContent = initial(); }
    names();
    return { el: h('div', { class: 'soc-pan' }, U.demoTag(), host ? '' : phone, player.el, h('p', { class: 'cap' }, t('demo.simulated'))), paint: names, start: player.start, destroy: function () { clearTimeout(timer); player.destroy(); } };
  }
  A.demos = A.demos || {};
  A.demos.social = socialDemo;
  A.demos.whatsapp = waDemo;
})();
