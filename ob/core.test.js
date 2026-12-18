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
    // jewellery is the supplied raster cut-out; every other shop is the warm evening-lit SVG, used in both themes
    const f = i.sf === 'jewellery' ? '../img/photo/jewellery-storefront.webp' : '../img/art/storefronts/' + i.sf + '-dark.svg';
    assert.ok(fs.existsSync(path.join(__dirname, f)), i.sf);
  }
  for (const i of I.LIST) assert.ok(i.roi.footfall > 0 && i.roi.value > 0);
});

test('ROI calculator: hierarchy, honest negatives, validation and defaults', () => {
  const base = { footfall: 20, days: 25, value: 1000, repeat: 4, margin: 30, plan: 'basic', reward: 0, promo: 0, setup: 0 };
  const r = C.roi(base);
  // revenue -> gross profit -> contribution after every entered cost, each one step apart
  assert.strictEqual(r.addRevenue, 20000);
  assert.strictEqual(r.addProfit, 6000);
  assert.strictEqual(r.annualProfit, 72000);
  assert.strictEqual(r.annualCost, 5000);
  assert.strictEqual(r.contribution, 67000);
  near(r.roiPct, 1340);
  // a loss is reported as a loss, never floored at zero
  const loss = C.roi({ ...base, repeat: 0.1, plan: 'enterprise', promo: 2000, setup: 3000 });
  assert.ok(loss.contribution < 0 && loss.roiPct < 0);
  // every entered cost is used once; ticking "already included" removes only the reward line
  const all = C.roi({ ...base, plan: 'startup', reward: 100, promo: 200, setup: 300 });
  assert.strictEqual(all.annualCost, 10000 + 1200 + 2400 + 300);
  assert.strictEqual(C.roi({ ...base, plan: 'startup', reward: 100, promo: 200, setup: 300, rewardIncluded: true }).annualCost, 10000 + 2400 + 300);
  // break-even additional purchases: annual cost spread over 12 months / gross profit per purchase
  near(C.roi({ ...base, plan: 'enterprise' }).breakEvenPerMonth, 25000 / 12 / 300);
  // plan prices straight from the official table
  assert.deepStrictEqual(['basic', 'startup', 'enterprise'].map((p) => C.roi({ ...base, plan: p }).planCost), [5000, 10000, 25000]);
  // zero margin or zero footfall: no NaN / Infinity anywhere
  for (const z of [{ margin: 0 }, { footfall: 0 }, { value: 0 }]) {
    const x = C.roi({ ...base, ...z });
    for (const v of Object.values(x).filter((q) => typeof q === 'number')) assert.ok(Number.isFinite(v));
  }
  assert.strictEqual(C.roi({ ...base, margin: 0 }).breakEvenPerMonth, null);
});

test('ROI inputs: out-of-range entries are flagged and defaults resolve per industry', () => {
  assert.deepStrictEqual(C.check({ footfall: 20, days: 31, repeat: 4, margin: 100 }), {});
  assert.deepStrictEqual(Object.keys(C.check({ days: 0, repeat: 101, margin: -1, value: 'abc', footfall: '' })).sort(), ['days', 'margin', 'repeat', 'value']);
  const ind = I.byId('salon').roi;
  const r = C.resolve({ footfall: 40, plan: 'basic', promo: '' }, ind);
  assert.strictEqual(r.footfall, 40); assert.strictEqual(r.promo, ind.promo); // saved wins, blank falls back
  assert.strictEqual(r.plan, 'basic'); assert.strictEqual(r.setup, 0); assert.strictEqual(r.rewardIncluded, false);
  assert.strictEqual(C.resolve(null, ind).plan, 'startup');
});

test('starting values are conservative, editable and never inflate the result', () => {
  for (const i of I.LIST) {
    const v = i.roi, x = C.roi({ ...v, plan: 'startup' }), all = C.compare(C.resolve({}, v));
    assert.ok(v.repeat <= 2, `${i.id} repeat ${v.repeat}`);          // at most 2% of visits
    assert.ok(v.margin <= 65, `${i.id} margin`);
    assert.ok(x.roiPct < 100, `${i.id} default ROI ${Math.round(x.roiPct)}%`); // the base repeat assumption alone
    for (const q of all) assert.ok(q.roiPct < 200, `${i.id} ${q.inputs.plan} default ROI ${Math.round(q.roiPct)}% with every included source`);
    assert.deepStrictEqual(Object.keys(v).sort(), ['days', 'footfall', 'margin', 'promo', 'repeat', 'reward', 'value']);
  }
});

