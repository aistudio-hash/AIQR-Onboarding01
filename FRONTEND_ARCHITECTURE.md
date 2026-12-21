# Frontend architecture

Classic `<script>` files (no bundler, no modules) share one global, `window.AIQR` (written `A`). Load order is set in `index.html`: logic, config, core, lang, services, demos, steps.

## Layers

| Layer | Files | Role |
|---|---|---|
| Config (single source of truth each) | `ob/config/industries.js`, `solutions.js`, `pricing.js`, `rules.js`, `app.js`; `config/plan-configuration.json` | Industries and their assets; the 16 solutions; the plan matrix (a unit test fails if `pricing.js` and the JSON differ); validation rules; integration points |
| Core | `ob/core/state.js`, `assets.js`, `ui.js`, `shell.js` | Draft state and persistence; image paths with lazy loading; DOM helpers (`A.h`), sheets, modals, fields; routing, navigation, progress |
| Steps | `ob/steps/{intro,category,setup,problems,solutions,compare,plans,form,done}.js` | Each registers `A.steps[n] = function (ctx) {...}` and returns `{cta, fields, hideNext, onNext, onBack, ctaText}` |
| Demos | `ob/demos/phone.js`, `qr.js` | Simulated customer phone (browse, chat, call, directions, social, feedback, coupon, spin, scratch, loyalty, booking, website, AI agent) |
| Services | `ob/services/{lead,support,upload,video}.js` | Backend-ready, off or "not available yet" until configured |
| i18n | `ob/lang/*.js` | `A.strings` (base) and `A.strings4` (`v4.js`); lookup `strings4[lang]`, `strings[lang]`, `strings4.en`, `strings.en`, key |

## Key conventions
- **Routing:** hash `#/1`..`#/9`; `A.go`, `A.back`, `A.next`. The app scrolls inside `.view`.
- **DOM:** `A.h(tag, attrs, ...children)`; `ns: 1` for SVG; `on: {}` for listeners.
- **Text:** `A.t(key, vars)`; callers pass vars (`A.vars()`).
- **State:** `A.state` / `A.set`; the draft is stored in localStorage as `aiqr_ob_v4`. It holds answers only, never tokens, credentials or documents.
- **Validation:** `A.rules.errors(state, page)` is the only place that decides what is required.
- **Honesty:** nothing is "Active" unless a server replies `status: "active"`. Demos are labelled illustrative or simulated and never call real numbers, send WhatsApp or submit appointments.
- **Theme:** CSS custom properties in `ob/styles/tokens.css`; dark theme switches the storefront image variant. The phone UI stays light.
- **Responsive:** mobile-first, 320 to 1440px, no horizontal overflow, 44px targets, safe-area aware bottom bar, `prefers-reduced-motion` honoured.

## Tests
`tests/unit` (Node, no dependencies) and `tests/browser` (Playwright, desktop Chromium with viewport emulation): `flow`, `phone`, `matrix` (29 industries, 5 languages, 7 viewports x 2 themes), `a11y` (axe-core), `states` (mocked endpoints), `services`. See `tests/browser/README.md`.
