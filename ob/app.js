// App shell: header, footer, navigation, language, theme, save and resume, sales assistance.
(function () {
  var A = window.AIQR, h = A.h, U = A.ui, R = A.rules, doc = document.documentElement;
  var root, view, current = null;


  // ---------- theme and language ----------
  function systemTheme() { return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }
  function applyTheme() { doc.setAttribute('data-theme', A.state.theme || systemTheme()); var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = (A.state.theme || systemTheme()) === 'dark' ? '#191410' : '#F2E7D9'; }
  function applyLang() { var l = A.LANGS.filter(function (x) { return x[0] === A.state.lang; })[0] || A.LANGS[0]; doc.lang = l[2]; doc.setAttribute('data-lang', l[0]); }

  // ---------- header ----------
  function logo() {
    // the approved Amuwa mark (original file) + the product name as live text; the full logo is shown on the closing chapter
    return h('span', { class: 'brand' }, h('img', { src: A.assets.mark, alt: 'Amuwa', decoding: 'async', width: 32, height: 32, onerror: "this.remove()" }), h('span', { class: 'wordmark', 'aria-label': A.t('app.name') }, 'AIQR'));
  }
  function ring(pct) {
    var c = 2 * Math.PI * 11;
    return h('svg', { viewBox: '0 0 28 28', 'aria-hidden': 'true', ns: 1 }, h('circle', { class: 'bg', cx: 14, cy: 14, r: 11, ns: 1 }), h('circle', { class: 'fg', cx: 14, cy: 14, r: 11, 'stroke-dasharray': c.toFixed(2), 'stroke-dashoffset': (c * (1 - pct / 100)).toFixed(2), ns: 1 }));
  }
  function header() {
    var s = A.state, t = A.t, pct = R.completion(s), n = s.slide;
    var steps = h('div', { class: 'steps', role: 'group', 'aria-label': t('hdr.progress') });
    for (var i = 1; i <= A.config.total; i++) (function (i) {
      var b = h('button', { type: 'button', class: i < n ? 'done' : i === n ? 'now' : '', 'aria-label': i + '. ' + t('s.' + i), 'aria-current': i === n ? 'step' : null, disabled: i > s.maxSlide, on: { click: function () { A.go(i); } } });
      steps.appendChild(b);
    })(i);
    var sel = h('select', { class: 'sel', 'aria-label': t('hdr.lang'), on: { change: function (e) { A.setLang(e.target.value); } } },
      A.LANGS.map(function (l) { return h('option', { value: l[0], selected: l[0] === s.lang }, l[1]); }));
    var dark = (s.theme || systemTheme()) === 'dark';
    return h('header', { class: 'top' },
      logo(),
      h('div', { class: 'tools' },
        h('div', { class: 'pc', role: 'img', 'aria-label': t('hdr.profileAria', { n: pct }), id: 'pc' }, ring(pct), h('b', null, t('hdr.profile', { n: pct })), h('b', { class: 'pn', 'aria-hidden': 'true' }, pct + '%')),
        trialBtn(),
        sel,
        h('button', { class: 'ibtn', type: 'button', 'aria-pressed': dark, 'aria-label': dark ? t('hdr.toLight') : t('hdr.toDark'), title: dark ? t('hdr.toLight') : t('hdr.toDark'), on: { click: function () { A.set({ theme: dark ? 'light' : 'dark' }); applyTheme(); renderChrome(); rerender(true); } } }, U.icon(dark ? 'sun' : 'moon')),
        h('button', { class: 'ibtn assistbtn', type: 'button', 'aria-label': t('hdr.assist'), title: t('hdr.assist'), on: { click: openAssist } }, U.icon('help'))),
      h('div', { class: 'prog' }, h('div', { class: 'prog-top' }, h('b', { 'aria-live': 'polite' }, t('hdr.chapter', { n: n, total: A.config.total })), h('span', { class: 'hide-sm' }, t('s.' + n))), steps));
  }
  // Start Free Trial is always in reach (pages 1 to 5). It opens the same form as every other trial button, with Basic selected.
  function trialBtn() {
    var s = A.state, n = s.slide, inTrial = n === 5 && s.flow === 'trial';
    if (n >= A.config.total || inTrial) return null;
    return h('button', { class: 'btn pri sm trialbtn', type: 'button', 'data-trial': 'header', 'aria-label': A.t('trial.cta.aria', { n: A.pricing.trialDays() }), on: { click: function () { A.startTrial(); } } },
      h('span', { class: 'tb-l' }, A.t('trial.cta')), h('span', { class: 'tb-s', 'aria-hidden': 'true' }, A.t('trial.ctaShort')));
  }
  // One onboarding form for both: a free trial always means the Basic plan; Subscribe keeps the paid plan that was chosen.
  A.startTrial = function () { A.set({ plan: A.pricing.TRIAL_PLAN, flow: 'trial' }); A.go(5); };
  A.subscribe = function (planId) { if (!A.pricing.byId(planId)) return; A.set({ plan: planId, flow: 'subscribe' }); A.go(5); };

  function footer() {
    var s = A.state, t = A.t, n = s.slide, last = n === A.config.total, c = current, info = (c && c.info) || {}, playing = c && c.playing();
    var cta = info.cta || 'nav.continue';
    var backShown = n > 1 || (c && c.act > 0);
    return h('div', { class: 'ftr' + (playing ? ' playing' : ''), role: 'navigation', 'aria-label': t('hdr.progress') },
      backShown ? h('button', { class: 'btn ghost', type: 'button', 'aria-label': t('nav.back'), on: { click: function () { A.back(); } } }, U.icon('back'), h('span', { class: 'lbl' }, t('nav.back'))) : h('span'),
      h('div', { class: 'mid' },
        playing ? h('button', { class: 'btn text', type: 'button', id: 'skipbtn', on: { click: function () { if (current) current.skip(); } } }, U.icon('fwd'), h('span', { class: 'lbl' }, t('nav.skipAnim'))) : null,
        h('button', { class: 'btn text savebtn', type: 'button', 'aria-label': t('nav.save'), on: { click: openSave } }, U.icon('bookmark'), h('span', { class: 'lbl' }, t('nav.save')), h('span', { class: 'lbl-s', 'aria-hidden': 'true' }, t('nav.saveShort'))),
        h('button', { class: 'btn text helpbtn', type: 'button', 'aria-label': t('hdr.assist'), on: { click: openAssist } }, U.icon('help'), h('span', { class: 'lbl-s', 'aria-hidden': 'true' }, t('nav.helpShort')))),
      (last && c && c.act >= c.acts - 1) || info.hideNext ? h('span') : h('button', { class: 'btn pri', type: 'button', id: 'next', on: { click: function () { A.next(); } } }, t(cta), U.icon('fwd')));
  }
  function renderChrome() {
    var oldH = root.querySelector('.top'), oldF = root.querySelector('.ftr'), nh = header(), nf = footer();
    oldH.replaceWith(nh); oldF.replaceWith(nf);
  }
  function refreshFooter() { var old = root && root.querySelector('.ftr'); if (old) old.replaceWith(footer()); }
  function refreshProfile() {
    var pc = document.getElementById('pc'); if (!pc) return;
    var pct = R.completion(A.state), t = A.t;
    pc.setAttribute('aria-label', t('hdr.profileAria', { n: pct })); pc.querySelector('b').textContent = t('hdr.profile', { n: pct }); var pn = pc.querySelector('.pn'); if (pn) pn.textContent = pct + '%';
    pc.querySelector('.fg').setAttribute('stroke-dashoffset', (2 * Math.PI * 11 * (1 - pct / 100)).toFixed(2));
  }

  // ---------- chapters ----------
  function mount(n, act, instant) {
    if (current) current.destroy();
    root.setAttribute('data-ch', n);
    current = A.stage.mount(view, n, { act: act, instant: instant, onAct: refreshFooter, onReady: refreshFooter });
    if (current.act !== A.state.act) A.set({ act: current.act }, true);
    view.scrollTop = 0; var ch = view.querySelector('.ch'); if (ch) ch.scrollTop = 0;
    refreshFooter();
  }
  function rerender(instant) { if (current) { current.rerender(instant); refreshFooter(); } }
  A.go = function (n, opts) {
    n = Math.max(1, Math.min(A.config.total, n)); opts = opts || {};
    A.set({ slide: n, maxSlide: Math.max(A.state.maxSlide, n), act: opts.act || 0 });
    renderChrome(); mount(n, opts.act === 'last' ? 99 : opts.act || 0, false);
    if (!opts.quiet) { var f = view.querySelector('.copy, h1'); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); } }
  };
  A.back = function () { var n = A.state.slide; if (current && current.act > 0) { current.goAct(current.act - 1); refreshFooter(); } else if (n > 1) A.go(n - 1, { act: 'last' }); };
  A.next = function () {
    var n = A.state.slide, c = current, errs;
    if (c && c.playing()) c.skip();
    var info = (c && c.info) || {}; errs = R.errors(A.state, n);
    if (info.fields) errs = Object.keys(errs).filter(function (k) { return info.fields.indexOf(k) !== -1; }).reduce(function (o, k) { o[k] = errs[k]; return o; }, {});
    else if (c && c.act < c.acts - 1) errs = {};
    if (Object.keys(errs).length) { U.showErrors(view, errs, true); U.toast(A.t('toast.fix')); return; }
    if (c && c.act < c.acts - 1) { c.goAct(c.act + 1); refreshFooter(); return; }
    if (info.onNext) { info.onNext(); return; }
    A.go(n + 1);
  };
  A.revalidate = function () { // after an edit, clear errors that no longer apply
    var errs = R.errors(A.state, A.state.slide), bad = view.querySelectorAll('.err');
    if (bad.length) U.showErrors(view, errs, false);
  };
  A.setLang = function (id) {
    A.set({ lang: id }); applyLang(); renderChrome(); rerender(true); U.toast(A.t('toast.langChanged'));
  };

  // ---------- save and resume ----------
  function openSave() {
    var t = A.t, ok = A.draft.save(), at = A.draft.at();
    var time = at ? at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    var body = [
      h('p', null, t('sv.body')),
      ok ? h('p', { class: 'note', role: 'status' }, t('sv.saved', { time: time })) : h('p', { class: 'note warn', role: 'alert' }, '!'),
      h('div', { style: { display: 'flex', gap: '10px', 'flex-wrap': 'wrap' } },
        h('button', { class: 'btn pri', type: 'button', on: { click: function () { d.close(); } } }, t('sv.keep')),
        h('button', { class: 'btn ghost', type: 'button', on: { click: function () { A.draft.clear(); d.close(); U.toast(t('sv.cleared')); } } }, t('sv.clear')))
    ];
    var d = U.drawer('sv.title', body);
  }

  // ---------- sales assistance ----------
  A.rep = null; // set by a referral integration: { name, phone }
  function openAssist() {
    var t = A.t, cfg = A.config.assist, s = A.state, d, form;
    function card(icon, title, sub, on, disabled) {
      return h('button', { class: 'opt-card', type: 'button', disabled: disabled, on: { click: on } }, U.icon(icon), h('span', null, title, h('small', null, sub)));
    }
    var waLink = cfg.whatsapp ? 'https://wa.me/' + String(cfg.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent(t('as.waText')) : '';
    form = h('div', { class: 'subform', hidden: true },
      h('div', { class: 'fld' }, h('label', { for: 'cbn' }, t('f.yourName')), h('input', { class: 'inp', id: 'cbn', value: s.name ? '' : '' })),
      h('div', { class: 'fld' }, h('label', { for: 'cbp' }, t('f.phone')), h('input', { class: 'inp', id: 'cbp', type: 'tel', inputmode: 'tel', value: s.wa || '' })),
      cfg.callbackUrl ? h('button', { class: 'btn pri', type: 'button', on: { click: sendCallback } }, t('as.callback')) : h('p', { class: 'note warn' }, t('as.noCallback')));
    function sendCallback() {
      var rec = { type: 'callback', name: d.querySelector('#cbn').value, phone: d.querySelector('#cbp').value, shop: s.name, slide: s.slide, at: new Date().toISOString() };
      fetch(cfg.callbackUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(rec) })
        .then(function () { U.toast(t('as.sent')); d.close(); }, function () { U.toast(t('act.fail')); });
    }
    var rep = A.rep ? h('div', { class: 'note' }, h('b', null, t('as.rep.name') + ': '), A.rep.name, A.rep.phone ? h('div', null, h('a', { href: 'tel:' + A.rep.phone }, A.rep.phone)) : null)
      : h('p', { class: 'hint' }, s.ref ? t('as.off') : t('as.rep.none'));
    d = U.drawer('as.title', [
      card('phone', t('as.callback'), '', function () { form.hidden = !form.hidden; if (!form.hidden) form.querySelector('input').focus(); }),
      form,
      card('chat', t('as.wa'), waLink ? '' : t('as.off'), function () { window.open(waLink, '_blank', 'noopener'); }, !waLink),
      card('user', t('as.rep'), '', function () { rep.hidden = !rep.hidden; }),
      rep,
      h('p', { class: 'hint' }, t('as.back'))
    ]);
  }
  A.openAssist = openAssist;

  // ---------- welcome back ----------
  function welcome(d) {
    var t = A.t, w = h('div', { class: 'welcome', role: 'status' },
      h('span', null, t('sv.welcome', { name: d.name ? ', ' + d.name : '', n: A.state.slide })),
      h('span', { class: 'a' },
        h('button', { class: 'btn pri sm', type: 'button', on: { click: function () { w.remove(); } } }, t('sv.resume')),
        h('button', { class: 'btn ghost sm', type: 'button', on: { click: function () { w.remove(); A.draft.clear(); A.reset(); applyTheme(); applyLang(); A.go(1, { quiet: true }); } } }, t('sv.fresh'))));
    root.insertBefore(w, root.firstChild);
    root.style.gridTemplateRows = 'auto auto minmax(0,1fr) auto';
    w.addEventListener('DOMNodeRemoved', function () {}); // no-op, keeps older engines quiet
    var mo = new MutationObserver(function () { if (!w.isConnected) { root.style.gridTemplateRows = ''; mo.disconnect(); } }); mo.observe(root, { childList: true });
  }

  // ---------- boot ----------
  A.boot = function () {
    var saved = A.draft.load();
    if (saved) A.state = saved;
    applyTheme(); applyLang();
    root = document.getElementById('app');
    view = h('main', { class: 'view', id: 'main' });
    root.replaceChildren(h('a', { class: 'skip', href: '#main' }, A.t('nav.skipToContent')), header(), view, h('footer', { class: 'ftr' }));
    mount(A.state.slide, A.state.act || 0, false);
    A.on(function () { refreshProfile(); A.revalidate(); });
    if (saved && (saved.maxSlide > 1 || saved.name)) welcome(saved);
    if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { if (!A.state.theme) { applyTheme(); renderChrome(); } });
  };
  document.addEventListener('DOMContentLoaded', A.boot);
})();
