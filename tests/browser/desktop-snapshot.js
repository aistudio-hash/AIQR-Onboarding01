// Desktop snapshot: dump element rects + screenshot for every view. node snap.js <outdir> [widths]
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2], WS = (process.argv[3] || '900,1024,1280,1440').split(',').map(Number);
const VIEWS = [[1, 0], [2, 0, 'pop'], [3, 0], ...'abcdefg'.split('').map(k => [3, 0, 'sol', k]), [4, 0], [5, 0], [5, 1], [5, 2], [5, 3], [5, 4], [6, 0], [4, 0, 'sup']];
(async () => {
  const b = await chromium.launch(); fs.mkdirSync(OUT, { recursive: true });
  for (const W of WS) for (const TH of ['light', 'dark']) {
    const ctx = await b.newContext({ viewport: { width: W, height: 820 }, reducedMotion: 'reduce' }); const p = await ctx.newPage();
    for (const [s, act, kind, k] of VIEWS) {
      const st = { v: 2, theme: TH, lang: 'en', slide: s, maxSlide: s, act, seen: { '1.0': 1, '2.0': 1, '3.0': 1, '4.0': 1, '5.0': 1, '5.1': 1, '5.2': 1, '5.3': 1, '5.4': 1, '6.0': 1 }, name: 'Sharma Jewellers', cat: 'jewellery', custName: 'Priya Sharma', custPhone: '9876543210', address: '12 MG Road, Kothrud, Pune 411038', apiStatus: 'no', flow: s === 5 && act % 2 ? 'subscribe' : 'trial', plan: s === 5 && act % 2 ? 'enterprise' : 'basic', solOpen: kind === 'sol' ? k : '', trialState: 'saved', reqKind: 'trial', reqPlan: 'basic' };
      await p.goto('about:blank'); await p.goto('http://localhost:8123/index.html?lite=1');
      await p.evaluate(x => localStorage.setItem('aiqr_ob_v1', JSON.stringify(x)), st); await p.reload();
      await p.waitForTimeout(s === 6 || kind === 'sol' ? 1400 : 900);
      await p.evaluate(() => { const w = document.querySelector('.welcome'); if (w) w.remove(); });
      if (kind === 'pop') { await p.click('.pb5 .pb-b'); await p.waitForTimeout(600); }
      if (kind === 'sup') { await p.evaluate(() => AIQR.openSupport()); await p.waitForTimeout(500); }
      const rects = await p.evaluate(() => { const o = []; document.querySelectorAll('body *').forEach((e, i) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); o.push([e.tagName + '.' + (e.className && e.className.baseVal === undefined ? e.className : '') , Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height), cs.display === 'none' ? 0 : 1, cs.fontSize, cs.color, cs.backgroundColor]); }); return o; });
      const tag = `${W}-${TH}-p${s}.${act}${k ? k : ''}${kind === 'pop' || kind === 'sup' ? kind : ''}`;
      fs.writeFileSync(`${OUT}/${tag}.json`, JSON.stringify(rects)); await p.screenshot({ path: `${OUT}/${tag}.png` });
    }
    await ctx.close();
  }
  await b.close();
})();
