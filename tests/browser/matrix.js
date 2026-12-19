// Every page/act (incl. page 3 details and page 2 popup) x widths x themes x languages: overflow, raw keys, page errors, tiny text, small targets.
const { chromium } = require('playwright');
const WS = (process.env.WS || '320,360,375,390,412,430,768,1024,1280,1440').split(',').map(Number);
const THS = (process.env.THS || 'light,dark').split(','), LANGS = (process.env.LANGS || 'en,hi,mr,hing,mren').split(',');
const CAT = process.env.CAT || 'jewellery';
const VIEWS = [[1, 0], [2, 0, 'pop'], [3, 0], ...'abcdefg'.split('').map(k => [3, 0, 'sol', k]), [4, 0], [5, 0], [5, 1], [5, 2], [5, 3], [5, 4], [6, 0], [4, 0, 'sup']];
(async () => {
  const b = await chromium.launch(); let n = 0; const probs = [];
  for (const W of WS) for (const TH of THS) for (const LG of LANGS) {
    const ctx = await b.newContext({ viewport: { width: W, height: W < 900 ? 800 : 820 } }); const p = await ctx.newPage(); let errs = [];
    p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('response', r => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url()); });
    for (const [s, act, kind, k] of VIEWS) {
      const st = { v: 2, theme: TH, lang: LG, slide: s, maxSlide: s, act, seen: { '1.0': 1, '2.0': 1, '3.0': 1, '4.0': 1, '5.0': 1, '5.1': 1, '5.2': 1, '5.3': 1, '5.4': 1, '6.0': 1 }, name: 'Sharma Jewellers', cat: CAT, custName: 'Priya Sharma', custPhone: '9876543210', address: '12 MG Road, Kothrud, Pune 411038', apiStatus: 'no', flow: s === 5 && act % 2 ? 'subscribe' : 'trial', plan: s === 5 && act % 2 ? 'enterprise' : 'basic', solOpen: kind === 'sol' ? k : '', trialState: 'saved', reqKind: 'trial', reqPlan: 'basic' };
      await p.goto('about:blank'); await p.goto('http://localhost:8123/index.html?lite=1');
      await p.evaluate(x => localStorage.setItem('aiqr_ob_v1', JSON.stringify(x)), st); await p.reload();
      await p.waitForTimeout(s === 6 || kind === 'sol' ? 1100 : 600);
      await p.evaluate(() => { const w = document.querySelector('.welcome'); if (w) w.remove(); });
      if (kind === 'pop') { await p.click('.pb5 .pb-b'); await p.waitForTimeout(500); }
      if (kind === 'sup') { await p.evaluate(() => AIQR.openSupport()); await p.waitForTimeout(400); }
      const r = await p.evaluate(() => {
        const out = [], vw = innerWidth;
        if (document.documentElement.scrollWidth > vw + 1) out.push('page overflow ' + (document.documentElement.scrollWidth - vw));
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t;
        while ((t = walker.nextNode())) { const x = t.textContent.trim(); if (/^(?:[a-z0-9]+\.){1,4}[a-zA-Z0-9]+$/.test(x) && !/\.(in|com|webp|png|js)$/.test(x) && !/^www\./.test(x) && !/^\d/.test(x)) out.push('raw key ' + x); }
        document.querySelectorAll('button, a, input, select, textarea, [role=button]').forEach(e => {
          const rc = e.getBoundingClientRect(); if (!rc.width || getComputedStyle(e).visibility === 'hidden') return;
          if (rc.right > vw + 1 && !e.closest('.tabs, .sub, .scroll-x, .achips, .ag-chips, .tscroll, .tile-row, .sq-wrap, .feed, .reel')) out.push('offscreen ' + (e.className || e.tagName) + ' ' + Math.round(rc.right - vw));
          if (vw < 900 && (rc.height < 40 && rc.width < 40) && !e.closest('.dots, .steps, .phone, .combo-list, label.check, .seg label')) out.push('small target ' + (e.className || e.tagName) + ' ' + Math.round(rc.width) + 'x' + Math.round(rc.height));
        });
        document.querySelectorAll('.f5 input.inp, .f5 textarea.inp, .f5 .combo-in').forEach(e => { if (parseFloat(getComputedStyle(e).fontSize) < 16) out.push('input <16px'); });
        return out;
      });
      const tag = `${W} ${TH} ${LG} p${s}.${act}${k ? '-' + k : ''}${kind === 'pop' || kind === 'sup' ? '-' + kind : ''}`;
      [...new Set(r)].forEach(x => probs.push(tag + ': ' + x)); errs.forEach(x => probs.push(tag + ': ' + x)); errs = []; n++;
    }
    await ctx.close();
  }
  const uniq = [...new Set(probs)];
  console.log('views', n, 'problems', uniq.length); console.log(uniq.slice(0, 80).join('\n'));
  await b.close();
})();
