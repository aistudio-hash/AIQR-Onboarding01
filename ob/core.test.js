const test = require('node:test');
const assert = require('node:assert');
const R = require('./rules.js');
const P = require('./pricing.js');
const I = require('./industries.js');
const fs = require('fs'), path = require('path');

const near = (a, b, eps = 0.01) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`);

test('official prices and monthly equivalents', () => {
  assert.deepStrictEqual(P.PLANS.map((p) => [p.id, p.price, p.monthly]), [['basic', 5000, 416.67], ['startup', 10000, 833.33], ['enterprise', 25000, 2083.33]]);
  assert.strictEqual(P.ADDON.setup, 3000);
  for (const p of P.PLANS) near(p.price / 12, p.monthly);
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

test('page 5 validation: contact, city and consent are required', () => {
  const ok = { custName: 'Priya', custPhone: '9876543210', city: 'Pune', consent: true };
  assert.deepStrictEqual(R.errors(ok, 5), {});
  assert.ok(R.errors({ ...ok, custName: 'P' }, 5).custName);
  assert.ok(R.errors({ ...ok, custPhone: '' }, 5).custPhone);
  assert.ok(R.errors({ ...ok, city: '' }, 5).city);
  assert.ok(R.errors({ ...ok, consent: false }, 5).consent);
  assert.strictEqual(Object.keys(R.errors({}, 5)).length, 4);
});

test('profile completion counts only the pages reached', () => {
  const full = { name: 'Sharma', cat: 'jewellery', custName: 'Priya', custPhone: '9876543210', city: 'Pune', consent: true };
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
  const en = (global.window = { AIQR: {} }, require('./lang/en.js'), window.AIQR.strings.en);
  const banned = /guarantee[ds]? (?:rank|result|revenue|verification|citation)|will rank|100% (?:safe|sure)|assured (?:growth|sales)/i;
  for (const [k, v] of Object.entries(en)) assert.ok(!banned.test(v), k + ': ' + v);
});
