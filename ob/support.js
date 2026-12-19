// Customer support: one compact menu (opened from the header help button, the footer Help button, the pricing page and the finish),
// never a set of floating buttons. Four options, all from A.config.support: contact support (phone / email), WhatsApp assistance,
// request a callback, and product demonstration assistance. An option without an approved contact is shown as "Not available yet"
// (or hidden when hideUnavailable is true). No number, address or representative is ever made up. The callback form is prefilled
// from the onboarding answers, and says "received" only when the configured endpoint accepts the request.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui, R = A.rules;
  function cfg() { return A.config.support || {}; }
  function loc(o) { return o ? (typeof o === 'string' ? o : o[A.state.lang] || o.en || '') : ''; }
  function digits(x) { return String(x || '').replace(/\D/g, ''); }

  A.openSupport = function (start) {
    var c = cfg(), s = A.state, opener = document.activeElement, d;
    var phone = String(c.phone || '').trim(), email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(c.email || '').trim()) ? c.email.trim() : '';
    var wa = digits(c.whatsapp).length >= 10 ? digits(c.whatsapp) : '', cb = A.lead.safeUrl(c.callbackUrl), demo = A.lead.safeUrl(c.demoUrl);
    var opts = [
      { k: 'contact', icon: 'phone', on: !!(phone || email) },
      { k: 'wa', icon: 'chat', on: !!wa },
      { k: 'callback', icon: 'calendar', on: !!cb },
      { k: 'demo', icon: 'demo', on: !!(demo || cb) }
    ];
    var shown = opts.filter(function (o) { return o.on || !c.hideUnavailable; });
    var any = opts.some(function (o) { return o.on; });

    function menu() {
      return h('div', { class: 'sup' }, h('h2', { id: 'supT' }, t('sup.t')), h('p', { class: 'sup-d' }, t(any ? 'sup.d' : 'sup.none')),
        h('ul', { class: 'sup-list', role: 'list' }, shown.map(function (o) {
          return h('li', null, h('button', { class: 'sup-o', type: 'button', disabled: !o.on, 'data-sup': o.k, on: { click: function () { open(o.k); } } },
            h('span', { class: 'sup-i' }, U.icon(o.icon)), h('span', { class: 'sup-l' }, h('b', null, t('sup.' + o.k)), h('small', null, t(o.on ? 'sup.' + o.k + '.d' : 'sup.off'))),
            o.on ? U.icon('fwd', 'sup-go') : null));
        })),
        c.hours ? h('p', { class: 'hint' }, t('sup.hours') + ': ' + loc(c.hours)) : null,
        h('p', { class: 'hint sup-safe' }, t('f5.never')));
    }
    function back() { return h('button', { class: 'btn text sm sup-back', type: 'button', on: { click: function () { d.replace(menu()); } } }, U.icon('back'), t('sup.back')); }
    function open(k) {
      if (k === 'contact') d.replace(h('div', { class: 'sup' }, back(), h('h2', null, t('sup.contact')),
        phone ? h('p', { class: 'sup-line' }, U.icon('phone'), h('a', { href: 'tel:' + phone.replace(/[^\d+]/g, '') }, phone)) : null,
        email ? h('p', { class: 'sup-line' }, U.icon('mail'), h('a', { href: 'mailto:' + email }, email)) : null,
        c.hours ? h('p', { class: 'hint' }, t('sup.hours') + ': ' + loc(c.hours)) : null, h('p', { class: 'hint' }, t('sup.linkNote'))));
      else if (k === 'wa') { var msg = t('as.waText') + (s.name ? ' (' + s.name + ')' : ''); window.open('https://wa.me/' + wa + '?text=' + encodeURIComponent(msg), '_blank', 'noopener'); }
      else if (k === 'demo' && demo) window.open(demo, '_blank', 'noopener');
      else d.replace(form(k));
    }
    // callback or demo request, prefilled from the onboarding answers so nothing is typed twice
    function form(k) {
      var name = h('input', { class: 'inp', id: 'cbn', autocomplete: 'name', maxlength: 60, value: s.custName || '' });
      var ph = h('input', { class: 'inp', id: 'cbp', type: 'tel', inputmode: 'tel', autocomplete: 'tel', maxlength: 20, value: s.custPhone || '' });
      var when = h('select', { class: 'inp', id: 'cbw' }, ['any', 'morning', 'afternoon', 'evening'].map(function (x) { return h('option', { value: x }, t('sup.when.' + x)); }));
      var st = h('p', { class: 'note', role: 'status', hidden: true }), err = h('p', { class: 'msg', role: 'alert' });
      var send = h('button', { class: 'btn pri full', type: 'submit' }, t(k === 'demo' ? 'sup.demo.send' : 'sup.callback.send'));
      var f = h('form', { class: 'sup sup-f', novalidate: true }, back(), h('h2', null, t('sup.' + k)), h('p', { class: 'sup-d' }, t('sup.' + k + '.d')),
        h('div', { class: 'fld' }, h('label', { for: 'cbn' }, t('f5.custName')), name),
        h('div', { class: 'fld' }, h('label', { for: 'cbp' }, t('f5.custPhone')), ph),
        h('div', { class: 'fld' }, h('label', { for: 'cbw' }, t('sup.when')), when), err, send, st);
      f.addEventListener('submit', function (e) {
        e.preventDefault(); var p = R.parsePhone(ph.value);
        if (name.value.trim().length < 2) { err.textContent = t('v.tName'); name.focus(); return; }
        if (!p) { err.textContent = t('v.phone'); ph.focus(); return; }
        err.textContent = ''; send.disabled = true; send.setAttribute('aria-busy', 'true'); send.textContent = t('sup.sending');
        var body = { type: k === 'demo' ? 'demo' : 'callback', name: name.value.trim(), phone: p, preferredTime: when.value, business: s.name || '', category: s.cat || '', plan: s.plan || '', page: s.slide, lang: s.lang, at: new Date().toISOString() };
        fetch(cb, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
          .then(function (r) { if (!r.ok) throw r.status; st.hidden = false; st.className = 'note'; st.textContent = t('sup.received'); send.remove(); })
          .catch(function () { send.disabled = false; send.removeAttribute('aria-busy'); send.textContent = t(k === 'demo' ? 'sup.demo.send' : 'sup.callback.send'); st.hidden = false; st.className = 'note warn'; st.textContent = t('sup.failed'); });
      });
      return f;
    }
    d = U.sheet(menu(), { cls: 'sup-sheet', label: t('sup.t'), opener: opener });
    if (start) open(start);
    return d;
  };
  A.openAssist = A.openSupport; // older callers
})();
