// Integration points. Anything left empty means "not connected yet": the UI says so instead of faking success.
(function () {
  var A = (window.AIQR = window.AIQR || {});
  A.config = {
    total: 6,
    logo: 'img/brand/amuwa-logo.png',   // original approved Amuwa logo and mark (fetched from the reference site assets)
    approvedJewellery: true,       // use the approved jewellery shopfront photo (sign replaced by live text) instead of the SVG fallback
    assist: { whatsapp: '', phone: '', callbackUrl: '' },  // approved contact number / callback endpoint, e.g. whatsapp: '91XXXXXXXXXX'
    referralUrl: '',               // endpoint that verifies a referral code and returns { valid, rep: { name, phone } }
    // Plan activation re-uses the existing lead workflow: CONFIG.saveUrl in config.js (same POST + local queue as story.html).
    draftKey: 'aiqr_ob_v1',
    // illustrative demo values, all editable here
    demo: { bill: 150, pct: 10, code: 'WELCOME10' },
    // Official feature video (a hosted MP4/WebM or a YouTube/Vimeo embed URL). Empty = the page shows "Feature video coming soon".
    featureVideo: '',
    // Backend that confirms a trial request and returns { ok: true, ref? }. Empty = requests are saved on this device only (CONFIG.saveUrl is a no-cors lead sink that cannot confirm).
    trialUrl: '',
    // Captions file (WebVTT) for the official video, if one is supplied.
    featureVideoCaptions: '',
    // Document upload for the WhatsApp API / verification step. PENDING: no upload, consent or storage contract has been supplied,
    // so the form shows "Provide later" only. When approved, fill in, for example:
    //   url: 'https://<approved-endpoint>', maxMB: 5, allowLater: true,
    //   consentText: { en: '...' },  docs: [{ id: 'gst', label: { en: 'GST certificate' }, plans: ['startup', 'enterprise'], accept: 'image/*,application/pdf' }]
    // Files are kept in memory only, never in the saved draft, and are sent as multipart/form-data after the request is accepted.
    upload: { url: '', docs: [], maxMB: 5, allowLater: true, consentText: null }
  };
})();
