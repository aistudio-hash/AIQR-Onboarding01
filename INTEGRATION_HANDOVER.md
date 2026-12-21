# Integration handover (V4)

For the backend and operations team. The front end is finished against these contracts; each pending item below needs a value or an endpoint from Amuwa, never an invented one.

## Backend dependencies at a glance
1. Activation endpoint(s) for the trial and the subscriptions (`activation.*`).
2. Official support contacts and a callback or demo URL (`support.*`).
3. Approved document list, storage endpoint and consent text (`upload.*`).
4. Official "See AIQR in Action" video file and poster (`video.*`).
5. Intended QR demo destination if a real QR is wanted (the scan demo is an in-page simulation today).

# Integrations and configuration

No secrets are in this project and none are needed to run it. Every integration is configured in `ob/config/app.js`, which is public browser code: never put API keys, tokens or passwords there. Each pending integration below is built and tested against mock endpoints and switches on by filling in its values. Until then the page tells the truth (for example "saved on this device", "Not available yet", "Feature video coming soon") instead of faking success.

No endpoint URL, contact number, email address, representative, document list or activation response has been invented. Fill these in only with values approved by Amuwa.

## Status

| Integration | Config (`A.config`) | Status | What the customer sees until it is set |
|---|---|---|---|
| Trial and subscription activation | `activation { trialUrl, subscribeUrl, url, timeoutMs, leadSinkUrl }` | PENDING: endpoint not supplied | Request kept on this device (`aiqr_pending`); completion step says "Details saved on this device, request not sent" with Try again. |
| Feature explainer video | `video { src, poster, captions, captionsLang, embed }` | PENDING: video not supplied | Plans step shows a quiet "Feature video coming soon" panel. |
| Customer support | `support { phone, email, whatsapp, hours, callbackUrl, demoUrl, hideUnavailable }` | PENDING: contacts not supplied | Support menu lists the four options as "Not available yet" with a short honest note (or hides them if `hideUnavailable: true`). |
| Document upload | `upload { enabled, url, docs, types, maxMB, allowLater, consentText }` | PENDING: document list and storage not confirmed | Form step 3 shows "Documents: provide later" and asks customers not to send documents. No file input. |

## 1. Activation (trial and subscriptions), `ob/services/lead.js`

Two separate workflows:

| Customer action | Kind | Plan | Endpoint used |
|---|---|---|---|
| Start Free Trial (header shortcut, or the shared button under the plans) | `trial` | always `basic`, 15 days | `trialUrl`, else `url` |
| Subscribe on Basic / Startup / Enterprise | `subscription` | the plan chosen | `subscribeUrl`, else `url` |

- Only `https://` URLs, paths on this site, or `http://localhost` (testing) are accepted; anything else is refused and not sent.
- Before sending, the body is rebuilt and validated by `A.rules.request()` (unit tested): required fields present, consent given, the plan exists, a trial is only Basic, and a `requestId` is present. If anything is wrong nothing is sent and the form returns to the step to fix.
- Request: `POST`, `Content-Type: application/json`, `Accept: application/json`, `Idempotency-Key: <requestId>`, no cookies (`credentials: 'omit'`), timeout `timeoutMs` (default 20 s).
- The `requestId` (UUID) stays the same for every retry of the same kind and plan, so the server can ignore duplicates. Switching plan or kind creates a new one. The Send button is disabled while sending and only one request can be in flight.
- Body (proposed contract, confirm with the backend):

```json
{
  "requestId": "uuid", "kind": "trial | subscription", "source": "aiqr-onboarding", "lang": "en",
  "plan": { "id": "basic", "trialDays": 15 }  /* or */  { "id": "startup", "billing": "annual", "priceINR": 10000 },
  "customer": { "name": "...", "phone": "+91XXXXXXXXXX" },
  "business": { "name": "...", "category": "jewellery", "categoryOther": "", "address": "...", "mapsUrl": "" },
  "digital": { "social": { "instagram": "", "facebook": "", "other": [] } /* or { "none": true } */,
               "whatsapp": { "sameAsPhone": true, "number": "+91XXXXXXXXXX" }, "website": "", "noWebsite": false },
  "whatsappApi": { "status": "yes | no | unsure | ''", "documentsLater": true, "documents": [{ "type": "gst", "id": "server-file-id", "name": "...", "size": 123, "mime": "application/pdf" }] },
  "referralCode": "", "consent": { "given": true, "text": "<English consent sentence shown>" }, "submittedAt": "ISO time"
}
```

- Expected reply (proposed): `2xx` JSON `{ "status": "received" | "active", "ref": "optional reference" }`. `409` with `{ "duplicate": true }` is treated as already received. Anything else (4xx, 5xx, timeout, network) is a failure: the body is kept on this device (one copy per `requestId`) and the completion step offers Try again with the same `requestId`.
- "Active" is shown only when the reply says `status: "active"`. Confetti only for `received` or `active`.
- `leadSinkUrl` (optional): a no-cors sink such as a sheet script. It cannot confirm anything, so the page only says "sent".
- Authentication: none defined. If the real endpoint needs it, do not put a secret in this front-end; agree a server-side approach (for example a same-site proxy or signed short-lived token) first.

