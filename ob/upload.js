// Document upload for WhatsApp Business API onboarding. Switched off until A.config.upload has enabled: true, an HTTPS url and a
// confirmed document list; until then the form shows "provide later" only and asks for nothing.
// When switched on, each listed document gets: Take a photo (phone camera) and Choose file (gallery or files), a type and size check,
// a real upload progress bar, a preview, and Remove / Replace. A file is sent straight to the configured endpoint when it is picked
// (multipart/form-data, no cookies). Only the server's file id, name, size and type are kept in the draft, never the file itself.
(function () {
  var A = window.AIQR, h = A.h, t = A.t, U = A.ui;
  var EXT = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic' };
  A.docFiles = A.docFiles || {}; // picked files, in memory only, for previews during this visit
  var xhrs = {};

  function cfg() { return A.config.upload || {}; }
  function loc(o) { return o ? (typeof o === 'string' ? o : o[A.state.lang] || o.en || '') : ''; }
  function size(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  // the documents that apply to this plan, or [] while uploads are not switched on
  U.docList = function (planId) {
    var c = cfg(); if (!c.enabled || !A.lead.safeUrl(c.url)) return [];
    return (c.docs || []).filter(function (d) { return d && d.id && (!d.plans || d.plans.indexOf(planId) !== -1); });
  };
  U.docsEnabled = function (planId) { return U.docList(planId).length > 0; };

  // Check a file against the confirmed types and size limit. Returns an i18n key, or '' when the file is fine.
  U.checkFile = function (f) {
    var c = cfg(), types = c.types || [], ext = String(f.name || '').split('.').pop().toLowerCase();
    if (!f || !f.size) return 'up.err.empty';
    var okType = types.indexOf(f.type) !== -1 || (!f.type && types.some(function (ty) { return EXT[ty] === ext || (ext === 'jpeg' && ty === 'image/jpeg'); }));
    if (!okType) return 'up.err.type';
    if (f.size > (c.maxMB || 5) * 1048576) return 'up.err.big';
    return '';
  };
  function typesLabel() {
    var c = cfg(), list = (c.types || []).map(function (ty) { return (EXT[ty] || ty).toUpperCase(); });
    return t('up.types', { types: list.join(', '), n: c.maxMB || 5 });
  }

  function send(docId, f, onProgress) {
    var c = cfg(), url = A.lead.safeUrl(c.url);
    return new Promise(function (res, rej) {
      var x = new XMLHttpRequest(), fd = new FormData();
      fd.append('file', f, f.name); fd.append('docType', docId); fd.append('requestId', A.lead.requestId(A.state.flow === 'trial' ? 'trial' : 'subscribe', A.state.flow === 'trial' ? A.pricing.TRIAL_PLAN : A.state.plan)); fd.append('kind', A.state.flow === 'trial' ? 'trial' : 'subscription');
      x.open('POST', url); x.withCredentials = false; x.setRequestHeader('Accept', 'application/json'); x.timeout = 120000;
      x.upload.onprogress = function (e) { if (e.lengthComputable) onProgress(e.loaded / e.total); };
      x.onload = function () { var j = {}; try { j = JSON.parse(x.responseText || '{}'); } catch (e) {} if (x.status >= 200 && x.status < 300 && j.id) res(String(j.id).slice(0, 128)); else rej(x.status); };
      x.onerror = x.ontimeout = function () { rej(0); }; x.onabort = function () { rej('abort'); };
      xhrs[docId] = x; x.send(fd);
    });
  }

  // one document row
  function row(d) {
    var id = 'up-' + d.id, kept = (A.state.docs || {})[d.id], st = kept && kept.id ? 'done' : 'empty', url = '';
    var pick = h('input', { type: 'file', class: 'up-in', id: id + 'f', accept: (cfg().types || []).join(','), 'aria-describedby': id + 'h' });
    var cam = h('input', { type: 'file', class: 'up-in', id: id + 'c', accept: 'image/*', capture: 'environment', 'aria-describedby': id + 'h' });
    var box = h('div', { class: 'up', 'data-doc': d.id, role: 'group', 'aria-labelledby': id + 'l' });
    var msg = h('p', { class: 'up-msg', role: 'status', 'aria-live': 'polite' });
    function setDoc(v) { var docs = Object.assign({}, A.state.docs || {}); if (v) docs[d.id] = v; else delete docs[d.id]; A.set({ docs: docs }); }
    function clear() { if (xhrs[d.id]) { xhrs[d.id].abort(); delete xhrs[d.id]; } if (url) URL.revokeObjectURL(url); url = ''; delete A.docFiles[d.id]; }
    function chooseBtns(replace) {
      return h('div', { class: 'up-pick' },
        h('label', { class: 'btn sm ghost up-cam', for: id + 'c' }, U.icon('camera'), t('up.camera')),
        h('label', { class: 'btn sm ghost', for: id + 'f' }, U.icon('upload'), t(replace ? 'up.replace' : 'up.choose')));
    }
    function preview(f) {
      if (f && /^image\//.test(f.type)) { if (!url) url = URL.createObjectURL(f); return h('button', { class: 'up-thumb', type: 'button', 'aria-label': t('up.preview') + ': ' + f.name, on: { click: function (e) { big(f, e.currentTarget); } } }, h('img', { src: url, alt: '' })); }
      return h('span', { class: 'up-thumb pdf', 'aria-hidden': 'true' }, U.icon('doc'), h('b', null, (EXT[(f && f.type) || (kept && kept.mime)] || 'file').toUpperCase()));
    }
    function big(f, opener) { U.sheet(h('div', { class: 'up-big' }, h('h2', null, f.name), h('img', { src: url, alt: t('up.preview') + ': ' + f.name })), { cls: 'up-sheet', label: t('up.preview'), opener: opener }); }
    function paint(pct) {
      var f = A.docFiles[d.id], cur = (A.state.docs || {})[d.id];
      box.dataset.state = st; box.replaceChildren();
      var add = function () { box.append.apply(box, Array.prototype.filter.call(arguments, Boolean)); };
      add(h('div', { class: 'up-h' }, h('b', { id: id + 'l' }, loc(d.label) || d.id), h('span', { class: 'badge' + (d.required ? ' gold' : '') }, t(d.required ? 'up.required' : 'opt.optional'))),
        d.hint ? h('p', { class: 'hint' }, loc(d.hint)) : null);
      if (st === 'empty' || st === 'error') add(chooseBtns(false), h('p', { class: 'hint', id: id + 'h' }, typesLabel()));
      else {
        var name = (f && f.name) || (cur && cur.name) || '', sz = (f && f.size) || (cur && cur.size) || 0;
        var bar = st === 'uploading' ? h('div', { class: 'up-bar', role: 'progressbar', 'aria-label': t('up.uploading', { name: name }), 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round((pct || 0) * 100) }, h('i', { style: { width: Math.round((pct || 0) * 100) + '%' } })) : null;
        add(h('div', { class: 'up-file' }, preview(f), h('div', { class: 'up-meta' }, h('b', null, name), h('small', null, size(sz) + ' · ' + t(st === 'uploading' ? 'up.st.uploading' : 'up.st.done')), bar),
          h('div', { class: 'up-act' },
            st === 'uploading' ? h('button', { class: 'btn text sm', type: 'button', on: { click: function () { clear(); st = 'empty'; paint(); } } }, t('up.cancel')) : chooseBtns(true),
            st === 'done' ? h('button', { class: 'btn text sm', type: 'button', 'aria-label': t('up.remove') + ': ' + name, on: { click: function () { clear(); setDoc(null); st = 'empty'; msg.textContent = t('up.removed'); paint(); } } }, U.icon('x'), t('up.remove')) : null)));
      }
      add(pick, cam, msg);
    }
    function take(inp) {
      var f = inp.files && inp.files[0]; inp.value = ''; if (!f) return;
      var bad = U.checkFile(f); if (bad) { msg.textContent = t(bad, { n: cfg().maxMB || 5 }); if (st !== 'done') st = 'error'; paint(); return; }
      clear(); A.docFiles[d.id] = f; setDoc(null); st = 'uploading'; msg.textContent = ''; paint(0);
      send(d.id, f, function (p) { var b = box.querySelector('.up-bar'); if (b) { b.setAttribute('aria-valuenow', Math.round(p * 100)); b.firstChild.style.width = Math.round(p * 100) + '%'; } })
        .then(function (fid) { delete xhrs[d.id]; setDoc({ id: fid, name: f.name, size: f.size, mime: f.type }); st = 'done'; msg.textContent = t('up.ok', { name: f.name }); paint(1); },
          function (code) { delete xhrs[d.id]; if (code === 'abort') return; st = 'error'; delete A.docFiles[d.id]; msg.textContent = t('up.err.fail'); paint(); });
    }
    pick.addEventListener('change', function () { take(pick); }); cam.addEventListener('change', function () { take(cam); });
    paint(); return box;
  }

  // The whole document block for the WhatsApp API step. planId decides which documents apply.
  U.docs = function (planId) {
    var c = cfg(), docs = U.docList(planId), req = docs.filter(function (d) { return d.required; }).map(function (d) { return d.id; });
    if (JSON.stringify(A.state.docsReq || []) !== JSON.stringify(req)) A.set({ docsReq: req }, true);
    if (!docs.length) { // nothing confirmed yet: say so plainly, keep everything for later, ask for nothing
      if (!A.state.docsLater) A.set({ docsLater: true }, true);
      return h('div', { class: 'f5-docs pending', role: 'note' }, U.icon('doc'), h('div', null, h('b', null, t('f5.docs.pendingT')), h('p', null, t('f5.docs.pending'))));
    }
    if (c.allowLater === false && A.state.docsLater) A.set({ docsLater: false }, true);
    var list = h('div', { class: 'up-list' }, docs.map(row));
    var later = c.allowLater === false ? null : U.check({ name: 'docsLater', label: 'f5.docs.later', onChange: function (v) { list.hidden = v; } });
    list.hidden = !!A.state.docsLater;
    return h('div', { class: 'f5-docs on', 'data-f': 'docs' }, h('p', { class: 'hint' }, loc(c.consentText) || t('f5.docs.secure')), later, list, h('p', { class: 'msg', role: 'alert' }));
  };
})();
