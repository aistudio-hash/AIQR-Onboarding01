// Animated story world: one long illustrated panorama. Only the visitor's scrolling moves it sideways, through every problem.
// First the seven problems; then the year rewinds like a tape, and the same year runs again with AIQR.
// All artwork is drawn here as SVG. A scene has shared parts, "bad" parts and "good" parts; `fixed` swaps them.


/* ---------- Drawing kit ---------- */
const INK = '#2a1c2b', SKIN = ['#c98a5e', '#a86a42', '#e0a878', '#8d5636'];
const line = (d, w = 5, c = INK, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const g = (inner, x = 0, y = 0, s = 1, more = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${more}>${inner}</g>`;
const an = (cls, inner, style = '') => `<g class="${cls}" style="${style}">${inner}</g>`; // a part that a CSS animation may move
const FACE = {
  smile: '<path d="M-10 9Q0 20 10 9" fill="none" stroke="#5a2320" stroke-width="3.4" stroke-linecap="round"/>',
  joy: '<path d="M-12 7H12Q9 23 0 23T-12 7Z" fill="#5a2320"/><path d="M-9 8H9V11H-9Z" fill="#fff"/>',
  sad: '<path d="M-9 17Q0 7 9 17" fill="none" stroke="#5a2320" stroke-width="3.4" stroke-linecap="round"/><path class="tear" d="M15 3q7 10 0 13q-7-3 0-13z" fill="#7cc7ef"/>',
  shock: '<ellipse cy="15" rx="8" ry="10" fill="#5a2320"/>',
  sleep: '<ellipse cx="2" cy="14" rx="5" ry="4" fill="#5a2320"/>',
  flat: '<path d="M-8 13H8" stroke="#5a2320" stroke-width="3.4" stroke-linecap="round"/>',
};
const FACIAL = {
  moustache: (h) => `<path d="M-15 8Q-8 1 0 5Q8 1 15 8Q7 12 0 9Q-7 12 -15 8Z" fill="${h}"/>`,
  beard: (h) => `<path d="M-30 -4Q-31 30 0 33T30 -4Q25 6 17 4Q8 1 0 4Q-8 1 -17 4Q-25 6 -30 -4Z" fill="${h}"/>`,
};
const eyes = (f) => f === 'sleep' ? line('M-16 -1Q-11 4 -6 -1M6 -1Q11 4 16 -1', 3) : f === 'shock' ? '<g class="pop-eye"><circle cx="-11" cy="-3" r="8" fill="#fff"/><circle cx="11" cy="-3" r="8" fill="#fff"/><circle cx="-11" cy="-3" r="3" fill="#2a1c2b"/><circle cx="11" cy="-3" r="3" fill="#2a1c2b"/></g>'
  : `<g class="blink"><ellipse cx="-11" cy="-2" rx="3.6" ry="4.6" fill="${INK}"/><ellipse cx="11" cy="-2" rx="3.6" ry="4.6" fill="${INK}"/></g>` + (f === 'sad' ? line('M-17 -11L-7 -15M17 -11L7 -15', 3) : line('M-17 -13Q-11 -17 -6 -13M6 -13Q11 -17 17 -13', 2.6));
// A person, feet at 0,0 and about 245 tall. Arms are [elbow x, elbow y, hand x, hand y].
function person(o) {
  const { skin = SKIN[0], hair = '#241612', style = 'long', top = '#e4572e', legs = '#33415c', shape = 'kurta', face = 'smile', apron, armL = [-44, -128, -40, -92], armR = [44, -128, 40, -92], extra = [], held = '', cls = '', walk, sleeve = o.coat || top } = o;
  const arm = ([ex, ey, hx, hy], sx, c = '') => `<g class="${c}">${line(`M${sx} -160L${ex} ${ey}`, 19, sleeve)}${line(`M${ex} ${ey}L${hx} ${hy}`, 13, skin)}<circle cx="${hx}" cy="${hy}" r="8.5" fill="${skin}"/></g>`;
  const body = { kurta: `<path d="M-27 -170Q0 -184 27 -170L36 -58Q0 -48 -36 -58Z" fill="${top}"/>`, dress: `<path d="M-25 -170Q0 -184 25 -170L22 -112L48 -26Q0 -10 -48 -26L-22 -112Z" fill="${top}"/>`,
    saree: `<path d="M-26 -170Q0 -184 26 -170L38 -8Q0 2 -38 -8Z" fill="${top}"/><path d="M24 -174L-30 -96L-36 -40L-14 -60L30 -150Z" fill="${o.trim || '#f6c445'}"/>`, shirt: `<path d="M-28 -170Q0 -184 28 -170L30 -84Q0 -76 -30 -84Z" fill="${top}"/>` }[shape];
  const back = { long: `<path d="M-32 -206Q-34 -246 0 -246T32 -206L37 -152Q0 -138 -37 -152Z" fill="${hair}"/>`, pony: `<g class="swing"><path d="M18 -230Q62 -222 52 -160Q44 -140 34 -150Q42 -190 14 -206Z" fill="${hair}"/></g>`, bun: `<circle cx="0" cy="-250" r="17" fill="${hair}"/>` }[style] || '';
  const front = { turban: `<path d="M-33 -212Q-38 -252 0 -254T33 -212Q0 -230 -33 -212Z" fill="${o.turban || '#f08a24'}"/><path d="M-30 -222Q4 -248 30 -224" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4"/>`, short: `<path d="M-31 -206Q-36 -246 2 -246T31 -206Q26 -226 6 -226Q-20 -224 -31 -206Z" fill="${hair}"/>`, curly: `<g fill="${hair}">${[[-26, -218], [-22, -236], [-8, -247], [9, -248], [23, -237], [28, -219], [0, -234]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13"/>`).join('')}</g>` }[style] || `<path d="M-31 -200Q-36 -246 0 -246T31 -200Q28 -222 4 -230Q-22 -224 -31 -200Z" fill="${hair}"/>`;
  return `<g class="person tap ${cls} ${walk ? 'walk' : ''}"><g class="leg a">${line('M-12 -92V-10', 17, legs)}<ellipse cx="-17" cy="-5" rx="15" ry="7.5" fill="${INK}"/></g><g class="leg b">${line('M12 -92V-10', 17, legs)}<ellipse cx="17" cy="-5" rx="15" ry="7.5" fill="${INK}"/></g>
    <g class="torso">${back}${extra.map((a, i) => arm(a, a[0] < 0 ? -22 : 22, 'arm x' + i)).join('')}<path d="M-9 -186H9V-164H-9Z" fill="${skin}"/>${body}${apron ? `<path d="M-19 -152H19L30 -56Q0 -46 -30 -56Z" fill="${apron}"/>${line('M-19 -152L-13 -172M19 -152L13 -172', 5, apron)}` : ''}${o.coat ? `<path d="M-29 -172L-7 -176L-9 -44Q-30 -44 -40 -52ZM29 -172L7 -176L9 -44Q30 -44 40 -52Z" fill="${o.coat}"/>${line('M-7 -170L-15 -140L-6 -120M7 -170L15 -140L6 -120', 2.5, '#00000030')}` : ''}${o.vest ? `<path d="M-27 -172L-6 -172L0 -132L6 -172L27 -172L34 -74Q0 -66 -34 -74Z" fill="${o.vest}"/>${line('M0 -130V-72', 2.5, '#00000040')}` : ''}${o.tie ? `<path d="M-5 -172H5L3 -160L8 -116L0 -106L-8 -116L-3 -160Z" fill="${o.tie}"/>` : ''}${o.steth ? line('M-14 -172Q-18 -128 0 -124Q18 -128 14 -172M0 -124V-104', 4.5, '#33415c') + '<circle cy="-99" r="6.5" fill="#8d95a5"/>' : ''}${o.dupatta ? `<path d="M-26 -174Q0 -140 26 -174L32 -166Q30 -120 24 -84H12L16 -140Q0 -126 -16 -140L-12 -84H-24Q-30 -120 -32 -166Z" fill="${o.dupatta}"/>` : ''}
    <g class="head"><g transform="translate(0 -206)"><circle cx="-30" cy="2" r="6" fill="${skin}"/><circle cx="30" cy="2" r="6" fill="${skin}"/><path d="M-30 -8Q-30 -34 0 -34T30 -8Q31 30 0 32T-30 -8Z" fill="${skin}"/>${eyes(face)}${o.facial === 'beard' ? FACIAL.beard(o.beard || hair) : ''}${FACE[face]}${o.facial ? FACIAL.moustache(o.beard || hair) : ''}<circle cx="-19" cy="10" r="5.5" fill="#e4572e" opacity=".25"/><circle cx="19" cy="10" r="5.5" fill="#e4572e" opacity=".25"/>${o.bindi ? '<circle cy="-15" r="2.6" fill="#c81e3a"/>' : ''}</g>${front}</g>
    ${arm(armL, -24, 'arm l')}${arm(armR, 24, 'arm r')}${held}</g></g>`;
}
let cast = null; // who and what is on stage: see CAST in cast.js
const owner = (o) => person({ ...cast.owner, ...o });
const seat = (i = 0, o) => cast.seat(['#a3293f', '#2f7f86', '#b9772c'][i], o);
// the owner's six hands, each with a tool of the trade
const HANDS = [[-104, -214], [104, -214], [-116, -150], [116, -150], [-100, -84], [100, -84]];
const tools = () => HANDS.map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${[-20, 18, -34, 30, 12, -10][i]})">${TOOL[cast.tools[i]]}</g>`).join('');
const CROWD = [{ style: 'long', top: '#2f9e8f', shape: 'dress' }, { style: 'short', top: '#f2a03d', shape: 'shirt', skin: SKIN[1] }, { style: 'bun', top: '#6c4ab6', shape: 'saree', skin: SKIN[2], bindi: true }, { style: 'turban', top: '#3a7bd5', shape: 'kurta', skin: SKIN[0] }, { style: 'long', top: '#f06292', shape: 'saree', trim: '#fff0c2', skin: SKIN[3], bindi: true }, { style: 'short', top: '#ef5a3c', shape: 'kurta', skin: SKIN[2] }, { style: 'bun', top: '#12a5c4', shape: 'dress', skin: SKIN[1] }];
const guest = (i, o = {}) => person({ ...CROWD[i % CROWD.length], ...o });

