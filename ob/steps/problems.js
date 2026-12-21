// Step 4: Business-specific problems. The owner photograph for the category sits in the middle with six problem cards around it
// (three left, three right on desktop; image then a two-column grid on phones). A card opens a popup: what it is, a relatable example
// from this industry (i.<category>.pN), and what it costs. Nobody has to open every card.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui;
  // id: i18n key stem 'pr.<id>.*'; p: which industry example line ('i.<category>.p<N>'); icon: U.icon name
  var KINDS = [
    { id: 'lost', p: 2, icon: 'list' }, { id: 'late', p: 3, icon: 'clock' }, { id: 'social', p: 4, icon: 'megaphone' },
    { id: 'find', p: 5, icon: 'search' }, { id: 'return', p: 6, icon: 'heart' }, { id: 'where', p: 7, icon: 'pin' }
  ];
  A.problemKinds = KINDS;
  function body(k, close, go) {
    var v = A.vars();
    return h('div', { class: 'pop' },
      h('span', { class: 'pop-ic', 'aria-hidden': 'true' }, U.icon(k.icon)),
      h('h2', { id: 'popT' }, t('pr.' + k.id + '.t')),
      h('p', { class: 'pop-x' }, t('pr.' + k.id + '.x', v)),
      h('blockquote', { class: 'pop-eg' }, h('b', null, t('pr.eg')), h('span', null, A.ti('p' + k.p))),
      h('p', { class: 'pop-im' }, h('b', null, t('pr.im')), ' ', t('pr.' + k.id + '.i', v)),
      h('div', { class: 'pop-a' }, h('button', { class: 'btn pri', type: 'button', on: { click: function () { close(); A.go(5); } } }, t('pr.fix'), U.icon('fwd')),
        h('button', { class: 'btn ghost', type: 'button', on: { click: go } }, t('pr.nextOne'))));
  }
  A.steps[4] = function (ctx) {
    var cards = {}, cat = A.state.cat || 'other', v = A.vars();
    function open(i) {
      var k = KINDS[i], d;
      var seen = (A.state.pbSeen || []).slice(); if (seen.indexOf(k.id) === -1) { seen.push(k.id); A.set({ pbSeen: seen }, true); cards[k.id].classList.add('seen'); }
      function nextOne() { d.close(); setTimeout(function () { open((i + 1) % KINDS.length); }, 30); }
      d = U.sheet(body(k, function () { d.close(); }, nextOne), { cls: 'prob', labelledby: 'popT', opener: cards[k.id] });
    }
    function card(i) {
      var k = KINDS[i], seen = (A.state.pbSeen || []).indexOf(k.id) !== -1;
      var b = h('button', { class: 'pcard gl' + (seen ? ' seen' : ''), type: 'button', 'aria-haspopup': 'dialog', on: { click: function () { open(i); } } },
        h('span', { class: 'pc-ic', 'aria-hidden': 'true' }, U.icon(k.icon)), h('span', { class: 'pc-t' }, t('pr.' + k.id + '.t')), h('span', { class: 'pc-cue', 'aria-hidden': 'true' }, U.icon('fwd')), h('span', { class: 'sr' }, t('pr.cue')));
      cards[k.id] = b; return b;
    }
    var photo = h('figure', { class: 'owner-fig' }, h('img', { class: 'owner-img', src: A.assets.owner(cat), alt: t('pr.photoAlt', v), decoding: 'async', width: 1672, height: 941 }));
    ctx.page.append(h('div', { class: 'wrap' },
      h('header', { class: 'sh center' }, h('p', { class: 'kick' }, t('st.4')), h('h1', null, t('pr.h1')), h('p', { class: 'lede' }, t('pr.lede', v))),
      h('div', { class: 'prob-stage' },
        h('div', { class: 'pcol l' }, [0, 1, 2].map(card)), photo, h('div', { class: 'pcol r' }, [3, 4, 5].map(card)))));
    return { cta: 'pr.cta' };
  };
})();
