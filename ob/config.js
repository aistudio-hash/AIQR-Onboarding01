// Integration points. Anything left empty means "not connected yet": the UI says so instead of faking success.
// Every value below is safe to ship in the browser. Never put API keys, tokens or passwords here: anything in this file is public.
// See INTEGRATIONS_AND_CONFIG.md for the request and response shapes each endpoint must follow.
(function () {
  var A = (window.AIQR = window.AIQR || {});
  A.config = {
    total: 6,
    logo: 'img/brand/amuwa-logo.png',   // original approved Amuwa logo and mark (fetched from the reference site assets)
    approvedJewellery: true,       // use the approved jewellery shopfront photo (sign replaced by live text) instead of the SVG fallback
    draftKey: 'aiqr_ob_v1',
    // illustrative demo values, all editable here
    demo: { bill: 150, pct: 10, code: 'WELCOME10' },

    // ---- Trial and subscription activation (PENDING: endpoint not supplied yet) ----
    // trialUrl: Basic 15-day free trial. subscribeUrl: Basic, Startup and Enterprise paid subscriptions. url: one endpoint for both,
    // used only when the specific one is empty. HTTPS only (http is accepted for localhost while testing).
    // While all three are empty, requests go to leadSinkUrl if set (it cannot confirm anything, so the page says "sent"),
    // otherwise they are kept on this device and the page says "saved on this device". Nothing is ever shown as active
    // unless the server's reply says { "status": "active" }.
    activation: { trialUrl: '', subscribeUrl: '', url: '', timeoutMs: 20000, leadSinkUrl: '' },

    // ---- Customer support (PENDING: official contact details not supplied yet) ----
    // phone: '+91XXXXXXXXXX', email: 'support@...', whatsapp: '91XXXXXXXXXX' (digits only), hours: { en: 'Mon to Sat, 10 am to 7 pm' },
    // callbackUrl: HTTPS endpoint that accepts a callback or demo request (JSON), demoUrl: a booking page for product demos.
    // Empty options are shown as "Not available yet" (or hidden when hideUnavailable is true). Never invent a number or address.
    support: { phone: '', email: '', whatsapp: '', hours: null, callbackUrl: '', demoUrl: '', hideUnavailable: false },

    // ---- Feature explainer video on the pricing page (PENDING: official video not supplied yet) ----
    // src: a hosted MP4 or WebM file (or a path inside this site), poster: a still image, captions: a WebVTT file.
    // embed: a YouTube (youtube-nocookie) or Vimeo player URL, used only when src is empty. Never autoplays.
    video: { src: '', poster: '', captions: '', captionsLang: 'en', embed: '' },

    // ---- Document upload for WhatsApp Business API onboarding (PENDING: document list and storage not confirmed) ----
    // Uploads stay switched off until enabled is true AND url is set. Files are sent straight to url (HTTPS) as multipart/form-data
    // when the customer picks them, are never written to the saved draft, and only the server's file id is kept.
    // docs: [{ id: 'gst', label: { en: 'GST certificate', hi: '...' }, hint: { en: '...' }, required: true, plans: ['startup', 'enterprise'] }]
    // types: allowed MIME types. maxMB: size limit per file. allowLater: customers may send documents later.
    upload: {
      enabled: false, url: '', docs: [], maxMB: 5, allowLater: true, consentText: null,
      types: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
    }
  };
})();
