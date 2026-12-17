// Slide 1: scroll-driven cinematic intro. One rAF loop, one WebGL canvas, DOM overlay for text and the phone.
// Built to intro.bundle.js by intro-src/build.sh. Nothing here touches the onboarding app except the close call.
import * as THREE from 'three';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = t => t * t * (3 - 2 * t);
const lin = (p, a, b) => clamp((p - a) / (b - a));
const ramp = (p, a, b) => sstep(lin(p, a, b));
const easeOut = t => 1 - Math.pow(1 - t, 3);
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const $ = (s, r = document) => r.querySelector(s);

/* ---------- copy (all English except the three hook/consent/WhatsApp translations) ---------- */
const I18N = {
  en: { hook: 'W|Warning: Your customers might actually G|come G|back.', cta: "Let's build your business.", skip: 'Skip intro', consent: 'Yes, send me offers', wa: 'Priya, 15% off on your next visit ☕', name: 'Priya', code: 'CAFE10' },
  hi: { hook: 'W|चेतावनी: आपके ग्राहक सच में G|वापस G|आ सकते हैं।', cta: 'चलिए, आपका बिज़नेस बनाते हैं।', skip: 'इंट्रो छोड़ें', consent: 'हाँ, मुझे ऑफ़र भेजें', wa: 'प्रिया, अगली बार 15% छूट ☕', name: 'प्रिया', code: 'CAFE10' },
  gu: { hook: 'W|ચેતવણી: તમારા ગ્રાહકો ખરેખર G|પાછા G|આવી શકે છે.', cta: 'ચાલો, તમારો બિઝનેસ બનાવીએ.', skip: 'ઇન્ટ્રો છોડો', consent: 'હા, મને ઑફર મોકલો', wa: 'પ્રિયા, આગલી વખતે 15% છૂટ ☕', name: 'પ્રિયા', code: 'CAFE10' }
};

const ICON = {
  ticket: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/></svg>',
  wheel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/></svg>',
  scratch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 15l4-5M11 16l4-6M15 15l3-4"/></svg>',
  cup: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 10h1.5a2 2 0 0 1 0 4H16M8 3v3M12 3v3"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="#25d366"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 13.9c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.100-1.500-1.100-2.800s.7-2 .9-2.300c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.900c.1.2.1.400 0 .5l-.4.600-.3.400c-.1.100-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.200 1 2.100 1.300 2.400 1.500.3.1.5.1.6-.1l.9-1.100c.2-.3.400-.2.600-.1l1.800.9c.3.1.5.2.5.3.1.2.1.700-.1 1.300z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="#2b1c14" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
};

boot();

function boot() {
  const root = $('#intro');
  if (!root) return;
  const app = $('#app');
  const scroller = $('.i-scroll', root), stage = $('.i-stage', root), canvas = $('.i-canvas', root);
  const hookEl = $('.i-hook', root), ctaEl = $('.i-cta', root), hintEl = $('.i-hint', root), dimEl = $('.i-dim', root);
  const billChip = $('.i-bill', root), waChip = $('.i-wachip', root), phoneEl = $('.i-phone', root);
  const langSel = $('.i-lang', root), themeBtn = $('.i-theme', root), skipBtn = $('.i-skip', root);
  const posters = $('.i-posters', root);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  let lang = store.get('aiqr_lang');
  if (!I18N[lang]) lang = /^(hi|gu)/.test(navigator.language || '') ? navigator.language.slice(0, 2) : 'en';
  let theme = store.get('aiqr_intro_theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  let closed = false, mode = reduce ? 'static' : 'webgl';   // webgl | still | static
  let scene = null;
  const S = { p: 0, target: 0, hookT: 0, night: theme === 'dark' ? 1 : 0, nightTarget: theme === 'dark' ? 1 : 0, bare: false };

  document.body.classList.add('intro-on');
  app.setAttribute('inert', '');

  /* ----- copy, language, theme ----- */
  let words = [];
  function applyLang(l) {
    lang = l; store.set('aiqr_lang', l);
    const T = I18N[l];
    root.lang = l; hookEl.lang = l; 
    hookEl.textContent = '';
    words = T.hook.split(' ').map(tok => {
      const m = /^([WG])\|(.*)$/.exec(tok);
      const s = document.createElement('span');
      s.className = 'w' + (m ? (m[1] === 'W' ? ' t' : ' g') : '');
      s.textContent = (m ? m[2] : tok) + ' ';
      hookEl.appendChild(s);
      return s;
    });
    hookEl.setAttribute('aria-label', T.hook.replace(/[WG]\|/g, ''));
    ctaEl.textContent = T.cta; skipBtn.textContent = T.skip;
    langSel.value = l;
    if (ui) ui.setText(T);
    draw.force = true;
  }
  function applyTheme(t) {
    theme = t; store.set('aiqr_intro_theme', t);
    root.dataset.theme = t;
    S.nightTarget = t === 'dark' ? 1 : 0;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', t === 'dark' ? '#130d0a' : '#f5ede0');
    if (mode !== 'webgl') { S.night = S.nightTarget; showPosters(); }
    draw.force = true;
  }

  /* ----- close: hand over to the existing second slide (the start form) ----- */
  function close() {
    if (closed) return; closed = true;
    try { sessionStorage.setItem('aiqr_intro_done', '1'); } catch (e) {}
    root.classList.add('out');
    document.body.classList.remove('intro-on');
    app.removeAttribute('inert');
    const f = $('#f-shop');
    if (f && matchMedia('(hover:hover)').matches) f.focus({ preventScroll: true });
    setTimeout(() => { cancelAnimationFrame(raf); scene && scene.dispose(); root.remove(); }, 650);
  }
  skipBtn.addEventListener('click', close);
  ctaEl.addEventListener('click', close);
  langSel.addEventListener('change', () => applyLang(langSel.value));
  themeBtn.addEventListener('click', () => applyTheme(theme === 'dark' ? 'light' : 'dark'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !closed) close(); });

  /* ----- phone UI (static strings only; translatable bits go in with textContent) ----- */
  const ui = buildUI(phoneEl);

  /* ----- stills used as the fallback / reduced-motion composition ----- */
  const STILLS = [0.05, 0.22, 0.42, 0.94, 1];
  function stillSrc(i) { const o = innerHeight > innerWidth ? 'p' : 'l'; return `intro/still-${theme}-${o}-${i}.webp`; }
  function showPosters() {
    if (!posters.childElementCount) STILLS.forEach(() => posters.appendChild(document.createElement('img')));
    [...posters.children].forEach((im, i) => { const s = stillSrc(i); if (im.dataset.src !== s) { im.dataset.src = s; im.alt = ''; im.decoding = 'async'; im.src = s; } });
    posters.hidden = false; root.classList.add('i-ready');
  }
  function drawPosters(p) {
    const imgs = posters.children;
    for (let i = 0; i < imgs.length; i++) {
      const a = STILLS[i], prev = STILLS[i - 1] ?? -1, next = STILLS[i + 1] ?? 2;
      const w = Math.min(ramp(p, prev + (a - prev) * .35, a - (a - prev) * .05) , 1 - ramp(p, a + (next - a) * .05, next - (next - a) * .35));
      imgs[i].style.opacity = i === 0 && p <= a ? 1 : i === imgs.length - 1 && p >= a ? 1 : w;
      imgs[i].style.transform = `scale(${1 + .05 * clamp(1 - Math.abs(p - a) * 4)})`;
    }
  }
  function toStill() {
    if (mode === 'still') return;
    mode = 'still'; scene && scene.dispose(); scene = null; canvas.style.display = 'none';
    showPosters(); draw.force = true;
  }

  /* ----- per-frame DOM driven by p ----- */
  const draw = { force: true, last: -1 };
  function drawUI(p, nowSec) {
    // hook: scene-1 reveal is time based, the closing reveal is scroll based so it reverses
    let vis, x;
    if (p < .5) { x = S.hookT; vis = 1 - ramp(p, .045, .12); } else { x = ramp(p, .935, .985); vis = ramp(p, .93, .95); }
    if (mode === 'static') { x = 1; vis = 1; }
    const n = words.length;
    for (let i = 0; i < n; i++) {
      const t = clamp(x * (n + 1.2) - i);
      const e = easeOut(t);
      words[i].style.opacity = String(e * vis);
      words[i].style.transform = `translate3d(0,${(1 - e) * .5 + (1 - vis) * -.35}em,0)`;
      words[i].style.filter = t < 1 ? `blur(${(1 - e) * 7}px)` : 'none';
    }
    hookEl.style.visibility = vis < .01 ? 'hidden' : 'visible';
    const hint = mode === 'static' ? 0 : 1 - ramp(p, .004, .03);
    hintEl.style.opacity = hint * .8; hintEl.style.visibility = hint < .01 ? 'hidden' : 'visible';
    const c = ramp(p, .955, .985);
    ctaEl.style.opacity = mode === 'static' ? 1 : c;
    ctaEl.classList.toggle('on', c > .5 || mode === 'static');
    ctaEl.tabIndex = c > .5 || mode === 'static' ? 0 : -1;
    const dm = ramp(p, .44, .5) * (1 - ramp(p, .85, .875));
    dimEl.style.opacity = dm * .9; dimEl.style.visibility = dm < .01 ? 'hidden' : 'visible';
    ui.update(p, scene ? scene : null);
    // projected chips
    const bv = ramp(p, .29, .315) * (1 - ramp(p, .415, .445));
    const wv = ramp(p, .905, .925) * (1 - ramp(p, .94, .955));
    billChip.style.opacity = bv; waChip.style.opacity = wv;
    if (scene && (bv > .01 || wv > .01)) {
      if (bv > .01) place(billChip, scene.project(scene.anchors.bill), bv, p);
      if (wv > .01) place(waChip, scene.project(scene.anchors.head()), wv, p);
    } else if (mode !== 'webgl') {
      billChip.style.opacity = 0; waChip.style.opacity = 0;
    }
    document.body.dataset.introP = p.toFixed(3);
  }
  function place(el, v, a, p) {
    const w = stage.clientWidth, h = stage.clientHeight;
    el.style.transform = `translate3d(${v.x * w - el.offsetWidth / 2}px,${v.y * h - el.offsetHeight - 14 - (1 - a) * 10}px,0)`;
  }

  /* ----- main loop ----- */
  let raf = 0, lastT = performance.now(), slow = 0, fast = 0, tier = 0, frames = 0;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(.1, (now - lastT) / 1000); lastT = now;
    if (document.hidden || closed) return;
    S.hookT = clamp(S.hookT + dt / 1.7);
    if (mode === 'webgl' || mode === 'still') {
      const h = scroller.clientHeight * (parseFloat(getComputedStyle(root).getPropertyValue('--len')) - 1);
      if (!S.bare && h > 0) S.target = clamp(scroller.scrollTop / h);
    }
    const prev = S.p;
    S.p = S.bare ? S.target : (Math.abs(S.target - S.p) < .0004 ? S.target : S.p + (S.target - S.p) * (1 - Math.exp(-dt * 9)));
    if (Math.abs(S.night - S.nightTarget) > .002) S.night += (S.nightTarget - S.night) * (1 - Math.exp(-dt * 6)); else S.night = S.nightTarget;
    const moving = S.p !== prev || draw.force || S.hookT < 1 || (mode === 'webgl' && S.night !== S.nightTarget);
    if (moving) drawUI(S.p, now / 1000);
    if (mode === 'still') { if (moving) drawPosters(S.p); draw.force = false; return; }
    if (mode !== 'webgl' || !scene) return;
    const hidden = S.p > .505 && S.p < .85 && S.p === prev && !draw.force;   // behind the phone: nothing to paint
    if (hidden) return;
    const t0 = performance.now();
    scene.update(S.p, now / 1000, S.night, dt);
    scene.render();
    draw.force = false;
    // adaptive quality: only judge frames where the page was actually animating
    if (moving || S.p > .004) {
      const ft = dt * 1000; frames++;
      if (frames > 40) {
        if (ft > 30) { slow++; fast = 0; } else if (ft < 22) { fast++; slow = Math.max(0, slow - 1); }
        if (slow > 25 && !/[?&]fixedq/.test(location.search)) { slow = 0; if (tier < 2) { tier++; scene.setTier(tier); } else toStill(); }
      }
    }
  }

  /* ----- wiring ----- */
  function layout() { root.style.setProperty('--h', scroller.clientHeight + 'px'); }
  addEventListener('resize', () => { layout(); scene && scene.resize(); draw.force = true; if (mode !== 'webgl') showPosters(); });
  document.addEventListener('visibilitychange', () => { lastT = performance.now(); draw.force = true; });
  applyLang(lang); applyTheme(theme); layout();
  if (mode === 'static') { root.classList.add('static'); showPosters(); S.p = S.target = 1; drawUI(1, 0); drawPosters(1); }
  else {
    scroller.focus({ preventScroll: true });
    const fontsReady = Promise.race([document.fonts.load('600 40px Poppins'), new Promise(r => setTimeout(r, 1200))]);
    fontsReady.then(() => {
      if (closed) return;
      try {
        const mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
        scene = buildScene(THREE, canvas, stage, mobile ? 1 : 0, S);
        root.classList.add('i-ready');
        draw.force = true;
      } catch (e) { console.warn('3D intro unavailable, using stills', e); toStill(); }
    });
    raf = requestAnimationFrame(loop);
  }

  window.AIQRIntro = {
    close,
    seek(p, bare) { S.bare = !!bare; S.target = S.p = p; draw.force = true; root.classList.toggle('i-bare', !!bare); S.hookT = 1; if (bare) { ui.update(-1); } return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); },
    state: () => ({ p: S.p, mode, tier, lang, theme }),
    setTheme: applyTheme, setLang: applyLang, forceStill: toStill
  };
}

