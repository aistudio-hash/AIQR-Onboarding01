// Pure maths: ROI, plan requirements and recommendation. No DOM.
(function (root) {
  var P = typeof module !== 'undefined' ? require('./pricing.js') : root.AIQR.pricing;

  function num(v, min, max, d) { v = Number(v); if (!isFinite(v)) v = d; return Math.min(max, Math.max(min, v)); }
  // every input is clamped so negatives, NaN and nonsense can never reach the formulas
  // Benefit sources, each an adjustable % of monthly visits. `row` is the official plan-table row that must include the feature for the plan to count it
  // (ob/pricing.js ROWS); repeat rewards come with every plan. Nothing is counted for a plan that does not list the feature.
  var SOURCES = [['repeat', null], ['reengage', 'ft.meta'], ['website', 'ft.seo'], ['ai', 'ft.agent'], ['booking', 'ft.appt']];
  // Illustrative starting assumptions for the extra sources (hypothetical, editable, never a promise). The base `repeat` default comes from the industry.
  var EXTRA_DEFAULTS = { reengage: 0.2, website: 0.2, ai: 0.3, booking: 0.3 };
  function included(src, planId) {
    if (!src[1]) return true;
    var row = P.ROWS.find(function (x) { return x[0] === src[1]; }), i = P.PLANS.findIndex(function (p) { return p.id === planId; }), v = row ? row[i + 1] : null;
    return !!v;
  }
  function sanitize(r) {
    r = r || {};
    return {
      reengage: num(r.reengage, 0, 100, 0), website: num(r.website, 0, 100, 0), ai: num(r.ai, 0, 100, 0), booking: num(r.booking, 0, 100, 0), planLift: r.planLift || null,
      footfall: num(r.footfall, 0, 100000, 0), days: num(r.days, 0, 31, 0), value: num(r.value, 0, 10000000, 0),
      repeat: num(r.repeat, 0, 100, 0), margin: num(r.margin, 0, 100, 0),
      reward: num(r.reward, 0, 10000000, 0), promo: num(r.promo, 0, 10000000, 0), setup: num(r.setup, 0, 100000000, 0),
      rewardIncluded: !!r.rewardIncluded, plan: P.byId(r.plan) ? r.plan : 'startup'
    };
  }
  // Allowed ranges for the calculator's inputs. check() lists what the owner typed outside them (sanitize() still clamps, so no result is ever built on them).
  var LIMITS = { reengage: [0, 100], website: [0, 100], ai: [0, 100], booking: [0, 100], footfall: [0, 100000], days: [1, 31], value: [0, 10000000], repeat: [0, 100], margin: [0, 100], reward: [0, 10000000], promo: [0, 10000000], setup: [0, 100000000] };
  function check(raw) {
    var bad = {}; raw = raw || {};
    Object.keys(LIMITS).forEach(function (k) {
      if (raw[k] == null || raw[k] === '') return;
      var v = Number(raw[k]); if (!isFinite(v) || v < LIMITS[k][0] || v > LIMITS[k][1]) bad[k] = LIMITS[k];
    });
    return bad;
  }
  // saved answers win over the industry's starting values; unset costs start at zero and the plan at Startup
  function resolve(saved, base) {
    var o = Object.assign({ setup: 0, plan: 'startup', rewardIncluded: false }, EXTRA_DEFAULTS); saved = saved || {};
    Object.keys(base || {}).forEach(function (k) { o[k] = base[k]; });
    Object.keys(saved).forEach(function (k) { if (saved[k] != null && saved[k] !== '') o[k] = saved[k]; });
    return o;
  }
  // r: raw inputs. If rewardIncluded, reward cost is already inside purchase value or margin, so it is not charged twice.
  function roi(raw) {
    var r = sanitize(raw), plan = P.byId(r.plan);
    var visits = r.footfall * r.days;
    // purchases from each included source are combined as 1 - product(1 - p): the same customer is never counted twice
    var parts = SOURCES.map(function (x) { return { id: x[0], pct: r[x[0]], on: included(x, plan.id) }; }), keep = 1;
    parts.forEach(function (x) { if (x.on) keep *= 1 - x.pct / 100; });
    var lift = Math.round((1 - keep) * 1e11) / 1e9; // rounded so 4% stays exactly 4%
    if (r.planLift && isFinite(Number(r.planLift[plan.id]))) lift = num(r.planLift[plan.id], 0, 100, 0); // explicit per-plan assumption (what-if / regression)
    var addPurchases = visits * lift / 100, sum = parts.reduce(function (a, x) { return a + (x.on ? x.pct : 0); }, 0);
    parts.forEach(function (x) { x.purchases = x.on && sum > 0 ? addPurchases * x.pct / sum : 0; });
    var addRevenue = addPurchases * r.value;
    var addProfit = addRevenue * r.margin / 100;
    var rewardAnnual = r.rewardIncluded ? 0 : r.reward * 12;
    var annualCost = plan.price + r.promo * 12 + rewardAnnual + r.setup;
    var annualProfit = addProfit * 12;
    var contribution = annualProfit - annualCost;
    var profitPerPurchase = r.value * r.margin / 100;
    return {
      inputs: r, sources: parts, liftPct: lift, visits: visits, addPurchases: addPurchases, addRevenue: addRevenue, addProfit: addProfit,
      annualRevenue: addRevenue * 12, annualProfit: annualProfit, planCost: plan.price, promoAnnual: r.promo * 12, rewardAnnual: rewardAnnual,
      annualCost: annualCost, contribution: contribution,
      roiPct: annualCost > 0 ? contribution / annualCost * 100 : null,
      breakEvenPerMonth: profitPerPurchase > 0 ? annualCost / 12 / profitPerPurchase : null
    };
  }

  // the three official plans side by side on the same shared inputs; only the plan fee and the features each plan includes differ
  function compare(raw) { return P.PLANS.map(function (p) { return roi(Object.assign({}, raw, { plan: p.id })); }); }

  // ---------- what the owner asked for, and the lowest plan that officially lists it ----------
  // minPlan: 'basic' | 'startup' | 'enterprise' | null (availability not confirmed, so it is never used to recommend)
  function requirements(s) {
    var out = [];
    function add(id, minPlan) { out.push({ id: id, minPlan: minPlan }); }
    add('base', 'basic');
    if (s.ig && !s.noIg) add('ig', 'basic');
    if (s.site === 'yes' && s.siteUrl) add('site', 'basic');
    if (s.fb && !s.noFb) add('fb', 'startup');
    if (s.metaHelp) add('meta', 'startup');
    if (s.agent === 'yes') add('agent', 'enterprise');
    if (s.agent === 'info') add('agentInfo', null);
    if (s.appt === 'yes') add('appt', 'enterprise');
    if (s.site === 'no' && s.siteCreate === 'yes') add('webCreate', 'enterprise');
    if (s.site === 'no' && s.siteDomain === 'yes') add('domain', 'enterprise');
    if (s.site === 'yes' && s.siteImprove === 'yes') add('improve', null);
    return out;
  }
  function recommend(reqs) {
    var top = 'basic';
    reqs.forEach(function (r) { if (r.minPlan && P.rank(r.minPlan) > P.rank(top)) top = r.minPlan; });
    return {
      plan: top,
      because: reqs.filter(function (r) { return r.id !== 'base' && r.minPlan === top; }),
      unknown: reqs.filter(function (r) { return !r.minPlan; })
    };
  }
  // requirements the chosen plan does not officially cover; nothing is removed from the owner's answers
  function mismatches(reqs, planId) {
    return reqs.filter(function (r) { return r.minPlan && P.rank(r.minPlan) > P.rank(planId); });
  }

  var api = { LIMITS: LIMITS, check: check, resolve: resolve, sanitize: sanitize, roi: roi, compare: compare, SOURCES: SOURCES, EXTRA_DEFAULTS: EXTRA_DEFAULTS, requirements: requirements, recommend: recommend, mismatches: mismatches };
  if (typeof module !== 'undefined') module.exports = api; else root.AIQR.calc = api;
})(typeof window !== 'undefined' ? window : globalThis);
