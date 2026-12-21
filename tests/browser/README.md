# Browser checks (Playwright, Chromium)

Run a static server in the project root first: `python3 -m http.server 8123`. Needs `playwright` (`npm i playwright`).

| Script | What it checks |
|---|---|
| `flow.js` | Pages 1 to 6 end to end: exact headings, bubble size, popup + focus return, seven cards and Back to Solutions focus, 18 comparison rows, one header + one bottom trial button, Subscribe (Startup) through all five form steps with prefill and validation, saved state, header trial selects Basic. `W=390 TH=dark LANG2=hi OUT=shots node flow.js` (create `shots/` first). |
| `matrix.js` | Every page, form step, solution detail and the problem popup across widths, themes and languages: page overflow, raw i18n keys, off-screen controls, touch targets under 40px on phones, form inputs under 16px, page and HTTP errors. `WS=320,390 THS=light LANGS=en,hi node matrix.js`. |
| `states.js` | Appointo demo and owner photo for all 16 categories (skip with `CATS=0`); activation with mocked endpoints: trial and Basic/Startup/Enterprise subscriptions go to separate endpoints with the right plan; received, active + reference, network failure, HTTP 500, HTTP 422, 409 duplicate, timeout; double click sends once; retry keeps the same Idempotency-Key; unsafe URLs refused. |
| `upload.js` | With a test configuration served in place of `ob/config.js` (mock endpoints only): document upload (camera/file buttons, type and size checks, progress, preview, remove, required document blocks Continue, draft holds no file content), support menu (prefilled callback, honest received state) and the video player (custom controls, no autoplay, load error). `W=320 node upload.js`. |

These run in Chromium emulation only; they are not a substitute for real iPhone Safari and Android Chrome testing.

## Mobile optimisation checks (branch `feat/aiqr-v3-mobile-optimized`)

| Script | What it checks |
|---|---|
| `mobile-audit.js` | Every page, solution detail, popup and form step at 320, 360, 375, 390, 412, 430 and 768px (touch emulation, light and dark, `LANGS=en,hi,...`): page overflow, off-screen controls, tap targets under 44px, text under 11.5px, clipped text, inputs under 16px, console and HTTP errors. Progress-step buttons are reported at 20px because their 44px tap area is a pseudo-element; check it with `elementFromPoint`. |
| `desktop-snapshot.js OUTDIR` + `desktop-compare.js A B` | Dumps every element's box, size, font size and colours plus a screenshot for each page at 900, 1024, 1280 and 1440px. Run it before and after a change and compare the two folders: the mobile pass must produce 0 differences. |
