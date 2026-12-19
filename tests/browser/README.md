# Browser checks (Playwright, Chromium)

Run a static server in the project root first: `python3 -m http.server 8123`. Needs `playwright` (`npm i playwright`).

| Script | What it checks |
|---|---|
| `flow.js` | Pages 1 to 6 end to end: exact headings, bubble size, popup + focus return, seven cards and Back to Solutions focus, 18 comparison rows, one header + one bottom trial button, Subscribe (Startup) through all five form steps with prefill and validation, saved state, header trial selects Basic. `W=390 TH=dark LANG2=hi OUT=shots node flow.js` (create `shots/` first). |
| `matrix.js` | Every page, form step, solution detail and the problem popup across widths, themes and languages: page overflow, raw i18n keys, off-screen controls, touch targets under 40px on phones, form inputs under 16px, page and HTTP errors. `WS=320,390 THS=light LANGS=en,hi node matrix.js`. |
| `states.js` | Appointo demo and owner photo for all 16 categories; request outcomes with a mocked endpoint (received, active + reference, network failure, HTTP 500) and that a double click sends one request. |

These run in Chromium emulation only; they are not a substitute for real iPhone Safari and Android Chrome testing.
