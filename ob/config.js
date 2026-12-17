// Integration points. Anything left empty means "not connected yet": the UI says so instead of faking success.
(function () {
  var A = (window.AIQR = window.AIQR || {});
  A.config = {
    total: 9,
    logo: 'img/brand/amuwa-logo.png',   // original approved Amuwa logo and mark (fetched from the reference site assets)
    approvedJewellery: true,       // use the approved jewellery shopfront photo (sign replaced by live text) instead of the SVG fallback
    assist: { whatsapp: '', phone: '', callbackUrl: '' },  // approved contact number / callback endpoint, e.g. whatsapp: '91XXXXXXXXXX'
    referralUrl: '',               // endpoint that verifies a referral code and returns { valid, rep: { name, phone } }
    // Plan activation re-uses the existing lead workflow: CONFIG.saveUrl in config.js (same POST + local queue as story.html).
    draftKey: 'aiqr_ob_v1',
    // illustrative demo values, all editable here
    demo: { bill: 150, pct: 10, code: 'WELCOME10' }
  };
})();
