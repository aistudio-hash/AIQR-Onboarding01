// AIQR opening and landing page; the story itself is in world.js and cast.js. No framework, no backend.
// Set this to a real URL to connect the call-request form (POST, JSON body).
const CALLBACK_ENDPOINT = null;

const $ = (id) => document.getElementById(id);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const state = { ind: null, name: '', type: '', portal: 0 };

/* ---------- Landing ---------- */
// Category chooser: a small stack of symbols that fans out into all 15 types. Built as a listbox for keyboard and screen readers.
const ddBtn = $('bizType'), ddList = $('bizList');
let ddValue = '', ddActive = 0, ddAcross = 1, ddDown = 1;
const symbol = (d) => `<svg class="line" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`; // an outline icon
const avatar = (i) => `<i class="avatar" style="--tint:${INDUSTRIES[i].tint}">${symbol(INDUSTRIES[i].icon)}</i>`;
ddBtn.innerHTML = `<span class="stack">${[2, 1, 0].map(avatar).join('')}</span>Choose your business`;
INDUSTRIES.forEach((ind, i) => {
  const li = document.createElement('li');
  Object.assign(li, { id: 'opt-' + ind.id, role: 'option', innerHTML: `${avatar(i)}<span>${esc(ind.label)}</span>`, ariaSelected: 'false' });
  li.dataset.i = i;
  li.style.setProperty('--i', i);
  ddList.append(li);
});
const opts = [...ddList.children];
function ddOpen(open) {
  if (open && document.body.classList.contains('portaling')) return;
  if (open) fan();
  ddList.classList.toggle('open', open); // CSS moves every symbol from the stack to its place, and back
  ddBtn.parentElement.classList.toggle('open', open);
  ddBtn.setAttribute('aria-expanded', open);
  document.body.classList.toggle('choosing', open);
  if (open) { ddList.focus({ preventScroll: true }); ddMove(Math.max(0, INDUSTRIES.findIndex((i) => i.id === ddValue))); }
}
// Work out where each symbol lands. Wide screens: two arcs opening to the right of the card. Phones: a full page, three across.
function fan() {
  const b = ddBtn.getBoundingClientRect(), n = opts.length, place = (o, x, y, r) => { o.style.setProperty('--x', x + 'px'); o.style.setProperty('--y', y + 'px'); o.style.setProperty('--r', r + 'deg'); };
  ddList.style.setProperty('--ox', b.left + 34 + 'px');
  ddList.style.setProperty('--oy', b.top + b.height / 2 + 'px');
  ddList.scroll0 = scrollY;
  if (innerWidth <= 760) {
    const cols = 3, w = (innerWidth - 24) / cols, rows = Math.ceil(n / cols), h = Math.min(118, (innerHeight - 112) / rows), top = 92 + Math.max(0, (innerHeight - 112 - rows * h) / 3);
    opts.forEach((o, i) => {
      const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols), c = i % cols - (inRow - 1) / 2;
      place(o, innerWidth / 2 + c * w, top + 30 + row * h, c * 6);
    });
    [ddAcross, ddDown] = [1, cols];
  } else {
    const inner = 7, left = $('ask').getBoundingClientRect().right + 20, room = Math.min(innerWidth - left - 130, 420), col = Math.max(192, room * 0.52), bulge = Math.min(74, Math.max(20, room - col));
    const top = 104, span = Math.min(innerHeight - top - 48, 620), cy = top + span / 2 + Math.max(0, (innerHeight - top - 48 - span) / 2);
    opts.forEach((o, i) => {
      const out = i >= inner, k = out ? i - inner : i, m = out ? n - inner : inner, t = (k / (m - 1)) * 2 - 1; // -1 top … 1 bottom
      place(o, left + (out ? col : 0) + bulge * Math.cos(t * 1.25), cy + (t * span * (out ? 1 : 0.86)) / 2, t * 10);
    });
    [ddAcross, ddDown] = [inner, 1];
  }
}
function ddMove(i) {
  ddActive = clamp(i, 0, opts.length - 1);
  opts.forEach((o, k) => o.classList.toggle('active', k === ddActive));
  ddList.setAttribute('aria-activedescendant', opts[ddActive].id);
}
function ddPick(i) {
  const ind = INDUSTRIES[i];
  ddValue = ind.id;
  opts.forEach((o, k) => o.setAttribute('aria-selected', k === i));
  ddBtn.innerHTML = avatar(i) + esc(ind.label);
  ddBtn.classList.add('has');
  $('stepType').classList.add('chosen'); // on phones the Next button appears only now, so the phone below moves
  fitPhone();
  $('otherType').hidden = ind.id !== 'other';
  setCategory(ind); // the choice brings in that category's background, palette and sample profile
  ddOpen(false);
  (ind.id === 'other' ? $('otherType') : ddBtn).focus();
}
ddBtn.addEventListener('click', () => ddOpen(ddBtn.getAttribute('aria-expanded') !== 'true'));
ddBtn.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); ddOpen(true); } });
ddList.addEventListener('click', (e) => { const o = e.target.closest('li'); if (o) ddPick(+o.dataset.i); else { ddOpen(false); ddBtn.focus({ preventScroll: true }); } });
ddList.addEventListener('keydown', (e) => {
  const k = e.key;
  if (k === 'Tab') return ddOpen(false);
  if (k === 'ArrowDown' || k === 'ArrowUp') ddMove(ddActive + (k === 'ArrowDown' ? ddDown : -ddDown));
  else if (k === 'ArrowRight' || k === 'ArrowLeft') ddMove(ddActive + (k === 'ArrowRight' ? ddAcross : -ddAcross));
  else if (k === 'Home' || k === 'End') ddMove(k === 'Home' ? 0 : opts.length);
  else if (k === 'Enter' || k === ' ') ddPick(ddActive);
  else if (k === 'Escape') { ddOpen(false); ddBtn.focus(); }
  else return;
  e.preventDefault();
});
addEventListener('resize', () => ddList.classList.contains('open') && fan());
addEventListener('scroll', () => { if (ddList.classList.contains('open') && Math.abs(scrollY - ddList.scroll0) > 24) ddOpen(false); }, { passive: true });
ddList.addEventListener('focusout', (e) => { if (e.relatedTarget !== ddBtn) ddOpen(false); });

