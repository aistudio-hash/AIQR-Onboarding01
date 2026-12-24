// The realistic version of the story: real places and real people, moved and lit here. Words come from cast.js.
// One entry of SIZE per cut-out in people/: width, height and where the feet are, in sheet pixels.
const SIZE = { 'automobile-0': [255, 634, 136], 'automobile-1': [273, 633, 134], 'automobile-2': [219, 629, 107], 'automobile-3': [321, 682, 157], 'bakery-sweets-0': [212, 607, 121], 'bakery-sweets-1': [231, 607, 112], 'bakery-sweets-2': [176, 602, 84], 'bakery-sweets-3': [289, 687, 137], 'cafe-0': [249, 621, 144], 'cafe-1': [256, 619, 127], 'cafe-2': [214, 615, 131], 'cafe-3': [347, 685, 173], 'car-wash-0': [264, 634, 151], 'car-wash-1': [265, 631, 132], 'car-wash-2': [208, 628, 101], 'car-wash-3': [316, 670, 155], 'clothing-0': [223, 635, 130], 'clothing-1': [242, 635, 118], 'clothing-2': [177, 630, 86], 'clothing-3': [295, 678, 143], 'education-0': [227, 632, 128], 'education-1': [249, 631, 124], 'education-2': [184, 630, 90], 'education-3': [290, 678, 140], 'fitness-0': [223, 621, 129], 'fitness-1': [240, 621, 117], 'fitness-2': [176, 616, 86], 'fitness-3': [291, 690, 143], 'grocery-0': [254, 636, 145], 'grocery-1': [255, 633, 126], 'grocery-2': [203, 629, 101], 'grocery-3': [312, 680, 152], 'guests-0': [194, 512, 69], 'guests-1': [202, 546, 55], 'guests-2': [153, 520, 51], 'guests-3': [164, 544, 70], 'guests-4': [201, 574, 105], 'guests-5': [231, 610, 111], 'healthcare-0': [252, 633, 136], 'healthcare-1': [254, 630, 124], 'healthcare-2': [219, 627, 108], 'healthcare-3': [299, 675, 145], 'jewellery-0': [219, 629, 126], 'jewellery-1': [227, 628, 114], 'jewellery-2': [193, 622, 125], 'jewellery-3': [329, 687, 161], 'other-0': [229, 641, 133], 'other-1': [241, 641, 119], 'other-2': [184, 638, 91], 'other-3': [286, 679, 141], 'pharmacy-0': [236, 626, 128], 'pharmacy-1': [249, 626, 124], 'pharmacy-2': [202, 622, 100], 'pharmacy-3': [307, 663, 150], 'real-estate-0': [247, 636, 139], 'real-estate-1': [252, 633, 123], 'real-estate-2': [198, 633, 97], 'real-estate-3': [320, 664, 157], 'restaurant-0': [239, 623, 134], 'restaurant-1': [253, 625, 126], 'restaurant-2': [220, 620, 139], 'restaurant-3': [338, 689, 168], 'salon-0': [194, 622, 101], 'salon-1': [244, 621, 121], 'salon-2': [219, 619, 136], 'salon-3': [342, 695, 174] };
// A person stands with their feet at (x, y); the lower the feet, the nearer and bigger they are. `eye` is the height of the picture's horizon.
const real = (id, x, y, cls, eye, more = '') => {
  const [w, h, f] = SIZE[id], s = (id.startsWith('guests') ? .9 : .8) * (y - eye) / (840 - eye);
  return `<div class="who ${cls}" style="left:${x}px;top:${y}px;z-index:${Math.round(y)};${more}"><i class="shade" style="width:${Math.round(210 * s)}px"></i><div class="act"><img src="people/${id}.webp" alt="" draggable="false" style="width:${Math.round(w * s)}px;height:${Math.round(h * s)}px;left:${Math.round(-f * s)}px;--fx:${Math.round(f * s)}px"></div></div>`;
};
const me = (pose, ...a) => real(`${state.ind.id}-${pose}`, ...a);
const plate = (pic) => `<div class="plate"><img src="places/${pic}.webp" alt="" draggable="false"></div>`;
const banner = (n) => `<div class="cloth"><svg viewBox="0 0 1000 200" aria-hidden="true"><path d="M0 20Q120 34 214 30M1000 8Q880 32 786 30M0 150Q130 148 214 156M1000 150Q880 150 786 156" fill="none" stroke="#3b332c" stroke-width="3"/></svg><b style="--trim:${cast.trim};font-size:${Math.min(70, 1240 / n.length)}px">${n}</b></div>`;
const standee = (n, x, y) => `<div class="standee" style="left:${x}px;top:${y}px;z-index:${y};--trim:${cast.trim}"><i class="shade"></i><div><strong style="font-size:${n.length > 12 ? 18 : 23}px">${n}</strong>${fakeQR(n)}<span>Scan me</span></div><i class="foot"></i></div>`;
const balloon = (c, more) => `<svg class="balloon" viewBox="-60 -150 120 330" style="${more}" aria-hidden="true"><defs><radialGradient id="b${c.slice(1)}" cx=".34" cy=".28" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="${c}"/><stop offset=".72" stop-color="${c}"/><stop offset="1" stop-color="#3a0d18"/></radialGradient></defs><path d="M0 -20Q12 70 0 180" fill="none" stroke="#e9e4da" stroke-width="1.6"/><path d="M0 -20C-42 -46 -54 -82 -50 -104C-44 -134 -22 -146 0 -146S44 -134 50 -104C54 -82 42 -46 0 -20L6 -11H-6Z" fill="url(#b${c.slice(1)})"/></svg>`;
const ping = (t) => `<div class="ping"><i>${glyph(ICON.whatsapp)}</i><span><b>${esc(state.name)}</b>${t}</span></div>`;
const bulbs = () => many(3, (r) => `<svg class="bulbs" style="top:${20 + r * 74}px" viewBox="0 0 2100 200" aria-hidden="true"><path d="M0 ${10 + r * 12}Q525 ${190 - r * 24} 1050 ${30 + r * 8}T2100 ${20 + r * 14}" fill="none" stroke="#2c241d" stroke-width="3"/>${many(26, (i) => { const t = i / 25, a = t < .5, q = a ? t * 2 : t * 2 - 1, y0 = 10 + r * 12, y1 = 190 - r * 24, y2 = 30 + r * 8, y3 = 2 * y2 - y1, y4 = 20 + r * 14, y = a ? (1 - q) ** 2 * y0 + 2 * q * (1 - q) * y1 + q * q * y2 : (1 - q) ** 2 * y2 + 2 * q * (1 - q) * y3 + q * q * y4; return `<g style="animation-delay:${-i * .37 - r}s"><circle cx="${t * 2100}" cy="${y + 12}" r="30" fill="url(#glow)"/><circle cx="${t * 2100}" cy="${y + 12}" r="8" fill="#fff3c9"/></g>`; })}<defs><radialGradient id="glow"><stop offset="0" stop-color="#ffd77a" stop-opacity=".85"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient></defs></svg>`);

