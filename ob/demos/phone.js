// The customer's phone: what a customer sees after scanning the business QR. One module, thirteen simulated experiences, all
// populated from the owner's answers (business name, category, products) and the central industry config.
// Everything is frontend-only and labelled as a demo: no call is placed, no message or appointment is sent, no coupon is issued.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui;
  var FEATURES = [
    ['catalogue', 'bag'], ['whatsapp', 'wa'], ['call', 'phone'], ['directions', 'pin'], ['social', 'users'], ['feedback', 'star'], ['coupon', 'tag'],
    ['spin', 'wheel'], ['scratch', 'scratch'], ['loyalty', 'trophy'], ['booking', 'calendar'], ['website', 'globe'], ['agent', 'sparkle']
  ];
  var ICON = {}; FEATURES.forEach(function (f) { ICON[f[0]] = f[1]; });

  function create(o) {
    o = o || {};
    var timers = [], stack = [], cur = '';
    var title = h('b', { class: 'ph-title' }), back = h('button', { class: 'ph-back', type: 'button', 'aria-label': t('nav.back'), hidden: true, on: { click: function () { home(); } } }, U.icon('back'));
    var body = h('div', { class: 'ph-body', tabindex: '0', role: 'region', 'aria-label': t('ph.screen') });
    var el = h('div', { class: 'ph' + (o.cls ? ' ' + o.cls : ''), role: 'group', 'aria-label': t('ph.aria') },
      h('div', { class: 'ph-notch', 'aria-hidden': 'true' }), h('div', { class: 'ph-scr' }, h('div', { class: 'ph-bar' }, back, title, h('span', { class: 'ph-demo' }, t('demo.tag'))), body), h('div', { class: 'ph-ind', 'aria-hidden': 'true' }));
    function later(fn, ms) { var id = setTimeout(fn, A.reduced() ? Math.min(ms, 60) : ms); timers.push(id); return id; }
    function clear() { timers.splice(0).forEach(clearTimeout); }
    function shop() { return A.state.name || t('demo.yourShop'); }
    function cat() { return A.state.cat || 'other'; }
    function screen(id, opts) {
      clear(); cur = id; body.replaceChildren(); body.scrollTop = 0;
      back.hidden = id === 'home'; title.textContent = id === 'home' ? t('ph.scan') : t('ph.f.' + id);
      var ctx = { body: body, later: later, open: open, shop: shop(), opts: opts || {} };
      (id === 'home' ? Home : SCREENS[id])(ctx); if (o.onScreen) o.onScreen(id);
    }
    function open(id, opts) { if (o.expand && !o.expanded && id !== 'home' && o.expand(id, opts)) return; screen(id, opts); }
    function home() { screen('home'); }

    // ---------- home: the business profile that opens after a scan ----------
    function Home(c) {
      var s = A.state, line = (s.cat === 'other' && s.catOther ? s.catOther : t('i.' + cat() + '.name')) + (s.city ? ' · ' + s.city : '');
      c.body.append(
        h('div', { class: 'pf-cover' }, h('img', { src: A.assets.storefront(cat(), 's', 'light'), alt: '', width: 560, height: 560, decoding: 'async' })),
        h('div', { class: 'pf-id' }, h('span', { class: 'pf-av', 'aria-hidden': 'true' }, c.shop.charAt(0).toUpperCase()), h('h3', null, c.shop), h('p', null, line), h('p', { class: 'pf-tag' }, A.ti('tag'))),
        h('ul', { class: 'pf-grid', role: 'list' }, FEATURES.map(function (f) {
          return h('li', null, h('button', { class: 'pf-tile', type: 'button', 'data-feat': f[0], on: { click: function () { open(f[0]); } } }, h('span', { class: 'pf-ti' }, U.icon(f[1])), h('span', null, t('ph.f.' + f[0]))));
        })),
        h('p', { class: 'ph-foot' }, t('ph.foot')));
    }

    // ---------- chat (WhatsApp and the AI agent share it) ----------
    function chat(c, cfg) {
      var log = h('div', { class: 'chat-log', role: 'log', 'aria-live': 'polite' }), field = h('input', { class: 'chat-in', type: 'text', maxlength: 160, placeholder: t('ph.msgPh'), 'aria-label': t('ph.msgPh') });
      function add(txt, who) { var b = U.bubble(txt, who); log.appendChild(b); log.scrollTop = log.scrollHeight; c.body.scrollTop = c.body.scrollHeight; return b; }
      function reply(txt, delay) { var ty = U.typing(); log.appendChild(ty); log.scrollTop = log.scrollHeight; c.later(function () { ty.remove(); add(txt, 'in'); }, delay || 1100); }
      function send(txt) { txt = String(txt || '').trim(); if (!txt) return; add(txt, 'out'); field.value = ''; var l = txt.toLowerCase(); reply(/price|cost|rate|₹|kitna|कीमत|किंमत/.test(l) ? t(cfg.price) : /open|time|hour|timing|खुल|वेळ/.test(l) ? t(cfg.hours) : /book|visit|appoint/.test(l) ? t(cfg.book) : t(cfg.generic, { shop: c.shop })); }
      var chips = h('div', { class: 'chat-chips' }, [A.items()[0] ? t('ph.q.price', { svc: A.items()[0] }) : t('ph.q.hours'), t('ph.q.hours'), t('ph.q.book')].map(function (q) { return h('button', { class: 'chat-chip', type: 'button', on: { click: function () { send(q); } } }, q); }));
      var form = h('form', { class: 'chat-form', on: { submit: function (e) { e.preventDefault(); send(field.value); } } }, field, h('button', { class: 'chat-send', type: 'submit', 'aria-label': t('ph.send') }, U.icon('send')));
      c.body.classList.add('is-chat');
      c.body.append(h('div', { class: 'chat-head' }, h('span', { class: 'chat-av', 'aria-hidden': 'true' }, cfg.avatar === 'mark' ? h('img', { src: A.assets.mark, alt: '', width: 28, height: 28 }) : c.shop.charAt(0).toUpperCase()), h('span', null, h('b', null, cfg.name || c.shop), h('small', null, t(cfg.status)))),
        h('p', { class: 'demo-note' }, t('demo.simulated')), log, chips, form);
      cfg.start(add, reply, send, c);
    }

    var SCREENS = {
      catalogue: function (c) {
        var items = A.items();
        c.body.append(h('p', { class: 'demo-note' }, t('ph.cat.note')), h('ul', { class: 'cat-list' }, items.map(function (x, i) {
          return h('li', { class: 'it' }, h('span', { class: 'it-img t' + (i % 3), 'aria-hidden': 'true' }, U.icon(['bag', 'tag', 'sparkle'][i % 3])), h('span', { class: 'it-t' }, h('b', null, x), h('small', null, t('ph.cat.sample'))),
            h('button', { class: 'it-b', type: 'button', on: { click: function () { c.open('whatsapp', { prefill: t('ph.enq', { svc: x }) }); } } }, t('ph.enquire')));
        })));
      },
      whatsapp: function (c) {
        chat(c, { name: c.shop, status: 'ph.online', price: 'ph.wa.price', hours: 'ph.wa.hours', book: 'ph.wa.book', generic: 'ph.wa.generic',
          start: function (add, reply, send, cc) {
            var first = cc.opts.prefill || A.ti('chatQ'); add(first, 'out'); reply(cc.opts.prefill ? t('ph.wa.enq', { shop: cc.shop }) : A.ti('chatA'), 1300);
          } });
      },
      agent: function (c) {
        chat(c, { name: t('ph.agent.name'), avatar: 'mark', status: 'ph.agent.status', price: 'ph.ag.price', hours: 'ph.ag.hours', book: 'ph.ag.book', generic: 'ph.ag.generic',
          start: function (add, reply, send, cc) { add(t('ph.ag.hello', { shop: cc.shop }), 'in'); cc.later(function () { add(A.ti('agQ'), 'out'); reply(A.ti('agA'), 1200); }, 900); } });
      },
      call: function (c) {
        var av = h('span', { class: 'call-av', 'aria-hidden': 'true' }, c.shop.charAt(0).toUpperCase()), st = h('p', { class: 'call-st', role: 'status', 'aria-live': 'polite' }), tm = h('p', { class: 'call-tm' }), btn = h('button', { class: 'call-end', type: 'button' }), sec = 0, iv;
        function state(k) { st.textContent = t('ph.call.' + k); c.body.dataset.call = k; }
        function end() { clearInterval(iv); state('ended'); btn.replaceChildren(U.icon('phone'), t('ph.call.again')); btn.className = 'call-end again'; btn.onclick = start; }
        function start() {
          sec = 0; tm.textContent = ''; state('ringing'); btn.replaceChildren(U.icon('phoneoff'), t('ph.call.end')); btn.className = 'call-end'; btn.onclick = end;
          c.later(function () { state('connected'); tm.textContent = '0:00'; iv = setInterval(function () { sec++; tm.textContent = Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }, 1000); timers.push(iv); }, 2400);
        }
        c.body.append(h('p', { class: 'demo-note' }, t('ph.call.note')), h('div', { class: 'call' }, av, h('h3', null, c.shop), st, tm, btn)); start();
      },
      directions: function (c) {
        var route = h('path', { class: 'rt', d: 'M30 190 C 70 190, 80 120, 130 120 S 190 70, 230 50', fill: 'none', ns: 1 }), pin = h('g', { class: 'pin', transform: 'translate(230 50)', ns: 1 }, h('circle', { r: 9, ns: 1 }), h('circle', { r: 3.500, class: 'pd', ns: 1 }));
        var map = h('svg', { viewBox: '0 0 260 220', class: 'map', role: 'img', 'aria-label': t('ph.dir.alt'), ns: 1 },
          h('rect', { width: 260, height: 220, class: 'mbg', ns: 1 }), h('path', { class: 'mst', d: 'M0 150h260M0 60h260M60 0v220M170 0v220M230 0v220', ns: 1 }), h('path', { class: 'mst2', d: 'M0 110l260-40M110 0l30 220', ns: 1 }), route, h('circle', { cx: 30, cy: 190, r: 6, class: 'me', ns: 1 }), pin);
        var info = h('p', { class: 'dir-info', role: 'status', 'aria-live': 'polite' });
        var go = h('button', { class: 'btn pri full', type: 'button', on: { click: function () { map.classList.add('go'); info.textContent = t('ph.dir.eta'); go.textContent = t('ph.dir.started'); go.disabled = true; } } }, U.icon('arrow'), t('ph.dir.go'));
        c.body.append(h('p', { class: 'demo-note' }, t('ph.dir.note')), h('div', { class: 'dir-card' }, map), h('p', { class: 'dir-addr' }, U.icon('pin'), h('span', null, h('b', null, c.shop), h('br'), A.vars().area + ', ' + A.vars().city)), info, go);
        if (A.reduced()) map.classList.add('still');
      },
      social: function (c) {
        var slug = U.slug(c.shop), rows = [['Instagram', 'camera', '@' + slug], ['Facebook', 'users', slug], ['YouTube', 'video', '@' + slug]];
        c.body.append(h('p', { class: 'demo-note' }, t('ph.soc.note')), h('ul', { class: 'soc' }, rows.map(function (r) {
          var on = false, b = h('button', { class: 'soc-b', type: 'button', 'aria-pressed': 'false', on: { click: function () { on = !on; b.setAttribute('aria-pressed', on); b.textContent = t(on ? 'ph.soc.following' : 'ph.soc.follow'); } } }, t('ph.soc.follow'));
          return h('li', null, h('span', { class: 'soc-i', 'aria-hidden': 'true' }, U.icon(r[1])), h('span', { class: 'soc-t' }, h('b', null, r[0]), h('small', null, r[2])), b);
        })));
      },
      feedback: function (c) {
        var val = 0, stars = h('div', { class: 'stars', role: 'radiogroup', 'aria-label': t('ph.fb.rate') }), msg = h('textarea', { class: 'inp', rows: 3, maxlength: 200, placeholder: t('ph.fb.ph'), 'aria-label': t('ph.fb.ph') }), done = h('p', { class: 'note', role: 'status', hidden: true });
        for (var i = 1; i <= 5; i++) (function (i) { var b = h('button', { class: 'star', type: 'button', role: 'radio', 'aria-checked': 'false', 'aria-label': t('ph.fb.stars', { n: i }), on: { click: function () { val = i; [].forEach.call(stars.children, function (s, k) { s.classList.toggle('on', k < i); s.setAttribute('aria-checked', k === i - 1); }); } } }, U.icon('star')); stars.appendChild(b); })(i);
        var send = h('button', { class: 'btn pri full', type: 'button', on: { click: function () { if (!val) { done.hidden = false; done.className = 'note warn'; done.textContent = t('ph.fb.pick'); return; } done.hidden = false; done.className = 'note'; done.textContent = t('ph.fb.thanks', { shop: c.shop }); send.disabled = true; } } }, t('ph.fb.send'));
        c.body.append(h('p', { class: 'demo-note' }, t('ph.fb.note')), h('h3', { class: 'ph-h' }, t('ph.fb.q', { shop: c.shop })), stars, msg, send, done);
      },
      coupon: function (c) {
        var code = (A.config.demo && A.config.demo.code) || 'WELCOME10', pct = (A.config.demo && A.config.demo.pct) || 10, claimed = false;
        var card = h('div', { class: 'cpn' }, h('span', { class: 'cpn-pct' }, pct + '%'), h('b', null, t('ph.cpn.t')), h('small', null, t('n3.rw.valid', { svc: A.items()[0] })), h('code', { class: 'cpn-code' }, code));
        var b = h('button', { class: 'btn pri full', type: 'button', on: { click: function () { claimed = true; card.classList.add('on'); b.disabled = true; b.textContent = t('ph.cpn.claimed'); } } }, t('ph.cpn.claim'));
        c.body.append(h('p', { class: 'demo-note' }, t('n3.rw.note')), card, b, h('p', { class: 'hint' }, t('n3.rw.optin')));
      },
      spin: function (c) {
        var P = ['n3.rw.w1', 'n3.rw.w2', 'n3.rw.w3', 'n3.rw.w4', 'n3.rw.w5', 'n3.rw.w6'], R = 100, k = 6, turn = 0;
        var segs = P.map(function (p, i) {
          var a0 = (i * 60 - 90) * Math.PI / 180, a1 = ((i + 1) * 60 - 90) * Math.PI / 180, am = (a0 + a1) / 2;
          return h('g', { ns: 1 }, h('path', { d: 'M0 0L' + (R * Math.cos(a0)).toFixed(1) + ' ' + (R * Math.sin(a0)).toFixed(1) + 'A' + R + ' ' + R + ' 0 0 1 ' + (R * Math.cos(a1)).toFixed(1) + ' ' + (R * Math.sin(a1)).toFixed(1) + 'Z', class: 'ws ws' + (i % 2), ns: 1 }),
            h('text', { x: (62 * Math.cos(am)).toFixed(1), y: (62 * Math.sin(am)).toFixed(1), class: 'wt', 'text-anchor': 'middle', 'dominant-baseline': 'middle', transform: 'rotate(' + (i * 60 + 30) + ' ' + (62 * Math.cos(am)).toFixed(1) + ' ' + (62 * Math.sin(am)).toFixed(1) + ')', ns: 1 }, t(p)));
        });
        var wheel = h('g', { class: 'wheel', ns: 1 }, segs), res = h('p', { class: 'spin-res', role: 'status', 'aria-live': 'polite' });
        var svg = h('svg', { viewBox: '-108 -108 216 216', class: 'spin', 'aria-hidden': 'true', ns: 1 }, wheel, h('circle', { r: 10, class: 'hub', ns: 1 }), h('path', { d: 'M-8 -108 L8 -108 L0 -90Z', class: 'ptr', ns: 1 }));
        var btn = h('button', { class: 'btn pri full', type: 'button', on: { click: function () {
          if (btn.disabled) return; btn.disabled = true; res.textContent = '';
          var idx = Math.floor(Math.random() * k); turn += 360 * 4 + (360 - (idx * 60 + 30)) - (turn % 360);
          wheel.style.transition = A.reduced() ? 'none' : 'transform 3.2s cubic-bezier(.12,.7,.1,1)'; wheel.style.transform = 'rotate(' + turn + 'deg)';
          c.later(function () { res.textContent = t('n3.rw.won', { prize: t(P[idx]) }); btn.disabled = false; btn.textContent = t('n3.rw.again'); }, A.reduced() ? 0 : 3300);
        } } }, t('n3.rw.spin'));
        c.body.append(h('p', { class: 'demo-note' }, t('n3.rw.note')), svg, btn, res);
      },
      scratch: function (c) {
        var W = 240, H = 120, prize = t('n3.rw.w' + (1 + Math.floor(Math.random() * 6))), cv = h('canvas', { class: 'scr-cv', width: W, height: H, 'aria-hidden': 'true' }), ctx2 = cv.getContext('2d'), done = false, moves = 0, drawing = false;
        var res = h('p', { class: 'spin-res', role: 'status', 'aria-live': 'polite' });
        function cover() { var g = ctx2.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#c9ccc6'); g.addColorStop(1, '#9ea29b'); ctx2.globalCompositeOperation = 'source-over'; ctx2.fillStyle = g; ctx2.fillRect(0, 0, W, H); ctx2.fillStyle = '#5b5f5a'; ctx2.font = '600 15px Poppins, sans-serif'; ctx2.textAlign = 'center'; ctx2.fillText(t('ph.scr.hint'), W / 2, H / 2 + 5); }
        function reveal() { if (done) return; done = true; cv.style.opacity = '0'; res.textContent = t('n3.rw.won', { prize: prize }); again.hidden = false; }
        function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
        function scratch(e) { if (!drawing || done) return; var p = pt(e); ctx2.globalCompositeOperation = 'destination-out'; ctx2.beginPath(); ctx2.arc(p[0], p[1], 15, 0, 7); ctx2.fill();
          if (++moves % 8 === 0) { var d = ctx2.getImageData(0, 0, W, H).data, n = 0; for (var i = 3; i < d.length; i += 16) if (d[i] === 0) n++; if (n / (d.length / 16) > .45) reveal(); } }
        cv.addEventListener('pointerdown', function (e) { drawing = true; cv.setPointerCapture(e.pointerId); scratch(e); }); cv.addEventListener('pointermove', scratch); cv.addEventListener('pointerup', function () { drawing = false; }); cv.addEventListener('pointercancel', function () { drawing = false; });
        var rev = h('button', { class: 'btn pri full', type: 'button', on: { click: reveal } }, t('n3.rw.reveal')), again = h('button', { class: 'btn ghost full', type: 'button', hidden: true, on: { click: function () { c.open('scratch'); } } }, t('n3.rw.again'));
        cover(); c.body.append(h('p', { class: 'demo-note' }, t('n3.rw.note')), h('div', { class: 'scr-box' }, h('div', { class: 'scr-prize' }, prize), cv), rev, again, res);
      },
      loyalty: function (c) {
        var n = 3, N = 5, row = h('div', { class: 'stamps', role: 'img' }), msg = h('p', { class: 'spin-res', role: 'status', 'aria-live': 'polite' });
        var btn = h('button', { class: 'btn pri full', type: 'button', on: { click: function () { if (n < N) n++; paint(); } } }, t('ph.loy.add'));
        function paint() { row.setAttribute('aria-label', t('ph.loy.of', { n: n, total: N })); row.replaceChildren.apply(row, Array.apply(null, Array(N)).map(function (_, i) { return h('span', { class: 'stamp' + (i < n ? ' on' : '') }, i < n ? U.icon('check') : String(i + 1)); })); msg.textContent = n >= N ? t('ph.loy.done') : t('ph.loy.left', { n: N - n }); if (n >= N) { btn.disabled = true; btn.textContent = t('ph.loy.unlocked'); } }
        c.body.append(h('p', { class: 'demo-note' }, t('n3.rw.note')), h('div', { class: 'loy' }, h('b', null, c.shop), h('small', null, t('ph.loy.t')), row), btn, msg); paint();
      },
      booking: function (c) {
        var kinds = [1, 2, 3].map(function (n) { return t('v3.ap.' + A.industries.apptKey(cat()) + '.' + n); }), pick = { k: 0, d: 0, h: -1 }, out = h('div', { class: 'bk-out', role: 'status', 'aria-live': 'polite' });
        var days = [0, 1, 2, 3, 4].map(function (i) { var d = new Date(); d.setDate(d.getDate() + i + 1); return d; }), hours = ['10:00', '12:30', '16:00', '18:00'];
        function chips(list, key, fmt) { var box = h('div', { class: 'bk-chips', role: 'radiogroup' }); list.forEach(function (x, i) { var b = h('button', { class: 'bk-chip' + (pick[key] === i ? ' on' : ''), type: 'button', role: 'radio', 'aria-checked': String(pick[key] === i), on: { click: function () { pick[key] = i; [].forEach.call(box.children, function (n, j) { n.classList.toggle('on', j === i); n.setAttribute('aria-checked', j === i); }); } } }, fmt(x)); box.appendChild(b); }); return box; }
        var go = h('button', { class: 'btn pri full', type: 'button', on: { click: function () {
          if (pick.h < 0) { out.className = 'bk-out note warn'; out.textContent = t('ph.bk.pickTime'); return; }
          out.className = 'bk-out note'; out.replaceChildren(h('b', null, t('ph.bk.ok')), h('br'), kinds[pick.k] + ' · ' + days[pick.d].toLocaleDateString(A.state.lang === 'en' ? 'en-IN' : 'hi-IN', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + hours[pick.h], h('br'), h('small', null, t('ph.bk.demo'))); go.disabled = true; } } }, t('ph.bk.go'));
        c.body.append(h('p', { class: 'demo-note' }, t('ph.bk.note')), h('h3', { class: 'ph-h' }, t('ph.bk.service')), chips(kinds, 'k', function (x) { return x; }), h('h3', { class: 'ph-h' }, t('ph.bk.day')), chips(days, 'd', function (d) { return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }); }), h('h3', { class: 'ph-h' }, t('ph.bk.time')), chips(hours, 'h', function (x) { return x; }), go, out);
      },
      website: function (c) {
        var items = A.items(), pane = h('div', { class: 'web-pane' }), tabs = ['home', 'services', 'contact'];
        function show(k) {
          [].forEach.call(nav.children, function (b) { b.setAttribute('aria-current', b.dataset.k === k ? 'page' : 'false'); });
          pane.replaceChildren(k === 'home' ? h('div', { class: 'web-hero' }, h('b', null, c.shop), h('p', null, A.ti('tag'))) : k === 'services' ? h('ul', { class: 'web-list' }, items.map(function (x) { return h('li', null, U.icon('check'), x); })) : h('div', { class: 'web-ct' }, h('p', null, U.icon('pin'), A.vars().area + ', ' + A.vars().city), h('p', null, U.icon('clock'), t('ph.web.hours')), h('p', { class: 'hint' }, t('ph.web.noContact'))));
        }
        var nav = h('div', { class: 'web-nav', role: 'tablist' }, tabs.map(function (k) { return h('button', { type: 'button', role: 'tab', 'data-k': k, on: { click: function () { show(k); } } }, t('ph.web.' + k)); }));
        c.body.append(h('p', { class: 'demo-note' }, t('ph.web.note')), h('div', { class: 'web' }, h('div', { class: 'web-bar' }, h('span', null, c.shop), nav), pane)); show('home');
      }
    };
    var api = { el: el, open: open, home: home, destroy: clear, current: function () { return cur; } };
    home(); return api;
  }
  A.phone = { FEATURES: FEATURES, icon: function (id) { return ICON[id]; }, create: create };
})();
