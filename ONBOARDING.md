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

- `img/art/scenes/*.svg` (20) are the handed-over chapter scenes (flat vector, light and dark, chosen by theme).
- `img/art/storefronts/<industry>-<light|dark>.svg` (30) are one distinct storefront per industry (15), each with a real day and a real evening rendering, a blank signboard and no text. `<industry>.sign.json` holds each signboard rectangle and text colour; `node tools/build-sfmap.js` turns them into `ob/sfmap.js` (`A.sfSigns`), which `ob/assets.js` reads. Rebuild after changing any art. **These are art-directed flat vector (1200x1200), not photoreal 3D.**
- Approved raster art used: `img/art/ref/jewellery-shopfront.jpg` (an evening scene, so dark theme only, with a live wooden signboard over the baked name) and `img/jewellery-1080.jpg`. Turn off with `approvedJewellery: false` in `ob/config.js`.
- The reference site's other scene JPGs have baked text and fake UI, so they are not used. `img/brand/amuwa-logo.png` and `amuwa-mark.png` are the original approved logo files.
- No approved cafe scene exists, so chapter 1 uses the SVG cafe scenes. `fitness` has its own storefront. `pharmacy` is a new type.
- Still needed from the brand team: a daylight jewellery photo, and approved photoreal or 3D storefront renders (1024px+, blank signboard, light and dark) for the other 14 categories; drop them in and add a sign map entry.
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
