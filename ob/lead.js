// Lead delivery for the trial and subscription requests, and the one place that decides what the page may truthfully say about it.
// States: sending, received (the server confirmed it), sent (the request left this device but the endpoint cannot confirm it),
// saved (no endpoint is connected, so it is only on this device), fail (the network refused it; kept on this device for retry).
// "active" is never produced here: only a server reply that says so can make a trial active.
(function () {
  var A = window.AIQR, L = window.AIQRLogic, R = A.rules, listeners = [], busy = false;
  var api = A.lead = { cur: null, on: function (f) { listeners.push(f); return function () { listeners = listeners.filter(function (x) { return x !== f; }); }; } };
  function emit() { listeners.slice().forEach(function (f) { f(api.cur); }); }

  function record(kind, planId) {
    var s = A.state, cat = s.cat === 'other' && s.catOther ? s.catOther : s.cat;
    var rec = L.buildLead({ shop: s.name, category: cat, lang: s.lang, choice: planId, owner: s.custName, city: s.city, phone: R.parsePhone(s.custPhone) || '' });
    rec.kind = kind; rec.consent = !!s.consent; return rec;
  }
  function queue(rec) { try { L.queueLead(localStorage, rec); return true; } catch (e) { return false; } }
  function finish(kind, planId, st, ref) {
    api.cur = { kind: kind, plan: planId, state: st, ref: ref || '' }; busy = false;
    if (kind === 'trial') A.set({ trialState: st, trialAt: new Date().toISOString(), trialRef: ref || '' });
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
        .then(function (j) { return finish(kind, planId, j && j.active === true ? 'active' : 'received', j && j.ref ? String(j.ref) : ''); },
          function () { queue(rec); return finish(kind, planId, 'fail'); });
    } else if (url) {
      api.pending = fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(rec) })
        .then(function () { return finish(kind, planId, 'sent'); }, function () { queue(rec); return finish(kind, planId, 'fail'); });
    } else { queue(rec); api.pending = Promise.resolve(finish(kind, planId, 'saved')); }
    return api.pending;
  };
  api.busy = function () { return busy; };
})();
