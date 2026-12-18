# Amuwa AIQR cinematic onboarding (nine chapters)

`index.html` is the onboarding. It is nine chapters of a short interactive film: a situation, short lines revealed one at a time, a punchline, the AIQR answer as a live demo, then one contextual question. Chapter 2 is the only plain form, on purpose. `story.html` is the older auto-playing story and is untouched. No build step: open `index.html` through any static server.

## Chapters

| # | Scenes | Live demo | Asks |
|---|--------|-----------|------|
| 1 Scroll film | none (one hook line: "Warning: Your customers might actually come back.") | six photographic scenes scrubbed by scroll: enter café, ₹150 bill + AIQR standee, scan, rewards (Coupon / Wheel / Scratch, illustrative 10%: ₹150 → ₹135), opt-in + WhatsApp offer, return + CTA to slide 2 | nothing |
| 2 Your business | none | searchable category list, name, optional referral, storefront with live signboard | category, name, referral |
| 3 Location | none (story lines, then progressive address) | maps phone + the owner's own storefront, route animates | address, locality, city, state, PIN, maps link |
| 4 Social & WhatsApp (2 acts) | social-scroll; closed-shop, late-night-enquiry | Instagram/Facebook phones; WhatsApp night-shift chat (simulated) | IG, FB (+ "don't have"); number, API yes/no/not sure |
| 5 Website & AI (2 acts) | online-discovery, closed-shop | personalised website, SEO/AEO/GEO drawer, AI Sales Agent chat (simulated) | website, URL/interest; agent |
| 6 Appointments | missed-call | booking simulation with the owner's services; notification says "request" | yes/no + config |
| 7 Analytics | none (minimal) | demo dashboard (labelled), 1,250 / 450 / 280 / 180 / 95 / 35 | nothing |
| 8 ROI | none | live ROI, inputs asked one step at a time | assumptions (illustrative) |
| 9 Plans | none | official plan cards, comparison, editable summary | plan, confirmation |

Back / Continue / Skip animation / Save & resume / assistance / language / theme are always on screen. Skip shows every beat at once; a finished chapter, a language or theme change, and reduced motion all re-render instantly instead of replaying.

## Files (`ob/`)

- `assets.js` central asset registry (`A.assets`). Components ask for art by key and never hard-code a path. `A.fitSign` fits a business name into a signboard (one line, then two, then smaller).
- `motion.js` shared timeline (`line / scene / run / wait / clear`, `skip`, `cancel`). Timers are cancelled on navigation. `*word*` in a string becomes an emphasised keyword.
- `stage.js` stage (art + kinetic copy + live demo + question card), `A.storefront`, `A.stage.mount`.
- `film.js` + `film.css` Slide 1 only: the scroll film (`A.film`). Photos in `img/film/` (six AI-generated stills, 1672×941 WebP, see `img/film/README_FIRST.txt`); every word, the AIQR code, bill, reward screens and WhatsApp UI are live HTML/CSS over them. All CSS is scoped under `.film`; `stage.js` `mountFilm` mounts it, so slides 2–9 are untouched. Camera = per-scene keyframes (landscape `L`, portrait `P`); scenes change through a warm colour dip, never a morph, because the stills are close but not identical. `?film=still`, reduced motion, Save-Data or a weak device give a stacked still version with no scroll scrubbing. Skip intro, Escape and the final button all go to slide 2.
- `c1.js`–`c9.js` the chapters (c1 only hands over to the film). `app.js` shell: header, footer, navigation, save & resume, assistance.
- `core.js` state, i18n, draft. `rules.js` validation. `calc.js` ROI maths. `pricing.js` official plans. `industries.js` 15 business types.
- `lang/{en,hi,mr,hing,mren}.js` every string. `cine.css` stage, `ob.css` shell and tokens, `demos.css` demo components.

## Assets and fallbacks

