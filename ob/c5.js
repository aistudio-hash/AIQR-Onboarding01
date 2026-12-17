// Chapter 5: two acts. (1) Website: "Google doesn't automatically know." plus the SEO / AEO / GEO drawer.
// (2) AI Sales Agent: "Who's answering the questions?" All demos are simulations and promise no rankings.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui;
  // industry website colours: [hero background, accent, ink on hero]
  var THEME = { jewellery: ['#4A1F3D', '#D6B47B', '#FFF6E0'], salon: ['#5B2350', '#E58BB2', '#FFF0F6'], cafe: ['#4A2E22', '#D99A5B', '#FFF3E6'], restaurant: ['#1E4A33', '#E0A84A', '#F4F8EE'], bakery: ['#5A3A22', '#F0C36B', '#FFF7E8'], clothing: ['#1F4A52', '#E9B872', '#F2FAFB'], healthcare: ['#0F4C5C', '#7FD1C2', '#EFFAF8'], pharmacy: ['#0E4F44', '#8EE0B8', '#EFFAF5'], realestate: ['#1C2F55', '#8FB4F0', '#EEF3FD'], automobile: ['#20212B', '#E5484D', '#F4F4F7'], electronics: ['#25285A', '#7B9CFF', '#F0F2FF'], grocery: ['#2F5A2A', '#F3B33D', '#F3F9EE'], education: ['#1D3F7A', '#F6C451', '#EEF4FF'], fitness: ['#1C1D22', '#B7F04A', '#F5F7EF'], other: ['#33384A', '#D6B47B', '#F6F4EF'] };

  function seg(opts, cur, on, label) {
    var g = 'sg' + Math.random().toString(36).slice(2, 6), box = h('div', { class: 'seg sm', role: 'radiogroup', 'aria-label': label });
    opts.forEach(function (o) { var i = h('input', { type: 'radio', name: g, value: o[0] }); i.checked = o[0] === cur; i.addEventListener('change', function () { on(o[0]); }); box.appendChild(h('label', null, i, h('span', null, o[1]))); });
    return box;
  }

  // the owner's website, drawn live from their answers
  function webDemo() {
    var web = { name: h('b', { class: 'w-name' }), tag: h('p', { class: 'w-tag' }), svcs: h('div', { class: 'w-svcs' }), addr: h('small', { class: 'w-addr' }), bot: h('div', { class: 'w-bot' }, U.icon('chat'), h('span', null, t('web.agentBadge'))), url: h('span', { class: 'url' }) };
    var browser = h('div', { class: 'browser' }, h('div', { class: 'bar' }, h('i'), h('i'), h('i'), web.url),
      h('div', { class: 'w-hero' }, web.name, web.tag, h('div', { class: 'w-cta' }, h('span', { class: 'b1' }, t('web.enquiry')), h('span', { class: 'b2' }, t('web.call')), h('span', { class: 'b2' }, t('web.wa')))),
      h('div', { class: 'w-sec' }, h('small', null, t('web.services')), web.svcs),
      h('div', { class: 'w-sec loc' }, U.icon('pin'), h('div', null, h('small', null, t('web.find')), web.addr)), web.bot);
    function paint() {
      var s = A.state, th = THEME[s.cat || 'other'] || THEME.other, name = s.name || t('demo.yourShop'), line = [s.addrLine, s.area, s.city].filter(Boolean).join(', ');
      browser.style.setProperty('--hero', th[0]); browser.style.setProperty('--acc', th[1]); browser.style.setProperty('--ink', th[2]);
      browser.classList.toggle('photo', s.cat === 'jewellery');
      web.name.textContent = name; web.tag.textContent = A.ti('tag'); web.url.textContent = 'www.' + U.slug(s.name) + '.com';
      web.svcs.replaceChildren.apply(web.svcs, [1, 2, 3].map(function (i) { return h('div', { class: 'w-svc' }, U.tile(i + (s.cat ? s.cat.length : 0)), h('span', null, A.ti('svc' + i))); }));
      web.addr.textContent = line || t('loc.addrEmpty'); web.bot.hidden = s.agent === 'no';
    }
    paint();
    return { el: h('div', { class: 'web-demo' }, U.demoTag('web.demo'), browser, h('p', { class: 'cap' }, t('web.expl'))), paint: paint };
  }

  // "SEO, AEO, GEO? What's the difference?": three personalised tabs in a drawer
  function openEdu() {
    var timers = [], rich = true;
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    var seoList = h('div', { class: 'serp', 'aria-live': 'polite' }), seoQ = h('div', { class: 'sbox' }, U.icon('globe'), h('span'), h('b', null, t('seo.search')));
    function paintSEO() {
      var s = A.state, v = A.vars(), url = 'www.' + U.slug(s.name) + '.com';
      seoQ.querySelector('span').textContent = A.ti('seoQ');
      var other = function (n) { return h('div', { class: 'res other' }, h('small', null, 'www.example' + n + '.com'), h('b', null, t('seo.other')), h('p', null, t('seo.otherDesc'))); };
      var mine = rich
        ? h('div', { class: 'res mine rich' }, h('small', null, url), h('b', null, t('seo.rich.title', v)), h('p', null, t('seo.rich.desc', v)), h('div', { class: 'facts' }, h('span', null, t('web.find')), h('span', null, t('web.call')), h('span', null, '10 AM – 7 PM')))
        : h('div', { class: 'res mine poor' }, h('small', null, '—'), h('b', null, t('seo.poor.title', v)), h('p', null, t('seo.poor.desc')));
      seoList.replaceChildren(other(1), mine, other(2));
    }
    paintSEO();
    var seoPan = [h('p', { class: 'jcap solo' }, t('seo.case')), seoQ, seg([['1', t('seo.with')], ['0', t('seo.without')]], '1', function (v) { rich = v === '1'; paintSEO(); }, t('tab.seo')), seoList,
      h('p', { class: 'cap' }, h('b', null, t('seo.full') + ': '), t('seo.expl')), h('p', { class: 'cap warn' }, t('seo.disclaimer'))];

    var aeoQ = h('div', { class: 'sbox' }, U.icon('globe'), h('span', null, A.ti('aeoQ'))), ans = h('div', { class: 'answer', 'aria-live': 'polite' }, h('small', null, t('aeo.answer')), h('p', null, A.ti('aeoA')), h('small', { class: 'src' }, t('aeo.source', A.vars())));
    function showAns() { ans.classList.remove('on'); void ans.offsetWidth; ans.classList.add('on'); }
    var faq = h('div', { class: 'faq' }, h('small', null, t('aeo.faq')), h('b', null, A.ti('aeoQ')), h('p', null, A.ti('aeoA')));
    var aeoPan = [h('p', { class: 'jcap solo' }, t('aeo.case')), aeoQ, h('button', { class: 'btn sec sm', type: 'button', on: { click: showAns } }, t('aeo.show')), ans, faq,
      h('p', { class: 'cap' }, h('b', null, t('aeo.full') + ': '), t('aeo.expl')), h('p', { class: 'cap warn' }, t('aeo.disclaimer'))];

    var geoChat = h('div', { class: 'gchat', 'aria-live': 'polite' });
    function runGEO() { geoChat.replaceChildren(U.bubble(A.ti('geoQ'), 'out geo', t('geo.you'))); var ty = U.typing(); geoChat.appendChild(ty); later(function () { ty.replaceWith(U.bubble(A.ti('geoA'), 'in geo', t('geo.ai'))); }, A.reduced() ? 0 : 1400); }
    var geoPan = [h('p', { class: 'jcap solo' }, t('geo.case')), geoChat, h('button', { class: 'btn sec sm', type: 'button', on: { click: runGEO } }, U.icon('redo'), t('geo.run')),
      h('p', { class: 'cap' }, h('b', null, t('geo.full') + ': '), t('geo.expl')), h('p', { class: 'cap' }, t('geo.platforms')), h('p', { class: 'cap warn' }, t('geo.disclaimer'))];

    var tabs = U.tabs([{ id: 'seo', label: t('tab.seo'), panel: seoPan }, { id: 'aeo', label: t('tab.aeo'), panel: aeoPan }, { id: 'geo', label: t('tab.geo'), panel: geoPan }], 'seo', function (id) {
      if (id === 'geo') runGEO(); if (id === 'aeo') { ans.classList.remove('on'); later(showAns, A.reduced() ? 0 : 700); }
    });
    var d = U.drawer('edu.title', [tabs]); d.addEventListener('close', function () { timers.forEach(clearTimeout); });
  }

  // AI Sales Agent chat (simulated: canned answers built from the owner's own answers)
  function agentDemo() {
    var timers = [], log = h('div', { class: 'chat agent-log', 'aria-live': 'polite' }), inp = h('input', { class: 'a-in', type: 'text', placeholder: t('ag.type'), 'aria-label': t('ag.type'), maxlength: 120 });
    var chips = h('div', { class: 'achips' }), aTitle = h('b'), aStatus = h('small', null, t('ag.online'));
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function reply(kind) {
      var s = A.state, v = A.vars(), addr = [s.addrLine, s.area, s.city].filter(Boolean).join(', ') || t('loc.addrEmpty').toLowerCase();
      return { hours: t('ag.a.hours'), loc: t('ag.a.loc', { addr: addr }), appt: t('ag.a.appt', { b1: v.b1 }), human: t('ag.a.human'), prod: A.ti('agA') }[kind] || t('ag.a.fallback');
    }
    function classify(q) {
      q = q.toLowerCase();
      if (/(hour|time|open|close|timing|खुल|समय|वेळ|घंटे|तास|बंद|kab|kitne baje)/.test(q)) return 'hours';
      if (/(where|locat|address|direction|map|कहाँ|कहां|पता|कुठे|पत्ता|kidhar|kahan)/.test(q)) return 'loc';
      if (/(appoint|book|visit|slot|schedul|अपॉइंट|बुक|भेट|अपॉईंट)/.test(q)) return 'appt';
      if (/(person|human|talk|call|agent|staff|executive|इंसान|व्यक्ति|माणूस|बात|बोल|संपर्क|बोलायचं|बोलना)/.test(q)) return 'human';
      return null;
    }
    function ask(q, kind) {
      q = (q || '').trim(); if (!q) return;
      var k = kind || classify(q) || (A.ti('agQ').toLowerCase().split(/\s+/).some(function (w) { return w.length > 3 && q.toLowerCase().indexOf(w) !== -1; }) ? 'prod' : 'x');
      log.appendChild(U.bubble(q, 'out')); var ty = U.typing(); log.appendChild(ty); log.scrollTop = log.scrollHeight;
      later(function () { ty.replaceWith(U.bubble(reply(k), 'in', k === 'human' ? '→ ' + t('as.rep.name').split(' ')[0] : null)); log.scrollTop = log.scrollHeight; }, A.reduced() ? 0 : 800);
      inp.value = '';
    }
    function paint() {
      aTitle.textContent = t('ag.title', { shop: A.state.name || t('demo.yourShop') });
      chips.replaceChildren.apply(chips, [[A.ti('agQ'), 'prod'], [t('ag.q.hours'), 'hours'], [t('ag.q.loc'), 'loc'], [t('ag.q.appt'), 'appt'], [t('ag.q.human'), 'human']].map(function (x) { return h('button', { class: 'achip', type: 'button', on: { click: function () { ask(x[0], x[1]); } } }, x[0]); }));
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') ask(inp.value); });
    paint(); log.appendChild(U.bubble(t('web.agentHi'), 'in'));
    var phone = U.phone(h('div', { class: 'pg wa' }, h('div', { class: 'wa-h' }, h('span', { class: 'av' }, 'AI'), h('div', null, aTitle, aStatus)), log, chips,
      h('div', { class: 'a-send' }, inp, h('button', { class: 'ibtn sm', type: 'button', 'aria-label': t('ag.send'), on: { click: function () { ask(inp.value); } } }, U.icon('send')))), 'sm');
    return { el: h('div', { class: 'agent-demo' }, h('span', { class: 'badge' }, t('ag.closed') + ' · ' + t('ag.stillOn')), phone, h('p', { class: 'cap' }, t('ag.demo'))), paint: paint, destroy: function () { timers.forEach(clearTimeout); } };
  }

  A.chapters[5] = function () {
    return { acts: [
      function (ctx, tl) {
        var demo;
        tl.scene('online-discovery').line('b5.1').line('b5.2').line('b5.3').line('b5.4', 'punch').line('b5.5', 'solve')
          .run(function () {
            demo = webDemo(); ctx.onDestroy(A.on(function () { demo.paint(); }));
            var w = h('div', { class: 'reveal' }, demo.el, h('button', { class: 'chrome-link', type: 'button', on: { click: openEdu } }, t('edu.open')));
            ctx.live.appendChild(w); ctx.reveal(w);
          }, 500)
          .run(function () {
            var yes = h('div', { class: 'stack' }, U.field({ name: 'siteUrl', label: 'f.siteUrl', ph: 'f.siteUrlPh', type: 'url', auto: 'url' }), U.choice({ name: 'siteImprove', label: 'f.improve', opts: [['yes', t('opt.yes')], ['no', t('opt.no')]] }));
            var no = h('div', { class: 'stack' }, U.choice({ name: 'siteCreate', label: 'f.create', opts: [['yes', t('opt.yes')], ['no', t('opt.no')]] }), U.choice({ name: 'siteDomain', label: 'f.domain', opts: [['yes', t('opt.yes')], ['no', t('opt.no')]] }), h('p', { class: 'note' }, t('site.plan')));
            function paint() { yes.hidden = A.state.site !== 'yes'; no.hidden = A.state.site !== 'no'; }
            var site = U.choice({ name: 'site', label: 'f.site', opts: [['yes', t('opt.yes')], ['no', t('opt.no')]], onChange: paint }); paint();
            ctx.ask('q.c5a', h('div', { class: 'fgrid' }, site, h('div', { class: 'stack' }, yes, no)));
          }, 200);
        return { fields: ['site', 'siteUrl'] };
      },
      function (ctx, tl) {
        var demo;
        tl.scene('online-discovery').line('b5.6').scene('closed-shop').line('b5.7').line('b5.8', 'punch').line('b5.9', 'solve')
          .run(function () {
            demo = agentDemo(); ctx.onDestroy(A.on(function () { demo.paint(); })); ctx.onDestroy(demo.destroy);
            var w = h('div', { class: 'reveal' }, demo.el); ctx.live.appendChild(w); ctx.reveal(w);
          }, 500)
          .run(function () {
            var info = h('p', { class: 'note' }, t('agent.info')); info.hidden = A.state.agent !== 'info';
            ctx.ask('q.c5b', h('div', { class: 'stack' }, U.choice({ name: 'agent', label: 'f.agent', opts: [['yes', t('opt.yes')], ['no', t('opt.no')], ['info', t('opt.need')]], onChange: function (v) { info.hidden = v !== 'info'; } }), info));
          }, 200);
        return { cta: 'cta.c5', fields: ['agent'] };
      }
    ] };
  };
})();
