// App shell: sticky header (logo, labelled progress, Start Free Trial, language, theme), the step area, and the sticky bottom bar
// (Back, Save, Help, Next). Steps register themselves in A.steps[n] (ob/steps/*.js); the order and titles live in A.flow below.
(function () {
  var A = window.AIQR, h = A.h, U = A.ui, R = A.rules, doc = document.documentElement;
  var root, view, info = {}, cleanups = [], booted = false;

  // The nine steps, in order. One list: the header, the progress bar, routing and the bottom bar all read it.
  A.flow = ['intro', 'category', 'setup', 'problems', 'solutions', 'compare', 'plans', 'form', 'done'];
  A.steps = A.steps || {};
  A.total = function () { return A.flow.length; };

  // ---------- theme and language ----------
  function systemTheme() { return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }
  function applyTheme() { var th = A.state.theme || systemTheme(); doc.setAttribute('data-theme', th); var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = th === 'dark' ? '#1C1D20' : '#F2F4F1'; }
  function applyLang() { var l = A.LANGS.filter(function (x) { return x[0] === A.state.lang; })[0] || A.LANGS[0]; doc.lang = l[2]; doc.setAttribute('data-lang', l[0]); }

  // ---------- header ----------
  function logo() {
    return h('span', { class: 'brand' }, h('span', { class: 'logo' }, h('img', { src: A.assets.mark, alt: 'Amuwa', decoding: 'async', width: 30, height: 30 })), h('span', { class: 'wordmark', 'aria-label': A.t('app.name') }, 'AI', h('b', null, 'QR')));
  }
  function trialBtn() {
    var n = A.state.slide;
    if (n >= 8) return null; // the form and the finish page are the trial itself
    return h('button', { class: 'btn pri sm trialbtn', type: 'button', 'data-trial': 'header', 'aria-label': A.t('trial.cta.aria', { n: A.pricing.trialDays() }), on: { click: function () { A.startTrial(); } } },
      h('span', { class: 'tb-l' }, A.t('trial.cta')), h('span', { class: 'tb-s', 'aria-hidden': 'true' }, A.t('trial.ctaShort')));
  }
  function header() {
    var s = A.state, t = A.t, n = s.slide, total = A.total();
    var steps = h('div', { class: 'steps', role: 'group', 'aria-label': t('hdr.progress') });
    for (var i = 1; i <= total; i++) (function (i) {
      steps.appendChild(h('button', { type: 'button', class: i < n ? 'done' : i === n ? 'now' : '', 'aria-label': t('st.' + i) + ' (' + i + '/' + total + ')', 'aria-current': i === n ? 'step' : null, disabled: i > s.maxSlide || n === total, on: { click: function () { A.go(i); } } }));
    })(i);
    var sel = h('select', { class: 'sel', 'aria-label': t('hdr.lang'), on: { change: function (e) { A.setLang(e.target.value); } } }, A.LANGS.map(function (l) { return h('option', { value: l[0], selected: l[0] === s.lang }, l[1]); }));
    var dark = (s.theme || systemTheme()) === 'dark';
    return h('header', { class: 'top' }, logo(),
      h('div', { class: 'tools' }, trialBtn(), sel,
        h('button', { class: 'ibtn', type: 'button', 'aria-pressed': dark, 'aria-label': dark ? t('hdr.toLight') : t('hdr.toDark'), title: dark ? t('hdr.toLight') : t('hdr.toDark'), on: { click: function () { A.set({ theme: dark ? 'light' : 'dark' }); applyTheme(); chrome(); rerender(); } } }, U.icon(dark ? 'sun' : 'moon'))),
      h('div', { class: 'prog' }, h('div', { class: 'prog-top' }, h('b', { 'aria-live': 'polite' }, t('hdr.step', { n: n, total: total }) + ' · ' + t('st.' + n)), h('span', { class: 'hide-sm' }, t('hdr.stepHint'))), steps));
  }

  // ---------- bottom bar ----------
  function footer() {
    var s = A.state, t = A.t, n = s.slide, total = A.total(), cta = info.cta || 'nav.continue', last = n === total;
    var back = n > 1 && !last ? h('button', { class: 'btn ghost', type: 'button', 'aria-label': t('nav.back'), on: { click: function () { A.back(); } } }, U.icon('back'), h('span', { class: 'lbl' }, t('nav.back'))) : h('span');
    return h('nav', { class: 'ftr', 'aria-label': t('hdr.progress') }, back,
      h('div', { class: 'mid' },
        h('button', { class: 'btn text', type: 'button', 'aria-label': t('nav.save'), on: { click: openSave } }, U.icon('bookmark'), h('span', { class: 'lbl' }, t('nav.save'))),
        h('button', { class: 'btn text', type: 'button', 'aria-label': t('hdr.assist'), on: { click: function () { A.openSupport(); } } }, U.icon('help'), h('span', { class: 'lbl' }, t('nav.helpShort')))),
      info.hideNext || last ? h('span') : h('button', { class: 'btn pri', type: 'button', id: 'next', on: { click: function () { A.next(); } } }, info.ctaText || t(cta), U.icon('fwd')));
  }
  function chrome() { var a = root.querySelector('.top'), b = root.querySelector('.ftr'); a.replaceWith(header()); b.replaceWith(footer()); }
  A.refreshNav = function (patch) { if (patch) Object.assign(info, patch); var b = root && root.querySelector('.ftr'); if (b) b.replaceWith(footer()); };

  // ---------- steps ----------
  function mount(n) {
    cleanups.splice(0).forEach(function (f) { try { f(); } catch (e) {} });
    root.setAttribute('data-step', n); view.dataset.step = A.flow[n - 1];
    var page = h('div', { class: 'page p-' + A.flow[n - 1] }); view.replaceChildren(page); view.scrollTop = 0;
    var ctx = { n: n, page: page, view: view, onDestroy: function (f) { cleanups.push(f); }, rerender: rerender };
    info = (A.steps[n] ? A.steps[n](ctx) : null) || {};
    var f = root.querySelector('.ftr'); if (f) f.replaceWith(footer());
  }
  function rerender() { mount(A.state.slide); }
  A.rerender = rerender;
  function route(n, push) {
    try { var url = '#/' + n; if (push) history.pushState({ n: n }, '', url); else history.replaceState({ n: n }, '', url); } catch (e) {}
  }
  A.go = function (n, opts) {
    opts = opts || {}; n = Math.max(1, Math.min(A.total(), n));
    A.set({ slide: n, maxSlide: Math.max(A.state.maxSlide, n) }, true);
    if (!opts.noRoute) route(n, A.state.slide !== (history.state && history.state.n));
    root.querySelector('.top').replaceWith(header()); mount(n);
    if (!opts.quiet) { var f = view.querySelector('h1'); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); } }
  };
  A.back = function () { if (info.onBack && info.onBack() === true) return; if (A.state.slide > 1) A.go(A.state.slide - 1); };
  A.next = function () {
    var n = A.state.slide, errs = {};
    if (info.fields) { errs = R.errors(A.state, n); errs = Object.keys(errs).filter(function (k) { return info.fields.indexOf(k) !== -1; }).reduce(function (o, k) { o[k] = errs[k]; return o; }, {}); }
    if (Object.keys(errs).length) { U.showErrors(view, errs, true); U.toast(A.t('toast.fix')); return; }
    U.toast.hide();
    if (info.onNext) { info.onNext(); return; }
    A.go(n + 1);
  };
  A.revalidate = function () { var bad = view.querySelectorAll('.err'); if (bad.length) U.showErrors(view, info.fields ? R.errors(A.state, A.state.slide) : {}, false); };
  A.setLang = function (id) { A.ensureLang(id, function () { A.set({ lang: id }); applyLang(); chrome(); rerender(); U.toast(A.t('toast.langChanged')); }); };
  A.startTrial = function () { A.set({ plan: A.pricing.TRIAL_PLAN, flow: 'trial', act: 0 }); A.go(8); };
  A.subscribe = function (planId) { if (!A.pricing.byId(planId)) return; A.set({ plan: planId, flow: 'subscribe', act: 0 }); A.go(8); };

  // ---------- save and resume ----------
  function openSave() {
    var t = A.t, ok = A.draft.save(), at = A.draft.at(), time = at ? at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    var d = U.drawer('sv.title', [h('p', null, t('sv.body')), ok ? h('p', { class: 'note', role: 'status' }, t('sv.saved', { time: time })) : h('p', { class: 'note warn', role: 'alert' }, '!'),
      h('div', { style: { display: 'flex', gap: '10px', 'flex-wrap': 'wrap', 'margin-top': '14px' } },
        h('button', { class: 'btn pri', type: 'button', on: { click: function () { d.close(); } } }, t('sv.keep')),
        h('button', { class: 'btn ghost', type: 'button', on: { click: function () { A.draft.clear(); d.close(); U.toast(t('sv.cleared')); } } }, t('sv.clear')))]);
  }
  function welcome(d) {
    var t = A.t, w = h('div', { class: 'welcome', role: 'status' }, h('span', null, t('sv.welcome', { name: d.name ? ', ' + d.name : '', n: A.state.slide })),
      h('span', { class: 'a' }, h('button', { class: 'btn pri sm', type: 'button', on: { click: function () { w.remove(); } } }, t('sv.resume')),
        h('button', { class: 'btn ghost sm', type: 'button', on: { click: function () { w.remove(); A.draft.clear(); A.reset(); applyTheme(); applyLang(); chrome(); A.go(1, { quiet: true }); } } }, t('sv.fresh'))));
    root.insertBefore(w, root.querySelector('.top')); root.style.gridTemplateRows = 'auto auto minmax(0,1fr) auto';
    new MutationObserver(function (m, mo) { if (!w.isConnected) { root.style.gridTemplateRows = ''; mo.disconnect(); } }).observe(root, { childList: true });
  }

  // ---------- boot ----------
  A.boot = function () {
    if (booted) return; booted = true;
    var saved = A.draft.load(); if (saved) A.state = saved;
    A.ensureLang(A.state.lang, function () { start(saved); });
  };
  function start(saved) {
    applyTheme(); applyLang();
    var hash = /^#\/(\d)$/.exec(location.hash || ''), want = hash ? +hash[1] : 0;
    if (want >= 1 && want <= A.total()) A.state.slide = Math.min(want, Math.max(A.state.maxSlide, 1)); // a link never skips ahead of what was reached
    root = document.getElementById('app'); view = h('main', { class: 'view', id: 'main' });
    root.replaceChildren(h('a', { class: 'skip', href: '#main' }, A.t('nav.skipToContent')), header(), view, h('footer', { class: 'ftr' }));
    mount(A.state.slide); route(A.state.slide, false);
    A.on(function () { A.revalidate(); });
    window.addEventListener('popstate', function (e) { var n = (e.state && e.state.n) || 1; if (n !== A.state.slide) A.go(Math.min(n, A.state.maxSlide), { noRoute: true, quiet: true }); });
    if (saved && (saved.maxSlide > 1 || saved.name)) welcome(saved);
    if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { if (!A.state.theme) { applyTheme(); chrome(); rerender(); } });
  }
  document.addEventListener('DOMContentLoaded', A.boot);
})();
