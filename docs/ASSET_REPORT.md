# Asset and translation report (V4)

What exists, what is borrowed, and what is still needed. No filename has been invented: needed images are described, not named.

## Present
- `img/storefronts/`: 18 core categories x light and dark x three sizes (1024, `-s` 560, `-t` 320), WebP.
- `img/scenes/`: `enter` and `scan` (+ `-s`). Three older scenes (`pays`, `offer`, `returns`) were unreferenced and removed.
- `img/owners/`: 13 owner scenes, desktop and `-m` phone crop.
- `img/brand/`: the authorised Amuwa logo and mark, favicon and apple-touch icon. The logo is used as supplied, never redrawn.

## Still needed
1. **Dedicated storefront images (light + dark)** for the 11 extended categories, which currently borrow a related one:
   carwash (uses automobile), dental (healthcare), optical (pharmacy), hotel (restaurant), pets (grocery), repair (hardware), and furniture, travel, events, professional, other (all use creative).
2. **Dedicated owner scenes.** Only one owner photograph exists per category, so balanced Indian-owner photo variants are not possible yet. These fall back to the neutral `other-business` scene: optical, hotel, furniture, travel, events, pets, repair, professional, other, and the core categories pharmacy, electronics, hardware, footwear, creative. `sweets` uses the cake-shop scene and `cafe` shares the restaurant-cafe scene.
3. A separate **AIQR wordmark file** (only the Amuwa logo and mark exist; the header shows the mark with the text "AIQR").
4. The official **"See AIQR in Action" video** and poster (the section shows a placeholder).

## Translations
Base strings are fully translated in en, hi, mr, hing, mren (679 keys each). The V4 strings (`ob/lang/v4.js`) have 479 English keys; hi, mr, hing and mren translate 26 each (about 5%), the rest fall back to English. The 13 added categories and all V4 UI text need native-speaker review and translation before launch.

## Not shipped
The source ZIPs are not in the repository. All images are WebP and lazy-loaded below the fold.
