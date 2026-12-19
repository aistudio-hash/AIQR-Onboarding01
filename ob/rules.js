// Validation and profile completion for the six-page journey. Pure, no DOM. Messages are i18n keys, resolved by the UI.
(function (root) {
  var L = typeof module !== 'undefined' ? require('../logic.js') : root.AIQRLogic;
  var has = function (v) { return String(v || '').trim().length > 0; };

  // Indian numbers with or without a country code, and international numbers written with a "+". Returns "+<digits>" or null.
  function parsePhone(v) {
    var d = String(v || '').replace(/[\s\-().]/g, '');
    if (!d || !/^\+?\d+$/.test(d)) return null;
    var plus = d.charAt(0) === '+'; d = d.replace(/^\+/, '');
    if (!plus && d.slice(0, 2) === '00') { d = d.slice(2); plus = true; }
    if (!plus) {
      if (/^0?[6-9]\d{9}$/.test(d)) return '+91' + d.slice(-10);
      if (/^91[6-9]\d{9}$/.test(d)) return '+' + d;
      return null;
    }
    if (d.slice(0, 2) === '91') return /^91[6-9]\d{9}$/.test(d) ? '+' + d : null;
    return /^[1-9]\d{7,14}$/.test(d) ? '+' + d : null;
  }

  // a web address (http or https, with a dot in the host); a bare "www.x.in" or "x.com/..." is accepted too
  function isUrl(v) { var x = String(v || '').trim(); if (!/^https?:\/\//i.test(x)) x = 'https://' + x; return /^https?:\/\/[^\s/?#]+\.[^\s/?#]{2,}([/?#]\S*)?$/i.test(x); }
  // a social profile: a link, or an @handle / plain handle
  function isHandle(v) { var x = String(v || '').trim(); return isUrl(x) || /^@?[A-Za-z0-9._]{2,40}$/.test(x); }

  // Errors for one page, as { fieldName: messageKey }. Optional fields only error when they are filled in wrongly.
  function errors(s, page) {
    var e = {};
    if (page === 1) {
      if (!s.cat) e.cat = 'v.cat';
      if (s.cat === 'other' && !has(s.catOther)) e.catOther = 'v.catOther';
      if (!L.cleanShopName(s.name)) e.name = 'v.name';
      if (has(s.custPhone) && !parsePhone(s.custPhone)) e.custPhone = 'v.phone';
    }
    if (page === 5) { // the onboarding form: A personal, B business, C digital, D WhatsApp API, E review
      if (String(s.custName || '').trim().length < 2) e.custName = 'v.tName';
      if (!parsePhone(s.custPhone)) e.custPhone = 'v.phone';
      if (has(s.refCode) && !/^[A-Za-z0-9-]{3,24}$/.test(String(s.refCode).trim())) e.refCode = 'v.ref';
      if (!L.cleanShopName(s.name)) e.name = 'v.name';
      if (!s.cat) e.cat = 'v.cat';
      if (s.cat === 'other' && !has(s.catOther)) e.catOther = 'v.catOther';
      if (String(s.address || '').trim().length < 10) e.address = 'v.address';
      if (has(s.maps) && !isUrl(s.maps)) e.maps = 'v.url';
      if (!s.noSocial) {
        if (has(s.ig) && !isHandle(s.ig)) e.ig = 'v.handle';
        if (has(s.fb) && !isHandle(s.fb)) e.fb = 'v.handle';
        if (has(s.links) && !String(s.links).trim().split(/[\s,]+/).every(isUrl)) e.links = 'v.urls';
      }
      if (!s.waSame && has(s.waNum) && !parsePhone(s.waNum)) e.waNum = 'v.phone';
      if (!s.noSite && has(s.site) && !isUrl(s.site)) e.site = 'v.url';
      if (['yes', 'no', 'unsure'].indexOf(s.apiStatus) === -1) e.apiStatus = 'v.apiStatus';
      if (!s.consent) e.consent = 'v.consent';
    }
    return e;
  }

  // Profile completion counts only applicable mandatory information, and only once its page has been reached.
  function checklist(s) {
    var e1 = errors(s, 1), e5 = errors(s, 5);
    return [
      ['cat', 1, !!s.cat && !e1.catOther], ['name', 1, !e1.name],
      ['contact', 5, !e5.custName], ['phone', 5, !e5.custPhone], ['address', 5, !e5.address], ['api', 5, !e5.apiStatus], ['consent', 5, !e5.consent]
    ].map(function (x) { return { id: x[0], page: x[1], ok: !!x[2] }; });
  }
  function completion(s) {
    var reached = s.maxSlide == null ? 99 : s.maxSlide, c = checklist(s).filter(function (x) { return x.page <= reached; });
    var all = checklist(s);
    return Math.round(c.filter(function (x) { return x.ok; }).length / all.length * 100);
  }

  var api = { errors: errors, checklist: checklist, completion: completion, parsePhone: parsePhone, isUrl: isUrl, isHandle: isHandle };
  if (typeof module !== 'undefined') module.exports = api; else root.AIQR.rules = api;
})(typeof window !== 'undefined' ? window : globalThis);
