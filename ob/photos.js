// Photo registry. Components ask for the photos of a business category and never hard-code a path.
// Each set has a hero (landscape) and six items; items 0-2 line up with the category's three services (i.<id>.svc1..3).
// Categories without supplied photography fall back to their own storefront art, flagged `placeholder: true`:
// drop photos into img/photo/ and list them here to replace a fallback.
(function () {
  var A = window.AIQR, B = 'img/photo/';
  function P(f, pos, zoom) { return { src: B + f + '.webp', pos: pos || '50% 50%', zoom: zoom || 1 }; }
  // salon: three supplied service photos (haircut, hair spa, bridal makeup) + re-crops of them and of the salon interior
  var SET = {
    salon: { hero: P('salon-missed-call', '78% 40%'), items: [P('salon-haircut'), P('salon-hairspa'), P('salon-bridal'), P('salon-haircut', '30% 22%', 1.7), P('salon-bridal', '72% 62%', 1.8), P('salon-missed-call', '70% 30%', 1.3)] },
    jewellery: { hero: P('jewel-hero'), items: [P('jewel-j1'), P('jewel-j3'), P('jewel-j2'), P('jewel-j6'), P('jewel-j5'), P('jewel-j4')] },
    cafe: { hero: P('resto-hero'), items: [P('resto-2'), P('resto-4'), P('resto-5'), P('resto-2', '70% 70%', 1.5), P('resto-hero', '30% 60%', 1.4), P('resto-5', '80% 40%', 1.5)] },
    restaurant: { hero: P('resto-hero'), items: [P('resto-4'), P('resto-1'), P('resto-3'), P('resto-5'), P('resto-2'), P('resto-hero', '60% 40%', 1.4)] },
    bakery: { hero: P('resto-2'), items: [P('resto-5'), P('resto-2', '85% 50%', 1.6), P('resto-5', '85% 45%', 1.7), P('resto-2'), P('resto-5', '20% 60%', 1.5), P('resto-2', '30% 60%', 1.4)] },
    clothing: { hero: P('fashion-hero'), items: [P('fashion-1'), P('fashion-2'), P('fashion-3'), P('fashion-4'), P('fashion-5'), P('fashion-hero', '30% 40%', 1.5)] },
    realestate: { hero: P('int-hero-living'), items: [P('int-hero-living'), P('int-entrance'), P('int-kitchen'), P('int-bedroom'), P('int-dining'), P('fur-sofa')] },
    automobile: { hero: P('auto-hero'), items: [P('auto-hero'), P('auto-1'), P('auto-4'), P('auto-3'), P('auto-2'), P('auto-5')] },
    education: { hero: P('edu-hero'), items: [P('edu-1'), P('edu-2'), P('edu-4'), P('edu-3'), P('edu-5'), P('edu-hero')] }
  };
  var API = {
    // { hero, items[6], placeholder }. `placeholder` is true when the category has no supplied photography yet.
    set: function (cat) {
      var ind = A.industries && A.industries.byId(cat || 'other'), id = ind ? ind.id : 'other';
      if (SET[id]) return { hero: SET[id].hero, items: SET[id].items, placeholder: false, cat: id };
      var u = A.assets.storefront(id).url, art = { src: u, pos: '50% 62%', zoom: 1.35 };
      return { hero: art, items: [art, { src: u, pos: '30% 70%', zoom: 1.9 }, { src: u, pos: '72% 66%', zoom: 1.9 }, { src: u, pos: '50% 40%', zoom: 1.6 }, { src: u, pos: '20% 55%', zoom: 1.7 }, { src: u, pos: '80% 55%', zoom: 1.7 }], placeholder: true, cat: id };
    },
    // an <img> filling its parent (object-fit: cover) positioned per the registry entry
    img: function (e, alt) {
      var i = document.createElement('img'); i.src = e.src; i.alt = alt || ''; i.decoding = 'async'; i.loading = 'lazy'; i.draggable = false;
      i.style.cssText = 'width:100%;height:100%;object-fit:cover;object-position:' + e.pos + ';display:block' + (e.zoom > 1 ? ';transform:scale(' + e.zoom + ');transform-origin:' + e.pos : '');
      return i;
    },
    // the same as a CSS background (value for `background:`), for cases where an <img> does not fit
    bg: function (e) { return 'url(' + e.src + ') ' + e.pos + ' / ' + (e.zoom > 1 ? Math.round(e.zoom * 100) + '%' : 'cover') + ' no-repeat'; }
  };
  A.photos = API;

  // ---- WebTara mascot: the original approved sprite sheets from the WebTara project (img/tara/*.webp), used unchanged. ----
  // Poses are horizontal strips of square frames (3 or 4); `A.tara.el(pose, px)` loops them the way the WebTara site does.
  var FR = { idle: 3, talk: 3, phone: 3, tablet: 3, present: 3, think: 3, thumbs: 3, point_up: 3, shrug: 3, sorry: 3, surprised: 3, sleep: 3, wave: 4, cheer: 4, yawn: 4 };
  A.tara = {
    poses: Object.keys(FR),
    face: 'img/tara/face.webp',
    // animated sprite element (a plain div: decorative, hidden from assistive tech; pair it with real text)
    el: function (pose, px, opts) {
      opts = opts || {}; pose = FR[pose] ? pose : 'idle'; var n = FR[pose], d = document.createElement('div');
      d.className = 'tara-sp' + (opts.still || A.reduced() ? ' still' : ''); d.setAttribute('aria-hidden', 'true');
      d.style.cssText = 'width:' + px + 'px;height:' + px + 'px;background-image:url(img/tara/' + pose + '.webp);background-size:' + n * 100 + '% 100%;--n:' + n + ';animation-duration:' + (opts.dur || 1.3) + 's;animation-timing-function:steps(' + n + ',jump-none)';
      if (opts.still || A.reduced()) d.style.backgroundPosition = '50% 0';
      return d;
    }
  };
})();
