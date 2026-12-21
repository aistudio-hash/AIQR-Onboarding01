# VERSION_HISTORY

Two versions live in this repository. Neither replaces the other.

| | Previous version ("nine-slide / six-page") | V4 "Liquid Glass" |
|---|---|---|
| GitHub repository | https://github.com/aistudio-hash/AIQR-Onboarding01 | same repository |
| Branch | `feat/nine-slide-onboarding` (unchanged by V4 work) | `feat/aiqr-onboarding-v4` |
| Last commit | `80786ce` "Work log: Artifact updated to 8456c95, parity verified" | see "V4 commits" below |
| Earlier commits on the previous branch | `410b064` six-page redesign, `914199f` approved corrections + new plan matrix, `8456c95` activation, support, video, upload ready + cleanup | |
| Artifact | user-designated previous Artifact: https://claude.ai/artifact/BLsbRFJeR1Ed1Z89uSfUPU (not opened or changed; it was not readable from this session's account). Artifacts recorded in the previous work log: slug `53c1b291-4a17-4f91-bed2-1015703f2863` (version `1797681058-8002`), and an even older owner-account preview https://claude.ai/artifact/Y6p1MzBbXfHbPVDZoY7Gey. None of them were modified. | new private Artifact "Amuwa AIQR Onboarding V4 — Liquid Glass": https://claude.ai/artifact/L97QcYZuBDmQShVtefE8fy (created 2026-12-21, version `1797838543-467b`, owner-only) |
| Preview / deployment | Vercel route supplied by the user: https://amuwa-website-v3-vercel-qifr6hyof-devangamuwa-7572.vercel.app/aiqr-onboarding/ (not reachable from this session; untouched) | Vercel preview for V4: **pending, not created** (the Vercel host is blocked from this session and the Vercel-linked repository is not reachable; see "Deploying V4") |
| Work log | `docs/history/WORK_LOG_nine-slide.md` (also `WORK_LOG.md` on that branch) | `WORK_LOG.md` |
| Look | coffee-brown cinematic | graphite `#1C1D20`, cloud white `#F2F4F1`, sunshine yellow `#FFC928`, liquid glass |
| Journey | six pages | nine steps (intro, category, setup, problems, solutions + phone, comparison + scan, plans + video, form, completion) |

## V4 commits
| Commit | What |
|---|---|
| `2c126e0` | V4 start: version history and separate work logs |
| `6d71820` | Nine-step liquid glass UI, central industry and solutions config, phone demos, WebP assets |
| `401b79e` | WebP storefronts, scene images, favicon |
| `ffd609d` | Removal of verified-unused code, images and i18n keys; V4 tests and tools; layout and a11y fixes |
| `855b22b` | Category thumbnails, Amuwa mark on plans and completion, documentation set, endpoint and service tests |
| (latest) | Search metadata in `index.html`, version history update; see `git log` for the final id |

Remote check after the last push: `feat/nine-slide-onboarding` is still `80786ce` and `main` is still `4ad0e5e`.

## Recovering the previous version
```
git fetch origin feat/nine-slide-onboarding
git switch -c recover-nine-slide origin/feat/nine-slide-onboarding
```
Nothing on that branch is rewritten, force-pushed or deleted by V4.

## Deploying V4 (Vercel)
Create a new Vercel project (or a preview deployment) from branch `feat/aiqr-onboarding-v4` of this repository. The site is static (no build step), so use "Other" framework preset, no build command, output directory `.`. Do not change the production deployment or merge this branch into `main` without approval.
