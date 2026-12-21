// Central industry configuration: the ONE place that says what each category is and which assets and demo content it uses.
// Changing the category changes everything that reads from here: storefront image, owner scene, problems, sample products,
// WhatsApp demo, booking types, rewards, website demo. Display text lives in ob/lang/*.js under 'i.<id>.*' (see INDUSTRY_CONFIG.md).
//   id       key used in i18n ('i.<id>.name', '.tag', '.svc1-3', '.chatQ/.chatA', '.agQ/.agA', '.p1-.p7') and in saved drafts
//   sf       storefront image: img/storefronts/<sf>-<light|dark>.webp (+ '-s' small size)
//   owner    owner photograph: img/owners/<owner>.webp (+ '-m' on phones). 'other-business' is the neutral scene.
//   parent   true when sf / owner are borrowed from a related category until a dedicated image is supplied (listed in ASSET_NEEDS)
//   appt     key of the booking examples 'v3.ap.<appt>.1-3' ('neutral-business' when the category has none of its own)
//   fit      the three solution ids (ob/config/solutions.js) that suit this business best; every solution stays reachable
//   core     one of the 18 core categories (the rest are the extended list)
//   aliases  search synonyms (English, Hindi, Marathi)
(function (root) {
  function I(id, aliases, o) { return Object.assign({ id: id, sf: id, owner: 'other-business', parent: false, appt: 'neutral-business', fit: ['profile', 'wabiz', 'loyalty'], core: false, aliases: aliases }, o || {}); }
  var LIST = [
    // ---- 18 core categories (own storefront image for both themes) ----
    I('jewellery', ['jewel', 'gold', 'diamond', 'ornament', 'sona', 'zever', 'ज्वेल', 'सोन', 'गहन', 'सराफ'], { core: true, owner: 'jewellery', appt: 'jewellery', fit: ['catalogue', 'loyalty', 'appointo'] }),
    I('clothing', ['cloth', 'saree', 'sari', 'boutique', 'fashion', 'garment', 'kapde', 'kurta', 'dress', 'textile', 'apparel', 'lehenga', 'कपड़', 'कपडे', 'साड़ी', 'साडी', 'बुटीक'], { core: true, owner: 'clothing', fit: ['catalogue', 'coupons', 'social'] }),
    I('salon', ['salon', 'parlour', 'parlor', 'beauty', 'barber', 'hair', 'makeup', 'spa', 'सैलून', 'पार्लर', 'ब्यूटी'], { core: true, owner: 'beauty-salon', appt: 'salon', fit: ['appointo', 'spin', 'social'] }),
    I('restaurant', ['restaurant', 'dhaba', 'food', 'kitchen', 'biryani', 'pizza', 'tiffin', 'menu', 'रेस्टोरेंट', 'रेस्टॉरंट', 'ढाबा'], { core: true, owner: 'restaurant-cafe', appt: 'restaurant', fit: ['catalogue', 'wabiz', 'scratch'] }),
    I('cafe', ['cafe', 'café', 'coffee', 'tea', 'कैफ', 'कॅफे', 'चाय'], { core: true, owner: 'restaurant-cafe', appt: 'restaurant', fit: ['catalogue', 'loyalty', 'spin'] }),
    I('bakery', ['bakery', 'cake', 'pastry', 'bread', 'confection', 'बेकरी', 'केक'], { core: true, owner: 'cake-shop', appt: 'cakeshop', fit: ['catalogue', 'wabiz', 'coupons'] }),
    I('sweets', ['sweet', 'mithai', 'halwai', 'namkeen', 'ladoo', 'मिठाई', 'हलवाई', 'मिठाईवाला'], { core: true, owner: 'cake-shop', appt: 'cakeshop', fit: ['catalogue', 'wabiz', 'coupons'] }),
    I('grocery', ['grocery', 'kirana', 'general store', 'supermarket', 'mart', 'provision', 'किराना', 'जनरल स्टोर', 'किराणा'], { core: true, owner: 'grocery', fit: ['wabiz', 'coupons', 'loyalty'] }),
    I('healthcare', ['health', 'clinic', 'doctor', 'hospital', 'physio', 'diagnostic', 'क्लिनिक', 'डॉक्टर', 'दवाखाना'], { core: true, owner: 'health-clinic', appt: 'clinic', fit: ['appointo', 'location', 'wabiz'] }),
    I('pharmacy', ['pharma', 'medical', 'chemist', 'medicine', 'dawai', 'drug', 'दवा', 'मेडिकल', 'केमिस्ट', 'औषध'], { core: true, fit: ['wabiz', 'catalogue', 'loyalty'] }),
    I('realestate', ['real estate', 'property', 'broker', 'builder', 'realty', 'flat', 'प्रॉपर्टी', 'जमीन', 'रियल', 'मालमत्ता'], { core: true, owner: 'real-estate', appt: 'real-estate', fit: ['catalogue', 'appointo', 'crm'] }),
    I('education', ['education', 'school', 'coaching', 'class', 'tuition', 'institute', 'academy', 'course', 'training', 'शिक्षा', 'कोचिंग', 'क्लास', 'शाळा'], { core: true, owner: 'education', appt: 'education', fit: ['catalogue', 'appointo', 'crm'] }),
    I('fitness', ['gym', 'fitness', 'yoga', 'workout', 'crossfit', 'जिम', 'योग', 'फिटनेस'], { core: true, owner: 'fitness', appt: 'fitness', fit: ['appointo', 'loyalty', 'social'] }),
    I('automobile', ['auto', 'car', 'bike', 'vehicle', 'showroom', 'garage', 'motor', 'ऑटो', 'गाड़ी', 'गाडी', 'कार'], { core: true, owner: 'automobile', appt: 'automobile', fit: ['catalogue', 'appointo', 'crm'] }),
    I('electronics', ['electronic', 'mobile', 'phone', 'computer', 'laptop', 'appliance', 'gadget', 'tv', 'इलेक्ट्रॉनिक', 'मोबाइल', 'मोबाईल'], { core: true, fit: ['catalogue', 'wabiz', 'coupons'] }),
    I('hardware', ['hardware', 'tools', 'paint', 'plumbing', 'electrical', 'cement', 'pipes', 'हार्डवेयर', 'औजार', 'रंग'], { core: true, fit: ['catalogue', 'wabiz', 'crm'] }),
    I('footwear', ['footwear', 'shoe', 'shoes', 'sandal', 'chappal', 'sneaker', 'जूते', 'चप्पल', 'पादत्राणे'], { core: true, fit: ['catalogue', 'coupons', 'social'] }),
    I('creative', ['creative', 'studio', 'agency', 'design', 'photography', 'photo', 'video', 'branding', 'marketing', 'स्टूडियो', 'एजेंसी'], { core: true, fit: ['website', 'social', 'crm'] }),
    // ---- extended categories: no image of their own yet, they borrow a related one (parent: true) and are listed in ASSET_NEEDS ----
    I('carwash', ['car wash', 'carwash', 'detailing', 'car spa', 'car care', 'कार वॉश', 'कार वाश', 'डिटेलिंग'], { sf: 'automobile', parent: true, owner: 'car-wash', appt: 'carwash', fit: ['appointo', 'loyalty', 'social'] }),
    I('dental', ['dental', 'dentist', 'teeth', 'orthodont', 'दांत', 'दंत', 'डेंटल'], { sf: 'healthcare', parent: true, owner: 'health-clinic', appt: 'clinic', fit: ['appointo', 'location', 'wabiz'] }),
    I('optical', ['optical', 'optician', 'eyewear', 'spectacles', 'glasses', 'lens', 'चश्मा', 'ऑप्टिकल'], { sf: 'pharmacy', parent: true, fit: ['catalogue', 'appointo', 'loyalty'] }),
    I('hotel', ['hotel', 'hospitality', 'resort', 'lodge', 'stay', 'guest house', 'homestay', 'होटल', 'हॉटेल', 'रिसॉर्ट'], { sf: 'restaurant', parent: true, fit: ['catalogue', 'wabiz', 'location'] }),
    I('furniture', ['furniture', 'home decor', 'decor', 'sofa', 'interior', 'mattress', 'फर्नीचर', 'सजावट'], { sf: 'creative', parent: true, fit: ['catalogue', 'wabiz', 'website'] }),
    I('travel', ['travel', 'tours', 'tour', 'agency', 'tickets', 'holiday', 'visa', 'ट्रैवल', 'टूर', 'पर्यटन'], { sf: 'creative', parent: true, fit: ['catalogue', 'wabiz', 'crm'] }),
    I('events', ['event', 'wedding planner', 'decorator', 'catering', 'party', 'planner', 'इवेंट', 'शादी', 'कार्यक्रम'], { sf: 'creative', parent: true, fit: ['catalogue', 'appointo', 'social'] }),
    I('pets', ['pet', 'pets', 'dog', 'cat', 'vet', 'aquarium', 'पेट', 'कुत्ता', 'पाळीव'], { sf: 'grocery', parent: true, fit: ['catalogue', 'wabiz', 'loyalty'] }),
    I('repair', ['repair', 'service centre', 'service center', 'maintenance', 'mechanic', 'technician', 'रिपेयर', 'मरम्मत', 'दुरुस्ती'], { sf: 'hardware', parent: true, fit: ['appointo', 'wabiz', 'crm'] }),
    I('professional', ['professional', 'consultant', 'lawyer', 'advocate', 'accountant', 'ca ', 'architect', 'insurance', 'सलाहकार', 'वकील'], { sf: 'creative', parent: true, fit: ['appointo', 'website', 'crm'] }),
    I('other', ['other', 'else', 'different', 'अन्य', 'इतर'], { sf: 'creative', parent: true, fit: ['profile', 'wabiz', 'loyalty'] })
  ];
  // Images still needed for the extended categories (the report in docs/ASSET_REPORT.md is generated from this).
  var ASSET_NEEDS = LIST.filter(function (i) { return i.parent; }).map(function (i) { return { id: i.id, storefrontBorrowedFrom: i.sf, ownerSceneUsed: i.owner }; });
  var api = {
    LIST: LIST, ASSET_NEEDS: ASSET_NEEDS,
    CORE: LIST.filter(function (i) { return i.core; }),
    byId: function (id) { return LIST.find(function (i) { return i.id === id; }) || null; },
    fit: function (id) { return (api.byId(id) || api.byId('other')).fit; },
    ownerKey: function (id) { return (api.byId(id) || api.byId('other')).owner; },
    apptKey: function (id) { return (api.byId(id) || api.byId('other')).appt; },
    hasBooking: function (id) { return api.apptKey(id) !== 'neutral-business'; },
    // storefront file base for a category: img/storefronts/<base>-<theme>.webp
    storefrontKey: function (id) { return (api.byId(id) || api.byId('other')).sf; },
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
