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

  // story scenes: a photograph, or the owner's own storefront at night (drawn live, so the signboard is their business name)
  function sceneFrame(sc) {
    var f = h('div', { class: 'frame' + (sc.night ? ' night' : '') + (sc.appt ? ' appt' : ''), style: { '--fx': sc.fx + '%', '--fy': sc.fy + '%' } });
    if (sc.kind === 'shopfront') {
      f.classList.add('shopscene'); if (!sc.open) f.classList.add('dusk'); var sf = A.storefront();
      f.appendChild(h('div', { class: 'ss-sky' })); f.appendChild(h('div', { class: 'ss-shop' }, sf));
      if (!sc.open) f.appendChild(h('div', { class: 'ss-closed' }, t('ag.closed')));
      f.shop = sf;
    } else if (sc.kind === 'phone') {
      // a 16:9 cover box: the photograph and the live screen overlay share its coordinates, so they never drift apart
      var p = sc.ph; A.assets.preload(sc.urls);
      f.classList.add('phonescene'); f.ph = p;
      f.pbox = h('div', { class: 'pbox', style: { '--cx': p.cx + '%', '--cy': p.cy + '%', '--ix': p.ix + '%', '--iy': p.iy + '%', '--zoom': p.zoom } }, h('img', { alt: '', decoding: 'async', draggable: 'false', src: sc.url }));
      f.appendChild(f.pbox);
    } else f.appendChild(h('img', { alt: '', decoding: 'async', draggable: 'false', src: sc.url }));
    return f;
  }

  var WIDE = '(min-width: 900px)';
  // The live phone screen over a phone photograph. Only on wide screens; narrow screens keep the photograph as a banner and show the
  // full demo phone below it. The host is a child of the chapter root (above the art, below nothing) and follows the photo's own box.
  function Overlay(art, chRoot) {
    var host = null, cap = null, ro = null, on = null;
    function place() {
      var f = art.frame(); if (!host || !f || !f.pbox) return;
      var b = f.pbox.getBoundingClientRect(), r = chRoot.getBoundingClientRect(), p = f.ph, s = p.scr;
      if (!b.width) return;
      var w = s[2] / 100 * b.width, x = b.left - r.left + s[0] / 100 * b.width, y = b.top - r.top + s[1] / 100 * b.height;
      cap.style.cssText = 'left:' + (x + w / 2) + 'px;top:' + (y + s[3] / 100 * b.height + 10) + 'px';
      host.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (s[3] / 100 * b.height) + 'px;--pw:' + w + 'px;border-radius:' + (p.rad / 100 * w) + 'px;transform:rotate(' + p.rot + 'deg)';
    }
    return {
      mount: function (narrowToo) {
        var f = art.frame(); if (!f || !f.ph || (!narrowToo && !window.matchMedia(WIDE).matches)) return null;
        host = h('div', { class: 'pscr' + (window.matchMedia(WIDE).matches ? '' : ' mini') }); cap = h('div', { class: 'pcap' }); host.cap = cap; chRoot.appendChild(host); chRoot.appendChild(cap); place();
        ro = new ResizeObserver(place); ro.observe(chRoot); on = A.on(function () { requestAnimationFrame(place); });
        requestAnimationFrame(function () { place(); host && host.classList.add('in'); });
        return host;
      },
      hide: function () { if (host) host.classList.remove('in'); },
      destroy: function () { if (ro) ro.disconnect(); if (on) on(); if (host) host.remove(); if (cap) cap.remove(); host = cap = ro = on = null; }
    };
  }

  function Art(root, chRoot) {
    var cur = null, key = '', lkey = '', ov = Overlay({ frame: function () { return cur; } }, chRoot || root.parentNode), api;
    api = {
      overlay: ov,
      frame: function () { return cur; },
      set: function (k, inst) {
        if (!k || (lkey && k !== lkey)) ov.destroy(); // the live screen survives a theme swap of the same scene, not a change of scene
        if (!k) { lkey = ''; if (cur) { cur.classList.remove('in'); var o = cur; setTimeout(function () { o.remove(); }, inst ? 0 : 600); cur = null; key = ''; } return; }
        var sc = A.assets.scene(k); if (lkey === k && cur && !A.reduced()) inst = false; // same scene, new theme: cross-fade once the next picture is decoded
        lkey = k; if (key === sc.url) return; key = sc.url;
        var f = sceneFrame(sc), old = cur; cur = f; root.appendChild(f);
        var show = function () { f.classList.add('in'); if (f.refit) f.refit(); if (old) { old.classList.remove('in'); setTimeout(function () { old.remove(); }, inst ? 0 : 700); } };
        if (inst) { f.classList.add('instant'); show(); } else { var im = f.querySelector('img') || { decode: null }; (im.decode ? im.decode().catch(function () {}) : Promise.resolve()).then(function () { requestAnimationFrame(show); }); }
      },
      key: function () { return key; },
      focus: function (on) { root.classList.toggle('focus', !!on); }
    };
    // theme change: the next theme's picture is preloaded (sceneFrame), decoded, then cross-faded in; state, chapter and live screen are untouched
    api.off = A.on(function () { if (lkey && cur && A.assets.scene(lkey).url !== key) api.set(lkey); });
    return api;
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
      var art = Art(artEl, root), tl = null, act = Math.max(0, Math.min(def.acts.length - 1, o.act || 0)), info = {}, cleanups = [], ctl;

      function teardown() {
        if (tl) tl.cancel(); cleanups.splice(0).forEach(function (f) { try { f(); } catch (e) {} });
        copy.replaceChildren(); live.replaceChildren(); dock.replaceChildren(); live.className = 'live'; root.classList.remove('asking', 'focus', 'ready', 'live-on'); art.focus(false); art.overlay.destroy();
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
        destroy: function () { teardown(); art.off(); },
        dockEl: dock, liveEl: live
      };
      A.stage.ctl = ctl; render(!!o.instant);
      return ctl;
    }
  };
})();
