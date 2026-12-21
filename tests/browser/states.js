// Activation request states against MOCKED endpoints (nothing real is contacted): received, active, duplicate, server error, validation error, timeout,
// separate trial and subscription endpoints, one request per click, and the body/headers contract. The page must never claim more than the server said.
const { ok, open, seed, finish } = require('./lib.js');
const SEND = async (p, kind, plan) => {
  await seed(p, 8, { act: 4, custName: 'Ravi Sharma', address: '12 MG Road, Kothrud, Pune 411038', consent: true, plan, flow: kind });
  await p.waitForTimeout(300); await p.click('#next'); await p.waitForTimeout(1500);
};
(async () => {
  const { browser, page: p, errors } = await open(); const calls = [];
  await p.evaluate(() => { AIQR.config.activation = { trialUrl: 'https://api.test/trial', subscribeUrl: 'https://api.test/subscribe', url: '', timeoutMs: 1500, leadSinkUrl: '' }; });
  let reply = { status: 200, body: { status: 'received', ref: 'REF-1' } }, delay = 0;
  await p.route('https://api.test/**', async (r) => { const q = r.request(); calls.push({ url: q.url(), body: JSON.parse(q.postData() || '{}'), key: q.headers()['idempotency-key'] }); if (delay) await new Promise((x) => setTimeout(x, delay)); r.fulfill({ status: reply.status, contentType: 'application/json', body: JSON.stringify(reply.body) }); });
  const text = () => p.locator('.page').innerText();

  await SEND(p, 'trial', 'basic');
  ok(calls.length === 1 && calls[0].url.endsWith('/trial') && calls[0].body.kind === 'trial' && calls[0].body.plan.id === 'basic' && calls[0].body.plan.trialDays === 15, 'trial goes to the trial endpoint as Basic, 15 days');
  ok(calls[0].key === calls[0].body.requestId, 'Idempotency-Key equals the requestId'); ok(!/password|otp|token/i.test(JSON.stringify(calls[0].body)), 'the body carries no secrets');
  ok(/REF-1/.test(await text()) && !/is now active|activated/i.test(await text()), 'received: shows the server reference, does not claim an active trial');

  calls.length = 0; await SEND(p, 'subscribe', 'startup');
  ok(calls.length === 1 && calls[0].url.endsWith('/subscribe') && calls[0].body.kind === 'subscription' && calls[0].body.plan.priceINR === 10000, 'subscription goes to its own endpoint with the plan price');

  reply = { status: 200, body: { status: 'active', ref: 'A-9' } }; calls.length = 0; await SEND(p, 'trial', 'basic');
  ok(/active/i.test(await text()), 'active is shown only because the server said active');

  reply = { status: 409, body: { duplicate: true } }; calls.length = 0; await SEND(p, 'subscribe', 'enterprise');
  ok(!/not sent/i.test(await text()), '409 duplicate is treated as already received');

  for (const [status, name] of [[500, 'server error'], [422, 'validation error']]) {
    reply = { status, body: { error: 'x' } }; calls.length = 0; await SEND(p, 'trial', 'basic');
    ok(/not sent|try again|saved on this device/i.test(await text()) && !/received/i.test(await text().then((t) => t.replace(/not received/i, ''))), `${name}: truthful failure, details kept on the device`);
  }
  reply = { status: 200, body: { status: 'received' } }; delay = 4000; calls.length = 0; await SEND(p, 'trial', 'basic'); await p.waitForTimeout(1500);
  ok(/not sent|try again|saved on this device/i.test(await text()), 'timeout: truthful failure'); delay = 0;

  // one request per click
  calls.length = 0; await seed(p, 8, { act: 4, custName: 'Ravi', address: '12 MG Road, Kothrud, Pune 411038', consent: true, plan: 'basic', flow: 'trial' }); await p.waitForTimeout(300);
  await p.locator('#next').dblclick(); await p.waitForTimeout(1500); ok(calls.length === 1, 'double click sends exactly one request');
  await finish(browser, errors.filter((e) => !/HTTP(500|422|409)|Failed to load resource/.test(e)));
})();
