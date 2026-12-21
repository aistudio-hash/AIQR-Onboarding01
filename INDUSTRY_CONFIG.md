# Industry configuration

`ob/config/industries.js` is the **only** place that decides which assets and demo content a category uses. Changing the category changes everything that reads it: storefront, owner scene, problems, sample products, chat, booking, rewards, website demo. Display text lives in `ob/lang/en.js` and `ob/lang/v4.js` under `i.<id>.*`.

## Fields

| Field | Meaning |
|---|---|
| `id` | Key used in i18n and in saved drafts |
| `sf` | Storefront image base: `img/storefronts/<sf>-<light\|dark>.webp` (+ `-s` 560px, `-t` 320px) |
| `owner` | Owner scene: `img/owners/<owner>.webp` (+ `-m` for phones). `other-business` is the neutral scene |
| `parent` | `true` when `sf` is borrowed from a related category until a dedicated image is supplied |
| `appt` | Booking examples key; `neutral-business` when none |
| `fit` | Three solution ids that suit the business best; every solution stays reachable |
| `core` | One of the 18 core categories |
| `aliases` | Search synonyms (English, Hindi, Marathi) |

## The 29 categories
- **Core (18, own storefront in light and dark):** jewellery, clothing, salon, restaurant, cafe, bakery, sweets, grocery, healthcare, pharmacy, realestate, education, fitness, automobile, electronics, hardware, footwear, creative.
- **Extended (11, borrowed storefront, listed in `ASSET_NEEDS`):** carwash, dental, optical, hotel, furniture, travel, events, pets, repair, professional, other.

Rules enforced by `tests/unit/core.test.js`: every category has its own text copy, none reuses salon wording, every storefront file exists in light, dark, `-s` and `-t`, `ASSET_NEEDS` equals exactly the `parent` categories. Nothing is assigned by gender.

## Adding a category
1. Add `I('<id>', [aliases], {...})` to `LIST` in `ob/config/industries.js`.
2. Add `i.<id>.*` strings to `ob/lang/v4.js` (and translations).
3. Add images (`img/storefronts/<id>-{light,dark}{,-s,-t}.webp`, optionally an owner scene) and set `sf` and `parent: false`; otherwise leave `parent: true` and it is reported in `ASSET_NEEDS`.
4. Run the unit tests and `tests/browser/matrix.js`.

Images still needed are listed in [docs/ASSET_REPORT.md](docs/ASSET_REPORT.md).
