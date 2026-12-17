// Chapter 4: two acts. (1) Social: the follow that never happened. (2) WhatsApp: the 11:02 PM question nobody answered.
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

  // Instagram + Facebook phones, simulated and labelled as such.
  function socialDemo() {
    var players = {};
    var igAv = h('span', { class: 'av' }), igName = h('b'), igBio = h('small'), igBtn = h('button', { class: 'pbtn sm', type: 'button', tabindex: -1 }, t('ig.follow'));
    var igScan = h('div', { class: 'scan' }, h('div', { class: 'frame' }, qrSvg()), h('i', { class: 'laser' }));
    var igGrid = h('div', { class: 'grid3' }, [0, 1, 2, 3, 4, 5].map(function (i) { return h('div', { class: 'gt' }, U.tile(i)); }));
    var igPhone = U.phone(h('div', { class: 'pg soc ig', 'data-step': 1 }, igScan, h('div', { class: 'prof' }, h('div', { class: 'prof-h' }, igAv, h('div', null, igName, igBio)), igBtn, igGrid)));
    var igRoot = igPhone.querySelector('.pg');
    players.ig = U.player('ig.step.', 3, [2000, 2200, 2800], function (n) { igRoot.dataset.step = n; igBtn.textContent = n >= 3 ? t('ig.following') : t('ig.follow'); igBtn.classList.toggle('on', n >= 3); });

    var fbAv = h('span', { class: 'av' }), fbName = h('b'), fbCat = h('small'), fbBtn = h('button', { class: 'pbtn sm', type: 'button', tabindex: -1 }, t('fb.follow'));
    var fbPhone = U.phone(h('div', { class: 'pg soc fb', 'data-step': 1 }, h('div', { class: 'cover' }, U.tile(1), fbAv), h('div', { class: 'fb-h' }, h('div', null, fbName, fbCat), fbBtn),
      h('div', { class: 'post' }, h('b', null, t('fb.update')), h('div', { class: 'post-img' }, U.tile(0), U.tile(2), U.tile(4))), h('div', { class: 'post offer' }, h('b', null, t('fb.offer')), h('small', null, A.ti('b1')))));
    var fbRoot = fbPhone.querySelector('.pg');
    players.fb = U.player('fb.step.', 2, [2200, 3000], function (n) { fbRoot.dataset.step = n; fbBtn.textContent = n >= 2 ? t('fb.following') : t('fb.follow'); fbBtn.classList.toggle('on', n >= 2); });

    var active = 'ig', mounted = false;
    function panel(phone, key) { return h('div', { class: 'soc-pan' }, phone, players[key].el, h('p', { class: 'cap' }, t('demo.illustrative'))); }
    var tabs = U.tabs([{ id: 'ig', label: t('tab.ig'), panel: panel(igPhone, 'ig') }, { id: 'fb', label: t('tab.fb'), panel: panel(fbPhone, 'fb') }], 'ig',
      function (id) { active = id; Object.keys(players).forEach(function (k) { if (k !== id) players[k].pause(); }); if (mounted) players[id].start(); });
    function paint() {
      var name = A.state.name || t('demo.yourShop');
      [igAv, fbAv].forEach(function (n) { n.textContent = initial(); });
      igName.textContent = handle(); igBio.textContent = name + ' · ' + A.vars().industry; fbName.textContent = name; fbCat.textContent = A.vars().industry;
    }
    paint();
    return { el: h('div', { class: 'soc-demo' }, U.demoTag(), tabs), paint: paint, start: function () { mounted = true; players[active].start(); }, destroy: function () { Object.keys(players).forEach(function (k) { players[k].destroy(); }); } };
  }

  // WhatsApp night shift: a customer message at 11:02 PM and an automated reply. Simulated, nothing is sent.
  function waDemo() {
    var chat = h('div', { class: 'chat' }), waAv = h('span', { class: 'av' }), waName = h('b'), timer = 0;
    var closedCard = h('div', { class: 'closed' }, A.svg('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="#E9DCCB"/></svg>'), h('b', null, t('wa.closed')));
    var phone = U.phone(h('div', { class: 'pg wa', 'data-step': 1 }, h('div', { class: 'wa-h' }, waAv, waName), closedCard, chat));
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
    return { el: h('div', { class: 'soc-pan' }, U.demoTag(), phone, player.el, h('p', { class: 'cap' }, t('demo.simulated'))), paint: names, start: player.start, destroy: function () { clearTimeout(timer); player.destroy(); } };
  }

  A.chapters[4] = function () {
    return { acts: [
      // ---- act 1: social ----
      function (ctx, tl) {
        var demo, off;
        tl.scene('social-scroll').line('b4.1').line('b4.2').line('b4.3').line('b4.4', 'punch').line('b4.5', 'solve')
          .run(function () {
            demo = socialDemo(); off = A.on(function () { demo.paint(); }); ctx.onDestroy(function () { off(); demo.destroy(); });
            var w = h('div', { class: 'reveal' }, demo.el); ctx.live.appendChild(w); ctx.reveal(w); demo.start();
          }, 500)
          .run(function () {
            var s0 = A.state;
            var ig = U.field({ name: 'ig', label: 'f.ig', ph: 'f.igPh', opt: true, auto: 'off' }), fb = U.field({ name: 'fb', label: 'f.fb', ph: 'f.fbPh', opt: true, auto: 'off' });
            function noToggle(field, name, noName, textKey) {
              var c = U.check({ name: noName, label: textKey, onChange: function (on) { if (on) { var p = {}; p[name] = ''; A.set(p); field.input.value = ''; } field.input.disabled = on; } });
              field.input.disabled = !!s0[noName]; return c;
            }
            ctx.ask('q.c4a', h('div', { class: 'fgrid' }, h('div', { class: 'stack' }, ig, noToggle(ig, 'ig', 'noIg', 'f.noIg')), h('div', { class: 'stack' }, fb, noToggle(fb, 'fb', 'noFb', 'f.noFb'))));
          }, 200);
        return { fields: ['ig', 'fb'] };
      },
      // ---- act 2: WhatsApp night shift ----
      function (ctx, tl) {
        var demo, off;
        tl.scene('closed-shop').run(function () {
          var c = h('div', { class: 'reveal clock-wrap' }, h('div', { class: 'clock' }, h('span', null, '11:02'), h('small', null, 'PM')));
          ctx.live.appendChild(c); ctx.reveal(c);
        }, 250).line('b4.6').line('b4.7')
          .scene('late-night-enquiry').line('b4.8', 'punch').line('b4.9', 'solve')
          .run(function () {
            ctx.live.replaceChildren(); demo = waDemo(); off = A.on(function () { demo.paint(); }); ctx.onDestroy(function () { off(); demo.destroy(); });
            var w = h('div', { class: 'reveal' }, demo.el); ctx.live.appendChild(w); ctx.reveal(w); demo.start();
          }, 500)
          .run(function () {
            var apiYes = h('p', { class: 'note' }, t('api.yes')), apiNo = h('p', { class: 'note' }, t('api.no'));
            var cmp = h('div', { class: 'cmp', role: 'table', 'aria-label': t('api.unsure') },
              h('div', { class: 'cmp-r head', role: 'row' }, h('span', { role: 'columnheader' }), h('b', { role: 'columnheader' }, t('cmp.app')), h('b', { role: 'columnheader' }, t('cmp.api'))),
              [1, 2, 3, 4].map(function (i) { return h('div', { class: 'cmp-r', role: 'row' }, h('span', { role: 'rowheader' }, t('cmp.r' + i)), h('span', { role: 'cell' }, t('cmp.app' + i)), h('span', { role: 'cell' }, t('cmp.api' + i))); }));
            var apiUnsure = h('div', { class: 'stack' }, h('p', { class: 'note' }, t('api.unsure')), cmp);
            var ex = h('details', { class: 'ex' }, h('summary', null, t('ex.title')), h('ul', null, ['auto', 'tpl', 'engage', 'inbox', 'consent', 'charges', 'verify'].map(function (k) {
              var txt = t('ex.' + k), i = txt.indexOf(':'); return h('li', null, i > 0 ? [h('b', null, txt.slice(0, i + 1)), txt.slice(i + 1)] : txt); })));
            var meta = U.check({ name: 'metaHelp', label: 'f.metaHelp' });
            function paintApi() { var v = A.state.waApi; apiYes.hidden = v !== 'yes'; apiNo.hidden = v !== 'no'; apiUnsure.hidden = v !== 'unsure'; ex.hidden = !v; meta.hidden = !v; }
            var api = U.choice({ name: 'waApi', label: 'f.api', opts: [['yes', t('opt.yes')], ['no', t('opt.no')], ['unsure', t('opt.unsure')]], onChange: paintApi });
            paintApi();
            ctx.ask('q.c4b', h('div', { class: 'fgrid' },
              h('div', { class: 'row-cc' }, U.select({ name: 'waCC', label: 'f.cc', opts: R.CODES.map(function (c) { return [c, c]; }), auto: 'tel-country-code' }), U.field({ name: 'wa', label: 'f.wa', ph: 'f.waPh', mode: 'tel', auto: 'tel-national', max: 15 })),
              h('div', { class: 'stack' }, api, apiYes, apiNo, apiUnsure, ex, meta)));
          }, 200);
        return { cta: 'cta.c4', fields: ['wa', 'waApi'] };
      }
    ] };
  };
})();
