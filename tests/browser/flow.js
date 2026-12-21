// The customer journey by real clicks: intro -> category search -> setup validation -> problems popup -> solutions -> scan demo -> plans -> subscribe -> form -> completion.
const { ok, open, finish } = require('./lib.js');
(async () => {
  const { browser, page: p, errors } = await open();
  const hash = () => p.evaluate(() => location.hash);
  await p.click('text=Let’s Get Started'); await p.waitForTimeout(300); ok((await hash()) === '#/2', 'intro button goes to step 2');
  ok(!(await p.locator('h1').first().innerText()).includes('Discover how one smart QR'), 'removed subheading is not shown');
  await p.locator('input[type=search]').fill('dentist'); await p.waitForTimeout(300);
  await p.locator('label:has(input[name=cat][value=dental])').click(); ok((await p.evaluate(() => AIQR.state.cat)) === 'dental', 'search by synonym finds Dental clinic and selects it');
  await p.click('#next'); await p.waitForTimeout(300); ok((await hash()) === '#/3', 'category -> setup');
  await p.click('#next'); await p.waitForTimeout(300); ok((await hash()) === '#/3', 'setup cannot continue without a business name');
  await p.fill('input[name=name]', 'Smile Care'); await p.fill('input[name=city]', 'Pune'); await p.fill('input[name=custPhone]', '9876543210'); await p.waitForTimeout(150);
  ok((await p.locator('.sf-plate, .sf-name').first().innerText()).includes('Smile Care'), 'storefront preview shows the business name live');
  await p.click('#next'); await p.waitForTimeout(400); ok((await hash()) === '#/4', 'setup -> problems');
  await p.locator('.pcard').first().click(); await p.waitForTimeout(300);
  const pop = await p.locator('.pop').innerText(); ok(/Smile Care/.test(pop) && /BUSINESS IMPACT/i.test(pop) && /A FAMILIAR MOMENT/i.test(pop), 'problem popup: explanation, industry example, impact');
  await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok(await p.locator('.pop').count() === 0, 'popup closes with Escape');
  await p.click('#next'); await p.waitForTimeout(400); ok((await hash()) === '#/5', 'users can continue without opening every problem');
  const ids = await p.evaluate(() => AIQR.solutions.LIST.map((s) => s.id));
  let all = true;
  for (const id of ids) { await p.locator(`[data-sol="${id}"]`).click(); await p.waitForTimeout(100); if (!(await p.locator('#sdT').innerText().catch(() => ''))) all = false; await p.locator('text=Back to Solutions').first().click(); await p.waitForTimeout(80); }
  ok(all && ids.length === 16, 'all 16 solution cards open a detail view and return');
  await p.click('#next'); await p.waitForTimeout(400); ok((await hash()) === '#/6', 'solutions -> compare');
  await p.click('#scanBtn'); await p.waitForTimeout(2600);
  ok(await p.locator('.phone-sheet .ph').count() === 1 && (await p.locator('.phone-sheet').innerText()).includes('Smile Care'), 'Scan QR opens the personalised profile');
  await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  await p.click('#next'); await p.waitForTimeout(400); ok((await hash()) === '#/7', 'compare -> plans');
  ok(await p.locator('[data-trial]').count() === 2 && await p.locator('#startTrial').count() === 1, 'one header Start Free Trial and one shared button below the plans');
  ok(await p.locator('.plan .btn.sec').count() === 3, 'one Subscribe button per plan');
  await p.locator('.plan .btn.sec').nth(1).click(); await p.waitForTimeout(400);
  ok((await hash()) === '#/8' && (await p.evaluate(() => AIQR.state.plan + '/' + AIQR.state.flow)) === 'startup/subscribe', 'Subscribe on Startup opens the form for that plan');
  ok(await p.locator('[data-trial]').count() === 0, 'trial shortcut is hidden on the form');
  // form: personal prefilled, never asked twice
  ok((await p.inputValue('input[name=custPhone]')).includes('9876543210'), 'phone is prefilled from step 3');
  await p.fill('input[name=custName]', 'Ravi Sharma'); await p.click('#next'); await p.waitForTimeout(300);
  ok(await p.locator('input[name=name]').count() === 0, 'business name is not asked again (summary + edit instead)');
  await p.fill('textarea[name=address]', '12 MG Road, Kothrud, Pune 411038'); await p.click('#next'); await p.waitForTimeout(300);
  await p.click('#next'); await p.waitForTimeout(300); await p.click('#next'); await p.waitForTimeout(300);
  ok(/Send Request/.test(await p.locator('#next').innerText()), 'review step offers the final send');
  await p.click('#next'); await p.waitForTimeout(300); ok((await hash()) === '#/8', 'cannot send without consent');
  await p.check('[name=consent]'); await p.click('#next'); await p.waitForTimeout(2600);
  ok((await hash()) === '#/9', 'form -> completion');
  const txt = await p.locator('.page').innerText();
  ok(/Smile Care/.test(txt) && /Startup/.test(txt), 'completion names the business and plan');
  ok(/not sent|saved on this device|demo build/i.test(txt) && !/is now active|payment (received|successful)|order #/i.test(txt), 'completion is truthful: no active trial, payment or order is claimed');
  ok(await p.locator('text=Download summary').count() === 1, 'summary download is offered');
  // back button + resume
  await p.goBack(); await p.waitForTimeout(300);
  await p.reload(); await p.waitForTimeout(500);
  ok(/Welcome back|resume|continue/i.test(await p.locator('body').innerText()) || (await p.evaluate(() => AIQR.state.name)) === 'Smile Care', 'draft is restored after reload');
  await finish(browser, errors);
})();
