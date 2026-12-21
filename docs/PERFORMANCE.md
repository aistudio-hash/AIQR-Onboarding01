# Performance: measured before and after

**Method:** Playwright Chromium against a local static server (loopback, no network or CPU throttling), average over every step of the flow with a seeded draft. "Before" = the previous version (six pages, commit `80786ce`); "after" = V4. Scripts: `tests/browser/` and the scratch harness used for the run. Loopback timings understate real mobile networks; transfer size, request count and layout shift carry over, absolute milliseconds do not. Not a real-device measurement.

| | Mobile 390px before | Mobile 390px after | Desktop 1280px before | Desktop 1280px after |
|---|---|---|---|---|
| Transfer per page | 1070 KB | 443 KB | 1082 KB | 473 KB |
| Requests | 56 | 41 | 56 | 42 |
| JavaScript | 701 KB | 223 KB | n/a | n/a |
| CSS | 160 KB | 66 KB | n/a | n/a |
| DOMContentLoaded | 150 ms | 103 ms | 124 ms | 106 ms |
| Load | 219 ms | 220 ms | 185 ms | 201 ms |
| LCP | 1627 ms | 184 ms | 1195 ms | 244 ms |
| Largest page | n/a | 660 KB (category step) | n/a | 668 KB |
| CLS (max) | n/a | 0.001 | n/a | 0.002 |

The category step went from 712 KB to 306 KB after adding 320px thumbnails.

## Repository size (honest)
Tracked files: 182 files / 7.37 MB at `80786ce`; V4 has fewer, but the new 18-industry WebP pack and scenes added more than the removed old art, so the repository is **larger** (about +1.2 MB) while each page transfers about 58% less. Removed: 30 old code files (291,856 bytes), `img/art`, `img/tara`, `img/photo`, three unused scenes, `tools/build-sfmap.js`, 339 unused i18n keys per language. No duplicate images were found by hash.
