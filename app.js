// Flow: start form -> auto-playing story -> details form -> plan choice -> done.
(function () {
  var L = AIQRLogic, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return document.querySelectorAll(s); };
  function load(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } } // storage can be blocked
  function keep(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  var state = { shop: load('aiqr_shop'), category: load('aiqr_type'), owner: '', phone: '', city: '', choice: '', coupon: L.makeCouponCode(CONFIG.coupon.prefix) };
  var runId = 0, paused = false, CANCEL = {}, cat = CATEGORIES[CATEGORIES.length - 1];
  var stage = $('#stage');
  AIQRScenes.mount(stage);

  var ICON = {
    pause: '<svg viewBox="0 0 16 16" fill="currentColor"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg>',
    play: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M4 2.5v11l9-5.5z"/></svg>',
    soundOn: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M2 6h3l4-3v10L5 10H2z"/><path d="M11 5.5a3.5 3.5 0 0 1 0 5M12.6 3.6a6 6 0 0 1 0 8.8" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>',
    soundOff: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M2 6h3l4-3v10L5 10H2z"/><path d="M11 6l4 4M15 6l-4 4" stroke="currentColor" stroke-width="1.4"/></svg>',
    video: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#F4A51C"/><path d="M10 8l6 4-6 4z" fill="#2a1804"/></svg>'
  };

  function t(key) { return UI[key]; }
  function tf(s, v) { return L.fill(s, Object.assign({ shop: state.shop, type: state.category, name: CONFIG.customerName, owner: state.owner, days: CONFIG.coupon.validDays, who: cat.who, offer: cat.offer.hi }, v || {})); }
  function rupees(n) { return '\u20b9' + Math.round(n).toLocaleString('en-IN'); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  // ---------- user text always goes in with textContent ----------
  function paintNames() {
    $$('[data-shop]').forEach(function (e) { e.textContent = state.shop; });
    $$('[data-type]').forEach(function (e) { e.textContent = state.category; });
    var len = Array.from(state.shop || 'Aapki Dukaan').length;
    $('.board-name').style.setProperty('--fs', (len <= 12 ? 30 : len <= 18 ? 24 : len <= 26 ? 19 : 15) + 'px');
    $('.plaque b').style.setProperty('--pfs', (len <= 14 ? 7.4 : len <= 22 ? 6 : len <= 30 ? 5 : 4.2) + 'cqw');
  }
  // the business type picks the photo, products and offer used in the story
  function applyCategory() {
    cat = L.matchCategory(state.category, CATEGORIES);
    stage.classList.toggle('photo', !!cat.photo);
    var img = $('#photo img');
    if (cat.photo && img.dataset.src !== cat.photo) {
      img.dataset.src = cat.photo;
      img.srcset = cat.photo + '-1080.jpg 1080w, ' + cat.photo + '-1856.jpg 1856w';
      img.sizes = '(min-width: 900px) 560px, 100vw';
      img.src = cat.photo + '-1080.jpg';
    }
  }
  function paintStoryText() {
    $$('[data-t]').forEach(function (e) { e.textContent = tf(t(e.dataset.t)); });
    $$('[data-sale]').forEach(function (e) { var p = cat.products[+e.dataset.sale]; e.replaceChildren(el('b', null, t('sale')), document.createTextNode(p[0] + ' \u00b7 ' + rupees(p[1]))); });
    $$('[data-product]').forEach(function (e) { e.textContent = cat.products[+e.dataset.product][0]; });
    $$('[data-price]').forEach(function (e) { e.textContent = rupees(cat.products[+e.dataset.price][1]); });
    $$('[data-offer]').forEach(function (e) { e.textContent = cat.offer[e.dataset.offer]; });
    $$('[data-back]').forEach(function (e) {
      var i = +e.dataset.back, n = CONFIG.listNames[i];
      e.textContent = cat.photo ? tf(t(i === 1 ? 'withFriend' : 'isBack'), { name: n }) : cat.offer.big;
    });
    $$('[data-name]').forEach(function (e) { e.textContent = CONFIG.customerName; });
    $$('[data-coupon]').forEach(function (e) { e.textContent = state.coupon; });
    $$('[data-ret]').forEach(function (e) { e.textContent = tf(t('returnOf'), { n: e.dataset.ret }); });
    $$('.calendar span').forEach(function (e) { e.dataset.label = t('day'); e.textContent = e.dataset.day; });
  }
  function buildStatic() {
    $$('.grid20').forEach(function (g) {
      var lit = +g.dataset.lit, html = '';
      for (var i = 0; i < 20; i++) {
        var on = g.closest('.stat') ? i === 7 : i < lit; // the one who returns sits in the middle of the crowd
        html += '<svg class="' + (on ? 'on' : 'off') + '" style="--i:' + i + ';--j:' + i + '"><use href="#ppl"/></svg>';
      }
      g.innerHTML = html;
    });
    var rows = ['1110101', '1010010', '1110111', '0001010', '1011101', '0100110', '1101011'], q = '';
    rows.forEach(function (r, j) { for (var i = 0; i < 7; i++) if (r[i] === '1') q += '<rect x="' + i + '" y="' + j + '" width="1" height="1"/>'; });
    $('.standcard .qr').innerHTML = q;
    var colors = ['#F4A51C', '#E0565B', '#2BA39A', '#7A5CC9', '#F07B3F', '#1E8C86'];
    $('.names').replaceChildren.apply($('.names'), CONFIG.listNames.map(function (n, i) { var li = el('li', null, n); li.style.cssText = '--i:' + i + ';--c:' + colors[i % colors.length]; return li; }));
    var box = $('.confetti'), conf = ['#F4A51C', '#FBEFD9', '#E0565B', '#25D366', '#7A5CC9'];
    for (var k = 0; k < 36; k++) {
      var c = el('i'), a = Math.random() * Math.PI * 2, d = 18 + Math.random() * 30;
      c.style.cssText = '--x:' + Math.cos(a) * d + 'cqw;--y:' + (Math.sin(a) * d + 14) + 'cqw;--r:' + Math.random() * 720 + 'deg;--dl:' + Math.random() * .15 + 's;background:' + conf[k % conf.length];
      box.append(c);
    }
  }

  // ---------- caption, chapters ----------
  function caption(line, sub, foot) {
    $('#line').textContent = line || ''; $('#sub').textContent = sub || ''; $('#foot').textContent = foot || '';
    var c = $('#caption'); c.classList.remove('swap'); void c.offsetWidth; c.classList.add('swap'); c.lang = document.body.dataset.view === 'story' ? 'hi' : 'en';
  }
  function renderChapters(current) {
    var ol = $('#chapters'), names = t('chapters');
    ol.replaceChildren();
    names.forEach(function (name, act) {
      var shots = SHOTS.map(function (s, i) { return { s: s, i: i }; }).filter(function (x) { return x.s.act === act; });
      if (act === 3) shots = [{ i: SHOTS.length }];
      var li = el('li'), segs = el('div', 'segs');
      li.style.setProperty('--n', Math.max(1, shots.length));
      li.append(el('span', 'lbl', name), segs);
      shots.forEach(function (x) {
        var seg = el('span', 'seg' + (x.i < current ? ' done' : x.i === current ? ' now' : ''));
        if (x.i === current && SHOTS[x.i]) seg.style.setProperty('--dur', SHOTS[x.i].dur + 'ms');
        seg.append(el('i')); segs.append(seg);
      });
      var actNow = current >= SHOTS.length ? 3 : SHOTS[current] ? SHOTS[current].act : -1;
      if (act === actNow) { li.className = 'now'; li.setAttribute('aria-current', 'step'); }
      ol.append(li);
    });
  }

  // ---------- sound ----------
  var sound = { on: true, ctx: null, master: null, music: null, voice: null, timer: 0 };
  function pickVoice() {
    if (!window.speechSynthesis) return null;
    var vs = speechSynthesis.getVoices();
    return vs.find(function (v) { return v.lang === 'hi-IN'; }) || vs.find(function (v) { return /^hi/i.test(v.lang); }) || null;
  }
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = function () { sound.voice = pickVoice(); };
  function startAudio() { // must run inside a tap
    unlockVoice();
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!sound.ctx) {
      var c = sound.ctx = new AC();
      sound.master = c.createGain(); sound.master.gain.value = 0; sound.master.connect(c.destination);
      sound.music = c.createGain(); sound.music.gain.value = 1; sound.music.connect(sound.master);
      [130.81, 196, 261.63].forEach(function (f) { // warm drone, C and G
        var o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.value = 0.22; o.connect(g); g.connect(sound.music); o.start();
      });
    }
    if (sound.ctx.state === 'suspended') sound.ctx.resume();
  }
  function pluck() { // pentatonic notes, one every ~0.9s
    var c = sound.ctx; if (!c || paused || !sound.on) return;
    var scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5], o = c.createOscillator(), g = c.createGain(), now = c.currentTime;
    o.type = 'triangle'; o.frequency.value = scale[Math.floor(Math.random() * scale.length)];
    g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(0.35, now + 0.02); g.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
    o.connect(g); g.connect(sound.music); o.start(now); o.stop(now + 1.7);
  }
  function musicLevel() {
    if (!sound.ctx) return;
    var playing = sound.on && !paused && document.body.dataset.view === 'story';
    sound.master.gain.setTargetAtTime(playing ? 0.06 : 0, sound.ctx.currentTime, 0.3);
    clearInterval(sound.timer); if (playing) sound.timer = setInterval(pluck, 900);
  }
  function duck(down) { if (sound.ctx) sound.music.gain.setTargetAtTime(down ? 0.35 : 1, sound.ctx.currentTime, 0.2); }
  function hush() { voiceRun++; voiceEl.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); duck(false); }
  // plays the pre-recorded Hindi clips for this shot in order; the shop name is the only part the device says
  var voiceEl = new Audio(), voiceRun = 0, SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  function unlockVoice() { voiceEl.src = SILENCE; var pr = voiceEl.play(); if (pr && pr.catch) pr.catch(function () {}); }
  function playClip(src, run) {
    return new Promise(function (res) {
      var guard = setTimeout(end, 15000);
      function end() { clearTimeout(guard); voiceEl.onended = voiceEl.onerror = null; res(); }
      voiceEl.onended = voiceEl.onerror = end;
      voiceEl.src = src;
      var pr = voiceEl.play(); if (pr && pr.catch) pr.catch(end);
    });
  }
  function sayName(text, run) { // device voice for the shop name only
    if (!window.speechSynthesis || !text) return Promise.resolve();
    return new Promise(function (res) {
      var u = new SpeechSynthesisUtterance(text), guard = setTimeout(res, 2000 + text.length * 150);
      u.lang = 'en-IN'; u.onend = u.onerror = function () { clearTimeout(guard); res(); };
      speechSynthesis.speak(u);
    });
  }
  async function speakShot(id) {
    if (!sound.on) return;
    var run = ++voiceRun;
    var list = [].concat(VOICE[cat.id + '|' + id + '|0'] || [], VOICE[cat.id + '|' + id + '|1'] || [], id === 'compare' ? VOICE.foot : []);
    duck(true);
    for (var k = 0; k < list.length && run === voiceRun && sound.on; k++) {
      while (paused && run === voiceRun) await new Promise(function (r) { setTimeout(r, 100); });
      if (run !== voiceRun) break;
      await (typeof list[k] === 'string' ? playClip(list[k], run) : sayName(state[list[k].n === 'shop' ? 'shop' : 'category'], run));
    }
    if (run === voiceRun) duck(false);
  }
  function setSound(on) {
    sound.on = on;
    if (!on) hush();
    var b = $('#sound'); b.setAttribute('aria-pressed', on); b.innerHTML = on ? ICON.soundOn : ICON.soundOff; b.append(el('span', null, on ? t('soundOn') : t('soundOff')));
    musicLevel();
  }

  // ---------- story ----------
  function hold(ms) { // a wait that stops while paused
    var id = runId, left = ms, last = performance.now();
    return new Promise(function (res, rej) {
      (function tick() {
        if (id !== runId) return rej(CANCEL);
        var now = performance.now(); if (!paused) left -= now - last; last = now;
        left <= 0 ? res() : setTimeout(tick, 50);
      })();
    });
  }
  function setShot(i) {
    var s = SHOTS[i];
    stage.dataset.shot = ''; void stage.offsetWidth; stage.dataset.shot = s.id; // restart every animation
    document.body.dataset.act = s.act;
    var lines = STORY[s.id], line = tf(lines[0]), sub = tf(lines[1]);
    var foot = s.id === 'compare' ? STORY.footnote : '';
    caption(line, sub, foot);
    renderChapters(i);
    hush();
    return speakShot(s.id); // the voice reads what the screen shows
  }
  async function playStory() {
    runId++; setPaused(false);
    view('story');
    applyCategory(); paintNames(); paintStoryText();
    musicLevel();
    try {
      for (var i = 0; i < SHOTS.length; i++) {
        var id = runId, said = setShot(i);
        await hold(SHOTS[i].dur);
        await said; // let the voice finish its line before moving on
        if (id !== runId) throw CANCEL;
        while (paused) await hold(100);
      }
      view('join');
    } catch (e) { if (e !== CANCEL) throw e; }
  }
  function setPaused(p) {
    paused = p;
    document.body.classList.toggle('paused', p);
    var b = $('#pause'); b.innerHTML = p ? ICON.play : ICON.pause; b.append(el('span', null, p ? t('play') : t('pause')));
    if (p) { voiceEl.pause(); if (window.speechSynthesis) speechSynthesis.pause(); } else { if (voiceEl.src && voiceEl.src.indexOf('audio/') > -1 && !voiceEl.ended) { var rp = voiceEl.play(); if (rp && rp.catch) rp.catch(function () {}); } if (window.speechSynthesis) speechSynthesis.resume(); }
    musicLevel();
  }

  // ---------- views ----------
  function view(v) {
    document.body.dataset.view = v;
    var panel = $('#panel'); panel.replaceChildren();
    if (v !== 'story') { runId++; hush(); musicLevel(); stage.dataset.shot = v === 'start' ? '' : 'cta'; document.body.dataset.act = v === 'start' ? '' : 3; renderChapters(SHOTS.length); }
    $('#skip').textContent = t('skip');
    if (v === 'start') renderStart(panel);
    if (v === 'join') renderJoin(panel);
    if (v === 'plans') renderPlans(panel);
    if (v === 'done') renderDone(panel);
    if (v !== 'story') window.scrollTo(0, 0);
  }
  function field(id, label, opts) {
    var w = el('div', 'field'), lab = el('label', null, label), inp = el('input'), err = el('p', 'err');
    lab.htmlFor = id; inp.id = id; inp.name = id; inp.type = opts.type || 'text'; inp.value = opts.value || '';
    if (opts.hint) inp.placeholder = opts.hint;
    if (opts.mode) inp.inputMode = opts.mode;
    if (opts.auto) inp.autocomplete = opts.auto;
    inp.maxLength = opts.max || 60;
    err.id = id + '-err'; inp.setAttribute('aria-describedby', err.id);
    inp.addEventListener('input', function () { err.textContent = ''; inp.removeAttribute('aria-invalid'); });
    w.append(lab, inp, err);
    return { wrap: w, input: inp, error: function (m) { err.textContent = m; inp.setAttribute('aria-invalid', 'true'); } };
  }
  function form(fields, label, onSubmit) {
    var f = el('form'); f.noValidate = true; f.style.cssText = 'display:flex;flex-direction:column;gap:14px';
    fields.forEach(function (x) { f.append(x.wrap); });
    var b = el('button', 'btn', label); b.type = 'submit'; f.append(b);
    f.addEventListener('submit', function (e) { e.preventDefault(); onSubmit(); });
    return f;
  }

  function renderStart(panel) {
    caption(t('startTitle'));
    var shop = field('f-shop', t('askShop'), { hint: t('shopHint'), value: state.shop, auto: 'organization' });
    var type = field('f-type', t('askType'), { hint: t('typeHint'), value: state.category, max: 40 });
    shop.input.addEventListener('input', function () { state.shop = L.cleanShopName(shop.input.value) || ''; paintNames(); });
    type.input.addEventListener('input', function () { state.category = (L.cleanShopName(type.input.value) || ''); applyCategory(); paintNames(); });
    panel.append(form([shop, type], t('start'), function () {
      var name = L.cleanShopName(shop.input.value), kind = L.cleanShopName(type.input.value);
      if (!kind) type.error(t('typeError'));
      if (!name) shop.error(t('shopError'));
      if (!name) return shop.input.focus();
      if (!kind) return type.input.focus();
      state.shop = name; state.category = kind; keep('aiqr_shop', name); keep('aiqr_type', kind);
      startAudio();
      playStory();
    }));
    applyCategory(); paintNames();
  }
  function renderJoin(panel) {
    caption(tf(t('formTitle')), t('formSub'));
    var owner = field('f-owner', t('askOwner'), { value: state.owner, auto: 'name' });
    var phone = field('f-phone', t('askPhone'), { type: 'tel', value: state.phone, mode: 'tel', auto: 'tel', max: 20 });
    var city = field('f-city', t('askCity'), { value: state.city, auto: 'address-level2' });
    panel.append(form([owner, phone, city], t('submit'), function () {
      var o = owner.input.value.trim(), p = L.cleanPhone(phone.input.value), c = city.input.value.trim();
      if (!c) city.error(t('cityError'));
      if (!p) phone.error(t('phoneError'));
      if (!o) owner.error(t('ownerError'));
      var bad = !o ? owner : !p ? phone : !c ? city : null;
      if (bad) return bad.input.focus();
      state.owner = o; state.phone = p; state.city = c;
      saveLead();
      view('plans');
    }));
    var again = el('button', 'link', t('replay')); again.type = 'button'; again.onclick = function () { startAudio(); playStory(); }; panel.append(again);
  }
  function renderPlans(panel) {
    caption(tf(t('plansTitle')), t('plansSub'));
    var trial = el('button', 'btn', t('trial')); trial.type = 'button'; trial.onclick = function () { choose('trial'); };
    panel.append(trial, el('p', 'note', t('trialNote')));
    var grid = el('div', 'plans');
    CONFIG.plans.forEach(function (p) {
      var card = el('div', 'plan' + (p.recommended ? ' rec' : ''));
      if (p.recommended) card.append(el('span', 'tag', t('recommended')));
      var head = el('div', 'plan-head'), price = el('span', 'plan-price', rupees(p.price) + ' ');
      price.append(el('small', null, t('perYear'))); head.append(el('span', 'plan-name', p.name), price); card.append(head);
      var ul = el('ul'); p.points.forEach(function (x) { ul.append(el('li', null, x)); }); card.append(ul);
      if (p.video) { var a = el('a', 'video'); a.href = p.video; a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = ICON.video; a.append(el('span', null, t('watch'))); card.append(a); }
      var b = el('button', 'btn' + (p.recommended ? '' : ' quiet'), tf(t('choose'), { plan: p.name })); b.type = 'button'; b.onclick = function () { choose(p.id); };
      card.append(b); grid.append(card);
    });
    panel.append(grid);
    trial.focus({ preventScroll: true });
  }
  function choose(id) {
    state.choice = id;
    saveChoice();
    view('done');
  }
  function renderDone(panel) {
    var p = CONFIG.plans.find(function (x) { return x.id === state.choice; });
    caption(tf(t('doneTitle')), tf(t('doneSub'), { plan: p ? p.name + ', ' + rupees(p.price) + ' ' + t('perYear') : t('trial') }));
    var ol = el('ol', 'steps'); ['next1', 'next2', 'next3'].forEach(function (k) { ol.append(el('li', null, t(k))); });
    var again = el('button', 'link', t('replay')); again.type = 'button'; again.onclick = function () { startAudio(); playStory(); };
    panel.append(ol, again);
  }

  // ---------- saving ----------
  // shortcut: records post to one address and fall back to this phone's storage; replace with the Amuwa CRM API when automations are built.
  function send(record) {
    if (!CONFIG.saveUrl) return Promise.resolve(false);
    return fetch(CONFIG.saveUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(record) })
      .then(function () { return true; }, function () { return false; });
  }
  function keepLocal(record) { try { L.queueLead(localStorage, record); } catch (e) {} }
  function saveLead() {
    var rec = Object.assign({ type: 'lead' }, L.buildLead(state));
    send(rec).then(function (ok) { if (!ok) keepLocal(rec); });
  }
  function saveChoice() {
    var rec = { type: 'choice', phone: state.phone, choice: state.choice, at: new Date().toISOString() };
    send(rec).then(function (ok) { if (!ok) keepLocal(rec); });
  }
  function flushPending() {
    if (!CONFIG.saveUrl) return;
    var list; try { list = L.takePending(localStorage); } catch (e) { return; }
    list.forEach(function (rec) { send(rec).then(function (ok) { if (!ok) keepLocal(rec); }); });
  }

  // ---------- controls ----------
  $('#pause').onclick = function () { setPaused(!paused); };
  $('#skip').onclick = function () { view('join'); };
  $('#sound').onclick = function () { startAudio(); setSound(!sound.on); };
  document.addEventListener('visibilitychange', function () { if (document.hidden && document.body.dataset.view === 'story') setPaused(true); });

  buildStatic();
  setPaused(false); setSound(true);
  flushPending();
  view('start');
})();
