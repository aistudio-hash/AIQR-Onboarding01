// End-to-end flow: pages 1-6, trial via header, subscribe via card. Usage: W=390 TH=light LANG=en MODE=none node flow.js
const { chromium } = require('playwright');
const W = +(process.env.W || 1280), H = W < 900 ? 844 : 800, TH = process.env.TH || 'light', LG = process.env.LANG2 || 'en', OUT = process.env.OUT || 'shots';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, reducedMotion: process.env.RM ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  p.on('response', r => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url()); });
  await p.addInitScript(([th, lg]) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('aiqr_ob_v1', JSON.stringify({ v: 2, theme: th, lang: lg })); sessionStorage.setItem('seeded', 1); } }, [TH, LG]);
  await p.goto('http://localhost:8123/index.html?lite=1'); await p.waitForTimeout(900);
  const shot = async (n) => { await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/${W}-${TH}-${LG}-${n}.png` }); };
  const ovf = async (n) => { const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) errs.push('OVERFLOW ' + n + ' ' + o); };
  const skip = async () => { const s = await p.$('#skipbtn'); if (s) { await s.click().catch(() => {}); await p.waitForTimeout(300); } };
  await skip();
  // page 1
  console.log('h1 text:', await p.$eval('.copy', e => e.innerText.split('\n')[0]));
  console.log('sub present:', !!(await p.$('.ch-1 .n1-sub')));
  await p.fill('input[name=name]', 'Sharma Jewellers');
  await p.click('.combo-in'); await p.fill('.combo-in', 'jewel'); await p.keyboard.press('Enter');
  await shot('p1'); await ovf('p1');
  await p.click('#next'); await p.waitForTimeout(600); await skip();
  // page 2
  console.log('p2 head:', await p.$eval('.own-h', e => e.innerText));
  const bb = await p.$eval('.pb1 .pb-b', e => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), getComputedStyle(e).fontSize]; }); console.log('bubble size', bb);
  await shot('p2'); await ovf('p2');
  await p.click('.pb3 .pb-b'); await p.waitForTimeout(600);
  console.log('popup:', await p.$eval('dialog.sheet', d => d.innerText.replace(/\n+/g, ' | ').slice(0, 300)));
  await shot('p2-pop');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  console.log('focus restored:', await p.evaluate(() => document.activeElement.closest('.pb3') !== null));
  await p.click('#next'); await p.waitForTimeout(600); await skip();
  // page 3
  console.log('cards:', await p.$$eval('.sc', a => a.map(x => x.dataset.k).join('')));
  await shot('p3'); await ovf('p3');
  for (const k of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) {
    await p.click(`.sc[data-k=${k}]`); await p.waitForTimeout(700);
    if (k === 'b' || k === 'g' || k === 'd') await shot('p3-' + k);
    await ovf('p3-' + k);
    const av = await p.$eval('.sd-avail', e => e.innerText.replace(/\n+/g, ' | ')); if (k === 'b') console.log('avail b:', av);
    await p.click('.sd-back'); await p.waitForTimeout(300);
    const f = await p.evaluate(() => document.activeElement.dataset.k); if (f !== k) errs.push('FOCUS back ' + k + ' ' + f);
  }
  await p.click('#next'); await p.waitForTimeout(600); await skip();
  // page 4
  console.log('video:', await p.$eval('.vid', e => e.innerText.replace(/\n+/g, ' | ')), '| autoplay els:', await p.$$eval('video[autoplay]', a => a.length));
  await p.click('.team .btn'); await p.waitForSelector('dialog.sup-sheet'); await p.waitForTimeout(300);
  console.log('support:', await p.$eval('dialog.sup-sheet', d => d.innerText.replace(/\n+/g, ' | ')), '| disabled:', await p.$$eval('.sup-o:disabled', a => a.length));
  await shot('sup'); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  console.log('focus back on team button:', await p.evaluate(() => document.activeElement.closest('.team') !== null));
  console.log('rows:', await p.$$eval('.ctab tbody tr', r => r.length), 'trial buttons:', await p.$$eval('[data-trial]', a => a.map(x => x.dataset.trial).join(',')), 'subs:', await p.$$eval('[data-sub]', a => a.length));
  console.log('trial row:', await p.$$eval('.ctab tbody tr:nth-child(2) td', a => a.map(x => x.innerText || x.querySelector('[aria-label]').getAttribute('aria-label')).join(' / ')));
  await shot('p4'); await ovf('p4');
  await p.evaluate(() => document.querySelector('.cmp-wrap').scrollIntoView()); await shot('p4-cmp');
  // subscribe Startup
  await p.click('[data-sub=startup]'); await p.waitForTimeout(700); await skip();
  console.log('p5 plan bar:', await p.$eval('.f5-plan', e => e.innerText.replace(/\n+/g, ' | ')));
  console.log('header trial on p5 sub:', !!(await p.$('.trialbtn')));
  await shot('p5a'); await ovf('p5a');
  await p.click('#next'); await p.waitForTimeout(400);
  console.log('errors shown:', await p.$$eval('.fld.err', a => a.map(x => x.dataset.f).join(',')));
  await p.fill('input[name=custName]', 'Priya Sharma'); await p.fill('input[name=custPhone]', '98765 43210');
  await p.click('#next'); await p.waitForTimeout(600); await skip();
  console.log('B prefilled name:', await p.inputValue('input[name=name]'), '| cat:', await p.inputValue('.combo-in'));
  await p.fill('textarea[name=address]', '12 MG Road, Kothrud, Pune 411038'); await shot('p5b'); await ovf('p5b');
  await p.click('#next'); await p.waitForTimeout(600); await skip();
  await p.check('input[name=waSame]'); await p.check('input[name=noSite]'); await shot('p5c'); await ovf('p5c');
  console.log('wa same:', await p.$eval('.f5-same', e => e.innerText), '| wa input hidden:', await p.$eval('[data-f=waNum]', e => e.hidden));
  await p.click('#next'); await p.waitForTimeout(600); await skip();
  await shot('p5d'); await ovf('p5d'); // WhatsApp API status is optional: continue without answering
  console.log('api optional, docs:', await p.$eval('.f5-docs', e => e.className + ' | ' + e.innerText.replace(/\n+/g, ' ').slice(0, 80)));
  await p.click('#next'); await p.waitForTimeout(600); await skip();
  await p.check('input[name=consent]'); await shot('p5e'); await ovf('p5e');
  console.log('send cta:', await p.$eval('#next', e => e.innerText));
  await p.click('#next'); await p.waitForTimeout(1200); console.log('after send', await p.evaluate(() => [AIQR.state.slide, AIQR.state.act, JSON.stringify(AIQR.rules.errors(AIQR.state, 5)), document.querySelector('.toast').textContent]));
  await p.waitForSelector('dialog.tm', { timeout: 8000 }); await p.waitForTimeout(600);
  console.log('p6 modal:', await p.$eval('dialog.tm', d => d.innerText.replace(/\n+/g, ' | ').slice(0, 400)));
  await shot('p6'); await ovf('p6');
  console.log('state:', await p.evaluate(() => JSON.stringify({ k: AIQR.state.reqKind, p: AIQR.state.reqPlan, s: AIQR.state.trialState })));
  console.log('queued:', await p.evaluate(() => JSON.parse(localStorage.getItem('aiqr_pending') || '[]').map(x => x.kind + ':' + x.plan.id + ':' + x.business.address + ':' + x.digital.whatsapp.number + ':' + (x.requestId || '').length).join(',')));
  // Close modal, header trial is gone on page 6; go back to 4 and use header trial
  await p.keyboard.press('Escape');
  await p.evaluate(() => AIQR.go(2)); await p.waitForTimeout(500);
  await p.click('.trialbtn'); await p.waitForTimeout(600); await skip();
  console.log('header trial ->', await p.evaluate(() => [AIQR.state.slide, AIQR.state.flow, AIQR.state.plan].join(',')), '|', await p.$eval('.f5-plan', e => e.innerText.replace(/\n+/g, ' | ')));
  console.log(errs.join('\n') || 'NO ERRORS');
  await b.close();
})();
