// After the film: seven feature cards that flip, then a phone with the visitor's own business profile. Nothing here is sent anywhere.
// Outline icons: Lucide (ISC licence). Brand icons: Simple Icons (CC0).
const MARK = {
  rewards: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  whatsapp: '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',
  broadcast: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  crm: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  links: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  website: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  book: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
  catalogue: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
};
Object.assign(ICON, {
  youtube: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  linkedin: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  telegram: 'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z',
  x: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z',
  pinterest: 'M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z',
});

/* ---------- Drawings on the cards, in the story's colours ---------- */
const HUES = ['#ff4d6d', '#ffd36b', '#2fb3a3', '#7a6ff0', '#ff8a3d', '#5aa9f0'];
const art = (d, w = 120) => `<svg class="art" viewBox="0 0 ${w} 90" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`;
const slice = (i, n, r) => { const p = (a) => `${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`, t = Math.PI / n; return `M0 0L${p((2 * i - 1) * t)}A${r} ${r} 0 0 1 ${p((2 * i + 1) * t)}Z`; };
const wheelArt = (r) => HUES.map((c, i) => `<path d="${slice(i, 6, r)}" fill="${c}"/>`).join('');
const words = (t, x, y, size, fill = INK) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" stroke="none" text-anchor="middle" font-weight="800">${t}</text>`;
const ART = {
  coupon: art(`<g class="a-rock"><path d="M14 24H106V38a8 8 0 0 0 0 16V68H14V54a8 8 0 0 0 0-16Z" fill="#fff"/><path d="M44 26V66" stroke-dasharray="1 7"/>${words('%', 75, 58, 34, '#e0344f')}</g>`),
  spin: art(`<g transform="translate(60 48)"><g class="a-spin">${wheelArt(36)}</g><circle r="6" fill="#fff"/></g><path d="M52 4H68L60 20Z" fill="${INK}"/>`),
  points: art(`${[0, 1, 2].map((i) => `<ellipse cx="60" cy="${74 - i * 11}" rx="32" ry="10" fill="#ffc23d"/>`).join('')}<g class="a-bob"><circle cx="60" cy="28" r="20" fill="#ffd36b"/><path d="m60 17 3.300 7 7.700 1-5.600 5.300 1.400 7.700-6.800-3.700-6.800 3.700 1.400-7.700-5.600-5.300 7.700-1Z" fill="#fff" stroke-width="2"/></g>`),
  scratch: art(`<rect x="14" y="18" width="92" height="56" rx="9" fill="#fff"/><rect x="24" y="28" width="72" height="36" rx="5" fill="#b9b3c4"/><path d="M34 56 48 36 56 58 70 34 78 56" fill="none" stroke="#ffd36b" stroke-width="9"/><g class="a-rub"><circle cx="82" cy="54" r="13" fill="#ffc23d"/></g>`),
  whatsapp: art(`<path d="M20 14H92a10 10 0 0 1 10 10V54a10 10 0 0 1-10 10H46L28 80V64H20A10 10 0 0 1 10 54V24A10 10 0 0 1 20 14Z" fill="#fff"/><path d="M26 32H70M26 46H56" stroke="#25a65a" stroke-width="6"/><g class="a-pop"><g transform="translate(66 34) scale(2)" stroke-width="1.500"><path fill="#1d8bf0" d="M3.850 8.620a4 4 0 0 1 4.780-4.770 4 4 0 0 1 6.740 0 4 4 0 0 1 4.780 4.780 4 4 0 0 1 0 6.740 4 4 0 0 1-4.770 4.780 4 4 0 0 1-6.750 0 4 4 0 0 1-4.780-4.770 4 4 0 0 1 0-6.760Z"/><path d="m8.500 12.200 2.400 2.400 4.600-4.800" fill="none" stroke="#fff" stroke-width="2.200"/></g></g>`),
  broadcast: art(`${[[74, 8, '#c9c1ff'], [62, 18, '#ffd36b']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="40" height="24" rx="8" fill="${c}" class="a-bob"/>`).join('')}<path d="M16 26H88a9 9 0 0 1 9 9V63a9 9 0 0 1-9 9H36L22 84V72H16A9 9 0 0 1 7 63V35A9 9 0 0 1 16 26Z" fill="#fff"/>${words('10K', 52, 60, 30)}`),
  crm: art(`<rect x="16" y="8" width="88" height="76" rx="9" fill="#fff"/>${[24, 46, 68].map((y, i) => `<circle cx="32" cy="${y}" r="7" fill="${HUES[i * 2]}"/><path d="M48 ${y}H74" stroke-width="5" stroke="#c9c1cf"/><path d="m83 ${y} 4 4 8-8" fill="none" stroke="#14804a" stroke-width="4"/>`).join('')}`),
  links: art(`<g transform="translate(60 45)"><g class="a-spin slow">${Array.from({ length: 15 }, (_, i) => { const a = (i / 15) * 2 * Math.PI; return `<circle cx="${(Math.cos(a) * 36).toFixed(1)}" cy="${(Math.sin(a) * 36).toFixed(1)}" r="6" fill="${HUES[i % 6]}" stroke-width="2"/>`; }).join('')}</g><circle r="21" fill="#fff"/>${words('15', 0, 8, 23)}</g>`),
  website: art(`<rect x="10" y="10" width="100" height="70" rx="9" fill="#fff"/><path d="M10 27H110"/><g stroke="none"><circle cx="21" cy="19" r="3.500" fill="#ff4d6d"/><circle cx="32" cy="19" r="3.500" fill="#ffc23d"/><circle cx="43" cy="19" r="3.500" fill="#2fb3a3"/><rect x="20" y="37" width="36" height="32" rx="4" fill="#7a6ff0"/><path d="M66 40H98V46H66ZM66 52H90V58H66Z" fill="#c9c1cf"/></g><g class="a-rub"><path d="m78 56 22 9-9 4-4 9Z" fill="#ffd36b"/></g>`),
  book: art(`<rect x="18" y="14" width="84" height="68" rx="9" fill="#fff"/><path d="M18 33H102V23a9 9 0 0 0-9-9H27a9 9 0 0 0-9 9Z" fill="#ff4d6d"/><path d="M40 7V21M80 7V21" stroke-width="5"/><g stroke="none" fill="#d9d2df">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${28 + (i % 4) * 17}" y="${42 + Math.floor(i / 4) * 18}" width="12" height="11" rx="3"/>`).join('')}</g><g class="a-pop"><circle cx="85" cy="66" r="15" fill="#2fb3a3"/><path d="m78 66 5 5 9-10" fill="none" stroke="#fff" stroke-width="4"/></g>`),
};
/* ---------- The seven features: card front, card back, and the button that opens it on the phone ---------- */
const FEATURES = [
  { id: 'rewards', hue: '#ffb03b', title: 'Bring customers back', back: 'Give a small discount as a coupon, a spin of the wheel, loyalty points or a scratch card. Customers get a reason to return.', pick: 'Rewards' },
  { id: 'whatsapp', hue: '#7fd6a0', title: 'Meta-verified WhatsApp', back: 'The verified badge sits next to your business name, so customers know it’s really you.', pick: 'WhatsApp' },
  { id: 'broadcast', hue: '#a99cf5', title: '10,000 free messages', back: 'Send offers, reminders and updates on WhatsApp. 10,000 messages are free.', pick: 'Messages' },
  { id: 'crm', hue: '#ff9a8a', title: 'CRM', back: 'Every customer and enquiry in one list, so you know who to follow up.', pick: 'CRM' },
  { id: 'links', hue: '#8fd0f2', title: '15 links', back: 'WhatsApp, maps, Instagram, reviews and more. Up to 15 links in one profile.', pick: '15 links' },
  { id: 'website', hue: '#ffd66e', title: 'Website, domain, hosting', back: 'All three together. Built SEO, AEO and GEO friendly, so Google and AI search can read it.', pick: 'Website' },
  { id: 'book', hue: '#f7a8c4', title: 'Appointment booking', back: 'Customers choose a free time themselves, day or night.', pick: 'Booking' },
];
$('deck').innerHTML = FEATURES.map((f, i) => `<button type="button" class="flip" aria-pressed="false" style="--hue:${f.hue};--i:${i};--r:${[-1.2, 1, -.8, 1.2, -1, .8, -1.2][i]}deg"><span class="flip-in">
  <span class="ff fa">${i ? ART[f.id] : `<span class="four">${[['coupon', 'Coupon'], ['spin', 'Spin the wheel'], ['points', 'Loyalty points'], ['scratch', 'Scratch card']].map(([a, l]) => `<span>${ART[a]}${l}</span>`).join('')}</span>`}<b>${f.title}</b></span>
  <span class="ff fb" aria-hidden="true"><b>${f.title}</b><span>${f.back}</span></span></span></button>`).join('');
