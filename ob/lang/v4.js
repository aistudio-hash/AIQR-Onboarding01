// Amuwa AIQR V4: strings added for the nine-step flow. Loaded after en.js; A.t looks here first (see ob/core/state.js).
// English is complete. The other languages carry the headline, navigation and step titles; the rest falls back to English
// until native review adds them (tracked in docs/ASSET_REPORT.md and INTEGRATION_HANDOVER.md).
(function () {
  var A = window.AIQR; A.strings4 = A.strings4 || {};
  var en = {
    // ---- shell ----
    'hdr.step': 'Step {n} of {total}', 'hdr.stepHint': 'Tap a number to revisit a step',
    'st.1': 'Introduction', 'st.2': 'Business type', 'st.3': 'Your business', 'st.4': 'Challenges', 'st.5': 'Solutions', 'st.6': 'Compare', 'st.7': 'Plans', 'st.8': 'Get started', 'st.9': 'Done',
    // ---- 1 intro ----
    'in.h1': 'Your Business Deserves a Smarter Digital Experience.', 'in.cta': 'Let\u2019s Get Started',
    'qr.alt': 'Illustrative AIQR code. It is a design sample and does not open anything.',
    // ---- 2 category ----
    'cat.h1': 'What kind of business do you run?', 'cat.lede': 'Pick the closest match. Everything that follows adapts to it, and you can change it any time.',
    'cat.search': 'Search business types', 'cat.searchPh': 'Try \u201Csalon\u201D, \u201Cbakery\u201D or \u201Cclinic\u201D', 'cat.core': 'Popular businesses', 'cat.more': 'More businesses', 'cat.found': '{n} found',
    // ---- 3 setup ----
    'set.h1': 'Tell us about your business', 'set.lede': 'We use these details to personalise every demo that follows. Nothing is sent anywhere yet.',
    'set.city': 'City or town', 'set.cityPh': 'e.g. Pune', 'set.sfAria': 'Live preview of your storefront', 'set.preview': 'Live preview', 'set.items': 'Your top three products or services', 'set.itemsAria': 'Your top three products or services, optional',
    'set.item': 'Product or service {n}', 'set.itemsHint': 'Optional. They appear in the catalogue, chat and booking demos. We suggest samples if you leave them empty.',
    // ---- 4 problems ----
    'pr.h1': 'Where could your business be losing customers?', 'pr.lede': 'Tap any card to see what it looks like day to day. You do not need to open them all.',
    'pr.cue': 'Tap to see', 'pr.eg': 'A familiar moment', 'pr.im': 'Business impact:', 'pr.fix': 'See how AIQR helps', 'pr.nextOne': 'Next challenge', 'pr.cta': 'See the solutions',
    'pr.photoAlt': 'The owner of a {industry} business at work',
    'pr.lost.t': 'Lost enquiries', 'pr.lost.x': 'Customers message {shop} on several apps and a few get lost in the scroll. By the time someone replies, the customer has often moved on.', 'pr.lost.i': 'Every unanswered enquiry is a sale that may go to someone else.',
    'pr.late.t': 'Missed calls', 'pr.late.x': 'Calls arrive while the team is serving someone else, or after closing time. The customer rarely calls back and tries the next shop instead.', 'pr.late.i': 'Missed calls are missed customers, mostly at your busiest times.',
    'pr.social.t': 'Likes, no visits', 'pr.social.x': 'Posts for {shop} collect views and likes, but there is no simple path from the post to a visit, a message or a booking.', 'pr.social.i': 'Attention without a next step rarely turns into customers.',
    'pr.find.t': 'Hard to find', 'pr.find.x': 'When someone nearby searches for what {shop} offers, your details may be missing, outdated or buried under other results.', 'pr.find.i': 'Customers who cannot find you simply choose what they can find.',
    'pr.return.t': 'No repeat visits', 'pr.return.x': 'A happy customer leaves, and there is no gentle way to bring them back: no offer, no reminder and no reason to remember {shop} next week.', 'pr.return.i': 'Winning a returning customer usually costs less than finding a new one.',
    'pr.where.t': 'Unclear directions', 'pr.where.x': 'New customers struggle to reach {shop} in {city}. Landmark-based directions over the phone take time and often go wrong.', 'pr.where.i': 'A confused customer on the way is a customer who may turn back.',
    // ---- 5 solutions ----
    'sol.h1': 'One smart QR. Everything your customers need.', 'sol.lede': 'Tap a card to see what it does for {shop}, then try it on the phone. Availability depends on the plan you choose.',
    'sol.cta': 'Compare old and new', 'sol.tab': 'Solutions', 'ph.tab': 'Phone', 'sol.fit': 'Suits your business', 'sol.inYours': 'In your business:', 'sol.illus': 'Illustrative preview, not real data.', 'sol.try': 'Try on phone',
    'sol.g.find': 'Get found', 'sol.g.talk': 'Talk to customers', 'sol.g.reward': 'Reward and understand', 'sol.g.grow': 'Grow with Amuwa',
    'sol.avail.all': 'Included in every plan.', 'sol.avail.some': 'Included in: {plans}.', 'sol.avail.vals': '{label}: {list}',
    'sol.profile.t': 'Smart QR profile', 'sol.profile.b': 'One scan opens your business.', 'sol.profile.d': 'A single QR opens a mobile page with your name, offers, location and every way to contact you. Print it once and keep the page up to date from one place.', 'sol.profile.u': 'Customers scan once at {shop} and see {svc1}, {svc2} and how to reach you.',
    'sol.catalogue.t': 'Digital catalogue', 'sol.catalogue.b': 'Show what you offer.', 'sol.catalogue.d': 'Your products or services in a clean mobile list that you can update at any time. Customers can start an enquiry straight from an item.', 'sol.catalogue.u': '{svc1}, {svc2} and {svc3} are listed with a one-tap enquiry button.',
    'sol.location.t': 'Google location', 'sol.location.b': 'Directions in one tap.', 'sol.location.d': 'A button that opens your Google Maps location, so customers reach you without describing landmarks over the phone.', 'sol.location.u': 'New customers find {shop} in {city} without calling for directions.',
    'sol.social.t': 'Social links', 'sol.social.b': 'All profiles in one place.', 'sol.social.d': 'Instagram, Facebook, YouTube and other profiles linked from the same page, so a customer can follow you right after a visit.', 'sol.social.u': 'A happy customer at {shop} follows you before they leave.',
    'sol.wabiz.t': 'WhatsApp Business API', 'sol.wabiz.b': 'Chat where customers already are.', 'sol.wabiz.d': 'Customers start a WhatsApp conversation from your QR. The official WhatsApp Business API supports replies, broadcasts and follow-ups, subject to WhatsApp\u2019s own rules and your plan\u2019s message limit.', 'sol.wabiz.u': 'A customer asks about {svc1} and the conversation starts on WhatsApp.',
    'sol.agent.t': '24/7 AI Sales Agent', 'sol.agent.b': 'Answers outside working hours.', 'sol.agent.d': 'An AI agent that answers common questions about your business at any hour and hands over to your team when needed. Available on the Enterprise plan. Answers depend on the information you provide.', 'sol.agent.u': 'A late-evening question about {svc1} gets an answer without waiting for the morning.',
    'sol.webtara.t': 'WebTara', 'sol.webtara.b': 'A helper on your pages.', 'sol.webtara.d': 'WebTara greets visitors on your website, answers common questions and collects enquiries for your team. Available on the Startup and Enterprise plans.', 'sol.webtara.u': 'A visitor to the {shop} website asks about {svc2} and leaves their details.',
    'sol.appointo.t': 'Appointo bookings', 'sol.appointo.b': 'Let customers book a slot.', 'sol.appointo.d': 'Customers pick a service, a day and a time. Your team sees the request and confirms it. Available on the Startup and Enterprise plans.', 'sol.appointo.u': 'Customers request \u201C{b1}\u201D at {shop} without a phone call.',
    'sol.coupons.t': 'Coupons', 'sol.coupons.b': 'A reason to come in.', 'sol.coupons.d': 'Create an offer that customers can claim from the QR page and show at the counter.', 'sol.coupons.u': 'A first-time visitor to {shop} claims an offer on {svc1}.',
    'sol.spin.t': 'Spin the Wheel', 'sol.spin.b': 'Make a visit playful.', 'sol.spin.d': 'Customers spin a wheel for a small reward that you set. Prizes and rules are yours to decide.', 'sol.spin.u': 'Customers at {shop} spin for a small reward and remember the visit.',
    'sol.scratch.t': 'Scratch cards', 'sol.scratch.b': 'A little surprise.', 'sol.scratch.d': 'A digital scratch card with a reward you choose. Simple to run and easy to share.', 'sol.scratch.u': 'A scratch card on {svc2} gives customers a reason to return to {shop}.',
    'sol.loyalty.t': 'Loyalty points', 'sol.loyalty.b': 'Reward repeat visits.', 'sol.loyalty.d': 'Customers collect points or stamps on each visit and unlock a reward you define.', 'sol.loyalty.u': 'A regular at {shop} collects stamps and works towards a reward.',
    'sol.crm.t': 'CRM and dashboard', 'sol.crm.b': 'See who your customers are.', 'sol.crm.d': 'Keep customers, enquiries and campaigns in one dashboard so follow-ups do not depend on memory or paper. Available on the Startup and Enterprise plans.', 'sol.crm.u': 'The team at {shop} sees every enquiry and who is due a follow-up.',
    'sol.crm.k1': 'Customers', 'sol.crm.k2': 'QR scans', 'sol.crm.k3': 'Rewards claimed', 'sol.crm.bars': 'Illustrative bar chart of weekly scans',
    'sol.meta.t': 'Meta verification help', 'sol.meta.b': 'Guidance, not a guarantee.', 'sol.meta.d': 'Amuwa guides you through the steps and documents Meta asks for when verifying a business for WhatsApp. The decision is Meta\u2019s alone, so approval is subject to eligibility and cannot be promised.', 'sol.meta.u': 'We guide {shop} through the verification steps. Meta decides the outcome.',
    'sol.meta.s1': 'Share your business details', 'sol.meta.s2': 'Amuwa guides the submission', 'sol.meta.s3': 'Meta reviews and decides', 'sol.meta.note': 'Subject to eligibility and Meta\u2019s approval.',
    'sol.smm.t': 'Social media and Meta Ads', 'sol.smm.b': 'Posts and ads, handled.', 'sol.smm.d': 'Amuwa can help plan social posts and Meta Ads that lead people to your QR page, your WhatsApp or your location. Results depend on many factors and are not guaranteed.', 'sol.smm.u': 'Ads for {shop} point to the QR page, where a customer can message or visit.',
    'sol.smm.f1': 'Posts and ads', 'sol.smm.f2': 'Your QR page', 'sol.smm.f3': 'WhatsApp chat', 'sol.smm.note': 'Services are quoted separately. Results are not guaranteed.',
    'sol.website.t': 'Website with SEO, AEO and GEO', 'sol.website.b': 'A site that is easy to find.', 'sol.website.d': 'A website with pages structured for search engines (SEO), for answer engines (AEO) and for generative AI search (GEO). Good structure helps, but rankings and AI citations cannot be guaranteed. Available on the Enterprise plan.', 'sol.website.u': 'The {shop} website lists {svc1} and {svc2} with clear answers about {city}.',
    // ---- 6 compare ----
    'cmp6.h1': 'The old way and the smart way', 'cmp6.lede': 'The same customer, the same shop. Only the connection changes.', 'cmp6.old': 'Traditional', 'cmp6.new': 'Smart AIQR', 'cmp6.cta': 'See plans',
    'cmp6.o1': 'Printed cards that go out of date', 'cmp6.o2': 'The same questions asked again and again', 'cmp6.o3': 'Enquiries handled by hand', 'cmp6.o4': 'Links scattered across apps', 'cmp6.o5': 'Little follow-up after a visit',
    'cmp6.n1': 'One QR that always shows the latest', 'cmp6.n2': 'A catalogue with answers built in', 'cmp6.n3': 'WhatsApp conversations from one tap', 'cmp6.n4': 'Rewards that bring customers back', 'cmp6.n5': 'One connected business profile', 'cmp6.n6': 'Tools to follow up with customers',
    'scan.h': 'See what a scan does', 'scan.d': 'Press the button to scan the sample QR and open the demo profile of your business.', 'scan.btn': 'Scan QR', 'scan.busy': 'Scanning\u2026', 'scan.ok': 'Recognised. Opening the profile\u2026',
    'scan.open': 'This is what customers see after scanning {shop}.', 'scan.note': 'Demo only. The QR is an illustration and does not link anywhere.', 'scan.photoAlt': 'A customer scanning a QR code at a shop counter',
    // ---- 7 plans ----
    'pl.h1': 'Choose the plan that fits', 'plans.lede': 'Prices are per year. Only the Basic plan has a free trial. Check the table below for exactly what each plan includes.',
    'n4.vid.t': 'See AIQR in Action',
    // ---- 8 form / 9 done ----
    'form.h1.trial': 'Start your free trial', 'form.h1.sub': 'Subscribe', 'form.lede': 'Share a few details so the Amuwa team can set things up. Nothing is charged or activated by this form.',
    'dn.trial': 'Trial request received', 'dn.price': 'Plan request received', 'dn.next': 'What happens next', 'dn.local': 'This is a demo build. Your details stay on this device until the Amuwa team connects the request service.',
    // ---- phone ----
    'ph.aria': 'Customer phone demo', 'ph.screen': 'Phone screen', 'ph.scan': 'Scan result', 'ph.foot': 'Powered by Amuwa AIQR', 'ph.h': 'Try Your Customer\u2019s Experience', 'ph.hint': 'Tap any feature to see how it works.',
    'ph.f.catalogue': 'Catalogue', 'ph.f.whatsapp': 'WhatsApp', 'ph.f.call': 'Call Now', 'ph.f.directions': 'Directions', 'ph.f.social': 'Social', 'ph.f.feedback': 'Feedback', 'ph.f.coupon': 'Coupon',
    'ph.f.spin': 'Spin the Wheel', 'ph.f.scratch': 'Scratch Card', 'ph.f.loyalty': 'Loyalty', 'ph.f.booking': 'Book a Slot', 'ph.f.website': 'Website', 'ph.f.agent': 'AI Agent',
    'ph.online': 'Online (demo)', 'ph.msgPh': 'Type a message', 'ph.send': 'Send', 'ph.q.price': 'Price of {svc}?', 'ph.q.hours': 'What are your hours?', 'ph.q.book': 'Can I book a visit?',
    'ph.enq': 'Hi, I would like to know more about {svc}.', 'ph.enquire': 'Enquire', 'ph.cat.note': 'Your products or services, as customers would see them.', 'ph.cat.sample': 'Sample entry',
    'ph.wa.enq': 'Hello! Thanks for asking about this. Our team at {shop} will reply shortly. (Simulated)', 'ph.wa.price': 'Prices depend on the exact choice. Tell us what you need and the team will share details. (Simulated)',
    'ph.wa.hours': 'Opening hours are shown on our page. The team can confirm for today. (Simulated)', 'ph.wa.book': 'Happy to note a visit request. Please share a day and time. (Simulated)', 'ph.wa.generic': 'Thanks for your message. A team member at {shop} will get back to you. (Simulated)',
    'ph.agent.name': 'AIQR Assistant', 'ph.agent.status': 'AI agent (demo)', 'ph.ag.hello': 'Hi! I am the assistant for {shop}. Ask me anything about the business.',
    'ph.ag.price': 'I can share the listed details. For exact pricing I will pass your question to the team. (Simulated)', 'ph.ag.hours': 'Our hours are on the business page. I can also pass a message to the team. (Simulated)',
    'ph.ag.book': 'I can start a booking request. What day suits you? (Simulated)', 'ph.ag.generic': 'Good question. I will answer from the business details, or hand over to a team member. (Simulated)',
    'ph.call.note': 'Simulated call. No real number is dialled.', 'ph.call.ringing': 'Ringing\u2026', 'ph.call.connected': 'Connected', 'ph.call.ended': 'Call ended', 'ph.call.end': 'End call', 'ph.call.again': 'Call again',
    'ph.dir.note': 'Simulated map. It does not open Google Maps in this demo.', 'ph.dir.alt': 'Illustrative map showing a route to the business', 'ph.dir.go': 'Get directions', 'ph.dir.started': 'Route shown', 'ph.dir.eta': 'About 8 minutes away (illustrative)',
    'ph.soc.note': 'Illustrative profiles. Nothing is followed.', 'ph.soc.follow': 'Follow', 'ph.soc.following': 'Following',
    'ph.fb.note': 'Feedback is not sent in this demo.', 'ph.fb.q': 'How was your visit to {shop}?', 'ph.fb.rate': 'Rating', 'ph.fb.stars': '{n} stars', 'ph.fb.ph': 'Tell us more (optional)', 'ph.fb.send': 'Send feedback', 'ph.fb.pick': 'Please pick a rating first.', 'ph.fb.thanks': 'Thank you! {shop} would see this feedback. (Demo, nothing sent.)',
    'ph.cpn.t': 'Welcome offer', 'ph.cpn.claim': 'Claim coupon', 'ph.cpn.claimed': 'Claimed (demo)',
    'ph.scr.hint': 'Scratch the card or press Reveal.', 'ph.loy.t': 'Loyalty card', 'ph.loy.add': 'Add a visit', 'ph.loy.of': '{n} of {total} stamps', 'ph.loy.left': '{n} more visits to unlock the reward.', 'ph.loy.done': 'Reward unlocked!', 'ph.loy.unlocked': 'Reward unlocked',
    'ph.bk.note': 'Simulated booking. Nothing is reserved.', 'ph.bk.service': 'Service', 'ph.bk.day': 'Day', 'ph.bk.time': 'Time', 'ph.bk.go': 'Request this slot', 'ph.bk.pickTime': 'Please pick a time first.', 'ph.bk.ok': 'Request noted (demo only)', 'ph.bk.demo': 'Demo',
    'ph.web.note': 'A sample website page for your business.', 'ph.web.home': 'Home', 'ph.web.services': 'Services', 'ph.web.contact': 'Contact', 'ph.web.hours': 'Hours shown here', 'ph.web.noContact': 'Contact details appear here once you add them.'
  };

  // ---- the thirteen industries that have no entry in en.js (English only until reviewed) ----
  function ind(id, name, tag, svc, chatQ, chatA, agQ, agA, p) {
    en['i.' + id + '.name'] = name; en['i.' + id + '.tag'] = tag;
    svc.forEach(function (x, i) { en['i.' + id + '.svc' + (i + 1)] = x; });
    en['i.' + id + '.chatQ'] = chatQ; en['i.' + id + '.chatA'] = chatA; en['i.' + id + '.agQ'] = agQ; en['i.' + id + '.agA'] = agA;
    p.forEach(function (x, i) { en['i.' + id + '.p' + (i + 1)] = x; });
  }
  ind('sweets', 'Sweet shop', 'Fresh sweets for every celebration.', ['Mithai boxes', 'Festival hampers', 'Namkeen and snacks'],
    'Can I order a sweet box for Sunday?', 'Hello! Thanks for asking. We can note your box request. Please share the quantity and the day, and our team will confirm.',
    'Do you take festival orders in advance?', 'Yes, advance requests are welcome. Share what you need and the date, and we will confirm availability.',
    ['The counter is packed on festival eve, and quiet the week after.', 'Which box sells most? Which offer worked? Mostly a guess.', 'A bulk-order call arrives at the busiest hour and goes unanswered. The order goes to another shop.', 'The festival reel gets views. Advance orders stay quiet.', 'Your sweets are famous locally, but not online. A visitor searching tonight never sees them.', 'They loved the box. By next festival they may have forgotten the name.', '\u201CNear the old temple, behind the bus stop\u201D is a puzzle for a new visitor.']);
  ind('hardware', 'Hardware shop', 'Tools and materials, ready when you are.', ['Tools and fittings', 'Paints and finishes', 'Plumbing and electrical'],
    'Do you have 2-inch PVC fittings in stock?', 'Hello! Thanks for asking. Please share the size and quantity and our team will check stock and reply.',
    'Can you deliver to a site nearby?', 'Delivery depends on the items and the location. Please share the address and the list and the team will confirm.',
    ['A contractor waits at the counter while the team searches for an item.', 'Which items move fastest? Which customers reorder? Mostly memory.', 'A stock enquiry call comes in while you are serving someone. The buyer calls the next shop.', 'Your product photos sit on a phone. Nobody outside the shop sees what you stock.', 'Buyers searching for an item nearby cannot tell whether you have it.', 'A contractor buys once and goes back to old habits. No reminder, no reorder.', 'Site workers searching for your shop cannot find the entrance.']);
  ind('footwear', 'Footwear store', 'The right fit, every step.', ['Casual shoes', 'Formal footwear', 'Sandals and slippers'],
    'Do you have this in size 8?', 'Hello! Thanks for asking. Please share the style you like and the size, and our team will check and reply.',
    'Can I exchange a pair if the size is wrong?', 'Exchange rules are set by the store. Please share your purchase details and the team will explain.',
    ['A busy weekend, a long wait for sizes. A quiet weekday, rows of untouched boxes.', 'Which styles sell and which sit? The answer lives in memory.', 'A size enquiry call goes unanswered. The customer walks into another store.', 'The new-arrivals reel is liked. Few viewers visit.', 'Your latest styles are not online. Buyers searching today never see them.', 'They bought a pair and left. Next season, they cannot recall the store.', '\u201CFirst floor above the bank\u201D confuses first-time visitors.']);
  ind('creative', 'Creative studio or agency', 'Ideas, made real.', ['Brand identity', 'Photography and video', 'Social media content'],
    'Can I see your recent work for a restaurant?', 'Hello! Thanks for asking. We can share relevant samples. Please tell us a little about the project and the timeline.',
    'How do you price a branding project?', 'Pricing depends on scope. Share a short brief and the team will reply with next steps.',
    ['Great work sits in folders. Prospects see a few screenshots in a chat.', 'Which enquiries become projects? Which channel brings them? Mostly guesswork.', 'A new enquiry arrives on a busy day and the reply comes late. The client picks another studio.', 'Portfolio posts get likes, but few viewers ask for a quote.', 'Clients searching for a studio in your city cannot easily find or compare your work.', 'A finished project ends the relationship. There is no easy way to bring clients back.', 'Clients visiting your studio cannot find the entrance.']);
  ind('dental', 'Dental clinic', 'Care for every smile.', ['Check-ups and cleaning', 'Fillings and root canal', 'Braces and aligners'],
    'Can I request an appointment for a check-up?', 'Hello! Thanks for asking. We can note your request. Please share your preferred day and time and the clinic will confirm.',
    'What should I do about tooth pain?', 'I cannot give medical advice. If you have pain, please request an appointment and the clinic will guide you.',
    ['The waiting room is full in the evening and empty at noon.', 'Which treatments bring patients back? Which camp worked? Mostly a guess.', 'An appointment call comes during a procedure and goes unanswered. The patient books elsewhere.', 'Your awareness post is liked. Appointments stay quiet.', 'Patients searching for a dentist nearby cannot find your timings or treatments.', 'A patient finishes a treatment and the six-month check-up is forgotten.', '\u201CBehind the petrol pump, first floor\u201D is hard to follow with a toothache.']);
  ind('optical', 'Optical store', 'Clear vision, good frames.', ['Eyeglasses', 'Contact lenses', 'Sunglasses'],
    'Can I book an eye test?', 'Hello! Thanks for asking. Please share your preferred day and time and the store will confirm the eye test.',
    'Do you have frames for a round face?', 'We have many styles. Share your preferences and the team can suggest a few options.',
    ['Frames on display, a long wait for a test slot, a customer who leaves.', 'Which frames sell? Which customers are due a new prescription? Mostly memory.', 'A test-booking call goes unanswered at peak time. The customer tries another store.', 'Frame photos are liked. Few viewers visit.', 'People searching for an optician nearby cannot see your frames or timings.', 'Prescriptions expire quietly. There is no reminder to return.', 'First-time visitors struggle to find the shop inside the market.']);
  ind('hotel', 'Hotel or guest house', 'A comfortable stay, easy to book.', ['Rooms and suites', 'Dining and banquet', 'Local sightseeing help'],
    'Is a room available this weekend for two?', 'Hello! Thanks for asking. Please share your dates and the number of guests and our team will confirm availability.',
    'What time is check-in?', 'Check-in details are on the property page. The team can confirm for your dates.',
    ['Full on holidays, half empty midweek.', 'Which source brings guests? Which package worked? Mostly a guess.', 'A reservation call arrives at the front desk during check-ins and goes unanswered. The guest books elsewhere.', 'Your room photos get views. Direct bookings stay quiet.', 'Travellers searching for a stay nearby cannot compare your rooms and rates easily.', 'A guest leaves happy. No one invites them back for the next trip.', 'Late-night arrivals struggle to find the entrance.']);
  ind('furniture', 'Furniture and home decor', 'Pieces that make a house a home.', ['Sofas and seating', 'Beds and storage', 'Decor and lighting'],
    'Can I see sofas in a grey fabric?', 'Hello! Thanks for asking. Please share your budget and room size and our team will share options.',
    'Do you offer custom sizes?', 'Custom work is possible for many items. Share your requirement and the team will explain.',
    ['Large pieces on the floor, few visitors on weekdays.', 'Which collection draws visitors? Which enquiry became an order? Mostly guesswork.', 'A price enquiry call is missed during a showroom visit. The buyer calls another showroom.', 'Room-styling reels get views. Showroom visits stay low.', 'Shoppers searching for furniture nearby cannot see what you stock.', 'A sofa is a big purchase and there is no follow-up for the next one.', 'The showroom is on a service road and new visitors miss it.']);
  ind('travel', 'Travel agency', 'Journeys planned with care.', ['Holiday packages', 'Flights and hotels', 'Visa and documents help'],
    'Can you suggest a four-day trip for a family?', 'Hello! Thanks for asking. Please share the dates, the number of travellers and a rough budget and our team will suggest options.',
    'Do you help with visas?', 'We can guide you on the process. Visa decisions are made by the authorities. Please share your destination to get started.',
    ['Peak season is chaos. Off-season is silent.', 'Which package sells? Which channel brings travellers? Mostly guesswork.', 'A package enquiry arrives while you are with another traveller and the reply comes late. The traveller books elsewhere.', 'Destination reels get views. Enquiries stay few.', 'People searching for a trip planner cannot easily find or compare your packages.', 'A traveller returns happy. No one reminds them about the next trip.', 'First-time customers struggle to find the office.']);
  ind('events', 'Event management', 'Events that run smoothly.', ['Weddings', 'Corporate events', 'Birthdays and parties'],
    'Can you plan a small party for 50 guests?', 'Hello! Thanks for asking. Please share the date, the venue and a rough budget and our team will reply.',
    'Do you handle decoration and catering?', 'We can coordinate these. Share the details of your event and the team will explain what is possible.',
    ['Dates fill fast in season, and go empty out of it.', 'Which events bring referrals? Which channel works? Mostly a guess.', 'An enquiry arrives while you are on site at an event and the reply comes late. The client calls another planner.', 'Event photos get likes. Few viewers ask for a quote.', 'Clients searching for a planner in your city cannot easily see your past events.', 'The event ends and the relationship ends with it.', 'Clients visiting your office cannot find it.']);
  ind('pets', 'Pet care and pet shop', 'Happy pets, happy homes.', ['Pet food and supplies', 'Grooming', 'Vet visit requests'],
    'Can I book grooming for a medium-sized dog?', 'Hello! Thanks for asking. Please share your pet\u2019s size and your preferred time and our team will confirm.',
    'Do you stock a specific food brand?', 'Stock changes often. Share the brand and the pack size and the team will check.',
    ['Weekends are busy with grooming slots and quiet on weekdays.', 'Which products and services bring owners back? Mostly memory.', 'A grooming call goes unanswered while you are handling a pet. The owner books another place.', 'Cute photos get likes. Appointments stay few.', 'Owners searching for pet supplies nearby cannot see your range.', 'A pet owner buys once and forgets. No reminder for the next grooming or refill.', 'New owners cannot find the shop on a busy street.']);
  ind('repair', 'Repair and maintenance', 'Fixed properly, handled promptly.', ['Repair visits', 'Servicing', 'Parts and replacement'],
    'Can someone come and check my appliance tomorrow?', 'Hello! Thanks for asking. Please share the address, the item and the issue and our team will confirm a time.',
    'How much does a visit cost?', 'The cost depends on the work. The team can explain once they know the issue.',
    ['Busy days, then quiet ones, with no clear pattern.', 'Which repairs recur? Which customers return? Mostly guesswork.', 'A service call comes while your team is on a job and goes unanswered. The customer calls someone else.', 'Before-and-after photos get likes. Few viewers book.', 'People searching for a repair service nearby cannot see what you fix.', 'A job is done and the customer forgets who fixed it.', 'Customers cannot find your workshop for a pickup.']);
  ind('professional', 'Professional services', 'Expert help, clearly explained.', ['Consultation', 'Document services', 'Ongoing support'],
    'Can I book a consultation this week?', 'Hello! Thanks for asking. Please share a short summary of your need and your preferred day and the team will confirm.',
    'What documents should I bring?', 'It depends on the service. Share what you need help with and the team will list the documents.',
    ['Calendars fill and empty without a pattern.', 'Which service brings clients? Which referral source works? Mostly guesswork.', 'An enquiry arrives during a meeting and goes unanswered. The client calls another firm.', 'Helpful posts get views. Enquiries stay few.', 'People searching for your kind of expertise cannot easily judge your services.', 'A job ends and there is no gentle reminder for the next one.', 'Clients visiting your office for the first time struggle to find it.']);

  A.strings4.en = en;

  // ---- other languages: headline, steps and navigation only (the rest falls back to English) ----
  A.strings4.hi = { 'hdr.step': 'चरण {n} / {total}', 'hdr.stepHint': 'किसी चरण पर वापस जाने के लिए नंबर दबाएं',
    'st.1': 'परिचय', 'st.2': 'व्यवसाय का प्रकार', 'st.3': 'आपका व्यवसाय', 'st.4': 'चुनौतियां', 'st.5': 'समाधान', 'st.6': 'तुलना', 'st.7': 'प्लान', 'st.8': 'शुरू करें', 'st.9': 'पूरा',
    'in.h1': 'आपके व्यवसाय को चाहिए एक स्मार्ट डिजिटल अनुभव।', 'in.cta': 'शुरू करें', 'cat.h1': 'आप कौन सा व्यवसाय चलाते हैं?', 'cat.search': 'व्यवसाय खोजें', 'cat.core': 'लोकप्रिय व्यवसाय', 'cat.more': 'और व्यवसाय',
    'set.h1': 'अपने व्यवसाय के बारे में बताएं', 'pr.cta': 'समाधान देखें', 'sol.cta': 'पुराना और नया देखें', 'cmp6.cta': 'प्लान देखें', 'pl.h1': 'अपने लिए सही प्लान चुनें', 'n4.vid.t': 'AIQR को काम करते देखें',
    'ph.h': 'अपने ग्राहक का अनुभव आज़माएं', 'ph.hint': 'कोई भी फ़ीचर दबाकर देखें कि वह कैसे काम करता है।', 'scan.btn': 'QR स्कैन करें' };
  A.strings4.mr = { 'hdr.step': 'पायरी {n} / {total}', 'hdr.stepHint': 'एखाद्या पायरीवर परत जाण्यासाठी क्रमांक दाबा',
    'st.1': 'ओळख', 'st.2': 'व्यवसायाचा प्रकार', 'st.3': 'तुमचा व्यवसाय', 'st.4': 'अडचणी', 'st.5': 'उपाय', 'st.6': 'तुलना', 'st.7': 'प्लॅन', 'st.8': 'सुरू करा', 'st.9': 'पूर्ण',
    'in.h1': 'तुमच्या व्यवसायाला हवा स्मार्ट डिजिटल अनुभव.', 'in.cta': 'सुरू करूया', 'cat.h1': 'तुम्ही कोणता व्यवसाय चालवता?', 'cat.search': 'व्यवसाय शोधा', 'cat.core': 'लोकप्रिय व्यवसाय', 'cat.more': 'आणखी व्यवसाय',
    'set.h1': 'तुमच्या व्यवसायाबद्दल सांगा', 'pr.cta': 'उपाय पहा', 'sol.cta': 'जुने आणि नवे पहा', 'cmp6.cta': 'प्लॅन पहा', 'pl.h1': 'तुमच्यासाठी योग्य प्लॅन निवडा', 'n4.vid.t': 'AIQR प्रत्यक्ष पहा',
    'ph.h': 'तुमच्या ग्राहकाचा अनुभव वापरून पहा', 'ph.hint': 'कोणतेही फीचर दाबून ते कसे चालते ते पहा.', 'scan.btn': 'QR स्कॅन करा' };
  A.strings4.hing = { 'hdr.step': 'Step {n} / {total}', 'hdr.stepHint': 'Kisi step par wapas jaane ke liye number dabayein',
    'st.1': 'Parichay', 'st.2': 'Business type', 'st.3': 'Aapka business', 'st.4': 'Challenges', 'st.5': 'Solutions', 'st.6': 'Comparison', 'st.7': 'Plans', 'st.8': 'Shuru karein', 'st.9': 'Done',
    'in.h1': 'Aapke business ko chahiye ek smart digital experience.', 'in.cta': 'Shuru karte hain', 'cat.h1': 'Aap kaun sa business chalate hain?', 'cat.search': 'Business search karein', 'cat.core': 'Popular businesses', 'cat.more': 'Aur businesses',
    'set.h1': 'Apne business ke baare mein batayein', 'pr.cta': 'Solutions dekhein', 'sol.cta': 'Purana aur naya dekhein', 'cmp6.cta': 'Plans dekhein', 'pl.h1': 'Apne liye sahi plan chunein', 'n4.vid.t': 'AIQR ko kaam karte dekhein',
    'ph.h': 'Apne customer ka experience try karein', 'ph.hint': 'Koi bhi feature dabakar dekhein ki woh kaise kaam karta hai.', 'scan.btn': 'QR scan karein' };
  A.strings4.mren = { 'hdr.step': 'Step {n} / {total}', 'hdr.stepHint': 'Ekhadya step war parat jaaycha asel tar number daba',
    'st.1': 'Olakh', 'st.2': 'Business type', 'st.3': 'Tumcha business', 'st.4': 'Adchani', 'st.5': 'Solutions', 'st.6': 'Tulna', 'st.7': 'Plans', 'st.8': 'Suru kara', 'st.9': 'Purna',
    'in.h1': 'Tumchya business la hava smart digital experience.', 'in.cta': 'Suru karuya', 'cat.h1': 'Tumhi konta business chalavta?', 'cat.search': 'Business shodha', 'cat.core': 'Popular businesses', 'cat.more': 'Aankhi businesses',
    'set.h1': 'Tumchya business baddal sanga', 'pr.cta': 'Solutions paha', 'sol.cta': 'June ani nave paha', 'cmp6.cta': 'Plans paha', 'pl.h1': 'Tumchyasathi yogya plan nivda', 'n4.vid.t': 'AIQR pratyaksh paha',
    'ph.h': 'Tumchya customer cha experience try kara', 'ph.hint': 'Konatahi feature daba ani te kase chalte te paha.', 'scan.btn': 'QR scan kara' };
})();
