const test = require('node:test');
const assert = require('node:assert');
const L = require('./logic.js');

test('cleanPhone accepts how people type numbers', () => {
  for (const raw of ['9876543210', '+91 98765 43210', '098765-43210', '919876543210', ' (98765) 43210 '])
    assert.strictEqual(L.cleanPhone(raw), '9876543210');
});
test('cleanPhone rejects bad numbers', () => {
  for (const raw of ['', '12345', '5876543210', '98765432101', 'abcdefghij'])
    assert.strictEqual(L.cleanPhone(raw), null);
});
test('cleanShopName', () => {
  assert.strictEqual(L.cleanShopName('  Shree   Jewellers '), 'Shree Jewellers');
  assert.strictEqual(L.cleanShopName('   '), null);
  assert.strictEqual(L.cleanShopName('x'.repeat(60)).length, 40);
  assert.strictEqual(L.cleanShopName('<b>Test</b> Jewellers & Sons Since 1962 Pune'), '<b>Test</b> Jewellers & Sons Since 1962');
  assert.ok(!L.cleanShopName('श्री महालक्ष्मी ज्वेलर्स एंड डायमंड्स प्राइवेट').endsWith('्'));
});
test('makeCouponCode avoids confusing characters', () => {
  for (let i = 0; i < 200; i++) assert.match(L.makeCouponCode('AIQR'), /^AIQR-[2-9A-HJ-NP-Z]{5}$/);
});
test('fill', () => {
  assert.strictEqual(L.fill('Namaste, {shop}!', { shop: 'Patel' }), 'Namaste, Patel!');
  assert.strictEqual(L.fill('{missing} stays', {}), '{missing} stays');
});
test('buildLead keeps only lead fields', () => {
  const lead = L.buildLead({ shop: 'S', category: 'Jewellery', lang: 'hi', choice: 'trial', owner: 'Ramesh', city: 'Pune', phone: '9876543210', shot: 3, junk: 1 });
  assert.deepStrictEqual(Object.keys(lead).sort(), ['at', 'category', 'choice', 'city', 'lang', 'owner', 'phone', 'shop']);
});
test('pending records survive a failed save', () => {
  const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; }, removeItem(k) { delete this.data[k]; } };
  L.queueLead(store, { phone: '9876543210' });
  L.queueLead(store, { phone: '9123456780' });
  assert.deepStrictEqual(L.takePending(store).map(l => l.phone), ['9876543210', '9123456780']);
  assert.deepStrictEqual(L.takePending(store), []);
});
test('matchCategory finds the business type from what owners type', () => {
  const { CATEGORIES } = require('./config.js');
  const id = t => L.matchCategory(t, CATEGORIES).id;
  assert.strictEqual(id('Jewellery'), 'jewellery');
  assert.strictEqual(id('Patel Gold & Diamonds'), 'jewellery');
  assert.strictEqual(id('beauty parlour'), 'salon');
  assert.strictEqual(id('Dental Clinic'), 'clinic');
  assert.strictEqual(id('Medical store'), 'pharmacy');
  assert.strictEqual(id('Saree shop'), 'clothing');
  assert.strictEqual(id('South Indian restaurant'), 'restaurant');
  assert.strictEqual(id('Kirana'), 'grocery');
  assert.strictEqual(id('Mobile shop'), 'electronics');
  assert.strictEqual(id('मिठाई की दुकान'), 'sweets');
  assert.strictEqual(id('Yoga studio'), 'gym');
  assert.strictEqual(id('Smart Mobiles'), 'electronics');
  assert.strictEqual(id('Auto spare parts'), 'other');
  assert.strictEqual(id('Hardware'), 'other');
  for (const c of CATEGORIES) assert.ok(c.products.length >= 3 && c.offer.big && c.offer.hi && c.who, c.id);
});
test('every shot has a Hindi line and a sub line', () => {
  const { STORY, SHOTS } = require('./config.js');
  for (const shot of SHOTS) {
    const [line, sub] = STORY[shot.id];
    assert.ok(line && sub, shot.id);
    assert.ok(line.split(/\s+/).length <= 8, shot.id + ' headline too long');
  }
});
