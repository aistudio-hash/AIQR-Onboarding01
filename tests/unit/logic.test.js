const test = require('node:test');
const assert = require('node:assert');
const L = require('../../logic.js');

test('cleanShopName', () => {
  assert.strictEqual(L.cleanShopName('  Shree   Jewellers '), 'Shree Jewellers');
  assert.strictEqual(L.cleanShopName('   '), null);
  assert.strictEqual(L.cleanShopName('x'.repeat(60)).length, 40);
  assert.strictEqual(L.cleanShopName('<b>Test</b> Jewellers & Sons Since 1962 Pune'), '<b>Test</b> Jewellers & Sons Since 1962');
  assert.ok(!L.cleanShopName('श्री महालक्ष्मी ज्वेलर्स एंड डायमंड्स प्राइवेट').endsWith('्'));
});
test('pending records survive a failed save', () => {
  const store = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; }, removeItem(k) { delete this.data[k]; } };
  L.queueLead(store, { phone: '9876543210' });
  L.queueLead(store, { phone: '9123456780' });
  assert.deepStrictEqual(L.takePending(store).map(l => l.phone), ['9876543210', '9123456780']);
  assert.deepStrictEqual(L.takePending(store), []);
});
