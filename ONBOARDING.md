# Amuwa AIQR client onboarding (six pages)

`index.html` is the onboarding: a six-page customer journey, vanilla JS/HTML/CSS, no build step. Open it through any static server (for example `python3 -m http.server`).

## The six pages

| # | Page | What happens |
|---|------|--------------|
| 1 | Your digital business | Heading "Let's build your digital business." with no sub heading. Business name and category (required, one searchable dropdown), your name and phone (optional, validated when filled). A live storefront shows the name on the signboard. |
| 2 | Business problems | Tagline "Business owners deserve sleep too." The owner photograph for the selected category (`img/owners`, 13 keys, desktop and phone crops) with seven large problem bubbles around the owner (two-column cards on phones, one column under 360px). A bubble opens a popup (centred modal on desktop, bottom sheet on phones) with the owner's line, this industry's example and what it costs; Previous/Next move through the seven; focus returns to the bubble. No solution pitch, Continue is never gated. |
| 3 | Solutions | Seven cards only (CRM & Analytics, WebTara, Digital Marketing & WhatsApp, Website SEO AEO & GEO, Google Location & Social Links, Customer Retention & Rewards, Appointo), 3 / 2 / 1 columns. A card opens its detail view: problems it solves, a short explanation, where it is available (read from the plan matrix) and the working demo, personalised to the business. "Back to Solutions" restores scroll and focus. CTA "Find My Plan". |
| 4 | Plans | Three cards (Basic, Startup, Enterprise) from the approved matrix, each with its own Subscribe button; the feature video (custom player with play/pause, seek, mute, volume and fullscreen, never autoplays; a quiet placeholder until a video is configured); "Get Help" (support menu); the 18-row comparison (green check / red cross with accessible labels, real values elsewhere, no dashes); one shared Start Free Trial button below it. |
| 5 | Sign up | One form for every Subscribe and Start Free Trial button: A personal (name, phone, referral code), B business (name, category, complete address, Google Maps link), C digital (Instagram, Facebook, other links, business WhatsApp with "Same as my personal phone number", website with "I don't have a website"), D WhatsApp Business API status (optional) and documents (upload component, off until configured; "provide later"), E review (optional answers shown only when given) with edit links and consent. Required: name, phone, business name, category, address, consent. Values are prefilled from page 1 and kept in the draft. |
| 6 | Done | Confirmation modal (bottom sheet on phones) with the storefront, selected plan, trial or subscription, the real request state, next steps, summary download and assistance. Confetti only for a server-confirmed state. |

Always on screen: the header Start Free Trial button (pages 1 to 5), Back, Continue, Skip animation, Save (saves to this device, with status feedback), Help (one compact support menu, `ob/support.js`), language (English, Hindi, Marathi, Hinglish, Marathi + English) and light/dark theme. Phones (max-width 899px) use `ob/mobile.css` and `ob/mobile.js`.

## Plans

`config/plan-configuration.json` is the approved matrix. `ob/pricing.js` holds the same values (a unit test keeps them identical) and is the only source the UI reads. The 15-day free trial is Basic only: every Start Free Trial button sets plan `basic` and flow `trial`; Subscribe sets the paid plan and flow `subscribe`. WebTara (Startup, Enterprise) and the 24/7 AI Sales Agent (Enterprise) are shown as separate entitlements. Basic business links are "Limited" because no count was supplied.

## Files (`ob/`)

- `config.js` settings (`A.config`): `activation`, `support`, `video`, `upload` (all pending, see `INTEGRATIONS_AND_CONFIG.md`), `demo` sample values. `core.js` state, i18n, draft (key `aiqr_ob_v1`, v1 drafts are migrated). `rules.js` validation and profile completion. `pricing.js` plans. `industries.js` 16 categories, owner/booking mapping. `sfmap.js` generated storefront signboard map (`tools/build-sfmap.js`).
- `assets.js` asset registry. `photos.js` per-industry photos and the WebTara sprite helper. `ui.js` components (incl. `U.sheet` popup). `motion.js` timeline. `stage.js` stage engine and `A.storefront`. `app.js` shell, `A.startTrial`, `A.subscribe`. `lead.js` trial / subscription activation (validation, idempotency key, timeout, honest states). `upload.js` document upload. `video.js` feature video player. `support.js` support menu. `mobile.js` phone behaviour.
- `p1.js` to `p6.js` the six pages. `d-*.js` the reusable demos.
- `lang/{en,hi,mr,hing,mren}.js` every string. `ob.css` tokens, shell, popup sheet; `cine.css` stage; `demos.css`; `v2-c3` to `v2-c7.css` demo styles; `owner.css` page 2; `pages.css` pages 3 to 6; `mobile.css` phones.

## Checks

```bash
node --test ob/core.test.js logic.test.js   # plan matrix = approved file, phone parsing, page validation, activation request, completion, industries, no promised results
node tools/check-i18n.js                    # same keys and placeholders in all five languages
node tools/check-keys.js                    # every literal t('key') exists in English
```

Browser checks (Playwright, Chromium only) are in `tests/browser/` (see the README there).

## Honest request states (`ob/lead.js`)

| State | Meaning | Wording |
|-------|---------|---------|
| `received` | the activation endpoint answered 2xx (or 409 duplicate) | Trial / subscription request received |
| `active` | the server JSON said `status: "active"` | Trial / subscription is active; confetti |
| `sent` | the request left the device through `activation.leadSinkUrl` (no-cors, so receipt cannot be confirmed) | Sent, awaiting confirmation |
| `saved` | no endpoint configured; kept in this browser only (`aiqr_pending`) | Not sent |
| `fail` | network error, timeout or non-2xx; kept in this browser only (one copy per request id) | Could not send, retry with the same request id |

Nothing is shown as active unless the server says so. A reference appears only when the server returns one. No payment is taken anywhere.

## Behaviour you should know

- The draft stays in this browser (`localStorage`). It holds answers only, never tokens, credentials or file contents. Once uploads are configured, only the server's file id, name, size and type are kept.
- Every demo is labelled illustrative or simulated. No page promises revenue, rankings, Meta verification or AI citations.
- WebTara and the Amuwa logo are the original approved assets (`img/tara`, `img/brand`).
- The older Hindi story page (`story.html` with root `app.js`, `scenes.js`, `voice.js`, `styles.css`, `config.js`, `audio/`) was removed on 2026-12-19: it was not linked from the onboarding and showed outdated plans and a 7-day trial. It remains in git history.

## Pending integrations (needs your input)

See `INTEGRATIONS_AND_CONFIG.md`. In short: trial/subscription endpoint, official feature video, official support contact, and the document upload / consent / storage contract. Until each is supplied the UI says so truthfully.