$('deck').addEventListener('click', (e) => {
  const c = e.target.closest('.flip');
  if (!c) return;
  const on = c.getAttribute('aria-pressed') !== 'true';
  c.setAttribute('aria-pressed', on);
  c.querySelector('.fa').setAttribute('aria-hidden', on);
  c.querySelector('.fb').setAttribute('aria-hidden', !on);
});

/* ---------- Phone screens for the features. WhatsApp and Website reuse the profile's own; Booking is a tab of the profile. ---------- */
const CARE = ['healthcare', 'pharmacy']; // these give points only, never a discount on care or medicine
const prizes = () => (CARE.includes(cur.id) ? ['20 points', '10 points', '50 points', '5 points', '100 points', 'Try again'] : ['10% off', '20 points', 'Free gift', '5% off', '50 points', 'Try again']);
const head = (t) => `<header>${BK}<strong>${t}</strong></header>`;
const REWARDS = {
  spin: () => `<div class="wheel"><svg viewBox="-104 -104 208 208" aria-hidden="true"><g id="wheel" stroke="#fff" stroke-width="3">${wheelArt(100)}${prizes().map((p, i) => `<g transform="rotate(${i * 60})"><text y="-66" text-anchor="middle" font-size="17" font-weight="800" fill="${INK}" stroke="none">${p.split(' ').map((x, k) => `<tspan x="0" dy="${k * 18}">${x}</tspan>`).join('')}</text></g>`).join('')}</g><circle r="15" fill="#fff" stroke="${INK}" stroke-width="4"/></svg></div><p class="won" role="status">Spin to win</p><button type="button" class="cta" data-spin>Spin</button>`,
  scratch: () => `<div class="foil"><strong>${CARE.includes(cur.id) ? '50 points' : '10% off'}</strong><span>on your next visit</span><canvas id="foil" width="512" height="300"></canvas></div><p class="won" role="status">Rub the card with your finger</p><button type="button" class="cta" data-reveal>Reveal</button>`,
  points: () => `<div class="pts"><b id="ptsN">120</b><span>of 200 points</span><i><i id="ptsBar" style="width:60%"></i></i></div><p class="won" role="status">80 points to a reward</p><button type="button" class="cta" data-visit>Add a visit, +20</button>`,
  coupon: (s) => `<div class="coup"><strong>${s.o[0]}</strong><span>${s.o[1]}</span><b>WELCOME</b></div><p class="won" role="status">Show this at the counter</p><button type="button" class="cta" data-use>Use coupon</button>`,
};
const PEOPLE = [['Asha', 'Asked on WhatsApp'], ['Rohan', 'Scanned your QR'], ['Meera', 'Came from Instagram'], ['Imran', 'Visited last month'], ['Kavya', 'Asked for timings']];
const LINKS = [['WhatsApp', 'whatsapp', 'whatsapp'], ['Call', 'phone', 'call'], ['Directions', 'directions', 'directions'], ['Website', 'website', 'website'], ['Instagram', 'instagram', 'instagram'], ['Facebook', 'facebook', 'facebook'], ['Booking', 'book'], ['YouTube', 'youtube'], ['LinkedIn', 'linkedin'], ['Telegram', 'telegram'], ['X', 'x'], ['Pinterest', 'pinterest'], ['Email', 'mail'], ['Reviews', 'star'], ['Catalogue', 'catalogue']];
Object.assign(SHEETS, {
  rewards: (s) => `<div class="app fx">${head('Rewards')}<div class="seg">${[['spin', 'Spin'], ['scratch', 'Scratch'], ['points', 'Points'], ['coupon', 'Coupon']].map(([k, l], i) => `<button type="button" data-rw="${k}" aria-pressed="${!i}">${l}</button>`).join('')}</div><div class="fx-body" id="rwBody">${REWARDS.spin(s)}</div><small>Sample rewards. You choose the real ones.</small></div>`,
  broadcast: (s) => `<div class="app fx">${head('Send an update')}<div class="fx-body"><div class="left"><b id="msgLeft">10,000</b><span>free messages</span></div><p class="msg"><b>${s.n}</b><br>${s.o[0]}. ${s.o[1]}.<br>Reply to know more.</p><p class="won" role="status">Ready to send</p><button type="button" class="cta" data-cast>Send to 250 customers</button></div><small>Sample only. Nothing is sent.</small></div>`,
  crm: () => `<div class="app fx">${head('Customers')}<div class="fx-body"><p class="won" role="status" id="crmN">${PEOPLE.length} to follow up</p><ul class="crm">${PEOPLE.map(([n, t], i) => `<li><i style="background:${HUES[i]}">${n[0]}</i><span><b>${n}</b>${t}</span><button type="button" data-toggle data-off="Follow up" data-on="Done ✓" aria-pressed="false" aria-label="${n}: follow up">Follow up</button></li>`).join('')}</ul></div><small>Sample customers</small></div>`,
  links: (s) => `<div class="app fx">${head(s.n)}<div class="fx-body"><div class="acts all">${LINKS.map(([l, i, open]) => `<button type="button" ${open ? `data-sheet="${open}"` : i === 'book' ? 'data-goto="book"' : `data-link="${l}"`}><i class="ic ${i}">${ICON[i] ? glyph(ICON[i]) : symbol(MARK[i])}</i>${l}</button>`).join('')}</div><p class="won" role="status">15 links, one profile</p></div></div>`,
});
const count = (n) => n.toLocaleString('en-IN');
let wheelAt = 0;
function wipe(cv, done) { cv.style.opacity = 0; cv.style.pointerEvents = 'none'; done(); }
function foil() {
  const cv = $('foil'), g = cv.getContext('2d');
  g.fillStyle = '#b9b3c4'; g.fillRect(0, 0, 512, 300);
  g.fillStyle = '#a49db2'; g.font = '800 44px Manrope, sans-serif'; g.textAlign = 'center'; g.fillText('Scratch here', 256, 166);
  g.globalCompositeOperation = 'destination-out'; g.lineWidth = 74; g.lineCap = 'round';
  let from = null, rubbed = 0;
  const at = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 512, ((e.clientY - r.top) / r.height) * 300]; };
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); from = at(e); });
  cv.addEventListener('pointerup', () => { from = null; });
  cv.addEventListener('pointermove', (e) => {
    if (!from) return;
    const p = at(e);
    g.beginPath(); g.moveTo(...from); g.lineTo(...p); g.stroke();
    rubbed += Math.hypot(p[0] - from[0], p[1] - from[1]); from = p;
    if (rubbed > 1300) { from = null; wipe(cv, () => phone.querySelector('[data-reveal]')?.click()); }
  });
}
phone.addEventListener('click', (e) => {
  const b = e.target.closest('button'), d = b?.dataset, body = b?.closest('.fx-body') || $('rwBody'), won = body?.querySelector('.won');
  if (!b) return;
  if (d.rw) {
    phone.querySelectorAll('[data-rw]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $('rwBody').innerHTML = REWARDS[d.rw](cur.sample);
    if (d.rw === 'scratch') foil();
  } else if ('spin' in d) {
    const i = Math.floor(Math.random() * 6), list = prizes();
    wheelAt += 360 * 5 + ((-i * 60 - wheelAt) % 360) + (Math.random() - .5) * 36;
    $('wheel').style.transform = `rotate(${wheelAt}deg)`;
    b.disabled = true; won.textContent = 'Spinning…';
    setTimeout(() => { b.disabled = false; b.textContent = 'Spin again'; won.textContent = list[i] === 'Try again' ? 'So close. Try again.' : `You won ${list[i]}!`; }, reduced.matches ? 0 : 3300);
  } else if ('reveal' in d) wipe($('foil'), () => { won.textContent = 'You won!'; b.disabled = true; });
  else if ('visit' in d) {
    const n = Math.min(200, +$('ptsN').textContent + 20);
    $('ptsN').textContent = n; $('ptsBar').style.width = n / 2 + '%';
    won.textContent = n < 200 ? `${200 - n} points to a reward` : 'Reward unlocked!'; b.disabled = n >= 200;
  } else if ('use' in d) { won.textContent = 'Coupon used. Sample only.'; b.disabled = true; body.querySelector('.coup').classList.add('used'); }
  else if ('cast' in d) {
    b.disabled = true; won.textContent = 'Sent to 250 customers. Sample only.'; body.querySelector('.msg').classList.add('sent');
    const t0 = performance.now(), left = $('msgLeft');
    (function tick(now) { const t = reduced.matches ? 1 : clamp((now - t0) / 1100); left.textContent = count(Math.round(10000 - 250 * t)); if (t < 1 && left.isConnected) requestAnimationFrame(tick); })(t0);
  } else if (d.link) won.textContent = `Sample: opens your ${d.link}`;
  else if ('toggle' in d && b.closest('.crm')) { const n = phone.querySelectorAll('.crm [aria-pressed="false"]').length; $('crmN').textContent = n ? `${n} to follow up` : 'All followed up'; }
  marks();
});

/* ---------- The row of buttons beside the phone ---------- */
$('picks').innerHTML = FEATURES.map((f) => `<button type="button" data-feat="${f.id}" aria-pressed="false">${symbol(MARK[f.id])}${f.pick}</button>`).join('');
function marks() { // the button of whatever the phone is showing stays lit
  const open = front.dataset.sheet || (phone.querySelector('[data-tab="book"]').getAttribute('aria-selected') === 'true' ? 'book' : '');
  $('picks').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.feat === open));
}
$('picks').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  sheetOpener = b;
  if (b.dataset.feat === 'book') { closeSheet(); showTab('book'); } else openSheet(b.dataset.feat);
  b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduced.matches ? 'auto' : 'smooth' });
  marks();
});

