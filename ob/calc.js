// Pure maths: ROI, plan requirements and recommendation. No DOM.
(function (root) {
  var P = typeof module !== 'undefined' ? require('./pricing.js') : root.AIQR.pricing;

  function num(v, min, max, d) { v = Number(v); if (!isFinite(v)) v = d; return Math.min(max, Math.max(min, v)); }
  // every input is clamped so negatives, NaN and nonsense can never reach the formulas
  function sanitize(r) {
    r = r || {};
    return {
      footfall: num(r.footfall, 0, 100000, 0), days: num(r.days, 0, 31, 0), value: num(r.value, 0, 10000000, 0),
      repeat: num(r.repeat, 0, 100, 0), margin: num(r.margin, 0, 100, 0),
      reward: num(r.reward, 0, 10000000, 0), promo: num(r.promo, 0, 10000000, 0), setup: num(r.setup, 0, 100000000, 0),
      rewardIncluded: !!r.rewardIncluded, plan: P.byId(r.plan) ? r.plan : 'startup'
    };
  }
  // r: raw inputs. If rewardIncluded, reward cost is already inside purchase value or margin, so it is not charged twice.
  function roi(raw) {
    var r = sanitize(raw), plan = P.byId(r.plan);
    var visits = r.footfall * r.days;
    var addPurchases = visits * r.repeat / 100;
    var addRevenue = addPurchases * r.value;
    var addProfit = addRevenue * r.margin / 100;
    var rewardAnnual = r.rewardIncluded ? 0 : r.reward * 12;
    var annualCost = plan.price + r.promo * 12 + rewardAnnual + r.setup;
    var annualProfit = addProfit * 12;
    var contribution = annualProfit - annualCost;
    var profitPerPurchase = r.value * r.margin / 100;
    return {
      inputs: r, visits: visits, addPurchases: addPurchases, addRevenue: addRevenue, addProfit: addProfit,
      annualRevenue: addRevenue * 12, annualProfit: annualProfit, planCost: plan.price, promoAnnual: r.promo * 12, rewardAnnual: rewardAnnual,
      annualCost: annualCost, contribution: contribution,
      roiPct: annualCost > 0 ? contribution / annualCost * 100 : null,
      breakEvenPerMonth: profitPerPurchase > 0 ? annualCost / 12 / profitPerPurchase : null
    };
  }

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

  var api = { sanitize: sanitize, roi: roi, requirements: requirements, recommend: recommend, mismatches: mismatches };
  if (typeof module !== 'undefined') module.exports = api; else root.AIQR.calc = api;
})(typeof window !== 'undefined' ? window : globalThis);
