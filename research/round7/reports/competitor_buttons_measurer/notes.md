# Competitor button sizes measured from store pictures

Written 2026-11-30 00:34 MST (Mountain Time). Helper: competitor_buttons_measurer. All picture addresses are in `SOURCES.txt`.

Labels: MEASURED = measured on a picture I opened (code edge find inside a box set by eye, then checked on a ruler crop). STATED = from a page. UNKNOWN = not shown or cannot be scaled.

## Scale assumptions (px per pt)

| Picture | Size px | Shape | Assumed px per pt | Why |
|---|---|---|---|---|
| sio_gp_07.png, sio_gp_08.png (Survivor.io, Google Play listing) | 1242 x 2208 | upright phone, raw full screen, no frame, no banner | 3 (414 x 736 pt) | Exactly the iPhone 5.5 inch store size. Edges are soft, so the capture may have been enlarged from a smaller phone; pt figures hold for a 414 pt wide phone if the layout scales with width. Percent of width is given too. |
| vs_phone_1..5.png (Vampire Survivors, App Store) | 1242 x 2208 | upright phone, full screen with a headline word laid over it, no frame | 3 (414 x 736 pt) | File names say "AppStore_5.5". Panel margins are even left and right, so the game screen fills the width. |
| vs_ipad_1..5.png (Vampire Survivors, App Store) | 2732 x 2048 | sideways iPad 12.9 | 2 (1366 x 1024 pt) | File names say "AppStore_12.9". |
| vs_gp_11..18.png (Vampire Survivors, Google Play) | 1920 x 1080 | sideways 16:9, play area pillarboxed, "Development Build" mark | UNKNOWN | Device and density not stated; not a store-sized phone capture. px only. |
| sio_phone_1..5, sio_ipad_1..5, sio_gp_02..06 (Survivor.io marketing art) | 1242 x 2208 / 2048 x 2732 | upright | UNUSABLE | Game screen is enlarged past the picture edge behind characters and a slogan band (skill cards are cut off at the sides), so the screen's own edges cannot be found. Same art in tw, jp, kr, de listings. |

## Measurements

