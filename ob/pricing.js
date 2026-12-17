// Single source of truth for plans. Prices and entitlements follow the latest official price document.
// Cell values: true = included, false = explicitly excluded in the official plan, null = not listed,
// {n: 5000} = a number shown with the 'ft.msgs' label, 'limited' / '15' = link allowance, 'sub' = subject to eligibility and approval.
(function (root) {
  var PLANS = [
    { id: 'basic', rank: 1, price: 5000, monthly: 416.67, trial: 'Up to 15 days',
      feats: ['ft.trial', 'ft.coupons', 'ft.customers', ['ft.msgs', 5000], 'ft.limitedLinks'],
      excl: ['ft.noWebtara', 'ft.noAppointo', 'ft.noLoyalty'] },
    { id: 'startup', rank: 2, price: 10000, monthly: 833.33,
      feats: ['ft.trial', 'ft.coupons', 'ft.scans', 'ft.meta', ['ft.msgs', 5000], 'ft.dashboard', 'ft.links15', 'ft.support'], excl: [] },
    { id: 'enterprise', rank: 3, price: 25000, monthly: 2083.33, best: true,
      feats: ['ft.trial', 'ft.coupons', 'ft.scans', 'ft.meta', ['ft.msgs', 10000], 'ft.dashboard', 'ft.links15', 'ft.support', 'ft.domain', 'ft.agent', 'ft.appt', 'ft.seo', 'ft.theme'], excl: [] }
  ];
  var ADDON = { id: 'croco', setup: 3000, plan: 'enterprise' };
  // Scratch Card is deliberately absent: its plan-wise availability is not approved yet.
  var ROWS = [
    ['ft.trial', true, true, true],
    ['ft.coupons', true, true, true],
    ['ft.customers', true, null, null],
    ['ft.scans', null, true, true],
    ['ft.msgs', { n: 5000 }, { n: 5000 }, { n: 10000 }],
    ['ft.meta', null, 'sub', 'sub'],
    ['ft.dashboard', null, true, true],
    ['ft.links', 'limited', '15', '15'],
    ['ft.support', null, true, true],
    ['ft.webtara', false, null, true],
    ['ft.appointo', false, null, true],
    ['ft.loyalty', false, null, null],
    ['ft.domain', null, null, true],
    ['ft.agent', null, null, true],
    ['ft.appt', null, null, true],
    ['ft.seo', null, null, true],
    ['ft.theme', null, null, true]
  ];
  var api = {
    PLANS: PLANS, ADDON: ADDON, ROWS: ROWS,
    byId: function (id) { return PLANS.find(function (p) { return p.id === id; }) || null; },
    rank: function (id) { var p = api.byId(id); return p ? p.rank : 0; }
  };
  if (typeof module !== 'undefined') module.exports = api; else (root.AIQR = root.AIQR || {}).pricing = api;
})(typeof window !== 'undefined' ? window : globalThis);
