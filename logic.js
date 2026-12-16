// Pure functions, no DOM.
(function () {
  var CODE_CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

  function cleanPhone(raw) {
    var d = String(raw || '').replace(/[\s\-()]/g, '');
    if (d.indexOf('+91') === 0) d = d.slice(3);
    if (!/^\d+$/.test(d)) return null;
    if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
    if (d.length === 11 && d[0] === '0') d = d.slice(1);
    return /^[6-9]\d{9}$/.test(d) ? d : null;
  }
  function cleanShopName(raw) {
    var s = String(raw || '').trim().replace(/\s+/g, ' ');
    if (!s) return null;
    // cut on whole letters so a Hindi conjunct is never split in half
    var letters = typeof Intl !== 'undefined' && Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(s), function (x) { return x.segment; }) : Array.from(s);
    return letters.slice(0, 40).join('').trim();
  }
  function makeCouponCode(prefix, random) {
    var rnd = random || Math.random, out = '';
    for (var i = 0; i < 5; i++) out += CODE_CHARS[Math.floor(rnd() * CODE_CHARS.length)];
    return prefix + '-' + out;
  }
  function fill(template, values) {
    return String(template).replace(/\{(\w+)\}/g, function (m, k) { return k in values ? values[k] : m; });
  }
  // pick the business type whose words appear in what the owner typed; the last entry is the catch-all
  function matchCategory(text, categories) {
    var t = String(text || '').toLowerCase();
    return categories.find(function (c) { return c.match.some(function (w) { return t.indexOf(w.toLowerCase()) !== -1; }); }) || categories[categories.length - 1];
  }
  function buildLead(s) {
    return { shop: s.shop, category: s.category, lang: s.lang, choice: s.choice, owner: s.owner, city: s.city, phone: s.phone, at: new Date().toISOString() };
  }
  function queueLead(storage, lead) {
    var list = JSON.parse(storage.getItem('aiqr_pending') || '[]');
    list.push(lead);
    storage.setItem('aiqr_pending', JSON.stringify(list));
  }
  function takePending(storage) {
    var list = JSON.parse(storage.getItem('aiqr_pending') || '[]');
    storage.removeItem('aiqr_pending');
    return list;
  }

  var api = { matchCategory: matchCategory, cleanPhone: cleanPhone, cleanShopName: cleanShopName, makeCouponCode: makeCouponCode, fill: fill, buildLead: buildLead, queueLead: queueLead, takePending: takePending };
  if (typeof module !== 'undefined') module.exports = api; else globalThis.AIQRLogic = api;
})();