| Game | Picture | Shape | px/pt | Control | px | pt | How |
|---|---|---|---|---|---|---|---|
| Survivor.io | sio_gp_07.png | upright phone | 3 | Pause button plate (top left, runs off the left edge) | 155 w x 100 h (x 0..154, y 31..130) | 52 x 33 (12.5% of width) | MEASURED, dark outline runs, crop_sio_gp07_pause.jpg |
| Survivor.io | sio_gp_07.png | upright phone | 3 | HUD secondary buttons "x1" speed and "+30s" | 125 w x 120 h each (x 775..899 and 922..1046, y 16..135); gap 23 | 42 x 40; gap 8 | MEASURED, black outline runs, crop_sio_gp07_topright.jpg |
| Survivor.io | sio_gp_07.png | upright phone | 3 | HUD text: coin count "1400" digit height | 24 | 8 | MEASURED, white fill rows |
| Survivor.io | sio_gp_07.png | upright phone | 3 | HUD timer "06:06" digit height | 57 | 19 | MEASURED, white fill rows |
| Survivor.io | sio_gp_08.png | upright phone | 3 | Skill card (tapped card), three across | about 382 w x 757 h (card 1 x 15..397, y 896..1652); pitch 415; gap about 33 | 127 x 252; pitch 138; gap 11 | MEASURED, outline runs + crop_sio_gp08_cards.jpg (soft edges, +-4 px) |
| Survivor.io | sio_gp_08.png | upright phone | 3 | Card title "Forcefield Device" capital height | 24 (fill only; about 28 with dark outline) | 8 (9.3 with outline) | MEASURED |
| Survivor.io | sio_gp_08.png | upright phone | 3 | Smallest text: card body "Area is increased" / "Gold gain +8%" capital height | 21 to 22 (fill; about 25 with outline) | 7 (8.3 with outline) | MEASURED, crop_sio_gp08_card1text.jpg |
| Survivor.io | sio_gp_08.png | upright phone | 3 | Hint "Select a skill to learn" capital height | 26 (fill) | 8.7 | MEASURED, crop_sio_gp08_hint.jpg |
| Survivor.io | none | - | - | Main call-to-action (Start/Battle), bottom tab bar, list rows | - | UNKNOWN | Home screen is not shown in any current App Store or Google Play picture |
| Vampire Survivors | vs_phone_4.png | upright phone | 3 | START (main call to action) | bright rim 547 w x 146 h (x 658..1204, y 2024..2169); with dark outline about 559 x 158 | 182 x 49 (186 x 53 with outline) | MEASURED, colour runs, crop_vs_phone4_bottom.jpg |
| Vampire Survivors | vs_phone_4.png | upright phone | 3 | Music button beside START (secondary) | 545 w x 146 h; gap to START 74 rim to rim (62 outline to outline) | 182 x 49; gap 25 (21) | MEASURED |
| Vampire Survivors | vs_phone_4.png | upright phone | 3 | BACK (top right, touches top edge of picture) | 183 w x 94 h (x 938..1120, y 0..93) | 61 x 31 | MEASURED, crop_vs_phone4_back.jpg |
| Vampire Survivors | vs_phone_4.png | upright phone | 3 | Mode checkboxes (Hyper, Hurry, ...) | 104 x 102 each; gaps 62 to 70; pitch 166 to 174 | 35 x 34; gap 21 to 23; pitch 55 to 58 | MEASURED, crop_vs_phone4_checks.jpg |
| Vampire Survivors | vs_phone_4.png | upright phone | 3 | Stage list row (tapped): selected-row band and thumbnail | band 202 h (y 1502..1703), 650 w beside a 323 w x 202 h thumbnail; row pitch 238 | row 67 high; pitch 79 | MEASURED, crop_vs_phone4_rows_checks.jpg |
| Vampire Survivors | vs_phone_4.png | upright phone | 3 | START label capital height | 52 | 17 | MEASURED |
| Vampire Survivors | vs_phone_4.png | upright phone | 3 | Smallest text: "Hyper", "Limit Break", "Time Limit", "BACK" capital height | 17 | 5.7 | MEASURED, white rows |
| Vampire Survivors | vs_phone_4.png | upright phone | 3 | Stage description text ("Fate changes ...") capital height | 19 | 6.3 | MEASURED |
| Vampire Survivors | vs_phone_4.png | upright phone | 3 | Panel title "Stage Selection" capital height | 37 | 12 | MEASURED |
| Vampire Survivors | vs_phone_2.png, vs_phone_3.png | upright phone | 3 | Pause glyph (two gold bars, no plate, top right) | about 40 w x 68 h with dark outline (gold 34 x 59; x 1179..1212, y 141..199) | 13 x 23 | MEASURED, crop_vs_phone2_pause.jpg, crop_vs_phone3_pause.jpg. Touch area UNKNOWN |
| Vampire Survivors | vs_phone_3.png | upright phone | 3 | HUD text "LV 24" capital / coin digits | 22 / 19 | 7.3 / 6.3 | MEASURED |
| Vampire Survivors | vs_ipad_4.png | sideways iPad | 2 | START | rim 483 w x 130 h (x 2102..2584, y 1864..1993); about 495 x 142 with outline | 242 x 65 (247 x 71) | MEASURED, crop_vs_ipad4_start.jpg |
| Vampire Survivors | vs_ipad_4.png | sideways iPad | 2 | BACK | 217 w x 114 h | 108 x 57 | MEASURED |
| Vampire Survivors | vs_ipad_4.png | sideways iPad | 2 | Mode checkboxes | 121 x 121; gap 75 to 82; pitch about 200 | 60 x 60; gap 37 to 41; pitch 100 | MEASURED, crop_vs_ipad4_checks.jpg |
| Vampire Survivors | vs_ipad_4.png | sideways iPad | 2 | Stage thumbnail (row) height | 283 | 141 | MEASURED |
| Vampire Survivors | vs_ipad_4.png | sideways iPad | 2 | START label capital / smallest text "Hyper" capital | 48 / 20 | 24 / 10 | MEASURED |
| Vampire Survivors | vs_ipad_2.png | sideways iPad | 2 | Pause glyph | 55 w x 94 h with outline (x 2642..2696, y 185..278) | 27 x 47 | MEASURED, crop_vs_ipad2_pause.jpg |
| Vampire Survivors | vs_gp_11.png | sideways 16:9, 1920 x 1080 | UNKNOWN | Pause glyph (see-through) | about 43 w x 72 h (6.7% of screen height) | UNKNOWN | MEASURED px by ruler crop crop_vs_gp11_pause.jpg; scale unknown |

