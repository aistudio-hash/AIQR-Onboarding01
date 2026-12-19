const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const out = [];
  // 1. Appointo and owner photo for every category
  for (const cat of ['jewellery','salon','cafe','restaurant','bakery','clothing','healthcare','pharmacy','realestate','automobile','carwash','electronics','grocery','education','fitness','other']) {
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
  // 2. request outcomes with a mocked endpoint
  for (const mode of ['ok', 'active', 'fail', 'http500']) {
    const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.route('**/mock-trial', r => mode === 'fail' ? r.abort() : r.fulfill({ status: mode === 'http500' ? 500 : 200, contentType: 'application/json', body: JSON.stringify(mode === 'active' ? { active: true, ref: 'R-1' } : { ok: true }) }));
    await p.goto('http://localhost:8123/index.html?lite=1');
    await p.evaluate(() => localStorage.setItem('aiqr_ob_v1', JSON.stringify({ v: 2, slide: 5, maxSlide: 5, act: 4, flow: 'trial', plan: 'basic', seen: {}, name: 'Sharma', cat: 'jewellery', custName: 'Priya', custPhone: '9876543210', address: '12 MG Road Pune 411038', apiStatus: 'no', consent: true })));
    await p.reload(); await p.waitForTimeout(800); await p.evaluate(() => { AIQR.config.trialUrl = '/mock-trial'; });
    let body = null; p.on('request', r => { if (r.url().endsWith('/mock-trial')) body = r.postDataJSON(); });
    await p.click('#next'); await p.click('#next').catch(() => {}); // double click must not send twice
    await p.waitForSelector('dialog.tm'); await p.waitForTimeout(1200);
    const r = await p.evaluate(() => ({ st: AIQR.state.trialState, title: document.querySelector('#tmT').textContent, stat: document.querySelector('.tm-st').textContent, confetti: document.querySelectorAll('.tm-fx i').length, q: JSON.parse(localStorage.getItem('aiqr_pending') || '[]').length }));
    console.log(mode, JSON.stringify(r), 'body keys:', body ? Object.keys(body).join(',') : '-', errs.join(';'));
    await p.close();
  }
  await b.close();
})();
