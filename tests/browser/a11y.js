// axe-core (WCAG 2.2 AA + best practice) on all nine steps, light and dark, desktop and phone. Needs: npm i axe-core (global or local).
const fs = require('fs'); const { ok, open, seed, finish } = require('./lib.js');
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
(async () => {
  const { browser, page: p, errors } = await open(); const found = new Set();
  await browser.close();
  for (const theme of ['light', 'dark']) for (const w of [1280, 390]) {
    const c = await open({ w }); await c.page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
    for (let n = 1; n <= 9; n++) {
      await seed(c.page, n); await c.page.waitForTimeout(3000); await c.page.evaluate(axeSrc);
      const r = await c.page.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] }));
      r.violations.forEach((v) => found.add(`${theme}/${w}/s${n} ${v.id} [${v.impact}] ${v.nodes[0].target.join(' ')}`));
    }
    await c.browser.close();
  }
  ok(!found.size, 'axe: no violations on 9 steps x 2 themes x 2 widths ' + [...found].slice(0, 5).join(' | '));
  process.exit(found.size ? 1 : 0);
})();