- v2 (photographic): story scenes use real photographs in `img/film/` (the closed-shop and navigation scenes show the owner's own storefront at night). The flat vector scene SVGs and the light storefront SVGs were removed; no flat/cartoon humans remain anywhere. The only stylised character is the original WebTara mascot (`img/tara/*.webp`, sprite sheets copied unmodified from the Ai-Webtara repo; `AIQR.tara.el(pose, px)` in `ob/photos.js`).
- `img/art/storefronts/<industry>-dark.svg` (13) are the warm evening storefronts used in both themes, with a blank signboard and no text; `<industry>.sign.json` holds each signboard rectangle and text colour (`node tools/build-sfmap.js`). Jewellery uses the supplied raster storefront `img/photo/jewellery-storefront.webp` with a live HTML signboard (`SF_JEWEL` in `ob/assets.js`). The business name is always live HTML.
- `ob/photos.js`: per-industry photo registry (`A.photos.set(cat)`). Salon and jewellery use supplied photography; cafe/restaurant/bakery, clothing, automobile, education and real-estate use the WebTara showcase photos; electronics, healthcare, pharmacy, fitness, grocery and other have no supplied photography yet and fall back to storefront-art crops (`placeholder: true`). Drop real photos into `img/photo/` and add them to the registry.
- `img/art/asset-manifest.json` is the original hand-over manifest and is no longer read by the code.
- The reference site's other scene JPGs have baked text and fake UI, so they are not used. `img/brand/amuwa-logo.png` and `amuwa-mark.png` are the original approved logo files.
- No approved cafe scene exists, so chapter 1 uses the SVG cafe scenes. `fitness` has its own storefront. `pharmacy` is a new type.
- Category list: searchable combobox (`ob/c2.js`), no icons in options, subtle selected background, keyboard navigation, flips upward when space is short.
- Profile completion (`ob/rules.js`) counts a field only when valid, applicable and its chapter has been reached (`maxSlide`). It is separate from chapter progress.

## Checks

```bash
node --test ob/core.test.js          # state, rules, ROI maths, pricing, industries
node tools/check-i18n.js             # same keys and placeholders in all five languages
node tools/check-keys.js             # every literal t('key') exists in English
```

Browser checks were run with Playwright against a static server (not committed): all nine chapters end to end at 360–1920 px, five languages, both themes, skip, reduced motion, reload-resume, language and theme switching, wheel result vs pointer, scratch card, booking, ROI, plans, summary editing, and an axe scan (clean).

## Behaviour you should know

- The draft is saved in this browser only (`localStorage`, key `aiqr_ob_v1`). It holds answers, never credentials or documents. Progress (chapter n/9) is separate from profile completion.
- Every demo is labelled illustrative or simulated. Nothing marks a feature Active; statuses are provided / requested / not required / pending verification / pending activation.
- "Start free trial" reuses `CONFIG.saveUrl` and the local lead queue from `config.js` / `logic.js`. With no `saveUrl` it says the request is saved on this device, not sent.

## Missing integrations (needs your input)

- Sales assistance: `A.config.assist` in `ob/config.js` (WhatsApp number, callback URL). Empty means the UI says it is not connected. No number or representative is invented.
- Referral validation endpoint: `A.config.referralUrl`. Until set, codes are only format-checked and marked pending verification.
- Meta verification, WhatsApp API activation, domain/hosting, booking and AI agent are requests only; nothing is provisioned from this page.

## Commercial details to confirm

- Scratch Card plan availability (shown as an illustrative reward only, never in plan lists).
- Tax, renewal, payment and activation terms, and whether "up to 15 days" free trial applies to all plans.
- CrocoDial ₹3,000 setup wording and Enterprise message allowance (10,000, not added to Startup's 5,000).

## v3 visual fixes

- **Scene background (seam):** every scene photograph is a full-bleed layer (`.frame` is `inset: 0`, the image is `object-fit: cover`). One continuous theme-aware veil (`--veil`) sits above the photo and below the text, with the stops from the brief (light .97/.86/.35, dark .94/.82/.30); phone scenes keep the text column denser and end before the phone. No per-scene offsets any more.
- **Theme tokens** (`ob/ob.css`) follow the v3 palette for light and dark. `--gold-ink` is the text-safe gold, `--ok-ink` the text-safe green. The theme switch cross-fades phone scenes after the next picture is decoded and keeps chapter, profile, category and calculator state.
- **Phone scenes** (`ob/assets.js` `PHONE`, `ob/stage.js` `Overlay`): the supplied `img/v3/phones/*` photographs sit in a 16:9 cover box; a live HTML screen is clipped to the phone display (rectangles in % of the image, with a corner radius). Wide screens show the overlay (search demo in chapter 5, Instagram/Facebook profile and WhatsApp in chapter 4); narrow screens keep the photograph as a banner, replace only its on-screen profile with a plain personalised one (chapter 4) and show the full demo phone below. The photographs stay as the populated fallback. Tune a rectangle in `PHONE` if a photograph is replaced.
- **Discovery search demo** (`ob/c5.js` `searchDemo`): original layout, category query from `v2.c5.q.<apptKey>`, sample results with the owner's own business, no rankings, ratings or indexing claims.
- **Appointments:** `A.industries.apptKey(cat)` (ob/industries.js) maps the 15 industries to 9 keys; anything without a meaningful match is `neutral-business`, never salon. It drives the chapter 6 daylight photograph (`img/v3/appointment/<key>.webp`) and the booking labels (`v3.ap.<key>.1..3`, via `A.vars()` and `A.ti('b1'..'b3')`).
- **ROI model** (`ob/calc.js`): shared shop inputs, per-plan benefit sources (repeat rewards for every plan; re-engagement needs the Meta row, website leads the SEO row, AI agent and appointments the Enterprise rows of `ob/pricing.js`). Sources are combined as `1 - product(1 - p)` so a customer is never counted twice. `C.compare()` returns the three plans; the chapter 8 comparison shows them side by side. Starting values for the extra sources are hypothetical and editable (`EXTRA_DEFAULTS`). `planLift` is an explicit per-plan what-if used by the regression test (200 visits, Rs 2,000, 30%: 1 / 2.5 / 7 purchases, ROI 44 / 80 / 101.6%).
- **Completion modal** (`ob/c9.js` `completionModal`, `ob/v3.css`): states `sending` (Preparing your setup), `sent`, `queued` (no backend configured), `fail` (retry). The request still goes through `activate()` unchanged. The POST uses `no-cors`, so the page cannot read a reply: `sent` means the request left this device, never that the trial is active; no request ID, payment or order is claimed.
