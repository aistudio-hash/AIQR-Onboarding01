// Pure helpers shared by the onboarding (no DOM): shop-name cleaning and the on-device request queue.
(function () {
  function cleanShopName(raw) {
    var s = String(raw || '').trim().replace(/\s+/g, ' ');
    if (!s) return null;
    // cut on whole letters so a Hindi conjunct is never split in half
    var letters = typeof Intl !== 'undefined' && Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(s), function (x) { return x.segment; }) : Array.from(s);
    return letters.slice(0, 40).join('').trim();
  }
  // requests that could not be delivered stay on this device (localStorage key aiqr_pending) until they can be retried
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

  var api = { cleanShopName: cleanShopName, queueLead: queueLead, takePending: takePending };
  if (typeof module !== 'undefined') module.exports = api; else globalThis.AIQRLogic = api;
})();
