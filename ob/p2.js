// Page 2: "Business owners deserve sleep too." The owner photograph for the selected category (img/owners, chosen in ob/assets.js through
// industries.ownerKey) and seven large problem bubbles placed around the owner, clear of the face. Every bubble is a real button with live
// text; it opens a readable popup (a centred modal on desktop, a bottom sheet on phones) with this industry's example. No solution pitch
// here, and Continue never waits for all seven. What the owner has opened is remembered (state.pbSeen) as a quiet dot.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui;
  var ICON = ['user', 'search', 'phone', 'heart', 'globe', 'gift', 'pin'];

  function ownerAct(ctx, tl) {
    var seen = (A.state.pbSeen || []).slice(), els = [];
    function mark(i) {
      if (seen.indexOf(i) === -1) { seen.push(i); A.set({ pbSeen: seen.slice() }, true); }
      els[i - 1].classList.add('seen');
    }
    // the popup: problem, the owner's voice, this industry's example and what it costs. Next / previous move through the seven.
    function content(i) {
      var nav = h('div', { class: 'pbm-nav' },
        h('button', { class: 'btn ghost', type: 'button', on: { click: function () { go(i === 1 ? 7 : i - 1); } } }, U.icon('back'), h('span', null, t('pb.prev'))),
        h('span', { class: 'pbm-n', 'aria-hidden': 'true' }, i + ' / 7'),
        h('button', { class: 'btn ghost', type: 'button', on: { click: function () { go(i === 7 ? 1 : i + 1); } } }, h('span', null, t('pb.next')), U.icon('fwd')));
      return h('article', { class: 'pbm' },
        h('span', { class: 'pbm-i', 'aria-hidden': 'true' }, U.icon(ICON[i - 1])),
        h('h2', { id: 'pbmT' }, t('v5.own.l' + i)),
        h('p', { class: 'pbm-q' }, t('v5.own.s' + i)),
        h('p', { class: 'pbm-eg' }, t('pb.inYour', { industry: A.vars().industry })),
        h('p', { class: 'pbm-x' }, A.ti('p' + i)),
        h('p', { class: 'pbm-c' }, t('pb.c' + i)),
        nav);
    }
    var dlg = null;
    function go(i) { mark(i); if (dlg && dlg.open) dlg.replace(content(i)); }
    function open(i) {
      mark(i);
      dlg = U.sheet(content(i), { cls: 'pb-sheet', labelledby: 'pbmT', opener: els[i - 1].querySelector('.pb-b'), onClose: function () { dlg = null; } });
    }
    ctx.onDestroy(function () { if (dlg && dlg.open) dlg.close(); });

    var head = h('h2', { class: 'own-h' }, h('span', { class: 'own-h1' }, t('v5.own.h1')), ' ', h('em', { class: 'own-h2' }, t('v5.own.h2')));
    var hint = h('p', { class: 'own-hint' }, t('v5.own.hint'));
    var stage = h('div', { class: 'own-stage', role: 'group', 'aria-label': t('v5.own.group') });
    for (var i = 1; i <= 7; i++) (function (i) {
      var b = h('button', { type: 'button', class: 'pb-b', 'aria-haspopup': 'dialog', on: { click: function () { open(i); } } },
        h('span', { class: 'pb-i' }, U.icon(ICON[i - 1])), h('span', { class: 'pb-t' }, t('v5.own.l' + i)),
        h('span', { class: 'pb-dot', 'aria-hidden': 'true' }), h('span', { class: 'sr pb-sr' }, ' · ' + t('v5.own.seen')), h('span', { class: 'pb-c', 'aria-hidden': 'true' }, U.icon('fwd')));
      var el = h('div', { class: 'pb pb' + i + (seen.indexOf(i) !== -1 ? ' seen' : ''), style: { '--i': i - 1 } }, b);
      els.push(el); stage.appendChild(el);
    })(i);

    tl.scene('owner', { ms: 600 }).run(function () {
      ctx.copy.appendChild(head); ctx.copy.appendChild(hint); ctx.reveal(head); ctx.reveal(hint);
      ctx.live.appendChild(stage); if (tl.isInstant()) stage.classList.add('instant'); void stage.offsetWidth; stage.classList.add('in');
    }, 900);
    return { cta: 'cta.owner', fields: [] };
  }
  A.chapters[2] = function () { return { layout: 'owner', acts: [ownerAct] }; };
})();