test('v3 ROI: each plan counts only what it officially includes, from shared inputs', () => {
  const shared = { footfall: 200 / 25, days: 25, value: 2000, margin: 30, reward: 0, promo: 0, setup: 0 }; // 200 visits a month
  // fictional regression scenario: explicit per-plan assumptions of 0.5%, 1.25% and 3.5% of monthly visits (test values, not defaults)
  const planLift = { basic: 0.5, startup: 1.25, enterprise: 3.5 };
  const r = C.compare({ ...shared, repeat: 0, planLift });
  assert.deepStrictEqual(r.map((x) => Math.round(x.addPurchases * 100) / 100), [1, 2.5, 7]);
  assert.deepStrictEqual(r.map((x) => Math.round(x.roiPct * 10) / 10), [44, 80, 101.6]);
  assert.deepStrictEqual(r.map((x) => x.annualCost), [5000, 10000, 25000]);
  // equal benefits: the dearer plan returns a lower percentage, never a higher one (ROI is not multiplied by the plan)
  const eq = C.compare({ ...shared, repeat: 1, reengage: 0, website: 0, ai: 0, booking: 0 });
  assert.ok(eq[0].roiPct > eq[1].roiPct && eq[1].roiPct > eq[2].roiPct);
  assert.strictEqual(eq[0].addPurchases, eq[2].addPurchases);
  // a feature is counted only for plans that list it (official table): Basic has no messaging, website, AI or booking row
  const ex = C.compare({ ...shared, repeat: 1, reengage: 1, website: 1, ai: 1, booking: 1 });
  const on = (x) => x.sources.filter((q) => q.on).map((q) => q.id);
  assert.deepStrictEqual(on(ex[0]), ['repeat']);
  assert.deepStrictEqual(on(ex[1]), ['repeat', 'reengage']);
  assert.deepStrictEqual(on(ex[2]), ['repeat', 'reengage', 'website', 'ai', 'booking']);
  // double counting: overlapping sources are combined as a union, so five 10% sources reach 40.95%, not 50%
  const dup = C.roi({ ...shared, plan: 'enterprise', repeat: 10, reengage: 10, website: 10, ai: 10, booking: 10 });
  near(dup.liftPct, (1 - Math.pow(0.9, 5)) * 100); assert.ok(dup.liftPct < 50);
  near(dup.sources.reduce((a, q) => a + q.purchases, 0), dup.addPurchases);
});

test('v3 ROI: low returns are negative, zero inputs are safe, zero cost is n/a, rapid plan switching is stable', () => {
  const low = C.roi({ footfall: 5, days: 20, value: 300, margin: 20, repeat: 0.5, plan: 'enterprise', promo: 500, reward: 200, setup: 0 });
  assert.ok(low.contribution < 0 && low.roiPct < 0);
  for (const plan of ['basic', 'startup', 'enterprise']) {
    const z = C.roi({ footfall: 0, days: 0, value: 0, margin: 0, repeat: 0, reengage: 0, website: 0, ai: 0, booking: 0, plan });
    assert.strictEqual(z.addPurchases, 0); assert.strictEqual(z.contribution, -z.annualCost); assert.ok(Number.isFinite(z.roiPct));
  }
  assert.strictEqual(C.roi({ footfall: 10, days: 10, value: 1000, margin: 30, repeat: 1, plan: 'basic' }).planCost, 5000);
  // purely functional: switching plans back and forth in any order gives identical results for the same inputs
  const raw = { footfall: 20, days: 25, value: 1000, margin: 30, repeat: 2, reengage: 1, website: 1, ai: 1, booking: 1, promo: 500 };
  const seq = ['enterprise', 'basic', 'startup', 'basic', 'enterprise', 'startup'], seen = {};
  for (const plan of seq) { const x = C.roi({ ...raw, plan }); if (seen[plan]) assert.deepStrictEqual(x, seen[plan]); seen[plan] = x; }
  // break-even purchases per month = annual investment / (12 x gross profit per purchase)
  near(seen.startup.breakEvenPerMonth, seen.startup.annualCost / (12 * 300));
});

test('v3 ROI: defaults resolve the extra sources, saved values win', () => {
  const ind = I.byId('salon').roi, r = C.resolve({ ai: 1 }, ind);
  assert.strictEqual(r.ai, 1); assert.strictEqual(r.reengage, C.EXTRA_DEFAULTS.reengage);
  assert.deepStrictEqual(Object.keys(C.check({ ai: 101, booking: -1 })).sort(), ['ai', 'booking']);
});
