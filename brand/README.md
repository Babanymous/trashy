# Trashy logo guidelines

## 1. The logo
- **Main logo: TRASHY in round brackets.** The word TRASHY in Trashy's own letters, curved into an oval head shape and held by two pink round brackets ( ) that follow the same oval. Three frilly pink gills grow out of each bracket, so word, brackets and gills together make the axolotl's head. Brackets and gills are one pink shape.
- **Lettering: Trashy's own letters** (no font). T R A S H Y were drawn for this logo: narrow and heavy so they fit the head without squashing, thick upright strokes and slightly thinner crossbars, an arch-topped A that echoes the round head, softly rounded corners that match the frilly gills. They were built in Affinity from simple shapes joined with Union and cut with Subtract. Editable Affinity masters (`trashy-paren-ink.af`, `trashy-paren-cream.af`) are kept outside the repository. No font licence is needed.
- **Symbol: "Found it"** (favicon, app icons, small places).
- **Idea of the symbol:** "Found it". The corner brackets are the box the app draws around every item it finds; Trashy the axolotl sits inside. It says what Trashy does (it spots things) and who it is (a friendly helper).
- **Symbol versions:** horizontal · stacked · symbol only · wordmark only · app icon.
- **Files:** `svg/` for screens and print (vector, no fonts needed: the lettering is drawn as shapes) · `png/` for places that only take pictures · `kit.html` shows every version.

| File | Use it for |
|---|---|
| `trashy-word-head.svg` / `-dark` | **Main logo**: website and app headers, posters, documents, 64 px wide and up |
| `trashy-word-head-black.svg` / `-white.svg` | Main logo in one colour: stamps, single-colour print, on photos, on pink |
| `trashy-horizontal.svg` / `-dark` | Symbol with the plain name, where the main logo is too tall (e.g. a slim footer line) |
| `trashy-stacked.svg` / `-dark` | Square spaces: posters, stickers, profile pages |
| `trashy-symbol.svg` / `-dark` | The mark alone, 48 px and larger |
| `trashy-symbol-small.svg` / `-dark` | The mark alone, 16 to 47 px: heavier corners, bigger head, simpler face |
| `trashy-icon.svg` | Browser tab icon and small brand badge (also used as `trashy-logo.svg` in the app) |
| `trashy-icon-square.svg`, `trashy-icon-maskable.svg` | Sources of the home-screen icons in `icons/` |
| `-black` / `-white` | One colour: stamps, engraving, single-colour print, on photos |
| `trashy-wordmark.svg` | Only where the symbol is already shown nearby |

## 2. Clear space
- **Main logo:** keep a free zone as wide as **one letter's stem** times two (about a seventh of the word's height) around the outer edge of the gills on every side.
- **Symbol:** keep a free zone as wide as **one bracket arm** (the length of one corner, a third of the symbol's height) on every side.

The zone grows and shrinks with the logo.

## 3. Minimum size
| Version | Screen | Print |
|---|---|---|
| Main logo | 64 px wide (about 24 px tall) | 25 mm wide |
| Horizontal | 96 px wide | 25 mm wide |
| Stacked | 64 px wide | 18 mm wide |
| Symbol | 48 px (below that, use the `-small` file, down to 16 px) | 8 mm (small file down to 5 mm) |

## 4. Colour
| Name | HEX | RGB | Use |
|---|---|---|---|
| Ink | #1f1b16 | 31 27 22 | Brackets and lettering on light backgrounds; the axolotl's eyes and smile |
| Cream | #f7f4ee | 247 244 238 | Brackets and lettering on dark backgrounds; the app's page colour |
| Axolotl pink | #ff86b3 | 255 134 179 | Main logo: brackets and gills · symbol: the axolotl's head (the app's accent colour) |
| Gill pink | #ea5a92 | 234 90 146 | The symbol's gills |
| Night | #161513 | 22 21 19 | Dark backgrounds (the app's dark mode) |

Main logo: the brackets and gills are always pink; the letters are ink on light backgrounds and cream on dark ones. Symbol: the axolotl is the same on every background (pink head, deeper pink gills, ink eyes); only the brackets and lettering switch between ink and cream.

Approved pairs: colour version on white or cream · dark version on ink or night · black on pink, yellow or any light colour · white on any dark colour or on a calm part of a photo.

## 5. Typography
- Main logo: **Trashy's own letters** (see section 1), drawn as shapes; there is no font file.
- Symbol lockups (horizontal, stacked, wordmark): **Onest SemiBold** (640) with every corner rounded to match the brackets, drawn as shapes. Open Font License, logo use allowed (`fonts/OFL-Onest.txt`).
- App text: Onest; numbers and labels: JetBrains Mono.

## 6. Don'ts
Don't stretch, squash or rotate · don't straighten the main logo's curve or move the gills off the brackets · don't recolour the main logo's brackets and gills (always pink, or the one-colour files) · don't recolour the axolotl, or the brackets and lettering outside ink/cream/black/white · don't add shadows, outlines or gradients · don't move the axolotl out of the brackets or change the brackets' spacing · don't use the full symbol below 48 px (use the small file) · don't put the colour version on busy photos · don't type "Trashy" in a font instead of using the wordmark file.

## 7. Notes
- Main logo: built from Trashy's own letters, bent into an oval with a script, then rebuilt in Affinity (smooth curves, Union and Subtract, rounded corners) and exported as SVG/PNG.
- Symbol: made with the logo-design skill (concept B of three, refined in a second round: one pink axolotl for every background, tapered gills, rounded lettering). The concept sheets are in `brand-work/` (not in the repository).
- The symbol files are generated by one script (`brand-work/kit-gen.cjs`) from the same shapes, so every version matches.
- No trademark search was done. Check the name and mark with a trademark search before registering them.
- The dark version's brackets are about 4% thinner, because light shapes on dark look bolder.
- The one-colour versions lose the pink, so the gills can read as legs; use them only where colour is impossible.
- The lettering's rounding is a same-colour outline with round corners (a stroke in the SVG). Printers that need pure fills can expand it in any vector editor.
