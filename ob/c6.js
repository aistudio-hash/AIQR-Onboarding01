// Chapter 6: Appointments. "One missed call." Then a booking you can actually make, with the owner's own services.
// The simulated owner notification says "request", never "confirmed".
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, R = A.rules;
  var JS_DAY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  var LOC = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN', hing: 'en-IN', mren: 'mr-IN' };
  var hm = function (min) { return String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0'); };
  var toMin = function (v) { var p = String(v).split(':'); return +p[0] * 60 + (+p[1] || 0); };

  function bookingDemo() {
    var sel = { svc: null, date: null, time: null, sent: false };
    var body = h('div', { class: 'pg bk' }), steps = h('ol', { class: 'bsteps' }), notice = h('div', { class: 'bnotice', role: 'status' });
    function opts() {
      var s = A.state, picked = (s.apptSvc || []).length ? s.apptSvc : ['b1', 'b2', 'b3'];
      var days = (s.appt === 'yes' && (s.apptDays || []).length ? s.apptDays : ['mon', 'tue', 'wed', 'thu', 'fri', 'sat']);
      var from = toMin(s.apptFrom || '10:00'), to = toMin(s.apptTo || '19:00'), dur = +s.apptDur || 30, slots = [];
      for (var m = from; m + dur <= to; m += dur) slots.push(m);
      if (slots.length > 8) { var step = slots.length / 8; slots = Array.from({ length: 8 }, function (_, i) { return slots[Math.floor(i * step)]; }); }
      return { svcs: picked, days: days, slots: slots };
    }
    function dateList(days) {
      var out = [], d = new Date(); d.setHours(12, 0, 0, 0);
      for (var i = 1; out.length < 7 && i < 15; i++) { var x = new Date(d.getTime() + i * 864e5); out.push({ d: x, ok: days.indexOf(JS_DAY[x.getDay()]) !== -1 }); }
      return out;
    }
    function fmtDate(d) { try { return d.toLocaleDateString(LOC[A.state.lang] || 'en-IN', { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return d.toDateString(); } }
    var sf = A.storefront(), nameEl = h('b'), phone = U.phone(h('div', { class: 'pg bkw' }, h('div', { class: 'pg-h' }, nameEl, h('small', null, 'Appointo')), body), 'sm');
    function paint() {
      var o = opts(), n = sel.sent ? 4 : sel.time != null ? 4 : sel.date ? 3 : sel.svc ? 2 : 1;
      nameEl.textContent = A.state.name || t('demo.yourShop');
      if (sel.svc && o.svcs.indexOf(sel.svc) === -1) sel.svc = null;
      steps.replaceChildren.apply(steps, [1, 2, 3, 4].map(function (i) { return h('li', { class: (i < n || (sel.sent && i <= 4)) ? 'done' : i === n ? 'now' : '', 'aria-current': i === n && !sel.sent ? 'step' : null }, t('bk.step.' + i)); }));
      var kids = [];
      if (A.state.appt === 'no') kids.push(h('p', { class: 'note warn tiny' }, t('bk.off')));
      if (sel.sent) {
        kids.push(h('div', { class: 'sent' }, h('span', { class: 'okc' }, U.icon('check')), h('b', null, A.ti(sel.svc)), h('small', null, fmtDate(sel.date) + ' · ' + hm(sel.time)), h('p', null, t('bk.status'))),
          h('button', { class: 'pbtn ghost', type: 'button', on: { click: function () { sel = { svc: null, date: null, time: null, sent: false }; paint(); } } }, U.icon('redo'), t('bk.again')));
      } else {
        kids.push(h('div', { class: 'bsec' }, h('small', null, t('bk.step.1')), h('div', { class: 'bsvc', role: 'radiogroup', 'aria-label': t('bk.step.1') }, o.svcs.map(function (k) {
          return h('button', { type: 'button', role: 'radio', 'aria-checked': String(sel.svc === k), class: sel.svc === k ? 'on' : '', on: { click: function () { sel.svc = k; paint(); } } }, A.ti(k)); }))));
        if (sel.svc) {
          var dl = dateList(o.days), any = dl.some(function (x) { return x.ok; });
          kids.push(h('div', { class: 'bsec' }, h('small', null, t('bk.step.2')), any ? h('div', { class: 'bdates', role: 'radiogroup', 'aria-label': t('bk.step.2') }, dl.map(function (x) {
            var on = sel.date && sel.date.getTime() === x.d.getTime();
            return h('button', { type: 'button', role: 'radio', 'aria-checked': String(!!on), disabled: !x.ok, class: on ? 'on' : '', on: { click: function () { sel.date = x.d; sel.time = null; paint(); } } }, fmtDate(x.d)); })) : h('p', { class: 'note warn tiny' }, t('bk.none'))));
        }
        if (sel.date) kids.push(h('div', { class: 'bsec' }, h('small', null, t('bk.step.3')), h('div', { class: 'bslots', role: 'radiogroup', 'aria-label': t('bk.step.3') }, o.slots.map(function (m) {
          return h('button', { type: 'button', role: 'radio', 'aria-checked': String(sel.time === m), class: sel.time === m ? 'on' : '', on: { click: function () { sel.time = m; paint(); } } }, hm(m)); }))));
        kids.push(h('button', { class: 'pbtn', type: 'button', disabled: sel.time == null, on: { click: function () { sel.sent = true; paint(); } } }, t('bk.submit')));
      }
      body.replaceChildren.apply(body, kids);
      notice.classList.toggle('on', sel.sent);
      if (sel.sent) notice.replaceChildren(h('b', null, t('bk.notify')), h('p', null, A.ti(sel.svc) + ' · ' + fmtDate(sel.date) + ' · ' + hm(sel.time)), h('small', null, t('demo.tag') + ': ' + t('bk.sim')));
    }
    var _p = paint; paint = function () { sf.update(); _p.apply(null, arguments); };
    paint();
    return { el: h('div', { class: 'bkdemo' }, h('div', { class: 'j-top' }, U.demoTag(), h('span', { class: 'hint' }, t('bk.sim'))), steps, h('div', { class: 'bk-stage' }, h('div', { class: 'bk-sf' }, sf), phone, notice)), paint: paint };
  }

  A.chapters[6] = function () {
    return { acts: [function (ctx, tl) {
      var demo;
      tl.scene('missed-call').line('b6.1').line('b6.2').line('b6.3', 'punch').line('b6.4', 'solve')
        .run(function () {
          demo = bookingDemo(); ctx.onDestroy(A.on(function () { demo.paint(); }));
          var w = h('div', { class: 'reveal' }, demo.el); ctx.live.appendChild(w); ctx.reveal(w);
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