## Sideways phone

- Survivor.io: no sideways picture in either store. UNKNOWN / not shown.
- Vampire Survivors: no App Store phone picture is sideways. The App Store iPad pictures are sideways (measured above). Google Play has sideways 16:9 and 16:10 pictures (vs_gp_06..18) but they are not a stated phone size, so only px could be read; the sideways menu (vs_gp_09, 2304 x 1437) has the same layout as the iPad one.

## Limits

- Survivor.io: only two raw screens (play HUD and skill choice). Its home screen, Start button and bottom tabs are not in any store picture, so those stay UNKNOWN from this source.
- Survivor.io raw screens came from the Google Play listing but are 1242 x 2208; I assumed the iPhone 5.5 inch scale. The soft edges give about +-4 px (+-1.3 pt) on plates and +-2 px on text.
- Vampire Survivors is pixel art with crisp edges: about +-2 px. Its headline word covers part of each play picture but not the measured controls.
- Text heights for Survivor.io are the white fill only; the dark outline adds about 2 px each side.
- Vampire Survivors draws its controls much smaller in pt on the phone than on the iPad (START 49 pt vs 65 pt high; pause 23 pt vs 47 pt), so its phone picture is the relevant one for a phone ruling.
- The pause controls in both games are drawn below 44 pt in at least one direction; the real touch area cannot be seen in a picture.

## Top inset

Added 2026-11-30 00:53 MST. Question: where do the two games put the top HUD row and Pause relative to the top safe-area inset on an upright iPhone.

### Pictures used and their phone shape

| Picture | Size px | pt at 3 px/pt | Phone shape | Top inset of that shape |
|---|---|---|---|---|
| sio_gp_07.png (Survivor.io raw play screen; from its Google Play listing, not the App Store) | 1242 x 2208 | 414 x 736 | Older home-button shape (5.5 in), no notch, no Dynamic Island | 20 pt (status bar), bottom 0. STATED: "iPhone 8 Plus ... 414 x 736 ... None ... 20 / 0", https://www.pitchanapp.com/tools/iphone-screen-sizes |
| vs_phone_2.png, vs_phone_3.png (Vampire Survivors, App Store "5.5" set) | 1242 x 2208 | 414 x 736 | Same older shape | 20 pt, as above |
| vs_phone65_2.png, vs_phone65_3.png (Vampire Survivors, App Store web page "6.5" set, found this round) | 1284 x 2778 | 428 x 926 | Notch shape (iPhone 12/13 Pro Max size), no Dynamic Island | 47 pt top, 34 bottom. STATED: "iPhone 12 Pro Max / 13 Pro Max / 14 Plus, Notch, 47 / 34", https://mobilefriendlycheck.com/tools/safe-area-preview |
| sio_phone65_1..5 (Survivor.io, App Store web page "6.5" set, 1242 x 2688) | 1242 x 2688 | 414 x 896 | Notch shape | UNUSABLE: marketing art with a re-drawn HUD (logo where Pause sits, coin plate moved, no timer or buttons) |

