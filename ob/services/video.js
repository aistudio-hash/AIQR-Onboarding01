// Feature explainer video for the pricing page. The source is configurable (A.config.video). Until the official video is supplied the
// page shows a quiet placeholder. A hosted file gets a custom player: play / pause, seek, time, mute and volume, captions when a
// track is supplied, and fullscreen. It never autoplays and loads nothing until the customer presses play (preload: none).
// A YouTube / Vimeo URL is loaded only on click (click-to-load), using that service's own controls.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui;
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function fileUrl(u) { return /^https:\/\/[^\s]+\.(mp4|webm|m4v)(\?\S*)?$/i.test(u) || /^[\w./-]+\.(mp4|webm|m4v)$/i.test(u) && !/^\/\//.test(u); }
  function embedUrl(u) { return /^https:\/\/(www\.youtube-nocookie\.com|www\.youtube\.com|player\.vimeo\.com)\/[\w/?=&.-]+$/i.test(u); }

  U.video = function () {
    var c = A.config.video || {}, src = String(c.src || '').trim(), emb = String(c.embed || '').trim();
    var box = h('section', { class: 'vid', 'aria-labelledby': 'vidT' }, h('div', { class: 'vid-h' }, h('h3', { id: 'vidT' }, t('n4.vid.t')), h('p', null, t('n4.vid.d'))));
    if (src && fileUrl(src)) box.appendChild(player(src, c));
    else if (emb && embedUrl(emb)) {
      var b = h('button', { class: 'vid-stage vid-load', type: 'button', 'aria-label': t('n4.vid.play') }, c.poster ? h('img', { src: c.poster, alt: '' }) : null, h('span', { class: 'vid-big' }, U.icon('play')));
      b.addEventListener('click', function () { b.replaceWith(h('div', { class: 'vid-stage' }, h('iframe', { src: emb, title: t('n4.vid.t'), allow: 'fullscreen; picture-in-picture; encrypted-media', allowfullscreen: true, loading: 'lazy', referrerpolicy: 'strict-origin-when-cross-origin' }))); });
      box.appendChild(b);
    } else {
      box.appendChild(h('div', { class: 'vid-stage vid-soon', role: 'img', 'aria-label': t('n4.vid.soon') },
        h('span', { class: 'vid-big', 'aria-hidden': 'true' }, U.icon('play')), h('b', null, t('n4.vid.soon')), h('small', null, t('n4.vid.soonD'))));
    }
    return box;
  };

  function player(src, c) {
    var v = h('video', { class: 'vid-v', preload: 'none', playsinline: true, 'webkit-playsinline': true, poster: c.poster || null, src: src, 'aria-label': t('n4.vid.t') });
    if (c.captions) v.appendChild(h('track', { kind: 'captions', src: c.captions, srclang: c.captionsLang || 'en', label: t('n4.vid.cc'), default: true }));
    var stage = h('div', { class: 'vid-stage vid-player', 'data-state': 'idle' });
    var big = h('button', { class: 'vid-big', type: 'button', 'aria-label': t('nav.play') }, U.icon('play'));
    var play = h('button', { class: 'ibtn', type: 'button', 'aria-label': t('nav.play') }, U.icon('play'));
    var seek = h('input', { class: 'vid-seek', type: 'range', min: 0, max: 1000, step: 1, value: 0, 'aria-label': t('n4.vid.seek') });
    var time = h('span', { class: 'vid-time', 'aria-hidden': 'true' }, '0:00');
    var mute = h('button', { class: 'ibtn', type: 'button', 'aria-label': t('n4.vid.mute') }, U.icon('vol'));
    var vol = h('input', { class: 'vid-vol', type: 'range', min: 0, max: 100, step: 5, value: 100, 'aria-label': t('n4.vid.volume') });
    var fs = h('button', { class: 'ibtn', type: 'button', 'aria-label': t('n4.vid.full') }, U.icon('full'));
    var bar = h('div', { class: 'vid-bar' }, play, seek, time, h('span', { class: 'vid-volw' }, mute, vol), fs);
    stage.append(v, big, bar);
    var err = h('p', { class: 'note warn', role: 'alert', hidden: true }, t('n4.vid.err'));

    function toggle() { if (v.paused || v.ended) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
    function paintPlay() {
      var on = !v.paused && !v.ended; stage.dataset.state = on ? 'playing' : v.currentTime > 0 ? 'paused' : 'idle';
      [play, big].forEach(function (b) { b.replaceChildren(U.icon(on ? 'pause' : 'play')); b.setAttribute('aria-label', t(on ? 'nav.pause' : 'nav.play')); });
    }
    function paintVol() { var m = v.muted || v.volume === 0; mute.replaceChildren(U.icon(m ? 'mute' : 'vol')); mute.setAttribute('aria-label', t(m ? 'n4.vid.unmute' : 'n4.vid.mute')); vol.value = m ? 0 : Math.round(v.volume * 100); }
    function paintTime() { var d = v.duration || 0; time.textContent = fmt(v.currentTime) + (d ? ' / ' + fmt(d) : ''); if (d) seek.value = Math.round(v.currentTime / d * 1000); seek.setAttribute('aria-valuetext', fmt(v.currentTime) + (d ? ' / ' + fmt(d) : '')); }
    function isFull() { return document.fullscreenElement === stage || document.webkitFullscreenElement === stage; }
    big.addEventListener('click', toggle); play.addEventListener('click', toggle); v.addEventListener('click', toggle);
    ['play', 'pause', 'ended'].forEach(function (e) { v.addEventListener(e, paintPlay); });
    v.addEventListener('timeupdate', paintTime); v.addEventListener('loadedmetadata', paintTime); v.addEventListener('volumechange', paintVol);
    v.addEventListener('error', function () { err.hidden = false; stage.dataset.state = 'error'; });
    seek.addEventListener('input', function () { if (v.duration) v.currentTime = seek.value / 1000 * v.duration; });
    mute.addEventListener('click', function () { v.muted = !v.muted; if (!v.muted && v.volume === 0) v.volume = 0.6; });
    vol.addEventListener('input', function () { v.volume = vol.value / 100; v.muted = +vol.value === 0; });
    fs.addEventListener('click', function () {
      if (isFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else if (stage.requestFullscreen) stage.requestFullscreen().catch(function () {});
      else if (stage.webkitRequestFullscreen) stage.webkitRequestFullscreen();
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); // iPhone Safari: native fullscreen on the video itself
    });
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (e) { document.addEventListener(e, function () { var f = isFull(); fs.replaceChildren(U.icon(f ? 'fullx' : 'full')); fs.setAttribute('aria-label', t(f ? 'n4.vid.exitFull' : 'n4.vid.full')); }); });
    stage.addEventListener('keydown', function (e) { if (e.target === seek || e.target === vol) return; if (e.key === ' ' || e.key === 'k') { e.preventDefault(); toggle(); } });
    var wrap = h('div', null, stage, err); return wrap;
  }
})();
