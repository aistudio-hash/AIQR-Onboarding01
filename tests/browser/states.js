const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const out = [];
  // 1. Appointo and owner photo for every category
  if (process.env.CATS !== '0') for (const cat of ['jewellery','salon','cafe','restaurant','bakery','clothing','healthcare','pharmacy','realestate','automobile','carwash','electronics','grocery','education','fitness','other']) {
    const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8123/index.html?lite=1');
    await p.evaluate(c => localStorage.setItem('aiqr_ob_v1', JSON.stringify({ v: 2, slide: 3, maxSlide: 3, seen: { '3.0': 1 }, name: 'Test', cat: c, solOpen: 'g' })), cat);
    await p.reload(); await p.waitForTimeout(1200);
    const svc = await p.$eval('.sd-demo', e => e.innerText.replace(/\s+/g, ' ').slice(0, 90)).catch(() => 'NO DEMO');
    await p.evaluate(() => AIQR.go(2)); await p.waitForTimeout(900);
    const img = await p.$eval('.frame.owner img', i => i.getAttribute('src').split('/').pop()).catch(() => 'none');
    out.push(`${cat.padEnd(11)} owner=${img.padEnd(24)} appointo: ${svc} ${errs.join(';')}`); await p.close();
  }
  console.log(out.join('\n'));
  // 2. request outcomes with mocked endpoints: trial and subscription go to separate endpoints with the right plan
  const SEED = { v: 2, slide: 5, maxSlide: 5, act: 4, seen: {}, name: 'Sharma', cat: 'jewellery', custName: 'Priya', custPhone: '9876543210', address: '12 MG Road Pune 411038', consent: true };
  const cases = [['trial', 'basic', 'ok'], ['trial', 'basic', 'active'], ['subscribe', 'basic', 'ok'], ['subscribe', 'startup', 'ok'], ['subscribe', 'enterprise', 'active'],
    ['trial', 'basic', 'fail'], ['trial', 'basic', 'http500'], ['subscribe', 'startup', 'http422'], ['subscribe', 'startup', 'dup409'], ['trial', 'basic', 'timeout']];
  for (const [flow, plan, mode] of cases) {
    const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    const hits = { trial: [], sub: [] };
    await p.route('**/mock-*', async r => {
      const which = r.request().url().endsWith('/mock-trial') ? 'trial' : 'sub'; hits[which].push({ body: r.request().postDataJSON(), key: r.request().headers()['idempotency-key'] });
      if (mode === 'fail') return r.abort();
      if (mode === 'timeout') { await new Promise(x => setTimeout(x, 2500)); return r.abort().catch(() => {}); }
      const st = { http500: 500, http422: 422, dup409: 409 }[mode] || 200;
      r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(mode === 'active' ? { status: 'active', ref: 'R-1' } : mode === 'dup409' ? { duplicate: true, ref: 'R-0' } : st === 200 ? { status: 'received' } : { error: 'x' }) });
    });
    await p.goto('http://localhost:8123/index.html?lite=1');
    await p.evaluate(x => localStorage.setItem('aiqr_ob_v1', JSON.stringify(x)), { ...SEED, flow, plan });
    await p.reload(); await p.waitForTimeout(800);
    await p.evaluate(() => { AIQR.config.activation = { trialUrl: '/mock-trial', subscribeUrl: '/mock-sub', timeoutMs: 1000 }; });
    await p.click('#next'); await p.click('#next', { timeout: 400 }).catch(() => {}); // double click must not send twice
    await p.waitForSelector('dialog.tm'); await p.waitForTimeout(mode === 'timeout' ? 2000 : 1000);
    const r = await p.evaluate(() => ({ st: AIQR.state.trialState, stat: document.querySelector('.tm-st').textContent, confetti: document.querySelectorAll('.tm-fx i').length, q: JSON.parse(localStorage.getItem('aiqr_pending') || '[]').length }));
    const h = flow === 'trial' ? hits.trial : hits.sub, other = flow === 'trial' ? hits.sub : hits.trial, body = h[0] && h[0].body;
    let retry = '';
    if (r.st === 'fail') { // retry from the finish page re-uses the same request id
      await p.click('.tm-a .btn.pri'); await p.waitForTimeout(mode === 'timeout' ? 1600 : 600);
      retry = ' retry same key: ' + (h.length === 2 && h[0].key === h[1].key && h[1].body.requestId === h[0].key);
    }
    console.log(flow.padEnd(9), plan.padEnd(10), mode.padEnd(8), JSON.stringify(r), '| sent:', h.length, 'other endpoint:', other.length,
      '| plan:', body ? JSON.stringify(body.plan) + ' kind=' + body.kind : '-', '| key=id:', body ? h[0].key === body.requestId : '-', retry, errs.join(';'));
    await p.close();
  }
  // 3. no endpoint: honest "saved on this device"; http:// endpoints are refused
  { const p = await b.newPage(); await p.goto('http://localhost:8123/index.html?lite=1');
    console.log('safeUrl:', await p.evaluate(() => ['http://evil.example/x', 'https://api.example.in/v1', '/api/x', 'javascript:alert(1)', 'http://localhost:9/x'].map(u => AIQR.lead.safeUrl(u) || 'refused').join(' | ')));
    await p.close(); }
  await b.close();
})();