No store picture of either game is from a Dynamic Island phone, and none draws a notch or island.

### Measured positions (pt from the top of the screen; px in brackets)

| Game / picture | Control | Top edge | Bottom edge | Above y = 59 pt? | Label |
|---|---|---|---|---|---|
| Survivor.io, sio_gp_07 (5.5 in) | Pause plate | 10.3 (31) | 43.3 (130) | Yes, wholly. Glyph 17.7 to 35.7 | MEASURED |
| Survivor.io, sio_gp_07 | Timer "06:06" digits | 6.0 (18) | 24.7 (74) | Yes | MEASURED |
| Survivor.io, sio_gp_07 | "x1" and "+30s" buttons | 5.3 (16) | 45.0 (135) | Yes | MEASURED |
| Survivor.io, sio_gp_07 | Coin count "1400" / kill count "2554" | 13.0 (39) / 33.7 (101) | 20.7 (62) / 41.0 (123) | Yes | MEASURED |
| Survivor.io, sio_gp_07 | XP bar (white outline) | 49.0 (147) | 75.3 (226) | Top 10 pt only | MEASURED |
| Vampire Survivors, vs_phone_2 (5.5 in) | XP / level bar frame | 0.3 (1) | 13.7 (41) | Yes. "LV 26" text 3.7 to 11.3 | MEASURED |
| Vampire Survivors, vs_phone_2 | Kill count / gold count / timer | 18.7 (56) / 20.3 (61) / 25.0 (75) | 26.3 (79) / 26.7 (80) / 36.3 (109) | Yes | MEASURED |
| Vampire Survivors, vs_phone_2 | Weapon icon slots (left), row 1 / row 2, by eye on ruler crop, +-1.5 pt | about 17 (51) / about 33 (100) | about 31 (92) / about 48 (143) | Yes | MEASURED |
| Vampire Survivors, vs_phone_2 and _3 | Pause glyph | 46.0 (138) | 68.3 (205) | Straddles the line | MEASURED |
| Vampire Survivors, vs_phone65_2 (6.5 in notch shape) | XP / level bar frame | 0.7 (2) | 15.3 (46) | Yes. "LV 26" text 4 to 13 | MEASURED |
| Vampire Survivors, vs_phone65_2 | Kill count / gold count / timer | 21.3 (64) / 22.3 (67) / 28.7 (86) | 30.3 (91) / 30.3 (91) / 42.0 (126) | Yes, and above the 47 pt notch inset of that shape | MEASURED |
| Vampire Survivors, vs_phone65_2 and _3 | Pause glyph (dark outline; gold fill 162..231 px, x 1210..1249 px of 1284) | 53.0 (159) | 79.0 (237) | Top 6 pt only; wholly below 47 pt | MEASURED, +-1 px (a sprite's shadow touches the top edge in picture 2) |

Reading:
- Survivor.io (older shape only): every tapped control in the top row (Pause, speed, +30s) and every readout except the lower part of the XP bar sits above y = 59 pt. How it moves on a notch or Dynamic Island phone: UNKNOWN from store pictures.
- Vampire Survivors: on both shapes the XP / level bar starts at the very top edge and the timer, kill and gold counts sit between 19 and 42 pt, all above 59 pt (and above 47 pt on its notch-shaped picture). Pause is the only top control that reaches below the line: 46 to 68 pt on the old shape, 53 to 79 pt on the notch shape.
- The Vampire Survivors 6.5 in pictures show no notch and may be composed for the store rather than captured on a device, so whether the live game shifts the HUD below the inset on a real notch or Dynamic Island phone is UNKNOWN.

Crops (top 120 pt at twice size, magenta line at y = 59 pt, yellow line at the shape's own inset where drawn):
- top_inset_survivorio.png (sio_gp_07, 1242 x 2208)
- top_inset_vampiresurvivors.png (vs_phone_2, 1242 x 2208)
- top_inset_vampiresurvivors_6.5in.png and top_inset_vampiresurvivors_6.5in_b.png (vs_phone65_2 and _3, 1284 x 2778; yellow line at 47 pt)
- top_inset_survivorio_6.5in_marketing.png (unusable art, kept for the record)

### Safe-area insets of current iPhones (all STATED)

Apple's own page gives no numbers. https://developer.apple.com/design/human-interface-guidelines/layout says only: "A safe area defines the area within a window that isn't covered on the edge by a hardware feature or another view within the window, like a toolbar, tab bar, or status bar." and "Respecting the safe area is essential to make sure system UI and hardware features like the Dynamic Island don't obstruct content and controls."

Developer reference (Keith Harrison, Use Your Loaf), exact words:

| Model | Upright | Sideways | Address |
|---|---|---|---|
| iPhone 15 | "Safe Area Insets (portrait): top: 59, bottom: 34, left: 0, right: 0" | "Safe Area Insets (landscape): top: 0, bottom: 21, left: 59, right: 59" | https://useyourloaf.com/blog/iphone-15-screen-sizes/ |
| iPhone 15 Pro (and 15 Plus, 15 Pro Max) | same words: top 59, bottom 34 | same words: top 0, bottom 21, left 59, right 59 | same page |
| iPhone 16 (and 16 Plus) | "Safe Area Insets (portrait): top: 59, bottom: 34, left: 0, right: 0" | "Safe Area Insets (landscape): top: 0, bottom: 21, left: 59, right: 59" | https://useyourloaf.com/blog/iphone-16-screen-sizes |
| iPhone 16 Pro | "Safe Area Insets (portrait): top: 62, bottom: 34, left: 0, right: 0" | "Safe Area Insets (landscape): top: 0, bottom: 21, left: 62, right: 62" | same page |
| iPhone 16 Pro Max | "Safe Area Insets (portrait): top: 62, bottom: 34, left: 0, right: 0" | "Safe Area Insets (landscape): top: 0, bottom: 21, left: 62, right: 62" | same page |

Also on those pages: "The status bar is 54 points high with a top safe area inset of 59 points" (15 line) and "... of 62 points" (16 Pro line).

Caveats, STATED: the Use Your Loaf pages do not say how the values were obtained or on which iOS version. A second reference lists the sideways bottom inset as 20 pt, not 21, for iPhone 16 ("0/20/59/59", https://docs.modaal.dev/articles/screen-design-constraints), and one table lists 16 Pro / Pro Max upright top as 59 (https://burakkose.me/apps/screen-specs/iphone-safe-area-insets/) (table row "iPhone 16 Pro ... 59 / 34") against 62 on Use Your Loaf and https://safearea.info/iphone-16-pro. So 59 pt is the floor for iPhone 15 and 16; 62 pt covers 16 Pro and Pro Max.

### Sideways

- Survivor.io: no sideways picture. UNKNOWN.
- Vampire Survivors sideways phone at a known scale: not shown. UNKNOWN.
- Vampire Survivors sideways iPad (vs_ipad_2.png, 2732 x 2048, 2 px/pt): XP / level bar frame starts at x = 1 pt (2 px); first weapon icon slot's left edge about 5 pt (about 11 px, by eye on ruler crop crop_vs_ipad2_left.jpg); Pause glyph's right edge 18 pt from the right edge (x 2642..2696 px). MEASURED. An iPad has no side inset, so this does not show phone behaviour.
- Vampire Survivors Google Play sideways picture (vs_gp_11.png, 1920 x 1080, "Development Build"): play area is pillarboxed with 96 px black bars each side (5% of width) and the XP bar starts at the play-area edge (crop_vs_gp11_left.jpg). MEASURED px; pt UNKNOWN (scale and device not stated).
