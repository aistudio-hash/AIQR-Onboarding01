// A QR-style pattern for illustration only. It has proper finder patterns, timing lines, an alignment square and a quiet zone so it
// reads as a QR code, but it encodes nothing and is NOT scannable. Every place that shows it says so (see the compare step).
(function () {
  var A = window.AIQR, N = 29;
  function rng(seed) { var x = 2166136261; String(seed || 'aiqr').split('').forEach(function (c) { x = Math.imul(x ^ c.charCodeAt(0), 16777619); }); return function () { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; }; }
  function modules(seed) {
    var r = rng(seed), m = [];
    for (var y = 0; y < N; y++) { m[y] = []; for (var x = 0; x < N; x++) {
      var f = (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8), v;
      if (f) { var lx = x < 8 ? x : x - (N - 8), ly = y < 8 ? y : y - (N - 8); v = lx === 7 || ly === 7 ? 0 : (lx === 0 || ly === 0 || lx === 6 || ly === 6) ? 1 : (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4) ? 1 : 0; }
      else if (y === 6) v = x % 2 === 0 ? 1 : 0; else if (x === 6) v = y % 2 === 0 ? 1 : 0;
      else if (x >= 20 && x <= 24 && y >= 20 && y <= 24) { var ax = x - 22, ay = y - 22; v = Math.max(Math.abs(ax), Math.abs(ay)) === 1 ? 0 : 1; }
      else v = r() < .5 ? 1 : 0;
      m[y][x] = v;
    } }
    return m;
  }
  // returns an <svg> (viewBox includes a 2-module quiet zone, white background)
  A.qr = { N: N, svg: function (seed, cls) {
    var m = modules(seed), q = 2, d = '';
    for (var y = 0; y < N; y++) { var x = 0; while (x < N) { if (m[y][x]) { var s = x; while (x < N && m[y][x]) x++; d += 'M' + (s + q) + ' ' + (y + q) + 'h' + (x - s) + 'v1h-' + (x - s) + 'z'; } else x++; } }
    var W = N + q * 2;
    return A.h('svg', { viewBox: '0 0 ' + W + ' ' + W, class: 'qr' + (cls ? ' ' + cls : ''), role: 'img', 'aria-label': A.t('qr.alt'), 'shape-rendering': 'crispEdges', ns: 1 },
      A.h('rect', { width: W, height: W, fill: '#fff', ns: 1 }), A.h('path', { d: d, fill: '#1C1D20', ns: 1 }));
  } };
})();
