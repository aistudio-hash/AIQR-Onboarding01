// Step 6: Traditional vs Smart AIQR, then a "Scan QR" demo that opens the personalised business profile.
// The QR drawn here is an illustrative pattern (ob/demos/qr.js): it encodes nothing and is not scannable. The button opens the in-page demo.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui;
  function list(prefix, n, icon, cls) {
    return h('ul', { class: 'cmp-list ' + cls }, Array.apply(null, Array(n)).map(function (_, i) { return h('li', null, h('span', { class: 'ci', 'aria-hidden': 'true' }, U.icon(icon)), h('span', null, t(prefix + (i + 1)))); }));
  }
  A.steps[6] = function (ctx) {
    var st = h('p', { class: 'scan-st', role: 'status', 'aria-live': 'polite' }), busy = false, timer = 0;
    var line = h('i', { class: 'scan-line' }), frame = h('div', { class: 'scan-frame' }, A.qr.svg(A.state.name || 'amuwa-aiqr', 'qr-scan'), line, h('b', { class: 'br tl' }), h('b', { class: 'br tr' }), h('b', { class: 'br bl' }), h('b', { class: 'br bb' }));
    var btn = h('button', { class: 'btn pri lg', type: 'button', id: 'scanBtn', on: { click: scan } }, U.icon('qr'), t('scan.btn'));
    function scan() {
      if (busy) return; busy = true; btn.disabled = true; frame.classList.add('go'); st.textContent = t('scan.busy');
      timer = setTimeout(function () {
        frame.classList.remove('go'); frame.classList.add('ok'); st.textContent = t('scan.ok');
        var big = A.phone.create({ cls: 'big', expanded: true });
        U.sheet(h('div', { class: 'phone-wrap' }, h('p', { class: 'hint center' }, t('scan.open', { shop: A.state.name || t('demo.yourShop') })), big.el), { cls: 'phone-sheet', label: t('scan.open', { shop: A.state.name || t('demo.yourShop') }), onClose: function () { big.destroy(); busy = false; btn.disabled = false; frame.classList.remove('ok'); st.textContent = ''; btn.focus({ preventScroll: true }); } });
      }, A.reduced() ? 80 : 1500);
    }
    ctx.onDestroy(function () { clearTimeout(timer); });
    var wrap = h('div', { class: 'scanband' },
      h('figure', { class: 'scan-photo' }, h('img', { src: A.assets.scene('scan'), alt: t('scan.photoAlt'), loading: 'lazy', decoding: 'async', width: 1280, height: 720 })),
      h('div', { class: 'scan-card gl' }, h('h2', null, t('scan.h')), h('p', null, t('scan.d')), frame, btn, st, h('p', { class: 'hint' }, t('scan.note'))));
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { wrap.classList.toggle('off', !es[0].isIntersecting); }); io.observe(wrap); ctx.onDestroy(function () { io.disconnect(); }); }
    ctx.page.append(h('div', { class: 'wrap' },
      h('header', { class: 'sh center' }, h('p', { class: 'kick' }, t('st.6')), h('h1', null, t('cmp6.h1')), h('p', { class: 'lede' }, t('cmp6.lede'))),
      h('div', { class: 'cmp-cols' },
        h('section', { class: 'cmp-col old gl', 'aria-labelledby': 'cOld' }, h('h2', { id: 'cOld' }, t('cmp6.old')), list('cmp6.o', 5, 'x', 'bad')),
        h('section', { class: 'cmp-col new gl', 'aria-labelledby': 'cNew' }, h('h2', { id: 'cNew' }, t('cmp6.new')), list('cmp6.n', 6, 'check', 'good'))),
      wrap));
    return { cta: 'cmp6.cta' };
  };
})();
