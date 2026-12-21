// The customer phone: every one of the 13 screens opens non-blank, uses the entered business, and simulates without side effects.
const { ok, open, seed, finish } = require('./lib.js');
(async () => {
  const { browser, page: p, errors } = await open();
  const dialled = []; await p.route(/^(tel:|whatsapp:|https:\/\/(wa\.me|api\.whatsapp))/, (r) => { dialled.push(r.request().url()); r.abort(); });
  await seed(p, 5, { items: ['Bridal makeup', 'Hair spa', 'Facial'], slide: 5 }); await p.waitForTimeout(500);
  const open_ = async (f) => { await p.locator(`.ph-col [data-feat="${f}"]`).click(); await p.waitForTimeout(250); };
  const back = async () => { await p.locator('.ph-col .ph-back').click(); await p.waitForTimeout(150); };
  const body = () => p.locator('.ph-col .ph-body').innerText();
  for (const f of await p.evaluate(() => AIQR.phone.FEATURES.map((x) => x[0]))) { await open_(f); ok((await body()).trim().length > 10, `screen "${f}" is not blank`); await back(); }
  await open_('catalogue'); ok((await body()).includes('Bridal makeup'), 'catalogue lists the entered products'); await back();
  await open_('whatsapp'); await p.fill('.ph-col .chat-in', 'what is the price?'); await p.press('.ph-col .chat-in', 'Enter'); await p.waitForTimeout(1800);
  ok(/what is the price/i.test(await body()) && /Simulated/.test(await body()), 'WhatsApp: message is sent and answered, marked simulated'); await back();
  await open_('call'); ok(/Ringing/.test(await body()) && /No real number/.test(await body()), 'Call Now rings (simulated)'); await p.waitForTimeout(2600); ok(/Connected/.test(await body()), 'call connects');
  await p.locator('.ph-col .call-end').click(); ok(/Call ended/.test(await body()), 'call ends'); await back();
  await open_('directions'); await p.locator('.ph-col .btn.pri').click(); await p.waitForTimeout(250); ok(/Route shown/.test(await body()), 'directions animate a route'); await back();
  await open_('feedback'); await p.locator('.ph-col .btn.pri').click(); ok(/pick a rating/i.test(await body()), 'feedback needs a rating'); await p.locator('.ph-col .star').nth(3).click(); await p.locator('.ph-col .btn.pri').click(); ok(/Thank you/.test(await body()), 'feedback thanks'); await back();
  await open_('coupon'); await p.locator('.ph-col .btn.pri').click(); ok(/Claimed/.test(await body()), 'coupon can be claimed (demo)'); await back();
  await open_('spin'); await p.locator('.ph-col .btn.pri').click(); await p.waitForTimeout(3800); ok(/Sample result|result/i.test(await body()), 'Spin the Wheel gives a sample result'); await back();
  await open_('scratch'); await p.locator('.ph-col .btn.pri').first().click(); await p.waitForTimeout(600); ok(/Sample result/.test(await body()), 'scratch card reveals'); await back();
  await open_('loyalty'); await p.locator('.ph-col .btn.pri').click(); await p.locator('.ph-col .btn.pri').click(); ok(/unlocked/i.test(await body()), 'loyalty points unlock a reward'); await back();
  await open_('booking'); await p.locator('.ph-col .btn.pri').click(); ok(/pick a time/i.test(await body()), 'booking needs a time'); await p.locator('.ph-col .bk-chip').last().click(); await p.locator('.ph-col .btn.pri').click(); ok(/demo only/i.test(await body()), 'booking confirmation says demo only'); await back();
  await open_('website'); await p.locator('.ph-col [data-k="services"]').click(); ok((await body()).includes('Hair spa'), 'website lists the products'); await back();
  await open_('agent'); await p.waitForTimeout(2800); ok((await body()).includes('Glow Studio'), 'AI agent greets with the business name'); await back();
  ok(!dialled.length, 'no real call or WhatsApp request was attempted ' + dialled.join(','));
  await p.setViewportSize({ width: 390, height: 800 }); await seed(p, 5); await p.locator('[data-pane="ph"]').click(); await p.locator('.ph-col [data-feat="coupon"]').click(); await p.waitForTimeout(500);
  ok(await p.locator('.phone-sheet .ph.big').count() === 1, 'phones: a tapped feature opens the larger phone view in a bottom sheet');
  await finish(browser, errors);
})();
