// The shop, drawn once as SVG (viewBox 400 x 500). Each story shot only toggles CSS on #stage[data-shot].
(function () {
  function person(o) {
    var hair = o.long
      ? '<path d="M-13 -126 Q-14 -140 0 -140 Q14 -140 13 -124 Q13 -112 9 -104 L12 -60 Q8 -56 5 -62 L6 -108 Q2 -132 -10 -122 Z" fill="' + o.hair + '"/>'
      : o.bun
        ? '<path d="M-13 -124 Q-13 -139 0 -139 Q13 -139 13 -122 Q6 -132 -13 -124 Z" fill="' + o.hair + '"/><circle cx="12" cy="-131" r="6" fill="' + o.hair + '"/>'
        : '<path d="M-13 -122 Q-14 -139 0 -139 Q14 -139 13 -122 Q8 -131 -13 -122 Z" fill="' + o.hair + '"/>';
    var lower = o.kurta
      ? '<path d="M-16 -66 L-19 -38 L19 -38 L16 -66 Z" fill="' + o.top + '"/><path d="M-12 -38 L-13 0 L-4 0 L-1 -38 Z M1 -38 L4 0 L13 0 L12 -38 Z" fill="' + o.bottom + '"/>'
      : '<path d="M-19 0 L-15 -68 Q0 -74 15 -68 L19 0 Q0 4 -19 0 Z" fill="' + o.bottom + '"/>';
    var drape = o.drape ? '<path d="M12 -106 Q-4 -86 -16 -44 L-10 -42 Q3 -80 17 -100 Z" fill="' + o.drape + '"/>' : '';
    return '<g class="person ' + o.cls + '"><ellipse cx="0" cy="0" rx="22" ry="4.5" fill="rgba(0,0,0,.28)"/>' +
      '<g class="face">' + lower +
      '<path d="M-16 -66 Q-19 -100 -8 -106 L8 -106 Q19 -100 16 -66 Z" fill="' + o.top + '"/>' + drape +
      '<path class="arm" d="M-10 -100 Q-24 -82 -21 -64" stroke="' + o.top + '" stroke-width="7" stroke-linecap="round" fill="none"/>' +
      '<circle cx="-21" cy="-62" r="3.6" fill="' + o.skin + '"/>' +
      (o.armup ? '<path class="armup" d="M-9 -101 Q-24 -104 -27 -116" stroke="' + o.top + '" stroke-width="7" stroke-linecap="round" fill="none"/>' : '') +
      '<rect class="bag" x="-30" y="-62" width="16" height="18" rx="2" fill="#F4A51C" stroke="#9B2420" stroke-width="1.4"/>' +
      '<rect x="-3" y="-114" width="6" height="9" fill="' + o.skin + '"/>' +
      '<circle cx="0" cy="-125" r="12.5" fill="' + o.skin + '"/>' + hair +
      '<circle cx="-6" cy="-125" r="1.3" fill="#24160f"/><path d="M-9 -118 Q-6 -116 -3 -118" stroke="#6b3420" stroke-width="1.2" fill="none"/>' +
      (o.bindi ? '<circle cx="-7" cy="-131" r="1.2" fill="#C8322B"/>' : '') +
      '</g></g>';
  }
  function ghost() {
    return '<g class="ghost" fill="none" stroke="#FBEFD9" stroke-width="1.6" stroke-dasharray="4 4">' +
      '<path d="M-19 0 L-15 -68 Q0 -74 15 -68 L19 0 Z"/><path d="M-16 -66 Q-19 -100 -8 -106 L8 -106 Q19 -100 16 -66"/><circle cx="0" cy="-125" r="12.5"/></g>';
  }
  function qr(x, y, cell) {
    // fixed decorative pattern with the three finder squares a QR code has
    var rows = ['1110101', '1010010', '1110111', '0001010', '1011101', '0100110', '1101011'], out = '';
    rows.forEach(function (r, j) { for (var i = 0; i < 7; i++) if (r[i] === '1') out += '<rect x="' + (x + i * cell) + '" y="' + (y + j * cell) + '" width="' + cell + '" height="' + cell + '"/>'; });
    return '<g fill="#1b1206">' + out + '</g>';
  }
  function shelfItems(y, seed) {
    var colors = ['#F4A51C', '#E0565B', '#2BA39A', '#FBEFD9', '#7A5CC9', '#F07B3F'], out = '', x = 60;
    for (var i = 0; x < 276; i++) {
      var w = 10 + ((i * 7 + seed) % 4) * 4, h = 14 + ((i * 5 + seed) % 3) * 7;
      out += '<rect x="' + x + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" rx="2" fill="' + colors[(i + seed) % colors.length] + '"/>';
      x += w + 5;
    }
    return out;
  }
  function toran() {
    var out = '<path d="M40 122 Q200 136 360 122" stroke="#5a3a1a" stroke-width="1.5" fill="none"/>';
    for (var i = 0; i <= 26; i++) {
      var x = 40 + i * 12.3, y = 122 + Math.sin(Math.PI * i / 26) * 7;
      out += '<circle cx="' + x + '" cy="' + y + '" r="5" fill="' + (i % 2 ? '#E86A1C' : '#F4A51C') + '"/>';
      if (i % 4 === 2) out += '<path d="M' + x + ' ' + (y + 4) + ' q-5 9 0 16 q5 -7 0 -16z" fill="#2E8B57"/>';
    }
    return out;
  }
  function awning() {
    var out = '';
    for (var i = 0; i < 14; i++) out += '<rect x="' + (30 + i * 24.3) + '" y="96" width="24.3" height="18" fill="' + (i % 2 ? '#FBEFD9' : '#F4A51C') + '"/>';
    for (var k = 0; k < 14; k++) out += '<path d="M' + (30 + k * 24.3) + ' 114 a12.15 7 0 0 0 24.3 0z" fill="' + (k % 2 ? '#FBEFD9' : '#F4A51C') + '"/>';
    return out;
  }

  var SVG =
    '<svg id="world" viewBox="0 0 400 500" preserveAspectRatio="xMidYMin slice" role="img" aria-hidden="true">' +
    '<defs>' +
      '<clipPath id="opening"><rect x="40" y="118" width="320" height="322"/></clipPath>' +
      '<radialGradient id="lamp"><stop offset="0" stop-color="#FFE3A3" stop-opacity=".8"/><stop offset="1" stop-color="#FFE3A3" stop-opacity="0"/></radialGradient>' +
      '<pattern id="slats" width="8" height="9" patternUnits="userSpaceOnUse"><rect width="8" height="9" fill="#8A8F9E"/><rect y="7" width="8" height="2" fill="#5D6272"/></pattern>' +
      '<pattern id="bricks" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="#22305A"/><path d="M0 19.5h40M20 0v10M0 10h40M40 10v10" stroke="#1C2850" stroke-width="1"/></pattern>' +
    '</defs>' +
    '<rect width="400" height="500" fill="url(#bricks)"/>' +
    '<rect x="0" y="440" width="400" height="60" fill="#2A3557"/><rect x="0" y="440" width="400" height="4" fill="#3C4A73"/>' +
    '<g clip-path="url(#opening)">' +
      '<rect x="40" y="118" width="320" height="322" fill="#B8743F"/>' +
      '<circle cx="110" cy="150" r="60" fill="url(#lamp)"/><circle cx="220" cy="150" r="60" fill="url(#lamp)"/>' +
      '<g>' + [170, 222, 274].map(function (y, i) { return shelfItems(y, i * 3) + '<rect x="54" y="' + y + '" width="228" height="6" fill="#5A3420"/>'; }).join('') + '</g>' +
      '<rect x="40" y="400" width="320" height="40" fill="#8C5A3A"/><path d="M40 420h320M100 400v40M180 400v40M260 400v40" stroke="#7a4c30"/>' +
      '<g id="door"><rect x="292" y="140" width="62" height="300" fill="#3A2618"/><rect class="glass" x="298" y="146" width="50" height="294" fill="#cfe7ff" fill-opacity=".16"/><rect x="302" y="270" width="4" height="34" rx="2" fill="#F4A51C"/></g>' +
      '<g id="owner">' +
        '<path d="M95 342 Q96 300 112 292 L138 292 Q154 300 155 342 Z" fill="#F3E3C3"/><path d="M118 292 L125 304 L132 292" stroke="#cdb58a" stroke-width="1.5" fill="none"/>' +
        '<rect x="120" y="278" width="10" height="16" fill="#B97C52"/><circle cx="125" cy="265" r="16" fill="#B97C52"/>' +
        '<path d="M109 262 Q109 245 125 244 Q141 245 141 262 Q137 251 125 252 Q113 252 109 262 Z" fill="#3a3533"/>' +
        '<g fill="none" stroke="#1e1a18" stroke-width="1.4"><circle cx="119" cy="265" r="4.6"/><circle cx="131" cy="265" r="4.6"/><path d="M123.6 265h2.8"/></g>' +
        '<path d="M117 273 Q125 269 133 273 Q125 277 117 273 Z" fill="#2b2624"/><path d="M121 279 Q125 281.5 129 279" stroke="#6b3420" stroke-width="1.3" fill="none"/>' +
      '</g>' +
      '<g id="counter"><rect x="56" y="330" width="196" height="110" fill="#6B3B22"/><rect x="56" y="330" width="196" height="14" fill="#d9eef7" fill-opacity=".55"/><rect x="56" y="352" width="196" height="3" fill="#F4A51C"/>' +
        '<g fill="#F4C45C"><circle cx="80" cy="338" r="2.5"/><circle cx="96" cy="338" r="2.5"/><circle cx="150" cy="338" r="2.5"/><circle cx="168" cy="338" r="2.5"/><circle cx="226" cy="338" r="2.5"/></g>' +
        '<rect x="72" y="370" width="164" height="48" rx="4" fill="#5A3019"/></g>' +
      '<g id="ownerPhone"><rect x="74" y="322" width="30" height="9" rx="2.5" fill="#15161c"/><rect class="lit" x="76" y="323.5" width="26" height="6" rx="1.5" fill="#25D366"/></g>' +
      '<g id="stand"><rect x="186" y="286" width="40" height="44" rx="4" fill="#F4C45C" stroke="#C8901E" stroke-width="1.5"/>' + qr(192, 291, 4) + '<text x="206" y="326" text-anchor="middle" font-size="5.5" font-weight="800" fill="#5a3a0a" font-family="sans-serif">AIQR</text><path d="M190 330h32l4 6h-40z" fill="#C8901E"/></g>' +
      '<line id="beam" x1="238" y1="318" x2="214" y2="304" stroke="#FFE3A3" stroke-width="3" stroke-linecap="round"/>' +
      '<g transform="translate(262 440)"><g class="walk w1">' + person({ cls: 'c1', skin: '#C98B5E', hair: '#1E1410', top: '#1E8C86', bottom: '#1E8C86', drape: '#F4C45C', long: true, bindi: true, armup: true }) + '<rect class="herphone" x="-30" y="-122" width="9" height="15" rx="2" fill="#15161c"/></g></g>' +
      '<g transform="translate(290 440)"><g class="walk w2">' + person({ cls: 'c2', skin: '#A8704A', hair: '#222', top: '#8E2A3B', bottom: '#EDE3CF', kurta: true }) + '</g></g>' +
      '<g transform="translate(318 440)"><g class="walk w3">' + person({ cls: 'c3', skin: '#D29A6E', hair: '#2A1A12', top: '#F2A93B', bottom: '#6A3FA0', bun: true, bindi: true }) + '</g></g>' +
      '<g transform="translate(330 440)"><g class="walk wg">' + ghost() + '</g></g>' +
      '<rect id="shutter" x="40" y="118" width="320" height="322" fill="url(#slats)"/>' +
    '</g>' +
    '<rect x="36" y="114" width="6" height="330" fill="#3C2A1C"/><rect x="358" y="114" width="6" height="330" fill="#3C2A1C"/>' +
    '<g>' + awning() + '</g>' + toran() +
    '<rect x="24" y="14" width="352" height="78" rx="8" fill="#9B2420"/><rect x="31" y="21" width="338" height="64" rx="5" fill="none" stroke="#F4A51C" stroke-width="2.5"/>' +
    '<foreignObject x="36" y="24" width="328" height="58"><div xmlns="http://www.w3.org/1999/xhtml" class="board"><div class="board-name" data-shop></div><div class="board-type" data-type></div></div></foreignObject>' +
    '</svg>';

  function mount(stage) { stage.insertAdjacentHTML('afterbegin', SVG); }
  globalThis.AIQRScenes = { mount: mount };
})();