/* ====================== phone overlay ====================== */
function buildUI(phone) {
  phone.innerHTML = `<div class="i-screen"><i class="i-notch"></i>
    <div class="i-modes"><i data-m="0">${ICON.ticket}</i><i data-m="1">${ICON.wheel}</i><i data-m="2">${ICON.scratch}</i></div>
    <div class="i-s s0"><div class="i-ticket"><big>10%</big><div class="i-code"></div></div></div>
    <div class="i-s s1"><div class="i-wheelbox"><div class="i-pin"></div><div class="i-wheel"></div><div class="i-hub"></div></div></div>
    <div class="i-s s2"><div class="i-scratch"><b>10%</b><canvas width="340" height="200"></canvas><span class="i-finger"></span></div></div>
    <div class="i-s s3"><div class="i-bill-card"><div class="i-avatar">${ICON.cup}</div><span class="old">₹150</span><span class="new">₹150</span><span class="off">−10%</span></div></div>
    <div class="i-s s4"><div class="i-avatar">${ICON.cup}</div><div class="i-field"><span class="nm"></span><em></em></div><div class="i-field"><span class="ph"></span></div>
      <div class="i-consent"><span class="i-box">${ICON.check}</span><span class="cl"></span><span class="i-tap"></span></div><div class="i-go">${ICON.arrow}</div></div>
    <div class="i-s s5 i-chat"><div class="i-chat-head"><span class="i-avatar">${ICON.cup}</span><i></i></div><div class="i-chat-body"><div class="i-bubble"><span class="msg"></span><span class="offer">${ICON.wa}<b>15%</b></span><small>10:42 ✓✓</small></div></div></div>
  </div>`;
  const q = s => phone.querySelector(s), qa = s => [...phone.querySelectorAll(s)];
  const sc = [0, 1, 2, 3, 4, 5].map(i => q('.s' + i));
  const modes = qa('.i-modes i'), modesBox = q('.i-modes');
  const wheel = q('.i-wheel');
  const lbl = ['5%', '10%', '15%', '5%', '10%', '5%'];
  lbl.forEach((t, i) => { const s = document.createElement('span'); s.textContent = t; if (i % 2) s.className = 'd'; wheel.appendChild(s); });
  const wheelLbl = qa('.i-wheel span');
  const cv = q('.i-scratch canvas'), g = cv.getContext('2d'), finger = q('.i-finger');
  const codeEl = q('.i-code'), newEl = q('.s3 .new'), oldEl = q('.s3 .old'), offEl = q('.s3 .off');
  const nmEl = q('.nm'), phEl = q('.ph'), box = q('.i-box'), tick = q('.i-box svg'), tap = q('.i-tap'), goEl = q('.i-go'), msgEl = q('.msg'), bubble = q('.i-bubble');
  let T = I18N.en;
  const cache = {};
  const set = (k, el, prop, val) => { const key = k; if (cache[key] === val) return; cache[key] = val; if (prop === 'text') el.textContent = val; else el.style[prop] = val; };
  const win = (p, a, b, w = .012) => ramp(p, a, a + w) * (1 - ramp(p, b - w, b));

  function scratch(prog) {
    const k = 'scr' + Math.round(prog * 200); if (cache.scr === k) return; cache.scr = k;
    g.globalCompositeOperation = 'source-over';
    const gr = g.createLinearGradient(0, 0, 340, 200); gr.addColorStop(0, '#b9893f'); gr.addColorStop(.5, '#e9cf98'); gr.addColorStop(1, '#a8782f');
    g.fillStyle = gr; g.fillRect(0, 0, 340, 200);
    g.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 40; i++) g.fillRect((i * 53) % 340, (i * 37) % 200, 22, 2);
    g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 34;
    const rows = 5, pts = []; for (let r = 0; r < rows; r++) { const y = 28 + r * 36, a = r % 2 ? [310, 30] : [30, 310]; pts.push([a[0], y], [a[1], y]); }
    // walk the zigzag up to prog
    const segLen = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segLen.push(l); tot += l; }
    let d = prog * tot; g.beginPath(); g.moveTo(...pts[0]); let fx = pts[0][0], fy = pts[0][1];
    for (let i = 1; i < pts.length && d > 0; i++) { const l = segLen[i - 1], t = Math.min(1, d / l); fx = lerp(pts[i - 1][0], pts[i][0], t); fy = lerp(pts[i - 1][1], pts[i][1], t); g.lineTo(fx, fy); d -= l; }
    g.stroke();
    finger.style.left = (fx / 340 * 100) + '%'; finger.style.top = (fy / 200 * 100) + '%';
  }

  return {
    setText(t) { T = t; q('.cl').textContent = t.consent; msgEl.textContent = t.wa; cache.nm = cache.code = null; },
    update(p, scene) {
      if (p < 0) { phone.style.opacity = 0; return; }
      const v = ramp(p, .465, .5) * (1 - ramp(p, .855, .88));
      phone.style.opacity = v;
      if (v < .005) { phone.style.visibility = 'hidden'; return; }
      phone.style.visibility = 'visible';
      const sc0 = lerp(.72, 1, ramp(p, .465, .515)) * lerp(1, .92, ramp(p, .858, .88));
      phone.style.transform = `translate(-50%,-50%) scale(${sc0.toFixed(4)})`;
      modesBox.style.opacity = 1 - ramp(p, .7, .72);
      modes.forEach((m, i) => { const on = [win(p, .49, .557), win(p, .55, .627), win(p, .62, .692)][i]; m.style.opacity = .45 + .55 * on; m.style.borderColor = on > .5 ? 'var(--gold)' : ''; });
      const W = [[.488, .557], [.55, .628], [.62, .692], [.684, .738], [.732, .802], [.796, .862]];
      sc.forEach((el, i) => { const o = win(p, W[i][0], W[i][1], .014); el.style.opacity = o; el.style.visibility = o < .005 ? 'hidden' : 'visible'; el.style.transform = `translate3d(0,${(1 - o) * 12}px,0)`; });
      // 0 coupon: code types out, 10% pops
      const code = T.code.slice(0, Math.round(lin(p, .5, .54) * T.code.length));
      if (cache.code !== code) { cache.code = code; codeEl.textContent = code; }
      q('.i-ticket big').style.transform = `scale(${lerp(.8, 1, easeOut(lin(p, .49, .52)))})`;
      // 1 wheel
      const wr = easeOut(lin(p, .558, .612)) * 1350;
      wheel.style.transform = `rotate(${wr.toFixed(1)}deg)`;
      wheelLbl.forEach((l, i) => { const a = (i * 60 + 30) * Math.PI / 180; l.style.transform = `translate(-50%,-50%) translate(${(Math.sin(a) * 3.3).toFixed(2)}em,${(-Math.cos(a) * 3.3).toFixed(2)}em) rotate(${(-wr).toFixed(1)}deg)`; });
      // 2 scratch
      scratch(lin(p, .632, .676));
      // 3 bill 150 -> 135
      const bt = easeOut(lin(p, .698, .724)), val = Math.round(lerp(150, 135, bt));
      if (cache.bill !== val) { cache.bill = val; newEl.textContent = '₹' + val; }
      oldEl.style.opacity = lin(p, .694, .706); offEl.style.opacity = lin(p, .694, .706); offEl.style.transform = `scale(${lerp(.6, 1, easeOut(lin(p, .694, .712)))})`;
      newEl.style.color = bt > .98 ? 'var(--gold)' : 'var(--ph-ink)';
      // 4 register + voluntary consent
      const nm = T.name.slice(0, Math.round(lin(p, .745, .765) * T.name.length)), ph = '98••••• 421'.slice(0, Math.round(lin(p, .766, .782) * 11));
      if (cache.nm !== nm) { cache.nm = nm; nmEl.textContent = nm; }
      if (cache.ph !== ph) { cache.ph = ph; phEl.textContent = ph; }
      const ct = lin(p, .786, .794);
      box.style.background = ct > .5 ? 'var(--gold)' : 'transparent'; tick.style.opacity = ct > .5 ? 1 : 0;
      const tp = lin(p, .782, .792); tap.style.opacity = tp > 0 && tp < 1 ? 1 - tp : 0; tap.style.transform = `translate(-50%,-50%) scale(${lerp(.3, 1.4, tp)})`;
      goEl.style.transform = `scale(${1 - .05 * win(p, .797, .803, .003)})`; goEl.style.opacity = .55 + .45 * lin(p, .79, .796);
      // 5 whatsapp
      const bp = easeOut(lin(p, .808, .826)); bubble.style.opacity = bp; bubble.style.transform = `scale(${lerp(.85, 1, bp)}) translateY(${(1 - bp) * 14}px)`;
    }
  };
}

