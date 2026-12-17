const test = require('node:test');
const assert = require('node:assert');
const C = require('./calc.js');
const R = require('./rules.js');
const P = require('./pricing.js');
const I = require('./industries.js');

const near = (a, b, eps = 0.01) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`);

test('official prices and monthly equivalents', () => {
  assert.deepStrictEqual(P.PLANS.map((p) => [p.id, p.price, p.monthly]), [['basic', 5000, 416.67], ['startup', 10000, 833.33], ['enterprise', 25000, 2083.33]]);
  assert.strictEqual(P.ADDON.setup, 3000);
  for (const p of P.PLANS) near(p.price / 12, p.monthly);
});

test('ROI follows the specified formulas', () => {
  const r = C.roi({ footfall: 20, days: 25, value: 1000, repeat: 4, margin: 30, plan: 'startup', reward: 500, promo: 1000, setup: 2000 });
  assert.strictEqual(r.visits, 500);
  assert.strictEqual(r.addPurchases, 20);
  assert.strictEqual(r.addRevenue, 20000);
  assert.strictEqual(r.addProfit, 6000);
  assert.strictEqual(r.annualCost, 10000 + 12000 + 6000 + 2000);
  assert.strictEqual(r.contribution, 72000 - 30000);
  near(r.roiPct, 42000 / 30000 * 100);
  near(r.breakEvenPerMonth, 30000 / 12 / 300);
});

test('ROI never divides by zero or accepts negatives', () => {
  const r = C.roi({ footfall: -5, days: 99, value: -10, repeat: 500, margin: -1, plan: 'nope', reward: -1, promo: -1, setup: -1 });
  assert.strictEqual(r.inputs.footfall, 0);
  assert.strictEqual(r.inputs.days, 31);
  assert.strictEqual(r.inputs.repeat, 100);
  assert.strictEqual(r.inputs.plan, 'startup');
  assert.strictEqual(r.annualCost, 10000);
  assert.strictEqual(r.breakEvenPerMonth, null); // zero profit per purchase
  assert.ok(Number.isFinite(r.roiPct));
  assert.strictEqual(C.roi({ footfall: 'abc' }).visits, 0);
});

test('reward cost is not charged twice when already included', () => {
  const base = { footfall: 10, days: 10, value: 100, repeat: 10, margin: 50, plan: 'basic', reward: 1000, promo: 0, setup: 0 };
  assert.strictEqual(C.roi(base).annualCost, 5000 + 12000);
  assert.strictEqual(C.roi({ ...base, rewardIncluded: true }).annualCost, 5000);
});

test('plan recommendation follows the requirement rules', () => {
  assert.strictEqual(C.recommend(C.requirements({})).plan, 'basic');
  assert.strictEqual(C.recommend(C.requirements({ ig: 'x', site: 'yes', siteUrl: 'a.com' })).plan, 'basic');
  assert.strictEqual(C.recommend(C.requirements({ fb: 'facebook.com/x' })).plan, 'startup');
  assert.strictEqual(C.recommend(C.requirements({ fb: 'facebook.com/x', noFb: true })).plan, 'basic');
  assert.strictEqual(C.recommend(C.requirements({ metaHelp: true })).plan, 'startup');
  for (const s of [{ agent: 'yes' }, { appt: 'yes' }, { site: 'no', siteCreate: 'yes' }, { site: 'no', siteDomain: 'yes' }])
    assert.strictEqual(C.recommend(C.requirements(s)).plan, 'enterprise');
});

test('unknown availability is surfaced, not used to recommend', () => {
  const rec = C.recommend(C.requirements({ agent: 'info', site: 'yes', siteUrl: 'a.com', siteImprove: 'yes' }));
  assert.strictEqual(rec.plan, 'basic');
  assert.deepStrictEqual(rec.unknown.map((r) => r.id).sort(), ['agentInfo', 'improve']);
});

test('mismatch lists uncovered requirements without dropping them', () => {
  const reqs = C.requirements({ agent: 'yes', appt: 'yes', fb: 'facebook.com/x' });
  assert.deepStrictEqual(C.mismatches(reqs, 'basic').map((r) => r.id).sort(), ['agent', 'appt', 'fb']);
  assert.deepStrictEqual(C.mismatches(reqs, 'startup').map((r) => r.id).sort(), ['agent', 'appt']);
  assert.deepStrictEqual(C.mismatches(reqs, 'enterprise'), []);
});

const full = {
  cat: 'salon', name: 'Glow Salon', addrLine: 'Shop 4, MG Road', area: 'Camp', city: 'Pune', stateName: 'Maharashtra', pin: '411001',
  waCC: '+91', wa: '9876543210', waApi: 'no', site: 'no', agent: 'no', appt: 'no'
};

test('validation: slide 2 and optional referral', () => {
  assert.deepStrictEqual(R.errors({}, 2), { cat: 'v.cat', name: 'v.name' });
  assert.deepStrictEqual(R.errors({ cat: 'other', name: 'X' }, 2), { catOther: 'v.catOther' });
  assert.deepStrictEqual(R.errors({ cat: 'salon', name: 'X', ref: '' }, 2), {});
  assert.deepStrictEqual(R.errors({ cat: 'salon', name: 'X', ref: 'a b' }, 2), { ref: 'v.ref' });
});

test('validation: address, maps, social, whatsapp', () => {
  assert.deepStrictEqual(R.errors(full, 3), {});
  assert.ok(R.errors({ ...full, pin: '0123' }, 3).pin);
  assert.ok(R.errors({ ...full, maps: 'https://example.com/x' }, 3).maps);
  assert.deepStrictEqual(R.errors({ ...full, maps: 'https://maps.app.goo.gl/abc123' }, 3), {});
  assert.deepStrictEqual(R.errors({ ig: '', fb: '' }, 4).ig, undefined);
  assert.ok(R.errors({ ig: 'not a handle!!', wa: '123', waCC: '+91' }, 4).ig);
  assert.deepStrictEqual(Object.keys(R.errors({ wa: '123', waCC: '+91' }, 4)).sort(), ['wa', 'waApi']);
  assert.strictEqual(R.isFb('https://www.facebook.com/glowsalon'), true);
  assert.strictEqual(R.isIg('@glow.salon'), true);
});

test('validation: website, appointments', () => {
  assert.ok(R.errors({ site: 'yes', siteUrl: 'nope', agent: 'no' }, 5).siteUrl);
  assert.deepStrictEqual(R.errors({ site: 'yes', siteUrl: 'www.glow.in', agent: 'no' }, 5), {});
  assert.deepStrictEqual(R.errors({ appt: 'no' }, 6), {});
  assert.deepStrictEqual(Object.keys(R.errors({ appt: 'yes', apptSvc: [], apptDays: [], apptFrom: '10:00', apptTo: '09:00' }, 6)).sort(), ['apptDays', 'apptSvc', 'apptTo']);
});

test('profile completion: chapters not yet reached do not count', () => {
  assert.strictEqual(R.completion({ ...full, maxSlide: 1 }), 0);
  const at2 = R.completion({ ...full, maxSlide: 2 }), at3 = R.completion({ ...full, maxSlide: 3 });
  assert.ok(at2 > 0 && at2 < at3 && at3 < 100);
  assert.strictEqual(R.completion({ ...full, maxSlide: 9 }), 100);
});
test('profile completion: 100% only when applicable mandatory info is complete', () => {
  assert.strictEqual(R.completion(full), 100);
  assert.strictEqual(R.completion({}), 0);
  const noOptional = { ...full, ref: '', ig: '', fb: '', noIg: true, noFb: true, maps: '', site: 'no', appt: 'no' };
  assert.strictEqual(R.completion(noOptional), 100);
  assert.ok(R.completion({ ...full, wa: '' }) < 100);
  assert.ok(R.completion({ ...full, appt: 'yes', apptSvc: [], apptDays: [], apptFrom: '10:00', apptTo: '19:00' }) < 100);
  assert.strictEqual(R.completion({ ...full, appt: 'yes', apptSvc: ['b1'], apptDays: ['mon'], apptFrom: '10:00', apptTo: '19:00' }), 100);
});

test('industries: 15 entries, search by name, alias and Devanagari', () => {
  assert.strictEqual(I.LIST.length, 15);
  const nameOf = (id) => id;
  assert.deepStrictEqual(I.search('jewel', nameOf).map((i) => i.id), ['jewellery']);
  assert.ok(I.search('gym', nameOf).some((i) => i.id === 'fitness'));
  assert.ok(I.search('सैलून', nameOf).some((i) => i.id === 'salon'));
  assert.strictEqual(I.search('', nameOf).length, 15);
  assert.deepStrictEqual(I.search('chemist', nameOf).map((i) => i.id), ['pharmacy']);
  // every industry has its own storefront art for both themes, and no two industries share a file
  const fs = require('fs'), path = require('path'), seen = new Set();
  for (const i of I.LIST) {
    assert.ok(!seen.has(i.sf), i.id + ' shares art ' + i.sf); seen.add(i.sf);
    for (const th of ['light', 'dark']) assert.ok(fs.existsSync(path.join(__dirname, '../img/art/storefronts', i.sf + '-' + th + '.svg')), i.sf + ' ' + th);
  }
  for (const i of I.LIST) assert.ok(i.roi.footfall > 0 && i.roi.value > 0);
});
