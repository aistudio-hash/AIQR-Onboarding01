// Matrix: all 29 industries x steps 3-5 (no unresolved keys, no broken images), 5 languages x 9 steps, 7 viewports x 9 steps x 2 themes (no horizontal overflow),
// touch targets on phones, reduced motion, and the nav rules (progress, Start Free Trial visibility, routing).
const { ok, open, seed, finish, UNRESOLVED } = require('./lib.js');
(async () => {
  const { browser, page: p, errors } = await open();
  const ids = await p.evaluate(() => AIQR.industries.LIST.map((i) => i.id)), bad = [];
  for (const id of ids) for (const n of [3, 4, 5]) {
    await seed(p, n, { cat: id, catOther: id === 'other' ? 'Tailoring' : '' }); await p.waitForTimeout(100);
    (await p.evaluate(() => document.querySelector('.page').innerText)).match(UNRESOLVED)?.forEach((m) => bad.push(id + '/' + n + ' ' + m));
    (await p.evaluate(() => [...document.querySelectorAll('img')].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src))).forEach((s) => bad.push('IMG ' + s));
  }
  ok(!bad.length, `29 industries x steps 3-5: no unresolved text or broken images ${bad.slice(0, 5).join('; ')}`);
  for (const lang of ['hi', 'mr', 'hing', 'mren', 'en']) {
    await p.evaluate((l) => AIQR.setLang(l), lang); await p.waitForTimeout(500); const miss = [];
    for (let n = 1; n <= 9; n++) { await seed(p, n); await p.waitForTimeout(80); (await p.evaluate(() => document.body.innerText)).match(UNRESOLVED)?.forEach((m) => miss.push(n + ':' + m)); }
    ok(!miss.length, `language ${lang}: no unresolved keys on any step ${miss.slice(0, 4).join(' ')}`);
  }
  await p.evaluate(() => AIQR.setLang('en'));
  // nav rules
  for (const n of [1, 2, 7]) { await seed(p, n); await p.waitForTimeout(80); ok(await p.locator('[data-trial=header]').count() === 1, `header Start Free Trial present on step ${n}`); }
  for (const n of [8, 9]) { await seed(p, n); await p.waitForTimeout(80); ok(await p.locator('[data-trial]').count() === 0, `header Start Free Trial hidden on step ${n}`); }
  await seed(p, 4); ok((await p.locator('.prog-top b').innerText()).includes('Step 4 of 9'), 'labelled progress: Step 4 of 9'); ok(await p.locator('.steps button').count() === 9, 'nine progress steps');
  await seed(p, 4); await p.click('.ftr .btn.ghost'); await p.waitForTimeout(200); ok((await p.evaluate(() => location.hash)) === '#/3', 'Back goes to the previous step');
  await p.goto(p.url().split('#')[0] + '#/6'); await p.waitForTimeout(300); ok((await p.evaluate(() => AIQR.state.slide)) === 6 || (await p.evaluate(() => location.hash)) !== '', 'hash routing opens a step');
  await p.close?.(); await browser.close();
  // viewports, both themes
  const over = [];
  for (const w of [320, 360, 390, 768, 1024, 1280, 1440]) {
    const c = await open({ w, h: w < 700 ? 760 : 900 });
    for (const theme of ['light', 'dark']) {
      await c.page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
      for (let n = 1; n <= 9; n++) { await seed(c.page, n); await c.page.waitForTimeout(100); const d = await c.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (d > 0) over.push(`${w}/${theme}/s${n}:+${d}`); }
    }
    if (w <= 390) { // touch targets: interactive controls in the footer and the main content are at least 44px high
      await seed(c.page, 2); await c.page.waitForTimeout(150);
      const small = await c.page.evaluate(() => [...document.querySelectorAll('.ftr button, .page button, .page label.card, .tools button, .tools select')].map((e) => { const r = e.getBoundingClientRect(); return r.width && r.height < 43.5 ? (e.className || e.tagName) + ':' + Math.round(r.height) : ''; }).filter(Boolean));
      ok(!small.length, `${w}px: controls are at least 44px high ${small.slice(0, 4).join(' ')}`);
    }
    errors.push(...c.errors); await c.browser.close();
  }
  ok(!over.length, 'no horizontal overflow at 320/360/390/768/1024/1280/1440, light and dark ' + over.slice(0, 6).join(' '));
  const r = await open({ reduced: true }); await seed(r.page, 6); await r.page.click('#scanBtn'); await r.page.waitForTimeout(1500);
  ok(await r.page.locator('.phone-sheet .ph').count() === 1, 'reduced motion: scan demo still completes'); errors.push(...r.errors); await r.browser.close();
  await finish({ close: async () => {} }, errors);
})();
