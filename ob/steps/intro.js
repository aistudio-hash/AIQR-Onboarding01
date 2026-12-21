// Step 1: Introduction. One headline, one button, a photographic scene and a floating glass QR card (illustrative pattern, decorative).
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui;
  A.steps[1] = function (ctx) {
    var img = h('img', { class: 'hero-img', src: A.assets.scene('enter'), alt: '', decoding: 'async', fetchpriority: 'high', width: 1280, height: 720 });
    var card = h('div', { class: 'qrcard gl', 'aria-hidden': 'true' },
      h('div', { class: 'qrcard-in' }, A.qr.svg('amuwa-aiqr', 'qr-hero')),
      h('span', { class: 'qrchip c1' }, U.icon('wa')), h('span', { class: 'qrchip c2' }, U.icon('pin')), h('span', { class: 'qrchip c3' }, U.icon('gift')), h('span', { class: 'qrchip c4' }, U.icon('star')));
    ctx.page.append(
      h('section', { class: 'hero', 'aria-labelledby': 'heroT' }, h('div', { class: 'hero-bg', 'aria-hidden': 'true' }, img),
        h('div', { class: 'hero-copy' }, h('h1', { id: 'heroT' }, t('in.h1')),
          h('button', { class: 'btn pri lg', type: 'button', id: 'start', on: { click: function () { A.go(2); } } }, t('in.cta'), U.icon('fwd'))),
        card));
    return { hideNext: true };
  };
})();
