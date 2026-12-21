// Mobile audit: every view x width x theme x lang. node audit.js ; env WS THS LANGS SHOTS=dir
const { chromium } = require('playwright'); const fs = require('fs');
const SZ = { 320: 568, 360: 740, 375: 667, 390: 844, 412: 915, 430: 932, 768: 1024 };
const WS = (process.env.WS || '320,360,375,390,412,430,768').split(',').map(Number), THS = (process.env.THS || 'light,dark').split(','), LANGS = (process.env.LANGS || 'en').split(',');
const SHOTS = process.env.SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const VIEWS = [[1, 0], [2, 0, 'pop'], [3, 0], ...'abcdefg'.split('').map(k => [3, 0, 'sol', k]), [4, 0], [5, 0], [5, 1], [5, 2], [5, 3], [5, 4], [6, 0], [4, 0, 'sup']];
(async () => {
  const b = await chromium.launch(); const probs = []; let n = 0;
  for (const W of WS) for (const TH of THS) for (const LG of LANGS) {
    const ctx = await b.newContext({ viewport: { width: W, height: SZ[W] || 800 }, isMobile: W < 900, hasTouch: W < 900, deviceScaleFactor: 2 }); const p = await ctx.newPage(); let errs = [];
    p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); }); p.on('response', r => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url()); });
    for (const [s, act, kind, k] of VIEWS) {
      const st = { v: 2, theme: TH, lang: LG, slide: s, maxSlide: s, act, seen: { '1.0': 1, '2.0': 1, '3.0': 1, '4.0': 1, '5.0': 1, '5.1': 1, '5.2': 1, '5.3': 1, '5.4': 1, '6.0': 1 }, name: 'Sharma Jewellers', cat: process.env.CAT || 'jewellery', custName: 'Priya Sharma', custPhone: '9876543210', address: '12 MG Road, Kothrud, Pune 411038', apiStatus: 'no', flow: s === 5 && act % 2 ? 'subscribe' : 'trial', plan: s === 5 && act % 2 ? 'enterprise' : 'basic', solOpen: kind === 'sol' ? k : '', trialState: 'saved', reqKind: 'trial', reqPlan: 'basic' };
      await p.goto('about:blank'); await p.goto('http://localhost:8123/index.html?lite=1');
      await p.evaluate(x => localStorage.setItem('aiqr_ob_v1', JSON.stringify(x)), st); await p.reload();
      await p.waitForTimeout(s === 6 || kind === 'sol' ? 1300 : 800);
      await p.evaluate(() => { const w = document.querySelector('.welcome'); if (w) w.remove(); });
      if (kind === 'pop') { await p.click('.pb5 .pb-b'); await p.waitForTimeout(600); }
      if (kind === 'sup') { await p.evaluate(() => AIQR.openSupport()); await p.waitForTimeout(500); }
      const tag = `${W} ${TH} ${LG} p${s}.${act}${k ? '-' + k : ''}${kind === 'pop' || kind === 'sup' ? '-' + kind : ''}`;
      const r = await p.evaluate(() => {
        const out = [], vw = innerWidth, vh = innerHeight; const vis = e => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05; };
        const nm = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
        if (document.documentElement.scrollWidth > vw + 1) out.push('PAGE OVERFLOW +' + (document.documentElement.scrollWidth - vw));
        const scrollers = '.tabs, .sub, .scroll-x, .achips, .ag-chips, .tscroll, .tile-row, .sq-wrap, .feed, .reel, .phone, .steps';
        document.querySelectorAll('body *').forEach(e => {
          if (!vis(e) || e.closest('.sr, .skip, .prog-top') || e.classList.contains('skip')) return; const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
          if (e.closest('svg') && e.tagName !== 'svg') return;
          if ((r.right > vw + 1 || r.left < -1) && !e.closest(scrollers) && cs.position !== 'fixed' && r.width < vw * 3) { const cl = e.closest('[style*="overflow"],.stg,.view,main,.stage'); out.push('OFFSCREEN ' + nm(e) + ' L' + Math.round(r.left) + ' R' + Math.round(r.right)); }
          if (/^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(e.tagName) || e.getAttribute('role') === 'button' || e.getAttribute('role') === 'tab') {
            if (e.tagName === 'A' && e.closest('p, li, .legal, .note, .fine')) return; if (e.type === 'hidden' || e.closest('.dots')) return;
            if ((r.height < 43.5 || r.width < 43.5) && !(e.type === 'checkbox' || e.type === 'radio') ) out.push('TARGET ' + nm(e) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
          }
          if (e.children.length === 0 && e.textContent.trim().length > 1 && parseFloat(cs.fontSize) < 11.5 && !e.closest('.phone, .dots')) out.push('TINY ' + nm(e) + ' ' + cs.fontSize + ' "' + e.textContent.trim().slice(0, 20) + '"');
          if (e.scrollWidth > e.clientWidth + 2 && /(hidden|clip)/.test(cs.overflowX) && cs.textOverflow !== 'ellipsis' && e.children.length < 6 && e.textContent.trim().length > 0 && !e.closest(scrollers)) out.push('CLIP-X ' + nm(e) + ' sw' + e.scrollWidth + ' cw' + e.clientWidth);
        });
        document.querySelectorAll('input, textarea, select').forEach(e => { if (vis(e) && parseFloat(getComputedStyle(e).fontSize) < 16 && e.type !== 'checkbox' && e.type !== 'radio' && e.type !== 'range') out.push('INPUT<16 ' + nm(e)); });
        // sticky footer height
        const f = document.querySelector('.ftr'); if (f) { const fr = f.getBoundingClientRect(); out.push('INFO footer h' + Math.round(fr.height) + ' top' + Math.round(fr.top) + '/' + vh); }
        return out;
      });
      const info = r.filter(x => x.startsWith('INFO')); const bad = [...new Set(r.filter(x => !x.startsWith('INFO')))];
      bad.forEach(x => probs.push(tag + ': ' + x)); errs.forEach(x => probs.push(tag + ': ' + x)); errs = []; n++;
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/${tag.replace(/ /g, '_')}.png` });
    }
    await ctx.close();
  }
  fs.writeFileSync(process.env.OUT || 'audit.out', [...new Set(probs)].join('\n'));
  console.log('views', n, 'problems', new Set(probs).size);
  const kinds = {}; probs.forEach(x => { const k = x.split(': ')[1].split(' ')[0]; kinds[k] = (kinds[k] || 0) + 1; }); console.log(kinds);
  await b.close();
})();
