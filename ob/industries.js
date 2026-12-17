// Central industry configuration. Display text lives in ob/lang/*.js under 'i.<id>.*'.
// `sf` is the key of the storefront art in img/art/storefronts (see ob/assets.js for fallbacks). `roi` holds illustrative starting values only.
(function (root) {
  function I(id, aliases, roi, extra) { return Object.assign({ id: id, sf: id, aliases: aliases, roi: roi }, extra || {}); }
  // roi: [daily footfall, working days, avg purchase ₹, repeat %, gross margin %, monthly reward ₹, monthly promo ₹]
  var R = function (a) { return { footfall: a[0], days: a[1], value: a[2], repeat: a[3], margin: a[4], reward: a[5], promo: a[6] }; };
  var LIST = [
    I('jewellery', ['jewel', 'gold', 'diamond', 'ornament', 'sona', 'zever', 'ज्वेल', 'सोन', 'गहन', 'सराफ'], R([15, 26, 18000, 1, 12, 1500, 2000]), { photo: 'img/jewellery-1080.jpg' }),
    I('salon', ['salon', 'parlour', 'parlor', 'beauty', 'barber', 'hair', 'makeup', 'spa', 'सैलून', 'पार्लर', 'ब्यूटी'], R([25, 28, 900, 3, 55, 1200, 1500])),
    I('cafe', ['cafe', 'café', 'coffee', 'tea', 'कैफ', 'कॅफे', 'चाय'], R([80, 30, 250, 3, 60, 1500, 1500])),
    I('restaurant', ['restaurant', 'hotel', 'dhaba', 'food', 'kitchen', 'biryani', 'pizza', 'tiffin', 'रेस्टोरेंट', 'रेस्टॉरंट', 'ढाबा', 'होटल', 'हॉटेल'], R([120, 30, 450, 2, 55, 3000, 3000])),
    I('bakery', ['bakery', 'sweet', 'mithai', 'cake', 'halwai', 'confection', 'बेकरी', 'मिठाई', 'हलवाई', 'केक'], R([60, 30, 350, 3, 40, 1500, 1500])),
    I('clothing', ['cloth', 'saree', 'sari', 'boutique', 'fashion', 'garment', 'kapde', 'kurta', 'dress', 'textile', 'apparel', 'lehenga', 'कपड़', 'कपडे', 'साड़ी', 'साडी', 'बुटीक'], R([30, 28, 2200, 2, 35, 2500, 2500])),
    I('healthcare', ['health', 'clinic', 'doctor', 'dental', 'dentist', 'hospital', 'physio', 'diagnostic', 'क्लिनिक', 'डॉक्टर', 'दवाखाना'], R([20, 26, 700, 3, 60, 800, 1000])),
    I('pharmacy', ['pharma', 'medical', 'chemist', 'medicine', 'dawai', 'drug', 'दवा', 'मेडिकल', 'केमिस्ट', 'औषध'], R([40, 30, 450, 3, 22, 800, 1000])),
    I('realestate', ['real estate', 'property', 'broker', 'builder', 'realty', 'flat', 'प्रॉपर्टी', 'जमीन', 'रियल', 'मालमत्ता'], R([4, 26, 40000, 1, 15, 3000, 4000]), { sf: 'real-estate' }),
    I('automobile', ['auto', 'car', 'bike', 'vehicle', 'showroom', 'garage', 'motor', 'ऑटो', 'गाड़ी', 'गाडी', 'कार'], R([5, 26, 25000, 1, 10, 2000, 3000])),
    I('electronics', ['electronic', 'mobile', 'phone', 'computer', 'laptop', 'appliance', 'gadget', 'tv', 'इलेक्ट्रॉनिक', 'मोबाइल', 'मोबाईल'], R([30, 28, 6000, 1, 15, 2500, 3000])),
    I('grocery', ['grocery', 'kirana', 'general store', 'supermarket', 'mart', 'provision', 'किराना', 'जनरल स्टोर', 'किराणा'], R([150, 30, 450, 2, 12, 2500, 2000])),
    I('education', ['education', 'school', 'coaching', 'class', 'tuition', 'institute', 'academy', 'course', 'शिक्षा', 'कोचिंग', 'क्लास', 'शाळा'], R([6, 26, 8000, 2, 50, 2000, 3000])),
    I('fitness', ['gym', 'fitness', 'yoga', 'workout', 'crossfit', 'जिम', 'योग', 'फिटनेस'], R([15, 28, 2000, 3, 60, 1500, 2000])),
    I('other', [], R([20, 26, 1000, 2, 30, 1000, 1500]))
  ];
  var api = {
    LIST: LIST,
    byId: function (id) { return LIST.find(function (i) { return i.id === id; }) || null; },
    // matches what the owner typed against the translated name, the id and the aliases
    search: function (q, nameOf) {
      var t = String(q || '').trim().toLowerCase();
      if (!t) return LIST.slice();
      return LIST.filter(function (i) {
        return [nameOf(i.id), i.id].concat(i.aliases).some(function (w) { return String(w).toLowerCase().indexOf(t) !== -1; });
      });
    }
  };
  if (typeof module !== 'undefined') module.exports = api; else (root.AIQR = root.AIQR || {}).industries = api;
})(typeof window !== 'undefined' ? window : globalThis);