const heart = (x, y, s = 1, c = '#ff4d6d') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 14C-30 -6 -18 -28 0 -14C18 -28 30 -6 0 14Z" fill="${c}"/>`;
const bubble = (text, c = '#fff', ink = INK, w = 40 + text.length * 13) => `<path d="M${-w / 2 + 18} -58H${w / 2 - 18}Q${w / 2} -58 ${w / 2} -40V-22Q${w / 2} -4 ${w / 2 - 18} -4H-4L-20 16L-20 -4H${-w / 2 + 18}Q${-w / 2} -4 ${-w / 2} -22V-40Q${-w / 2} -58 ${-w / 2 + 18} -58Z" fill="${c}"/><text y="-22" text-anchor="middle" fill="${ink}" class="tx" font-size="24">${text}</text>`;
const shop = (n, { lit = '#ffe7a8', wall = cast.wall, trim = cast.trim, awning = cast.awning } = {}) => { const fs = Math.min(50, 400 / (n.length * .5)); return `<path d="M-270 -360H270V0H-270Z" fill="${wall}"/><path d="M-290 -372H290V-350H-290Z" fill="${trim}"/><rect x="-228" y="-462" width="456" height="84" rx="16" fill="${trim}"/><text y="-404" text-anchor="middle" class="sg" font-size="${fs}" fill="#ffe7c2">${n}</text>
  <rect x="-236" y="-226" width="260" height="176" rx="10" fill="${lit}"/><path d="M-236 -60H24V-50H-236Z" fill="${trim}"/>${g(seat(0), -158, -56, .6)}${g(seat(1), -48, -56, .6)}<rect x="66" y="-234" width="140" height="234" rx="10" fill="${trim}"/><rect x="82" y="-218" width="108" height="150" rx="8" fill="${lit}"/><circle cx="180" cy="-52" r="6" fill="#ffd36b"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<path d="M${-270 + i * 60} -322H${-210 + i * 60}L${-204 + i * 60 + (i - 4) * 3} -262Q${-237 + i * 60 + (i - 4) * 3} -238 ${-270 + i * 60 + (i - 4) * 3} -262Z" fill="${i % 2 ? '#fff4e6' : awning}"/>`).join('')}`; };
const phoneArt = (inner, c = '#1b1e27') => `<rect x="-90" y="-330" width="180" height="330" rx="28" fill="${c}"/><rect x="-78" y="-316" width="156" height="302" rx="18" fill="#fff"/>${inner}`;
const tree = (c = '#3f9d6b', c2 = '#2f8258') => `${line('M0 0V-120M0 -70L28 -104M0 -50L-26 -88', 13, '#7a4a35')}<g class="sway"><circle cx="0" cy="-176" r="70" fill="${c}"/><circle cx="-46" cy="-132" r="46" fill="${c2}"/><circle cx="48" cy="-130" r="50" fill="${c}"/><circle cx="14" cy="-196" r="26" fill="#fff" opacity=".12"/></g>`;
const cactus = `${line('M0 0V-190M0 -70H-52V-128M0 -96H50V-150', 34, '#3f8f5f')}${line('M0 -20V-176', 4, '#2c6b46', 'stroke-dasharray="4 16"')}`;
const paper = (c = '#fff') => `<path d="M-26 -34H26V34H-26Z" fill="${c}"/>${line('M-16 -20H14M-16 -8H16M-16 4H6M-16 16H12', 3.5, '#b9b4c4')}`;
const ghost = (t, c = '#fff') => `<path d="M-46 30V-22Q-46 -66 0 -66T46 -22V30L30 16L15 32L0 16L-15 32L-30 16Z" fill="${c}"/><circle cx="-15" cy="-24" r="6" fill="${INK}"/><circle cx="15" cy="-24" r="6" fill="${INK}"/><ellipse cy="-6" rx="7" ry="9" fill="${INK}"/><text y="-78" text-anchor="middle" class="tx" font-size="27" fill="${c}">${t}</text>`;
const heartFish = (c = '#ff4d6d') => `<path d="M0 22C-40 -6 -24 -36 0 -18C24 -36 40 -6 0 22Z" fill="${c}" transform="rotate(-90)"/><path d="M20 0L50 -20V20Z" fill="${c}"/><circle cx="-8" cy="-7" r="4" fill="#fff"/>`;
const bot = `<g class="bob"><rect x="-58" y="-206" width="116" height="92" rx="34" fill="#fff"/><rect x="-44" y="-190" width="88" height="54" rx="22" fill="#1e2a4a"/><g class="blink"><circle cx="-18" cy="-164" r="8" fill="#7cf5d6"/><circle cx="18" cy="-164" r="8" fill="#7cf5d6"/></g>${line('M-10 -150Q0 -142 10 -150', 4, '#7cf5d6')}${line('M0 -206V-232', 6, '#fff')}<circle class="glowdot" cy="-238" r="10" fill="#ffd36b"/><path d="M-48 -106H48Q58 -52 36 -18H-36Q-58 -52 -48 -106Z" fill="#fff"/>${heart(0, -58, .9)}<path d="M-66 -170Q-66 -226 0 -226T66 -170" fill="none" stroke="#ff8a3d" stroke-width="8"/><rect x="-74" y="-178" width="20" height="36" rx="9" fill="#ff8a3d"/><g class="arm r wave">${line('M50 -86L92 -120', 15, '#fff')}<circle cx="96" cy="-124" r="11" fill="#7cf5d6"/></g>${line('M-50 -86L-84 -56', 15, '#fff')}<circle cx="-88" cy="-52" r="11" fill="#7cf5d6"/></g>`;
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const wr = (i) => { const x = Math.sin(i * 91.7 + 4.1) * 9999; return x - Math.floor(x); };
// The place where nobody comes: a desert, a snowfield or the moon.
const LONELY = {
  desert: { sky: ['#ffcf7d', '#ffc8a0'], land: ['#e2a254', '#e9b86b'], hills: ['#efb765', '#e2a254', '#d08d42'], bush: ['#e9a24f', '#b9772c'], sun: '<circle r="104" fill="#fff0c0" class="throb"/>', plant: () => cactus,
    bird: `<path d="M-30 0Q-34 -54 6 -56T30 -10Z" fill="#4a3a44"/><circle cx="20" cy="-72" r="15" fill="#e8a0a0"/><path d="M32 -74L50 -64L32 -62Z" fill="#ffb347"/><circle cx="23" cy="-75" r="3" fill="${INK}"/>`, roller: '#9a6431',
    seat: 612, ride: `<g class="walk-slow"><path d="M-120 -120Q-90 -190 -50 -150Q-10 -210 40 -150Q80 -150 96 -116L104 -70H-110Z" fill="#c98f4e"/><path d="M90 -116Q130 -120 134 -190L176 -196L172 -166L152 -162Q150 -80 96 -78Z" fill="#c98f4e"/>${line('M-90 -80V0M-60 -80V0M60 -80V0M88 -80V0', 15, '#b57d3f')}<circle cx="154" cy="-184" r="4" fill="${INK}"/></g>` },
  snow: { sky: ['#a9d3ea', '#cfe9f5'], land: ['#dcecf5', '#e8f4fa'], hills: ['#cfe3ef', '#e3f0f8', '#f7fcff'], bush: ['#dfeef7', '#a9c6d8'], sun: '<circle r="84" fill="#ffffff" class="throb"/>',
    plant: () => `${line('M0 0V-40', 18, '#7a5a45')}<path d="M-74 -34L0 -124L74 -34ZM-58 -88L0 -168L58 -88ZM-40 -140L0 -206L40 -140Z" fill="#3f8f7a"/><path d="M-26 -174L0 -206L26 -174Q12 -164 0 -174Q-12 -164 -26 -174ZM-40 -112L0 -168L40 -112Q20 -100 4 -114Q-16 -98 -40 -112Z" fill="#fff"/>`,
    bird: `<ellipse cy="-36" rx="27" ry="38" fill="#2a2f45"/><ellipse cx="3" cy="-30" rx="17" ry="28" fill="#fff"/><circle cx="2" cy="-74" r="20" fill="#2a2f45"/><path d="M14 -74L34 -68L14 -62Z" fill="#ff9f43"/><circle cx="8" cy="-78" r="4" fill="#fff"/>${line('M-14 0H-4M6 0H16', 7, '#ff9f43')}`, roller: '#ffffff',
    seat: 706, ride: `<g class="walk-slow">${line('M-128 -14H104Q146 -14 142 -52M-70 -56V-14M66 -56V-14', 11, '#7a4a35')}<path d="M-138 -138Q-122 -62 -70 -52H78Q122 -60 134 -118Q110 -96 74 -94H-74Q-106 -96 -112 -140Z" fill="#e4572e"/><path d="M-74 -94H74V-82H-78Z" fill="#ffd36b"/></g>` },
  moon: { sky: ['#1b1f4b', '#3b3f86'], land: ['#8f93b5', '#a7abcf'], hills: ['#7d81a6', '#9a9ec2', '#b7bbd9'], bush: ['#9a9ec2', '#6c7096'], stars: true,
    sun: '<circle r="96" fill="#3a9bd5"/><path d="M-62 -40Q-30 -84 10 -62Q22 -30 -14 -20Q-20 14 -52 6Q-74 -14 -62 -40ZM22 14Q58 -4 72 24Q58 66 30 66Q8 46 22 14Z" fill="#5aad62"/><path d="M-40 60Q0 40 46 -40" fill="none" stroke="#fff" stroke-width="12" stroke-opacity=".5" stroke-linecap="round"/>',
    plant: () => `${line('M0 0V-176', 9, '#e8edf5')}<path class="flag" d="M0 -176H104L84 -144L104 -112H0Z" fill="#ff4d6d"/><ellipse cx="6" cy="6" rx="66" ry="14" fill="#7d81a6"/>`,
    bird: `<path d="M-28 0Q-34 -54 0 -56T28 0Q14 -10 0 0T-28 0Z" fill="#7cf5a8"/><circle cy="-34" r="13" fill="#fff"/><circle cx="3" cy="-34" r="6" fill="${INK}"/>${line('M-8 -54L-16 -74M8 -54L16 -74', 4, '#7cf5a8')}<circle cx="-16" cy="-76" r="6" fill="#ffd36b"/><circle cx="16" cy="-76" r="6" fill="#ffd36b"/>`, roller: '#d5d8ec',
    seat: 0, ride: `<g class="bob slow"><path d="M-22 0Q-10 44 0 62Q10 44 22 0Z" fill="#ffb33d"/><path d="M-58 -70L-104 -6L-56 -16ZM58 -70L104 -6L56 -16Z" fill="#ff4d6d"/><path d="M-60 0V-130Q-58 -232 0 -276Q58 -232 60 -130V0Z" fill="#fff"/><path d="M-46 -196Q-28 -250 0 -276Q28 -250 46 -196Z" fill="#ff4d6d"/><circle cy="-140" r="32" fill="#8d95a5"/><circle cy="-140" r="23" fill="#9fdcf2"/><path d="M-60 -34H60V-16H-60Z" fill="#7a6ff0"/></g>` },
};
const lonely = () => LONELY[cast.lonely || 'desert'];
const look = (i) => (i === 3 ? lonely() : SCENES[i]); // sky and land colours of a place
const ground = (d, c, c2 = '') => `<path d="${d}" fill="${c}"/>` + c2;

// The AIQR stand: feet at 0,0.
const stand = (n, s = 1) => g(`<path d="M-9 -60H9V0H-9Z" fill="#33415c"/><ellipse cy="-3" rx="52" ry="10" fill="#33415c"/><rect x="-92" y="-296" width="184" height="240" rx="22" fill="${cast.trim}"/><rect x="-78" y="-282" width="156" height="156" rx="12" fill="#fff"/><g transform="translate(-68 -272) scale(6.48)">${fakeQR(n).replace(/<\/?svg[^>]*>/g, '')}</g><text y="-82" text-anchor="middle" class="tx" font-size="30" fill="#ffe7c2">Scan me</text>`, 0, 0, s);
const scanner = { face: 'joy', armR: [48, -150, 74, -176], held: '<g transform="translate(76 -186) rotate(8)"><rect x="-13" y="-30" width="26" height="46" rx="6" fill="#1b1e27"/><rect x="-9" y="-25" width="18" height="33" rx="3" fill="#7cf5a8"/></g>' };
/* ---------- The places. Each is 1700 × 900, ground meets its neighbours at y = 700. ---------- */
const FLAT = 'M0 700H1700V980H0Z';
// Where two places meet: a mound with bushes and rocks, so the land runs on without a seam.
const SOIL = ['#c98f6b', '#6fae7c', '#8c3f4c', '#d08d42', '#5d5688', '#d9b98a', '#181d42', '#2c2740', '#6b5364'];
const JOINT = [['#5aad62', '#3f8f5f'], ['#5aad62', '#3f8f5f'], ['#b5505a', '#7a3040'], ['#e9a24f', '#b9772c'], ['#7a73a8', '#4d4675'], ['#8576c0', '#5d9c8f'], ['#27346b', '#1b2450'], ['#443c5c', '#2c2740'], ['#5aad62', '#3f8f5f'], ['#5aad62', '#3f8f5f']];
const joint = (i) => { const [c, d] = i === 3 ? lonely().bush : JOINT[i], soil = i === 3 ? lonely().hills[2] : SOIL[Math.min(i, 8)]; return `<path d="M-520 990Q-400 700 -170 640Q30 588 220 660Q430 730 540 990Z" fill="${soil}"/><path d="M-330 990Q-250 800 -40 770Q200 760 330 990Z" fill="#000" opacity=".08"/>
  ${[[-250, 700, 62], [-170, 660, 84], [-70, 628, 70], [250, 720, 66], [330, 760, 52]].map(([x, y, r], k) => `<g class="sway" style="animation-delay:${-k}s"><circle cx="${x}" cy="${y}" r="${r}" fill="${k % 2 ? c : d}"/><circle cx="${x + r * .5}" cy="${y + r * .3}" r="${r * .7}" fill="${c}"/><circle cx="${x + r * .2}" cy="${y - r * .3}" r="${r * .3}" fill="#fff" opacity=".12"/></g>`).join('')}
  <path d="M60 690Q70 610 140 606Q206 610 214 700Z" fill="${d}"/><path d="M96 640Q110 618 140 618" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="7" stroke-linecap="round"/>${many(7, (k) => line(`M${-420 + k * 130} ${850 - (k % 3) * 26}q-8 -40 -24 -52m24 52q4 -46 22 -60`, 6, c))}`; };
const YEAR = [170, 230, 150, 210, 280, 190, 140, 220, 260, 340, 300, 250]; // drawing only, no unit
const SCENES = [
  { // 0: the shop, first thing in the morning; and the party at the end
    sky: ['#ffd9a8', '#ffc9a3'], land: ['#c98f6b', '#e0a066'],
    art: (n) => `<g class="spin slow" style="transform-origin:1240px 250px">${many(12, (i) => `<path d="M1240 130L1226 72H1254Z" fill="#fff3c4" transform="rotate(${i * 30} 1240 250)"/>`)}</g><circle cx="1240" cy="250" r="96" fill="#fff3c4"/>
      ${many(9, (i) => `<rect x="${40 + i * 190}" y="${430 - wr(i) * 150}" width="140" height="400" rx="6" fill="#e9a58a"/>${many(6, (k) => `<rect x="${62 + i * 190 + (k % 2) * 54}" y="${470 - wr(i) * 150 + Math.floor(k / 2) * 52}" width="30" height="30" rx="4" fill="#ffe0b0"/>`)}`)}
      ${ground('M0 690H1700V980H0Z', '#c98f6b', '<path d="M0 760H1700V980H0Z" fill="#6b5364"/><path d="M0 822H1700V832H0Z" fill="none" stroke="#ffe7a8" stroke-width="8" stroke-dasharray="70 50"/>')}
      ${g(tree(), 300, 700, 1.15)}${g(tree('#5aad62', '#3f8f5f'), 1400, 700, 1.05)}
      ${g(an('breathe', shop(n)), 850, 700)}
      ${g(an('tail', `<ellipse cx="0" cy="-24" rx="38" ry="24" fill="#4a3a44"/><circle cx="-34" cy="-46" r="20" fill="#4a3a44"/><path d="M-50 -58L-48 -78L-36 -64ZM-30 -64L-20 -78L-18 -58Z" fill="#4a3a44"/><path class="cat-tail" d="M34 -24Q74 -30 66 -70" fill="none" stroke="#4a3a44" stroke-width="11" stroke-linecap="round"/>`), 1132, 330)}
      <g class="bad">${g(owner({ armL: [-34, -124, -4, -138], armR: [34, -124, 4, -138], cls: 'bow' }), 700, 742, 1.05)}</g>
      <g class="good">${g(owner({ face: 'joy', armL: [-46, -124, -20, -100], armR: [54, -172, 92, -196] }), 668, 752, 1.08)}${g(an('throb', stand(n)), 870, 790, 1.12)}${g(guest(0, { ...scanner, face: 'smile' }), 1050, 800, 1, 'class="d3"')}${many(8, (i) => `<g transform="translate(870 590) rotate(${i * 45})"><g class="twinkle" style="animation-delay:${-i * .37}s">${line('M0 -196V-226', 9, '#ffd36b')}</g></g>`)}</g>
      <g class="traffic">${g(`<path d="M-90 -20V-70Q-86 -128 -30 -130H40Q74 -128 84 -70L96 -54V-20Z" fill="#ffd21f"/><path d="M-90 -76H70V-60H-90Z" fill="#2f7f4f"/><path d="M-60 -116H20V-78H-60Z" fill="#d8f3ff"/><circle cx="-56" cy="-14" r="20" fill="${INK}"/><circle cx="62" cy="-14" r="20" fill="${INK}"/><circle cx="-56" cy="-14" r="8" fill="#fff"/><circle cx="62" cy="-14" r="8" fill="#fff"/>`, 0, 846, 1.1)}</g>`,
  },
  { // 1: customers never come back
    sky: ['#8fc7d8', '#ffd3a1'], land: ['#7fae8a', '#7cc27f'],
    art: () => `<path d="M260 700Q560 430 900 560T1700 700Z" fill="#a5cfa6"/><path d="M0 700Q240 520 560 640T1100 700Z" fill="#8fc091"/>${ground(FLAT, '#6fae7c')}<path d="M700 900Q760 760 980 700Q1100 660 1010 610Q1080 660 960 706Q960 770 1060 900Z" fill="#f3e2b8"/>
      ${g(tree('#5a9e7a', '#4a8a69'), 180, 720, 1.1)}${g(tree(), 1530, 730, 1.25)}
      ${[0, 1, 2].map((i) => g(seat(i) + `<g class="bad">${line('M-60 -200L-10 -120M-60 -120L-10 -180M-58 -160H-6M-30 -210V-100', 2, '#fff')}</g>`, 380 + i * 150, 790 + (i % 2) * 14, 1.05)).join('')}
      <g class="bad">${g(owner({ face: 'sad', armL: [-52, -178, -92, -206], armR: [50, -182, 94, -216], cls: 'reach' }), 790, 830, 1.2)}
        ${[[960, 420, 0, '#ff6b6b'], [1130, 270, 2, '#ffd36b'], [760, 250, 1, '#7a6ff0'], [1290, 440, 4, '#2fb3a3'], [600, 390, 6, '#ff9f43']].map(([x, y, i, c], k) => g(an('floataway', `${line('M34 -236Q50 -300 40 -340', 3)}<path d="M40 -340C-8 -372 -2 -446 40 -448S88 -372 40 -340Z" fill="${c}"/><ellipse cx="24" cy="-416" rx="9" ry="15" fill="#fff" opacity=".45"/>${guest(i, { armR: [40, -196, 34, -238], cls: 'dangle' })}`, `animation-delay:${-k * 1.1}s`), x, y + 120, .62)).join('')}</g>
      <g class="good">${g(owner({ face: 'joy', armL: [-52, -172, -88, -190], armR: [52, -172, 88, -190], cls: 'jump' }), 790, 830, 1.2)}
        ${[[950, 0], [1070, 2], [1185, 1], [1300, 4], [1410, 6]].map(([x, i], k) => g(guest(i, { face: 'joy', walk: true, armR: [48, -186, 58, -228] }), x, 800 + (k % 2) * 30, 1, `class="d${k}"`)).join('')}${g(an('bob', bubble(cast.hello, '#dcf8c6')), 850, 520, 1.25)}${many(7, (i) => an('rise', heart(480 + i * 120, 520 - (i % 3) * 60, .9 + (i % 2) * .5), `animation-delay:${-i * .5}s`))}</g>`,
  },
  { // 2: everyone at once
    sky: ['#ff8a5c', '#ffd98f'], land: ['#a8494a', '#d98f5c'],
    art: (n) => `${many(14, (i) => `<path d="M850 640L${-420 + i * 192} -320H${-310 + i * 192}Z" fill="#fff" opacity="${i % 2 ? .14 : .05}"/>`)}${ground(FLAT, '#8c3f4c')}
      <g class="bad">${g(an('burst', shop(n, { lit: '#fff0b8' })), 850, 706)}${g(an('spin fast', `<circle r="62" fill="#fff"/><circle r="62" fill="none" stroke="${INK}" stroke-width="9"/>${line('M0 0V-42', 8)}${line('M0 0H28', 8)}`), 1240, 236)}
        ${many(9, (i) => an('puff', `<circle cx="${700 + (i % 3) * 150}" cy="250" r="${26 + (i % 4) * 9}" fill="#fff" opacity=".75"/>`, `animation-delay:${-i * .31}s`))}
        ${many(12, (i) => an('shove', g(guest(i, { face: i % 3 ? 'shock' : 'flat', armL: [-46, -186, -40, -232], armR: [46, -186, 52, -230] }), 330 + i * 95, 800 + (i % 2) * 24, .92), `animation-delay:${-i * .13}s`))}
        ${g(owner({ face: 'shock', cls: 'frantic', armL: [-56, -178, -104, -214], armR: [56, -178, 104, -214], extra: [[-62, -146, -116, -150], [62, -146, 116, -150], [-54, -118, -100, -84], [54, -118, 100, -84]],
          held: tools() }), 850, 535, 1.18)}
        ${many(8, (i) => an('zap', `<text x="${420 + i * 125}" y="${300 + (i % 3) * 60}" class="tx" font-size="${54 + (i % 3) * 22}" fill="${i % 2 ? '#fff' : '#ffe14d'}">!</text>`, `animation-delay:${-i * .17}s`))}${many(6, (i) => an('drop', heart(0, 0, 0) + `<path d="M0 0q12 18 0 24q-12 -6 0 -24z" fill="#7cd0ff" transform="translate(${800 + (i % 2) * 104} 214)"/>`, `animation-delay:${-i * .2}s`))}</g>
      <g class="good">${g(shop(n), 1010, 706)}${cast.scan ? g(stand(n), 640, 806, 1.05) : g(seat(), 640, 800, 1.2) + g(guest(0, { face: 'joy', armL: [-34, -120, -8, -104], armR: [34, -120, 8, -104] }), 656, 792, .98)}${g(owner({ face: 'smile', armL: [-52, -170, -88, -196], armR: [44, -130, 40, -92], held: `<g transform="translate(-88 -200)">${TOOL[cast.tools[0]]}</g>` }), 810, 806, 1.1)}
        ${[1, 2, 3, 4].map((i) => g(guest(i, cast.scan ? scanner : { face: 'smile' }) + g(bubble((cast.scan || ['10:30', '11:15', '12:00', '12:45'])[i - 1]), 0, i % 2 ? -262 : -322, .95), 830 + i * 125, 810, .95, `class="d${i}"`)).join('')}</g>`,
  },
  { // 3: nobody at all
    sky: ['#ffcf7d', '#ffc8a0'], land: ['#e2a254', '#e9b86b'],
    art: (n, L = lonely(), sx = cast.beside === 0 ? 600 : 500) => `${L.stars ? many(40, (i) => `<circle class="twinkle" cx="${wr(i) * 1700}" cy="${wr(i + 60) * 520}" r="${1.6 + wr(i + 9) * 3}" fill="#fff" style="animation-delay:${-wr(i) * 3}s"/>`) : ''}${g(L.sun, 1180, 210)}<path d="M0 640Q300 470 700 620T1700 590V980H0Z" fill="${L.hills[0]}"/><path d="M0 700Q420 580 900 690T1700 700V980H0Z" fill="${L.hills[1]}"/><path d="M0 800Q500 730 1000 800T1700 780V980H0Z" fill="${L.hills[2]}"/>
      ${g(L.plant(), sx - 180, 720, 1.1)}${g(L.plant(), 1390, 730, 1.35)}${g(`${line('M-60 0L-46 -120M60 0L46 -120', 11, '#7a4a35')}<g class="swing"><rect x="-92" y="-196" width="184" height="86" rx="12" fill="#7b3b4b"/><text y="-138" text-anchor="middle" class="tx" font-size="46" fill="#ffe7c2">OPEN</text></g>`, sx, 740)}
      <g class="bad">${g(seat(), 850 - (cast.beside ?? 125), 790, 1.5)}${g(owner({ face: 'sleep', cls: 'snore', armL: [-40, -120, -24, -84], armR: [44, -128, 64, -100] }), 868, 772, 1.18)}${many(3, (i) => an('zzz', `<text x="930" y="470" class="tx" font-size="${40 + i * 16}" fill="${L.stars ? '#fff' : '#7b3b4b'}">z</text>`, `animation-delay:${-i * 1.1}s`))}
        ${g(an('tumble', `<circle r="46" fill="none" stroke="${L.roller}" stroke-width="6"/>${many(7, (i) => `<ellipse rx="44" ry="${10 + i * 5}" fill="none" stroke="${L.roller}" stroke-width="4" transform="rotate(${i * 27})"/>`)}`), 0, 800)}
        ${g(`<g class="nodding">${L.bird}</g>`, sx - 60, 546, 1.1)}</g>
      <g class="good">${g(L.ride, 1120, 770, 1.35)}${L.seat ? g(guest(4, { face: 'joy', armR: [48, -186, 58, -230] }), 1110, L.seat, .86) : g(guest(4, { face: 'joy', walk: true, armR: [48, -186, 58, -230] }), 1250, 806)}
        ${[[sx + 158, 1], [1390, 0], [sx - 165, 3]].map(([x, i], k) => g(guest(i, { face: 'joy', walk: true }), x, 800 + (k % 2) * 24, 1.02, `class="d${k}"`)).join('')}${g(owner({ face: 'joy', armL: [-50, -190, -44, -240], armR: [50, -190, 44, -240], cls: 'jump' }), 880, 806, 1.18)}${g(an('bob', bubble(cast.msg, '#dcf8c6')), 880, 440, 1.25)}${many(8, (i) => g(`<g class="throb">${many(5, (k) => `<circle cx="${Math.cos(k * 1.257) * 15}" cy="${Math.sin(k * 1.257) * 15}" r="11" fill="${['#ff6b8b', '#fff', '#ffd36b'][i % 3]}"/>`)}<circle r="8" fill="#f08a24"/></g>`, [420, 366, 474, 1390, 1324, 1456, 250, 1540][i], [524, 580, 548, 470, 560, 520, 800, 830][i], 1.1))}</g>`,
  },
  { // 4: the empty diary
    sky: ['#8d86b8', '#c9b8f0'], land: ['#5d5688', '#8576c0'],
    art: () => `<path d="M0 700Q400 560 850 640T1700 700Z" fill="#7a73a8"/>${ground(FLAT, '#5d5688')}${many(10, (i) => `<ellipse cx="${60 + i * 180}" cy="${780 + (i % 3) * 34}" rx="70" ry="10" fill="#4d4675"/>`)}
      <path d="M430 300Q640 236 850 316Q1060 236 1270 300V772Q1060 716 850 792Q640 716 430 772Z" fill="#7b3b4b"/><path d="M452 284Q650 226 850 304V772Q650 700 452 752Z" fill="#fff8ec"/><path d="M1248 284Q1050 226 850 304V772Q1050 700 1248 752Z" fill="#fff1dc"/>${line('M850 304V772', 5, '#d9c3a8')}
      ${many(5, (i) => line(`M500 ${372 + i * 70}Q660 ${336 + i * 70} 810 ${388 + i * 70}M890 ${388 + i * 70}Q1040 ${336 + i * 70} 1200 ${372 + i * 70}`, 3.5, '#dcc9b0'))}${many(6, (i) => `<circle cx="850" cy="${340 + i * 76}" r="9" fill="#7b3b4b"/>`)}
      <g class="bad">${many(3, (i) => an('flip', `<path d="M850 304Q1050 226 1248 284V752Q1050 700 850 772Z" fill="${['#fff8ec', '#fdf0da', '#f7e6ca'][i]}"/>`, `animation-delay:${-i * 1.2}s;transform-origin:850px 540px`))}
        ${line('M452 284L560 380M452 284L600 300M452 284L480 440M500 276Q510 320 460 350M556 270Q560 370 470 412', 2.4, '#b8a9c9')}${g(an('spider', `${line('M0 -330V-22', 2.4, '#b8a9c9')}<circle r="26" fill="${INK}"/><circle cy="-24" r="15" fill="${INK}"/><circle cx="-6" cy="-26" r="4" fill="#fff"/><circle cx="6" cy="-26" r="4" fill="#fff"/>${line('M-20 -8L-52 -26L-60 4M-22 4L-54 6L-58 34M20 -8L52 -26L60 4M22 4L54 6L58 34', 4.5)}`), 640, 520)}
        ${g(owner({ face: 'flat', armL: [-34, -132, -12, -170], armR: [34, -132, 12, -170], cls: 'sigh' }), 990, 806, 1.22)}${many(7, (i) => an('flyoff', g(paper(), 300 + i * 190, 260 + (i % 3) * 110, 1.1), `animation-delay:${-i * .8}s`))}</g>
      <g class="good">${many(10, (i) => { const L = i % 2 === 0, r = Math.floor(i / 2); return g(`<rect x="-138" y="-25" width="276" height="50" rx="13" fill="${['#ff6b8b', '#2fb3a3', '#ffb33d', '#7a6ff0', '#ff8a5c'][(i * 2) % 5]}"/><circle cx="-108" r="15" fill="#fff"/>${line('M-115 0L-109 7L-100 -7', 4.5)}<rect x="-80" y="-7" width="${110 + wr(i) * 80}" height="14" rx="7" fill="#fff" opacity=".85"/>`, L ? 656 : 1046, 372 + r * 72, 1, `class="d${i % 7}"`); })}${g(owner({ face: 'joy', cls: 'jump', armL: [-50, -190, -44, -240], armR: [50, -190, 44, -240] }), 850, 836, 1.05)}</g>`,
  },
  { // 5: the social sea
    sky: ['#5f8fb5', '#9fe0ee'], land: ['#1f5f86', '#2394b5'],
    art: () => `${many(4, (i) => `<g class="cloudy" style="animation-delay:${-i * 3}s"><path d="M${120 + i * 430} ${190 + (i % 2) * 80}q10-46 60-40q24-44 72-18q56-10 56 40q20 24-14 34h-160q-34-8-14-16z" fill="#fff" opacity=".7"/></g>`)}
      ${g(`<g class="bob slow">${phoneArt(`<rect x="-66" y="-296" width="132" height="130" rx="10" fill="#ffd9c4"/>${g(owner({ face: 'smile' }), 0, -168, .46)}${heart(-46, -134, .8, '#c9ccd6')}<g class="bad"><text x="-14" y="-124" class="tx" font-size="34" fill="#9aa0ae">0</text>${line('M-56 -88H50M-56 -66H20', 8, '#e3e5ec')}</g><g class="good">${heart(-46, -134, .95)}<text x="-24" y="-126" class="tx" font-size="15" fill="#ff4d6d">New enquiry</text>${line('M-56 -88H50M-56 -66H20', 8, '#ffc2cd')}</g>`)}</g>`, 1190, 700, 1.25)}
      <path class="wave w1" d="M-200 640q50-34 100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0V980H-200Z" fill="#3f8fb8"/>
      <g class="bad">${many(6, (i) => an('swimaway', g(heartFish(['#ff4d6d', '#ff8fa3', '#ffb33d'][i % 3]), 380 + i * 170, 740 + (i % 3) * 44, .95), `animation-delay:${-i * .7}s`))}</g>
      <g class="bob"><g class="bad">${g(owner({ face: 'sad', armL: [-40, -138, 6, -128], armR: [48, -150, 66, -176] }), 760, 690, 1.12)}${line('M832 494L980 356', 8, '#7a4a35')}${line('M980 356V640', 2.6, '#fff')}${line('M980 640q0 26-18 20', 5, '#e8edf5')}</g>
        <g class="good">${g(owner({ face: 'joy', armL: [-50, -186, -54, -238], armR: [50, -186, 54, -238], cls: 'jump' }), 720, 690, 1.12)}${many(9, (i) => g(heartFish(['#ff4d6d', '#ffb33d', '#ff8fa3'][i % 3]), 800 + (i % 5) * 34, 640 - Math.floor(i / 5) * 32 + (i % 2) * 10, .8, `class="d${i % 7}"`))}</g>
        <path d="M560 650H980Q960 748 890 752H650Q584 748 560 650Z" fill="#a8452f"/><path d="M552 640H988V664H552Z" fill="#ffe7c2"/></g>
      <g class="good">${g(an('bob slow', `<path d="M-190 60Q-200 -70 -40 -74Q100 -74 130 0Q170 -40 214 -34Q190 0 196 40Q150 40 128 28Q90 72 -20 72Z" fill="#2b5f8c"/><circle cx="-120" cy="-6" r="8" fill="#fff"/>${line('M-176 26Q-140 46 -100 34', 5, '#fff')}`), 360, 760, 1.05)}${many(7, (i) => an('spout', heart(320, 650, .8 + (i % 3) * .3), `--sx:${(i - 3) * 34}px;animation-delay:${-i * .28}s`))}${g(an('bob', bubble(cast.asks[0])), 1000, 420, 1.1)}${g(an('bob slow', bubble(cast.asks[2])), 1010, 300, 1)}</g>
      <path class="wave w2" d="M-200 760q60-34 120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0V980H-200Z" fill="#1f6f9a" opacity=".93"/>`,
  },
  { // 6: two in the morning
    sky: ['#141a3c', '#2b3a7a'], land: ['#10142e', '#27346b'],
    art: (n) => `${many(46, (i) => `<circle class="twinkle" cx="${wr(i) * 1700}" cy="${wr(i + 60) * 520}" r="${1.6 + wr(i + 9) * 3}" fill="#fff" style="animation-delay:${-wr(i) * 3}s"/>`)}${g(`<circle r="142" fill="#fdf3c8" opacity=".16"/><circle r="112" fill="#fdf3c8"/>${many(12, (i) => `<path d="M0 -100V-86" stroke="#b59b52" stroke-width="7" transform="rotate(${i * 30})"/>`)}${line('M0 0L50 -29', 10, '#4a3a44')}${line('M0 0V-80', 6, '#4a3a44')}<circle r="9" fill="#4a3a44"/>`, 1150, 300)}
      <path d="M0 700V560H120V480H260V600H380V520H520V700ZM1240 700V540H1360V460H1500V580H1700V700Z" fill="#0e1230"/>${ground(FLAT, '#181d42', '<path d="M0 800H1700V980H0Z" fill="#10142e"/>')}
      <g class="bad">${g(shop(n, { wall: '#3c3f66', lit: '#1d2145', trim: '#272a4d' }) + `<rect x="78" y="-160" width="116" height="52" rx="8" fill="#c81e3a" transform="rotate(-6 136 -134)"/><text x="136" y="-124" text-anchor="middle" class="tx" font-size="27" fill="#fff" transform="rotate(-6 136 -134)">CLOSED</text>`, 700, 712, .92)}
        ${g(an('ring', `<rect x="-70" y="-236" width="140" height="236" rx="24" fill="#0b0e1f"/><rect x="-60" y="-224" width="120" height="212" rx="15" fill="#25d366"/><g transform="translate(-39 -157) scale(3.3)"><path d="${ICON.phone}" fill="#fff"/></g>`), 1060, 812, 1.08)}${many(3, (i) => an('ringwave', `<circle cx="1060" cy="690" r="150" fill="none" stroke="#7cf5a8" stroke-width="9"/>`, `animation-delay:${-i * .5}s`))}
        ${cast.asks.map((t, i) => an('haunt', g(ghost(t), 470 + i * 200, 330 + (i % 2) * 130, .98), `animation-delay:${-i * .9}s`)).join('')}</g>
      <g class="good">${g(shop(n, { wall: '#8b6f9e', lit: '#ffe58a', trim: '#4b3570' }), 700, 712, .92)}${cast.nightQR ? g(an('throb', stand(n)), 1050, 830, 1.2) : g(bot, 1050, 830, 1.3)}${cast.says.map((t, i) => g(an('bob', bubble(t, '#dcf8c6'), `animation-delay:${-i}s`), [1040, 1390, 380][i], [cast.nightQR ? 446 : 505, 560, 430][i], 1.1, `class="d${i}"`)).join('')}</g>
      ${g(`<path d="M-150 -26H150V0H-150Z" fill="#7b3b4b"/><path d="M-150 -92H-132V0H-150Z" fill="#7b3b4b"/><ellipse cx="-96" cy="-42" rx="42" ry="18" fill="#fff"/><g transform="translate(-96 -62) rotate(-90) translate(0 206)"></g><path class="snorebody" d="M-60 -28Q-50 -84 40 -76Q140 -78 148 -28Z" fill="#e4572e"/><g transform="translate(-92 -62) rotate(-14) scale(.86)"><path d="M-30 -8Q-30 -34 0 -34T30 -8Q31 30 0 32T-30 -8Z" fill="${cast.owner.skin || SKIN[0]}"/>${eyes('sleep')}${cast.owner.facial === 'beard' ? FACIAL.beard(cast.owner.beard || INK) : ''}${FACE.sleep}${cast.owner.facial ? FACIAL.moustache(cast.owner.beard || INK) : ''}<path d="M-31 6Q-36 -40 0 -40T31 6Q28 -16 4 -24Q-22 -18 -31 6Z" fill="#241612"/></g>${many(3, (i) => an('zzz', `<text x="-50" y="-110" class="tx" font-size="${26 + i * 11}" fill="#fff">z</text>`, `animation-delay:${-i * 1.1}s`))}`, 700, 290, 1)}`,
  },
  { // 7: nobody knows the numbers
    sky: ['#3d3550', '#a9e3c8'], land: ['#2c2740', '#58b98b'],
    art: () => `<path d="M0 700Q300 600 620 680T1240 660T1700 700Z" fill="currentColor" opacity=".25"/>${ground(FLAT, 'var(--land)')}
      <g class="bad">${many(7, (i) => an('cloudy', `<ellipse cx="${100 + i * 260}" cy="${120 + (i % 2) * 44}" rx="210" ry="74" fill="#2a2438"/>`, `animation-delay:${-i}s`))}${an('flash', '<path d="M1360 170L1290 380H1360L1300 600L1450 330H1376L1430 170Z" fill="#ffe14d"/>')}${an('flash', '<path d="M360 170L310 330H362L318 500L434 290H380L420 170Z" fill="#ffe14d"/>', 'animation-delay:-1.3s')}
        ${g(`<g class="twist">${many(9, (i) => `<ellipse class="tw" cy="${-i * 62}" rx="${44 + i * 34}" ry="${16 + i * 5}" fill="${i % 2 ? '#857a9c' : '#6d6286'}" style="animation-delay:${-i * .16}s"/>`)}</g>`, 850, 770)}
        ${many(20, (i) => `<g class="orbit" style="--r:${90 + (i % 7) * 52}px;animation-duration:${1.5 + (i % 5) * .35}s;animation-delay:${-i * .41}s;transform-origin:850px ${730 - (i % 7) * 78}px">${g(paper(['#fff', '#ffe7c2', '#ffd0d0'][i % 3]), 850, 730 - (i % 7) * 78, .95)}</g>`)}
        ${many(5, (i) => an('haunt', `<text x="${330 + i * 260}" y="${330 + (i % 2) * 130}" class="tx" font-size="${90 + (i % 3) * 34}" fill="#fff" opacity=".9">?</text>`, `animation-delay:${-i * .7}s`))}
        ${line('M1130 800V500', 16, '#1c1828')}<path d="M1096 500H1164L1150 460H1110Z" fill="#ffe14d"/>${g(an('flagfly', `<g transform="rotate(-84)">${owner({ face: 'shock', armL: [-14, -210, -4, -262], armR: [14, -210, 4, -262] })}</g>`), 1130, 640, 1.05)}</g>
      <g class="good">${many(12, (i) => `<g class="d${i % 7}"><rect x="${360 + i * 84}" y="${706 - YEAR[i]}" width="62" height="${YEAR[i]}" rx="10" fill="${['#ff6b8b', '#ffb33d', '#2fb3a3', '#7a6ff0'][i % 4]}"/><text x="${391 + i * 84}" y="746" text-anchor="middle" class="tx" font-size="26" fill="#1f4a40">${'JFMAMJJASOND'[i]}</text></g>`)}${line('M' + YEAR.map((h, i) => `${391 + i * 84} ${676 - h}`).join('L'), 9, '#fff', 'class="draw" pathLength="1" stroke-linejoin="round"')}${g(owner({ face: 'joy', armL: [-50, -186, -54, -238], armR: [52, -176, 92, -200], cls: 'jump', held: `${line('M92 -150V-300', 7, '#7b3b4b')}<path class="flag" d="M92 -300H172L152 -276L172 -252H92Z" fill="#e4572e"/>` }), 850, 838, 1.12)}${g(an('bob', bubble('This month')), 655, 366, 1.15)}${g(an('bob slow', bubble('This year')), 862, 440, 1.15)}</g>`,
  },
  { // 8: the same shop, a year later
    sky: ['#ffe3a3', '#ffc37d'], land: ['#c98f6b', '#e0a066'],
    art: (n) => `<g class="spin slow" style="transform-origin:850px 420px">${many(18, (i) => `<path d="M850 420L${850 + Math.cos(i * .349) * 1100} ${420 + Math.sin(i * .349) * 1100}L${850 + Math.cos(i * .349 + .17) * 1100} ${420 + Math.sin(i * .349 + .17) * 1100}Z" fill="#fff" opacity=".2"/>`)}</g>
      ${ground('M0 690H1700V980H0Z', '#c98f6b', '<path d="M0 760H1700V980H0Z" fill="#6b5364"/>')}${g(tree(), 300, 700, 1.15)}${g(tree('#5aad62', '#3f8f5f'), 1400, 700, 1.05)}
      ${g(an('breathe', shop(n)), 850, 700)}
      <g class="good">${line('M280 330Q560 440 850 300Q1140 440 1420 330', 5, '#7b3b4b')}${many(17, (i) => `<path class="flag" d="M${300 + i * 67} ${352 + Math.sin(i / 16 * Math.PI * 2 - 1.57) * -22 + 22}l22 0l-11 36z" fill="${['#ff4d6d', '#ffd36b', '#2f9e8f', '#6c4ab6'][i % 4]}"/>`)}
        ${g(owner({ face: 'joy', armL: [-50, -190, -44, -240], armR: [50, -190, 44, -240], cls: 'jump' }), 810, 748, 1.1)}${g(stand(n), 960, 800, .95)}${[[660, 0], [520, 2], [385, 3], [1105, 1], [1225, 4], [1340, 6]].map(([x, i], k) => g(guest(i, { face: 'joy', armL: [-46, -190, -56, -232], armR: [46, -190, 56, -232], cls: 'jump', walk: false }), x, 750, 1, `class="d${k}"`)).join('')}</g>`,
  },
];
/* ---------- Travelling ---------- */
const World = (() => {
  // Stops 0-7 are the problems. Between TAPE and BACK the year rewinds. BACK is the opening again, 9-15 the answers, END the party.
  // N is how many problems are built so far; the last place in PLACES is the party.
  const N = PLACES.length - 2, TAPE = N + .1, BACK = N + 1, END = 2 * N + 2, GAP = .2, SW = 2000, SH = 900;
  const words = (p) => (p > N ? 8 : p); // the party's words are the last line in cast.js
  let el = null, def = null, u = 0, goal = 0, cap = .9, raf = 0, last = 0, own = 0, step = 400, k = 1;
  const taping = (v) => v > TAPE && v < BACK;
  const pos = (v) => (v <= TAPE ? travel(Math.min(v, N)) : v < BACK ? N * (1 - smooth((v - TAPE) / (BACK - TAPE))) : travel(v) - BACK);
  // The rewind takes only a nudge of page scroll (GAP) to set off, then runs by itself to the other end.
  const toScroll = (v) => (v <= TAPE ? v : v >= BACK ? v - BACK + TAPE + GAP : TAPE + GAP / 2);
  const fromScroll = (s, forward) => (s <= TAPE ? s : s >= TAPE + GAP ? s - TAPE - GAP + BACK : forward ? BACK : N);
  const travel = (v) => { const i = Math.floor(v), f = v - i; return i + lerp(f, smooth(f), .7); }; // every bit of scroll moves it; slower at each place, quicker between them
  const mix = (a, b, t) => { const A = hexRgb(a), B = hexRgb(b); return `rgb(${A.map((x, i) => Math.round(lerp(x, B[i], t))).join(',')})`; };

  function start(d) {
    def = d; cast = d; u = goal = 0;
    const n = esc(state.name);
    $('film').innerHTML = `<div class="w-sky" id="w-sky"></div><div class="w-cam" id="w-cam"><div class="w-track" id="w-track">${PLACES.map((p, i) => `<div class="w-scene ph ${p.cls}" style="left:${i * SW}px;width:${SW}px;height:${SH}px" aria-hidden="true"><div class="in">${p.art(n)}</div></div>`).join('')}${many(N + 1, () => '<div class="wall"></div>')}</div></div>
      <div class="w-rain" id="w-rain">${many(26, (i) => `<i style="left:${wr(i) * 104 - 2}%;animation-delay:${-wr(i + 7) * .7}s"></i>`)}</div><div class="w-confetti" id="w-confetti">${many(44, (i) => `<i style="left:${wr(i) * 100}%;background:${['#ff4d6d', '#ffd36b', '#2fb3a3', '#7a6ff0', '#ff8a3d'][i % 5]};animation-delay:${-wr(i + 3) * 3.4}s;animation-duration:${2.4 + wr(i + 8) * 1.8}s"></i>`)}</div>
      <div class="w-grain"></div><div class="w-flash" id="w-flash"></div>
      <div class="w-tape" id="w-tape" aria-hidden="true"><i></i><i></i><strong id="w-dir"></strong></div>
      <div class="fline" id="w-line"><span class="tag" id="w-tag"></span><h2 id="w-text"></h2></div>
      <span class="w-hint" id="w-hint">Scroll</span>
      <div class="slab fend" id="w-end"><h2>${n}, with AIQR.</h2><div class="row"><button type="button" class="btn" data-world="demo">See the demo</button><button type="button" class="btn ghost" data-world="replay">Replay</button><button type="button" class="btn ghost" data-world="change">Change business</button></div><small>Characters are illustrative.</small></div>`;
    el = Object.fromEntries([...$('film').querySelectorAll('[id^=w-]')].map((e) => [e.id.slice(2), e]));
    el.scenes = [...el.track.querySelectorAll('.w-scene')]; el.walls = [...el.track.querySelectorAll('.wall')];
    const bar = $('bar');
    bar.setAttribute('role', 'slider'); bar.tabIndex = 0; bar.setAttribute('aria-valuemin', 0); bar.setAttribute('aria-valuemax', END);
    place(); wake();
    $('next').focus({ preventScroll: true });
  }
  function stop() {
    cancelAnimationFrame(raf); raf = 0; el = null; $('film').innerHTML = '';
    const bar = $('bar'); bar.setAttribute('role', 'progressbar'); bar.removeAttribute('tabindex'); bar.removeAttribute('aria-valuetext'); bar.setAttribute('aria-valuemin', 1);
    $('prev').textContent = 'Back'; $('prev').disabled = false;
  }
  function place() {
    if (!el) return;
    k = Math.max((H / SH) * (W < 760 ? .84 : .87), W / 1980); // leaves sky above for the words
    step = Math.round(H * 1.8);
    $('story').style.height = H + Math.round(toScroll(END) * step) + 'px';
    scrollOwn(); draw(performance.now());
  }
  function scrollOwn() { own = Math.round(toScroll(u) * step); scrollTo(0, own); }

  function draw(now) {
    if (!el) return;
    const x = pos(u), tape = taping(u), back = u >= BACK - .02, i = Math.round(x), near = tape ? 0 : clamp(1 - Math.abs(x - i) * 2), narrow = W < 760;
    // colour of the air
    const a = Math.floor(x), b = Math.min(a + 1, N + 1), f = x - a, s = +back;
    el.sky.style.background = `linear-gradient(${mix(PLACES[a].sky[s], PLACES[b].sky[s], f)}, ${mix(PLACES[a].sky[s], PLACES[b].sky[s], f)})`;
    // camera: leans into each stop, shakes in the rush, rolls in the storm, and pulls back while the tape runs
    const still = reduced.matches;
    let z = 1 + near * .05, roll = still ? 0 : Math.sin(now / 900) * .25, jx = 0, jy = 0;
    if (tape && !still) { const t = Math.sin(Math.PI * (u - TAPE) / (BACK - TAPE)); z *= 1 - .1 * t; roll = -2.2 * t; jy = Math.sin(now / 37) * 5 * t; }
    else if (!back && !still) { const r = clamp(1 - Math.abs(x - 2) * 1.6), t = clamp(1 - Math.abs(x - 7) * 1.5); jx = Math.sin(now / 46) * 4 * r; jy = Math.cos(now / 39) * 3 * r; roll += Math.sin(now / 520) * 2 * t; }
    if (!still && !tape) { const rush = Math.sin(Math.PI * f); roll += rush * 1.4; z *= 1 + rush * .05; } // lean into the run between places
    const cx = (x + .5) * SW, focusY = 960 - H / 2 / k, reach = W / 2 / k / SW + .06;
    el.cam.style.transform = `translate(${W / 2 + jx}px,${H / 2 + jy}px) rotate(${roll}deg) scale(${k * z}) translate(${-cx}px,${-focusY}px)`;
    el.scenes.forEach((e, n) => {
      const seen = n <= (back ? N + 1 : N) && Math.abs(x - n) < reach + .5;
      e.classList.toggle('here', Math.abs(x - n) < .3);
      e.style.display = seen ? '' : 'none';
      if (!seen) return;
      e.classList.toggle('fixed', back && (!n || u > BACK + n - .3)); // each problem is still there on arrival, then it is put right
      e.querySelector('.plate').style.translate = still ? '' : `${(x - n) * 90}px`; // the place is further away than the people, so it moves less
    });
    // a wall close to the camera sweeps across every join, a little faster than the places behind it
    el.walls.forEach((e, n) => { const d = n + .5 - x; e.style.display = Math.abs(d) < reach + .3 ? '' : 'none'; e.style.transform = `translate3d(${cx + d * SW * 1.22}px,0,0)`; });
    el.flash.style.opacity = still ? 0 : clamp(1 - Math.abs(u - BACK + .05) / .05) * .85; // gone again by the time it stands still at BACK
    $('film').classList.toggle('problems-only', u <= N);
    // the rewind itself: tape noise and one word
    el.tape.hidden = !tape || still;
    if (tape) { el.dir.textContent = goal < u ? 'Forward' : 'Rewind'; el.tape.classList.toggle('fwd', goal < u); }
    el.rain.style.opacity = back ? 0 : clamp(1 - Math.abs(x - 7) * 1.6);
    el.confetti.style.opacity = clamp((u - END + .35) / .25);
    // words: one big line in the middle, its words bouncing in one after another
    const at = Math.round(u), good = at >= BACK, p = good ? at - BACK : at, text = def.lines[words(p)][+good].replaceAll('{n}', state.name);
    if (el.line.dataset.text !== text) {
      el.line.dataset.text = text; el.line.classList.remove('show');
      el.text.innerHTML = text.split(' ').map((x, n) => `<span style="--n:${n}">${esc(x)}</span>`).join(' ');
      void el.line.offsetWidth;
    }
    el.line.classList.toggle('show', !!text && !tape && Math.abs(u - at) < .4 && u < END - .35);
    el.line.classList.toggle('good', good);
    const label = at && !good ? (narrow ? `${at} / 7` : `Problem ${at} of 7`) : good ? def.lines[words(p)][2] || '' : '';
    if (el.tag.textContent !== label) el.tag.textContent = label; el.tag.hidden = !label;
    el.hint.style.opacity = still ? 0 : clamp(1 - u * 6);
    const fin = clamp((u - END + .3) / .25);
    el.end.style.opacity = fin; el.end.style.transform = `translate(-50%, ${(1 - fin) * 36}px)`; el.end.style.visibility = fin > .02 ? '' : 'hidden';
    // controls
    const phase = tape ? 'Rewind' : p === 0 || p > N ? (good ? 'With AIQR' : 'Opening') : good ? `Solved ${p} of 7` : def.names[p];
    if ($('phase').textContent !== phase) $('phase').textContent = phase;
    $('fill').style.transform = `scaleX(${u / END})`;
    $('bar').setAttribute('aria-valuenow', at); $('bar').setAttribute('aria-valuetext', phase);
    $('prev').textContent = 'Back'; $('prev').disabled = u < .2;
    $('next').textContent = u >= END - .01 ? 'Demo' : 'Next';
    if ($('prev').disabled && document.activeElement === $('prev')) $('next').focus({ preventScroll: true });
  }
  function frame(now) {
    raf = 0;
    if (!el) return;
    const dt = clamp((now - last) / 1000, 0, .1); last = now;
    // ease toward where the page is scrolled to, with a top speed so that a hard flick cannot race past a place
    const move = (goal - u) * (reduced.matches ? 1 : 1 - Math.exp(-dt * 6));
    const top = (taping(u) ? .42 : cap) * dt; // the whole rewind takes about two seconds
    u += reduced.matches ? move : clamp(move, -top, top);
    if (Math.abs(goal - u) < .0005) u = goal;
    draw(now);
    raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && el) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function to(v) { cap = .5; goal = clamp(v, 0, END); if (reduced.matches) u = goal; own = Math.round(toScroll(goal) * step); scrollTo(0, own); wake(); if (reduced.matches) draw(0); }
  return {
    get on() { return !!el; }, get u() { return u; }, end: END, tape: [N, BACK], start, stop, place, to,
    jump(v) { u = goal = v; scrollOwn(); wake(); draw(performance.now()); },
    // the page scroll is the only thing that moves the journey
    scrolled() { if (!el || Math.abs(scrollY - own) < 3) return; cap = .9; goal = clamp(fromScroll(scrollY / step, scrollY > own), 0, END); own = scrollY; wake(); },
    back() { to(Math.ceil(goal - .3) - 1); },
    next() { if (u >= END - .01) openDemo($('next')); else to(Math.floor(goal + .3) + 1); },
  };
})();

addEventListener('scroll', () => World.scrolled(), { passive: true });
$('film').addEventListener('click', (e) => {
  const act = e.target.dataset?.world;
  if (act === 'demo') return openDemo(e.target);
  if (act === 'replay') return World.jump(0);
  if (act === 'change') return endStory();
  // tap anyone and they jump
  const who = e.target.closest?.('.tap');
  if (who && !reduced.matches) who.animate([{ transform: 'none' }, { transform: 'translateY(-70px) rotate(-14deg) scale(1.12)' }, { transform: 'translateY(0) rotate(8deg)' }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,1.4,.5,1)' });
});
$('bar').addEventListener('pointerup', () => { if (World.u > World.tape[0] && World.u < World.tape[1]) World.to(World.tape[1]); }); // let go in the middle of the rewind and it finishes
const worldSeek = (e) => { const r = $('bar').getBoundingClientRect(); World.jump(clamp((e.clientX - r.left) / r.width) * World.end); };
$('bar').addEventListener('pointerdown', (e) => { if (World.on) { $('bar').setPointerCapture(e.pointerId); worldSeek(e); } });
$('bar').addEventListener('pointermove', (e) => { if (World.on && $('bar').hasPointerCapture(e.pointerId)) worldSeek(e); });
addEventListener('keydown', (e) => {
  if (!World.on || $('help').open || e.target.matches('input, select, textarea')) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); if (World.u < World.end) World.next(); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); World.back(); }
});