$('stepType').addEventListener('submit', (e) => {
  e.preventDefault();
  const ind = INDUSTRIES.find((i) => i.id === ddValue), other = $('otherType').value.trim();
  if (!ind) return ddOpen(true);
  if (ind.id === 'other' && !other) return $('otherType').focus();
  state.ind = ind;
  state.type = ind.id === 'other' ? other.toLowerCase() : '';
  showStep('stepName', 'bizName');
});
$('backToType').addEventListener('click', () => showStep('stepType', 'bizType'));
$('stepName').addEventListener('submit', (e) => {
  e.preventDefault();
  state.name = $('bizName').value.trim().replace(/\s+/g, ' ');
  if (!state.name) return $('bizName').focus();
  startStory();
});
function showStep(id, focusId) {
  $('stepType').hidden = id !== 'stepType';
  $('stepName').hidden = id !== 'stepName';
  $(focusId).focus({ preventScroll: true });
  if (window.fitPhone) fitPhone();
}

// Sample profile inside the phone: tabs switch the content, actions open a sample view of what they lead to.
const turn = $('turn'), phone = $('phone'), spin = $('spin'), front = $('front');
/* ---------- Category theme: background image, palette and sample profile ---------- */
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (c) => { const [r, g, b] = c.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
// Move a colour away from another (toward black or white) only as far as needed to reach a contrast ratio.
function apart(c, from, ratio) {
  const pole = lum(from) > lum(c) ? [0, 0, 0] : [255, 255, 255];
  let out = c;
  for (let t = 0.04; contrast(out, from) < ratio && t <= 1; t += 0.04) out = c.map((v, i) => Math.round(v + (pole[i] - v) * t));
  return out;
}
// The three palette colours are used as given. The derived ones only exist so text is always readable.
function themeVars([bgHex, accHex, inkHex]) {
  const bg = hexRgb(bgHex), acc = hexRgb(accHex), ink = hexRgb(inkHex);
  const deep = apart(bg, ink, 5.5);
  const lightInk = lum(ink) > lum(deep), paper = lightInk ? ink : deep, paperInk = apart(lightInk ? deep : ink, paper, 9);
  const cands = [paperInk, paper, [255, 255, 255], [16, 16, 16]];
  const onAcc = cands.find((c) => contrast(c, acc) >= 4.5) || cands.sort((x, y) => contrast(y, acc) - contrast(x, acc))[0];
  const t = { bg, deep, ink, acc, 'on-acc': onAcc, 'acc-ink': contrast(acc, deep) >= 3 ? acc : ink, paper, 'paper-ink': paperInk };
  return Object.fromEntries(Object.entries(t).map(([k, v]) => [`--${k}-rgb`, v.join(' ')]));
}
// self-check: every supplied palette must end up with readable text on its panels and on its accent
INDUSTRIES.forEach((ind) => {
  const v = themeVars(ind.palette), c = (k) => v[k].split(' ').map(Number);
  console.assert(contrast(c('--ink-rgb'), c('--deep-rgb')) >= 4.5 && contrast(c('--on-acc-rgb'), c('--acc-rgb')) >= 4.5 && contrast(c('--paper-ink-rgb'), c('--paper-rgb')) >= 7, 'low contrast in theme', ind.id);
});
function applyTheme(vars) {
  const root = document.documentElement;
  root.classList.add('theming');
  Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
  $('themeColor').content = `rgb(${vars['--deep-rgb'].replaceAll(' ', ',')})`;
  clearTimeout(applyTheme.t);
  applyTheme.t = setTimeout(() => root.classList.remove('theming'), 1000);
}
// Only the chosen category's image is ever loaded.
let sceneToken = 0;
function addScene(ind, cls = '') {
  const sc = document.createElement('div'), vars = themeVars(ind ? ind.palette : DEFAULT_PALETTE);
  sc.className = 'scene ' + cls;
  sc.setAttribute('aria-hidden', 'true');
  sc.style.setProperty('--bg-rgb', vars['--bg-rgb']);
  if (ind) sc.append(Object.assign(new Image(), { alt: '', decoding: 'async', src: `backgrounds/${ind.bg}` }));
  return sc;
}
function setCategory(ind) {
  if (ind === cur && sceneToken) return;
  const token = ++sceneToken, pin = $('heroPin'), sc = addScene(ind);
  warm(ind.id);
  const swap = () => {
    if (token !== sceneToken) return; // a later choice has taken over
    pin.querySelectorAll('.scene').forEach((x) => x.remove());
    pin.prepend(sc);
    applyTheme(themeVars(ind.palette));
    renderProfile(ind);
  };
  const ready = Promise.all([sc.querySelector('img').decode().catch(() => {}), document.fonts?.load('800 100px Manrope').catch(() => {})]);
  if (reduced.matches) ready.then(swap); else letterPortal(ind, ready, swap, () => token === sceneToken);
}

/* ---------- Letter portal: the category's name fills the screen, its letters open onto the new theme, and the view flies through one of them ---------- */
async function letterPortal(ind, ready, swap, current) {
  document.querySelector('.letters')?.remove();
  const cv = Object.assign(document.createElement('canvas'), { className: 'letters' }), g = cv.getContext('2d');
  const W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2), v = themeVars(ind.palette);
  const veil = { acc: v['--acc-rgb'], ink: v['--ink-rgb'], dark: '16 20 24' }[ind.veil || 'acc'];
  cv.width = W * dpr; cv.height = H * dpr;
  cv.setAttribute('aria-hidden', 'true');
  document.body.classList.add('portaling');
  await ready;
  if (!current()) return; // a later choice has taken over
  document.body.append(cv);

  // lay the name out, on two lines on narrow screens
  const cut = ind.label.lastIndexOf(' '), lines = W < 760 && cut > 0 ? [ind.label.slice(0, cut), ind.label.slice(cut + 1)] : [ind.label];
  const font = (px) => `800 ${px}px Manrope, system-ui, sans-serif`;
  g.font = font(100);
  const size = Math.min(H * 0.36, (W * 0.88 * 100) / Math.max(...lines.map((l) => g.measureText(l).width)));
  g.font = font(size);
  const glyphs = lines.flatMap((l, row) => {
    const x0 = (W - g.measureText(l).width) / 2, y = H / 2 + size * 0.35 + (row - (lines.length - 1) / 2) * size * 1.02;
    return [...l].map((ch, k) => ({ ch, x: x0 + g.measureText(l.slice(0, k + 1)).width - g.measureText(ch).width, y }));
  });
  const { x: px, y: py, r } = widestInk(glyphs, font(size), W, H);
  const zoomEnd = (Math.hypot(W, H) / 2 / r) * 1.15; // big enough for that stroke to cover the whole screen

  const T = { cover: 240, letters: 640, hold: 340, zoom: 950 }, t1 = T.cover, t2 = t1 + T.letters, t3 = t2 + T.hold, end = t3 + T.zoom, t0 = performance.now();
  let swapped = false;
  (function frame(now) {
    const t = Math.max(0, now - t0);
    if (t >= t1 && !swapped) { swapped = true; swap(); } // the page changes only while it is completely covered
    if (!cv.isConnected) return;
    if (t >= end) { cv.remove(); return document.body.classList.remove('portaling'); }
    const z = clamp((t - t3) / T.zoom), e = z * z * (3 - 2 * z), s = Math.exp(Math.log(zoomEnd) * e), m = clamp(e * 2.2);
    if (z > 0.45) document.body.classList.remove('portaling'); // the card and phone return while the view is still flying in
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, W, H);
    g.globalAlpha = clamp(t / T.cover);
    g.fillStyle = `rgb(${veil.replaceAll(' ', ',')})`;
    g.fillRect(0, 0, W, H);
    if (t > t1) {
      g.globalCompositeOperation = 'destination-out';
      // the chosen stroke drifts to the middle of the screen as it grows
      g.translate(lerp(px, W / 2, m), lerp(py, H / 2, m)); g.scale(s, s); g.translate(-px, -py);
      glyphs.forEach((c, k) => {
        const q = clamp((t - t1 - (k * (T.letters - 380)) / glyphs.length) / 380), o = 1 - (1 - q) ** 3;
        g.globalAlpha = o;
        g.fillText(c.ch, c.x, c.y + (1 - o) * size * 0.35);
      });
      g.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
  })(t0);
}
// The point in the name with the most ink around it, preferring the middle of the word: the safest place to fly through.
function widestInk(glyphs, font, W, H) {
  const k = Math.min(1, 700 / W), w = Math.ceil(W * k), h = Math.ceil(H * k), c = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true });
  c.scale(k, k); c.font = font;
  glyphs.forEach((o) => c.fillText(o.ch, o.x, o.y));
  const px = c.getImageData(0, 0, w, h).data, d = new Float32Array(w * h), D = Math.SQRT2;
  for (let i = 0; i < d.length; i++) d[i] = px[i * 4 + 3] > 200 ? 1e4 : 0;
  // two-pass distance transform: how far each inked pixel is from the edge of its stroke
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + D, d[i - w + 1] + D); }
  let best = { score: -1, x: W / 2, y: H / 2, r: 1 };
  for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
    const i = y * w + x;
    if (!d[i]) continue;
    d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + D, d[i + w - 1] + D);
    const score = d[i] * (1 - 0.35 * Math.abs(x / w - 0.5));
    if (score > best.score) best = { score, x: x / k, y: y / k, r: Math.max(1, (d[i] - 1) * 0.92 / k) };
  }
  return best;
}

