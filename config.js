// Everything the business may change lives here: business types, story lines, plans, save address.
var CONFIG = {
  plans: [
    { id: 'basic', price: 5000, name: 'Basic', video: '', points: ['AIQR stand for your counter', 'Instant WhatsApp to every customer', 'Saved customer list'] },
    { id: 'growth', price: 10000, name: 'Growth', video: '', recommended: true, points: ['Everything in Basic', 'Gold scratch-card coupons', 'WhatsApp offers to your whole list', 'Unlimited customers'] }
  ],
  coupon: { prefix: 'AIQR', validDays: 30 },
  trialDays: 7,
  customerName: 'Priya',
  listNames: ['Priya', 'Anjali', 'Kiran', 'Meera', 'Rohit', 'Sana'],
  saveUrl: ''
};

// One entry per business type. `match` words are checked against what the owner types (English or Hindi).
// `photo` is a real photo in img/ (leave '' to use the drawn shop). `who` is the Hindi word for their customers.
var CATEGORIES = [
  { id: 'jewellery', match: ['jewel', 'gold', 'diamond', 'ornament', 'sona', 'zever', 'jewellers', 'ज्वेल', 'सोन', 'गहन'], photo: 'img/jewellery', who: 'ग्राहक',
    products: [['Gold necklace', 48500], ['Diamond ring', 62000], ['Jhumka earrings', 18200]], offer: { big: '10% OFF', small: 'on making charges', hi: 'अगली बार मेकिंग चार्ज पर 10% छूट' } },
  { id: 'salon', match: ['salon', 'parlour', 'parlor', 'beauty', 'barber', 'hair', 'makeup', 'nail', 'सैलून', 'पार्लर', 'ब्यूटी'], photo: '', who: 'ग्राहक',
    products: [['Haircut & styling', 650], ['Bridal makeup', 15000], ['Facial', 1200]], offer: { big: 'FREE', small: 'hair spa on next visit', hi: 'अगली बार हेयर स्पा फ़्री' } },
  { id: 'clinic', match: ['clinic', 'doctor', 'dental', 'dentist', 'hospital', 'physio', 'diagnostic', 'skin care', 'क्लिनिक', 'डॉक्टर', 'अस्पताल'], photo: '', who: 'मरीज़',
    products: [['Consultation', 500], ['Dental cleaning', 1500], ['Full body check-up', 2200]], offer: { big: 'FREE', small: 'follow-up check-up', hi: 'फ़ॉलो-अप चेक-अप फ़्री' } },
  { id: 'pharmacy', match: ['pharma', 'medical', 'chemist', 'medicine', 'drug', 'dawa', 'दवा', 'मेडिकल', 'केमिस्ट'], photo: '', who: 'ग्राहक',
    products: [['Monthly BP medicines', 860], ['Vitamin D3', 240], ['Glucose test strips', 1100]], offer: { big: '10% OFF', small: 'on monthly medicines', hi: 'हर महीने की दवाओं पर 10% छूट' } },
  { id: 'clothing', match: ['cloth', 'saree', 'sari', 'boutique', 'fashion', 'garment', 'kapde', 'kurta', 'dress', 'textile', 'apparel', 'lehenga', 'कपड़', 'साड़ी', 'बुटीक'], photo: '', who: 'ग्राहक',
    products: [['Silk saree', 7800], ['Kurta set', 2400], ['Bridal lehenga', 24000]], offer: { big: '15% OFF', small: 'on your next purchase', hi: 'अगली ख़रीद पर 15% छूट' } },
  { id: 'restaurant', match: ['restaurant', 'cafe', 'café', 'hotel', 'dhaba', 'food', 'kitchen', 'biryani', 'pizza', 'tiffin', 'bar', 'रेस्टोरेंट', 'ढाबा', 'होटल', 'कैफ़े'], photo: '', who: 'ग्राहक',
    products: [['Paneer thali', 320], ['Chicken biryani', 380], ['Masala dosa', 140]], offer: { big: 'FREE', small: 'dessert on next visit', hi: 'अगली बार मीठा फ़्री' } },
  { id: 'electronics', match: ['electronic', 'mobile', 'phone', 'computer', 'laptop', 'appliance', 'gadget', 'इलेक्ट्रॉनिक', 'मोबाइल'], photo: '', who: 'ग्राहक',
    products: [['Smartphone', 18999], ['Wireless earbuds', 2499], ['43-inch LED TV', 27990]], offer: { big: 'FREE', small: 'extended warranty', hi: 'मुफ़्त एक्सटेंडेड वारंटी' } },
  { id: 'grocery', match: ['grocery', 'kirana', 'general store', 'supermarket', 'mart', 'provision', 'किराना', 'जनरल स्टोर'], photo: '', who: 'ग्राहक',
    products: [['Basmati rice 5 kg', 640], ['Atta 10 kg', 480], ['Toor dal 2 kg', 340]], offer: { big: '₹100 OFF', small: 'on ₹1,000 shopping', hi: '₹1,000 की ख़रीद पर ₹100 छूट' } },
  { id: 'sweets', match: ['sweet', 'mithai', 'bakery', 'cake', 'halwai', 'confection', 'मिठाई', 'बेकरी', 'हलवाई'], photo: '', who: 'ग्राहक',
    products: [['Kaju katli 1 kg', 1100], ['Birthday cake', 850], ['Motichoor laddoo 1 kg', 520]], offer: { big: 'FREE', small: '250 g sweets on next order', hi: 'अगली बार 250 ग्राम मिठाई फ़्री' } },
  { id: 'gym', match: ['gym', 'fitness', 'yoga', 'workout', 'crossfit', 'जिम', 'योग', 'फ़िटनेस'], photo: '', who: 'मेंबर',
    products: [['Monthly membership', 1800], ['Personal training', 6000], ['Yoga class pack', 2500]], offer: { big: 'FREE', small: '1-week pass for a friend', hi: 'दोस्त के लिए 1 हफ़्ता फ़्री' } },
  { id: 'other', match: [], photo: '', who: 'ग्राहक',
    products: [['Best seller', 1499], ['New arrival', 2299], ['Gift pack', 999]], offer: { big: '10% OFF', small: 'on your next visit', hi: 'अगली बार 10% छूट' } }
];

