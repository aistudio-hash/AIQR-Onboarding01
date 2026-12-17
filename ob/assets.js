// Central asset registry. Components ask for art by key; nothing else hard-codes a path.
// Art, text and interaction stay separate: every sign, label and screen is live HTML/SVG on top of the art.
(function () {
  var A = window.AIQR, BASE = 'img/';

  var SCENE_KEYS = ['cafe-billing', 'qr-scan', 'customer-leaves', 'navigation', 'social-scroll', 'closed-shop', 'late-night-enquiry', 'online-discovery', 'missed-call', 'end-of-day'];
  // Where the subject sits in the 16:9 scene (focal x/y in %) and how far to nudge it right on wide screens so the text side stays clear.
  var SCENE = {
    'cafe-billing': { fx: 70, fy: 55 }, 'qr-scan': { fx: 70, fy: 55 }, 'customer-leaves': { fx: 70, fy: 55 },
    'navigation': { fx: 72, fy: 52 }, 'social-scroll': { fx: 52, fy: 55, shift: 14 }, 'closed-shop': { fx: 66, fy: 55 },
    'late-night-enquiry': { fx: 52, fy: 55, shift: 14 }, 'online-discovery': { fx: 56, fy: 55, shift: 12 }, 'missed-call': { fx: 70, fy: 55 }, 'end-of-day': { fx: 70, fy: 52 }
  };
  // Blank signboards that exist inside a scene (1600x900 space). Business names are overlaid as live text.
  var SCENE_SIGN = { 'closed-shop': { x: 845, y: 230, w: 570, h: 80 } };

  // Storefront art. `sf` on each industry (ob/industries.js) names the file. The pack has one shop-front architecture
  // with industry-specific window props; that is documented, not hidden. Fitness has no art of its own and uses 'other'.
  var SF_SVG = { x: 181, y: 284, w: 838, h: 98, vw: 1200, vh: 1200 }; // only used if an industry has no entry in A.sfSigns
  var SF_PHOTO = { x: 236, y: 130, w: 428, h: 144, vw: 900, vh: 860 }; // wooden board in the approved jewellery shopfront photo

  function theme() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }

  A.theme = theme;
  A.assets = {
    logo: BASE + 'brand/amuwa-logo.png',
    mark: BASE + 'brand/amuwa-mark.png',
    sceneKeys: SCENE_KEYS,
    scene: function (key) {
      var m = SCENE[key] || { fx: 60, fy: 55 };
      return { key: key, url: BASE + 'art/scenes/' + key + '-' + theme() + '.svg', fx: m.fx, fy: m.fy, shift: m.shift || 0, sign: SCENE_SIGN[key] || null, w: 1600, h: 900 };
    },
    // storefront for an industry id. Jewellery uses the approved project photograph; every other industry has its own illustrated
    // shopfront (img/art/storefronts/<key>-<theme>.svg) with the blank signboard rectangle and text colour listed in ob/sfmap.js.
    storefront: function (cat) {
      var ind = (A.industries && A.industries.byId(cat || 'other')) || { sf: 'other' }, th = theme();
      // the approved photograph is an evening scene, so it is only used in the dark theme; light uses the daylight illustration
      if (ind.sf === 'jewellery' && A.config.approvedJewellery && th === 'dark') return { kind: 'photo', url: BASE + 'art/ref/jewellery-shopfront.jpg', sign: SF_PHOTO, key: 'jewellery', fallback: false };
      var m = (A.sfSigns || {})[ind.sf], sg = m && m[th];
      return { kind: 'svg', url: BASE + 'art/storefronts/' + ind.sf + '-' + th + '.svg', sign: sg ? Object.assign({ vw: 1200, vh: 1200 }, sg) : SF_SVG, key: ind.sf, fallback: !sg };
    },
    // approved photographs (text-free): used as backdrops for the matching industry
    photo: function (cat) {
      if (cat === 'jewellery') return { url: BASE + 'jewellery-1080.jpg', alt: '' };
      return null;
    },
    counter: function (cat) { return cat === 'jewellery' ? BASE + 'art/ref/jewellery-counter.jpg' : null; },
    preload: function (urls) { (urls || []).forEach(function (u) { var i = new Image(); i.decoding = 'async'; i.src = u; }); },
    // what is still fallback art, for the hand-over report
    report: function () {
      return {
        fallbackSvgs: 'All storefronts and scenes are flat vector fallbacks (not photoreal or 3D). One shop-front architecture is shared; window props differ.',
        approvedPhotoUsed: ['jewellery shopfront (sign replaced by live text)', 'jewellery counter crop', 'jewellery showroom photo'],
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
