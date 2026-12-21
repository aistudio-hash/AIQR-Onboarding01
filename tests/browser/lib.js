// Shared helpers for the V4 browser tests. Run: node tests/browser/<file>.js  (needs Playwright; a11y.js also needs axe-core).
// BASE defaults to a local static server: `python3 -m http.server 8123` in the repository root.
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8123/index.html';
let failed = 0;
const ok = (c, m) => { if (!c) failed++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
// the unresolved-key and {placeholder} detector: rendered text must never contain an i18n key or a raw {var}
const UNRESOLVED = /\b(?:set|pr|sol|ph|scan|cmp6|st|hdr|cat|in|dn|form|pl|plans|f5|n[3-6]|pc|plan|cmp|v3|nav|sv|toast|demo|trial|qr|opt)\.[A-Za-z0-9_.]+|\bi\.[a-z]+\.[A-Za-z0-9]+|\{[a-zA-Z0-9]+\}/g;
async function open(opts = {}) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: opts.w || 1280, height: opts.h || 900 }, reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push('CONSOLE ' + m.text()));
  page.on('response', (r) => r.status() >= 400 && errors.push('HTTP' + r.status() + ' ' + r.url()));
  await page.goto(BASE); await page.waitForTimeout(400);
  return { browser, page, errors };
}
// jump to a step with a believable draft (bypasses the clicks; flow.js covers the clicks)
const seed = (page, n, patch) => page.evaluate(([n, patch]) => { AIQR.set(Object.assign({ cat: 'salon', name: 'Glow Studio', city: 'Pune', custPhone: '+919876543210', slide: n, maxSlide: n, plan: 'basic', flow: 'trial' }, patch || {})); AIQR.go(n); }, [n, patch || null]);
const finish = async (b, errors) => { ok(!errors.length, 'no console errors, failed requests or page errors' + (errors.length ? ': ' + errors.slice(0, 4).join(' | ') : '')); await b.close(); process.exit(failed ? 1 : 0); };
module.exports = { ok, open, seed, finish, UNRESOLVED, BASE };