// The story. Each shot plays for at least `dur` ms, longer if the voice needs it. `act` drives the chapter bar and scene colour.
var SHOTS = [
  { id: 'open', act: 0, dur: 5000 },
  { id: 'busy', act: 0, dur: 6500 },
  { id: 'gone', act: 0, dur: 6000 },
  { id: 'month', act: 0, dur: 5500 },
  { id: 'stat', act: 0, dur: 6500 },
  { id: 'rewind', act: 1, dur: 5000 },
  { id: 'scan', act: 1, dur: 6500 },
  { id: 'wa', act: 1, dur: 7000 },
  { id: 'list', act: 1, dur: 6500 },
  { id: 'back', act: 1, dur: 5500 },
  { id: 'compare', act: 2, dur: 8000 },
  { id: 'cta', act: 2, dur: 4500 }
];

// The story is told in Hindi: these lines are shown and spoken.
var STORY = {
  open: ['नमस्ते, {shop}!', 'आपके यहाँ एक और अच्छा दिन शुरू हुआ।'],
  busy: ['दिन भर {who} आते हैं।', 'पसंद करते हैं, ख़रीदते हैं, ख़ुश होकर जाते हैं।'],
  gone: ['पर जाते ही, वो गायब।', 'न नाम याद, न नंबर पास।'],
  month: ['एक महीना बीत गया।', 'वही {who} दोबारा नहीं आया।'],
  stat: ['20 में से सिर्फ़ 1 वापस आता है।', 'बाक़ी 19 तक पहुँचने का कोई रास्ता नहीं।'],
  rewind: ['अब वही दिन, AIQR के साथ।', 'काउंटर पर एक छोटा-सा QR स्टैंड।'],
  scan: ['{who} QR स्कैन करता है।', '10 सेकंड में आपकी लिस्ट में जुड़ जाता है।'],
  wa: ['तुरंत WhatsApp, {shop} के नाम से।', 'साथ में गोल्ड स्क्रैच कार्ड: {offer}।'],
  list: ['हर {who} आपकी लिस्ट में।', 'नया ऑफ़र? एक टैप में सबको WhatsApp।'],
  back: ['और वो वापस आते हैं।', 'कूपन लेकर, दोस्तों को साथ लेकर।'],
  compare: ['5 गुना ज़्यादा {who} वापस।', 'बिना AIQR: 20 में 1. AIQR के साथ: 20 में 5.'],
  cta: ['{shop} को 5x बढ़ाइए।', '7 दिन बिल्कुल फ़्री शुरू करें।'],
  footnote: 'यह एक उदाहरण है। नतीजे हर दुकान में अलग हो सकते हैं।'
};

// Everything outside the story is in English.
var UI = {
  startTitle: "Your shop's story, in 1 minute.",
  startSub: 'Turn on sound. The story plays in Hindi.',
  askShop: 'Business name', shopHint: 'e.g. Patel Jewellers', shopError: 'Enter your business name',
  askType: 'What does your business sell?', typeHint: 'e.g. Jewellery, Salon, Clothing, Restaurant', typeError: 'Enter your business type',
  start: 'Start the story',
  chapters: ['Problem', 'AIQR', '5x', 'Join'],
  pause: 'Pause', play: 'Play', skip: 'Skip story', replay: 'Watch the story again', soundOn: 'Sound on', soundOff: 'Sound off',
  sale: '+1 sale', bill: 'Bill #1042', customer: 'Customer', phone: 'Phone', unknown: 'not saved', day: 'Day',
  without: 'Without AIQR', withAiqr: 'With AIQR', returnOf: '{n} in 20 return', isBack: '{name} is back', withFriend: '{name} + 1 friend',
  scanJoin: 'Scan to join',
  joinGift: 'Join and get a gift', joinBtn: 'Join',
  newLead: 'New customer: {name}', waMessage: 'Thanks for visiting {shop}, {name}! Here is your gift.',
  gift: 'Welcome gift', valid: 'Valid {days} days',
  listTitle: 'My customers', sendOffer: 'Send festival offer', sent: 'Sent to everyone',
  formTitle: "Let's get {shop} started.", formSub: 'Send your details, then pick a plan.',
  askOwner: 'Your name', ownerError: 'Enter your name',
  askPhone: 'WhatsApp number', phoneError: 'Enter a 10-digit mobile number',
  askCity: 'City', cityError: 'Enter your city', submit: 'Send details',
  plansTitle: '{owner}, pick your plan.', plansSub: 'First 7 days free. Keep it if you like it.',
  trial: 'Try free for 7 days', trialNote: 'No payment now', perYear: '/ year', recommended: 'Most picked', choose: 'Choose {plan}', watch: 'Watch video',
  doneTitle: 'Done, {owner}!', doneSub: 'Your plan: {plan}',
  next1: "You'll get a WhatsApp message", next2: 'We design your QR stand', next3: 'It arrives at your shop'
};

if (typeof module !== 'undefined') module.exports = { CONFIG: CONFIG, CATEGORIES: CATEGORIES, SHOTS: SHOTS, STORY: STORY, UI: UI };
