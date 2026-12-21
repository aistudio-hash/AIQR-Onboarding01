// The sixteen solutions shown in step 5, grouped. Text lives in ob/lang under 'sol.<id>.t|b|d|u'.
//   phone  the customer-phone experience that demonstrates it (ob/demos/phone.js), or '' when it has its own illustration
//   field  the plan-matrix field that says where it is included (ob/config/pricing.js). '' = not listed in the plan comparison,
//          so no plan is named. Never imply that every solution is part of every plan.
//   note   optional extra i18n key shown under the availability line
(function (root) {
  function S(id, icon, group, phone, field, note) { return { id: id, icon: icon, group: group, phone: phone, field: field, note: note || '' }; }
  var GROUPS = ['find', 'talk', 'reward', 'grow'];
  var LIST = [
    S('profile', 'qr', 'find', 'home', 'businessLinks'), S('catalogue', 'bag', 'find', 'catalogue', ''), S('location', 'pin', 'find', 'directions', 'businessLinks'), S('social', 'users', 'find', 'social', 'businessLinks'),
    S('wabiz', 'wa', 'talk', 'whatsapp', 'whatsappMessages'), S('agent', 'sparkle', 'talk', 'agent', 'aiSalesAgent24x7'), S('webtara', 'chat', 'talk', 'agent', 'webtara'), S('appointo', 'calendar', 'talk', 'booking', 'appointo'),
    S('coupons', 'tag', 'reward', 'coupon', 'coupons'), S('spin', 'wheel', 'reward', 'spin', 'spinTheWheel'), S('scratch', 'scratch', 'reward', 'scratch', 'scratchCards'), S('loyalty', 'trophy', 'reward', 'loyalty', 'loyaltyPoints'), S('crm', 'chart', 'reward', '', 'crm'),
    S('meta', 'shield', 'grow', '', 'metaVerificationAssistance', 'sol.meta.note'), S('smm', 'megaphone', 'grow', '', '', 'sol.smm.note'), S('website', 'globe', 'grow', 'website', 'website')
  ];
  var api = { LIST: LIST, GROUPS: GROUPS, byId: function (id) { return LIST.find(function (s) { return s.id === id; }) || null; } };
  if (typeof module !== 'undefined') module.exports = api; else (root.AIQR = root.AIQR || {}).solutions = api;
})(typeof window !== 'undefined' ? window : globalThis);
