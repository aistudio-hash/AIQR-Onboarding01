# Integrations and configuration

No secrets are in this project and none are needed to run it. Configuration is in JavaScript files edited by hand. Each pending integration below is ready to switch on; until then the UI states the truth instead of faking success.

## Pending integrations

| Integration | Where | Current value | What the UI does until it is set |
|---|---|---|---|
| Trial / subscription activation endpoint | `ob/config.js` `A.config.trialUrl` | empty | Requests are kept in this browser (`aiqr_pending`), page 6 says "saved on this device, not sent" with a retry. |
| Official feature explainer video | `ob/config.js` `A.config.featureVideo` (+ `featureVideoCaptions`, WebVTT) | empty | Page 4 shows "Feature video coming soon". Video never autoplays; controls on; captions track added when given. |
| Official customer support contact | `ob/config.js` `A.config.assist` `{ whatsapp, phone, callbackUrl }` | all empty | "Talk to Our Team" says no callback is set up and WhatsApp is unavailable. |
| Document upload, consent and storage | `ob/config.js` `A.config.upload` `{ url, docs, maxMB, allowLater, consentText }` | `url: ''`, `docs: []` | Step D shows "Documents: provide later" and asks the owner not to send documents. No file input is shown. |
| Referral code check | `ob/config.js` `A.config.referralUrl` | empty | The referral code is collected (optional, format-checked) and sent with the request; it is not verified. |

No endpoint URL, contact number, document list or activation response has been invented. Fill these in only with values approved by Amuwa.

## Request contract (as implemented in `ob/lead.js`)

- With `trialUrl` set: `POST <trialUrl>`, `Content-Type: application/json`, body:
  `shop, category, lang, choice (plan id), owner, city, phone (+91…), at (ISO time), kind ('trial' | 'subscribe'), consent, trialDays (trial only), refCode, address, maps, social { instagram, facebook, other } or { none: true }, whatsapp, website, noWebsite, whatsappApi ('yes' | 'no' | 'unsure'), docsLater`.
- Response: any 2xx means `received`. JSON `active: true` means `active`. JSON `ref` is shown as the reference. Non-2xx or a network error gives `fail` and queues the record locally.
- Without `trialUrl` but with `CONFIG.saveUrl` (root `config.js`): no-cors POST gives `sent` (left the device, receipt unconfirmed).
- With neither: queued in localStorage, state `saved`.
- Auth: none defined. If the real endpoint needs authentication, do not put a secret in front-end code; agree an approach first.
- Required fields today (page 5): name, phone, business name, category, complete address, WhatsApp API status, consent. Everything else is optional and validated only when filled. Change `ob/rules.js` if the real activation contract requires something different.

## Document upload (proposed shape, to be confirmed)

When `A.config.upload.url` and `docs` are set, step D shows one file input per document for the selected plan (`docs[].plans`), accepts images or PDF (camera or gallery on phones), enforces `maxMB`, and offers "Provide documents later" unless `allowLater: false`. Files stay in memory only and are sent after the request was accepted, as `multipart/form-data` (`kind`, `plan`, `ref`, `phone`, one field per document id). This shape is a proposal: replace it with the approved contract. Never request passwords, OTPs or API tokens.

## Plans

`config/plan-configuration.json` is the approved matrix; `ob/pricing.js` mirrors it and a unit test fails if they differ. Basic-only 15-day trial. Do not add limits, renewal terms or services that are not in that file.

## Storage

localStorage `aiqr_ob_v1` (draft, answers only) and `aiqr_pending` (unsent requests). Never tokens, credentials or documents.
