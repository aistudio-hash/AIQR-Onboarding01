// Validation and profile completion. Pure, no DOM. Messages are i18n keys, resolved by the UI.
(function (root) {
  var L = typeof module !== 'undefined' ? require('../logic.js') : root.AIQRLogic;

  var STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'];
  var CODES = ['+91', '+971', '+1', '+44', '+65', '+61', '+977', '+880'];
  var DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

  function host(v) {
    var s = String(v || '').trim();
    if (!s || /\s/.test(s)) return null;
    try { var u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s); return /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(u.hostname) ? u : null; } catch (e) { return null; }
  }
  var isUrl = function (v) { return !!host(v); };
  var hostIs = function (v, re) { var u = host(v); return !!u && re.test(u.hostname.toLowerCase()); };
  var isMaps = function (v) { return hostIs(v, /(^|\.)(google\.[a-z.]+|goo\.gl|g\.co)$/); };
  var isIg = function (v) { return /^@?[A-Za-z0-9._]{1,30}$/.test(String(v || '').trim()) || hostIs(v, /(^|\.)instagram\.com$/); };
  var isFb = function (v) { return hostIs(v, /(^|\.)(facebook\.com|fb\.com|fb\.me)$/); };
  var isRef = function (v) { return /^[A-Za-z0-9-]{3,20}$/.test(String(v || '').trim()); };
  var isPin = function (v) { return /^[1-9]\d{5}$/.test(String(v || '').trim()); };
  function isPhone(cc, v) {
    if (cc === '+91') return !!L.cleanPhone(v);
    var d = String(v || '').replace(/[\s\-()]/g, ''); return /^\d{6,14}$/.test(d);
  }
  var toMin = function (hhmm) { var p = String(hhmm || '').split(':'); return (+p[0]) * 60 + (+p[1] || 0); };
  var has = function (v) { return String(v || '').trim().length > 0; };

  // Errors for one slide, as { fieldName: messageKey }. Fields that are optional only error when filled in wrongly.
  function errors(s, slide) {
    var e = {};
    if (slide === 2) {
      if (!s.cat) e.cat = 'v.cat';
      if (s.cat === 'other' && !has(s.catOther)) e.catOther = 'v.catOther';
      if (!L.cleanShopName(s.name)) e.name = 'v.name';
      if (has(s.ref) && !isRef(s.ref)) e.ref = 'v.ref';
    }
    if (slide === 3) {
      if (String(s.addrLine || '').trim().length < 5) e.addrLine = 'v.addr';
      if (!has(s.area)) e.area = 'v.area';
      if (!has(s.city)) e.city = 'v.city';
      if (!has(s.stateName)) e.stateName = 'v.state';
      if (!isPin(s.pin)) e.pin = 'v.pin';
      if (has(s.maps) && !isMaps(s.maps)) e.maps = 'v.maps';
    }
    if (slide === 4) {
      if (has(s.ig) && !s.noIg && !isIg(s.ig)) e.ig = 'v.ig';
      if (has(s.fb) && !s.noFb && !isFb(s.fb)) e.fb = 'v.fb';
      if (!isPhone(s.waCC, s.wa)) e.wa = 'v.phone';
      if (!s.waApi) e.waApi = 'v.choose';
    }
    if (slide === 5) {
      if (!s.site) e.site = 'v.choose';
      if (s.site === 'yes' && !isUrl(s.siteUrl)) e.siteUrl = 'v.url';
      if (!s.agent) e.agent = 'v.choose';
    }
    if (slide === 6) {
      if (!s.appt) e.appt = 'v.choose';
      if (s.appt === 'yes') {
        if (!(s.apptSvc || []).length) e.apptSvc = 'v.svc';
        if (!(s.apptDays || []).length) e.apptDays = 'v.days';
        if (toMin(s.apptTo) <= toMin(s.apptFrom)) e.apptTo = 'v.hours';
      }
    }
    if (slide === 9) {
      if (!s.plan) e.plan = 'v.plan';
      if (!s.confirmed) e.confirmed = 'v.confirm';
    }
    return e;
  }

  // Profile completion counts only applicable mandatory business information.
  // Optional items (referral, Instagram, Facebook, Maps link, existing website, declining appointments) never lower it.
  function checklist(s) {
    var e = function (n, f) { return !errors(s, n)[f]; };
    var items = [
      ['cat', 2, !!s.cat && (s.cat !== 'other' || e(2, 'catOther'))],
      ['name', 2, e(2, 'name')],
      ['addr', 3, e(3, 'addrLine') && e(3, 'area')],
      ['city', 3, e(3, 'city') && e(3, 'stateName') && e(3, 'pin')],
      ['wa', 4, e(4, 'wa')],
      ['api', 4, e(4, 'waApi')],
      ['site', 5, !!s.site && (s.site !== 'yes' || e(5, 'siteUrl'))],
      ['agent', 5, e(5, 'agent')],
      ['appt', 6, !!s.appt && (s.appt !== 'yes' || (e(6, 'apptSvc') && e(6, 'apptDays') && e(6, 'apptTo')))]
    ];
    return items.map(function (x) { return { id: x[0], slide: x[1], ok: !!x[2] }; });
  }
  // An item only counts once its chapter has been reached (maxSlide), so a half-restored or pre-filled draft never reads 100% early.
  function completion(s) {
    var reached = s.maxSlide == null ? 99 : s.maxSlide;
    var c = checklist(s), ok = c.filter(function (x) { return x.ok && x.slide <= reached; }).length;
    return Math.round(ok / c.length * 100);
  }

  var api = { STATES: STATES, CODES: CODES, DAYS: DAYS, errors: errors, checklist: checklist, completion: completion, isUrl: isUrl, isMaps: isMaps, isIg: isIg, isFb: isFb, isRef: isRef, isPin: isPin, isPhone: isPhone, host: host };
  if (typeof module !== 'undefined') module.exports = api; else root.AIQR.rules = api;
})(typeof window !== 'undefined' ? window : globalThis);