/* ---------- In and out ---------- */
function openDemo(from) {
  const demo = $('demo'), still = reduced.matches, r = from.getBoundingClientRect(), n = esc(state.name), first = state.type || state.ind.label;
  if (!demo.hidden) return;
  $('demoTitle').innerHTML = `All this for ${n}.`;
  document.querySelectorAll('.flip[aria-pressed="true"]').forEach((c) => c.click());
  // the sample profile, now under the visitor's own name
  const own = { ...state.ind.sample, n, h: state.name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'yourbusiness', k: `${esc(first[0].toUpperCase() + first.slice(1))} · Your city` };
  demo.hidden = false;
  $('dHolder').append(turn);
  renderProfile({ ...state.ind, sample: own });
  marks();
  $('dPhone').querySelector('.scene')?.remove();
  $('dPhone').prepend(addScene(state.ind));
  document.body.classList.add('in-demo');
  // the demo opens out of the button that was pressed
  demo.style.setProperty('--px', r.left + r.width / 2 + 'px'); demo.style.setProperty('--py', r.top + r.height / 2 + 'px');
  demo.classList.toggle('opening', !still);
  clearTimeout(state.demo);
  state.demo = setTimeout(() => {
    demo.classList.remove('opening');
    World.stop(); $('story').hidden = true;
    scrollTo(0, 0); fitPhone();
  }, still ? 0 : 1000);
  $('demoTitle').focus({ preventScroll: true });
}
function closeDemo() {
  clearTimeout(state.demo);
  $('demo').hidden = true;
  $('demo').classList.remove('opening');
  document.body.classList.remove('in-demo');
  document.querySelector('.showcase').prepend(turn);
  renderProfile(state.ind);
}
$('dBack').addEventListener('click', () => { // back to the last scene of the film
  closeDemo();
  $('story').hidden = false;
  measure();
  World.start(WORLDS[state.ind.id]);
  World.jump(World.end);
});
$('dChange').addEventListener('click', () => { closeDemo(); endStory(); });
$('dGo').addEventListener('click', () => $('dPhone').scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth' }));
