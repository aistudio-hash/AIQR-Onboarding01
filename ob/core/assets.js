// Central asset registry. Components ask for art by key; nothing else hard-codes a path.
// Storefronts, owner scenes and cinematic stills are WebP in two sizes ('-s' small for grids and phones).
(function () {
  var A = window.AIQR, BASE = 'img/';
  function theme() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function small() { return !!(window.matchMedia && matchMedia('(max-width: 699px)').matches); }
  A.theme = theme;
  A.assets = {
    logo: BASE + 'brand/amuwa-logo.png', mark: BASE + 'brand/amuwa-mark.png',
    // storefront for a category in the current theme. size: 't' (320px, grid thumbnails), 's' (560px) or 'l' (1024px). The business name is never painted on the
    // image: signs are part of the art, so the name is shown on a live glass nameplate next to it.
    storefront: function (cat, size, th) {
      var key = A.industries.storefrontKey(cat || 'other');
      return BASE + 'storefronts/' + key + '-' + (th || theme()) + (size === 't' ? '-t' : size === 's' ? '-s' : '') + '.webp';
    },
    // owner photograph for the category (neutral business scene when the category has none of its own)
    owner: function (cat) { return BASE + 'owners/' + A.industries.ownerKey(cat || 'other') + (small() ? '-m' : '') + '.webp'; },
    // cinematic stills (intro and the comparison step). Names: enter, pays, scan, offer, returns.
    scene: function (name) { return BASE + 'scenes/' + name + (small() ? '-s' : '') + '.webp'; },
    preload: function (urls) { (urls || []).forEach(function (u) { var i = new Image(); i.decoding = 'async'; i.src = u; }); }
  };
})();
