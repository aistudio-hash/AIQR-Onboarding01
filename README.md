# AIQR Onboarding

Amuwa AIQR client onboarding: a six-page, no-build website (`index.html`). See [ONBOARDING.md](ONBOARDING.md) for the pages, files, checks and missing integrations.

```bash
python3 -m http.server 8123   # then open http://localhost:8123/index.html
node --test ob/core.test.js logic.test.js
node tools/check-i18n.js && node tools/check-keys.js
```
