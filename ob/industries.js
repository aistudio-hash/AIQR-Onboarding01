// Central industry configuration. Display text lives in ob/lang/*.js under 'i.<id>.*'.
// `sf` is the key of the storefront art in img/art/storefronts (see ob/assets.js for fallbacks).
(function (root) {
  function I(id, aliases, extra) { return Object.assign({ id: id, sf: id, aliases: aliases }, extra || {}); }
  var LIST = [
    I('jewellery', ['jewel', 'gold', 'diamond', 'ornament', 'sona', 'zever', 'ज्वेल', 'सोन', 'गहन', 'सराफ'], { photo: 'img/jewellery-1080.jpg' }),
    I('salon', ['salon', 'parlour', 'parlor', 'beauty', 'barber', 'hair', 'makeup', 'spa', 'सैलून', 'पार्लर', 'ब्यूटी']),
    I('cafe', ['cafe', 'café', 'coffee', 'tea', 'कैफ', 'कॅफे', 'चाय']),
    I('restaurant', ['restaurant', 'hotel', 'dhaba', 'food', 'kitchen', 'biryani', 'pizza', 'tiffin', 'रेस्टोरेंट', 'रेस्टॉरंट', 'ढाबा', 'होटल', 'हॉटेल']),
    I('bakery', ['bakery', 'sweet', 'mithai', 'cake', 'halwai', 'confection', 'बेकरी', 'मिठाई', 'हलवाई', 'केक']),
    I('clothing', ['cloth', 'saree', 'sari', 'boutique', 'fashion', 'garment', 'kapde', 'kurta', 'dress', 'textile', 'apparel', 'lehenga', 'कपड़', 'कपडे', 'साड़ी', 'साडी', 'बुटीक']),
    I('healthcare', ['health', 'clinic', 'doctor', 'dental', 'dentist', 'hospital', 'physio', 'diagnostic', 'क्लिनिक', 'डॉक्टर', 'दवाखाना']),
    I('pharmacy', ['pharma', 'medical', 'chemist', 'medicine', 'dawai', 'drug', 'दवा', 'मेडिकल', 'केमिस्ट', 'औषध']),
    I('realestate', ['real estate', 'property', 'broker', 'builder', 'realty', 'flat', 'प्रॉपर्टी', 'जमीन', 'रियल', 'मालमत्ता'], { sf: 'real-estate' }),
    I('automobile', ['auto', 'car', 'bike', 'vehicle', 'showroom', 'garage', 'motor', 'ऑटो', 'गाड़ी', 'गाडी', 'कार']),
    I('carwash', ['car wash', 'carwash', 'detailing', 'car spa', 'car care', 'cleaning', 'कार वॉश', 'कार वाश', 'गाडी धुल', 'डिटेलिंग']),
    I('electronics', ['electronic', 'mobile', 'phone', 'computer', 'laptop', 'appliance', 'gadget', 'tv', 'इलेक्ट्रॉनिक', 'मोबाइल', 'मोबाईल']),
    I('grocery', ['grocery', 'kirana', 'general store', 'supermarket', 'mart', 'provision', 'किराना', 'जनरल स्टोर', 'किराणा']),
    I('education', ['education', 'school', 'coaching', 'class', 'tuition', 'institute', 'academy', 'course', 'शिक्षा', 'कोचिंग', 'क्लास', 'शाळा']),
    I('fitness', ['gym', 'fitness', 'yoga', 'workout', 'crossfit', 'जिम', 'योग', 'फिटनेस']),
    I('other', [])
  ];
  // Appointment / search-demo key per industry id. Only a meaningful match gets its own key; everything else is the neutral one (never salon).
  var APPT = { jewellery: 'jewellery', salon: 'salon', cafe: 'restaurant', restaurant: 'restaurant', healthcare: 'clinic', realestate: 'real-estate', automobile: 'automobile', carwash: 'carwash', bakery: 'cakeshop', fitness: 'fitness', education: 'education' };
  // Owner photograph (img/owners/<key>.webp) shown in chapter 2 'the owner's reality'. Only a genuinely matching scene gets its own key;
  // pharmacy, electronics and unlisted businesses use the neutral reception scene (never a mismatched industry).
  var OWNER = { jewellery: 'jewellery', salon: 'beauty-salon', cafe: 'restaurant-cafe', restaurant: 'restaurant-cafe', bakery: 'cake-shop', clothing: 'clothing', healthcare: 'health-clinic', realestate: 'real-estate', automobile: 'automobile', carwash: 'car-wash', grocery: 'grocery', education: 'education', fitness: 'fitness' };
  // Page 3: the three solutions that fit each business best (letters A-G, see ob/p3.js). All seven stay reachable; these are only marked "best fit".
  var FIT = { jewellery: ['f', 'd', 'b'], salon: ['g', 'c', 'f'], carwash: ['g', 'f', 'c'], clothing: ['c', 'f', 'd'], cafe: ['e', 'f', 'c'], restaurant: ['e', 'f', 'c'], bakery: ['c', 'b', 'f'], healthcare: ['g', 'd', 'b'], pharmacy: ['b', 'd', 'e'], realestate: ['b', 'g', 'e'], automobile: ['g', 'd', 'b'], electronics: ['d', 'b', 'c'], grocery: ['f', 'c', 'e'], education: ['b', 'd', 'g'], fitness: ['g', 'f', 'c'], other: ['a', 'b', 'd'] };
  var api = {
    LIST: LIST,
    fit: function (id) { return FIT[id] || FIT.other; },
    // appointment booking is only shown where the category has its own booking examples
    hasBooking: function (id) { return !!APPT[id]; },
    ownerKey: function (id) { return OWNER[id] || 'other-business'; },
    apptKey: function (id) { return APPT[id] || 'neutral-business'; },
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