/* ====================== 3D scene ====================== */
function buildScene(THREE, canvas, stage, tier0, S) {
  const R = rng(11);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, .1, 60);

  /* --- textures drawn once on canvases --- */
  const tex = (w, h, fn, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const floorTex = tex(1024, 1024, (g, w, h) => {
    const rows = 14, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh; let x = -R() * 240;
      while (x < w) {
        const len = 200 + R() * 280;
        g.fillStyle = `hsl(${26 + R() * 7},${40 + R() * 12}%,${34 + R() * 11}%)`; g.fillRect(x, y, len, rh);
        for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(50,25,8,${.05 + R() * .1})`; g.lineWidth = 1; g.beginPath(); const gy = y + R() * rh; g.moveTo(x, gy); g.bezierCurveTo(x + len * .3, gy + R() * 4 - 2, x + len * .6, gy + R() * 4 - 2, x + len, gy + R() * 3 - 1.5); g.stroke(); }
        g.fillStyle = 'rgba(25,12,4,.6)'; g.fillRect(x, y, 2, rh); x += len;
      }
      g.fillStyle = 'rgba(25,12,4,.55)'; g.fillRect(0, y, w, 2);
    }
  }, [2.4, 2.1]);
  const brickTex = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#5a3a2e'; g.fillRect(0, 0, w, h);
    const bh = 32, bw = 96;
    for (let r = 0; r * bh < h; r++) for (let x = -(r % 2) * bw / 2; x < w; x += bw) {
      g.fillStyle = `hsl(${12 + R() * 10},${38 + R() * 14}%,${30 + R() * 14}%)`; g.fillRect(x + 3, r * bh + 3, bw - 6, bh - 6);
      g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + 3, r * bh + bh - 7, bw - 6, 4);
    }
  }, [3, 1]);
  const plasterTex = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${R() < .5 ? '120,90,60' : '255,255,255'},${R() * .05})`; const s = 2 + R() * 14; g.fillRect(R() * w, R() * h, s, s); }
  }, [3, 1]);
  const woodTex = tex(512, 256, (g, w, h) => {
    g.fillStyle = '#6a4228'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${R() < .5 ? '30,14,6' : '150,100,60'},${.08 + R() * .16})`; g.lineWidth = 1 + R() * 2; g.beginPath(); const y = R() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + R() * 10 - 5, w * .6, y + R() * 10 - 5, w, y + R() * 6 - 3); g.stroke(); }
  }, [2, 1]);
  const boardTex = tex(512, 320, (g, w, h) => {
    g.fillStyle = '#1d2622'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.75)'; g.fillStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4; g.lineCap = 'round';
    const cup = (x, y, s) => { g.beginPath(); g.moveTo(x - 26 * s, y - 14 * s); g.lineTo(x + 20 * s, y - 14 * s); g.lineTo(x + 14 * s, y + 24 * s); g.lineTo(x - 20 * s, y + 24 * s); g.closePath(); g.stroke(); g.beginPath(); g.arc(x + 26 * s, y + 2 * s, 10 * s, -1.2, 1.4); g.stroke(); g.beginPath(); g.moveTo(x - 12 * s, y - 28 * s); g.bezierCurveTo(x - 20 * s, y - 40 * s, x - 4 * s, y - 44 * s, x - 12 * s, y - 56 * s); g.moveTo(x + 6 * s, y - 28 * s); g.bezierCurveTo(x - 2 * s, y - 40 * s, x + 14 * s, y - 44 * s, x + 6 * s, y - 56 * s); g.stroke(); };
    cup(130, 150, 1.5); cup(380, 190, 1); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(250, 80 + i * 38); g.lineTo(350 + (i % 2) * 40, 80 + i * 38); g.stroke(); }
    g.beginPath(); g.arc(420, 80, 14, 0, 6.3); g.stroke();
  });
  const skyTex = tex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9aa4b2'); gr.addColorStop(.55, '#e9edf3'); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const puff = tex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const qrTex = tex(512, 768, (g, w, h) => {
    g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c9a35a'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#2b1c14'; g.font = '600 74px Poppins, sans-serif'; g.textAlign = 'center'; g.fillText('AIQR', w / 2, 118);
    const n = 25, m = 12, qs = 330 / n, ox = (w - 330) / 2, oy = 170, qr = rng(3);
    const finder = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let on = qr() > .5;
      if (finder(x, y)) { const fx = x % (n - 7 + (x < 7 ? 7 : 0)), lx = x < 7 ? x : x - (n - 7), ly = y < 7 ? y : y - (n - 7); on = lx === 0 || lx === 6 || ly === 0 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4); }
      else if ((x === 7 || x === n - 8) && (y < 8 || y > n - 9) || (y === 7 || y === n - 8) && (x < 8 || x > n - 9)) on = false;
      if (on) { g.fillStyle = '#2b1c14'; g.fillRect(ox + x * qs, oy + y * qs, qs + .6, qs + .6); }
    }
    g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(w / 2, 560, 12, 0, 6.3); g.fill();
    g.strokeStyle = '#2b1c14'; g.lineWidth = 8; g.lineCap = 'round'; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.moveTo(w / 2 + sx * 120, 640 + sy * 40 + sy * 0); g.lineTo(w / 2 + sx * 120, 640 + sy * 40 - sy * 28); g.moveTo(w / 2 + sx * 120, 640 + sy * 40); g.lineTo(w / 2 + sx * 92, 640 + sy * 40); g.stroke(); }
  });

  /* --- materials, tinted per theme --- */
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .75, metalness: 0, ...o });
  const tints = [];
  const tint = (m, l, d) => { tints.push([m, new THREE.Color(l), new THREE.Color(d)]); return m; };
  const M = {
    floor: tint(std(0xffffff, { map: floorTex, roughness: .55 }), 0xffffff, 0xc9a98d),
    wall: tint(std(0xffffff, { map: plasterTex }), 0xf6ead6, 0x6e4c3a),
    brick: tint(std(0xffffff, { map: brickTex, roughness: .9 }), 0xffffff, 0xb9988a),
    ceil: tint(std(0xffffff, { side: THREE.BackSide }), 0xf0e4cf, 0x2b1c14),
    beam: std(0x3a2417), frame: std(0x2e1d12),
    counter: std(0xffffff, { map: woodTex, roughness: .5 }), top: tint(std(0xffffff, { map: woodTex, roughness: .3 }), 0xffffff, 0xd9b99c),
    steel: std(0xb8bcc2, { metalness: .85, roughness: .3 }), dark: std(0x1c1511, { roughness: .5 }),
    ivory: std(0xf5ecdc), gold: std(0xc9a35a, { metalness: .7, roughness: .35 }), terra: std(0xb5543a, { roughness: .6 }),
    leaf: std(0x3f6a3a, { roughness: .85 }), pot: std(0xa9694a), glass: new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: .18, roughness: .05 }),
    board: std(0xffffff, { map: boardTex, roughness: .9 }), rug: tint(std(0x8a4a3a, { roughness: 1 }), 0x9a5a48, 0x5a2e24),
    seat: std(0x6b3a2a), chair: std(0x4a2d1c), cupW: std(0xfaf6ee, { roughness: .35 }), coffee: std(0x2a160c), card: std(0xffffff, { map: qrTex, emissiveMap: qrTex, emissive: 0xffffff, emissiveIntensity: .22, roughness: .5 })
  };
  const outside = [];
  const outMat = (l, d, dd2l, dd2d) => { const m = new THREE.MeshBasicMaterial({ color: l, fog: false }); outside.push([m, new THREE.Color(l), new THREE.Color(d), new THREE.Color(dd2l), new THREE.Color(dd2d)]); return m; };
  const skyMat = outMat(0xbcd8f2, 0x16213a, 0xf7c796, 0x31203f); skyMat.map = skyTex;
  const treeMat = outMat(0x5e8a4e, 0x0f1c17, 0x7a8a44, 0x151a1c);
  const groundMat = outMat(0xb9b2a4, 0x241d1a, 0xc9b79a, 0x2a2024);
  const bldMat = outMat(0xd9c9b0, 0x1b1620, 0xe2b98e, 0x2c2030);

  /* --- helpers --- */
  const mesh = (geo, m, x = 0, y = 0, z = 0, par = scene, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; par.add(o); return o; };
  const B = (w, h, d, m, x, y, z, par, cast) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, par, cast);
  const CYL = (rt, rb, h, m, x, y, z, par, seg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, par);
  const SPH = (r, m, x, y, z, par) => mesh(new THREE.SphereGeometry(r, 20, 14), m, x, y, z, par);

  /* --- room: x -5..5, z -3.2..6, y 0..3.5, open at the front --- */
  const room = new THREE.Group(); scene.add(room);
  mesh(new THREE.PlaneGeometry(10, 9.2), M.floor, 0, 0, 1.4, room, false).rotation.x = -Math.PI / 2;
  const ceil = mesh(new THREE.PlaneGeometry(10, 9.2), M.ceil, 0, 3.5, 1.4, room, false); ceil.rotation.x = Math.PI / 2;
  // back wall: brick wainscot + plaster
  B(10, 1.25, .2, M.brick, 0, .625, -3.3, room); B(10, 2.25, .2, M.wall, 0, 2.375, -3.3, room);
  B(10, .06, .24, M.frame, 0, 1.27, -3.3, room);
  // right wall
  B(.2, 1.25, 9.2, M.brick, 5.1, .625, 1.4, room); B(.2, 2.25, 9.2, M.wall, 5.1, 2.375, 1.4, room);
  B(.04, .8, 1.3, M.board, 4.97, 1.9, 0, room).rotation.y = 0; scene.children;
  B(.06, .9, 1.4, M.frame, 4.95, 1.9, 0, room);
  // left wall with window (z -1.2..2) and door (z 3.1..4.3)
  const LW = (z0, z1, y0, y1, m = M.wall) => B(.2, y1 - y0, z1 - z0, m, -5.1, (y0 + y1) / 2, (z0 + z1) / 2, room);
  LW(-3.4, -1.2, 0, 3.5); LW(-1.2, 2, 0, .95, M.brick); LW(-1.2, 2, 2.6, 3.5); LW(2, 3.1, 0, 3.5); LW(3.1, 4.3, 2.4, 3.5); LW(4.3, 6.1, 0, 3.5);
  B(.12, .08, 3.3, M.frame, -4.98, .97, .4, room); B(.12, .08, 3.3, M.frame, -4.98, 2.58, .4, room);
  for (const z of [-1.2, .4, 2]) B(.12, 1.7, .07, M.frame, -4.98, 1.78, z, room);
  B(.12, .06, 3.3, M.frame, -4.98, 1.78, .4, room);
  B(.12, 2.4, .08, M.frame, -4.98, 1.2, 3.1, room); B(.12, 2.4, .08, M.frame, -4.98, 1.2, 4.3, room); B(.12, .08, 1.28, M.frame, -4.98, 2.4, 3.7, room);
  const door = new THREE.Group(); door.position.set(-4.98, 0, 3.1); door.rotation.y = -1.25; room.add(door);
  B(.05, 2.3, 1.15, M.frame, 0, 1.15, .575, door); B(.06, 1.2, .85, M.glass, 0, 1.45, .575, door, false);
  // beams + ceiling lamps
  for (const z of [-2, 0, 2, 4]) B(10, .16, .22, M.beam, 0, 3.4, z, room);
  const bulbs = [], plights = [];
  const pendant = (x, z, y = 2.3, light = true) => {
    const g = new THREE.Group(); g.position.set(x, y, z); room.add(g);
    CYL(.006, .006, 3.4 - y, M.dark, 0, (3.4 - y) / 2, 0, g, 6);
    const shade = mesh(new THREE.CylinderGeometry(.07, .21, .2, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0x2b1c14, side: THREE.DoubleSide, roughness: .4, metalness: .4 }), 0, .02, 0, g); shade.castShadow = false;
    const bm = new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffc77a, emissiveIntensity: 1 }); bulbs.push(bm); SPH(.055, bm, 0, -.07, 0, g).castShadow = false;
    if (light) { const pl = new THREE.PointLight(0xffc27a, 0, 7, 1.6); pl.position.set(x, y - .25, z); scene.add(pl); plights.push(pl); }
  };
  pendant(-.4, -1.0); pendant(1.6, -1.0); pendant(-3.6, .6); pendant(3.5, 1.0); pendant(-1.2, 2.6, 2.3, false); pendant(1.8, 2.6, 2.3, false); pendant(.2, 5, 2.3, false);
  // counter + back bar
  B(4.5, 1.0, .75, M.counter, .5, .5, -1.55, room); B(4.7, .06, .9, M.top, .5, 1.03, -1.55, room);
  B(4.3, .08, .12, M.gold, .5, .14, -1.15, room, false);
  B(9.6, .95, .55, M.counter, 0, .475, -2.95, room); B(9.7, .05, .62, M.top, 0, .98, -2.95, room);
  for (const [y, n] of [[1.75, 9], [2.3, 9]]) {
    B(6, .04, .3, M.frame, 0, y, -3.1, room);
    for (let i = 0; i < n; i++) { const x = -2.7 + i * .66 + R() * .1, t = R(); if (t < .45) CYL(.05, .045, .11, M.cupW, x, y + .075, -3.1, room, 14); else if (t < .75) { CYL(.06, .06, .18, M.glass, x, y + .11, -3.1, room, 14); CYL(.045, .045, .14, M.coffee, x, y + .1, -3.1, room, 12); } else B(.1, .15, .08, M.terra, x, y + .095, -3.1, room); }
  }
  // espresso machine + grinder
  const em = new THREE.Group(); em.position.set(-1.4, 1.0, -2.95); room.add(em);
  B(.7, .42, .38, M.steel, 0, .24, 0, em); B(.72, .06, .4, M.dark, 0, .48, 0, em); B(.06, .12, .06, M.dark, -.2, .08, .22, em); B(.06, .12, .06, M.dark, .2, .08, .22, em);
  CYL(.035, .035, .1, M.dark, -.2, .03, .27, em, 10); CYL(.035, .035, .1, M.dark, .2, .03, .27, em, 10);
  CYL(.09, .12, .36, M.dark, .65, .18, 0, em, 16);
  // pastry case, register, plants
  const pc = new THREE.Group(); pc.position.set(2.3, 1.06, -1.5); room.add(pc);
  B(.8, .38, .5, M.glass, 0, .19, 0, pc, false); B(.82, .03, .52, M.dark, 0, .015, 0, pc);
  for (let i = 0; i < 5; i++) { const c = mesh(new THREE.SphereGeometry(.07, 14, 10), std(0xc98a4a, { roughness: .8 }), -.3 + i * .15, .08, (i % 2 ? .1 : -.08), pc); c.scale.set(1.3, .6, .8); CYL(.09, .09, .01, M.ivory, -.3 + i * .15, .02, (i % 2 ? .1 : -.08), pc, 14); }
  const reg = new THREE.Group(); reg.position.set(-.9, 1.06, -1.55); room.add(reg);
  B(.34, .1, .3, M.dark, 0, .05, 0, reg); const rs = B(.3, .2, .02, M.dark, 0, .24, -.06, reg); rs.rotation.x = -.35; B(.26, .14, .01, std(0x6fb6ff, { emissive: 0x2f6ea8, emissiveIntensity: .6 }), 0, .24, -.045, reg).rotation.x = -.35;
  const plant = (x, y, z, s = 1, par = room) => { CYL(.1 * s, .08 * s, .16 * s, M.pot, x, y + .08 * s, z, par, 14); for (let i = 0; i < 7; i++) { const l = SPH(.09 * s, M.leaf, x + (R() - .5) * .14 * s, y + (.2 + R() * .2) * s, z + (R() - .5) * .14 * s, par); l.scale.set(1, 1.6, .5); l.rotation.set((R() - .5), R() * 3, (R() - .5)); } };
  plant(-3.6, .0, -2.7, 1.8); plant(4.5, 0, -2.5, 2); plant(-4.5, 0, 5.1, 2); plant(4.4, 0, 4.8, 1.8); plant(-2.4, .98, -2.95, 1.1); plant(3.6, .98, -2.95, 1.1);
  // wall clock
  const clock = new THREE.Group(); clock.position.set(2.9, 2.6, -3.18); room.add(clock);
  CYL(.3, .3, .05, M.frame, 0, 0, 0, clock, 32).rotation.x = Math.PI / 2; CYL(.26, .26, .052, M.ivory, 0, 0, .002, clock, 32).rotation.x = Math.PI / 2;
  const hand = (len, w) => { const g = new THREE.Group(); const m = B(w, len, .012, M.dark, 0, len / 2 - .02, .03, g, false); clock.add(g); return g; };
  const hHand = hand(.14, .018), mHand = hand(.21, .012);
  // frames on the back wall
  for (const [x, y] of [[-3.3, 2.4], [-2.6, 2.7], [4, 2.2]]) { B(.42, .52, .03, M.frame, x, y, -3.18, room); B(.34, .44, .02, std(0xe8dcc6), x, y, -3.17, room, false); }
  // tables + chairs
  const chair = (x, z, yaw) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; room.add(g); B(.42, .05, .42, M.seat, 0, .46, 0, g); B(.42, .45, .04, M.chair, 0, .72, -.2, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(.04, .44, .04, M.chair, sx * .18, .22, sz * .18, g); };
  const table = (x, z) => { CYL(.42, .42, .04, M.top, x, .76, z, room, 32); CYL(.04, .04, .74, M.dark, x, .37, z, room, 10); CYL(.22, .26, .03, M.dark, x, .015, z, room, 20); };
  table(-3.6, .6); chair(-4.4, .6, Math.PI / 2); chair(-2.8, .6, -Math.PI / 2);
  table(3.5, 1.0); chair(4.25, 1.0, -Math.PI / 2); chair(2.75, 1.0, Math.PI / 2);
  table(2.9, 3.6); chair(2.9, 4.3, Math.PI); chair(2.9, 2.9, 0); table(-3.2, 3.6);
  const rug = mesh(new THREE.CircleGeometry(1.5, 40), M.rug, -3.6, .012, .6, room, false); rug.rotation.x = -Math.PI / 2;
  const rug2 = mesh(new THREE.PlaneGeometry(2.4, 3.4), M.rug, 0.4, .012, .3, room, false); rug2.rotation.x = -Math.PI / 2;
  for (const [x, z] of [[-3.6, .6], [3.5, 1.0]]) { CYL(.045, .04, .09, M.cupW, x + .12, .83, z + .08, room, 12); }
  B(.3, .02, .22, M.steel, 3.4, .79, 1.0, room); B(.3, .17, .01, M.dark, 3.4, .88, .9, room).rotation.x = -.25;
  // outside, seen through the window and the door
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), skyMat); sky.position.set(-16, 6, 1); sky.rotation.y = Math.PI / 2; scene.add(sky);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(20, 30), groundMat); ground.rotation.x = -Math.PI / 2; ground.position.set(-15, -.01, 2); scene.add(ground);
  for (const [z, h, w] of [[-6, 7, 5], [-.5, 5, 4.5], [5.2, 6, 5.5], [10.5, 8, 4]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(2, h, w), bldMat); b.position.set(-14, h / 2, z); scene.add(b); }
  for (const [z, s] of [[.6, 1], [2.4, .8], [6.4, 1.2], [-2.2, .9]]) { const t = new THREE.Group(); t.position.set(-8.6, 0, z); scene.add(t); CYL(.09, .12, 1.4 * s, std(0x4a3022), 0, .7 * s, 0, t, 8); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.7 * s, 14, 10), treeMat); m.position.set((R() - .5) * .5, (1.7 + R() * .7) * s, (R() - .5) * .5); t.add(m); } }
  scene.background = new THREE.Color(0x110b08);

  /* --- people --- */
  function person(o) {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const skin = std(o.skin, { roughness: .6 }), cloth = std(o.top), cloth2 = std(o.sleeve ?? o.top), pants = std(o.bottom), shoe = std(0x2a1a12), hair = std(o.hair, { roughness: .9 });
    const add = (geo, m, x, y, z, par = body) => mesh(geo, m, x, y, z, par);
    const cap = (r, len, m, y, par) => add(new THREE.CapsuleGeometry(r, Math.max(.001, len - 2 * r), 4, 10), m, 0, y, 0, par);
    const legs = {}, arms = {};
    for (const s of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(s * .09, .92, 0); body.add(hip);
      cap(.078, .47, pants, -.235, hip);
      const knee = new THREE.Group(); knee.position.y = -.47; hip.add(knee);
      cap(.062, .46, pants, -.23, knee); add(new THREE.BoxGeometry(.1, .07, .24), shoe, 0, -.46, .06, knee);
      legs[s] = { hip, knee };
      const sh = new THREE.Group(); sh.position.set(s * .205, 1.43, 0); body.add(sh);
      cap(.058, .3, cloth2, -.15, sh);
      const el = new THREE.Group(); el.position.y = -.3; sh.add(el);
      cap(.046, .28, o.longSleeve ? cloth2 : skin, -.14, el);
      const hd = new THREE.Group(); hd.position.y = -.29; el.add(hd); add(new THREE.SphereGeometry(.043, 12, 10), skin, 0, 0, 0, hd);
      sh.rotation.z = s * .08; el.rotation.x = -.15;
      arms[s] = { sh, el, hand: hd };
    }
    add(new THREE.CapsuleGeometry(.14, .06, 4, 12), pants, 0, .95, 0).scale.set(1, 1, .75);
    const torso = add(new THREE.CapsuleGeometry(.155, .34, 4, 14), cloth, 0, 1.2, 0); torso.scale.set(1, 1, .72);
    if (o.kurta) add(new THREE.CylinderGeometry(.165, .215, .56, 22), cloth, 0, .8, 0).scale.set(1, 1, .8);
    if (o.apron) { add(new THREE.BoxGeometry(.28, .6, .03), std(o.apron), 0, 1.02, .118); add(new THREE.BoxGeometry(.3, .03, .03), std(o.apron), 0, 1.32, .1); }
    if (o.scarf) { const t = add(new THREE.TorusGeometry(.11, .035, 8, 18), std(o.scarf), 0, 1.45, 0); t.rotation.x = Math.PI / 2; }
    add(new THREE.CylinderGeometry(.045, .05, .1, 10), skin, 0, 1.47, 0);
    const head = new THREE.Group(); head.position.y = 1.6; body.add(head);
    add(new THREE.SphereGeometry(.105, 22, 16), skin, 0, 0, 0, head).scale.set(.95, 1.1, 1);
    for (const s of [-1, 1]) add(new THREE.SphereGeometry(.012, 8, 6), std(0x1a1210), s * .04, .015, .098, head);
    add(new THREE.SphereGeometry(.014, 8, 6), std(0xb86a58), 0, -.04, .1, head).scale.set(2.2, .6, .5);
    const cp = add(new THREE.SphereGeometry(.114, 24, 14, 0, Math.PI * 2, 0, Math.PI * .55), hair, 0, .015, -.012, head); cp.rotation.x = -.5; cp.scale.set(1, 1.02, 1.04);
    if (o.long) { add(new THREE.CapsuleGeometry(.075, .2, 4, 10), hair, 0, -.1, -.075, head); }
    if (o.bun) add(new THREE.SphereGeometry(.05, 12, 10), hair, 0, .12, -.07, head);
    if (o.beard) add(new THREE.SphereGeometry(.1, 16, 12), hair, 0, -.06, .02, head).scale.set(1, .62, .9);
    if (o.cap) { add(new THREE.CylinderGeometry(.115, .12, .05, 20), std(o.cap), 0, .09, 0, head); }
    g.userData = { body, head, legs, arms };
    return g;
  }
  const P = {
    priya: person({ skin: 0xc58a62, hair: 0x1c1210, top: 0x1f6f78, sleeve: 0x1f6f78, bottom: 0xf1e7d4, kurta: true, bun: true, scarf: 0xe7c06a }),
    owner: person({ skin: 0xb27650, hair: 0x1a1210, top: 0xf2ebdd, bottom: 0x2a2a2e, apron: 0xb5543a, beard: true, longSleeve: true }),
    a: person({ skin: 0xd0a07a, hair: 0x3a2418, top: 0x8a5fa8, bottom: 0x2b3a55, long: true }),
    b: person({ skin: 0xa86e4a, hair: 0x120c0a, top: 0xd9a84a, bottom: 0x3a3a3a, longSleeve: true }),
    c: person({ skin: 0xc58a62, hair: 0x2a1a12, top: 0xe8e0d2, bottom: 0x2e4a3a, bun: true, long: true })
  };
  Object.values(P).forEach(p => scene.add(p));
  const sit = (p, x, z, yaw) => { p.position.set(x, 0, z); p.rotation.y = yaw; const u = p.userData; u.body.position.y = -.44; for (const s of [-1, 1]) { u.legs[s].hip.rotation.x = -Math.PI / 2; u.legs[s].knee.rotation.x = Math.PI / 2; } };
  sit(P.a, -4.25, .6, Math.PI / 2); sit(P.b, -2.95, .6, -Math.PI / 2); sit(P.c, 4.1, 1.0, -Math.PI / 2);
  P.owner.position.set(.55, 0, -2.35);

  /* --- props that move: cup, phone, standee, scan beam, steam, dust --- */
  const cup = new THREE.Group(); scene.add(cup);
  CYL(.04, .032, .09, M.cupW, 0, 0, 0, cup, 18); CYL(.036, .036, .004, M.coffee, 0, .043, 0, cup, 18);
  const saucer = CYL(.07, .06, .01, M.cupW, 0, -.05, 0, cup, 20); saucer.visible = false;
  const standee = new THREE.Group(); standee.position.set(1.35, 1.06, -1.55); scene.add(standee);
  B(.24, .015, .15, M.gold, 0, .008, 0, standee); const card = B(.25, .35, .012, M.card, 0, .2, 0, standee); card.rotation.x = -.14; B(.27, .37, .008, M.gold, 0, .2, -.008, standee, false).rotation.x = -.14;
  const standGlow = new THREE.PointLight(0xffd68a, 0, 1.6, 1.6); standGlow.position.set(1.35, 1.4, -1.2); scene.add(standGlow);
  const phone3 = new THREE.Group(); scene.add(phone3);
  B(.072, .15, .008, M.dark, 0, 0, 0, phone3, false);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.064, .14), new THREE.MeshBasicMaterial({ color: 0xffe3a8 })); scr.position.z = .0045; phone3.add(scr);
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xffd68a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(.12, 1, 28, 1, true), beamMat); beam.geometry.translate(0, -.5, 0); scene.add(beam);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd68a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(.13, .15, 40), ringMat); ring.position.set(1.35, 1.25, -1.5); scene.add(ring);
  const puffMat = () => new THREE.SpriteMaterial({ map: puff, transparent: true, opacity: 0, depthWrite: false, color: 0xffffff });
  const steam = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(puffMat()); s.userData = { k: i < 8 ? 0 : 1, t: R() }; scene.add(s); steam.push(s); }
  const dust = (() => { const n = 70, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = -4 + R() * 4.5; a[i * 3 + 1] = .3 + R() * 2.6; a[i * 3 + 2] = -1.5 + R() * 4; } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(a, 3)); const m = new THREE.PointsMaterial({ map: puff, size: .05, transparent: true, opacity: .5, depthWrite: false, color: 0xfff0d0 }); const pts = new THREE.Points(geo, m); scene.add(pts); return pts; })();

  /* --- lights --- */
  const hemi = new THREE.HemisphereLight(0xfff2e0, 0xd2b48c, .8); scene.add(hemi);
  const amb = new THREE.AmbientLight(0xffe2bd, .2); scene.add(amb);
  const sun = new THREE.DirectionalLight(0xffe0ad, 3); sun.target.position.set(0, 0, .4); scene.add(sun, sun.target);
  const sc = sun.shadow.camera; sc.left = -10; sc.right = 10; sc.top = 8; sc.bottom = -8; sc.near = .5; sc.far = 40; sun.shadow.bias = -.0006; sun.shadow.normalBias = .035;

  /* --- camera path (position, target, fov), Hermite through keys --- */
  const KEYS = [
    [0.00, 3.9, 2.0, 6.1, -.7, 1.25, -.6, 54],
    [0.10, 2.9, 1.8, 4.5, -.3, 1.2, -.9, 50],
    [0.20, 2.7, 1.65, 2.4, .45, 1.15, -1.2, 46],
    [0.30, 2.0, 1.5, 1.0, .5, 1.2, -1.4, 42],
    [0.40, 2.6, 1.5, 1.1, .9, 1.2, -1.1, 40],
    [0.47, 2.1, 1.42, .4, 1.0, 1.25, -1.15, 36],
    [0.86, 2.1, 1.42, .4, 1.0, 1.25, -1.15, 36],
    [0.91, 3.0, 1.9, 5.0, -1.0, 1.2, .5, 52],
    [0.935, 2.6, 1.7, 3.0, -.3, 1.2, -.4, 48],
    [0.958, 1.7, 1.55, 1.7, .35, 1.2, -1.5, 44],
    [1.00, .7, 2.7, 9.2, .1, 1.05, -.9, 52]
  ];
  const cam = new Float32Array(7);
  function camAt(p) {
    let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
    const k0 = KEYS[i], k1 = KEYS[i + 1], h = k1[0] - k0[0], t = clamp((p - k0[0]) / h);
    const t2 = t * t, t3 = t2 * t, h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
    const m = (a, j) => { const kp = KEYS[a - 1], kn = KEYS[a + 1]; return kp && kn ? (kn[j] - kp[j]) / (kn[0] - kp[0]) : 0; };
    for (let j = 1; j <= 7; j++) cam[j - 1] = h00 * k0[j] + h10 * h * m(i, j) + h01 * k1[j] + h11 * h * m(i + 1, j);
    return cam;
  }

  /* --- Priya's route and the animation rig --- */
  const ROUTE = [[-5.9, 3.7], [-3.9, 3.7], [-1.9, 2.3], [-.2, .9], [.4, -.55]];
  const segs = []; let routeLen = 0; for (let i = 1; i < ROUTE.length; i++) { const l = Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]); segs.push(l); routeLen += l; }
  const routeAt = s => { let d = s * routeLen; for (let i = 0; i < segs.length; i++) { if (d <= segs[i] || i === segs.length - 1) { const t = clamp(d / segs[i]), a = ROUTE[i], b = ROUTE[i + 1]; return { x: lerp(a[0], b[0], t), z: lerp(a[1], b[1], t), h: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } d -= segs[i]; } };
  const angLerp = (a, b, t) => { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * t; };
  const walkPose = (pr, ph, amp) => { const u = pr.userData; for (const s of [-1, 1]) { const w = Math.sin(ph + (s > 0 ? Math.PI : 0)); u.legs[s].hip.rotation.x = w * .55 * amp; u.legs[s].knee.rotation.x = Math.max(0, -Math.sin(ph + (s > 0 ? Math.PI : 0) + .7)) * .7 * amp; u.arms[s].sh.rotation.x = -w * .45 * amp; u.arms[s].el.rotation.x = -.15 - .2 * amp; } u.body.position.y = Math.abs(Math.sin(ph)) * .02 * amp; };
  const armPose = (arm, sx, sz, ex) => { arm.sh.rotation.x = sx; arm.sh.rotation.z = sz; arm.el.rotation.x = ex; };
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), lookTarget = new THREE.Vector3();
  const priya = P.priya.userData, owner = P.owner.userData;
  const CUP_SPOT = new THREE.Vector3(.12, 1.09, -1.05);
  const anchors = { bill: new THREE.Vector3(.5, 1.45, -1.1), head: () => tmp.set(P.priya.position.x, 2.0, P.priya.position.z) };
  const hh = (a, out) => { a.hand.getWorldPosition(out); return out; };

  function update(p, t, night, dt) {
    const day2 = ramp(p, .865, .885);
    const dip = ramp(p, .84, .872) * (1 - ramp(p, .886, .915));
    /* camera */
    const c = camAt(p);
    const asp = camera.aspect, port = clamp((1.2 - asp) / .8);
    camera.fov = Math.min(80, c[6] * lerp(1, 1.55, port)); camera.updateProjectionMatrix();
    camera.position.set(c[0], c[1], c[2]);
    lookTarget.set(c[3], c[4], c[5]); camera.lookAt(lookTarget);
    /* Priya */
    const pr = P.priya;
    const s1 = lin(p, .02, .215), s2 = lin(p, .895, .955);
    const day = p > .885;
    const s = day ? s2 : s1;
    pr.visible = !(p > .876 && p < .893) && p >= .02 - 1e-6 || (p < .02 && false);
    pr.visible = (p < .876 && p > .015) || p >= .893;
    const rt = routeAt(easeOut(s) * .15 + s * .85);
    const arrived = s >= 1;
    const turn = day ? ramp(p, .95, .965) : ramp(p, .33, .375);
    const faceStand = Math.PI - .55, faceOwner = Math.PI;
    const baseH = angLerp(rt.h, Math.PI, ramp(s, .78, 1));
    pr.position.set(rt.x, 0, rt.z);
    pr.rotation.y = arrived ? (day ? angLerp(Math.PI, Math.PI - .25, turn) : angLerp(Math.PI, faceStand, turn)) : baseH;
    const walking = !arrived && s > 0;
    if (walking) walkPose(pr, s * routeLen / .55 * Math.PI, 1);
    else { walkPose(pr, 0, 0); }
    // arms: sip, set down, phone
    const L = priya.arms[1], Rr = priya.arms[-1];
    if (!day) {
      const idle = Math.sin(t * 1.3) * .02;
      priya.body.position.y += idle;
      const grab = ramp(p, .2, .225), sip = ramp(p, .235, .26) * (1 - ramp(p, .285, .305)), down = ramp(p, .305, .33);
      const hold = grab * (1 - down);
      armPose(L, -lerp(.1, 1.15, hold) - sip * .45 + (arrived ? 0 : 0), .08, -lerp(.15, .4, hold) - sip * 1.55);
      const ph = ramp(p, .345, .395) * (1 - ramp(p, .5, .55));
      armPose(Rr, -lerp(.1, 1.2, ph), -.08 - ph * .2, -lerp(.15, .55, ph));
      if (arrived && p < .205) { armPose(L, -.1, .08, -.15); }
      if (!arrived) { armPose(L, L.sh.rotation.x, .08, L.el.rotation.x); }
    } else {
      armPose(L, -.1 - ramp(p, .955, .975) * 0, .08, -.15);
      const wave = ramp(p, .96, .975) * (1 - ramp(p, .99, 1));
      armPose(Rr, -.1 - wave * 2.3, -.08 - wave * .35, -.15 - wave * .5 + Math.sin(t * 7) * .35 * wave);
    }
    /* owner: preps drinks, hands the cup over, then recognises her on day 2 */
    const oh = P.owner; oh.rotation.y = 0;
    const o = owner, hand = ramp(p, .15, .19) * (1 - ramp(p, .19, .22));
    const prep = Math.sin(t * 1.6);
    let osx = -.5 - .2 * prep, oex = -.7;
    armPose(o.arms[-1], -.9 - hand * .6 + (day ? 0 : 0), -.08, -.7 + hand * .5 + prep * .1);
    armPose(o.arms[1], -.55 + prep * .12, .08, -.9);
    o.head.rotation.y = Math.sin(t * .6) * .1;
    if (day || p > .93) {
      const rec = ramp(p, .925, .96);
      const w = ramp(p, .955, .975) * (1 - ramp(p, .99, 1));
      o.head.rotation.y = lerp(o.head.rotation.y, -.25, rec); o.head.rotation.x = rec * .06;
      armPose(o.arms[1], lerp(-.55, -.12, rec) - w * 2.6, .08 + w * .45, lerp(-.9, -.15, rec) - w * .4 + Math.sin(t * 7) * .38 * w);
      armPose(o.arms[-1], lerp(-.9, -.1, rec), -.08, lerp(-.7, -.15, rec));
    }
    // seated guests: tiny life
    for (const [k, ph] of [['a', 0], ['b', 1.7], ['c', 3.1]]) { const u = P[k].userData; u.head.rotation.y = Math.sin(t * .5 + ph) * .18; u.head.rotation.x = Math.sin(t * .35 + ph) * .05; const lift = Math.max(0, Math.sin(t * .4 + ph * 2)); armPose(u.arms[k === 'c' ? 1 : -1], -.9 - lift * .3, k === 'c' ? .1 : -.1, -.9 - lift * 1.1); armPose(u.arms[k === 'c' ? -1 : 1], -.9, k === 'c' ? -.1 : .1, -.9 + Math.sin(t * 5 + ph) * .08); }
    /* cup travels owner hand -> counter -> Priya -> counter */
    P.priya.updateMatrixWorld(true); P.owner.updateMatrixWorld(true);
    hh(o.arms[-1], tmp); tmp.y += .05; tmp.z += .03;
    const cupHidden = day || p > .88;
    if (p < .2) cup.position.copy(tmp).lerp(CUP_SPOT, ramp(p, .16, .195));
    else { hh(L, tmp2); tmp2.y += .04; cup.position.copy(CUP_SPOT).lerp(tmp2, ramp(p, .2, .235)); if (p > .3) cup.position.copy(tmp2).lerp(CUP_SPOT, ramp(p, .305, .33)); }
    cup.visible = !cupHidden; saucer.visible = p > .32;
    /* phone + scan beam */
    const phoneOn = ramp(p, .35, .375) * (1 - ramp(p, .5, .52));
    phone3.visible = phoneOn > .01 && !day;
    hh(Rr, tmp); phone3.position.copy(tmp).add(tmp2.set(0, .05, 0));
    phone3.lookAt(camera.position);
    const scanA = ramp(p, .4, .42) * (1 - ramp(p, .5, .52));
    const pulse = .5 + .5 * Math.sin(t * 7);
    beam.visible = ring.visible = scanA > .01 && !day;
    if (beam.visible) {
      tmp2.set(1.35, 1.24, -1.5).sub(phone3.position); const L2 = tmp2.length();
      beam.position.copy(phone3.position); beam.scale.set(1, L2, 1); beam.quaternion.setFromUnitVectors(tmp.set(0, -1, 0), tmp2.normalize());
      beamMat.opacity = scanA * (.14 + .12 * pulse);
      ring.scale.setScalar(.7 + ((t * 1.4) % 1) * .8); ringMat.opacity = scanA * (1 - ((t * 1.4) % 1)) * .8; ring.lookAt(camera.position);
    }
    scr.material.color.setHex(0xffe3a8);
    /* clock: morning, then the hands race to the afternoon */
    const sp = ramp(p, .852, .9);
    hHand.rotation.z = -(lerp(Math.PI * 2 * 9.1 / 12, Math.PI * 2 * (16.5 / 12 + 1), sp));
    mHand.rotation.z = -(lerp(Math.PI * 2 * .1, Math.PI * 2 * (.5 + 8), sp));
    /* steam */
    for (const st of steam) {
      const u = st.userData; const ph = (t * .35 + u.t) % 1;
      if (u.k === 0) st.position.set(-1.4 + (u.t - .5) * .12 + Math.sin(ph * 6) * .03, 1.5 + ph * .5, -2.85); else st.position.set(cup.position.x + Math.sin(ph * 5 + u.t * 9) * .02, cup.position.y + .08 + ph * .22, cup.position.z);
      const k = u.k === 1 && (cupHidden) ? 0 : 1;
      st.material.opacity = Math.sin(ph * Math.PI) * (u.k ? .28 : .22) * k * (.55 + .45 * (1 - night * .3)); st.scale.setScalar(u.k ? .07 + ph * .1 : .12 + ph * .22);
    }
    const dpos = dust.geometry.attributes.position; for (let i = 0; i < dpos.count; i++) { dpos.setY(i, dpos.getY(i) + Math.sin(t * .5 + i) * .0007); dpos.setX(i, dpos.getX(i) + Math.cos(t * .3 + i * 2) * .0005); } dpos.needsUpdate = true;
    /* light: theme (night) x day2 x the dissolve dip */
    const L0 = 1 - night, d2 = day2;
    const col = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), night);
    sun.color.copy(col(d2 ? 0xffcf94 : 0xffe6b8, d2 ? 0xb99bdc : 0x9fb6ff));
    sun.intensity = lerp(lerp(3.4, 3.8, d2), lerp(.5, .35, d2), night);
    sun.position.set(-11, lerp(5.0, 3.6, d2), lerp(1.4, 3.2, d2));
    hemi.color.copy(col(d2 ? 0xffe2c0 : 0xfff3e2, 0x4a3a52)); hemi.groundColor.copy(col(0xd2b48c, 0x2a1810)); hemi.intensity = lerp(1.0, .38, night);
    amb.intensity = lerp(.22, .12, night);
    const pend = lerp(.18, 1, night) * (1 + d2 * .1);
    plights.forEach(pl => { pl.intensity = lerp(2.5, 14, night) * (1); });
    bulbs.forEach(b => { b.emissiveIntensity = lerp(.5, 2.4, night); });
    standGlow.intensity = lerp(.4, 2.6, night) * ramp(p, .33, .4) * (1 - ramp(p, .5, .55));
    renderer.toneMappingExposure = lerp(1.0, .95, night) * (1 - .96 * dip);
    tints.forEach(([m, l, d]) => m.color.copy(l).lerp(d, night));
    outside.forEach(([m, l, d, l2, d2c]) => { m.color.copy(l).lerp(l2, d2).lerp(new THREE.Color(d).lerp(d2c, d2), night); });
    scene.background.copy(col(0xe8dcc6, 0x110b08));
    dust.material.opacity = lerp(.55, .12, night) * (1 - d2 * .2);
    dust.visible = quality.shadows || night < .5;
    scene.fog = null;
  }

  /* --- quality tiers --- */
  const quality = { dpr: 2, shadows: true };
  const TIERS = [{ dpr: tier0 ? 1.5 : 2, shadows: true, size: tier0 ? 1024 : 2048 }, { dpr: 1.25, shadows: true, size: 1024 }, { dpr: 1, shadows: false, size: 512 }];
  let tier = tier0 ? 0 : 0;
  function setTier(i) {
    tier = i; const T = TIERS[i]; quality.dpr = T.dpr; quality.shadows = T.shadows;
    renderer.shadowMap.enabled = T.shadows; sun.castShadow = T.shadows;
    if (sun.shadow.mapSize.x !== T.size) { sun.shadow.mapSize.set(T.size, T.size); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    resize();
  }
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, quality.dpr)); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const render = () => renderer.render(scene, camera);
  const project = v => { tmp.copy(v).project(camera); return { x: tmp.x * .5 + .5, y: .5 - tmp.y * .5 }; };
  function dispose() {
    scene.traverse(o => { o.geometry?.dispose?.(); const m = o.material; if (m) [].concat(m).forEach(mm => { for (const k in mm) if (mm[k]?.isTexture) mm[k].dispose(); mm.dispose(); }); });
    renderer.dispose(); renderer.forceContextLoss?.();
  }
  setTier(tier0);
  update(0, 0, S.night, 0); render();
  return { update, render, resize, setTier, dispose, project, anchors };
}
