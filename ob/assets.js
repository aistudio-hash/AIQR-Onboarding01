// Central asset registry. Components ask for art by key; nothing else hard-codes a path.
// Art, text and interaction stay separate: every sign, label and screen is live HTML/SVG on top of the art.
(function () {
  var A = window.AIQR, BASE = 'img/';

  // Story scenes are photographs (no illustrated people). A photo scene is an existing still; 'shopfront' is the owner's own
  // storefront at night, drawn live. Focal x/y in % say where the subject sits;
  var SCENE_KEYS = ['social-scroll', 'closed-shop', 'late-night-enquiry', 'online-discovery', 'missed-call', 'navigation', 'end-of-day'];
  var SCENE = {
    // phone scenes: the supplied light/dark photograph pair; a live HTML screen is laid over the phone's display (see PHONE)
    'social-scroll': { kind: 'phone', phone: 'social' },
    'online-discovery': { kind: 'phone', phone: 'search' },
    'late-night-enquiry': { kind: 'phone', phone: 'social' },
    'missed-call': { url: 'v3/appointment/neutral-business.webp', fx: 72, fy: 52, appt: true }, // photo chosen per category in scene()
    'closed-shop': { kind: 'shopfront', fx: 66, fy: 55 },
    'navigation': { kind: 'shopfront', fx: 66, fy: 55, open: true },
    'end-of-day': { url: 'film/06-customer-returns.webp', fx: 70, fy: 52 }
  };

  // Phone photographs (1672x941). scr = the display rectangle in % of the image [x, y, w, h]; rad = corner radius in % of the display width;
  // rot = tilt in degrees. ix/iy = the image point that is pinned to cx/cy % of the stage, zoom enlarges the 16:9 cover box (>= 1).
  var PHONE = {
    search: {
      light: { url: 'v3/phones/search-phone-light.webp', scr: [54.5, 3.0, 26.1, 92.3], rad: 12, rot: 0, ix: 67.5, iy: 50, cx: 67, cy: 50, zoom: 1 },
      dark: { url: 'v3/phones/search-phone-dark.webp', scr: [55.9, 2.3, 24.8, 92.8], rad: 9, rot: 0, ix: 68, iy: 50, cx: 67, cy: 50, zoom: 1 }
    },
    social: {
      light: { url: 'v3/phones/social-phone-light.webp', scr: [50.96, 21.3, 12.9, 52.1], rad: 8, rot: 0, ix: 57.5, iy: 47, cx: 62, cy: 46, zoom: 1.12 },
      dark: { url: 'v3/phones/social-phone-dark.webp', scr: [42.3, 20.2, 14.1, 54.7], rad: 8, rot: 0, ix: 49, iy: 47, cx: 62, cy: 46, zoom: 1.12 }
    }
  };

  // Storefront art. `sf` on each industry (ob/industries.js) names the file. The pack has one shop-front architecture
  // with industry-specific window props; that is documented, not hidden. Fitness has no art of its own and uses 'other'.
  var SF_SVG = { x: 181, y: 284, w: 838, h: 98, vw: 1200, vh: 1200 }; // only used if an industry has no entry in A.sfSigns
  var SF_JEWEL = { x: 200, y: 186, w: 854, h: 124, vw: 1254, vh: 1254, color: '#F3D9A0', weight: 700 }; // blank signboard plate of img/photo/jewellery-storefront.webp (68% of the width, centred)

  function theme() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }

  A.theme = theme;
  A.assets = {
    logo: BASE + 'brand/amuwa-logo.png',
    mark: BASE + 'brand/amuwa-mark.png',
    sceneKeys: SCENE_KEYS,
    scene: function (key) {
      var m = SCENE[key] || { fx: 60, fy: 55 };
      if (m.appt) m = Object.assign({}, m, { url: 'v3/appointment/' + A.industries.apptKey(A.state.cat) + '.webp' }); // daylight photograph for the owner's category; neutral when none fits, never salon
      if (m.kind === 'phone') {
        var th = theme(), pp = PHONE[m.phone][th];
        return { key: key, kind: 'phone', phone: m.phone, ph: pp, url: BASE + pp.url, urls: ['light', 'dark'].map(function (k) { return BASE + PHONE[m.phone][k].url; }), night: false, open: false, fx: pp.cx, fy: pp.cy, w: 1672, h: 941 };
      }
      return { key: key, url: m.url ? BASE + m.url : 'shopfront:' + key + ':' + theme(), kind: m.kind || 'photo', night: !!m.night, appt: !!m.appt, open: !!m.open, fx: m.fx, fy: m.fy, w: 1600, h: 900 };
    },
    // storefront for an industry id. Jewellery uses the supplied standard storefront cut-out; every other industry has its own illustrated
    // shopfront (img/art/storefronts/<key>-<theme>.svg) with the blank signboard rectangle and text colour listed in ob/sfmap.js.
    storefront: function (cat) {
      var ind = (A.industries && A.industries.byId(cat || 'other')) || { sf: 'other' }, th = theme();
      // jewellery: the supplied standard storefront (transparent cut-out, blank signboard). Same box in every chapter and both themes.
      if (ind.sf === 'jewellery') return { kind: 'raster', url: BASE + 'photo/jewellery-storefront.webp', sign: SF_JEWEL, key: 'jewellery', fallback: false };
      // every shop is shown in its warm evening-lit version in both themes, so all categories share the same champagne and coffee-brown light as the jewellery storefront
      var m = (A.sfSigns || {})[ind.sf], sg = m && m.dark;
      return { kind: 'svg', url: BASE + 'art/storefronts/' + ind.sf + '-dark.svg', sign: sg ? Object.assign({ vw: 1200, vh: 1200 }, sg) : SF_SVG, key: ind.sf, fallback: !sg };
    },
    preload: function (urls) { (urls || []).forEach(function (u) { var i = new Image(); i.decoding = 'async'; i.src = u; }); },
    // what is still fallback art, for the hand-over report
    report: function () {
      return {
        fallbackSvgs: 'All storefronts and scenes are flat vector fallbacks (not photoreal or 3D). One shop-front architecture is shared; window props differ.',
        approvedPhotoUsed: ['jewellery standard storefront (blank sign, live text)', 'salon service photos', 'hero stills'],
        mapped: { fitness: 'other (no fitness art in the pack)' }
      };
    }
  };

  // Fit a business name inside a signboard: one line while it stays legible, otherwise two lines, then smaller.
  // `box` is the overlay element (its size comes from the art's coordinate system); font sizes are container-query units.
  A.fitSign = function (box, textEl) {
    function run() {
      if (!box.isConnected || !box.clientWidth) return;
      textEl.style.whiteSpace = 'nowrap'; textEl.style.lineHeight = '1.1';
      var size = 100, W = box.clientWidth, H = box.clientHeight, ratio = parseFloat(getComputedStyle(box).getPropertyValue('--maxfs')) || 1;
      var max = H * 0.62 * ratio;            // px
      textEl.style.fontSize = max + 'px';
      var w = textEl.scrollWidth;
      if (w <= W * 0.94) return;
      var one = max * (W * 0.94) / w;
      if (one >= H * 0.34) { textEl.style.fontSize = one + 'px'; return; }
      // two lines
      textEl.style.whiteSpace = 'normal'; textEl.style.lineHeight = '1.04';
      var s = Math.min(max, H * 0.42);
      textEl.style.fontSize = s + 'px';
      for (var i = 0; i < 14 && (textEl.scrollHeight > H * 0.96 || textEl.scrollWidth > W * 0.96); i++) { s *= 0.92; textEl.style.fontSize = s + 'px'; }
    }
    run();
    if (window.ResizeObserver) { var ro = new ResizeObserver(function () { run(); }); ro.observe(box); box._ro = ro; }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
    return run;
  };
})();
