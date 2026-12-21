const test = require('node:test');
const assert = require('node:assert');
const R = require('../../ob/config/rules.js');
const P = require('../../ob/config/pricing.js');
const I = require('../../ob/config/industries.js');
const fs = require('fs'), path = require('path');

// the language files attach to window.AIQR when loaded, so load them once and share the result
global.window = { AIQR: {} }; require('../../ob/lang/en.js'); require('../../ob/lang/v4.js');
const EN = Object.assign({}, window.AIQR.strings.en, window.AIQR.strings4.en);
const near = (a, b, eps = 0.01) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`);

test('plan matrix equals the approved configuration; Basic is the only trial plan', () => {
  const approved = JSON.parse(fs.readFileSync(path.join(__dirname, '../../config/plan-configuration.json'), 'utf8'));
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

test('pages 2 and 3: category, then business name and phone', () => {
  assert.ok(R.errors({}, 2).cat);
  assert.ok(R.errors({ cat: 'other' }, 2).catOther);
  assert.deepStrictEqual(R.errors({ cat: 'salon' }, 2), {});
  assert.ok(R.errors({ cat: 'salon' }, 3).name);
  assert.deepStrictEqual(R.errors({ name: 'Glow', custPhone: '' }, 3), {});
  assert.ok(R.errors({ name: 'Glow', custPhone: '123' }, 3).custPhone);
});

test('page 8 onboarding form: required and optional fields', () => {
  const ok = { custName: 'Priya', custPhone: '9876543210', name: 'Sharma Jewellers', cat: 'jewellery', address: '12 MG Road, Kothrud, Pune 411038', consent: true };
  assert.deepStrictEqual(R.errors(ok, 8), {}, 'only name, phone, business, category, address and consent are required');
  assert.ok(R.errors({ ...ok, name: '' }, 8).name);
  assert.ok(R.errors({ ...ok, cat: '' }, 8).cat);
  assert.ok(R.errors({ ...ok, custName: 'P' }, 8).custName);
  assert.ok(R.errors({ ...ok, custPhone: '' }, 8).custPhone);
  assert.ok(R.errors({ ...ok, address: 'Pune' }, 8).address);
  assert.deepStrictEqual(R.errors({ ...ok, apiStatus: 'yes' }, 8), {}, 'WhatsApp API status is optional');
  assert.ok(R.errors({ ...ok, apiStatus: 'maybe' }, 8).apiStatus, 'but must be a real option when given');
  // documents: required only when the confirmed upload set-up marks one as required, and never when the customer provides them later
  assert.ok(R.errors({ ...ok, docsReq: ['gst'], docsLater: false, docs: {} }, 8).docs);
  assert.deepStrictEqual(R.errors({ ...ok, docsReq: ['gst'], docsLater: true }, 8), {});
  assert.deepStrictEqual(R.errors({ ...ok, docsReq: ['gst'], docsLater: false, docs: { gst: { id: 'f_1', name: 'gst.pdf' } } }, 8), {});
  assert.ok(R.errors({ ...ok, consent: false }, 8).consent);
  // optional fields are only checked when filled in
  assert.deepStrictEqual(R.errors({ ...ok, maps: 'https://maps.app.goo.gl/abc123', ig: '@sharmajewellers', fb: 'facebook.com/sharma', site: 'www.sharma.in', waNum: '98765 43210', refCode: 'AMW-102' }, 8), {});
  assert.ok(R.errors({ ...ok, maps: 'not a link' }, 8).maps);
  assert.ok(R.errors({ ...ok, ig: 'bad handle!' }, 8).ig);
  assert.ok(R.errors({ ...ok, waNum: '123' }, 8).waNum);
  assert.deepStrictEqual(R.errors({ ...ok, waNum: '123', waSame: true }, 8), {}, 'same as personal phone skips the WhatsApp number');
  assert.deepStrictEqual(R.errors({ ...ok, site: 'nope', noSite: true }, 8), {}, "\"I don't have a website\" skips it");
  assert.ok(R.errors({ ...ok, refCode: '#' }, 8).refCode);
  assert.ok(R.errors({ ...ok, links: 'https://a.in nope' }, 8).links);
  // no field asks for a document, password, OTP or API token
  for (const k of Object.keys(R.errors({}, 8))) assert.ok(!/doc|pass|otp|token|key/i.test(k), k);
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

test('profile completion is the share of the six mandatory details that are filled in', () => {
  const full = { name: 'Sharma', cat: 'jewellery', custName: 'Priya', custPhone: '9876543210', address: '12 MG Road, Pune 411038', consent: true };
  assert.strictEqual(R.completion(full), 100);
  assert.strictEqual(R.completion({ ...full, consent: false }), 83);
  assert.strictEqual(R.completion({ ...full, address: '' }), 83);
  assert.strictEqual(R.completion({}), 0);
  assert.deepStrictEqual(R.checklist(full).map((x) => x.page), [2, 3, 8, 8, 8, 8], 'each item says which step collects it');
});

test('industries: 29 entries (18 core), one central config, search by name, alias, synonym and Devanagari', () => {
  assert.strictEqual(I.LIST.length, 29); assert.strictEqual(I.CORE.length, 18);
  assert.strictEqual(new Set(I.LIST.map((i) => i.id)).size, 29, 'ids are unique');
  const nameOf = (id) => id;
  assert.deepStrictEqual(I.search('jewel', nameOf).map((i) => i.id), ['jewellery']);
  assert.ok(I.search('gym', nameOf).some((i) => i.id === 'fitness'));
  assert.ok(I.search('सैलून', nameOf).some((i) => i.id === 'salon'));
  assert.strictEqual(I.search('', nameOf).length, 29);
  assert.deepStrictEqual(I.search('chemist', nameOf).map((i) => i.id), ['pharmacy']);
  assert.ok(I.search('dentist', nameOf).some((i) => i.id === 'dental'));
  assert.ok(I.search('hotel', nameOf).some((i) => i.id === 'hotel'));
});

test('every industry resolves to storefront art (light, dark, small) and owner scenes that exist; extras are reported, not invented', () => {
  const img = (f) => path.join(__dirname, '../../img/' + f);
  for (const i of I.LIST) {
    const k = I.storefrontKey(i.id);
    for (const f of ['-light.webp', '-dark.webp', '-light-s.webp', '-dark-s.webp', '-light-t.webp', '-dark-t.webp']) assert.ok(fs.existsSync(img('storefronts/' + k + f)), i.id + ' storefront ' + k + f);
    assert.ok(fs.existsSync(img('owners/' + I.ownerKey(i.id) + '.webp')) && fs.existsSync(img('owners/' + I.ownerKey(i.id) + '-m.webp')), 'owner photo for ' + i.id);
    assert.strictEqual(I.fit(i.id).length, 3, 'three best-fit solutions for ' + i.id);
  }
  const extras = I.LIST.filter((i) => i.parent).map((i) => i.id), needs = I.ASSET_NEEDS.map((n) => n.id);
  assert.deepStrictEqual(needs.slice().sort(), extras.slice().sort(), 'ASSET_NEEDS lists exactly the industries that borrow another storefront');
  for (const i of I.LIST.filter((x) => !x.parent)) assert.ok(i.core || i.id === 'other', i.id + ' has dedicated art');
});

test('no business ever shows another business\u2019s content: every industry id has its own name and sample copy', () => {
  const en = EN;
  for (const i of I.LIST) for (const k of ['name', 'tag', 'svc1', 'svc2', 'svc3', 'chatQ', 'chatA', 'agQ', 'agA', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7']) assert.ok(en['i.' + i.id + '.' + k], 'i.' + i.id + '.' + k);
  const salonOnly = /\b(salon|haircut|hair spa|bridal makeup)\b/i;
  for (const i of I.LIST.filter((x) => !['salon', 'other'].includes(x.id))) for (const k of ['name', 'svc1', 'svc2', 'svc3', 'chatQ', 'chatA', 'agQ', 'agA']) assert.ok(!salonOnly.test(en['i.' + i.id + '.' + k]), i.id + '.' + k + ' mentions salon content');
});

test('solutions config: 16 solutions in 4 groups; each field exists in the plan matrix; nothing implies every plan has everything', () => {
  const S = require('../../ob/config/solutions.js');
  assert.strictEqual(S.LIST.length, 16);
  assert.deepStrictEqual(S.GROUPS, ['find', 'talk', 'reward', 'grow']);
  for (const s of S.LIST) { assert.ok(S.GROUPS.includes(s.group), s.id); if (s.field) assert.ok(s.field in P.PLANS[0], s.id + ' -> ' + s.field); }
  const fit = new Set(I.LIST.flatMap((i) => I.fit(i.id))); for (const id of fit) assert.ok(S.byId(id), 'fit id ' + id);
  assert.deepStrictEqual(P.plansWith(S.byId('agent').field), ['enterprise']);
  assert.deepStrictEqual(P.plansWith(S.byId('website').field), ['enterprise']);
  assert.deepStrictEqual(P.plansWith(S.byId('crm').field), ['startup', 'enterprise']);
  assert.strictEqual(S.byId('smm').field, '', 'social media services are not part of the plan matrix, so no plan is named');
});

test('no page, plan or copy promises a result', () => {
  const en = EN;
  const banned = /guarantee[ds]? (?:rank|result|revenue|verification|citation)|will rank|100% (?:safe|sure)|assured (?:growth|sales)/i;
  for (const [k, v] of Object.entries(en)) assert.ok(!banned.test(v), k + ': ' + v);
});
