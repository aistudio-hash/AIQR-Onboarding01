# Amuwa AIQR client onboarding (six pages)

`index.html` is the onboarding: a six-page customer journey, vanilla JS/HTML/CSS, no build step. Open it through any static server (for example `python3 -m http.server`).

## The six pages

| # | Page | What happens |
|---|------|--------------|
| 1 | Let's build your business | Business name and category (required), your name and phone (optional, validated when filled). A live storefront shows the name as the real signboard. CTA "Let's Get Started". |
| 2 | The problem | An owner photograph for the selected category (`img/owners`, 13 keys, desktop and phone crops) with seven tappable problem cards. Explored cards are marked, Escape closes a card, Continue is never gated. |
| 3 | A better way | Seven solutions (A to G) as tabs, each with a live, labelled demo: A dashboard, B WebTara agent, C social / Meta Ads (simulated) / Meta verification assistance / WhatsApp Business API, D website + SEO / AEO / GEO, E QR business profile + location, F coupon / spin wheel / scratch card, G booking (hidden for categories without appointments). A problem-to-solution selector highlights the answers; each category has its own "best fit" three. |
| 4 | Plans | The official plans from `ob/pricing.js`, one Subscribe request per plan, the feature video block, "Talk to Our Team", a three-plan comparison table and one shared Start Free Trial button (Basic). |
| 5 | Free trial | Review of page 1 data and a short form (name, phone, city, consent). Duplicate submits are blocked. |
| 6 | Confirmation | A celebration modal (bottom sheet on phones) whose wording follows the real request state. |

Back, Continue, Skip animation, Save and resume, sales assistance, language (English, Hindi, Marathi, Hinglish, Marathi + English) and light/dark theme are always on screen. Phones (max-width 899px) use `ob/mobile.css` and `ob/mobile.js`.

## Files (`ob/`)

- `config.js` settings (`A.config`): `total` pages, `assist`, `featureVideo`, `trialUrl`, `demo` sample values. `core.js` state, i18n, draft (key `aiqr_ob_v1`, v1 drafts are migrated). `rules.js` validation and profile completion. `pricing.js` official plans. `industries.js` 16 categories, owner/booking/best-fit mapping. `sfmap.js` generated storefront signboard map (`tools/build-sfmap.js`).
- `assets.js` asset registry (owner photograph, storefront art). `photos.js` per-industry photos and the WebTara sprite helper. `ui.js` components. `motion.js` timeline. `stage.js` stage engine and `A.storefront`. `app.js` shell. `lead.js` trial and subscription submission. `mobile.js` phone behaviour.
- `p1.js` to `p6.js` the six pages. `d-*.js` the reusable demos (`d-loc`, `d-social`, `d-web`, `d-book`, `d-dash`, `d-more`).
- `lang/{en,hi,mr,hing,mren}.js` every string. `ob.css` tokens and shell, `cine.css` stage, `demos.css`, `v2-c3` to `v2-c7.css` demo styles, `owner.css` page 2, `pages.css` pages 3 to 6, `mobile.css` phones.

## Checks

```bash
node --test ob/core.test.js     # prices, phone parsing, page validation, completion, industries, no promised results
node tools/check-i18n.js        # same keys and placeholders in all five languages
node tools/check-keys.js        # every literal t('key') exists in English
```

Browser checks (Playwright, Chromium only) are not committed.

## Honest request states (`ob/lead.js`)

| State | Meaning | Wording |
|-------|---------|---------|
| `received` | `A.config.trialUrl` answered 2xx | Request received |
| `active` | the server JSON said `active: true` | Trial is active; confetti |
| `sent` | the request left the device (`CONFIG.saveUrl`, no-cors, so receipt cannot be confirmed) | Sent, awaiting confirmation |
| `saved` | no endpoint configured; kept in this browser only | Not sent |
| `fail` | network error; kept in this browser only | Could not send, retry |

Nothing is ever shown as active unless the server says so. A reference number appears only when the server returns one.

## Behaviour you should know

- The draft stays in this browser (`localStorage`). It holds answers only, never tokens, credentials or documents.
- Every demo is labelled illustrative or simulated. No page promises revenue, rankings, Meta verification or AI citations.
- WebTara and the Amuwa logo are the original approved assets (`img/tara`, `img/brand`). Storefront art is in `img/art/storefronts`; car wash reuses the automobile architecture art.

## Missing integrations (needs your input)

- Trial and subscription endpoint: `A.config.trialUrl` (empty). Until set, requests are saved in this browser, or sent only through `CONFIG.saveUrl`.
- Official feature video: `A.config.featureVideo` (mp4/webm, YouTube or Vimeo URL). Until set, page 4 shows "Feature video coming soon".
- Support contact: `A.config.assist` (WhatsApp, phone, callback URL) is empty, so "Talk to Our Team" says no callback is configured.
- Trial length conflict to confirm: `ob/pricing.js` says "Up to 15 days", the root `config.js` has `trialDays: 7`. The UI follows `pricing.js`.
- Commercial details to confirm: tax, renewal, payment and activation terms; CrocoDial setup wording.
