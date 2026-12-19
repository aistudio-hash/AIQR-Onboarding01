// Document upload, support menu and video player with a TEST configuration (served in place of ob/config.js).
// Nothing here is a real endpoint: every request goes to a Playwright mock.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const W = +(process.env.W || 390), OUT = process.env.OUT || '';
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64');
(async () => {
  const b = await chromium.launch(), errs = [];
  const p = await b.newPage({ viewport: { width: W, height: 800 }, hasTouch: W < 900, isMobile: W < 900 });
  p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  const cfg = fs.readFileSync(path.join(__dirname, '../../ob/config.js'), 'utf8')
    .replace("upload: {\n      enabled: false, url: '',", "upload: {\n      enabled: true, url: '/mock-upload',")
    .replace("docs: [], maxMB: 5,", "docs: [{ id: 'gst', label: { en: 'GST certificate' }, required: true }, { id: 'shop', label: { en: 'Shop photo' }, hint: { en: 'Front of your shop' } }], maxMB: 1,")
    .replace("support: { phone: '', email: '', whatsapp: '', hours: null, callbackUrl: '',", "support: { phone: '+91 00000 00000', email: 'test@example.com', whatsapp: '', hours: { en: 'Test hours' }, callbackUrl: '/mock-callback',")
    .replace("video: { src: '',", "video: { src: 'test.mp4',");
  if (!/enabled: true/.test(cfg) || !/mock-callback/.test(cfg) || !/test\.mp4/.test(cfg)) throw new Error('test config not applied');
  await p.route('**/ob/config.js', r => r.fulfill({ contentType: 'application/javascript', body: cfg }));
  let uploads = 0, cb = null;
  await p.route('**/mock-upload', async r => { uploads++; await new Promise(x => setTimeout(x, 300)); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'f_' + uploads }) }); });
  await p.route('**/mock-callback', r => { cb = r.request().postDataJSON(); r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); });
  await p.route('**/test.mp4', r => r.fulfill({ status: 404, body: '' }));
  await p.goto('http://localhost:8123/index.html?lite=1');
  await p.evaluate(() => localStorage.setItem('aiqr_ob_v1', JSON.stringify({ v: 2, slide: 5, maxSlide: 5, act: 3, flow: 'subscribe', plan: 'startup', seen: {}, name: 'Sharma', cat: 'jewellery', custName: 'Priya', custPhone: '9876543210', address: '12 MG Road Pune 411038', docsLater: false, consent: true })));
  await p.reload(); await p.waitForTimeout(600); await p.click('#skipbtn').catch(() => {}); await p.waitForSelector('.f5-docs', { timeout: 8000 });
  const shot = async n => { if (OUT) await p.screenshot({ path: `${OUT}/${W}-${n}.png`, fullPage: false }); };
  console.log('rows:', await p.$$eval('.up', a => a.map(x => x.dataset.doc + ':' + x.dataset.state).join(',')), '| camera visible:', await p.$eval('.up-cam', e => getComputedStyle(e).display !== 'none'));
  // a required document is missing: Continue is blocked
  await p.click('#next'); await p.waitForTimeout(300);
  console.log('blocked without required doc:', await p.evaluate(() => AIQR.state.act === 3), '|', await p.$eval('.f5-docs', e => e.className));
  // wrong type and too big
  await p.setInputFiles('#up-gstf', { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  console.log('wrong type msg:', await p.$eval('[data-doc=gst] .up-msg', e => e.textContent));
  await p.setInputFiles('#up-gstf', { name: 'big.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(1.2 * 1048576, 1) });
  console.log('too big msg:', await p.$eval('[data-doc=gst] .up-msg', e => e.textContent), '| uploads so far:', uploads);
  // a good image: progress, then preview + remove / replace
  await p.setInputFiles('#up-gstf', { name: 'gst.png', mimeType: 'image/png', buffer: PNG });
  await p.waitForTimeout(80); console.log('during upload:', await p.$eval('[data-doc=gst]', e => e.dataset.state + ' bar=' + !!e.querySelector('[role=progressbar]')));
  await shot('up-progress');
  await p.waitForTimeout(700);
  console.log('after upload:', await p.$eval('[data-doc=gst]', e => e.dataset.state + ' | ' + e.innerText.replace(/\n+/g, ' | ')), '| state:', await p.evaluate(() => JSON.stringify(AIQR.state.docs)));
  await p.click('[data-doc=gst] .up-thumb'); await p.waitForSelector('dialog.up-sheet'); console.log('preview opens:', !!(await p.$('dialog.up-sheet img'))); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await p.setInputFiles('#up-shopf', { name: 'shop.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 test') }); await p.waitForTimeout(700);
  await shot('up-done');
  await p.click('[data-doc=shop] .up-act .btn.text'); await p.waitForTimeout(200);
  console.log('after remove:', await p.$eval('[data-doc=shop]', e => e.dataset.state), '| docs:', await p.evaluate(() => Object.keys(AIQR.state.docs).join(',')));
  console.log('draft holds no file content:', await p.evaluate(() => { const d = localStorage.getItem('aiqr_ob_v1'); return d.length < 6000 && !/base64|%PDF/.test(d); }));
  await p.click('#next'); await p.waitForTimeout(500); await p.click('#skipbtn').catch(() => {}); await p.waitForSelector('.f5-rv', { timeout: 8000 });
  console.log('continues with required doc:', await p.evaluate(() => AIQR.state.act === 4), '| review:', await p.$$eval('.f5-rv', a => a[3] && a[3].innerText.replace(/\n+/g, ' | ')));
  console.log('request documents:', await p.evaluate(() => JSON.stringify(AIQR.lead.build('subscribe', 'startup').errors) + ' ' + JSON.stringify((AIQR.lead.build('subscribe', 'startup').body || {}).whatsappApi)));
  // support menu with configured test contacts; callback is prefilled
  await p.evaluate(() => AIQR.openSupport()); await p.waitForTimeout(300);
  console.log('support options:', await p.$$eval('.sup-o', a => a.map(x => x.dataset.sup + (x.disabled ? '(off)' : '')).join(',')));
  await shot('sup-on');
  await p.click('[data-sup=callback]'); await p.waitForTimeout(200);
  console.log('callback prefill:', await p.inputValue('#cbn'), await p.inputValue('#cbp'));
  await p.click('.sup-f .btn.pri'); await p.waitForTimeout(500);
  console.log('callback sent:', JSON.stringify(cb), '|', await p.$eval('.sup-f .note', e => e.textContent));
  await p.keyboard.press('Escape');
  // video player with a source: custom controls, no autoplay, error handled
  await p.evaluate(() => AIQR.go(4)); await p.waitForTimeout(500); await p.click('#skipbtn').catch(() => {}); await p.waitForSelector('.vid', { timeout: 8000 });
  console.log('player:', await p.$eval('.vid', e => [!!e.querySelector('video'), e.querySelector('video').autoplay, e.querySelector('video').preload, e.querySelectorAll('.vid-bar button').length, !!e.querySelector('.vid-seek'), !!e.querySelector('.vid-vol')].join(',')));
  await p.$eval('.vid', e => e.scrollIntoView()); await shot('video');
  await p.click('.vid-big'); await p.waitForTimeout(800);
  console.log('after play on a missing file:', await p.$eval('.vid', e => e.querySelector('[data-state]').dataset.state + ' | ' + e.querySelector('.note').hidden));
  const real = errs.filter(e => !/test\.mp4|404|Failed to load resource/.test(e));
  console.log(real.join('\n') || 'NO ERRORS');
  await b.close();
})();
