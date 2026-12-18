// Chapter 6: Appointments. "One missed call." Then a booking you can actually make, with the owner's own services.
// The simulated owner notification says "request", never "confirmed".
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, R = A.rules;
  var LOC = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN', hing: 'en-IN', mren: 'mr-IN' }, HORIZON = 45; // customers can request up to 45 days ahead
  var toMin = function (v) { if (!v) return NaN; var p = String(v).split(':'); return +p[0] * 60 + (+p[1] || 0); };
  var DOW = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], KEYS = ['b1', 'b2', 'b3'];
  var loc = function () { return LOC[A.state.lang] || 'en-IN'; };
  var fmt = function (d, o) { try { return new Intl.DateTimeFormat(loc(), o).format(d); } catch (e) { return d.toDateString(); } };
  var fmtT = function (m) { return fmt(new Date(2000, 0, 1, Math.floor(m / 60), m % 60), { hour: 'numeric', minute: '2-digit' }); };
  var ymd = function (d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  var PERIODS = [['am', 0, 720], ['pm', 720, 1020], ['eve', 1020, 1440]];

  // The owner's answers, as the customer would experience them. Before they say yes (or if they say no) the page shows a sample setup.
  function cfg() {
    var s = A.state, on = s.appt === 'yes', from = toMin(s.apptFrom), to = toMin(s.apptTo), dur = +s.apptDur || 30, slots = [];
    for (var m = from; m + dur <= to; m += dur) slots.push(m);
    return {
      on: on, auto: s.apptConf === 'auto', dur: dur, from: from, to: to, slots: slots, badHours: !(to > from), days: s.apptDays || [],
      svcs: on ? KEYS.filter(function (k) { return (s.apptSvc || []).indexOf(k) !== -1; }) : KEYS
    };
  }
  function today() { var d = new Date(); d.setHours(12, 0, 0, 0); return d; }
  // times a customer may pick on a given date: the configured slots, minus the ones that have already passed today
  function slotsFor(c, d) {
    if (c.days.indexOf(DOW[d.getDay()]) === -1) return [];
    var now = new Date(), isToday = ymd(d) === ymd(now), nowMin = now.getHours() * 60 + now.getMinutes();
    return c.slots.filter(function (m) { return !isToday || m > nowMin; });
  }
  function dateOk(c, d) { var t0 = today(), n = Math.round((d - t0) / 864e5); return n >= 0 && n <= HORIZON && slotsFor(c, d).length > 0; }

  function bookingDemo() {
    var sel = { svc: null, date: null, time: null, sent: false, month: null, period: null };
    var ph = A.photos.set(A.state.cat), cache = {};
    var nameEl = h('b', { class: 'bkx-name' }), tagEl = h('span', { class: 'bkx-tag' }), title = h('span', { class: 'bkx-title' });
    var hero = h('div', { class: 'bkx-hero' }, h('div', { class: 'bkx-hero-in' }, nameEl, tagEl)); hero.style.background = A.photos.bg(ph.hero);
    var svcBox = h('div', { class: 'bkx-svcs', role: 'radiogroup', 'aria-label': t('v2.c6.h1') }), calBox = h('div', { class: 'bkx-cal' }), slotBox = h('div', { class: 'bkx-slots' });
    var nameInp = h('input', { class: 'bkx-inp', type: 'text', maxlength: 60, autocomplete: 'off', placeholder: t('v2.c6.yourName'), 'aria-label': t('v2.c6.yourName') });
    var phoneInp = h('input', { class: 'bkx-inp', type: 'tel', inputmode: 'tel', maxlength: 20, autocomplete: 'off', placeholder: t('v2.c6.yourPhone'), 'aria-label': t('v2.c6.yourPhone') });
    var foot = h('div', { class: 'bkx-foot' }), note = h('p', { class: 'bkx-note', role: 'status' });
    var h1 = h('h4', null, h('i', null, '1'), t('v2.c6.h1')), h2 = h('h4', null, h('i', null, '2'), t('v2.c6.h2')), h3 = h('h4', null, h('i', null, '3'), t('v2.c6.h3'));
    var page = h('div', { class: 'bkx-page' }, hero, h('div', { class: 'bkx-grid' }, h('section', null, h1, svcBox), h('section', null, h2, calBox), h('section', null, h3, slotBox)), foot);
    var win = h('div', { class: 'bkx-win' }, h('div', { class: 'bkx-chrome' }, h('i'), h('i'), h('i'), title), page);
    var top = h('div', { class: 'bkx-top' }, U.demoTag(), h('span', { class: 'hint' }, t('bk.sim')), h('p', { class: 'note warn tiny', hidden: true }, t('bk.off')));
    var el = h('div', { class: 'bkx' }, top, win);

    function svcEl(k, i) { // built once: the photo is not reloaded on every change
      return cache[k] || (cache[k] = h('button', { type: 'button', role: 'radio', class: 'bkx-svc', 'data-k': 's' + k, on: { click: function () { sel.svc = k; sel.sent = false; paint(); } } },
        h('span', { class: 'ph' }, A.photos.img(ph.items[i], A.ti(k))), h('span', { class: 'bkx-svc-t' }, h('b', null, A.ti(k)), h('small', { class: 'dur' }))));
    }
    function pick(fn) { return function () { fn(); sel.sent = false; paint(); }; }
    function calendar(c) {
      var t0 = today(), first = new Date(sel.month.getFullYear(), sel.month.getMonth(), 1, 12), lead = (first.getDay() + 6) % 7, days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
      var cur = new Date(t0.getFullYear(), t0.getMonth(), 1, 12), last = new Date(t0.getTime() + HORIZON * 864e5), lastM = new Date(last.getFullYear(), last.getMonth(), 1, 12);
      var shiftM = function (n) { return function () { sel.month = new Date(first.getFullYear(), first.getMonth() + n, 1, 12); paint(); }; };
      var head = h('div', { class: 'bkx-mh' }, h('button', { type: 'button', class: 'bkx-nav', 'data-k': 'prev', 'aria-label': t('v2.c6.prev'), disabled: first <= cur, on: { click: shiftM(-1) } }, '‹'),
        h('b', { 'aria-live': 'polite' }, fmt(first, { month: 'long', year: 'numeric' })), h('button', { type: 'button', class: 'bkx-nav', 'data-k': 'next', 'aria-label': t('v2.c6.next'), disabled: first >= lastM, on: { click: shiftM(1) } }, '›'));
      var wk = h('div', { class: 'bkx-wk', 'aria-hidden': 'true' }, [0, 1, 2, 3, 4, 5, 6].map(function (i) { return h('span', null, fmt(new Date(2026, 0, 5 + i, 12), { weekday: 'short' })); }));
      var cells = []; for (var i = 0; i < lead; i++) cells.push(h('span', { class: 'bkx-blank' }));
      function dayBtn(d) { // own function: each button keeps its own date
        var ok = dateOk(c, d), on = sel.date && ymd(sel.date) === ymd(d);
        return h('button', { type: 'button', 'data-k': 'd' + ymd(d), class: 'bkx-day' + (on ? ' on' : '') + (ymd(d) === ymd(t0) ? ' today' : ''), disabled: !ok, 'aria-pressed': String(!!on), 'aria-label': fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }),
          on: { click: pick(function () { sel.date = d; sel.time = null; sel.period = null; }) } }, String(d.getDate()));
      }
      for (var n = 1; n <= days; n++) cells.push(dayBtn(new Date(first.getFullYear(), first.getMonth(), n, 12)));
      return [head, wk, h('div', { class: 'bkx-days' }, cells)];
    }
    function times(c) {
      if (!sel.date) return [h('p', { class: 'bkx-empty' }, t('v2.c6.pickDate'))];
      var list = slotsFor(c, sel.date); if (!list.length) return [h('p', { class: 'bkx-empty' }, t('v2.c6.noSlots'))];
      var per = list.length > 12 ? PERIODS.filter(function (p) { return list.some(function (m) { return m >= p[1] && m < p[2]; }); }) : null, out = [];
      if (per) {
        if (!sel.period || !per.some(function (p) { return p[0] === sel.period; })) sel.period = per[0][0];
        out.push(h('div', { class: 'bkx-per', role: 'group' }, per.map(function (p) { return h('button', { type: 'button', 'data-k': 'p' + p[0], 'aria-pressed': String(sel.period === p[0]), class: sel.period === p[0] ? 'on' : '', on: { click: function () { sel.period = p[0]; paint(); } } }, t('v2.c6.' + p[0])); })));
        list = list.filter(function (m) { var p = per.filter(function (q) { return q[0] === sel.period; })[0]; return m >= p[1] && m < p[2]; });
      }
      out.push(h('div', { class: 'bkx-tt', role: 'radiogroup', 'aria-label': t('v2.c6.h3') }, list.map(function (m) {
        return h('button', { type: 'button', role: 'radio', 'data-k': 't' + m, class: sel.time === m ? 'on' : '', 'aria-checked': String(sel.time === m), on: { click: pick(function () { sel.time = m; }) } }, fmtT(m)); })));
      return out;
    }
    function footer(c) {
      var shop = A.state.name || t('demo.yourShop');
      if (sel.sent) {
        var line = A.ti(sel.svc) + ' · ' + fmt(sel.date, { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + fmtT(sel.time);
        return [h('div', { class: 'bkx-sent' }, h('span', { class: 'okc' }, U.icon('check')), h('div', null, h('b', null, c.auto ? t('v2.c6.simConf') : t('v2.c6.sentH')), h('p', null, line),
            h('p', { class: 'bkx-st' }, c.auto ? t('v2.c6.autoSim') : t('bk.status')), h('small', null, t('demo.tag') + ': ' + t('bk.sim'))),
          h('button', { type: 'button', class: 'bkx-btn ghost', on: { click: function () { sel = { svc: null, date: null, time: null, sent: false, month: null, period: null }; paint(); } } }, U.icon('redo'), t('bk.again'))),
          h('div', { class: 'bkx-owner' }, h('b', null, t('bk.notify')), h('span', null, line))];
      }
      var ready = sel.svc && sel.date && sel.time != null;
      return [h('div', { class: 'bkx-row' }, nameInp, phoneInp,
          h('button', { type: 'button', class: 'bkx-btn', 'data-k': 'send', disabled: !ready, on: { click: function () { sel.sent = true; paint(); } } }, t('bk.submit'))),
        h('p', { class: 'bkx-help' }, c.auto ? t('v2.c6.noteAuto') : t('v2.c6.noteManual', { shop: shop }))];
    }
    function paint() {
      var s = A.state, c = cfg(), af = document.activeElement, fk = af && af.dataset && af.dataset.k && el.contains(af) ? af.dataset.k : null;
      // keep the customer's choices only while they are still offered by the current settings
      if (sel.svc && c.svcs.indexOf(sel.svc) === -1) sel.svc = null;
      if (sel.date && !dateOk(c, sel.date)) { sel.date = null; sel.time = null; }
      if (sel.date && sel.time != null && slotsFor(c, sel.date).indexOf(sel.time) === -1) sel.time = null;
      if (!sel.svc || !sel.date || sel.time == null) sel.sent = false;
      if (!sel.month) { var t0 = today(), f = null; for (var i = 0; i <= HORIZON && !f; i++) { var d = new Date(t0.getTime() + i * 864e5); if (dateOk(c, d)) f = d; } f = f || t0; sel.month = new Date(f.getFullYear(), f.getMonth(), 1, 12); }
      var shop = s.name || t('demo.yourShop');
      nameEl.textContent = shop; tagEl.textContent = A.ti('tag'); title.textContent = shop + ' · Appointo'; top.querySelector('.note').hidden = s.appt !== 'no';
      svcBox.replaceChildren.apply(svcBox, c.svcs.length ? KEYS.filter(function (k) { return c.svcs.indexOf(k) !== -1; }).map(function (k) {
        var b = svcEl(k, KEYS.indexOf(k)), on = sel.svc === k; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); b.querySelector('.dur').textContent = t('min', { n: c.dur }); return b;
      }) : [h('p', { class: 'bkx-empty' }, t('v2.c6.noSvc'))]);
      var anyDay = c.days.length && !c.badHours;
      calBox.replaceChildren.apply(calBox, anyDay ? calendar(c) : [h('p', { class: 'bkx-empty' }, c.badHours ? t('v.hours') : t('v2.c6.noDays'))]);
      slotBox.replaceChildren.apply(slotBox, [h('p', { class: 'bkx-hrs' }, c.badHours ? '' : t('v2.c6.hours', { from: fmtT(c.from), to: fmtT(c.to), dur: t('min', { n: c.dur }) }))].concat(times(c)));
      foot.replaceChildren.apply(foot, footer(c));
      if (fk) { var n = el.querySelector('[data-k="' + fk + '"]'); if (n && !n.disabled) n.focus({ preventScroll: true }); }
    }
    paint();
    return { el: el, paint: paint };
  }

  A.chapters[6] = function () {
    return { acts: [function (ctx, tl) {
      var demo;
      tl.scene('missed-call').line('b6.1').line('b6.2').line('b6.3', 'punch').line('b6.4', 'solve')
        .scene(null) // the story photograph steps aside: the interactive stage is the customer-facing booking page itself
        .run(function () {
          demo = bookingDemo(); ctx.onDestroy(A.on(function () { demo.paint(); }));
          var w = h('div', { class: 'reveal bkx-wrap' }, demo.el); ctx.live.appendChild(w); ctx.reveal(w);
        }, 500)
        .run(function () {
          var yes = h('div', { class: 'stack' },
            U.chips({ name: 'apptSvc', label: 'f.svcs', opts: [1, 2, 3].map(function (i) { return ['b' + i, A.ti('b' + i)]; }) }),
            U.chips({ name: 'apptDays', label: 'f.days', opts: R.DAYS.map(function (d) { return [d, t('day.' + d)]; }), order: R.DAYS }),
            h('div', { class: 'row2' }, U.field({ name: 'apptFrom', label: 'f.from', type: 'time' }), U.field({ name: 'apptTo', label: 'f.to', type: 'time' })),
            U.select({ name: 'apptDur', label: 'f.dur', num: true, opts: [15, 30, 45, 60, 90, 120].map(function (m) { return [m, t('min', { n: m })]; }) }),
            U.choice({ name: 'apptConf', label: 'f.confirm', opts: [['manual', t('conf.manual')], ['auto', t('conf.auto')]] }),
            h('p', { class: 'note' }, t('s6.later')));
          function paint() { yes.hidden = A.state.appt !== 'yes'; }
          paint();
          ctx.ask('q.c6', h('div', { class: 'stack' }, U.choice({ name: 'appt', label: 'f.appt', opts: [['yes', t('opt.yes')], ['no', t('opt.no')]], onChange: paint }), yes));
        }, 200);
      return { cta: 'cta.c6', fields: ['appt', 'apptSvc', 'apptDays', 'apptTo'] };
    }] };
  };
})();
