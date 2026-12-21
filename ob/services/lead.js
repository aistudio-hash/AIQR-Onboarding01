// Trial and subscription activation: the one place that sends a request and decides what the page may truthfully say about it.
// Two separate workflows: 'trial' (Basic, 15-day free trial) goes to activation.trialUrl, 'subscribe' (Basic, Startup or Enterprise,
// paid yearly) goes to activation.subscribeUrl; activation.url is the shared fallback. The endpoints are not supplied yet (ob/config.js).
// States: sending; received (the server accepted the request); active (only when the server's reply says so); sent (left this device
// through a lead sink that cannot confirm); saved (no endpoint connected, kept on this device); fail (refused or no answer, kept on this
// device for retry). Each request carries a requestId (also sent as the Idempotency-Key header) that stays the same on every retry of the
// same plan and kind, so the server can ignore duplicates. Only one request can be in flight at a time.
(function () {
  var A = window.AIQR, L = window.AIQRLogic, R = A.rules, P = A.pricing, listeners = [], busy = false;
  var api = A.lead = { cur: null, pending: null, on: function (f) { listeners.push(f); return function () { listeners = listeners.filter(function (x) { return x !== f; }); }; } };
  function emit() { listeners.slice().forEach(function (f) { f(api.cur); }); }
  function cfg() { return A.config.activation || {}; }

  // HTTPS only, or a path on this site, or http://localhost while testing. Anything else is refused rather than sent.
  api.safeUrl = function (u) {
    u = String(u || '').trim(); if (!u) return '';
    if (/^\/[^/]/.test(u)) return u;
    try { var x = new URL(u); if (x.protocol === 'https:' || (x.protocol === 'http:' && /^(localhost|127\.0\.0\.1)$/.test(x.hostname))) return x.href; } catch (e) {}
    return '';
  };
  api.endpoint = function (kind) { var c = cfg(); return api.safeUrl(kind === 'trial' ? c.trialUrl || c.url : c.subscribeUrl || c.url); };
  api.configured = function (kind) { return !!api.endpoint(kind); };

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(b) : b.forEach(function (x, i) { b[i] = Math.random() * 256; });
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    return Array.prototype.map.call(b, function (x, i) { return ([4, 6, 8, 10].indexOf(i) !== -1 ? '-' : '') + (x + 256).toString(16).slice(1); }).join('');
  }
  // the same id for every retry of the same kind and plan; a new one when the customer switches plan or kind
  function requestId(kind, planId) {
    var key = kind + ':' + planId;
    if (A.state.reqKey !== key || !A.state.reqId) A.set({ reqId: uuid(), reqKey: key }, true);
    return A.state.reqId;
  }
  api.requestId = requestId;
  api.build = function (kind, planId) {
    return R.request(A.state, kind, planId, {
      plans: P.PLANS.map(function (p) { return p.id; }), trialPlan: P.TRIAL_PLAN, trialDays: P.trialDays(),
      prices: P.PLANS.reduce(function (o, p) { o[p.id] = p.price; return o; }, {}), requestId: requestId(kind, planId),
      consentText: (A.strings.en || {})[kind === 'trial' ? 'f5.consent.trial' : 'f5.consent.sub'] || ''
    });
  };

  // keep one copy per requestId on this device (a retry replaces the earlier copy instead of adding a second one)
  function queue(body) {
    try { var list = L.takePending(localStorage).filter(function (x) { return !x || x.requestId !== body.requestId; }); list.push(body); list.forEach(function (x) { L.queueLead(localStorage, x); }); return true; } catch (e) { return false; }
  }
  function finish(kind, planId, st, ref, reason) {
    api.cur = { kind: kind, plan: planId, state: st, ref: ref || '', reason: reason || '' }; busy = false; api.pending = null;
    A.set({ trialState: st, trialAt: new Date().toISOString(), trialRef: ref || '', reqKind: kind, reqPlan: planId });
    emit(); return api.cur;
  }
  // Read the server's answer. Proposed contract (to be confirmed): 2xx JSON { status: 'received' | 'active', ref?: string }.
  // 409 with { duplicate: true } means this requestId was already accepted. Anything else is a failure.
  function readReply(r) {
    return r.json().catch(function () { return {}; }).then(function (j) {
      j = j || {};
      if (r.ok || (r.status === 409 && j.duplicate === true)) return { state: j.status === 'active' || j.active === true ? 'active' : 'received', ref: j.ref ? String(j.ref).slice(0, 64) : '' };
      throw { reason: r.status >= 400 && r.status < 500 ? 'rejected' : 'server', status: r.status };
    });
  }

  // kind: 'trial' | 'subscribe'. Resolves to the final { state, ref }. A second call while one is in flight returns the same promise.
  api.submit = function (kind, planId) {
    if (busy && api.pending) return api.pending;
    var built = api.build(kind, planId);
    if (!built.body) return Promise.resolve({ kind: kind, plan: planId, state: 'invalid', errors: built.errors });
    busy = true; api.cur = { kind: kind, plan: planId, state: 'sending', ref: '' }; emit();
    var body = built.body, url = api.endpoint(kind), sink = api.safeUrl(cfg().leadSinkUrl);
    if (url) {
      var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, cfg().timeoutMs || 20000);
      api.pending = fetch(url, {
        method: 'POST', credentials: 'omit', cache: 'no-store', referrerPolicy: 'strict-origin-when-cross-origin', signal: ctl ? ctl.signal : undefined,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'Idempotency-Key': body.requestId }, body: JSON.stringify(body)
      }).then(readReply)
        .then(function (x) { clearTimeout(tm); return finish(kind, planId, x.state, x.ref); },
          function (err) { clearTimeout(tm); queue(body); return finish(kind, planId, 'fail', '', (err && err.reason) || (err && err.name === 'AbortError' ? 'timeout' : 'network')); });
    } else if (sink) { // a lead sink (for example a sheet script) answers opaquely, so this can never claim more than "sent"
      api.pending = fetch(sink, { method: 'POST', mode: 'no-cors', credentials: 'omit', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body) })
        .then(function () { return finish(kind, planId, 'sent'); }, function () { queue(body); return finish(kind, planId, 'fail', '', 'network'); });
    } else { queue(body); api.pending = Promise.resolve(finish(kind, planId, 'saved')); }
    return api.pending;
  };
  api.busy = function () { return busy; };
})();
