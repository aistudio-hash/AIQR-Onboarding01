// Validation and profile completion for the nine-step journey. Pure, no DOM. Messages are i18n keys, resolved by the UI.
(function (root) {
  var L = typeof module !== 'undefined' ? require('../../logic.js') : root.AIQRLogic;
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

  var API = ['yes', 'no', 'unsure'];
  // Documents marked required by the confirmed upload set-up (s.docsReq, filled in by the form from A.config.upload) must be uploaded,
  // unless the customer chose to provide them later. With uploads switched off, docsReq is empty and nothing is required.
  function missingDocs(s) {
    var req = Array.isArray(s.docsReq) ? s.docsReq : [], up = s.docs || {};
    if (!req.length || s.docsLater) return [];
    return req.filter(function (id) { return !(up[id] && up[id].id); });
  }

  // Errors for one page, as { fieldName: messageKey }. Optional fields only error when they are filled in wrongly.
  // Pages: 1 = business basics (category, name, phone), 2 = category step, 3 = business setup step, 5 or 8 = the onboarding form (step 8).
  function pick(e, keys) { return keys.reduce(function (o, k) { if (e[k]) o[k] = e[k]; return o; }, {}); }
  function errors(s, page) {
    if (page === 2) return pick(errors(s, 1), ['cat', 'catOther']);
    if (page === 3) return pick(errors(s, 1), ['name', 'custPhone']);
    if (page === 8) page = 5;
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
      if (has(s.apiStatus) && API.indexOf(s.apiStatus) === -1) e.apiStatus = 'v.apiStatus'; // optional: answer only where it applies
      var miss = missingDocs(s); if (miss.length) e.docs = 'v.docs';
      if (!s.consent) e.consent = 'v.consent';
    }
    return e;
  }

  // Profile completion: the share of the six mandatory details (category, business name, contact name, phone, address, consent) that are filled in.
  function checklist(s) {
    var e1 = errors(s, 1), e5 = errors(s, 5);
    return [
      ['cat', 2, !!s.cat && !e1.catOther], ['name', 3, !e1.name],
      ['contact', 8, !e5.custName], ['phone', 8, !e5.custPhone], ['address', 8, !e5.address], ['consent', 8, !e5.consent]
    ].map(function (x) { return { id: x[0], page: x[1], ok: !!x[2] }; });
  }
  function completion(s) {
    var all = checklist(s);
    return Math.round(all.filter(function (x) { return x.ok; }).length / all.length * 100);
  }

  // The activation request: one validated body for the Basic free trial and for Basic, Startup and Enterprise subscriptions.
  // opts: { plans: ['basic', 'startup', 'enterprise'], trialPlan: 'basic', trialDays: 15, prices: { basic: 5000, ... }, requestId, consentText }
  // Returns { errors, body }: body is null when anything required is missing or the plan does not fit the kind of request.
  function request(s, kind, planId, opts) {
    opts = opts || {};
    var e = errors(s, 5), plans = opts.plans || [], trim = function (v) { return String(v || '').trim(); };
    if (kind !== 'trial' && kind !== 'subscribe') e.kind = 'v.kind';
    if (plans.indexOf(planId) === -1) e.plan = 'v.plan';
    if (kind === 'trial' && planId !== opts.trialPlan) e.plan = 'v.plan'; // a free trial is only ever the trial plan (Basic)
    if (!opts.requestId) e.requestId = 'v.request';
    if (Object.keys(e).length) return { errors: e, body: null };
    var phone = parsePhone(s.custPhone), docs = s.docs || {};
    var body = {
      requestId: opts.requestId, kind: kind === 'trial' ? 'trial' : 'subscription', source: 'aiqr-onboarding', lang: s.lang || 'en',
      plan: kind === 'trial' ? { id: planId, trialDays: opts.trialDays } : { id: planId, billing: 'annual', priceINR: (opts.prices || {})[planId] },
      customer: { name: trim(s.custName), phone: phone },
      business: { name: L.cleanShopName(s.name), category: s.cat, categoryOther: s.cat === 'other' ? trim(s.catOther) : '', address: trim(s.address), mapsUrl: trim(s.maps) },
      digital: {
        social: s.noSocial ? { none: true } : { instagram: trim(s.ig), facebook: trim(s.fb), other: trim(s.links) ? trim(s.links).split(/[\s,]+/) : [] },
        whatsapp: s.waSame ? { sameAsPhone: true, number: phone } : { sameAsPhone: false, number: parsePhone(s.waNum) || '' },
        website: s.noSite ? '' : trim(s.site), noWebsite: !!s.noSite
      },
      whatsappApi: {
        status: s.apiStatus || '', documentsLater: !!s.docsLater || !(s.docsReq && s.docsReq.length) && !Object.keys(docs).length,
        documents: s.docsLater ? [] : Object.keys(docs).filter(function (k) { return docs[k] && docs[k].id; }).map(function (k) { return { type: k, id: docs[k].id, name: docs[k].name, size: docs[k].size, mime: docs[k].mime }; })
      },
      referralCode: trim(s.refCode),
      consent: { given: true, text: opts.consentText || '' },
      submittedAt: new Date().toISOString()
    };
    return { errors: {}, body: body };
  }

  var api = { errors: errors, checklist: checklist, completion: completion, parsePhone: parsePhone, isUrl: isUrl, isHandle: isHandle, missingDocs: missingDocs, request: request };
  if (typeof module !== 'undefined') module.exports = api; else root.AIQR.rules = api;
})(typeof window !== 'undefined' ? window : globalThis);
