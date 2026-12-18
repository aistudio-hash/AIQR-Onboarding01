// Core runtime: DOM helper, translations, single onboarding state with a frontend-only draft.
(function () {
  var A = (window.AIQR = window.AIQR || {});

  // ---------- tiny DOM builder: h('div', { class, on: { click } , aria-*: ... }, ...children) ----------
  A.h = function h(tag, props) {
    var e = tag === 'svg' || (props && props.ns) ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
    var kids = Array.prototype.slice.call(arguments, 2);
    for (var k in (props || {})) {
      var v = props[k];
      if (v == null || v === false || k === 'ns') continue;
      if (k === 'class') e.setAttribute('class', v);
      else if (k === 'on') for (var ev in v) e.addEventListener(ev, v[ev]);
      else if (k === 'style' && typeof v === 'object') for (var s in v) e.style.setProperty(s, v[s]);
      else if (k === 'text') e.textContent = v;
      else if (k === 'value') e.value = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    (function add(list) {
      list.forEach(function (c) {
        if (c == null || c === false) return;
        if (Array.isArray(c)) return add(c);
        e.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
      });
    })(kids);
    return e;
  };
  A.svg = function (markup) { var d = document.createElement('div'); d.innerHTML = markup.trim(); return d.firstChild; };

  // ---------- translations ----------
  A.LANGS = [['en', 'English', 'en'], ['hi', 'हिंदी', 'hi'], ['mr', 'मराठी', 'mr'], ['hing', 'Hinglish', 'en'], ['mren', 'मराठी + English', 'mr']];
  A.t = function t(key, vars) {
    var S = A.strings, s = (S[A.state.lang] && S[A.state.lang][key]);
    if (s == null) s = S.en[key];
    if (s == null) return key;
    return vars ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in vars ? vars[k] : m; }) : s;
  };
  // fills {shop} {city} {svc1..3} {b1..3} {area} {tag} {industry} from the current answers
  // booking / enquiry labels come from the central appointment key (ob/industries.js), never from a hard-coded salon
  function apptKey() { var I = A.industries; return I && I.apptKey ? I.apptKey(A.state.cat) : 'neutral-business'; }
  A.vars = function vars(extra) {
    var s = A.state, id = s.cat || 'other', t = A.t, v = {
      shop: s.name || t('demo.yourShop'), city: s.city || t('demo.yourCity'), area: s.area || t('demo.yourArea'),
      industry: s.cat === 'other' && s.catOther ? s.catOther : t('i.' + id + '.name'), tag: t('i.' + id + '.tag')
    };
    [1, 2, 3].forEach(function (n) { v['svc' + n] = t('i.' + id + '.svc' + n); v['b' + n] = t('v3.ap.' + apptKey() + '.' + n); });
    return Object.assign(v, extra || {});
  };
  A.ti = function (key, extra) { if (/^b[123]$/.test(key)) return A.t('v3.ap.' + apptKey() + '.' + key.slice(1)); return A.t('i.' + (A.state.cat || 'other') + '.' + key, A.vars(extra)); };
  A.inr = function (n) { return '₹' + Math.round(n).toLocaleString('en-IN'); };

  // ---------- state ----------
  var DEFAULTS = {
    v: 1, lang: 'en', theme: '', slide: 1, maxSlide: 1, act: 0, seen: {},
    cat: '', catOther: '', name: '', ref: '',
    addrLine: '', area: '', city: '', stateName: '', pin: '', maps: '',
    ig: '', fb: '', noIg: false, noFb: false, waCC: '+91', wa: '', waApi: '', metaHelp: false,
    site: '', siteUrl: '', siteImprove: '', siteCreate: '', siteDomain: '', agent: '',
    appt: '', apptSvc: [], apptDays: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'], apptFrom: '10:00', apptTo: '19:00', apptDur: 30, apptConf: 'manual',
    roi: {}, plan: '', croco: false, confirmed: false
  };
  var listeners = [], timer = 0, savedAt = null;
  A.defaults = function () { return JSON.parse(JSON.stringify(DEFAULTS)); };
  A.state = A.defaults();

  // The draft lives in this browser only (localStorage). It holds answers, never credentials or documents.
  A.draft = {
    exists: function () { try { return !!localStorage.getItem(A.config.draftKey); } catch (e) { return false; } },
    load: function () {
      try { var d = JSON.parse(localStorage.getItem(A.config.draftKey) || 'null'); return d && d.v === 1 ? Object.assign(A.defaults(), d) : null; } catch (e) { return null; }
    },
    save: function () { try { localStorage.setItem(A.config.draftKey, JSON.stringify(A.state)); savedAt = new Date(); return true; } catch (e) { return false; } },
    clear: function () { try { localStorage.removeItem(A.config.draftKey); } catch (e) {} savedAt = null; },
    at: function () { return savedAt; }
  };
  A.set = function set(patch, silent) {
    Object.assign(A.state, patch);
    clearTimeout(timer); timer = setTimeout(A.draft.save, 400);   // autosave to this device
    if (!silent) listeners.slice().forEach(function (f) { f(patch); });
  };
  A.on = function (f) { listeners.push(f); return function () { listeners = listeners.filter(function (x) { return x !== f; }); }; };
  A.reset = function () { A.state = A.defaults(); };
  A.lang = function () { return A.state.lang; };
  A.reduced = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
})();
