// Single source of truth for plans in the onboarding UI. The values are a copy of config/plan-configuration.json, the latest
// user-approved matrix (a unit test keeps the two identical). Basic is the only plan with a free trial (15 days).
// Do not add prices, limits, renewal terms or services here that are not in that file.
(function (root) {
  var CONFIG = {
    currency: 'INR', billingPeriod: 'year', trialPlanId: 'basic',
    plans: [
      { id: 'basic', name: 'Basic', annualPriceINR: 5000, freeTrialDays: 15, coupons: true, spinTheWheel: true, scratchCards: true, loyaltyPoints: true,
        customers: 100, qrScans: 100, whatsappMessages: 5000, metaVerificationAssistance: false, crm: false, businessLinks: 'Limited',
        customerSupportAndTraining: false, webtara: false, appointo: false, domainAndHosting: false, aiSalesAgent24x7: false, website: false },
      { id: 'startup', name: 'Startup', annualPriceINR: 10000, freeTrialDays: 0, coupons: true, spinTheWheel: true, scratchCards: true, loyaltyPoints: true,
        customers: 'Unlimited', qrScans: 'Unlimited', whatsappMessages: 5000, metaVerificationAssistance: true, crm: true, businessLinks: 15,
        customerSupportAndTraining: true, webtara: true, appointo: true, domainAndHosting: false, aiSalesAgent24x7: false, website: false },
      { id: 'enterprise', name: 'Enterprise', annualPriceINR: 25000, freeTrialDays: 0, coupons: true, spinTheWheel: true, scratchCards: true, loyaltyPoints: true,
        customers: 'Unlimited', qrScans: 'Unlimited', whatsappMessages: 10000, metaVerificationAssistance: true, crm: true, businessLinks: 15,
        customerSupportAndTraining: true, webtara: true, appointo: true, domainAndHosting: true, aiSalesAgent24x7: true, website: true }
    ]
  };
  // The visible comparison, in the approved order: [i18n label key, field]. Booleans show a green check or a red cross,
  // numbers and 'Unlimited' / 'Limited' show the value, freeTrialDays shows "15 days" or a cross.
  var ROWS = [
    ['cmp.r.price', 'annualPriceINR'], ['cmp.r.trial', 'freeTrialDays'], ['cmp.r.coupons', 'coupons'], ['cmp.r.spin', 'spinTheWheel'],
    ['cmp.r.scratch', 'scratchCards'], ['cmp.r.loyalty', 'loyaltyPoints'], ['cmp.r.customers', 'customers'], ['cmp.r.scans', 'qrScans'],
    ['cmp.r.msgs', 'whatsappMessages'], ['cmp.r.meta', 'metaVerificationAssistance'], ['cmp.r.crm', 'crm'], ['cmp.r.links', 'businessLinks'],
    ['cmp.r.support', 'customerSupportAndTraining'], ['cmp.r.webtara', 'webtara'], ['cmp.r.appointo', 'appointo'], ['cmp.r.domain', 'domainAndHosting'],
    ['cmp.r.agent', 'aiSalesAgent24x7'], ['cmp.r.website', 'website']
  ];
  // Short highlights on each plan card (fields that are included or have a value), in this order. 'rewards' = all four reward tools.
  var HIGHLIGHTS = ['freeTrialDays', 'rewards', 'customers', 'qrScans', 'whatsappMessages', 'businessLinks', 'crm', 'webtara', 'appointo', 'metaVerificationAssistance', 'website', 'aiSalesAgent24x7', 'domainAndHosting'];
  var PLANS = CONFIG.plans.map(function (p, i) { return Object.assign({ rank: i + 1, price: p.annualPriceINR, trial: p.freeTrialDays > 0 }, p); });
  var api = {
    CONFIG: CONFIG, PLANS: PLANS, ROWS: ROWS, HIGHLIGHTS: HIGHLIGHTS, TRIAL_PLAN: CONFIG.trialPlanId,
    byId: function (id) { return PLANS.find(function (p) { return p.id === id; }) || null; },
    rank: function (id) { var p = api.byId(id); return p ? p.rank : 0; },
    trialDays: function () { return api.byId(CONFIG.trialPlanId).freeTrialDays; },
    // the plans that include a feature (used to say truthfully where a solution is available)
    plansWith: function (field) { return PLANS.filter(function (p) { var v = p[field]; return v === true || (typeof v === 'number' && v > 0) || (typeof v === 'string' && v); }).map(function (p) { return p.id; }); }
  };
  if (typeof module !== 'undefined') module.exports = api; else (root.AIQR = root.AIQR || {}).pricing = api;
})(typeof window !== 'undefined' ? window : globalThis);
