// Mobile helpers: low-power mode, virtual-keyboard handling, idle preloading of the next chapter. No storage, no network.
(function () {
  var A = window.AIQR, doc = document.documentElement, q = location.search;
  // ---- low-power devices: fewer, cheaper effects (no drift, blur or confetti volume). ?lite=1 / ?lite=0 force it for testing.
  var c = navigator.connection || {};
  var lite = /[?&]lite=1/.test(q) ? true : /[?&]lite=0/.test(q) ? false :
    (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 3) || c.saveData === true || /(^|-)2g$/.test(c.effectiveType || '');
  A.lite = !!lite; if (lite) doc.classList.add('lite');

  // ---- virtual keyboard: keep the focused field and the Continue bar in view (Android resizes the layout, iOS only the visual viewport)
  var vv = window.visualViewport, base = window.innerHeight;
  function fit() {
    if (!vv) return;
    var kb = base - vv.height > 120;
    doc.classList.toggle('kb', kb);
    doc.classList.toggle('kb-tight', kb && vv.height < 430);
    doc.style.setProperty('--vvh', Math.round(vv.height) + 'px');
    doc.style.setProperty('--vvt', Math.round(vv.offsetTop) + 'px');
  }
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
  window.addEventListener('orientationchange', function () { setTimeout(function () { base = window.innerHeight; fit(); }, 350); });
  window.addEventListener('resize', function () { if (!doc.classList.contains('kb')) { base = window.innerHeight; fit(); } });
  document.addEventListener('focusin', function (e) {
    var el = e.target; if (!el || !/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) || /range|checkbox|radio/.test(el.type || '')) return;
    if (!window.matchMedia('(max-width: 899px)').matches) return;
    if (!el.enterKeyHint) el.enterKeyHint = el.tagName === 'TEXTAREA' ? 'enter' : 'next'; // phone keyboards show Next, not a bare return key
    if (/^(url|tel|number)$/.test(el.type) || /^(ig|fb|maps|siteUrl|ref)$/.test(el.name)) { el.autocapitalize = 'none'; el.setAttribute('autocorrect', 'off'); }
    setTimeout(function () { try { el.scrollIntoView({ block: 'center', behavior: A.reduced && A.reduced() ? 'auto' : 'smooth' }); } catch (x) {} }, 320);
  });

  // ---- idle preload: the chapter after the next one, only on a good connection
  A.idlePreload = function (urls) {
    if (A.lite || c.saveData || !urls || !urls.length) return;
    (window.requestIdleCallback || function (f) { setTimeout(f, 1200); })(function () { A.assets.preload(urls); });
  };
})();
