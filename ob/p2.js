// Page 2: "Business is going great... said no stressed business owner ever." The owner photograph for the selected category (img/owners, chosen in ob/assets.js
// through industries.ownerKey) fills the stage and seven problem bubbles float around it. Every bubble is a real button; the text is
// live HTML, never part of the picture. Desktop: bubbles beside the owner + one detail card. Mobile: a picture, then touch cards that
// expand in place. What the owner has opened is remembered (state.pbSeen) as a quiet dot, never a tick.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui;
  var ICON = ['user', 'search', 'phone', 'heart', 'globe', 'gift', 'pin'], WIDE = '(min-width: 900px)';

  function ownerAct(ctx, tl) {
    var root = ctx.root, seen = (A.state.pbSeen || []).slice(), open = 0, els = [], detail, mq = window.matchMedia(WIDE);

    function body(i) { // what an opened problem shows: the line, then a realistic example for this industry (no pitch yet)
      return [h('h3', { class: 'pb-q' }, t('v5.own.s' + i)), h('p', { class: 'pb-eg' }, t('v5.own.eg')), h('p', { class: 'pb-x' }, A.ti('p' + i))];
    }
    function mark(i) {
      if (seen.indexOf(i) === -1) { seen.push(i); A.set({ pbSeen: seen.slice() }, true); }
      els[i - 1].classList.add('seen');
    }
    function close() {
      if (!open) return;
      var i = open; open = 0; els[i - 1].classList.remove('open'); els[i - 1].querySelector('.pb-b').setAttribute('aria-expanded', 'false');
      detail.hidden = true; detail.classList.remove('in');
    }
    function show(i) {
      if (open === i) { close(); return; }
      close(); open = i; mark(i);
      var el = els[i - 1], b = el.querySelector('.pb-b'), d = el.querySelector('.pb-d > div');
      el.classList.add('open'); b.setAttribute('aria-expanded', 'true');
      if (mq.matches) { detail.replaceChildren.apply(detail, [h('button', { class: 'pb-x-close', type: 'button', 'aria-label': t('v5.own.close'), on: { click: function () { var o = els[open - 1]; close(); if (o) o.querySelector('.pb-b').focus(); } } }, U.icon('close'))].concat(body(i))); detail.hidden = false; void detail.offsetWidth; detail.classList.add('in'); }
      else {
        if (!d.firstChild) d.replaceChildren.apply(d, body(i));
        if (!A.reduced()) setTimeout(function () { if (open === i && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 260);
      }
    }

    var head = h('h2', { class: 'own-h' }, h('span', { class: 'own-h1' }, t('v5.own.h1')), ' ', h('em', { class: 'own-h2' }, t('v5.own.h2')));
    var hint = h('p', { class: 'own-hint' }, t('v5.own.hint'));
    detail = h('div', { class: 'own-detail', role: 'region', 'aria-live': 'polite', hidden: true });
    var stage = h('div', { class: 'own-stage', role: 'group', 'aria-label': t('v5.own.group') });
    for (var i = 1; i <= 7; i++) (function (i) {
      var b = h('button', { type: 'button', class: 'pb-b', 'aria-expanded': 'false', on: { click: function () { show(i); } } },
        h('span', { class: 'pb-i' }, U.icon(ICON[i - 1])), h('span', { class: 'pb-t' }, t('v5.own.l' + i)),
        h('span', { class: 'pb-dot', 'aria-hidden': 'true' }), h('span', { class: 'sr pb-sr' }, ' · ' + t('v5.own.seen')), h('span', { class: 'pb-c', 'aria-hidden': 'true' }, U.icon('fwd')));
      var el = h('div', { class: 'pb pb' + i + (seen.indexOf(i) !== -1 ? ' seen' : ''), style: { '--i': i - 1 } }, b, h('div', { class: 'pb-d' }, h('div')));
      els.push(el); stage.appendChild(el);
    })(i);
    stage.appendChild(detail);

    function esc(e) { if (e.key === 'Escape' && open) { var o = els[open - 1]; close(); if (o) o.querySelector('.pb-b').focus(); } }
    document.addEventListener('keydown', esc); ctx.onDestroy(function () { document.removeEventListener('keydown', esc); });
    mq.addEventListener('change', close); ctx.onDestroy(function () { mq.removeEventListener('change', close); });

    tl.scene('owner', { ms: 600 }).run(function () {
      ctx.copy.appendChild(head); ctx.copy.appendChild(hint); ctx.reveal(head); ctx.reveal(hint);
      ctx.live.appendChild(stage); if (tl.isInstant()) stage.classList.add('instant'); void stage.offsetWidth; stage.classList.add('in');
    }, 900);
    return { cta: 'cta.owner', fields: [] };
  }
  A.chapters[2] = function () { return { layout: 'owner', acts: [ownerAct] }; };
})();