const STREET = 545, PARK = 500; // where the horizon is in each picture
const PLACES = [
  { // 0: the street in the morning, and the same street with AIQR
    cls: 'street', sky: ['#cfd2cf', '#e6d9c2'],
    art: (n) => `${plate('street')}${banner(n)}
      <div class="bad">${real('guests-1', 850, 786, 'pass', STREET)}${real('guests-0', 850, 762, 'pass late', STREET)}${me(0, 830, 828, 'hail', STREET)}</div>
      <div class="good">${me(0, 640, 828, 'hail', STREET)}${standee(n, 880, 826)}${real('guests-2', 1065, 832, 'bob', STREET, '--d:.15s')}${real('guests-3', 1230, 806, 'bob', STREET, '--d:.3s')}</div>`,
  },
  { // 1: customers never come back
    cls: 'park', sky: ['#8f9d8c', '#c4d3a4'],
    art: () => `${plate('park')}
      <div class="bad">${real('guests-1', 850, 780, 'pass', PARK)}${real('guests-0', 850, 748, 'pass late', PARK)}
        <div class="fly">${real('guests-4', 0, 700, '', PARK)}${balloon('#e23a4e', 'left:-84px;top:85px')}${balloon('#f0b429', 'left:18px;top:85px')}</div>
        <div class="fly two">${real('guests-4', 0, 640, '', PARK)}${balloon('#2f8f83', 'left:-66px;top:234px;width:58px')}${balloon('#5b6ee0', 'left:10px;top:234px;width:58px')}</div>
        ${me(1, 830, 828, 'panic', PARK)}</div>
      <div class="good">${me(3, 830, 806, 'cheer', PARK, '--j:-26px')}${real('guests-0', 1080, 822, 'come', PARK, '--from:900px;--d:.1s')}${real('guests-1', 560, 826, 'come turn', PARK, '--from:-900px;--d:.25s')}${real('guests-4', 1400, 790, 'come cheer', PARK, '--from:900px;--d:.45s')}${real('guests-3', 370, 780, 'come', PARK, '--from:-900px;--d:.6s')}${ping(cast.hello)}</div>`,
  },
  { // the party: the same street, that evening
    cls: 'street eve', sky: ['#cfd2cf', '#e9b27a'],
    art: (n) => `${plate('street')}${bulbs()}<div class="good">${real('guests-0', 360, 800, 'bob', STREET, '--d:.5s')}${real('guests-3', 1300, 800, 'bob', STREET, '--d:.55s')}${real('guests-5', 470, 762, 'cheer', STREET, '--d:.3s')}${real('guests-2', 590, 812, 'bob', STREET, '--d:.4s')}${real('guests-4', 1090, 790, 'cheer', STREET, '--d:.2s')}${me(3, 850, 800, 'cheer', STREET)}${standee(n, 210, 800)}</div>`,
  },
];
// fetch a business's pictures as soon as it is chosen, so the story never waits for them
function warm(id) { [0, 1, 3].map((p) => `people/${id}-${p}`).concat([0, 1, 2, 3, 4, 5].map((g) => `people/guests-${g}`), 'places/street', 'places/park').forEach((f) => { new Image().src = f + '.webp'; }); }
