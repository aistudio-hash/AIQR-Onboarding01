// The stage: full-bleed art + kinetic copy + live components + a contextual question drawer.
// A chapter is a list of acts; each act is a short film (timeline) that ends by revealing live UI and a question.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui;
  A.chapters = A.chapters || {};
  // first scene of a chapter, so the next one can be warmed while the current one plays
  A.nextScene = function (n) { return { 3: 'navigation', 4: 'social-scroll', 5: 'online-discovery', 6: 'missed-call', 7: 'end-of-day' }[n] || null; };

  // ---------- storefront: art + live signboard (HTML text laid over the art in the same coordinate system) ----------
  // opts: { fixed: { cat, name } } for a fixed demo shop, otherwise follows the owner's category and name.
  A.storefront = function (opts) {
    opts = opts || {};
    var img = h('img', { alt: '', decoding: 'async', draggable: 'false' }), txt = h('span', { class: 'sf-name' }), sign = h('div', { class: 'sf-sign' }, txt);
    var box = h('div', { class: 'sf', role: 'img' }, img, sign), curUrl = '';
    var refit = A.fitSign(sign, txt);
    var tok = 0;
    function place(art) { // art-specific bits: picture, aspect, where the blank signboard is, the sign's text colour
      var sg = art.sign;
      img.src = art.url; box.style.aspectRatio = sg.vw + ' / ' + sg.vh; box.dataset.kind = art.kind; box.dataset.sf = art.key;
      sign.style.cssText = 'left:' + (sg.x / sg.vw * 100) + '%;top:' + (sg.y / sg.vh * 100) + '%;width:' + (sg.w / sg.vw * 100) + '%;height:' + (sg.h / sg.vh * 100) + '%';
      if (sg.color) sign.style.setProperty('--sign', sg.color); if (sg.weight) sign.style.setProperty('--sign-w', sg.weight);
      sign.dataset.kind = art.kind; requestAnimationFrame(refit);
    }
    function update() {
      var s = A.state, fx = opts.fixed, cat = (fx && fx.cat) || s.cat || 'other', name = ((fx && fx.name) || s.name || '').trim();
      var art = A.assets.storefront(cat);
      if (curUrl !== art.url) {
        var first = !curUrl, my = ++tok; curUrl = art.url;
        if (first || A.reduced() || !box.isConnected) place(art);
        else { // fade the old shop out, swap once the new picture is decoded, fade in
          box.classList.add('swapping'); var im = new Image(); im.src = art.url;
          (im.decode ? im.decode() : Promise.resolve()).catch(function () {}).then(function () { setTimeout(function () { if (my !== tok) return; place(art); requestAnimationFrame(function () { box.classList.remove('swapping'); }); }, 200); });
        }
      }
      var shown = name || t('demo.yourShop');
      txt.textContent = shown; sign.classList.toggle('ghost', !name);
      box.setAttribute('aria-label', shown + (fx ? '' : ' · ' + A.vars().industry));
      requestAnimationFrame(refit);
    }
    box.update = update; update(); return box;
  };

  // closed-shop style scenes carry a blank sign plate inside the 16:9 art
  function sceneFrame(sc) {
    var img = h('img', { alt: '', decoding: 'async', draggable: 'false', src: sc.url });
    var f = h('div', { class: 'frame', style: { '--fx': sc.fx + '%', '--fy': sc.fy + '%', '--shift': sc.shift } }, img);
    if (sc.sign) {
      var txt = h('span', { class: 'sf-name' }), g = h('div', { class: 'sf-sign scene-sign' }, txt), name = (A.state.name || '').trim();
      g.style.cssText = 'left:' + sc.sign.x / sc.w * 100 + '%;top:' + sc.sign.y / sc.h * 100 + '%;width:' + sc.sign.w / sc.w * 100 + '%;height:' + sc.sign.h / sc.h * 100 + '%';
      txt.textContent = name || t('demo.yourShop'); g.classList.toggle('ghost', !name); g.dataset.kind = 'svg';
      f.appendChild(g); f.refit = A.fitSign(g, txt);
    }
    return f;
  }

  function Art(root) {
    var cur = null, key = '';
    return {
      set: function (k, inst) {
        if (!k) { if (cur) { cur.classList.remove('in'); var o = cur; setTimeout(function () { o.remove(); }, inst ? 0 : 600); cur = null; key = ''; } return; }
        var sc = A.assets.scene(k); if (key === sc.url) return; key = sc.url;
        var f = sceneFrame(sc), old = cur; cur = f; root.appendChild(f);
        var show = function () { f.classList.add('in'); if (f.refit) f.refit(); if (old) { old.classList.remove('in'); setTimeout(function () { old.remove(); }, inst ? 0 : 700); } };
        if (inst) { f.classList.add('instant'); show(); } else { var im = f.querySelector('img'); (im.decode ? im.decode().catch(function () {}) : Promise.resolve()).then(function () { requestAnimationFrame(show); }); }
      },
      key: function () { return key; },
      focus: function (on) { root.classList.toggle('focus', !!on); }
    };
  }

  // A chapter that is one self-contained scroll film (slide 1). It keeps the same controller shape the shell expects.
  function mountFilm(view, n, def, o) {
    var root = h('section', { class: 'ch ch-' + n + ' l-film' }), f;
    view.replaceChildren(root); f = def.film(root, { noIntro: !!o.instant });
    var ctl = {
      root: root, acts: 1, act: 0, info: {}, playing: function () { return false; }, skip: function () {}, replay: function () {}, goAct: function () {},
      rerender: function () { var st = f.scrollTop(); f.destroy(); f = def.film(root, { scroll: st, noIntro: true }); },
      destroy: function () { f.destroy(); }, onAct: o.onAct, onReady: o.onReady, dockEl: null, liveEl: null
    };
    A.stage.ctl = ctl; if (ctl.onReady) ctl.onReady();
    var seen = Object.assign({}, A.state.seen); seen[n + '.0'] = 1; A.set({ seen: seen, act: 0 }, true);
    return ctl;
  }

  // ---------- mount ----------
  A.stage = {
    mount: function (view, n, o) {
      o = o || {};
      var def = A.chapters[n] ? A.chapters[n]() : { acts: [function () { return {}; }] };
      if (def.film) return mountFilm(view, n, def, o);
      var root = h('section', { class: 'ch ch-' + n + (def.layout ? ' l-' + def.layout : '') });
      var artEl = h('div', { class: 'art', 'aria-hidden': 'true' }), body = h('div', { class: 'sbody' });
      var top = h('div', { class: 'stg' }), copy = h('div', { class: 'copy', role: 'status', 'aria-live': 'off' }), live = h('div', { class: 'live' }), dock = h('div', { class: 'dock-slot' });
      var kick = h('p', { class: 'kick' }, h('b', null, String(n).padStart(2, '0')), ' · ' + t('s.' + n));
      top.appendChild(h('div', { class: 'copycol' }, kick, copy, dock)); top.appendChild(live); body.appendChild(top);
      var h1 = h('h1', { class: 'sr' }, t('s.' + n)); root.appendChild(h1); root.appendChild(artEl); root.appendChild(body); view.replaceChildren(root);
      var art = Art(artEl), tl = null, act = Math.max(0, Math.min(def.acts.length - 1, o.act || 0)), info = {}, cleanups = [], ctl;

      function teardown() {
        if (tl) tl.cancel(); cleanups.splice(0).forEach(function (f) { try { f(); } catch (e) {} });
        copy.replaceChildren(); live.replaceChildren(); dock.replaceChildren(); live.className = 'live'; root.classList.remove('asking', 'focus', 'ready', 'live-on'); art.focus(false);
      }
      function render(instant) {
        teardown();
        kick.replaceChildren(h('b', null, String(n).padStart(2, '0')), ' · ' + t('s.' + n)); h1.textContent = t('s.' + n);
        var key = n + '.' + act, seen = !!(A.state.seen || {})[key], inst = !!instant || seen || A.reduced();
        root.dataset.act = act; root.classList.toggle('instant', inst);
        tl = A.timeline({ copy: copy, instant: inst, onScene: function (k, i) { art.set(k, i); } });
        var ctx = {
          n: n, act: act, acts: def.acts.length, tl: tl, copy: copy, live: live, dock: dock, root: root, instant: inst, art: art,
          reveal: function (el, cls) { if (!el) return; if (el.parentNode === live && !el.classList.contains('clock-wrap')) root.classList.add('live-on'), art.focus(true); if (tl.isInstant()) el.classList.add('instant'); void el.offsetWidth; el.classList.add(cls || 'in'); },
          focus: function (on) { art.focus(on); root.classList.toggle('focus', !!on); },
          ask: function (titleKey, node, opt) {
            opt = opt || {};
            var q = h('section', { class: 'dock' + (opt.plain ? ' plain' : ''), 'aria-labelledby': 'dq' + n + act }, h('div', { class: 'dock-grip', 'aria-hidden': 'true' }), h('h2', { class: 'dock-q', id: 'dq' + n + act }, t(titleKey, A.vars())), h('div', { class: 'dock-b' }, node));
            dock.replaceChildren(q); root.classList.add('asking');
            if (tl.isInstant()) q.classList.add('instant'); void q.offsetWidth; q.classList.add('in');
            return q;
          },
          onDestroy: function (f) { cleanups.push(f); }
        };
        info = def.acts[act](ctx, tl) || {};
        tl.play(function () {
          root.classList.add('ready'); var s = Object.assign({}, A.state.seen); s[key] = 1; A.set({ seen: s, act: act }, true);
          if (ctl.onReady) ctl.onReady();
        });
        if (ctl && ctl.onAct) ctl.onAct(act, info);
      }
      ctl = {
        root: root, acts: def.acts.length,
        get act() { return act; }, get info() { return info; },
        playing: function () { return !!(tl && tl.playing); },
        skip: function () { if (tl) tl.skip(); },
        replay: function () { var s = Object.assign({}, A.state.seen); delete s[n + '.' + act]; A.set({ seen: s }, true); render(false); },
        rerender: function (instant) { render(instant); },
        onAct: o.onAct, onReady: o.onReady,
        goAct: function (i) { act = Math.max(0, Math.min(def.acts.length - 1, i)); A.set({ act: act }, true); render(false); },
        destroy: function () { teardown(); },
        dockEl: dock, liveEl: live
      };
      A.stage.ctl = ctl; render(!!o.instant);
      return ctl;
    }
  };
})();
