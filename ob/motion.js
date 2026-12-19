// Shared timeline for the kinetic story beats. One timeline per chapter; it can be skipped, cancelled and replayed
// instantly (returning to a finished chapter, changing language, reduced motion). No timer survives navigation.
(function () {
  var A = window.AIQR, h = A.h;

  // "Walked *out*." -> words, with *keyword* emphasis. Returns a line element; reveal by adding .on
  function lineEl(text, kind) {
    var p = h('p', { class: 'ln k-' + (kind || 'plain') }), i = 0, em = false, glued = false;
    String(text).split('*').forEach(function (seg, si) {
      em = si % 2 === 1;
      seg.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { p.appendChild(document.createTextNode(' ')); glued = false; return; }
        if (glued) p.appendChild(document.createTextNode('\u2060')); // a word touching its neighbour (*find*.) never wraps onto a line of its own
        var inner = h('span', { class: 'wd' + (em ? ' kw' : ''), style: { '--i': i++ } }, w);
        p.appendChild(h('span', { class: 'wm' }, inner)); glued = true;
      });
    });
    return p;
  }
  A.lineEl = lineEl;

  // reading time: ~34ms per character plus a beat; punchlines get a longer pause
  function hold(text, kind) { var n = Array.from(String(text).replace(/\*/g, '')).length; return Math.min(2800, 520 + n * 34 + (kind === 'punch' ? 650 : kind === 'solve' ? 350 : 0)); }

  A.timeline = function (o) {
    o = o || {};
    var steps = [], idx = 0, timer = 0, dead = false, instant = !!o.instant || A.reduced(), running = false, onEnd = null, copy = o.copy, ended = false;
    var lines = [];

    var tl = {
      line: function (text, kind, extra) {
        text = A.t(text, A.vars());
        steps.push({ ms: (extra && extra.hold) || hold(text, kind), fn: function (inst) {
          var el = lineEl(text, kind); copy.appendChild(el); lines.push(el);
          lines.slice(0, -1).forEach(function (l, i, a) { l.classList.add('past'); if (a.length - i > 3) l.classList.add('old'); });
          if (inst) el.classList.add('instant');
          void el.offsetWidth; el.classList.add('on');
          if (o.onLine) o.onLine(el, kind);
        } });
        return tl;
      },
      clear: function () {
        steps.push({ ms: 380, fn: function (inst) {
          var old = lines; lines = [];
          old.forEach(function (l) { if (inst) l.remove(); else { l.classList.add('out'); setTimeout(function () { l.remove(); }, 400); } });
        } });
        return tl;
      },
      scene: function (key, extra) { steps.push({ ms: (extra && extra.ms) || 350, fn: function (inst) { if (o.onScene) o.onScene(key, inst, extra); } }); return tl; },
      run: function (fn, ms) { steps.push({ ms: ms == null ? 500 : ms, fn: fn }); return tl; },
      wait: function (ms) { steps.push({ ms: ms, fn: function () {} }); return tl; },
      get playing() { return running && !ended; },
      get finished() { return ended; },
      play: function (cb) { onEnd = cb; running = true; if (instant) return tl.skip(); next(); return tl; },
      skip: function () {
        if (dead || ended) return tl; clearTimeout(timer); instant = true;
        while (idx < steps.length) { var s = steps[idx++]; try { s.fn(true); } catch (e) { console.error(e); } }
        finish(); return tl;
      },
      cancel: function () { dead = true; clearTimeout(timer); running = false; },
      isInstant: function () { return instant; }
    };
    function finish() { if (ended) return; ended = true; running = false; if (onEnd) onEnd(); }
    function next() {
      if (dead) return;
      if (idx >= steps.length) return finish();
      var s = steps[idx++]; try { s.fn(false); } catch (e) { console.error(e); }
      timer = setTimeout(next, s.ms);
    }
    return tl;
  };
})();
