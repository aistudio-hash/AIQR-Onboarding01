# Amuwa AIQR Onboarding, V4 "Liquid Glass"

Frontend-only client onboarding for Amuwa AIQR: nine steps, vanilla JS / HTML / CSS, **no build step**. Palette: Deep Graphite `#1C1D20`, Soft Cloud White `#F2F4F1`, Sunshine Yellow `#FFC928`, Poppins, light and dark themes, subtle liquid glass.

This is branch `feat/aiqr-onboarding-v4`. The previous version lives, unchanged, on `feat/nine-slide-onboarding` (see [VERSION_HISTORY.md](VERSION_HISTORY.md)).

## Run

```bash
python3 -m http.server 8123   # then open http://localhost:8123/index.html
```

## The nine steps

| # | Step | What happens |
|---|------|--------------|
| 1 | Introduction | "Your Business Deserves a Smarter Digital Experience." and Let's Get Started, with the floating AIQR visual |
| 2 | Business category | 29 categories (18 core + 11 extended), search with English / Hindi / Marathi synonyms |
| 3 | Personalised setup | Business name, owner name, phone, city. Live storefront for the chosen category |
| 4 | Business problems | Owner scene and six problem cards. Popup (centred modal on desktop, bottom sheet on phones) with explanation, industry example and business impact |
| 5 | Solutions | 16 capabilities as a card grid, detail view with "Back to Solutions", and the "Try Your Customer's Experience" phone demo (simulated, nothing real is called) |
| 6 | Traditional vs Smart AIQR | Comparison, a scan animation and a "Scan QR" demo that opens the personalised profile |
| 7 | Plans + video | Basic / Startup / Enterprise from the approved matrix, one Subscribe per plan, one shared Start Free Trial, "See AIQR in Action" video (placeholder until supplied) |
| 8 | Subscription / trial form | Multi-step, prefilled from earlier steps, plan-relevant questions, review, consent. Nothing is paid, uploaded or activated |
| 9 | Completion | Truthful: shows "saved on this device, not sent" unless a server confirmed |

Always available: sticky bar with Back, Next, Save, Help, labelled progress, and a header "Start Free Trial" shortcut. Languages: English, Hindi, Marathi, Hinglish, Marathi + English (V4 strings are fully translated for English only; see [docs/ASSET_REPORT.md](docs/ASSET_REPORT.md)).

## Structure

```
index.html            entry, loads the scripts in dependency order
config/               plan-configuration.json (approved plan matrix) + logic.js
ob/config/            app (integration points), industries, pricing, rules, solutions
ob/core/              state, assets, ui, shell (routing and navigation)
ob/steps/             one file per step
ob/demos/             phone.js (demo phone), qr.js
ob/services/          lead, support, upload, video (frontend-ready, endpoints pending)
ob/styles/            tokens, base, steps, phone
ob/lang/              en, hi, mr, hing, mren + v4.js (V4 strings)
img/                  storefronts, scenes, owners, brand (WebP, lazy-loaded)
tests/                unit + browser tests
tools/                i18n / key checks
docs/                 ASSET_REPORT.md, PERFORMANCE.md, history/
```

More: [FRONTEND_ARCHITECTURE.md](FRONTEND_ARCHITECTURE.md), [INDUSTRY_CONFIG.md](INDUSTRY_CONFIG.md), [INTEGRATION_HANDOVER.md](INTEGRATION_HANDOVER.md), [WORK_LOG.md](WORK_LOG.md), [VERSION_HISTORY.md](VERSION_HISTORY.md).

## Test

```bash
node tests/unit/core.test.js && node tests/unit/logic.test.js
node tools/check-i18n.js && node tools/check-keys.js
node tests/browser/flow.js        # needs the dev server above and Playwright (see tests/browser/README.md)
```

Browser tests run in desktop Chromium with viewport emulation. They are not real-device tests.

## What is not connected

No backend, payment, activation, upload or WhatsApp is built here. Activation endpoints, support contacts, the document list and the official video are pending values in `ob/config/app.js`; the UI says so honestly instead of faking success. Details: [INTEGRATION_HANDOVER.md](INTEGRATION_HANDOVER.md).