/* ---------- Sample profile in the phone. Every action opens a working demo of where it leads. ---------- */
let cur = null; // the category whose sample business is on show
const face = () => `style="background-position:${(INDUSTRIES.findIndex((i) => i.id === cur.id) / (INDUSTRIES.length - 1)) * 100}% 0"`; // the owner's face, from the strip of avatars
const cover = () => `style="background-image:url(images/${cur.id}.webp)"`;
const BK = '<button type="button" class="bk" data-back aria-label="Back to the profile">‹</button>';
const glyph = (d) => `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
// Brand glyphs are the unmodified Simple Icons paths (CC0).
const ICON = {
  whatsapp: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z',
  instagram: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077',
  facebook: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z',
  directions: 'M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.600a2.600 2.600 0 1 1 0-5.200 2.600 2.600 0 0 1 0 5.200z',
  website: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.900 6h-2.900a15.700 15.700 0 0 0-1.400-3.600A8 8 0 0 1 18.900 8zM12 4c.8 1.200 1.500 2.500 1.900 4h-3.800c.4-1.500 1.100-2.800 1.900-4zM4.300 14a8.300 8.300 0 0 1 0-4h3.400a16.500 16.500 0 0 0 0 4H4.300zm.8 2H8c.3 1.300.8 2.500 1.400 3.600A8 8 0 0 1 5.100 16zM8 8H5.100a8 8 0 0 1 4.300-3.600C8.800 5.500 8.300 6.700 8 8zm4 12c-.8-1.200-1.500-2.500-1.900-4h3.800c-.4 1.500-1.100 2.800-1.900 4zm2.300-6H9.700a14.700 14.700 0 0 1 0-4h4.700a14.700 14.700 0 0 1-.1 4zm.3 5.600c.6-1.100 1.100-2.300 1.400-3.600h2.900a8 8 0 0 1-4.300 3.600zM16.400 14a16.500 16.500 0 0 0 0-4h3.400a8.300 8.300 0 0 1 0 4h-3.400z',
  phone: 'M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .57 3.6 1 1 0 0 1-.25 1z',
};

function renderProfile(ind) {
  cur = ind;
  const s = ind.sample, open = s.t || '10 am – 9 pm', place = s.k.split(' · ')[1];
  const rows = (items) => `<ul class="rows">${items.map((x, i) => `<li><span>${x}</span>${i ? '' : '<em>Popular</em>'}</li>`).join('')}</ul>`;
  $('profile').innerHTML = `<i class="cover-pic" ${cover()}></i>
    <div class="id"><i class="ava" ${face()}></i>${fakeQR(s.n)}</div>
    <strong class="nm">${s.n}</strong><span class="kind">${s.k}</span>
    <div class="acts">${[['WhatsApp', 'whatsapp'], ['Call', 'phone'], ['Directions', 'directions'], ['Website', 'website'], ['Instagram', 'instagram'], ['Facebook', 'facebook']].map(([a, i]) => `<button type="button" data-sheet="${a.toLowerCase()}"><i class="ic ${i}">${glyph(ICON[i])}</i>${a}</button>`).join('')}</div>
    <div class="tabs" role="tablist" aria-label="Profile sections">${[['about', 'About'], ['services', 'Services'], ['offers', 'Offers'], ['book', 'Book'], ['ai', 'Ask AI']].map(([k, l], i) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${!i}">${l}</button>`).join('')}</div>
    <div class="tabpanel" id="tab-about" role="tabpanel"><p class="desc">${s.d}</p><ul class="rows"><li><span>Open today</span><em>${open}</em></li><li><span>${place}</span></li></ul></div>
    <div class="tabpanel" id="tab-services" role="tabpanel" hidden>${rows(s.s)}</div>
    <div class="tabpanel" id="tab-offers" role="tabpanel" hidden><div class="offer"><strong>${s.o[0]}</strong><span>${s.o[1]}</span></div><button type="button" class="cta" data-say="Sample: shows the offer at the counter">Get offer</button></div>
    <div class="tabpanel" id="tab-book" role="tabpanel" hidden><div class="slots"><button type="button" data-slot>Today · 4:30 pm</button><button type="button" data-slot class="sel">Today · 7:00 pm</button><button type="button" data-slot>Tomorrow · 11:00 am</button></div><button type="button" class="cta" data-say="Sample only: nothing was booked">${s.b}</button></div>
    <div class="tabpanel" id="tab-ai" role="tabpanel" hidden><p class="bub out">${s.q}</p><p class="bub in">${s.a}</p>${s.note ? `<small>${s.note}</small>` : ''}<button type="button" class="cta" data-say="Sample: opens the AI assistant">Ask a question</button></div>
    <p class="note" id="sampleNote" role="status">Sample profile</p>`;
  $('backName').innerHTML = s.n;
  $('qrBig').innerHTML = fakeQR(s.n);
  $('sheet').hidden = true;
  delete $('front').dataset.sheet;
}
const VERIFIED = '<svg class="tick" viewBox="0 0 24 24" role="img" aria-label="Verified"><path fill="#1d8bf0" d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m8.500 12.200 2.400 2.400 4.600-4.800" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SHEETS = {
  whatsapp: (s) => `<div class="app wa"><header>${BK}<i class="av" ${face()}></i><div><strong>${s.n} ${VERIFIED}</strong><span>Business account</span></div>${glyph(ICON.whatsapp)}</header>
    <div class="chat" id="waChat"><p class="in">Hello 👋 Welcome to ${s.n}. How can we help?<time>6:02 pm</time></p><p class="out">${s.ask}<time>6:03 pm ✓✓</time></p><p class="in">${s.rep}<time>6:03 pm</time></p><p class="out">Thank you!<time>6:04 pm ✓✓</time></p></div>
    <form class="composer" data-wa><input type="text" aria-label="Message" placeholder="Message" maxlength="60" autocomplete="off"><button type="submit" aria-label="Send">➤</button></form></div>`,
  call: (s) => `<div class="app call">${BK}<i class="av big" ${face()}></i><strong>${s.n}</strong><span class="st">Mobile · +91 98XXX XXXXX</span>
    <button type="button" class="dial" data-call aria-label="Call">${glyph(ICON.phone)}</button><span class="lbl">Call</span></div>`,
  directions: (s) => `<div class="app maps">${BK}<span class="search">${s.n}</span>
    <svg class="mapsvg" viewBox="0 0 272 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="272" height="300" fill="#e8eaed"/><path d="M-10 262Q96 214 150 320" fill="none" stroke="#aadaff" stroke-width="44"/><rect x="204" y="118" width="80" height="70" rx="8" fill="#c8e6c9"/><g fill="none" stroke="#fff" stroke-linecap="round"><path stroke-width="12" d="M-10 130H290M-10 208H290M60-10V310M190-10V310"/><path stroke-width="6" d="M-10 70H290M125-10V310M246-10V310"/></g><path d="M60 268V208H190V112" fill="none" stroke="#1a73e8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="60" cy="268" r="8" fill="#1a73e8" stroke="#fff" stroke-width="3"/><path d="M190 112c-9-12-14-19-14-26a14 14 0 0 1 28 0c0 7-5 14-14 26z" fill="#ea4335"/><circle cx="190" cy="86" r="5" fill="#fff"/></svg>
    <div class="card"><strong>${s.n}</strong><span>${s.k.split(' · ')[1]}</span><span class="eta"><b>12 min</b> · 3.4 km</span><button type="button" class="go" data-nav>Start</button></div></div>`,
  website: (s) => `<div class="app site"><header class="chrome">${BK}<span class="url">${s.h.replace(/[^a-z0-9]/g, '')}.example</span></header>
    <div class="page"><nav><b>${s.n}</b></nav><div class="shot" ${cover()}><h3>${s.tag}</h3></div><p>${s.d}</p><button type="button" class="cta" data-goto="book">${s.b}</button><ul class="rows"><li><span>Open today</span><em>${s.t || '10 am – 9 pm'}</em></li></ul></div></div>`,
  instagram: (s) => `<div class="app ig"><header>${BK}<strong>${s.h}</strong>${glyph(ICON.instagram)}</header>
    <div class="prof"><span class="ring"><i class="av" ${face()}></i></span><ul class="stats"><li><b>6</b>posts</li><li><b>1,204</b>followers</li><li><b>180</b>following</li></ul></div>
    <p class="bio"><b>${s.n}</b><br>${s.k.split(' · ')[0]}<br>${s.d}</p>
    <button type="button" class="follow" data-toggle data-off="Follow" data-on="Following" aria-pressed="false">Follow</button>
    <ul class="grid">${`<li><i ${cover()}></i></li>`.repeat(6)}</ul></div>`,
  facebook: (s) => `<div class="app fb"><header>${BK}${glyph(ICON.facebook)}<span class="ttl">${s.n}</span></header>
    <div class="fbhead"><i class="cover" ${cover()}></i><div class="pg"><i class="av" ${face()}></i><div><strong>${s.n}</strong><span>${s.k.split(' · ')[0]}</span></div></div>
    <div class="btns"><button type="button" class="like" data-toggle data-off="Like" data-on="Liked" aria-pressed="false">Like</button><button type="button" data-sheet="whatsapp">Message</button></div></div>
    <div class="post"><div class="ph"><i class="av" ${face()}></i><div><b>${s.n}</b><span>2 h</span></div></div><p>${s.post}</p><i class="shot" ${cover()}></i></div></div>`,
};
let sheetOpener = null;
function showTab(name) {
  phone.querySelectorAll('[data-tab]').forEach((t) => t.setAttribute('aria-selected', t.dataset.tab === name));
  phone.querySelectorAll('.tabpanel').forEach((p) => { p.hidden = p.id !== 'tab-' + name; });
  $('sampleNote').textContent = 'Sample profile';
}
function closeSheet() {
  delete front.dataset.sheet;
  $('sheet').hidden = true;
  sheetOpener?.focus({ preventScroll: true });
}
function openSheet(name) {
  const sheet = $('sheet');
  sheet.innerHTML = SHEETS[name](cur.sample);
  sheet.hidden = false;
  front.dataset.sheet = name; // the status bar takes its colour from the open app
  sheet.querySelector('.bk').focus({ preventScroll: true });
}
phone.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset, app = $('sheet').firstElementChild;
  if (d.tab) showTab(d.tab);
  else if (d.sheet) {
    if (!b.closest('.sheet')) sheetOpener = b; // remember the profile button, also when one demo opens another
    openSheet(d.sheet);
  } else if ('back' in d) closeSheet();
  else if (d.goto) { closeSheet(); showTab(d.goto); }
  else if ('call' in d) {
    const on = app.classList.toggle('on');
    app.querySelector('.st').textContent = on ? 'Calling… sample only, no call is placed' : 'Mobile · +91 98XXX XXXXX';
    app.querySelector('.lbl').textContent = on ? 'End' : 'Call';
    b.setAttribute('aria-label', on ? 'End call' : 'Call');
  } else if ('nav' in d) {
    const on = app.classList.toggle('on');
    b.textContent = on ? 'Exit' : 'Start';
    app.querySelector('.eta').innerHTML = on ? 'Head north on North Main Road' : '<b>12 min</b> · 3.4 km';
  } else if ('toggle' in d) {
    const on = b.classList.toggle('on');
    b.textContent = on ? d.on : d.off;
    b.setAttribute('aria-pressed', on);
  } else if (d.say) $('sampleNote').textContent = d.say;
  else if ('slot' in d) phone.querySelectorAll('[data-slot]').forEach((s) => s.classList.toggle('sel', s === b));
});
// The WhatsApp demo accepts a typed message; the reply says plainly that nothing was sent.
function waBubble(cls, text, stamp) {
  const chat = $('waChat');
  if (!chat) return;
  const p = document.createElement('p'), t = document.createElement('time');
  p.className = cls; p.textContent = text; t.textContent = stamp; p.append(t);
  chat.append(p);
  chat.scrollTop = chat.scrollHeight;
}
phone.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = e.target.querySelector('input'), text = input.value.trim();
  if (!text) return;
  waBubble('out', text, 'now ✓');
  input.value = '';
  setTimeout(() => waBubble('in', 'Thanks! This is a sample chat, so nothing was sent.', 'now'), 700);
});

// Scroll-controlled product turn. The pinned hero's scroll progress turns the phone through exactly
// TURN degrees, ending face-on; scrolling back reverses it. It never plays on its own.
const TURN = 260;
let scalePhone = 1, hp = 0, ht = 0, hraf = 0, pinOffset = 0;
function heroTarget() {
  const intro = $('intro'), demo = !$('demo').hidden;
  if (!demo && (intro.hidden || document.body.classList.contains('in-story'))) return;
  const span = intro.offsetHeight - innerHeight;
  if (demo) ht = reduced.matches ? 1 : clamp(1.15 - $('dPhone').getBoundingClientRect().top / innerHeight); // in the demo it turns as its page scrolls in
  else ht = reduced.matches || span <= pinOffset ? 1 : clamp((scrollY - pinOffset) / (span - pinOffset)); // reduced motion: no pin, phone rests face-on
  if (!hraf) hraf = requestAnimationFrame(heroTick);
}
function heroTick() {
  hraf = 0;
  hp = reduced.matches ? ht : hp + (ht - hp) * 0.16; // light smoothing only; position always follows the scroll
  if (Math.abs(ht - hp) < 0.0004) hp = ht;
  const e = smooth(hp), angle = -TURN * (1 - e);
  const rest = hp === 1, ss = rest ? 1 : clamp(3 / devicePixelRatio, 1, 2);
  // Sharpness: while turning, the phone is drawn up to twice its shown size and scaled down; at rest it is plain, flat page content at the screen's own resolution.
  turn.classList.toggle('rest', rest);
  spin.style.zoom = scalePhone * ss;
  spin.style.transform = rest ? 'none' : `rotateX(${7 * (1 - e)}deg) rotateY(${angle}deg) scale3d(${Array(3).fill((0.88 + 0.12 * e) / ss)})`;
  // a reflection crosses each glass face while it is angled, and is gone when a face is flat-on
  phone.style.setProperty('--sx', Math.cos((angle * Math.PI) / 90) * 135 + '%');
  front.inert = angle < -60; // the profile is only operable once it faces the visitor
  $('heroHint').style.opacity = clamp(1 - hp * 5);
  if (hp !== ht) hraf = requestAnimationFrame(heroTick);
}
addEventListener('scroll', heroTarget, { passive: true });
// The phone is designed at 320 × 688 and scaled to fit the screen.
function fitPhone() {
  const narrow = innerWidth <= 760, pin = $('heroPin');
  const room = $('demo').hidden ? (innerHeight - 92) / 696 : Math.max(0.8, (innerHeight - 150) / 696); // the demo also needs its row of buttons
  scalePhone = clamp(narrow ? Math.min((innerWidth - 60) / 328, room) : (innerHeight - (innerWidth >= 1000 ? 40 : 112)) / 696, 0.5, 1.2);
  Object.assign(turn.style, { width: 320 * scalePhone + 'px', height: 688 * scalePhone + 'px', perspective: 1700 * scalePhone + 'px' });
  // On phones the hero is taller than the screen: it scrolls until the whole phone is in view, then pins there for the turn.
  pinOffset = Math.max(0, pin.offsetHeight - innerHeight);
  pin.style.setProperty('--pin', -pinOffset + 'px');
  heroTarget();
  if (hp === ht) heroTick();
}
// Start: the blue scene and a neutral sample profile, until a category is chosen.
$('heroPin').prepend(addScene(null, 'base'));
renderProfile(INDUSTRIES.find((i) => i.id === 'other'));
fitPhone();
addEventListener('resize', fitPhone);
addEventListener('load', fitPhone);
document.fonts?.ready.then(fitPhone); // the web fonts change the heading's height, which moves the pin point on phones

// Decorative QR-style pattern seeded by the business name. Not a scannable code.
function fakeQR(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const N = 21, finder = (x, y) => (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
  let d = '';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
    if (!finder(x, y) && (h & 3) < 2) d += `M${x} ${y}h1v1h-1z`;
  }
  for (const [x, y] of [[0, 0], [14, 0], [0, 14]]) d += `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
  return `<svg class="qr" viewBox="-1 -1 23 23" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`;
}

/* ---------- The story: the chosen category's illustrated world (world.js, cast.js) ---------- */
let W = 0, H = 0;
function startStory() {
  const body = document.body, still = reduced.matches;
  // Portal: the story opens out of the phone preview while the landing view is drawn into it.
  const r = turn.getBoundingClientRect();
  body.style.setProperty('--px', r.left + r.width / 2 + 'px');
  body.style.setProperty('--py', r.top + r.height / 2 + 'px');
  $('story').hidden = false;
  body.classList.add('in-story');
  body.classList.toggle('porting', !still);
  $('intro').hidden = still;
  clearTimeout(state.portal);
  state.portal = setTimeout(() => { $('intro').hidden = true; body.classList.remove('porting'); }, still ? 0 : 1900);
  measure();
  World.start(WORLDS[state.ind.id]);
}
function endStory() {
  clearTimeout(state.portal);
  World.stop();
  document.body.classList.remove('in-story', 'porting');
  $('story').hidden = true;
  $('story').style.height = '';
  $('intro').hidden = false;
  scrollTo(0, 0);
  showStep('stepType', 'bizType');
  heroTarget();
}
function measure() { W = $('stage').clientWidth; H = $('stage').clientHeight; }
addEventListener('resize', () => { if (!$('story').hidden) { measure(); World.place(); } });
$('prev').addEventListener('click', () => World.back());
$('next').addEventListener('click', () => World.next());
// The stage never scrolls internally, even if the browser tries to reveal a focused element.
$('stage').addEventListener('scroll', (e) => e.target.scrollTo(0, 0));
// A sideways swipe goes to the next or previous place.
let touch = null;
$('stage').addEventListener('touchstart', (e) => { touch = e.touches[0]; }, { passive: true });
$('stage').addEventListener('touchend', (e) => {
  if (!touch) return;
  const t = e.changedTouches[0], dx = t.clientX - touch.clientX, dy = t.clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) dx < 0 ? World.next() : World.back();
}, { passive: true });

/* ---------- Request a call (prototype) ---------- */
const help = $('help');
$('helpBtn').addEventListener('click', () => help.showModal());
$('helpClose').addEventListener('click', () => help.close());
help.addEventListener('click', (e) => { if (e.target === help) help.close(); }); // backdrop click
$('helpForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target, status = $('helpStatus');
  if (!form.reportValidity()) return;
  if (!CALLBACK_ENDPOINT) {
    status.textContent = 'Prototype. Nothing was sent, because the call-request service is not connected yet.';
    return;
  }
  try {
    const body = { ...Object.fromEntries(new FormData(form)), business: state.name, businessType: state.type || state.ind?.label };
    const res = await fetch(CALLBACK_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error(res.status);
    status.textContent = 'Request received.';
    form.reset();
  } catch {
    status.textContent = 'That did not go through. Please try again.';
  }
});