### Form fields (`ob/steps/form.js`, rules in `ob/config/rules.js`)

| Required | Optional or conditional |
|---|---|
| Customer name, phone, business name, business category (and "other" text when chosen), complete business address (10+ characters), consent | Referral code, Google Maps link, Instagram / Facebook / other links (or "I don't have social media pages yet"), business WhatsApp number (or "Same as my personal phone number"), website (or "I don't have a website"), WhatsApp Business API status, documents (required only when `upload.docs[].required` and the customer did not choose "Provide later") |

Answers from chapter 1 (business name, category, name, phone) are prefilled into the form and into the support callback form, so nothing is typed twice. Optional fields are validated only when filled in.

## 2. Feature video, `ob/services/video.js`

- `src`: an HTTPS `.mp4` / `.webm` file (or a path in this site). Gets the custom player: play/pause, seek, time, mute, volume (hidden on small phones, where the device buttons control volume), fullscreen (iPhone uses native fullscreen), keyboard (space / k). `preload="none"`, `playsinline`, never autoplays. A load error shows "The video could not be loaded".
- `poster`: still image. `captions`: WebVTT file (+ `captionsLang`).
- `embed`: a `youtube-nocookie.com`, `youtube.com` or `player.vimeo.com` player URL, used only when `src` is empty. Loaded only after the customer clicks (no third-party request before that).

## 3. Customer support, `ob/services/support.js`

One compact menu opened from the header help button, the footer Help button, "Get help" on the plans step and "Get help" on the completion step. No floating buttons.

| Option | Needs | Behaviour |
|---|---|---|
| Contact support | `phone` and/or `email` | Shows the number / address as text plus `tel:` / `mailto:` links, and `hours`. |
| WhatsApp assistance | `whatsapp` (digits, with country code) | Opens `wa.me` with a short prefilled message. |
| Request a callback | `callbackUrl` (HTTPS) | Prefilled name and phone, preferred time; `POST` JSON `{ type: 'callback', name, phone, preferredTime, business, category, plan, page, lang, at }`. Says "received" only on a 2xx reply. |
| Product demo | `demoUrl` (booking page) or `callbackUrl` | Opens the booking page, or sends the same request with `type: 'demo'`. |

## 4. Document upload, `ob/services/upload.js`

Switched off until `enabled: true` **and** an HTTPS `url` **and** a confirmed `docs` list are set. Then, per document that applies to the plan (`docs[].plans`):

- Take Photo (rear camera, phones only) and Choose File (gallery or files).
- Checks the type against `types` (default PDF, JPEG, PNG, WebP) and size against `maxMB`; empty files are refused.
- Uploads straight away as `multipart/form-data` (`file`, `docType`, `requestId`, `kind`) with a real progress bar; no cookies. Expected reply (proposed): `2xx` JSON `{ "id": "server-file-id" }`.
- Preview (image thumbnail, opens larger; PDF shows a file badge), Remove, Replace, Cancel during upload, and "Provide documents later" unless `allowLater: false`.
- Only the server's file id, name, size and type are kept in the draft and sent with the activation request. File contents are never stored in the browser.
- Do not request passwords, OTPs, API tokens, or documents that are not on the approved list.

Example, to be replaced with the approved list:

```js
upload: { enabled: true, url: 'https://<approved-endpoint>', maxMB: 5, allowLater: true,
  consentText: { en: '...' }, types: ['application/pdf', 'image/jpeg', 'image/png'],
  docs: [{ id: '<doc-id>', label: { en: '<approved name>', hi: '...' }, hint: { en: '...' }, required: true, plans: ['startup', 'enterprise'] }] }
```

## Plans

`config/plan-configuration.json` is the approved matrix; `ob/config/pricing.js` mirrors it and a unit test fails if they differ. Basic-only 15-day trial. Do not add limits, renewal terms or services that are not in that file.

## Storage in the browser

localStorage `aiqr_ob_v4` (draft: answers and uploaded-file ids only) and `aiqr_pending` (unsent requests, one per `requestId`). Never tokens, credentials or file contents.

## Tests for these integrations

- `node tests/unit/core.test.js && node tests/unit/logic.test.js`: required/optional rules, documents rule, request body for the trial and all three subscriptions, plan/kind checks, no secrets in the body.
- `tests/browser/states.js`: mocked endpoints for trial, Basic, Startup, Enterprise; received, active, network failure, HTTP 500, HTTP 422, 409 duplicate, timeout; separate endpoints; double click sends once; retry keeps the same Idempotency-Key; unsafe URLs refused.
- `tests/browser/services.js`: support menu ("Not available yet" until configured), video placeholder and player (never autoplays), documents "provide later". All with mock endpoints only.
