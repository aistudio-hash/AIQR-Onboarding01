const test = require('node:test');
const assert = require('node:assert');
const R = require('../../ob/config/rules.js');
const P = require('../../ob/config/pricing.js');
const I = require('../../ob/config/industries.js');
const fs = require('fs'), path = require('path');

const near = (a, b, eps = 0.01) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`);

test('plan matrix equals the approved configuration; Basic is the only trial plan', () => {
  const approved = JSON.parse(fs.readFileSync(path.join(__dirname, '../config/plan-configuration.json'), 'utf8'));
  const strip = (o) => { const { note, ...rest } = o; return rest; };
  assert.deepStrictEqual(P.CONFIG, strip(approved));
  assert.deepStrictEqual(P.PLANS.map((p) => [p.id, p.price, p.freeTrialDays]), [['basic', 5000, 15], ['startup', 10000, 0], ['enterprise', 25000, 0]]);
  assert.deepStrictEqual(P.PLANS.filter((p) => p.trial).map((p) => p.id), ['basic']);
  assert.strictEqual(P.TRIAL_PLAN, 'basic'); assert.strictEqual(P.trialDays(), 15);
  assert.strictEqual(P.ROWS.length, 18);
  for (const r of P.ROWS) assert.ok(r[1] in P.PLANS[0], r[1]);
  assert.deepStrictEqual(P.plansWith('aiSalesAgent24x7'), ['enterprise']);
  assert.deepStrictEqual(P.plansWith('webtara'), ['startup', 'enterprise']);
  assert.strictEqual(P.ADDON, undefined, 'no unapproved add-on');
});

test('phone parsing: Indian numbers with or without country code, international with +', () => {
  for (const ok of ['9876543210', '98765 43210', '09876543210', '+91 98765 43210', '919876543210', '0091 9876543210']) assert.strictEqual(R.parsePhone(ok), '+919876543210', ok);
  assert.strictEqual(R.parsePhone('+44 7911 123456'), '+447911123456');
  assert.strictEqual(R.parsePhone('+1 415 555 2671'), '+14155552671');
  for (const bad of ['', '12345', '5876543210', '+91 12345 67890', 'abcdefghij', '98765', '+0123456789', '+91987654321012']) assert.strictEqual(R.parsePhone(bad), null, bad);
});

test('page 1 validation: name and category required, customer name and phone optional', () => {
  const base = { name: 'Sharma Jewellers', cat: 'jewellery', custName: '', custPhone: '' };
  assert.deepStrictEqual(R.errors(base, 1), {});
  assert.ok(R.errors({ ...base, name: '' }, 1).name);
  assert.ok(R.errors({ ...base, cat: '' }, 1).cat);
  assert.ok(R.errors({ ...base, cat: 'other', catOther: '' }, 1).catOther);
  assert.deepStrictEqual(R.errors({ ...base, cat: 'other', catOther: 'Pet shop' }, 1), {});
  assert.ok(R.errors({ ...base, custPhone: '12345' }, 1).custPhone, 'a non-empty phone is validated');
  assert.deepStrictEqual(R.errors({ ...base, custPhone: '98765 43210' }, 1), {});
});

test('page 5 onboarding form: required and optional fields', () => {
  const ok = { custName: 'Priya', custPhone: '9876543210', name: 'Sharma Jewellers', cat: 'jewellery', address: '12 MG Road, Kothrud, Pune 411038', consent: true };
  assert.deepStrictEqual(R.errors(ok, 5), {}, 'only name, phone, business, category, address and consent are required');
  assert.ok(R.errors({ ...ok, name: '' }, 5).name);
  assert.ok(R.errors({ ...ok, cat: '' }, 5).cat);
  assert.ok(R.errors({ ...ok, custName: 'P' }, 5).custName);
  assert.ok(R.errors({ ...ok, custPhone: '' }, 5).custPhone);
  assert.ok(R.errors({ ...ok, address: 'Pune' }, 5).address);
  assert.deepStrictEqual(R.errors({ ...ok, apiStatus: 'yes' }, 5), {}, 'WhatsApp API status is optional');
  assert.ok(R.errors({ ...ok, apiStatus: 'maybe' }, 5).apiStatus, 'but must be a real option when given');
  // documents: required only when the confirmed upload set-up marks one as required, and never when the customer provides them later
  assert.ok(R.errors({ ...ok, docsReq: ['gst'], docsLater: false, docs: {} }, 5).docs);
  assert.deepStrictEqual(R.errors({ ...ok, docsReq: ['gst'], docsLater: true }, 5), {});
  assert.deepStrictEqual(R.errors({ ...ok, docsReq: ['gst'], docsLater: false, docs: { gst: { id: 'f_1', name: 'gst.pdf' } } }, 5), {});
  assert.ok(R.errors({ ...ok, consent: false }, 5).consent);
  // optional fields are only checked when filled in
  assert.deepStrictEqual(R.errors({ ...ok, maps: 'https://maps.app.goo.gl/abc123', ig: '@sharmajewellers', fb: 'facebook.com/sharma', site: 'www.sharma.in', waNum: '98765 43210', refCode: 'AMW-102' }, 5), {});
  assert.ok(R.errors({ ...ok, maps: 'not a link' }, 5).maps);
  assert.ok(R.errors({ ...ok, ig: 'bad handle!' }, 5).ig);
  assert.ok(R.errors({ ...ok, waNum: '123' }, 5).waNum);
  assert.deepStrictEqual(R.errors({ ...ok, waNum: '123', waSame: true }, 5), {}, 'same as personal phone skips the WhatsApp number');
  assert.deepStrictEqual(R.errors({ ...ok, site: 'nope', noSite: true }, 5), {}, "\"I don't have a website\" skips it");
  assert.ok(R.errors({ ...ok, refCode: '#' }, 5).refCode);
  assert.ok(R.errors({ ...ok, links: 'https://a.in nope' }, 5).links);
  // no field asks for a document, password, OTP or API token
  for (const k of Object.keys(R.errors({}, 5))) assert.ok(!/doc|pass|otp|token|key/i.test(k), k);
});

test('activation request: separate trial and subscription workflows with the correct plan', () => {
  const s = { custName: 'Priya', custPhone: '98765 43210', name: 'Sharma Jewellers', cat: 'jewellery', address: '12 MG Road, Kothrud, Pune 411038', consent: true, waSame: true, lang: 'en' };
  const o = { plans: P.PLANS.map(p => p.id), trialPlan: P.TRIAL_PLAN, trialDays: P.trialDays(), prices: { basic: 5000, startup: 10000, enterprise: 25000 }, requestId: 'r-1' };
  const tr = R.request(s, 'trial', 'basic', o);
  assert.deepStrictEqual(tr.errors, {});
  assert.strictEqual(tr.body.kind, 'trial'); assert.deepStrictEqual(tr.body.plan, { id: 'basic', trialDays: 15 });
  assert.strictEqual(tr.body.customer.phone, '+919876543210');
  assert.deepStrictEqual(tr.body.digital.whatsapp, { sameAsPhone: true, number: '+919876543210' });
  assert.strictEqual(tr.body.requestId, 'r-1');
  for (const [id, price] of [['basic', 5000], ['startup', 10000], ['enterprise', 25000]]) {
    const sb = R.request(s, 'subscribe', id, o);
    assert.deepStrictEqual(sb.body.plan, { id, billing: 'annual', priceINR: price }); assert.strictEqual(sb.body.kind, 'subscription');
  }
  assert.ok(R.request(s, 'trial', 'startup', o).errors.plan, 'a free trial is only ever Basic');
  assert.ok(R.request(s, 'subscribe', 'gold', o).errors.plan, 'unknown plans are refused');
  assert.ok(R.request(s, 'subscribe', 'basic', { ...o, requestId: '' }).errors.requestId, 'every request carries an id for duplicate protection');
  assert.strictEqual(R.request({ ...s, consent: false }, 'trial', 'basic', o).body, null, 'nothing is sent without consent');
  assert.ok(!/password|otp|token/i.test(JSON.stringify(tr.body)), 'the request carries no secrets');
});

test('profile completion counts only the pages reached', () => {
  const full = { name: 'Sharma', cat: 'jewellery', custName: 'Priya', custPhone: '9876543210', address: '12 MG Road, Pune 411038', consent: true };
  assert.ok(R.completion({ ...full, maxSlide: 1 }) < 100);
  assert.strictEqual(R.completion({ ...full, maxSlide: 5 }), 100);
  assert.ok(R.completion({ ...full, consent: false, maxSlide: 5 }) < 100);
  assert.strictEqual(R.completion({ maxSlide: 1 }), 0);
});

test('industries: 16 entries, search by name, alias and Devanagari', () => {
  assert.strictEqual(I.LIST.length, 16);
  const nameOf = (id) => id;
  assert.deepStrictEqual(I.search('jewel', nameOf).map((i) => i.id), ['jewellery']);
  assert.ok(I.search('gym', nameOf).some((i) => i.id === 'fitness'));
  assert.ok(I.search('सैलून', nameOf).some((i) => i.id === 'salon'));
  assert.strictEqual(I.search('', nameOf).length, 16);
  assert.deepStrictEqual(I.search('chemist', nameOf).map((i) => i.id), ['pharmacy']);
  // every industry has its own storefront art for both themes, and no two industries share a file
  const seen = new Set();
  for (const i of I.LIST) {
    assert.ok(!seen.has(i.sf), i.id + ' shares art ' + i.sf); seen.add(i.sf);
    // jewellery is the supplied raster cut-out; every other shop is the warm evening-lit SVG, used in both themes
    const f = i.sf === 'jewellery' ? '../img/photo/jewellery-storefront.webp' : '../img/art/storefronts/' + i.sf + '-dark.svg';
    assert.ok(fs.existsSync(path.join(__dirname, f)), i.sf);
  }
});


test('car wash is a first-class category with its own owner photo, storefront and booking copy', () => {
  const cw = I.byId('carwash');
  assert.ok(cw, 'carwash exists');
  assert.strictEqual(I.ownerKey('carwash'), 'car-wash');
  assert.ok(I.hasBooking('carwash') && I.hasBooking('bakery') && !I.hasBooking('grocery'));
  assert.ok(I.search('detailing', (id) => id).some((i) => i.id === 'carwash'));
  for (const i of I.LIST) {
    assert.ok(fs.existsSync(path.join(__dirname, '../img/owners/' + I.ownerKey(i.id) + '.webp')), 'owner photo for ' + i.id);
    assert.ok(fs.existsSync(path.join(__dirname, '../img/owners/' + I.ownerKey(i.id) + '-m.webp')), 'mobile owner photo for ' + i.id);
    assert.strictEqual(I.fit(i.id).length, 3, 'three best-fit solutions for ' + i.id);
  }
});

test('no page, plan or copy promises a result', () => {
  const en = (global.window = { AIQR: {} }, require('../../ob/lang/en.js'), window.AIQR.strings.en);
  const banned = /guarantee[ds]? (?:rank|result|revenue|verification|citation)|will rank|100% (?:safe|sure)|assured (?:growth|sales)/i;
  for (const [k, v] of Object.entries(en)) assert.ok(!banned.test(v), k + ': ' + v);
});
