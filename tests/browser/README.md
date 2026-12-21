# Browser tests (V4)

Frontend-only checks that drive the real page in Chromium via Playwright. Start a static server in the repository root, then run any file:

```bash
python3 -m http.server 8123 &
npm i -g playwright axe-core        # once; Chromium comes with Playwright
export NODE_PATH=$(npm root -g)
node tests/browser/flow.js          # the customer journey by real clicks, form, completion, draft restore
node tests/browser/phone.js         # all 13 phone screens and their simulated behaviour
node tests/browser/matrix.js        # 29 industries, 5 languages, 7 viewports x 2 themes, tap targets, nav rules
node tests/browser/a11y.js          # axe-core WCAG 2.2 AA on every step
node tests/browser/states.js        # activation request states against mocked endpoints
node tests/browser/services.js      # support menu, video and upload empty states
```

Set `BASE=https://<preview-url>/index.html` to point them at a deployed preview. These run in desktop Chromium with viewport emulation; they are not real-device tests.
Unit tests: `node tests/unit/core.test.js && node tests/unit/logic.test.js`. i18n: `node tools/check-i18n.js && node tools/check-keys.js`.
