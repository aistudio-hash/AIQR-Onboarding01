// Demo D (website, SEO, AEO, GEO) and demo B (WebTara, the 24/7 AI sales agent).
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui;
  // industry website colours: [hero background, accent, ink on hero]
  var THEME = { jewellery: ['#4A1F3D', '#D6B47B', '#FFF6E0'], salon: ['#5B2350', '#E58BB2', '#FFF0F6'], cafe: ['#4A2E22', '#D99A5B', '#FFF3E6'], restaurant: ['#1E4A33', '#E0A84A', '#F4F8EE'], bakery: ['#5A3A22', '#F0C36B', '#FFF7E8'], clothing: ['#1F4A52', '#E9B872', '#F2FAFB'], healthcare: ['#0F4C5C', '#7FD1C2', '#EFFAF8'], pharmacy: ['#0E4F44', '#8EE0B8', '#EFFAF5'], realestate: ['#1C2F55', '#8FB4F0', '#EEF3FD'], automobile: ['#20212B', '#E5484D', '#F4F4F7'], electronics: ['#25285A', '#7B9CFF', '#F0F2FF'], grocery: ['#2F5A2A', '#F3B33D', '#F3F9EE'], education: ['#1D3F7A', '#F6C451', '#EEF4FF'], fitness: ['#1C1D22', '#B7F04A', '#F5F7EF'], other: ['#33384A', '#D6B47B', '#F6F4EF'] };

  function seg(opts, cur, on, label) {
    var g = 'sg' + Math.random().toString(36).slice(2, 6), box = h('div', { class: 'seg sm', role: 'radiogroup', 'aria-label': label });
    opts.forEach(function (o) { var i = h('input', { type: 'radio', name: g, value: o[0] }); i.checked = o[0] === cur; i.addEventListener('change', function () { on(o[0]); }); box.appendChild(h('label', null, i, h('span', null, o[1]))); });
    return box;
  }

  // Discovery search demo (original design, not a copy of any search engine). Types a category query, shows sample results, then the owner's own business.
  // Results are illustrative: no rankings, ratings or index claims. Shown over the phone photograph on wide screens, as its own phone on narrow ones.
  function searchDemo() {
    var cat = A.state.cat || 'other', key = A.industries.apptKey(cat), set = A.photos.set(cat), s = A.state, v = A.vars(), name = (s.name || '').trim() || t('demo.yourShop'), timers = [];
    var query = A.ti('seoQ'), typed = h('span', { class: 'sq-t' }), bar = h('div', { class: 'sq-bar' }, U.icon('search'), typed, h('i', { class: 'sq-caret' }));
    function th(entry, alt) { return h('span', { class: 'sq-th' }, A.photos.img(entry, alt || '')); }
    function skel() { return h('span', { class: 'sq-sk' }, h('i'), h('i')); }
    var store = A.assets.storefront(cat), own = h('div', { class: 'sq-c mine' }, h('span', { class: 'sq-th' }, h('img', { src: store.url, alt: '', decoding: 'async' })),
      h('div', { class: 'sq-b' }, h('small', null, t('v2.c5.mine')), h('b', null, name), h('span', null, [v.industry, s.city].filter(Boolean).join(' · '))));
    var cards = [h('div', { class: 'sq-c' }, th(set.hero), h('div', { class: 'sq-b' }, h('b', null, t('v2.c5.r1')), skel())),
      h('div', { class: 'sq-c' }, th(set.items[1]), h('div', { class: 'sq-b' }, h('b', null, t('v2.c5.r2')), skel())), own];
    var pg = h('div', { class: 'pg sdm', 'data-step': 0 }, h('div', { class: 'sq-h' }, h('span', { class: 'sq-mk', 'aria-hidden': 'true' }), h('b', null, t('v2.c5.sh')), h('em', null, t('demo.tag'))),
      bar, h('div', { class: 'sq-res', 'aria-live': 'off' }, cards), h('p', { class: 'sq-n' }, t('v2.c5.sn')));
    function later(f, ms) { timers.push(setTimeout(f, ms)); }
    function done() { cards.forEach(function (c) { c.classList.add('in'); }); pg.dataset.step = 3; typed.textContent = query; }
    function play() {
      if (A.reduced()) return done();
      pg.dataset.step = 1; var i = 0, per = Math.min(90, 1500 / query.length);
      (function tick() { typed.textContent = query.slice(0, ++i); if (i < query.length) later(tick, per); else { pg.dataset.step = 2; cards.forEach(function (c, k) { later(function () { c.classList.add('in'); }, 650 + k * 420); }); later(function () { pg.dataset.step = 3; }, 650 + 3 * 420); } })();
    }
    return { pg: pg, play: play, done: done, destroy: function () { timers.forEach(clearTimeout); } };
  }

  // the owner's website, drawn live from their answers: a miniature responsive site in a browser frame
  function webDemo() {
    var w = { name: h('b', { class: 'w-name' }), brand: h('b', { class: 'w-brand' }), tag: h('p', { class: 'w-tag' }), svcs: h('div', { class: 'w-svcs' }), addr: h('span', { class: 'w-addr' }), foot: h('small'), url: h('span', { class: 'url' }), hero: h('div', { class: 'w-hero' }) };
    w.bot = h('div', { class: 'w-bot' }, h('img', { src: A.tara.face, alt: '', width: 22, height: 22 }), h('span', null, t('v2.c5.askTara')));
    var nav = h('div', { class: 'w-nav' }, w.brand, h('span', { class: 'w-menu' }, h('i', null, t('v2.c5.home')), h('i', null, t('v2.c5.services')), h('i', null, t('v2.c5.contact'))));
    w.hero.append(h('div', { class: 'w-hero-in' }, w.name, w.tag, h('span', { class: 'w-btn' }, t('web.enquiry'))));
    var browser = h('div', { class: 'browser site', title: t('web.demo') }, h('div', { class: 'bar' }, h('i'), h('i'), h('i'), w.url, h('em', null, t('demo.tag'))),
      nav, w.hero,
      h('div', { class: 'w-sec' }, h('small', null, t('v2.c5.services')), w.svcs),
      h('div', { class: 'w-sec loc' }, U.icon('pin'), h('div', null, h('small', null, t('web.find')), w.addr), h('span', { class: 'w-btn sm' }, t('loc.directions'))),
      h('div', { class: 'w-foot' }, w.foot), w.bot);
    function paint() {
      var s = A.state, th = THEME[s.cat || 'other'] || THEME.other, name = s.name || t('demo.yourShop'), line = [s.addrLine, s.area, s.city].filter(Boolean).join(', '), ph = A.photos.set(s.cat);
      browser.style.setProperty('--hero', th[0]); browser.style.setProperty('--acc', th[1]); browser.style.setProperty('--ink', th[2]);
      w.hero.style.background = A.photos.bg(ph.hero); w.hero.style.backgroundColor = th[0];
      w.name.textContent = name; w.brand.textContent = name; w.tag.textContent = A.ti('tag'); w.url.textContent = 'www.' + U.slug(s.name) + '.com'; w.foot.textContent = '© ' + name;
      w.svcs.replaceChildren.apply(w.svcs, [0, 1, 2].map(function (i) { return h('div', { class: 'w-svc' }, h('div', { class: 'ph' }, A.photos.img(ph.items[i], A.ti('svc' + (i + 1)))), h('b', null, A.ti('svc' + (i + 1))), h('span', null, t('v2.c5.askUs'))); }));
      w.addr.textContent = line || t('loc.addrEmpty'); w.bot.hidden = s.agent === 'no';
    }
    paint();
    return { el: h('div', { class: 'web-demo' }, browser, h('p', { class: 'cap' }, t('web.expl'))), paint: paint };
  }

  // "SEO, AEO, GEO? What's the difference?": three personalised tabs, shown inline
  function eduTabs() {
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
    return { el: tabs, destroy: function () { timers.forEach(clearTimeout); } };
  }

  // AI Sales Agent chat (simulated: canned answers built from the owner's own answers)
  function agentDemo() {
    var timers = [], log = h('div', { class: 'chat agent-log', 'aria-live': 'polite' }), inp = h('input', { class: 'a-in', type: 'text', placeholder: t('ag.type'), 'aria-label': t('ag.type'), maxlength: 120 });
    var chips = h('div', { class: 'achips' }), aTitle = h('b'), aStatus = h('small', null, t('ag.online')), TIME = '11:42 PM';
    var mascot = h('div', { class: 'ag-tara' }); function pose(p) { mascot.replaceChildren(A.tara.el(p, 150)); } pose('idle');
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
      log.appendChild(U.bubble(q, 'out', TIME)); var ty = U.typing(); log.appendChild(ty); log.scrollTop = log.scrollHeight; pose('talk');
      later(function () { ty.replaceWith(U.bubble(reply(k), 'in', k === 'human' ? '→ ' + t('as.rep.name').split(' ')[0] : null)); log.scrollTop = log.scrollHeight; later(function () { pose('idle'); }, A.reduced() ? 0 : 1600); }, A.reduced() ? 0 : 1100);
      inp.value = '';
    }
    function paint() {
      aTitle.textContent = t('ag.title', { shop: A.state.name || t('demo.yourShop') });
      chips.replaceChildren.apply(chips, [[A.ti('agQ'), 'prod'], [t('ag.q.hours'), 'hours'], [t('ag.q.loc'), 'loc'], [t('ag.q.appt'), 'appt'], [t('ag.q.human'), 'human']].map(function (x) { return h('button', { class: 'achip', type: 'button', on: { click: function () { ask(x[0], x[1]); } } }, x[0]); }));
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') ask(inp.value); });
    paint(); log.appendChild(U.bubble(t('web.agentHi'), 'in'));
    var phone = U.phone(h('div', { class: 'pg wa' }, h('div', { class: 'wa-h' }, h('img', { class: 'av', src: A.tara.face, alt: '', width: 28, height: 28 }), h('div', null, aTitle, aStatus)),
      h('div', { class: 'closed' }, U.icon('moon'), h('span', null, t('ag.closed') + ' · ' + TIME)), log,
      h('div', { class: 'a-send' }, inp, h('button', { class: 'ibtn sm', type: 'button', 'aria-label': t('ag.send'), on: { click: function () { ask(inp.value); } } }, U.icon('send')))), 'sm');
    // the customer's question arrives after closing time; the assistant answers on its own (simulated)
    later(function () { ask(A.ti('agQ'), 'prod'); }, A.reduced() ? 0 : 900);
    var tryBox = h('div', { class: 'ag-try' }, h('small', null, t('v2.c5.tryAsking')), chips);
    return { el: h('div', { class: 'agent-demo' }, h('div', { class: 'ag-chips' }, h('span', { class: 'st off' }, U.icon('moon'), t('ag.closed') + ' · ' + TIME), h('span', { class: 'st on' }, U.icon('check'), t('ag.stillOn'))),
      h('div', { class: 'ag-stage' }, mascot, phone), tryBox, h('p', { class: 'cap' }, t('ag.demo'))), paint: paint, destroy: function () { timers.forEach(clearTimeout); } };
  }
  A.demos = A.demos || {};
  A.demos.website = webDemo;
  A.demos.search = searchDemo;
  A.demos.agent = agentDemo;
  A.demos.seoTabs = eduTabs;
})();
