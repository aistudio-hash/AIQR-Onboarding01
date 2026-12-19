// Lead delivery for the trial and subscription requests, and the one place that decides what the page may truthfully say about it.
// States: sending, received (the server confirmed it), sent (the request left this device but the endpoint cannot confirm it),
// saved (no endpoint is connected, so it is only on this device), fail (the network refused it; kept on this device for retry).
// "active" is never produced here: only a server reply that says so can make a trial active.
(function () {
  var A = window.AIQR, L = window.AIQRLogic, R = A.rules, listeners = [], busy = false;
  var api = A.lead = { cur: null, on: function (f) { listeners.push(f); return function () { listeners = listeners.filter(function (x) { return x !== f; }); }; } };
  function emit() { listeners.slice().forEach(function (f) { f(api.cur); }); }

  function record(kind, planId) {
    var s = A.state, cat = s.cat === 'other' && s.catOther ? s.catOther : s.cat, phone = R.parsePhone(s.custPhone) || '';
    var rec = L.buildLead({ shop: s.name, category: cat, lang: s.lang, choice: planId, owner: s.custName, city: s.city, phone: phone });
    rec.kind = kind; rec.consent = !!s.consent;
    if (kind === 'trial') rec.trialDays = A.pricing.byId(planId).freeTrialDays;
    // the onboarding form (answers only; never documents, passwords, OTPs or tokens)
    rec.refCode = String(s.refCode || '').trim(); rec.address = String(s.address || '').trim(); rec.maps = String(s.maps || '').trim();
    rec.social = s.noSocial ? { none: true } : { instagram: String(s.ig || '').trim(), facebook: String(s.fb || '').trim(), other: String(s.links || '').trim() };
    rec.whatsapp = s.waSame ? phone : (R.parsePhone(s.waNum) || '');
    rec.website = s.noSite ? '' : String(s.site || '').trim(); rec.noWebsite = !!s.noSite;
    rec.whatsappApi = s.apiStatus || ''; rec.docsLater = !!s.docsLater || !(A.config.upload && A.config.upload.url);
    return rec;
  }
  // Documents go only to a configured upload endpoint (A.config.upload.url), after the request itself was accepted. Contract to confirm.
  function uploadDocs(kind, planId, ref) {
    var up = A.config.upload || {}, files = A.docFiles || {}, ids = Object.keys(files);
    if (!up.url || A.state.docsLater || !ids.length) return Promise.resolve('none');
    var fd = new FormData(); fd.append('kind', kind); fd.append('plan', planId); fd.append('ref', ref || ''); fd.append('phone', R.parsePhone(A.state.custPhone) || '');
    ids.forEach(function (id) { fd.append(id, files[id], files[id].name); });
    return fetch(up.url, { method: 'POST', body: fd }).then(function (r) { return r.ok ? 'ok' : 'fail'; }, function () { return 'fail'; });
  }
  function queue(rec) { try { L.queueLead(localStorage, rec); return true; } catch (e) { return false; } }
  function finish(kind, planId, st, ref) {
    api.cur = { kind: kind, plan: planId, state: st, ref: ref || '' }; busy = false;
    A.set({ trialState: st, trialAt: new Date().toISOString(), trialRef: ref || '', reqKind: kind === 'trial' ? 'trial' : 'subscribe', reqPlan: planId });
    emit(); return api.cur;
  }
  // kind: 'trial' | 'subscribe'. Resolves to { state, ref }. One request at a time: a second call while one is in flight returns the same promise.
  api.submit = function (kind, planId) {
    if (busy && api.pending) return api.pending;
    busy = true; api.cur = { kind: kind, plan: planId, state: 'sending', ref: '' }; emit();
    var rec = record(kind, planId), conf = A.config.trialUrl, url = window.CONFIG && window.CONFIG.saveUrl;
    if (conf) {
      api.pending = fetch(conf, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rec) })
        .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json().catch(function () { return {}; }); })
        .then(function (j) {
          var ref = j && j.ref ? String(j.ref) : '', st = j && j.active === true ? 'active' : 'received';
          return uploadDocs(kind, planId, ref).then(function (u) { var c = finish(kind, planId, st, ref); c.docs = u; return c; });
        },
          function () { queue(rec); return finish(kind, planId, 'fail'); });
    } else if (url) {
      api.pending = fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(rec) })
        .then(function () { return finish(kind, planId, 'sent'); }, function () { queue(rec); return finish(kind, planId, 'fail'); });
    } else { queue(rec); api.pending = Promise.resolve(finish(kind, planId, 'saved')); }
    return api.pending;
  };
  api.busy = function () { return busy; };
})();
