# WORK_LOG: Amuwa AIQR client onboarding (IST dates)

Sources: git history (confirmed), this account's session records and summaries (confirmed unless marked), file timestamps. Anything marked "uncertain" could not be proven from the repository. No earlier daily report text was available to this export; the user wrote the 18/12 report themselves and no 19/12 report has been written.

## 2026-12-19 (later the same day: integrations prepared, final review)
- **Request:** finalise the form, prepare trial and subscription activation, video player, support menu and document upload without inventing endpoints or contacts; final UI/UX, mobile and translation review; clean up obsolete files; sync GitHub and the Artifact. Main agent only.
- **Form (`ob/rules.js`, `ob/p5.js`):** required = name, phone, business name, category, address, consent. WhatsApp API status is now optional (validated only when given). Documents are required only when the confirmed upload set-up marks one as required and the customer did not choose "Provide later". "Same as my personal phone number" now hides the WhatsApp field and shows the number that will be used. Chapter 1 answers prefill the form and the support callback form. The review hides empty optional answers, phone numbers are shown as +91 XXXXX XXXXX, the repeated "Step n of 5" label is screen-reader only, and the "please fix" message clears once a step is valid.
- **Activation (`ob/lead.js`, `A.rules.request`):** separate trial (Basic, 15 days) and subscription (Basic, Startup, Enterprise) workflows with `activation.trialUrl` / `subscribeUrl` / shared `url`. Body validated before sending, HTTPS-only endpoints, Idempotency-Key = requestId kept across retries, no cookies, timeout, Send button disabled while sending, one request in flight, 409 duplicate handled, failures queued once per requestId. Endpoint still PENDING: nothing invented.
- **Video (`ob/video.js`):** custom player (play/pause, seek, time, mute, volume, fullscreen incl. iPhone, keyboard), `preload="none"`, never autoplays, click-to-load for YouTube/Vimeo, configurable `video { src, poster, captions, embed }`. Placeholder made compact. Video PENDING.
- **Support (`ob/support.js`):** one compact menu (header, footer Help, pricing "Get Help", finish "Get help"): contact support, WhatsApp, callback (prefilled, honest received/failed), product demo. Unconfigured options show "Not available yet". Old sales-representative block removed. Contacts PENDING.
- **Document upload (`ob/upload.js`):** Take Photo (phones) / Choose File, type and size checks, real progress, preview, remove, replace, cancel, provide later; file ids only in the draft. Switched off until `upload.enabled`, an HTTPS url and a confirmed document list are set. Requirements and storage PENDING.
- **Copy:** header help label "Get help" (was "Talk to sales"), finish page no longer says the team "can help right away", video and support copy, 64 new keys in all five languages; Marathi plan names now use the product names Basic / Startup / Enterprise like the other languages.
- **Cleanup (verified unused, references checked):** removed `story.html`, root `app.js`, `scenes.js`, `styles.css`, `voice.js`, `config.js`, `audio/` (46 MP3s), `tools/build-voice.py`; trimmed `logic.js` to the helpers still used (shop-name cleaning, request queue) and its tests; removed 40 unused CSS rules, 17 unused translation keys and a broken image reference in `ob/industries.js`. Approved images, plan configuration and integrations kept.
- **Checks run (all passed):** unit tests 11/11 (`ob/core.test.js` 9 incl. the new activation-request test; `logic.test.js` 2 after removing tests of deleted legacy helpers); `check-i18n` 1018 keys x 4 languages, 0 missing / extra / placeholder issues; `check-keys` clean; `node --check` on every script; full flow (1280 light en, 390 light en, 1280 dark en, 390 dark en, 412 reduced motion, 768 dark mr): no errors; layout matrix en 288 views (320, 360, 375, 390, 412, 430, 768, 1280 x light/dark x 18 views incl. support menu): 0 problems; hi / mr / hing / mren 432 views (320, 390, 768 x light/dark): 0 problems; activation with mocked endpoints (10 cases: trial ok/active, Basic/Startup subscribe ok, Enterprise active, network fail, HTTP 500, HTTP 422, 409 duplicate, timeout): correct state, correct endpoint and plan, one request per double click, retry keeps the same Idempotency-Key, unsafe URLs refused; upload / support / video with a test configuration at 320 and 390: all expected; 16 categories keep the right owner photo and Appointo demo; axe-core (390 / 1280, light / dark, 12 views incl. support menu): no violations.
- **Not verified:** real iPhone Safari and Android Chrome (no physical devices available; all results above are Chromium emulation); real endpoints (none supplied); native-speaker approval of Hindi and Marathi wording, including the new support, upload and video strings.
- **GitHub:** commit `8456c95` pushed to `feat/nine-slide-onboarding` (normal push, no force, no merge).
- **Artifact:** the existing private Artifact (slug `53c1b291-4a17-4f91-bed2-1015703f2863`) updated to version `1797684958-5031` from commit `8456c95`; the old root `config.js` was removed from it. Parity checked: all 47 code files (index.html, logic.js, ob/**) have the same sha256 as the commit, and the 101 images are unchanged (148 files). Still owner-only; no new Artifact created.
- **No lint, type-check or build step exists** (static site with no build); checks are the unit tests, i18n/key checks, `node --check` and the browser scripts above.

## 2026-12-19 (new Claude account, continued from the handover pack)
- **Confirmed baseline:** the repository branch `feat/nine-slide-onboarding` at `410b064` is identical to the handover `source/` folder. Unit tests 17/17, i18n 885 keys x 5 locales, key check clean before any change.
- **Access:** at first GitHub push access was not available in the new account (read-only clone); it was granted later the same day. The previous preview Artifact could not be opened from this account, so a new private Artifact was created (see the final entry for this day).
- **Implemented (master prompt + `config/plan-configuration.json`):**
  - Ch1: heading exactly "Let's build your digital business.", no subheading; four fields kept.
  - Ch2: tagline "Business owners deserve sleep too."; seven bubbles about 35% larger with no endless float; each opens a popup (desktop modal, phone bottom sheet) with the problem, two to three lines for the owner's industry, Previous/Next and focus return. "Save & Resume Later" renamed "Save" in all five languages.
  - Ch3: seven solution cards only (CRM & Analytics, WebTara, Digital Marketing & WhatsApp, Website SEO AEO & GEO, Google Location & Social Links, Customer Retention & Rewards, Appointo), each with an illustration, a detail view (problems solved, what it does, plan availability from the matrix, the existing interactive demo), and Back to Solutions that restores scroll and focus. CTA "Find My Plan". WebTara copy no longer implies the Enterprise-only 24/7 AI Sales Agent.
  - Ch4: new 18-row matrix (Basic Rs 5,000, Startup Rs 10,000, Enterprise Rs 25,000 per year) with green tick / red cross, no dashes, readable compact table on phones; three plan cards with one Subscribe each; Start Free Trial in the header on every page and exactly once under the comparison; no per-plan trial buttons; video block never autoplays and shows a placeholder until a URL is configured.
  - Ch5: one multi-step sign-up form (A you, B business, C digital presence with "not yet" toggles, D WhatsApp Business API status and document slot, E review with Edit links and consent). Subscribe keeps the chosen paid plan; Start Free Trial always means Basic, 15 days. Prefill from chapter 1, per-step validation, 16px inputs, duplicate-send guard, no charge and no fake payment.
  - Ch6: completion page and summary say subscription or trial, plan and honest status (received / active only if the server says so / saved / failed). Confetti only on a confirmed result; no invented order IDs.
  - Pending-integration hooks in `ob/config.js`: `featureVideoCaptions`, `upload { url, docs, maxMB, allowLater }`. Nothing is uploaded and no document is requested until these are filled. Documented in `INTEGRATIONS_AND_CONFIG.md`.
  - i18n: 177 + 9 new keys, 59 obsolete keys removed; 976 keys in each of en, hi, mr, hing, mren.
  - Browser tests added under `tests/browser/` (flow, matrix, states).
- **Checks run (all passed):** unit tests 17/17 (plan matrix equals the approved JSON; Basic is the only trial plan; form rules); `tools/check-i18n.js` 976 x 4, no missing/extra/placeholder issues; `tools/check-keys.js` clean; full flow at 1280 light en, 390 light en, 412 reduced motion, 768 dark Hindi; layout matrix en 340 views (320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1440 x light/dark x 17 views) 0 problems; hi/mr/hing/mren at 320/390/768/1280 x light/dark, 544 views, 0 problems; request states by mock (received, active with reference, network fail queued, HTTP 500 queued, double click sends once); all 16 categories show the right owner photo and Appointo demo; axe-core no violations (390/1280, light/dark).
- **Not verified:** real iPhone Safari / Android Chrome devices; native-speaker review of Hindi and Marathi copy; any real backend (none configured).
- **Assumptions to confirm (user):** required sign-up fields (name, phone, business name, category, address, WhatsApp API status, consent); the documents list for WhatsApp API setup (none is shown until provided); `story.html` legacy page still uses the old root `config.js` plans and was not changed.

- **Artifact:** new private Artifact "Amuwa AIQR: client onboarding" created from commit `914199f` files (146 files: index.html, config.js, logic.js, ob/** without tests, images used by the site). Slug `53c1b291-4a17-4f91-bed2-1015703f2863`, version `1797681058-8002`, owner-only. In the Artifact frame, the summary download, phone/email links and network sends are blocked by the sandbox, so requests show the honest "saved on this device" state there.
- **GitHub:** push access was granted later the same day; `914199f` and `04f6fe8` were pushed to `feat/nine-slide-onboarding` (fast-forward from `410b064`, no force-push, nothing pushed anywhere else).

## 2026-12-19 (previous account)
- **Confirmed (commit 410b064, pushed):** complete six-page redesign from the user's `AIQR_Complete_Redesign` brief. New `ob/p1.js` to `p6.js`, `ob/d-*.js` demos, `ob/lead.js` honest request states, `ob/rules.js`, `ob/industries.js` (16 categories), owner images for 13 keys with phone crops, car wash category, 205 new i18n keys then 471 unused keys pruned (885 per language), 202 unused CSS selectors pruned, accessibility fixes (heading order, contrast, landmarks), rewritten `ONBOARDING.md` and `README.md`.
- **Confirmed:** removed obsolete files: `ob/c1`-`c9.js`, `film.*`, `calc.js`, `v2.css`, `v3.css`, `v2-c8.css`, old `owner.js`, `img/film/*` (8), `img/v3/*` (13).
- **Confirmed tests:** 17/17 unit, i18n 885/885 x 4 languages, layout matrix 432 views, demos 545 interactions, axe clean, natural-timing flow, trial states by mock, draft migration.
- **Confirmed:** preview Artifact updated to version `1797668911-f93e` (before the commit; spot-check shows it equals the commit).
- **Confirmed:** handover files prepared; this pack; committed and pushed `410b064` after the user's kit message asked to update GitHub.
- **Discussed, not implemented:** the new corrections in `02_NEW_ACCOUNT_MASTER_PROMPT.md` and the new plan matrix in `04_PLAN_CONFIGURATION.json`. User said to execute them after the account switch.

## 2026-12-18
- **Confirmed (commits eec03fa, 3026c94 pushed):** slide 1 photoreal scroll-scrubbed film (six scenes); v2 visual fixes; v3 fixes: phone overlays for search and social chapters, ROI per-plan comparison, trial completion modal.
- **Confirmed (uncommitted until 12-19, then in 410b064):** mobile pass (`mobile.css`, `mobile.js`, safe areas, keyboard handling) tested at 7 widths; owner-asset pass: seven animated problem bubbles and category to owner image mapping.
- **Uncertain:** exact order of v2, v3 and mobile work inside the day (taken from task list, not timestamps).

## 2026-12-17
- **Confirmed (commit 1289e26):** cinematic nine-chapter onboarding, UI correction pass (typography, combobox, header/footer, profile logic, storefront art).
- **Confirmed:** the user asked to push to `Saanjali-Amuwa/AIQR` and deploy on GitHub Pages; access was missing, the user then asked to use the old repo for now. Later the user told the assistant to forget the Saanjali-Amuwa repo. The standing rule is: never push there.
- **Uncertain:** whether GitHub Pages was ever confirmed live for the current repository.

## 2026-12-16 and earlier
- **Confirmed (commit 5d8f0da):** new jewellery showroom photo; voice 18% faster. Earlier nine-slide original build predates this log (uncertain details).

## Standing instructions the user gave (carry forward)
- "Keep it as it is": preserve approved design, functions, cinematic coffee-brown look unless a new request changes it.
- Main agent only. No subagents or parallel agents.
- Ponytail style mode: the user turned it off; write normal full replies.
- Commit or push only when the user says so (a hook may nag; it is not approval). No PR unless asked.
- Never invent phone numbers, reps, order numbers or confirmations; never mark a feature Active unless a server says so; no guaranteed results; label demos illustrative.
- Use only the original Amuwa logo and original WebTara. Do not modify the reference site.
- Ask before any paid or n8n workflow run; after a failed run, report cost of a retry and wait.
- Untrusted zips: extract each into its own folder.

## Pending (owner in brackets)
1. Done 2026-12-19 in the new account (see that entry); awaiting user review.
2. Provide (user): activation endpoint(s) and reply contract (confirm the proposed one in INTEGRATIONS_AND_CONFIG.md), how the endpoint authenticates, the official video file/URL (+ captions), official support phone/email/WhatsApp/hours/callback endpoint/demo booking link, the confirmed WhatsApp API document list, file limits, consent text and storage endpoint.
3. Native-speaker review of Hindi and Marathi (user).
4. Real iPhone Safari and Android Chrome testing (user hardware).
5. Done: GitHub push access works in this account; the new private Artifact replaces the old preview.
6. Daily report only when the user asks, per `03_DAILY_REPORT_AND_SYNC_PROTOCOL.md`. The user also keeps a Google Sheet report routine in a separate format; ask for the link and format when needed. It is not in this pack.
