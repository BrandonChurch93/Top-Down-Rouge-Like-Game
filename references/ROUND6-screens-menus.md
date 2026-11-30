# Dusk Knight - Round 6 entries: the screens outside a run

Made by code for Project Planner at about 8:22 PM MT, Nov 29, 2026, from the Round 6 list. This file sets out the menus: the Round 5 sheets `UI32` to `UI48`, and the app icon `UI9-4`: 17 sheets, 61 tiles, 122 entries, 160 pictures to draw (MEASURED by code from the list).

How to read it:

- The rules of the round, the codes, the words used and the order are in `references/SHEETS-PLAN.md`, section 11. Read that first.
- The same entries as data are in `references/ROUND6-ENTRIES.json`; `python3 research/round6/tools/entry.py <code>` prints the entries of one code, old or new.
- Every entry is a PROPOSAL of Project Planner, written by a helper who looked at the Round 5 picture and the plan. Brandon approved the nine recommendations as a whole on Nov 29, 2026; he chose no entry. MEASURED in an entry is its writer's measurement.
- `Pass in` lists what the picture call is given, in order. `Keep` is what must not change. `Test` is how the new picture is passed or failed. `Source` is the plan line the entry rests on.
- `picked` or `the pick` in an entry means the take that passed the reference chat's check, never a choice of Brandon's.

## `UI55`, follows `UI9`: App icon candidates for iPhone, iPad, Android and browser favicon (1 tile, 1 picture to draw)

### `UI55-1`, follows `UI9-4`: App icon

Follows `UI9-4`. Way: edit, 1 picture to draw.

- Pass in: UI9-4 clean original.
- Change: Paint out the four flat mid-grey (#797773) rounded-corner wedges and the 1 to 2 px grey outer rim so the painting fills the full 1254 by 1254 square right to all four 90-degree corners, with no rounded mask, border, drop shadow or transparent pixels. Extend the crimson plume and dark slate field into the upper-left corner, the dark slate field into the upper-right corner, the crimson cloak, gold pauldron trim and steel shoulder plate into the lower-left corner, and the crimson cloak fold and dark slate field into the lower-right corner. Then export by script from the square master: 1024x1024 sRGB PNG (Apple App Store), 512x512 32-bit sRGB PNG <=1024 KB (Google Play Store), 432x432 foreground at 83.3% scale over #05080D background plus monochrome silhouette (Android 108 dp adaptive icon), separate maskable and any PNGs at 512x512 and 192x192 (web manifest), 180x180 apple-touch-icon.png, and 32x32 and 16x16 PNG plus favicon.ico.
- Keep: Everything inside radius 490 px of (627, 627) on UI9-4: the silver helmet, visor, warm glowing eye slit, gold trim and plume clasp, crimson plume, crimson cloak, shoulder sunburst, palette, brushwork and lighting.
- Test: Measured by Python script on the 1254x1254 master and every PNG export: (1) opaque sRGB PNG with zero alpha<255 pixels, and 512x512 export <=1024 KB; (2) in each 320x320 corner box and along all four 2 px outer edges, zero connected components >=16 px match neutral review grey (max(R,G,B)-min(R,G,B)<=10 and 90<=mean(R,G,B)<=150, down from 75,329 corner pixels on UI9-4); (3) mean absolute RGB diff <=4.0 inside r<=490 px from (627, 627) against UI9-4 clean original; (4) helmet, visor, eye slit and gold plume clasp stay inside centered `r=0.40*W` maskable circle (and `r=0.3056*W` on the 432x432 Android foreground), plus visual tick-check at 60x60 and 32x32 px on #0E0E10 and #F2F2F7 backgrounds.
- Source: game-plan/SCREENS-menus.md, ### UI9-4: chosen app icon.
- Cause and evidence: plan gap. MEASURED on references/drafts/round-3/clean/Rouge lite Game - Round 3 UI9-4 - Clean - 1254x1254.png: 75,329 pixels (4.79% of the 1254x1254 square, diagonal inset 86 to 87 px, corner radius ~296 px / 23.6%) in the four corners plus a 1 to 2 px rim are flat #797773 grey slicing the plume, cloak, gold trim and steel shoulder, whereas Apple, Google Play and W3C maskable icons require a full unmasked square.

## `UI67`, follows `UI32`: Title (4 tiles, 12 pictures to draw)

### `UI67-1`, follows `UI32-1`: Title, computer

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI32-1`, m3 take 2: Title. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI32-1 m3 take 2 clean original; (2) UI47-1 slot rank strip.
- Change: Expand the RESUME card on the left to include Save A's ranked build strip (weapons: Greatsword 3, Spiked Flail 2, Fireball 3, Longbow 1, Frost Horn 1, Thunder Bell 1; relics: Fletching 2, Barding 1, Grimoire 2, Whetstone 1, two empty slots) below Borderland Keep, Level 4, Saved time 04:30.
- Keep: UI17-1 DUSK KNIGHT lettering, crimson rider with Greatsword on bay Destrier, top-right gear button, MAIN MENU secondary button.
- Test: RESUME card displays Borderland Keep, Level 4, Saved time 04:30 plus 6 ranked weapon slots and 6 relic slots (4 filled, 2 empty) matching Save A; smallest text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ### Which save each proof uses.
- Cause and evidence: picture fault. MEASURED on UI32-1_m3 take 2 clean (1672x941): RESUME card shows land, level and 04:30 clock but omits Save A's ranked weapon/relic strip.

Change 2 of 2. Follows `UI32-1`, m4: Title. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI32-1 m1 clean original; (2) UI19-1 m1 Keep run ground.
- Change: Replace the darkened Title picture with the motionless Reduce Motion transition from Title into Borderland Keep Level 1 starting at 00:00 (still camera cross-fade into the sunlit Keep courtyard with run HUD fading in, no camera zoom or motion streaks, and no unpressed RIDE button).
- Keep: 16:9 1672x941 frame, crimson knight on bay Destrier holding Greatsword.
- Test: Shows Borderland Keep Level 1 opening at 00:00 without motion blur, camera zoom streaks or an idle Title RIDE button; HUD text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI32-1_m4 clean (1671x941): image is UI32-1_m1 darkened to ~0.56x luminance with the unpressed RIDE button still on screen rather than starting Keep Level 1.

### `UI67-2`, follows `UI32-2`: Title, iPad

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI32-2`, m3: Title. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI32-2 m3 clean original; (2) UI47-1 slot rank strip.
- Change: Widen/deepen the RESUME card on iPad to add Save A's ranked weapon and relic strip (6 weapons, 4 relics plus 2 empty slots) below Borderland Keep, Level 4, Saved time 04:30 at >= 11 pt text.
- Keep: 4:3 1448x1086 iPad composition, UI17-1 DUSK KNIGHT lettering, crimson rider on Destrier, gear (75.7x64.4 pt) and MAIN MENU button.
- Test: Gear, RESUME card and MAIN MENU >= 48x48 pt (96x96 px at 2048 px width, scaled by width); RESUME card shows Save A's 6 weapon + 6 relic slots; smallest text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ### Which save each proof uses.
- Cause and evidence: picture fault. MEASURED on UI32-2_m3 clean (1448x1086): RESUME card omits Save A's ranked build strip.

Change 2 of 2. Follows `UI32-2`, m4 take 2: Title. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI32-2 m1 clean original; (2) UI19-2 m1 Keep run ground.
- Change: Replace the dimmed Title frame with a motionless Reduce Motion cross-fade into Borderland Keep Level 1 at 00:00 without zoom streaks or an idle RIDE button.
- Keep: 4:3 iPad aspect ratio, crimson knight with Greatsword on bay Destrier.
- Test: Shows Keep Level 1 starting at 00:00 with zero zoom/pan blur and no Title RIDE button; visible controls >= 48x48 pt and text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI32-2_m4 take 2 clean (1448x1086): mean luminance is 54.8 vs 94.6 on m1 (0.58x) with RIDE still sitting unpressed.

### `UI67-3`, follows `UI32-3`: Title, upright phone

4 changes, 4 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 4. Follows `UI32-3`, m1: Title. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: UI32-3 m1 clean original.
- Change: Frame at the upright-phone 0.461 aspect ratio (1179x2556 or 794x1722) and enlarge the top-right Settings gear button to at least 48x48 pt. Drawn again, not edited (LR104: a change of shape is never an edit): the Round 5 picture is passed in for its look and its words, and the whole layout is set out again inside the true shape.
- Keep: UI17-1 DUSK KNIGHT lettering, sunrise Keep artwork, crimson rider with Greatsword on Destrier, primary RIDE button.
- Test: Width/height = 0.461 within 0.005. Gear and RIDE buttons >= 48x48 pt (144x144 px at 1179 px width, or 97x97 px at 794 px width); text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: shape or size. MEASURED on UI32-3_m1 clean (794x1981): ratio 0.401 fails 0.461. The gear's outer frame is 110 by 96 px (54 by 47.5 pt at 1179 px width), 1 px under the 97 px floor in height, and it lies across the band line at y 130, so a crop to the band would cut it (measured again by a second checker, Nov 29, 2026; a first reading of 67 by 56 px is withdrawn).

Change 2 of 4. Follows `UI32-3`, m2: Title. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: UI32-3 m2 clean original.
- Change: Frame at the upright-phone 0.461 aspect ratio and enlarge the top-right Settings gear button to at least 48x48 pt. Drawn again, not edited (LR104: a change of shape is never an edit): the Round 5 picture is passed in for its look and its words, and the whole layout is set out again inside the true shape.
- Keep: UI17-1 DUSK KNIGHT lettering, sunrise Keep artwork, crimson rider with Greatsword, primary MAIN MENU button.
- Test: Width/height = 0.461 within 0.005. Gear and MAIN MENU buttons >= 48x48 pt (144x144 px at 1179 px width, scaled by width); text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: shape or size. MEASURED on UI32-3_m2 clean (794x1981): ratio 0.401 fails 0.461. The gear is drawn as in moment 1, where its outer frame is 110 by 96 px (54 by 47.5 pt) and lies across the band line at y 130 (a second checker's reading, Nov 29, 2026; a first reading of about 33 by 28 pt is withdrawn).

Change 3 of 4. Follows `UI32-3`, m3: Title. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI32-3 m3 clean original; (2) UI47-1 slot rank strip.
- Change: Frame at the upright-phone 0.461 aspect ratio, enlarge the top-right gear button and secondary MAIN MENU button to at least 48x48 pt, and add Save A's ranked weapon/relic strip inside the RESUME card with >= 11 pt text. Drawn again, not edited (LR104: a change of shape is never an edit): the Round 5 picture is passed in for its look and its words, and the whole layout is set out again inside the true shape.
- Keep: UI17-1 DUSK KNIGHT lettering, crimson rider on Destrier, Borderland Keep Level 4 04:30 RESUME summary.
- Test: Width/height = 0.461 within 0.005. Gear, RESUME and MAIN MENU >= 48x48 pt (144x144 px at 1179 px width, scaled by width); smallest text >= 11 pt (33 px at 1179 px width); Save A ranked strip visible.
- Source: game-plan/SCREENS-menus.md, ### Which save each proof uses.
- Cause and evidence: shape or size. MEASURED on UI32-3_m3 clean (794x1981): ratio 0.401 fails 0.461, and RESUME omits Save A's ranked build strip. The gear is drawn as in moment 1, where its outer frame is 110 by 96 px (54 by 47.5 pt) and lies across the band line at y 130 (a second checker's reading, Nov 29, 2026; a first reading of about 33 by 28 pt is withdrawn).

Change 4 of 4. Follows `UI32-3`, m4: Title. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI32-3 m1 clean original; (2) UI19-3 m1 Keep run ground.
- Change: Frame at the upright-phone 0.461 aspect ratio and replace the darkened Title screen with a motionless Reduce Motion cross-fade into Borderland Keep Level 1 starting at 00:00. Drawn again, not edited (LR104: a change of shape is never an edit): the Round 5 picture is passed in for its look and its words, and the whole layout is set out again inside the true shape.
- Keep: Crimson knight with Greatsword on bay Destrier, Reduce Motion stillness (no zoom or motion blur).
- Test: Width/height = 0.461 within 0.005. Shows Keep Level 1 opening at 00:00 without an unpressed RIDE button; visible controls >= 48x48 pt and text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: shape or size. MEASURED on UI32-3_m4 clean (794x1981): ratio 0.401 fails 0.461, and luminance is 44.7 vs 80.9 on m1 (0.55x) with RIDE still unpressed.

### `UI67-4`, follows `UI32-4`: Title, sideways phone

Follows `UI32-4`: Title. Way: draw again, 4 pictures to draw. Device: sideways phone.

- Pass in: (1) UI32-1 m1 clean original title lettering and rider; (2) UI17-1 primary button and gear button; (3) UI19-4 m1 Keep run ground.
- Change: Redraw all four sideways-phone Title moments at 2.168 (2556x1179) with DUSK KNIGHT in the UI17-1 header lettering floating directly over the open sunrise sky (removing the heavy dark-iron modal frame around the title and buttons) and enlarge the top-right gear button to the 48x48 pt touch floor. Moment 3 includes Save A's ranked weapon and relic strip inside the RESUME card; Moment 4 shows RIDE cross-fading motionlessly into Borderland Keep Level 1 (00:00) with Reduce Motion honoured rather than dimming the Title button.
- Keep: Crimson knight with Greatsword on bay Destrier at right, UI17-1 gold DUSK KNIGHT lettering, four-moment sequence (RIDE, MAIN MENU, RESUME + MAIN MENU, first ride starting).
- Test: Width/height = 2.168, passing between 2.146 and 2.193 (2556x1179). No rectangular modal panel behind DUSK KNIGHT; gear, RIDE, MAIN MENU and RESUME >= 48x48 pt (144x144 px at 2556 px width, scaled by width); smallest text >= 11 pt (33 px type); Moment 3 shows 6 weapon + 4 relic rank badges; Moment 4 shows Keep Level 1 at 00:00.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI32-4 m1-m4 clean (1846x852 and 1844x853): heavy iron box covers the left sky art, gear is 95.1x26.8 pt (58 px tall vs 104 px needed for 48 pt), m2 ratio is 2.162, m3 omits the build strip, and m4 only dims m1.

## `UI68`, follows `UI33`: Main menu, layout B (4 tiles, 16 pictures to draw)

### `UI68-1`, follows `UI33-1`: Main menu, layout B, computer

Follows `UI33-1`, m1-m4: Main menu B, computer, fixes. Way: edit, 4 pictures to draw. Device: computer.

- Pass in: (1) UI33-1 m1 to m4 clean originals (each moment passed with its own call); (2) UI17-1 kit: gold plaque and NEW badge part; (3) UI33-1 Store coin, Stable horse head and Codex book icons.
- Change: Add the gold NEW badge to the Store entry in the moments where an unseen item exists. In m2 set 'Run abandoned. 266 gold kept.' as plain text above the row, not inside a button plaque. Keep the drawn Back arrow: the computer keeps it.
- Keep: Painting, title, layout B order, coin then gear at top right, Resume card, every other label and lock. Moment 3 fixture (LR102): first ride ended from Pause with End the run before any gold was collected; wallet 0, no saved run, no Resume card, Codex and Stable visible and locked (no boss kill, no mutation).
- Test: Three yes-or-no checks on each moment: a NEW badge sits on the Store entry where an unseen item exists; the m2 abandoned line has no frame or plaque behind it; the Back arrow is drawn. Everything named in keep is unchanged when the new and old pictures are overlaid. In m3: the coin balance reads 0, no Resume card is drawn, no 'Run abandoned' line is drawn, and Codex and Stable both show their lock and tip.
- Source: game-plan/SCREENS-menus.md, Screen tests in row A1 (LR125); Upright-phone painter budget; Back table row Main menu; Main menu rows 83 and 98 (NEW badge); game-plan/SCREENS-menus.md, Main menu, approved B brief row (early menu fixture)
- Cause and evidence: picture fault. MEASURED in task 1 on a grid over the UI33-1 tile: no NEW badge in any moment; m2 abandoned line drawn in a button plaque.

### `UI68-2`, follows `UI33-2`: Main menu, layout B, iPad

Follows `UI33-2`, m1-m4: Main menu B, iPad, fixes. Way: edit, 4 pictures to draw. Device: iPad.

- Pass in: (1) UI33-2 m1 to m4 clean originals; (2) UI17-1 kit: NEW badge part; (3) UI33-1 Store coin, Stable horse head and Codex book icons.
- Change: Remove the drawn Back arrow. Make every finger control, the bottom row and the gear included, at least 96 by 96 px on the 2048 px wide picture, add the NEW badge on Store and move the abandoned line out of the plaque. Set lock tips at the text floor or the plan's 16 pt for notes.
- Keep: Painting, title, B order, Resume card content, coin balance, icons as on UI33-1. Moment 3 fixture (LR102): first ride ended from Pause with End the run before any gold was collected; wallet 0, no saved run, no Resume card, Codex and Stable visible and locked (no boss kill, no mutation).
- Test: Picture is 2048 by 1536 px (ratio 1.333). Each control's drawn frame is at least 96 px tall and 96 px wide. Lock tip cap height at least 22 px (16 pt at 2x, cap about 0.7 of type size). No Back arrow drawn. NEW badge on Store present. In m3: the coin balance reads 0, no Resume card is drawn, no 'Run abandoned' line is drawn, and Codex and Stable both show their lock and tip.
- Source: game-plan/SCREENS-menus.md, Screen tests in row A1 (LR125); Upright-phone painter budget; Back table row Main menu; game-plan/GAME-PLAN-exact-rules.md, I4 table row Main menu (LR124); game-plan/GAME-PLAN-settings.md, Title and Main menu (Layout B) row; game-plan/SCREENS-menus.md, Main menu, approved B brief row (early menu fixture)
- Cause and evidence: plan change. STATED: Round 5 decisions report, Main menu row (UI33 change -1 to -3); LR124 and LR125 are new rulings.

### `UI68-3`, follows `UI33-3`: Main menu, layout B, upright phone

Follows `UI33-3`, m1-m4: Main menu B, upright phone, reshape and fixes. Way: draw again, 4 pictures to draw. Device: upright phone.

- Pass in: (1) UI33-3 m1 to m4 clean originals; (2) UI33-1 Store coin, Stable horse head and Codex book icons; (3) UI17-1 kit: NEW badge part.
- Change: Refit the screen to 1179 by 2556 px (0.461), remove the drawn Back arrow and make the bottom row and the gear at least 144 px tall. Put coin, horse head and book icons on Store, Stable and Codex, add the NEW badge, move the m2 abandoned line out of the plaque, and set lock tips in a full panel at the plan's 16 pt. Make the Resume card one target with its build slots unframed. Drawn again, not edited (LR104: a change of shape is never an edit): the Round 5 picture is passed in for its look and its words, and the whole layout is set out again inside the true shape.
- Keep: Painting, title, B order, coin then gear at top right, lock wording 'Trigger your first mutation' and 'Defeat your first boss'. Moment 3 fixture (LR102): first ride ended from Pause with End the run before any gold was collected; wallet 0, no saved run, no Resume card, Codex and Stable visible and locked (no boss kill, no mutation). In m1, m2 and m4 every word, number and control of the Round 5 moment that this entry does not change, among them the Resume card's land, level and saved time, the wallet numbers 1,997, 2,263 and 6,533, the lines that name the land and the level, and m4's View victory button.
- Test: Width over height 0.461 within 0.005. Each control's drawn frame at least 144 by 144 px at 1179 px width. Lock tip cap height at least 34 px (16 pt at 3x). Store, Stable and Codex each show their icon. No Back arrow drawn. Build slots carry no frame of their own. In m3: the coin balance reads 0, no Resume card is drawn, no 'Run abandoned' line is drawn, and Codex and Stable both show their lock and tip. A reviewer reads m1, m2 and m4 against the Round 5 moments: no word or number differs except those this entry changes.
- Source: game-plan/SCREENS-menus.md, Screen tests in row A1 (LR125); Upright-phone painter budget; Back table row Main menu; game-plan/SCREENS-menus.md, Main menu, approved B brief row (early menu fixture)
- Cause and evidence: shape or size. MEASURED on the clean originals (1100 by 2744, ratio 0.401) with a pixel threshold: m1 row 140 px tall = 50 pt, m3 row 125 px = 45 pt, gear 95 px = 34 pt tall, lock tip cap height 22 px = 23.6 px at 1179 width (about 11 pt, under the plan's 16 pt).

### `UI68-4`, follows `UI33-4`: Main menu, layout B, sideways phone

Follows `UI33-4`, m1-m4: Main menu B, sideways phone, drawn again. Way: draw again, 4 pictures to draw. Device: sideways phone.

- Pass in: (1) UI33-1 m1 (layout and icons); (2) UI17-1 kit; (3) KN1-1 knight; (4) UI10-4 painting.
- Change: Draw the sideways menu again at 2556 by 1179 px with the crest in one piece (seal, leaves and DUSK KNIGHT title together). Make the bottom row at least 144 px tall, draw no Back arrow, and set lock tips at the plan's 16 pt.
- Keep: Painting, B order, the same three icons, NEW badge, the abandoned line as plain text, coin then gear. Moment 3 fixture (LR102): first ride ended from Pause with End the run before any gold was collected; wallet 0, no saved run, no Resume card, Codex and Stable visible and locked (no boss kill, no mutation).
- Test: Width over height 2.168, passing between 2.146 and 2.193. Crest drawn as one group: yes or no. Each control at least 144 by 144 px at 1179 px height. Lock tip cap height at least 34 px. No Back arrow. In m3: the coin balance reads 0, no Resume card is drawn, no 'Run abandoned' line is drawn, and Codex and Stable both show their lock and tip.
- Source: game-plan/SCREENS-menus.md, Screen tests in row A1 (LR125); Upright-phone painter budget; Back table row Main menu; game-plan/GAME-PLAN-exact-rules.md, I4 table row Main menu (LR124); game-plan/GAME-PLAN-settings.md, Title and Main menu (Layout B) row; game-plan/SCREENS-menus.md, Main menu, approved B brief row (early menu fixture)
- Cause and evidence: picture fault. MEASURED in task 1 on the UI33-4 tile (1 px = 1.73 pt): row 17.4 px tall = 30 pt; title beside BACK, seal and leaves apart above the Resume card. STATED: Round 5 decisions report, Main menu row.

## `UI69`, follows `UI34`: Settings and save controls (4 tiles, 21 pictures to draw)

### `UI69-1`, follows `UI34-1`: Settings and save controls, computer

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI34-1`, m1: Settings. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI34-1 m1 clean original; (2) UI26-1 m1 paused Keep backdrop.
- Change: Keep UI34-1 m1 as the Title/Main caller view and derive an eighth computer Settings moment opened from Pause, showing Import save code and Delete save visibly disabled (locked/dimmed) while Export save code and Credits stay enabled.
- Keep: UI17-1 Settings shell, six category tabs with Save selected, Save status: Saved on this device.
- Test: Paused arena backdrop visible behind Settings; Export save code and Credits look active; Import save code and Delete save are dimmed/disabled; text >= 11 pt (16 pt on labels).
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED across UI34-1 m1-m7 clean: m1 shows all four Save buttons enabled and m7 disables Export/Import/Delete for extra-tab, leaving the Pause-caller disabled Import/Delete state unshown.

Change 2 of 2. Follows `UI34-1`, m5: Settings. Way: edit, 1 picture to draw. Device: computer.

- Pass in: UI34-1 m5 clean original.
- Change: Repaint the DELETE SAVE button in a brighter, distinct destructive crimson-vermilion that separates clearly from the dark-red UI17-1 decorative wax seal above the modal, keep CANCEL focused by default. The frame keeps its Round 5 shape (1717 by 916): the computer has no shape test, and an edit does not change a frame (LR104).
- Keep: DELETE THIS SAVE FOR GOOD? heading, body warning copy, CANCEL button on left, dimmed Settings behind.
- Test: Frame as passed in (1717 by 916). DELETE SAVE button fill has CIE76 dE >= 28 against the header wax seal and >= 4.5:1 contrast behind its label; CANCEL carries the default focus highlight; text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI34-1_m5 clean (1717x916): DELETE SAVE fill RGB(107,12,11) is only CIE76 dE 16.0 from the header wax seal RGB(155,38,32). The frame is 1.874 and is kept: the computer has no shape test.

### `UI69-2`, follows `UI34-2`: Settings and save controls, iPad

3 changes, 3 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 3. Follows `UI34-2`, m1: Settings. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI34-2 m1 clean original; (2) UI26-2 m1 paused Keep backdrop.
- Change: Keep UI34-2 m1 as the Title/Main caller view and derive an eighth iPad Settings moment opened from Pause with Import save code and Delete save visibly disabled while Export save code and Credits remain active, keeping all touch targets >= 48x48 pt.
- Keep: 4:3 1448x1086 iPad Settings layout with large 2x3 left category tiles and Save pane on right.
- Test: BACK, category tiles and Save action buttons >= 48x48 pt (96x96 px at 2048 px width, scaled by width); Import save code and Delete save visibly disabled while Export save code and Credits stay active; text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED across UI34-2 m1-m7 clean (1448x1086): Pause-caller Save state with disabled Import save code and Delete save is missing.

Change 2 of 3. Follows `UI34-2`, m5: Settings. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: UI34-2 m5 clean original.
- Change: Repaint the DELETE SAVE button in a high-contrast destructive red distinct from the header wax seal above the modal, keep CANCEL focused by default, and ensure both modal buttons meet 48x48 pt.
- Keep: 4:3 iPad frame, DELETE THIS SAVE FOR GOOD? modal copy and dimmed Settings backdrop.
- Test: CANCEL and DELETE SAVE >= 48x48 pt (96x96 px at 2048 px width, scaled by width); DELETE SAVE fill CIE76 dE >= 28 from the header wax seal and label contrast >= 4.5:1; text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI34-2_m5 clean (1448x1086): DELETE SAVE fill RGB(115,18,9) sits only CIE76 dE 12.9 from the header wax seal RGB(154,40,29).

Change 3 of 3. Follows `UI34-2`, m6: Settings. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: UI34-2 m6 clean original.
- Change: Make the right-hand Display settings pane vertically scrollable with a visible scrollbar so each visible row and toggle/stepper control is at least 48x48 pt and Guide arrows help text meets 13 pt.
- Keep: 4:3 iPad frame, Progress cannot be saved banner with Retry save and Export code, 2x3 category tiles with Display active, Guide arrows row and help line.
- Test: BACK, Retry save, Export code, category tiles and every visible Display row/toggle >= 48x48 pt (96x96 px at 2048 px width, scaled by width); Guide arrows help text >= 13 pt (16 pt on row labels).
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: shape or size. MEASURED on UI34-2_m6 clean (1448x1086): squeezing all Display rows into 652 px yields ~43.9 pt average row pitch (62 px vs 68 px needed for 48 pt) and sub-48 pt toggle pills.

### `UI69-3`, follows `UI34-3`: Settings and save controls, upright phone

Follows `UI34-3`: Settings. Way: draw again, 8 pictures to draw. Device: upright phone.

- Pass in: (1) UI34-1 m1 clean original; (2) UI34-1 m6 clean original; (3) UI17-1 dark-iron panel and toggles.
- Change: Redraw upright-phone Settings at 0.461 (1179x2556) across eight moments (Save from Title/Main, valid Import preview, invalid Import error, Delete step 1, Delete step 2, Display with Progress cannot be saved banner and Guide arrows help line, extra-tab Take over, plus Save opened from Pause with Import save code and Delete save disabled). Use a scrollable settings list and full-width modal subviews so every tab, row, pill and button meets 48x48 pt and help text meets 13 pt, and paint DELETE SAVE in Moment 5 in a high-contrast destructive red distinct from the header wax seal.
- Keep: Six English categories (Sound, Display, Danger Marks, Controls, Gameplay, Save; no Language row), keyed GAME-PLAN-text strings and Save B import preview values.
- Test: Width/height = 0.461 within 0.005 (1179x2556). Every button, category tab, row and toggle/stepper pill >= 48x48 pt (144x144 px at 1179 px width, scaled by width); smallest text >= 11 pt (33 px; >= 13 pt / 39 px on Guide arrows help; >= 16 pt / 48 px on setting labels); Moment 5 DELETE SAVE CIE76 dE >= 28 from wax seal and contrast >= 4.5:1; Moment 8 shows Import and Delete disabled.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: shape or size. MEASURED on UI34-3 m1-m7 clean (794x1981): ratio 0.401 fails 0.461, Display row pitch is 42.0 pt with pills 24.6 pt tall (< 48 pt), Guide arrows help text is ~8.9 pt (< 13 pt plan / 11 pt floor), and the Pause-disabled Save state is missing.

### `UI69-4`, follows `UI34-4`: Settings and save controls, sideways phone

7 changes, 8 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 7. Follows `UI34-4`, m1: Settings. Way: draw again, 2 pictures to draw. Device: sideways phone.

- Pass in: (1) UI34-4 m1 clean original; (2) UI26-4 m1 paused Keep backdrop.
- Change: Draw the moment again in the sideways-phone frame, 2556 by 1179 (2.168; the Round 5 frame, 1844 by 853 = 2.162, already passes the band), and make both the left category rail and right Save action list scroll vertically so every visible tab and button is at least 48x48 pt. Produce two moments from this base: Save opened from Title/Main (all four buttons enabled) and Save opened from Pause (Import save code and Delete save disabled). Drawn again, not edited (LR104): the layout is set out again with larger controls and the rest scrolled, and the Round 5 picture is passed in for its look and its words.
- Keep: UI17-1 Settings header and BACK, six English categories, Save status: Saved on this device, Export/Import/Delete/Credits order.
- Test: Width/height = 2.168, passing between 2.146 and 2.193. BACK, visible category tabs and visible Save buttons >= 48x48 pt (144x144 px at 2556 px width, scaled by width); smallest text >= 11 pt (16 pt on labels); second moment disables Import and Delete.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: shape or size. MEASURED on UI34-4_m1 clean (1844x853): ratio 2.1618 is inside the sideways band of 2.146 to 2.193, 6 stacked left tabs and 4 right buttons sit below 48 pt (~32-38 pt), and the Pause-disabled Save state is missing.

Change 2 of 7. Follows `UI34-4`, m2: Settings. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: UI34-4 m2 clean original.
- Change: Draw the moment again in the sideways-phone frame, 2556 by 1179 (2.168; the Round 5 frame, 1844 by 853 = 2.162, already passes the band), let the IMPORT SAVE preview rows scroll if needed, and enlarge CANCEL and IMPORT at the bottom of the modal to at least 48x48 pt with >= 11 pt text. Drawn again, not edited (LR104): the layout is set out again with larger controls and the rest scrolled, and the Round 5 picture is passed in for its look and its words.
- Keep: IMPORT SAVE heading, Save version 1, Borderland Keep 9/10, Gold 4,825, Destrier, Greatsword and replacement warning.
- Test: Width/height = 2.168, passing between 2.146 and 2.193. CANCEL and IMPORT >= 48x48 pt (144x144 px at 2556 px width, scaled by width); smallest text >= 11 pt (33 px at 2556 px width).
- Source: game-plan/SCREENS-menus.md, ### Copy for new screens and states.
- Cause and evidence: shape or size. MEASURED on UI34-4_m2 clean (1844x853): ratio 2.1618 is inside the sideways band of 2.146 to 2.193, and modal IMPORT button is 22.6 pt tall (49 px vs 104 px needed for 48 pt).

Change 3 of 7. Follows `UI34-4`, m3: Settings. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: UI34-4 m3 clean original.
- Change: Draw the moment again in the sideways-phone frame, 2556 by 1179 (2.168; the Round 5 frame, 1844 by 853 = 2.162, already passes the band), and enlarge the code input box, CANCEL button and disabled IMPORT button to at least 48x48 pt with >= 11 pt error copy. Drawn again, not edited (LR104): the layout is set out again with larger controls and the rest scrolled, and the Round 5 picture is passed in for its look and its words.
- Keep: IMPORT SAVE heading, sample invalid code string, This code could not be read. Your save has not changed., disabled IMPORT.
- Test: Width/height = 2.168, passing between 2.146 and 2.193. Code field, CANCEL and disabled IMPORT >= 48x48 pt (144x144 px at 2556 px width, scaled by width); smallest text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ### Copy for new screens and states.
- Cause and evidence: shape or size. MEASURED on UI34-4_m3 clean (1844x853): ratio 2.1618 is inside the sideways band of 2.146 to 2.193, and modal buttons are ~23 pt tall (< 48 pt).

Change 4 of 7. Follows `UI34-4`, m4: Settings. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: UI34-4 m4 clean original.
- Change: Draw the moment again in the sideways-phone frame, 2556 by 1179 (2.168; the Round 5 frame, 1844 by 853 = 2.162, already passes the band), and enlarge CANCEL and CONTINUE in the DELETE LOCAL SAVE? modal to at least 48x48 pt with >= 11 pt body text. Drawn again, not edited (LR104): the layout is set out again with larger controls and the rest scrolled, and the Round 5 picture is passed in for its look and its words.
- Keep: DELETE LOCAL SAVE? heading, This removes progress and any saved run on this device only., dimmed Settings behind.
- Test: Width/height = 2.168, passing between 2.146 and 2.193. CANCEL and CONTINUE >= 48x48 pt (144x144 px at 2556 px width, scaled by width); smallest text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ### Copy for new screens and states.
- Cause and evidence: shape or size. MEASURED on UI34-4_m4 clean (1844x853): ratio 2.1618 is inside the sideways band of 2.146 to 2.193, and modal buttons sit under 30 pt tall (< 48 pt).

Change 5 of 7. Follows `UI34-4`, m5: Settings. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: UI34-4 m5 clean original.
- Change: Draw the moment again in the sideways-phone frame, 2556 by 1179 (2.168; the Round 5 frame, 1844 by 853 = 2.162, already passes the band), enlarge CANCEL and DELETE SAVE to at least 48x48 pt, keep CANCEL focused by default, and repaint DELETE SAVE in a high-contrast destructive red distinct from the header wax seal. Drawn again, not edited (LR104): the layout is set out again with larger controls and the rest scrolled, and the Round 5 picture is passed in for its look and its words.
- Keep: DELETE THIS SAVE FOR GOOD? heading and body warning copy over dimmed Settings.
- Test: Width/height = 2.168, passing between 2.146 and 2.193. CANCEL and DELETE SAVE >= 48x48 pt (144x144 px at 2556 px width, scaled by width); DELETE SAVE CIE76 dE >= 28 from wax seal and contrast >= 4.5:1; text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI34-4_m5 clean (1844x853): DELETE SAVE RGB(125,24,22) is CIE76 dE 10.3 from header wax seal RGB(153,38,30), buttons are < 30 pt tall, and ratio is 2.1618.

Change 6 of 7. Follows `UI34-4`, m6: Settings. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: UI34-4 m6 clean original.
- Change: Draw the moment again in the sideways-phone frame, 2556 by 1179 (2.168; the Round 5 frame, 1844 by 853 = 2.162, already passes the band), and make both the left category rail and right Display list scroll vertically (showing scrollbars) so every visible row, toggle/stepper pill and banner button is at least 48x48 pt and Guide arrows help text meets 13 pt. Drawn again, not edited (LR104): the layout is set out again with larger controls and the rest scrolled, and the Round 5 picture is passed in for its look and its words.
- Keep: Progress cannot be saved top banner with Retry save and Export code, Display active, Guide arrows toggle and help copy.
- Test: Width/height = 2.168, passing between 2.146 and 2.193. BACK, Retry save, Export code, visible tabs and visible Display rows/controls >= 48x48 pt (144x144 px at 2556 px width, scaled by width); Guide arrows help text >= 13 pt (>= 11 pt floor).
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: shape or size. MEASURED on UI34-4_m6 clean (1844x853): ratio 2.1618 is inside the sideways band of 2.146 to 2.193, and 10+ Display rows crammed into 529 px average 23.3 pt row pitch (< 48 pt) with sub-11 pt help text.

Change 7 of 7. Follows `UI34-4`, m7: Settings. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: UI34-4 m7 clean original.
- Change: Draw the moment again in the sideways-phone frame, 2556 by 1179 (2.168; the Round 5 frame, 1844 by 853 = 2.162, already passes the band), and scroll the left category rail and right Save pane so BACK, Take over, visible category tabs and disabled Export/Import/Delete rows each meet 48x48 pt with >= 11 pt text. Drawn again, not edited (LR104): the layout is set out again with larger controls and the rest scrolled, and the Round 5 picture is passed in for its look and its words.
- Keep: Dusk Knight is open in another tab notice with active Take over button, disabled Export/Import/Delete rows, enabled Credits.
- Test: Width/height = 2.168, passing between 2.146 and 2.193. BACK, Take over, visible tabs and Save rows >= 48x48 pt (144x144 px at 2556 px width, scaled by width); smallest text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: shape or size. MEASURED on UI34-4_m7 clean (1844x853): ratio 2.1618 is inside the sideways band of 2.146 to 2.193, and stacked left tabs and right Save rows fall below 48 pt.

## `UI70`, follows `UI35`: World map, idea A (4 tiles, 4 pictures to draw)

### `UI70-1`, follows `UI35-1`: World map, idea A, computer

Follows `UI35-1`: World Map. Way: draw again, 1 picture to draw. Device: computer.

- Pass in: (1) UI12-1 fogged realm terrain; (2) UI17-1 dark-iron plaque and header; (3) UI12-2 crimson rider marker.
- Change: Shroud all seven locked 0/10 lands in dense cool grey-blue fog matching UI12-1 so only Borderland Keep stands in sunlit full colour, while landmark silhouettes, roads, plaques and padlocks remain readable. Replace the eight identical sunburst flags with eight distinct lord flags as listed in game-plan/SCREENS-menus.md, row `World map, realm` (LA1 white tower, LA2 bone stag antlers, LA3 two-fluke anchor, LA4 split crown mask, LA5 ice-spire crown, LA6 spiked iron censer, LA7 silver-birch split crown, LA8 double halo and stone wing). Keep Blackwood Weald's focused lock tip in the dark-iron UI17-1 plate reading Beat Castellan Vane and Borderland Keep • Level 10. Paint the eighth land plaque (the last stop of the route; leftmost of the second row on the Round 5 picture) as `HIGHDAWN TERRACE`, the words key `menu.map.land_name` gives for LA8 in `game-plan/GAME-PLAN-text.md`; the Round 5 picture reads `DAWNREACH TERRACE` there, and the route order named in keep runs from Borderland Keep to Highdawn Terrace.
- Keep: Eight-land serpentine route order (Borderland Keep to Highdawn Terrace), Save A 3/10 Keep counter and 0/10 locked counters, UI17-1 header bar and BACK control.
- Test: Run python3 research/round6/tools/fog_check.py --preset wide_8: every locked land has mean HSV saturation <= 0.45 `*` open_sat and <= 0.24, 17x17 local luma std <= 0.78 `*` open_contrast (mean <= 0.65), and Sobel edge mean <= 0.75 `*` open_edge (mean <= 0.60). Eight visibly distinct lord flag emblems; smallest text >= 11 pt (16 pt on lock tip). Also: the eighth land plaque reads `HIGHDAWN TERRACE` letter for letter (row `{land_caps}` in section 2 of `game-plan/GAME-PLAN-text.md`) and none of the eight old names is painted anywhere in the picture, in any letter case (`Dawnreach Terrace`, `Sun-Wheel`, `Lady of the Ring`, `Gilded Hob-King`, `Dusk Moth`, `Seraph of the Choir`, `Colossus of the Gate`, `Thurifer`).
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI35-1 clean (1672x941): Gloaming Glade sat_ratio 0.86x, Highdawn Terrace and Frostpeak Pass edge_ratio 1.05x vs open Keep (research/round6/tools/fog_check.py fails 3 regions), and all 8 flags repeat the player sunburst.

### `UI70-2`, follows `UI35-2`: World map, idea A, iPad

Follows `UI35-2`: World Map. Way: draw again, 1 picture to draw. Device: iPad.

- Pass in: (1) UI12-1 fogged realm terrain; (2) UI17-1 dark-iron plaque and header; (3) UI12-2 crimson rider marker.
- Change: Shroud all seven locked 0/10 lands in dense UI12-1 fog so unreached biomes lose full daylight colour and sharp edge detail. Replace the tan parchment speech-bubble tooltip with a dark-iron UI17-1 lock plate reading Beat Castellan Vane and Borderland Keep • Level 10, and plant the eight distinct lord flags instead of repeating the player sunburst. Paint the eighth land plaque (the last stop of the route; leftmost of the second row on the Round 5 picture) as `HIGHDAWN TERRACE`, the words key `menu.map.land_name` gives for LA8 in `game-plan/GAME-PLAN-text.md`; the Round 5 picture reads `DAWNREACH TERRACE` there.
- Keep: 4:3 iPad framing, eight-land route order, Save A 3/10 Keep and 0/10 locked plaques, UI17-1 WORLD MAP header.
- Test: research/round6/tools/fog_check.py --preset wide_8 passes (locked sat <= 0.45 `*` open_sat and <= 0.24, local contrast <= 0.78x with mean <= 0.65x, Sobel edge <= 0.75x with mean <= 0.60x). Lock plate interior CIE76 dE <= 15 from UI17-1 dark iron; BACK and every land plaque >= 48x48 pt (96x96 px at 2048 px width, scaled by width); smallest text >= 11 pt. Also: the eighth land plaque reads `HIGHDAWN TERRACE` letter for letter (row `{land_caps}` in section 2 of `game-plan/GAME-PLAN-text.md`) and none of the eight old names is painted anywhere in the picture, in any letter case (`Dawnreach Terrace`, `Sun-Wheel`, `Lady of the Ring`, `Gilded Hob-King`, `Dusk Moth`, `Seraph of the Choir`, `Colossus of the Gate`, `Thurifer`).
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI35-2 clean (1448x1086): research/round6/tools/fog_check.py fails 4 locked lands (Frostpeak edge_ratio 1.34x), parchment bubble sits at CIE76 dE 76.5 from UI17-1 dark iron, and all 8 flags match.

### `UI70-3`, follows `UI35-3`: World map, idea A, upright phone

Follows `UI35-3`, take 2: World Map. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI12-1 fogged realm terrain; (2) UI17-1 dark-iron plaque and header; (3) UI12-2 crimson rider marker.
- Change: Redraw at the upright-phone 0.461 aspect ratio (1179x2556) as a vertical-scrolling realm segment with a bottom-pinned dark-iron UI17-1 lock plate (Beat Castellan Vane / Borderland Keep • Level 10) and enlarged land plaques. Shroud locked 0/10 lands in dense UI12-1 fog and draw each visible land's own lord flag instead of the player sunburst. Where the eighth land plaque is in the drawn part of the realm, paint it as `HIGHDAWN TERRACE`, the words key `menu.map.land_name` gives for LA8 in `game-plan/GAME-PLAN-text.md`; the Round 5 picture reads `DAWNREACH TERRACE` on its lowest plaque.
- Keep: Top-to-bottom winding road from sunlit Borderland Keep 3/10 into fogged locked lands, UI17-1 header and BACK.
- Test: Width/height = 0.461 within 0.005 (1179x2556). BACK and every visible land plaque >= 48x48 pt (144x144 px at 1179 px width, scaled by width); smallest text >= 11 pt (33 px type, cap height ~23 px; 16 pt / 48 px on lock tip). Locked lands pass research/round6/tools/fog_check.py ratios against Keep. Also: if the eighth land plaque is in the picture it reads `HIGHDAWN TERRACE` letter for letter (row `{land_caps}` in section 2 of `game-plan/GAME-PLAN-text.md`), and none of the eight old names is painted anywhere in the picture, in any letter case (`Dawnreach Terrace`, `Sun-Wheel`, `Lady of the Ring`, `Gilded Hob-King`, `Dusk Moth`, `Seraph of the Choir`, `Colossus of the Gate`, `Thurifer`).
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: shape or size. MEASURED on UI35-3 take 2 clean (794x1981): ratio 0.401 fails 0.461, plaques are 30.1 pt tall (< 48 pt), inline tip text is ~6.4 pt (< 11 pt), and research/round6/tools/fog_check.py fails 4 locked lands (Blackwood Weald sat_ratio 1.33x).

### `UI70-4`, follows `UI35-4`: World map, idea A, sideways phone

Follows `UI35-4`: World Map. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI12-1 fogged realm terrain; (2) UI17-1 dark-iron plaque and header; (3) UI12-2 crimson rider marker.
- Change: Redraw at the sideways-phone 2.168 aspect ratio (2556x1179) as a horizontally panning realm viewport with a side-pinned dark-iron UI17-1 lock plate rather than cramming all eight plaques across one row. Shroud visible locked 0/10 lands in dense UI12-1 fog and give each land its own lord flag. Where the eighth land plaque is in the drawn part of the realm, paint it as `HIGHDAWN TERRACE`, the words key `menu.map.land_name` gives for LA8 in `game-plan/GAME-PLAN-text.md`; the Round 5 picture reads `DAWNREACH` over `TERRACE` on its rightmost plaque.
- Keep: Left-to-right route progression from sunlit Borderland Keep 3/10 into fogged locked lands, UI17-1 header and BACK.
- Test: Width/height = 2.168, passing between 2.146 and 2.193 (2556x1179). BACK and every visible land plaque >= 48x48 pt (144x144 px at 2556 px width, scaled by width); smallest text >= 11 pt (33 px type at 2556 px width; 16 pt on lock tip). Visible locked lands pass research/round6/tools/fog_check.py ratios against Keep. Also: if the eighth land plaque is in the picture it reads `HIGHDAWN TERRACE` letter for letter (row `{land_caps}` in section 2 of `game-plan/GAME-PLAN-text.md`), and none of the eight old names is painted anywhere in the picture, in any letter case (`Dawnreach Terrace`, `Sun-Wheel`, `Lady of the Ring`, `Gilded Hob-King`, `Dusk Moth`, `Seraph of the Choir`, `Colossus of the Gate`, `Thurifer`).
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: shape or size. MEASURED on UI35-4 clean (1846x852): plaques are 16.6 pt tall (36 px vs 104 px needed for 48 pt), plaque text is ~5.5 pt (< 11 pt), and research/round6/tools/fog_check.py fails 6 of 7 locked lands (Scorched Wastes sat_ratio 1.14x).

## `UI71`, follows `UI36`: Land view and level panel (4 tiles, 14 pictures to draw)

### `UI71-1`, follows `UI36-1`: Land view and level panel, computer

3 changes, 3 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 3. Follows `UI36-1`, m1: Land view: Borderland Keep. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI36-1 m1 clean original; (2) UI12-1 fogged realm terrain.
- Change: Shroud the unreached Borderland Keep ground around Levels 5 to 10 in dense cool grey-blue fog matching UI12-1 while keeping numbered lock seals 5 to 10 crisp above the fog. Move the dark found-weapon silhouettes (Pyre Nova ring on 5, Rune Stones shard on 8) onto high-contrast badges attached to seals 5 and 8 instead of loose on the grass.
- Keep: Sunlit open Keep ground on Levels 1 to 4, crimson rider on seal 4, right-hand LEVEL 4 panel (Ring or wall, 3 bosses, LENGTH 10:00, FIRST CLEAR REWARD +200, START).
- Test: Run python3 research/round6/tools/fog_check.py --preset keep_land: locked Levels 5-10 ground has sat <= 0.45 `*` open_sat and <= 0.24, local contrast <= 0.78x, Sobel edge <= 0.75x. Found-weapon badges overlap seals 5 and 8 with >= 3:1 contrast; text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI36-1_m1 clean (1672x941): Levels 5-10 ground fails research/round6/tools/fog_check.py (sat 0.497 = 0.89x open, contrast 0.99x, edge 0.93x), and found-weapon marks sit camouflaged on grass beside seals 5 and 8.

Change 2 of 3. Follows `UI36-1`, m2: Land view: Borderland Keep. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI36-1 m2 clean original; (2) UI12-1 fogged realm terrain.
- Change: Apply the same dense UI12-1 fog over unreached Keep ground around Levels 5 to 10 while keeping lock seals 5 to 10 readable, and place high-contrast dark found-weapon badges directly on seals 5 and 8.
- Keep: Sunlit Levels 1 to 4 with seal 3 highlighted, right-hand LEVEL 3 panel (Cleared tick, no Featured Event, 3 bosses, LENGTH 10:00, no first-clear reward, START).
- Test: research/round6/tools/fog_check.py --preset keep_land passes on Levels 5-10 ground vs Levels 1-4; found-weapon badges sit on seals 5 and 8 at >= 3:1 contrast; text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI36-1_m2 clean (1672x941): Levels 5-10 ground is painted in full sunlit green without fog, and found-weapon silhouettes sit loose on the grass.

Change 3 of 3. Follows `UI36-1`, m3: Land view: Borderland Keep. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI36-1 m3 clean original; (2) UI12-1 fogged realm terrain.
- Change: Apply the same dense UI12-1 fog over unreached Keep ground around Levels 5 to 10 while keeping selected lock seal 5 and lock seals 6 to 10 crisp above the fog, and place high-contrast dark found-weapon badges directly on seals 5 and 8.
- Keep: Sunlit Levels 1 to 4, right-hand locked LEVEL 5 panel (Win the level before, A weapon can be found on this level, Crow Sweep, 3 bosses, LENGTH 10:00, +200, no START button).
- Test: research/round6/tools/fog_check.py --preset keep_land passes on Levels 5-10 ground; found-weapon badges sit on seals 5 and 8 at >= 3:1 contrast; zero START button on locked Level 5; text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI36-1_m3 clean (1671x941): unreached Levels 5-10 ground lacks fog and found-weapon marks sit off-seal on bright grass.

### `UI71-2`, follows `UI36-2`: Land view and level panel, iPad

3 changes, 3 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 3. Follows `UI36-2`, m1: Land view: Borderland Keep. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI36-2 m1 clean original; (2) UI12-1 fogged realm terrain.
- Change: Shroud unreached Keep ground around Levels 5 to 10 in dense UI12-1 fog, place high-contrast dark found-weapon badges directly on seals 5 and 8, and enlarge rear lock seals 5 to 10 so every map seal meets the 48x48 pt iPad touch floor.
- Keep: 4:3 iPad split map and LEVEL 4 right panel, sunlit Levels 1 to 4, rider on seal 4, START button.
- Test: research/round6/tools/fog_check.py --preset keep_land passes on Levels 5-10 ground; BACK, START and all 10 numbered seals >= 48x48 pt (96x96 px at 2048 px width, or 68x68 px at 1448 px width); found-weapon badges on seals 5 and 8 at >= 3:1 contrast between silhouette and badge; text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI36-2_m1 clean (1448x1086): Levels 5-10 lack fog, rear locked seals measure down to 36.1 pt (51 px vs 68 px needed for 48 pt), and found-weapon silhouettes sit on the grass.

Change 2 of 3. Follows `UI36-2`, m2: Land view: Borderland Keep. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI36-2 m2 clean original; (2) UI12-1 fogged realm terrain.
- Change: Shroud unreached Keep ground around Levels 5 to 10 in dense UI12-1 fog, attach dark found-weapon badges to seals 5 and 8, and enlarge rear lock seals 5 to 10 to at least 48x48 pt.
- Keep: 4:3 iPad frame, seal 3 selected, LEVEL 3 Cleared right panel without Featured Event or first-clear reward.
- Test: research/round6/tools/fog_check.py --preset keep_land passes; BACK, START and all 10 seals >= 48x48 pt (96x96 px at 2048 px width, scaled by width); found-weapon badges on seals 5 and 8 at >= 3:1 contrast between silhouette and badge; text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI36-2_m2 clean (1448x1086): Levels 5-10 lack fog, rear locked seals drop to ~36 pt (< 48 pt), and found-weapon marks are off-seal.

Change 3 of 3. Follows `UI36-2`, m3: Land view: Borderland Keep. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI36-2 m3 clean original; (2) UI12-1 fogged realm terrain.
- Change: Shroud unreached Keep ground around Levels 5 to 10 in dense UI12-1 fog, attach dark found-weapon badges to seals 5 and 8, and enlarge rear lock seals 5 to 10 to at least 48x48 pt.
- Keep: 4:3 iPad frame, locked LEVEL 5 right panel (Win the level before, A weapon can be found on this level, Crow Sweep, +200, no START button).
- Test: research/round6/tools/fog_check.py --preset keep_land passes; BACK and all 10 seals >= 48x48 pt (96x96 px at 2048 px width, scaled by width); found-weapon badges on seals 5 and 8 at >= 3:1 contrast between silhouette and badge; no START button; text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI36-2_m3 clean (1448x1086): Levels 5-10 lack fog, rear locked seals drop to ~36 pt (< 48 pt), and found-weapon marks sit on grass.

### `UI71-3`, follows `UI36-3`: Land view and level panel, upright phone

Follows `UI36-3`: Land view: Borderland Keep and Blackwood Weald. Way: draw again, 4 pictures to draw. Device: upright phone.

- Pass in: (1) UI12-2 upright Keep route and bottom panel; (2) UI36-1 m4 Weald Level 10 panel; (3) UI17-1 dark-iron panel and gold START.
- Change: Redraw all four upright-phone Land view moments at 0.461 (1179x2556) with a scrollable bottom Level Panel, shrouding unreached Keep ground (Levels 5 to 10 in Moments 1 to 3) in dense UI12-1 fog while keeping numbered lock seals crisp above the fog. Place high-contrast dark found-weapon badges directly on Keep seals 5 (Pyre Nova) and 8 (Rune Stones), and enlarge every map seal and button to at least 48x48 pt.
- Keep: Four moments (Keep Level 4 open, Keep Level 3 Cleared without Featured Event, Keep Level 5 locked without START, Blackwood Weald Level 10 with 34% phase II best-lord bar and +500 reward).
- Test: Width/height = 0.461 within 0.005 (1179x2556). BACK, START and all 10 numbered map seals >= 48x48 pt (144x144 px at 1179 px width, scaled by width); smallest text >= 11 pt (33 px; >= 16 pt / 48 px on level lines). Keep Moments 1-3 pass research/round6/tools/fog_check.py ratios on Levels 5-10 ground vs Levels 1-4. Also: where seals 5 and 8 show, the found-weapon badges sit on them at >= 3:1 contrast between silhouette and badge (LR126).
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: shape or size. MEASURED on UI36-3 m1-m4 clean (794x1981): ratio 0.401 fails 0.461, map seals measure 22.3 to 44.1 pt (< 48 pt), Levels 5-10 Keep ground has zero fog, and found-weapon marks sit camouflaged on grass.

### `UI71-4`, follows `UI36-4`: Land view and level panel, sideways phone

4 changes, 4 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 4. Follows `UI36-4`, m1: Land view: Borderland Keep. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI36-4 m1 clean original; (2) UI12-1 fogged realm terrain.
- Change: Shroud unreached Keep ground around Levels 5 to 10 in dense UI12-1 fog, attach dark found-weapon badges to seals 5 and 8, enlarge map seals (panning/scrolling the route viewport as needed) so every visible seal is >= 48x48 pt, and remove the trailing period in Ring or wall.
- Keep: Sideways-phone 2.168 (1846x852) split layout, sunlit open Keep ground, LEVEL 4 side panel with fixed START button.
- Test: Width/height = 2.168, passing between 2.146 and 2.193. research/round6/tools/fog_check.py --preset keep_land passes on unreached Keep ground; BACK, START and every visible map seal >= 48x48 pt (144x144 px at 2556 px width, or 104x104 px at 1846 px width); event reads Ring or wall (no period); text >= 11 pt. Also: where seals 5 and 8 show, the found-weapon badges sit on them at >= 3:1 contrast between silhouette and badge (LR126).
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI36-4_m1 clean (1846x852): Levels 5-10 lack fog, locked seals measure 24.5 to 28.2 pt (53-61 px vs 104 px needed for 48 pt), found-weapon marks sit on grass, and event reads Ring or wall. with a stray period.

Change 2 of 4. Follows `UI36-4`, m2: Land view: Borderland Keep. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI36-4 m2 clean original; (2) UI12-1 fogged realm terrain.
- Change: Shroud unreached Keep ground around Levels 5 to 10 in dense UI12-1 fog, attach dark found-weapon badges to seals 5 and 8, and enlarge visible map seals to at least 48x48 pt.
- Keep: Sideways-phone 2.168 frame, seal 3 selected, LEVEL 3 Cleared side panel without Featured Event or first-clear reward.
- Test: Width/height = 2.168, passing between 2.146 and 2.193. research/round6/tools/fog_check.py --preset keep_land passes; BACK, START and every visible seal >= 48x48 pt (144x144 px at 2556 px width, scaled by width); text >= 11 pt. Also: where seals 5 and 8 show, the found-weapon badges sit on them at >= 3:1 contrast between silhouette and badge (LR126).
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI36-4_m2 clean (1846x852): Levels 5-10 lack fog, locked seals drop to 24.5 pt (< 48 pt), and found-weapon marks sit off-seal.

Change 3 of 4. Follows `UI36-4`, m3: Land view: Borderland Keep. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI36-4 m3 clean original; (2) UI12-1 fogged realm terrain.
- Change: Shroud unreached Keep ground around Levels 5 to 10 in dense UI12-1 fog, attach dark found-weapon badges to seals 5 and 8, and enlarge visible map seals to at least 48x48 pt (scrolling the side panel if needed so text stays >= 11 pt).
- Keep: Sideways-phone 2.168 frame, locked LEVEL 5 side panel (Win the level before, A weapon can be found on this level, Crow Sweep, +200, no START button).
- Test: Width/height = 2.168, passing between 2.146 and 2.193. research/round6/tools/fog_check.py --preset keep_land passes; BACK and every visible seal >= 48x48 pt (144x144 px at 2556 px width, scaled by width); no START button; smallest text >= 11 pt. Also: where seals 5 and 8 show, the found-weapon badges sit on them at >= 3:1 contrast between silhouette and badge (LR126).
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI36-4_m3 clean (1846x852): Levels 5-10 lack fog, locked seals drop to ~25 pt (< 48 pt), and found-weapon marks sit off-seal.

Change 4 of 4. Follows `UI36-4`, m4: Land view: Blackwood Weald. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: UI36-4 m4 clean original.
- Change: Enlarge the Blackwood Weald numbered seals on the left route viewport (panning/cropping the route view slightly if needed) so every visible seal meets the 48x48 pt sideways-phone touch floor.
- Keep: Sideways-phone 2.168 frame, cleared Weald seals 1 to 9 and open Level 10, right-hand LEVEL 10 panel (Longest survived 15:00, Best lord fight 34% phase II bar, +500, START).
- Test: Width/height = 2.168, passing between 2.146 and 2.193. BACK, START and every visible numbered seal >= 48x48 pt (144x144 px at 2556 px width, or 104x104 px at 1846 px width); smallest text >= 11 pt.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: shape or size. MEASURED on UI36-4_m4 clean (1846x852): five Weald seals measure 35.5 to 47.5 pt (77-103 px vs 104 px needed for 48 pt).

## `UI72`, follows `UI37`: Upgrades and refund (4 tiles, 13 pictures to draw)

### `UI72-1`, follows `UI37-1`: Upgrades and refund, computer

Follows `UI37-1`, m1: Upgrades. Way: edit, 1 picture to draw. Device: computer.

- Pass in: UI37-1 m1 clean original.
- Change: Keep UI37-1 m1-m3 intact and derive a fourth computer Upgrades moment showing the checked 13,021 gold wallet state: mark CHEST REDRAW as Owned (One chest redraw each run) in SINGLE PURCHASES, fill all five gold pips on PICKUP RANGE, and focus PICKUP RANGE in the right detail card reading +50%, All ranks bought and a disabled BUY button.
- Keep: 16:9 1672x941 forge backdrop, UI17-1 iron panel, 10 keyed ranked rows, 3 singles (REVIVE 15,000, EXTRA REROLL 6,000, CHEST REDRAW Owned) and REFUND button.
- Test: Top-right wallet reads 13,021; CHEST REDRAW replaces 6,000 with Owned; PICKUP RANGE row shows 5/5 filled pips and its focused detail card shows +50%, All ranks bought and disabled BUY; smallest text >= 11 pt (>= 14 pt on descriptions).
- Source: game-plan/SCREENS-menus.md, ### Which save each proof uses.
- Cause and evidence: plan gap. MEASURED across UI37-1 m1-m3 clean (1672x941): all three moments show only Save A rank 1/5 rows and unowned singles, leaving Owned single and All ranks bought unshown.

### `UI72-2`, follows `UI37-2`: Upgrades and refund, iPad

Follows `UI37-2`: Upgrades. Way: draw again, 4 pictures to draw. Device: iPad.

- Pass in: (1) UI37-1 m1 clean original; (2) UI37-1 m2 clean original; (3) UI37-1 m3 clean original.
- Change: Redraw 4:3 iPad Upgrades across four moments with a scrollable ranked list so every row, single-purchase card and button meets the 48x48 pt touch floor. Keep the MIGHT detail card populated behind Moment 2's BUY PICKUP RANGE? modal, restore the BACK label beside the arrow in Moment 3's REFUND UPGRADES? view, and add Moment 4 (wallet 13,021) showing CHEST REDRAW marked Owned alongside PICKUP RANGE at 5/5 ranks (All ranks bought, disabled BUY).
- Keep: Lit stone forge background, UI17-1 iron frame, Save A 1,997 wallet in Moments 1-3, 10 keyed upgrade names (MIGHT, SPEED, etc.) and all three singles (REVIVE 15,000, EXTRA REROLL 6,000, CHEST REDRAW 6,000).
- Test: BACK, REFUND, BUY, modal buttons, visible ranked rows and single-purchase rows >= 48x48 pt (96x96 px at 2048 px width, scaled by width); smallest text >= 11 pt (>= 14 pt on upgrade descriptions). Zero blank detail cards or blank BACK buttons; Moment 4 displays Owned and All ranks bought.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI37-2 m1-m3 clean (1448x1086): ranked row pitch is ~42.4 pt (< 48 pt), m2 leaves the right MIGHT detail card blank, m3 omits the word BACK on the top-left button, and Owned/All ranks bought states are absent.

### `UI72-3`, follows `UI37-3`: Upgrades and refund, upright phone

Follows `UI37-3`: Upgrades. Way: draw again, 4 pictures to draw. Device: upright phone.

- Pass in: (1) UI37-1 m1 clean original; (2) UI37-1 m2 clean original; (3) UI37-1 m3 clean original.
- Change: Redraw upright-phone Upgrades at 0.461 (1179x2556) across four moments with a scrollable list and pinned detail/action bar so every visible row and button is at least 48x48 pt and description text meets 14 pt. Prove all three SINGLE PURCHASES (REVIVE, EXTRA REROLL, CHEST REDRAW) rather than cutting two off, keep BUY PICKUP RANGE? and REFUND UPGRADES? in Moments 2 and 3, and show CHEST REDRAW Owned plus PICKUP RANGE 5/5 All ranks bought (wallet 13,021) in Moment 4.
- Keep: Forge backdrop, UI17-1 iron and gold kit, Save A 1,997 wallet in Moments 1-3, keyed upgrade names and Balance prices.
- Test: Width/height = 0.461 within 0.005 (1179x2556). Every visible row, single card and button >= 48x48 pt (144x144 px at 1179 px width, scaled by width); smallest text >= 11 pt (33 px; >= 14 pt / 42 px on descriptions). All 3 singles (REVIVE, EXTRA REROLL, CHEST REDRAW) plus Owned and All ranks bought are shown across the 4 moments.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: shape or size. MEASURED on UI37-3 m1-m3 clean (794x1981): ratio 0.401 fails 0.461, row height is 35.7 pt (< 48 pt), REVIVE description is ~8.9 pt (< 14 pt plan / 11 pt floor), and EXTRA REROLL and CHEST REDRAW are omitted.

### `UI72-4`, follows `UI37-4`: Upgrades and refund, sideways phone

Follows `UI37-4`: Upgrades. Way: draw again, 4 pictures to draw. Device: sideways phone.

- Pass in: (1) UI37-1 m1 clean original; (2) UI37-1 m2 clean original; (3) UI37-1 m3 clean original.
- Change: Redraw sideways-phone Upgrades at 2.168 (2556x1179) across four moments with a vertically scrolling left list beside the persistent detail and REFUND pane, ensuring all three SINGLE PURCHASES (REVIVE, EXTRA REROLL, CHEST REDRAW) appear instead of being omitted. Size every visible upgrade row and button to at least 48x48 pt, keep BUY PICKUP RANGE? and REFUND UPGRADES? in Moments 2 and 3, and show CHEST REDRAW Owned plus PICKUP RANGE 5/5 All ranks bought (wallet 13,021) in Moment 4.
- Keep: Forge backdrop, UI17-1 iron panel, Save A 1,997 wallet in Moments 1-3, keyed upgrade names and Balance prices.
- Test: Width/height = 2.168, passing between 2.146 and 2.193 (2556x1179). Every visible row and button >= 48x48 pt (144x144 px at 2556 px width, scaled by width); smallest text >= 11 pt (33 px; >= 14 pt on descriptions). All 3 singles plus Owned and All ranks bought are visible across the 4 moments.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: plan gap. MEASURED on UI37-4 m1-m3 clean (1846x852 and 1844x853): all three SINGLE PURCHASES are missing from m1, m2/m3 ratio 2.162 is inside the sideways band of 2.146 to 2.193, rows are ~29 pt tall (< 48 pt), and Owned/All ranks bought are unshown.

## `UI73`, follows `UI38`: Loadout (4 tiles, 8 pictures to draw)

### `UI73-1`, follows `UI38-1`: Loadout, computer

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI38-1`, m1: Loadout: Save A starters and mounts. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI38-1 m1 single clean original; (2) MO15-1 mount-only crop for the White Hart tile; the unmutated second take's crop replaces it once that take passes (the second take is the Round 6 tile `MO16-1`).
- Change: Edit the Loadout panel in place. Show the White Hart as the locked ninth mount: named `White Hart` on focus, with `Beat The Gloaming Queen` and no price. Its tile is the MO15-1 mount-only crop until the second take passes, then the second take's crop; never a dark unnamed shape. Use coin plus 200 on each purchasable starter without an in-tray BUY label.
- Keep: Borderland Keep • Level 4, wallet 1,997, Greatsword and Destrier equipped, Knight's Plate, Outfitter, nine mount slots, Giant Boar shown separately, Ride Out and the UI47-1 finish.
- Test: Use the 1920×1080 device box; check 11 logical px minimum type (larger keyed sizes win) and visible focus. If touch is supported, apply the same 48×48 logical-px target and 8 px gap. Read back Greatsword EQUIPPED, Knight's Lance/Spiked Flail/Longbow each coin + 200, and Found weapons: No weapons revealed yet. Tap a priced starter to open confirm without equipping or spending before confirmation. Count nine mount slots including the separate Giant Boar; the White Hart slot shows the MO15-1 mount-only crop with its lock and no price, never a dark unnamed shape; where the picture puts focus on it, it reads `White Hart` and `Beat The Gloaming Queen`.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: plan change. MEASURED: Rouge lite Game - Round 5 UI38-1 - 1188x500.jpg, m1: the eighth drawn slot by position is a dark empty lock, with no ninth-mount artwork or name (the checked catalogue's ninth mount, not the ninth position); three starter prices read 200.

Change 2 of 2. Follows `UI38-1`, m2: Loadout: Save B shared Buy proof. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI38-1 m2 single clean original; (2) MO15-1 mount-only crop for the White Hart tile; the unmutated second take's crop replaces it once that take passes (the second take is the Round 6 tile `MO16-1`); (3) WE3-2 Pyre Nova ring and WE3-4 Rune Stones shard cut-outs; shared UI45 same-device Buy shell only.
- Change: Edit the Loadout panel in place. Use the Store's Pyre Nova ring and Rune Stones shard, with each unowned starter still 200 in Save B; open the shared Pyre Nova confirm over Loadout. Keep the same ninth-mount tile and lock as the Save A view.
- Keep: Borderland Keep • Level 10, wallet 4,825, Greatsword and Destrier equipped, Knight's Plate, Outfitter, nine mount slots, Giant Boar shown separately, Ride Out and the UI47-1 finish.
- Test: Use the 1920×1080 device box; check 11 logical px minimum type (larger keyed sizes win) and visible focus. If touch is supported, apply the same 48×48 logical-px target and 8 px gap. Check the undimmed underlying Loadout layer for all three starters at 200. Tick one WE3-2 ring for Pyre Nova, one WE3-4 shard for Rune Stones, coin + 400 per card, and Buy outside the starter tray; modal shows Pyre Nova ring, 400, the pool note and the no-refund line. Cancel keeps 4,825; Buy only changes wallet to 4,425 and Pyre Nova's found-pool ownership. Count nine mount slots including the separate Giant Boar; the White Hart slot shows the MO15-1 mount-only crop with its lock and no price, never a dark unnamed shape; where the picture puts focus on it, it reads `White Hart` and `Beat The Gloaming Queen`.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI38-1 - 1188x500.jpg, m2: the Rune Stones icon in the Found weapons row is three rocks; the canonical WE3-4 and Store icon is one shard.

### `UI73-2`, follows `UI38-2`: Loadout, iPad

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI38-2`, m1: Loadout: Save A starters and mounts. Way: draw again, 1 picture to draw. Device: iPad.

- Pass in: (1) UI38-2 m1 single clean original as a part reference for the preview and picker only; (2) MO15-1 mount-only crop for the White Hart tile; the unmutated second take's crop replaces it once that take passes (the second take is the Round 6 tile `MO16-1`); (3) UI47-1 metal and wax swatch only.
- Change: Rebuild the iPad Loadout with the rider left and the touch pickers to the right. Show the White Hart as the locked ninth mount: named `White Hart` on focus, with `Beat The Gloaming Queen` and no price. Its tile is the MO15-1 mount-only crop until the second take passes, then the second take's crop; never a dark unnamed shape. Use coin plus 200 on each purchasable starter without an in-tray BUY label.
- Keep: Borderland Keep • Level 4, wallet 1,997, Greatsword and Destrier equipped, Knight's Plate, Outfitter, nine mount slots, Giant Boar shown separately, Ride Out and the UI47-1 finish.
- Test: Use 2048×1536 content, not the surround. Mark each touch rectangle on a separate proof layer; measure at least 96×96 px with 16 px gaps and type at least 22 px nominal or keyed size if larger. Read back Greatsword EQUIPPED, Knight's Lance/Spiked Flail/Longbow each coin + 200, and Found weapons: No weapons revealed yet. Tap a priced starter to open confirm without equipping or spending before confirmation. Count nine mount slots including the separate Giant Boar; the White Hart slot shows the MO15-1 mount-only crop with its lock and no price, never a dark unnamed shape; where the picture puts focus on it, it reads `White Hart` and `Beat The Gloaming Queen`.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI38-2 - 1188x598.jpg, m1: the starter captions read 200; preserve them rather than importing moment 2's prices.

Change 2 of 2. Follows `UI38-2`, m2: Loadout: Save B shared Buy proof. Way: draw again, 1 picture to draw. Device: iPad.

- Pass in: (1) UI38-2 m2 single clean original as a part reference for the preview and picker only; (2) MO15-1 mount-only crop for the White Hart tile; the unmutated second take's crop replaces it once that take passes (the second take is the Round 6 tile `MO16-1`); (3) UI47-1 metal and wax swatch only; (4) WE3-2 Pyre Nova ring and WE3-4 Rune Stones shard cut-outs; shared UI45 same-device Buy shell only.
- Change: Rebuild the iPad Loadout with the rider left and the touch pickers to the right. Use the Store's Pyre Nova ring and Rune Stones shard, with each unowned starter still 200 in Save B; open the shared Pyre Nova confirm over Loadout. Keep the same ninth-mount tile and lock as the Save A view.
- Keep: Borderland Keep • Level 10, wallet 4,825, Greatsword and Destrier equipped, Knight's Plate, Outfitter, nine mount slots, Giant Boar shown separately, Ride Out and the UI47-1 finish.
- Test: Use 2048×1536 content, not the surround. Mark each touch rectangle on a separate proof layer; measure at least 96×96 px with 16 px gaps and type at least 22 px nominal or keyed size if larger. Check the undimmed underlying Loadout layer for all three starters at 200. Tick one WE3-2 ring for Pyre Nova, one WE3-4 shard for Rune Stones, coin + 400 per card, and Buy outside the starter tray; modal shows Pyre Nova ring, 400, the pool note and the no-refund line. Cancel keeps 4,825; Buy only changes wallet to 4,425 and Pyre Nova's found-pool ownership. Count nine mount slots including the separate Giant Boar; the White Hart slot shows the MO15-1 mount-only crop with its lock and no price, never a dark unnamed shape; where the picture puts focus on it, it reads `White Hart` and `Beat The Gloaming Queen`.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI38-2 - 1188x598.jpg, m2: the second-state starter tray prices all three at 400; Pyre Nova is the Fireball comet on the tile and in confirm; Rune Stones has three rocks.

### `UI73-3`, follows `UI38-3`: Loadout, upright phone

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI38-3`, m1: Loadout: Save A starters and mounts. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI38-3 m1 single clean original as a part reference for the preview and picker only; (2) MO15-1 mount-only crop for the White Hart tile; the unmutated second take's crop replaces it once that take passes (the second take is the Round 6 tile `MO16-1`); (3) UI47-1 metal and wax swatch only.
- Change: Rebuild on the true upright phone: compact preview, one picker open at a time, and Ride Out fixed at the bottom. Show the White Hart as the locked ninth mount: named `White Hart` on focus, with `Beat The Gloaming Queen` and no price. Its tile is the MO15-1 mount-only crop until the second take passes, then the second take's crop; never a dark unnamed shape. Use coin plus 200 on each purchasable starter without an in-tray BUY label.
- Keep: Borderland Keep • Level 4, wallet 1,997, Greatsword and Destrier equipped, Knight's Plate, Outfitter, nine mount slots, Giant Boar shown separately, Ride Out and the UI47-1 finish.
- Test: Use 1179×2556 content (0.461±0.005), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Read back Greatsword EQUIPPED, Knight's Lance/Spiked Flail/Longbow each coin + 200, and Found weapons: No weapons revealed yet. Tap a priced starter to open confirm without equipping or spending before confirmation. Count nine mount slots including the separate Giant Boar; the White Hart slot shows the MO15-1 mount-only crop with its lock and no price, never a dark unnamed shape; where the picture puts focus on it, it reads `White Hart` and `Beat The Gloaming Queen`.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: shape or size. MEASURED: Rouge lite Game - Round 5 UI38-3 - 1188x598.jpg, m1: the tall device uses about 172×430 px (~0.400) and the header and Ride Out need their own safe areas.

Change 2 of 2. Follows `UI38-3`, m2: Loadout: Save B shared Buy proof. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI38-3 m2 single clean original as a part reference for the preview and picker only; (2) MO15-1 mount-only crop for the White Hart tile; the unmutated second take's crop replaces it once that take passes (the second take is the Round 6 tile `MO16-1`); (3) UI47-1 metal and wax swatch only; (4) WE3-2 Pyre Nova ring and WE3-4 Rune Stones shard cut-outs; shared UI45 same-device Buy shell only.
- Change: Rebuild on the true upright phone: compact preview, one picker open at a time, and Ride Out fixed at the bottom. Use the Store's Pyre Nova ring and Rune Stones shard, with each unowned starter still 200 in Save B; open the shared Pyre Nova confirm over Loadout. Keep the same ninth-mount tile and lock as the Save A view.
- Keep: Borderland Keep • Level 10, wallet 4,825, Greatsword and Destrier equipped, Knight's Plate, Outfitter, nine mount slots, Giant Boar shown separately, Ride Out and the UI47-1 finish.
- Test: Use 1179×2556 content (0.461±0.005), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Check the undimmed underlying Loadout layer for all three starters at 200. Tick one WE3-2 ring for Pyre Nova, one WE3-4 shard for Rune Stones, coin + 400 per card, and Buy outside the starter tray; modal shows Pyre Nova ring, 400, the pool note and the no-refund line. Cancel keeps 4,825; Buy only changes wallet to 4,425 and Pyre Nova's found-pool ownership. Count nine mount slots including the separate Giant Boar; the White Hart slot shows the MO15-1 mount-only crop with its lock and no price, never a dark unnamed shape; where the picture puts focus on it, it reads `White Hart` and `Beat The Gloaming Queen`.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: shape or size. MEASURED: Rouge lite Game - Round 5 UI38-3 - 1188x598.jpg, m2: the Rune Stones icon in the Found weapons row is three rocks; the canonical WE3-4 and Store icon is one shard; frame shares the 0.400 shape.

### `UI73-4`, follows `UI38-4`: Loadout, sideways phone

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI38-4`, m1: Loadout: Save A starters and mounts. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI38-4 m1 single clean original as a part reference for the preview and picker only; (2) MO15-1 mount-only crop for the White Hart tile; the unmutated second take's crop replaces it once that take passes (the second take is the Round 6 tile `MO16-1`); (3) UI47-1 metal and wax swatch only.
- Change: Rebuild on the true sideways phone: rider at left, short right-hand scrolling picker, and Ride Out outside the scroll. Show the White Hart as the locked ninth mount: named `White Hart` on focus, with `Beat The Gloaming Queen` and no price. Its tile is the MO15-1 mount-only crop until the second take passes, then the second take's crop; never a dark unnamed shape. Use coin plus 200 on each purchasable starter without an in-tray BUY label.
- Keep: Borderland Keep • Level 4, wallet 1,997, Greatsword and Destrier equipped, Knight's Plate, Outfitter, nine mount slots, Giant Boar shown separately, Ride Out and the UI47-1 finish.
- Test: Use 2556×1179 content (2.168, passing between 2.146 and 2.193), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Read back Greatsword EQUIPPED, Knight's Lance/Spiked Flail/Longbow each coin + 200, and Found weapons: No weapons revealed yet. Tap a priced starter to open confirm without equipping or spending before confirmation. Count nine mount slots including the separate Giant Boar; the White Hart slot shows the MO15-1 mount-only crop with its lock and no price, never a dark unnamed shape; where the picture puts focus on it, it reads `White Hart` and `Beat The Gloaming Queen`.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI38-4 - 1188x440.jpg, m1: the starter captions read 200; preserve them rather than importing moment 2's prices.

Change 2 of 2. Follows `UI38-4`, m2: Loadout: Save B shared Buy proof. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI38-4 m2 single clean original as a part reference for the preview and picker only; (2) MO15-1 mount-only crop for the White Hart tile; the unmutated second take's crop replaces it once that take passes (the second take is the Round 6 tile `MO16-1`); (3) UI47-1 metal and wax swatch only; (4) WE3-2 Pyre Nova ring and WE3-4 Rune Stones shard cut-outs; shared UI45 same-device Buy shell only.
- Change: Rebuild on the true sideways phone: rider at left, short right-hand scrolling picker, and Ride Out outside the scroll. Use the Store's Pyre Nova ring and Rune Stones shard, with each unowned starter still 200 in Save B; open the shared Pyre Nova confirm over Loadout. Keep the same ninth-mount tile and lock as the Save A view.
- Keep: Borderland Keep • Level 10, wallet 4,825, Greatsword and Destrier equipped, Knight's Plate, Outfitter, nine mount slots, Giant Boar shown separately, Ride Out and the UI47-1 finish.
- Test: Use 2556×1179 content (2.168, passing between 2.146 and 2.193), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Check the undimmed underlying Loadout layer for all three starters at 200. Tick one WE3-2 ring for Pyre Nova, one WE3-4 shard for Rune Stones, coin + 400 per card, and Buy outside the starter tray; modal shows Pyre Nova ring, 400, the pool note and the no-refund line. Cancel keeps 4,825; Buy only changes wallet to 4,425 and Pyre Nova's found-pool ownership. Count nine mount slots including the separate Giant Boar; the White Hart slot shows the MO15-1 mount-only crop with its lock and no price, never a dark unnamed shape; where the picture puts focus on it, it reads `White Hart` and `Beat The Gloaming Queen`.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI38-4 - 1188x440.jpg, m2: Flail and Longbow visibly show 400 below the modal; Lance is obscured; Rune Stones has three rocks.

## `UI74`, follows `UI39`: Owned-looks Outfitter (4 tiles, 8 pictures to draw)

### `UI74-1`, follows `UI39-1`: Owned-looks Outfitter, computer

Follows `UI39-1`: Outfitter. Way: draw again, 2 pictures to draw. Device: computer.

- Pass in: (1) UI17-1 dark-iron frame and active tab; (2) KN1-1 crimson rider with Greatsword; (3) CO9-1 Tourney Champion armour.
- Change: Draw two moments on computer: Moment 1 focuses owned Tourney Champion with EQUIP active beside EQUIPPED Knight's Plate; Moment 2 focuses an unowned look, replacing EQUIP with Buy this look in the Store. (menu.outfitter.get_in_store) and showing ACHIEVEMENT with task and count (`Rider of Every Beast: 0 of 9`, key `menu.store.achievement_task`) on an achievement-locked card, with no prices, wallet or Store button. Both moments use the save `A, an owned look after buying` (game-plan/SCREENS-menus.md, Which save each proof uses). Put the equipped Greatsword in the mounted knight's hand instead of a lance and keep the look title in a dark-iron nameplate.
- Keep: Five tabs (ARMOUR, DYES, BANNERS, CARD FRAMES, HORSE CLOTH), catalogue grid order with scrollbar, bay Destrier plinth with 45-degree turn arrows, BACK to Loadout.
- Test: Preview rider holds Greatsword (no lance); zero coin icons, prices or BUY buttons; Moment 1 shows EQUIPPED and EQUIP; Moment 2 shows Buy this look in the Store. and ACHIEVEMENT with `Rider of Every Beast: 0 of 9`; smallest text >= 12 pt on tabs and >= 11 pt floor.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI39-1 clean (1672x941): mounted knight holds a red jousting lance where Save A equips Greatsword, and only the owned focus state was drawn (omitting menu.outfitter.get_in_store and ACHIEVEMENT task copy).

### `UI74-2`, follows `UI39-2`: Owned-looks Outfitter, iPad

Follows `UI39-2`: Outfitter. Way: draw again, 2 pictures to draw. Device: iPad.

- Pass in: (1) UI17-1 dark-iron frame and active tab; (2) KN1-1 crimson rider with Greatsword; (3) CO9-1 Tourney Champion armour.
- Change: Draw the same two moments on 4:3 iPad (Moment 1 owned Tourney Champion with EQUIP; Moment 2 locked look with Buy this look in the Store. and visible ACHIEVEMENT task and count, `Rider of Every Beast: 0 of 9`, no prices or wallet). Both moments use the save `A, an owned look after buying` (game-plan/SCREENS-menus.md, Which save each proof uses). Put the equipped Greatsword in the rider's hand instead of a lance and raise all five category tabs to the 48x48 pt touch floor.
- Keep: 4:3 iPad split plinth and 12-card scrollable catalogue grid, dark-iron Tourney Champion nameplate, BACK control.
- Test: BACK, EQUIP, plinth arrows, grid cards and all five tabs >= 48x48 pt (96x96 px at 2048 px width, scaled by width). Rider holds Greatsword; zero prices or wallet; smallest text >= 12 pt on tabs and >= 11 pt floor.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI39-2 clean (1448x1086): rider holds a lance instead of Greatsword, active ARMOUR tab is 146.4x36.1 pt (51 px tall vs 68 px needed for 48 pt), and locked-focus copy is unshown.

### `UI74-3`, follows `UI39-3`: Owned-looks Outfitter, upright phone

Follows `UI39-3`: Outfitter. Way: draw again, 2 pictures to draw. Device: upright phone.

- Pass in: (1) UI17-1 dark-iron frame and active tab; (2) KN1-1 crimson rider with Greatsword; (3) CO9-1 Tourney Champion armour.
- Change: Redraw both moments at the upright-phone 0.461 aspect ratio (1179x2556): replace the lance with Greatsword, restyle the look title from a gold button into a dark-iron nameplate, and wrap or horizontally scroll the five tabs so every tab is at least 48x48 pt with 12 pt labels. Moment 1 shows owned Tourney Champion with EQUIP; Moment 2 focuses a locked look showing Buy this look in the Store. alongside an ACHIEVEMENT task and count, `Rider of Every Beast: 0 of 9`, with no prices or wallet. Both moments use the save `A, an owned look after buying` (game-plan/SCREENS-menus.md, Which save each proof uses).
- Keep: Plinth above scrollable armour grid and bottom action bar, catalogue item order, BACK to Loadout.
- Test: Width/height = 0.461 within 0.005 (1179x2556). BACK, tabs, grid cells and EQUIP >= 48x48 pt (144x144 px at 1179 px width, scaled by width); smallest text >= 11 pt (33 px type; >= 12 pt / 36 px on tabs). Nameplate interior matches dark iron (not gold button fill); rider holds Greatsword.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: shape or size. MEASURED on UI39-3 clean (794x1981): ratio 0.401 fails 0.461, tabs are 57.4x22.8 pt (46 px tall vs 97 px needed for 48 pt) with ~7.8 pt text, Tourney Champion nameplate uses gold button fill, and rider holds a lance.

### `UI74-4`, follows `UI39-4`: Owned-looks Outfitter, sideways phone

Follows `UI39-4`: Outfitter. Way: draw again, 2 pictures to draw. Device: sideways phone.

- Pass in: (1) UI17-1 dark-iron frame and active tab; (2) KN1-1 crimson rider with Greatsword; (3) CO9-1 Tourney Champion armour.
- Change: Redraw both moments at the sideways-phone 2.168 aspect ratio (2556x1179): replace the lance with Greatsword, restyle the Tourney Champion plaque from a gold button into a dark-iron nameplate, and grow all five tabs and controls to at least 48x48 pt. Moment 1 shows owned Tourney Champion with EQUIP; Moment 2 focuses a locked look showing Buy this look in the Store. and ACHIEVEMENT task and count, `Rider of Every Beast: 0 of 9`, without prices or wallet. Both moments use the save `A, an owned look after buying` (game-plan/SCREENS-menus.md, Which save each proof uses).
- Keep: Left plinth preview and right scrollable stock grid, catalogue order, BACK to Loadout.
- Test: Width/height = 2.168, passing between 2.146 and 2.193 (2556x1179). BACK, all five tabs, grid cards and EQUIP >= 48x48 pt (144x144 px at 2556 px width, scaled by width); smallest text >= 11 pt (33 px type; >= 12 pt on tabs). Dark-iron nameplate; Greatsword in hand.
- Source: game-plan/SCREENS-menus.md, ## Brief for the painter.
- Cause and evidence: picture fault. MEASURED on UI39-4 clean (1846x852): rider holds a lance, Tourney Champion nameplate uses gold CTA fill (223x53 px), and ARMOUR tab is 88.6x25.4 pt (55 px tall vs 104 px needed for 48 pt).

## `UI75`, follows `UI40`: Store, layout B (4 tiles, 24 pictures to draw)

### `UI75-1`, follows `UI40-1`: Store, layout B, computer

6 changes, 6 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 6. Follows `UI40-1`, m1: Store layout B: Weapons. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI40-1 m1 single clean original; (2) WE3-2 Pyre Nova ring and WE3-4 Rune Stones shard cut-outs.
- Change: Keep the split scene; align the fixed detail/action block below the preview across all tabs and put the selected item's name next to Buy; enlarge any undersized controls or text without moving the split. Keep the Found weapons divider; use the fire ring and one blue rune shard.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Pyre Nova selected, BUY coin 400; same B kit, art direction, stock names and prices.
- Test: Use the 1920×1080 device box; check 11 logical px minimum type (larger keyed sizes win) and visible focus. If touch is supported, apply the same 48×48 logical-px target and 8 px gap. Keep one tab row above stock/preview and Buy fixed beneath the right preview; use the Armour frame as the common alignment anchor. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Pyre Nova and Rune Stones are both 400 in their own Found weapons section; Greatsword is OWNED and Knight's Lance is 200. Scroll to verify Spiked Flail and Longbow are also 200, with no revealed weapons in Save A.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI40-1 - 1786x1222.jpg, m1: selected item name and the fine helper line are visible only below the ring; there is no common selected-name line on other panes.

Change 2 of 6. Follows `UI40-1`, m2: Store layout B: Armour. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI40-1 m2 single clean original; (2) CO9-1 take 2 Tourney Champion and CO9-5 Old Legion armour cut-outs.
- Change: Keep the split scene; align the fixed detail/action block below the preview across all tabs and put the selected item's name next to Buy; enlarge any undersized controls or text without moving the split. Make the existing lord and achievement locks readable, with named details on focus; they cannot be bought in this save.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Tourney Champion selected, BUY coin 700; same B kit, art direction, stock names and prices.
- Test: Use the 1920×1080 device box; check 11 logical px minimum type (larger keyed sizes win) and visible focus. If touch is supported, apply the same 48×48 logical-px target and 8 px gap. Keep one tab row above stock/preview and Buy fixed beneath the right preview; use the Armour frame as the common alignment anchor. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Tourney Champion 700 and Old Legion 800; Borderland Keep shows Beat Castellan Vane and no Buy; Crowned Marshal shows ACHIEVEMENT, Win all 80 levels. and 9 of 80 in focused detail.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI40-1 - 1786x1222.jpg, m2: the lower stock row contains the two correct locks but their actual task/context is not in a focused detail block.

Change 3 of 6. Follows `UI40-1`, m3: Store layout B: Dyes. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI40-1 m3 single clean original; (2) CO11-1 Azure and gold and CO12-2 Patterned Damascus steel material swatches.
- Change: Keep the split scene; align the fixed detail/action block below the preview across all tabs and put the selected item's name next to Buy; enlarge any undersized controls or text without moving the split. Use identical armour, plume, pose and light in each dye comparison; only its material changes.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Azure and gold selected, BUY coin 250; same B kit, art direction, stock names and prices.
- Test: Use the 1920×1080 device box; check 11 logical px minimum type (larger keyed sizes win) and visible focus. If touch is supported, apply the same 48×48 logical-px target and 8 px gap. Keep one tab row above stock/preview and Buy fixed beneath the right preview; use the Armour frame as the common alignment anchor. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Original Colours is OWNED; Azure and gold 250, Patterned Damascus steel 400, Obsidian Ember dye ACHIEVEMENT with Beat each of the 8 lords without a revive. and 0 of 8 when focused. Overlay the baseline/dyed silhouette at the same plinth angle; only materials change.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI40-1 - 1786x1222.jpg, m3: Original Colours and Azure and gold do not share the same helm/outline.

Change 4 of 6. Follows `UI40-1`, m4: Store layout B: Banners. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI40-1 m4 single clean original; (2) UI40-1 m4 Charging Boar and other banner art only, with no lettering.
- Change: Keep the split scene; align the fixed detail/action block below the preview across all tabs and put the selected item's name next to Buy; enlarge any undersized controls or text without moving the split. Keep the banner silhouette and deep red/gold motif.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Charging Boar selected, BUY coin 200; same B kit, art direction, stock names and prices.
- Test: Use the 1920×1080 device box; check 11 logical px minimum type (larger keyed sizes win) and visible focus. If touch is supported, apply the same 48×48 logical-px target and 8 px gap. Keep one tab row above stock/preview and Buy fixed beneath the right preview; use the Armour frame as the common alignment anchor. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Crimson Standard OWNED; Charging Boar, White Tower and Silver Crescent 200 apiece.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI40-1 - 1786x1222.jpg, m4: the selected banner name is only on the stock card, not over Buy.

Change 5 of 6. Follows `UI40-1`, m5: Store layout B: Card Frames. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI40-1 m5 single clean original; (2) UI40-1 m5 Riveted Iron and other frame art only, with no lettering.
- Change: Keep the split scene; align the fixed detail/action block below the preview across all tabs and put the selected item's name next to Buy; enlarge any undersized controls or text without moving the split. Keep a sample card inside the selected frame.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Riveted Iron selected, BUY coin 400; same B kit, art direction, stock names and prices.
- Test: Use the 1920×1080 device box; check 11 logical px minimum type (larger keyed sizes win) and visible focus. If touch is supported, apply the same 48×48 logical-px target and 8 px gap. Keep one tab row above stock/preview and Buy fixed beneath the right preview; use the Armour frame as the common alignment anchor. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Standard Frame OWNED; Riveted Iron, Carved Oak and Gold Filigree 400 apiece.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI40-1 - 1786x1222.jpg, m5: the selected frame name is only on the stock card, not over Buy.

Change 6 of 6. Follows `UI40-1`, m6: Store layout B: Horse Cloth. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI40-1 m6 single clean original; (2) UI40-1 m6 Midnight Chevrons and other cloth art only, with no lettering.
- Change: Keep the split scene; align the fixed detail/action block below the preview across all tabs and put the selected item's name next to Buy; enlarge any undersized controls or text without moving the split. Keep the saddlecloth visible on the same horse, in the same pose.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Midnight Chevrons selected, BUY coin 300; same B kit, art direction, stock names and prices.
- Test: Use the 1920×1080 device box; check 11 logical px minimum type (larger keyed sizes win) and visible focus. If touch is supported, apply the same 48×48 logical-px target and 8 px gap. Keep one tab row above stock/preview and Buy fixed beneath the right preview; use the Armour frame as the common alignment anchor. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Crimson Sunbursts OWNED; Midnight Chevrons, Pine Leaves and Amber Steps 300 apiece.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI40-1 - 1786x1222.jpg, m6: the selected cloth name is only on the stock card, not over Buy.

### `UI75-2`, follows `UI40-2`: Store, layout B, iPad

6 changes, 6 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 6. Follows `UI40-2`, m1: Store layout B: Weapons. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI40-2 m1 single clean original; (2) WE3-2 Pyre Nova ring and WE3-4 Rune Stones shard cut-outs.
- Change: Keep the split scene; align the fixed detail/action block below the preview across all tabs and put the selected item's name next to Buy; enlarge any undersized controls or text without moving the split. Keep the Found weapons divider; use the fire ring and one blue rune shard.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Pyre Nova selected, BUY coin 400; same B kit, art direction, stock names and prices.
- Test: Use 2048×1536 content, not the surround. Mark each touch rectangle on a separate proof layer; measure at least 96×96 px with 16 px gaps and type at least 22 px nominal or keyed size if larger. Keep one tab row above stock/preview and Buy fixed beneath the right preview; use the Armour frame as the common alignment anchor. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Pyre Nova and Rune Stones are both 400 in their own Found weapons section; Greatsword is OWNED and Knight's Lance is 200. Scroll to verify Spiked Flail and Longbow are also 200, with no revealed weapons in Save A.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI40-2 - 1786x1418.jpg, m1: selected item name and the fine helper line are visible only below the ring; there is no common selected-name line on other panes.

Change 2 of 6. Follows `UI40-2`, m2: Store layout B: Armour. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI40-2 m2 single clean original; (2) CO9-1 take 2 Tourney Champion and CO9-5 Old Legion armour cut-outs.
- Change: Keep the split scene; align the fixed detail/action block below the preview across all tabs and put the selected item's name next to Buy; enlarge any undersized controls or text without moving the split. Make the existing lord and achievement locks readable, with named details on focus; they cannot be bought in this save.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Tourney Champion selected, BUY coin 700; same B kit, art direction, stock names and prices.
- Test: Use 2048×1536 content, not the surround. Mark each touch rectangle on a separate proof layer; measure at least 96×96 px with 16 px gaps and type at least 22 px nominal or keyed size if larger. Keep one tab row above stock/preview and Buy fixed beneath the right preview; use the Armour frame as the common alignment anchor. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Tourney Champion 700 and Old Legion 800; Borderland Keep shows Beat Castellan Vane and no Buy; Crowned Marshal shows ACHIEVEMENT, Win all 80 levels. and 9 of 80 in focused detail.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI40-2 - 1786x1418.jpg, m2: the lower stock row contains the two correct locks but their actual task/context is not in a focused detail block.

Change 3 of 6. Follows `UI40-2`, m3: Store layout B: Dyes. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI40-2 m3 single clean original; (2) CO11-1 Azure and gold and CO12-2 Patterned Damascus steel material swatches.
- Change: Keep the split scene; align the fixed detail/action block below the preview across all tabs and put the selected item's name next to Buy; enlarge any undersized controls or text without moving the split. Use identical armour, plume, pose and light in each dye comparison; only its material changes.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Azure and gold selected, BUY coin 250; same B kit, art direction, stock names and prices.
- Test: Use 2048×1536 content, not the surround. Mark each touch rectangle on a separate proof layer; measure at least 96×96 px with 16 px gaps and type at least 22 px nominal or keyed size if larger. Keep one tab row above stock/preview and Buy fixed beneath the right preview; use the Armour frame as the common alignment anchor. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Original Colours is OWNED; Azure and gold 250, Patterned Damascus steel 400, Obsidian Ember dye ACHIEVEMENT with Beat each of the 8 lords without a revive. and 0 of 8 when focused. Overlay the baseline/dyed silhouette at the same plinth angle; only materials change.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI40-2 - 1786x1418.jpg, m3: Original Colours and Azure and gold do not share the same helm/outline.

Change 4 of 6. Follows `UI40-2`, m4: Store layout B: Banners. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI40-2 m4 single clean original; (2) UI40-1 m4 Charging Boar and other banner art only, with no lettering.
- Change: Keep the split scene; align the fixed detail/action block below the preview across all tabs and put the selected item's name next to Buy; enlarge any undersized controls or text without moving the split. Keep the banner silhouette and deep red/gold motif.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Charging Boar selected, BUY coin 200; same B kit, art direction, stock names and prices.
- Test: Use 2048×1536 content, not the surround. Mark each touch rectangle on a separate proof layer; measure at least 96×96 px with 16 px gaps and type at least 22 px nominal or keyed size if larger. Keep one tab row above stock/preview and Buy fixed beneath the right preview; use the Armour frame as the common alignment anchor. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Crimson Standard OWNED; Charging Boar, White Tower and Silver Crescent 200 apiece.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI40-2 - 1786x1418.jpg, m4: the selected banner name is only on the stock card, not over Buy.

Change 5 of 6. Follows `UI40-2`, m5: Store layout B: Card Frames. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI40-2 m5 single clean original; (2) UI40-1 m5 Riveted Iron and other frame art only, with no lettering.
- Change: Keep the split scene; align the fixed detail/action block below the preview across all tabs and put the selected item's name next to Buy; enlarge any undersized controls or text without moving the split. Keep a sample card inside the selected frame.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Riveted Iron selected, BUY coin 400; same B kit, art direction, stock names and prices.
- Test: Use 2048×1536 content, not the surround. Mark each touch rectangle on a separate proof layer; measure at least 96×96 px with 16 px gaps and type at least 22 px nominal or keyed size if larger. Keep one tab row above stock/preview and Buy fixed beneath the right preview; use the Armour frame as the common alignment anchor. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Standard Frame OWNED; Riveted Iron, Carved Oak and Gold Filigree 400 apiece.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI40-2 - 1786x1418.jpg, m5: the selected frame name is only on the stock card, not over Buy.

Change 6 of 6. Follows `UI40-2`, m6: Store layout B: Horse Cloth. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI40-2 m6 single clean original; (2) UI40-1 m6 Midnight Chevrons and other cloth art only, with no lettering.
- Change: Keep the split scene; align the fixed detail/action block below the preview across all tabs and put the selected item's name next to Buy; enlarge any undersized controls or text without moving the split. Keep the saddlecloth visible on the same horse, in the same pose.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Midnight Chevrons selected, BUY coin 300; same B kit, art direction, stock names and prices.
- Test: Use 2048×1536 content, not the surround. Mark each touch rectangle on a separate proof layer; measure at least 96×96 px with 16 px gaps and type at least 22 px nominal or keyed size if larger. Keep one tab row above stock/preview and Buy fixed beneath the right preview; use the Armour frame as the common alignment anchor. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Crimson Sunbursts OWNED; Midnight Chevrons, Pine Leaves and Amber Steps 300 apiece.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI40-2 - 1786x1418.jpg, m6: the selected cloth name is only on the stock card, not over Buy.

### `UI75-3`, follows `UI40-3`: Store, layout B, upright phone

6 changes, 6 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 6. Follows `UI40-3`, m1: Store layout B: Weapons. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI40-3 m1 cropped stock/item art only, no old chrome; (2) UI40-3 m2 as drawn again in Round 6 (the take that passed), its header, tab and action rectangles only; drawn after that redraw has passed; (3) UI47-1 metal, wax and button finish swatch only; (4) WE3-2 Pyre Nova ring and WE3-4 Rune Stones shard cut-outs.
- Change: Reflow the layout on the true upright canvas, with three tab columns, a compact preview above stock, and the selected name and Buy at the fixed bottom dock. Keep the Found weapons divider; use the fire ring and one blue rune shard.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Pyre Nova selected, BUY coin 400; same B kit, art direction, stock names and prices.
- Test: Use 1179×2556 content (0.461±0.005), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Overlay 115×48 pt tabs at x=16/139/262 and y=116/172; Buy is x=16, y=746, w=361, h=56 pt. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Pyre Nova and Rune Stones are both 400 in their own Found weapons section; Greatsword is OWNED and Knight's Lance is 200. Scroll to verify Spiked Flail and Longbow are also 200, with no revealed weapons in Save A.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: shape or size. MEASURED: Rouge lite Game - Round 5 UI40-3 - 1786x1418.jpg, m1: selected item name and the fine helper line are visible only below the ring; there is no common selected-name line on other panes. By JPEG bounds the phone frame is about 172×430 px (0.400); selected tab heights 16 to 17 px and Buy tops differ by 9 px across tabs.

Change 2 of 6. Follows `UI40-3`, m2: Store layout B: Armour. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI40-3 m2 cropped stock/item art only, no old chrome; (2) UI40-1 m2 stock/plinth split as a composition reference only; (3) UI47-1 metal, wax and button finish swatch only; (4) CO9-1 take 2 Tourney Champion and CO9-5 Old Legion armour cut-outs.
- Change: Reflow the layout on the true upright canvas, with three tab columns, a compact preview above stock, and the selected name and Buy at the fixed bottom dock. Make the existing lord and achievement locks readable, with named details on focus; they cannot be bought in this save.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Tourney Champion selected, BUY coin 700; same B kit, art direction, stock names and prices.
- Test: Use 1179×2556 content (0.461±0.005), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Overlay 115×48 pt tabs at x=16/139/262 and y=116/172; Buy is x=16, y=746, w=361, h=56 pt. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Tourney Champion 700 and Old Legion 800; Borderland Keep shows Beat Castellan Vane and no Buy; Crowned Marshal shows ACHIEVEMENT, Win all 80 levels. and 9 of 80 in focused detail.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: shape or size. MEASURED: Rouge lite Game - Round 5 UI40-3 - 1786x1418.jpg, m2: the lower stock row contains the two correct locks but their actual task/context is not in a focused detail block. By JPEG bounds the phone frame is about 172×430 px (0.400); selected tab heights 16 to 17 px and Buy tops differ by 9 px across tabs.

Change 3 of 6. Follows `UI40-3`, m3: Store layout B: Dyes. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI40-3 m3 cropped stock/item art only, no old chrome; (2) UI40-3 m2 as drawn again in Round 6 (the take that passed), its header, tab and action rectangles only; drawn after that redraw has passed; (3) UI47-1 metal, wax and button finish swatch only; (4) CO11-1 Azure and gold and CO12-2 Patterned Damascus steel material swatches.
- Change: Reflow the layout on the true upright canvas, with three tab columns, a compact preview above stock, and the selected name and Buy at the fixed bottom dock. Use identical armour, plume, pose and light in each dye comparison; only its material changes.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Azure and gold selected, BUY coin 250; same B kit, art direction, stock names and prices.
- Test: Use 1179×2556 content (0.461±0.005), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Overlay 115×48 pt tabs at x=16/139/262 and y=116/172; Buy is x=16, y=746, w=361, h=56 pt. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Original Colours is OWNED; Azure and gold 250, Patterned Damascus steel 400, Obsidian Ember dye ACHIEVEMENT with Beat each of the 8 lords without a revive. and 0 of 8 when focused. Overlay the baseline/dyed silhouette at the same plinth angle; only materials change.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: shape or size. MEASURED: Rouge lite Game - Round 5 UI40-3 - 1786x1418.jpg, m3: Original Colours and Azure and gold do not share the same helm/outline. By JPEG bounds the phone frame is about 172×430 px (0.400); selected tab heights 16 to 17 px and Buy tops differ by 9 px across tabs.

Change 4 of 6. Follows `UI40-3`, m4: Store layout B: Banners. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI40-3 m4 cropped stock/item art only, no old chrome; (2) UI40-3 m2 as drawn again in Round 6 (the take that passed), its header, tab and action rectangles only; drawn after that redraw has passed; (3) UI47-1 metal, wax and button finish swatch only; (4) UI40-1 m4 Charging Boar and other banner art only, with no lettering.
- Change: Reflow the layout on the true upright canvas, with three tab columns, a compact preview above stock, and the selected name and Buy at the fixed bottom dock. Keep the banner silhouette and deep red/gold motif.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Charging Boar selected, BUY coin 200; same B kit, art direction, stock names and prices.
- Test: Use 1179×2556 content (0.461±0.005), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Overlay 115×48 pt tabs at x=16/139/262 and y=116/172; Buy is x=16, y=746, w=361, h=56 pt. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Crimson Standard OWNED; Charging Boar, White Tower and Silver Crescent 200 apiece.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: shape or size. MEASURED: Rouge lite Game - Round 5 UI40-3 - 1786x1418.jpg, m4: the selected banner name is only on the stock card, not over Buy. By JPEG bounds the phone frame is about 172×430 px (0.400); selected tab heights 16 to 17 px and Buy tops differ by 9 px across tabs.

Change 5 of 6. Follows `UI40-3`, m5: Store layout B: Card Frames. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI40-3 m5 cropped stock/item art only, no old chrome; (2) UI40-3 m2 as drawn again in Round 6 (the take that passed), its header, tab and action rectangles only; drawn after that redraw has passed; (3) UI47-1 metal, wax and button finish swatch only; (4) UI40-1 m5 Riveted Iron and other frame art only, with no lettering.
- Change: Reflow the layout on the true upright canvas, with three tab columns, a compact preview above stock, and the selected name and Buy at the fixed bottom dock. Keep a sample card inside the selected frame.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Riveted Iron selected, BUY coin 400; same B kit, art direction, stock names and prices.
- Test: Use 1179×2556 content (0.461±0.005), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Overlay 115×48 pt tabs at x=16/139/262 and y=116/172; Buy is x=16, y=746, w=361, h=56 pt. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Standard Frame OWNED; Riveted Iron, Carved Oak and Gold Filigree 400 apiece.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: shape or size. MEASURED: Rouge lite Game - Round 5 UI40-3 - 1786x1418.jpg, m5: the selected frame name is only on the stock card, not over Buy. By JPEG bounds the phone frame is about 172×430 px (0.400); selected tab heights 16 to 17 px and Buy tops differ by 9 px across tabs.

Change 6 of 6. Follows `UI40-3`, m6: Store layout B: Horse Cloth. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI40-3 m6 cropped stock/item art only, no old chrome; (2) UI40-3 m2 as drawn again in Round 6 (the take that passed), its header, tab and action rectangles only; drawn after that redraw has passed; (3) UI47-1 metal, wax and button finish swatch only; (4) UI40-1 m6 Midnight Chevrons and other cloth art only, with no lettering.
- Change: Reflow the layout on the true upright canvas, with three tab columns, a compact preview above stock, and the selected name and Buy at the fixed bottom dock. Keep the saddlecloth visible on the same horse, in the same pose.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Midnight Chevrons selected, BUY coin 300; same B kit, art direction, stock names and prices.
- Test: Use 1179×2556 content (0.461±0.005), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Overlay 115×48 pt tabs at x=16/139/262 and y=116/172; Buy is x=16, y=746, w=361, h=56 pt. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Crimson Sunbursts OWNED; Midnight Chevrons, Pine Leaves and Amber Steps 300 apiece.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: shape or size. MEASURED: Rouge lite Game - Round 5 UI40-3 - 1786x1418.jpg, m6: the selected cloth name is only on the stock card, not over Buy. By JPEG bounds the phone frame is about 172×430 px (0.400); selected tab heights 16 to 17 px and Buy tops differ by 9 px across tabs.

### `UI75-4`, follows `UI40-4`: Store, layout B, sideways phone

6 changes, 6 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 6. Follows `UI40-4`, m1: Store layout B: Weapons. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI40-4 m1 cropped stock/item art only, no old chrome; (2) UI40-4 m2 as drawn again in Round 6 (the take that passed), its header, tab and action rectangles only; drawn after that redraw has passed; (3) UI47-1 metal, wax and button finish swatch only; (4) WE3-2 Pyre Nova ring and WE3-4 Rune Stones shard cut-outs.
- Change: Reflow the layout on the true sideways canvas, with a larger six-tab row, preview left, stock right, and the selected name and Buy fixed below the preview. Keep the Found weapons divider; use the fire ring and one blue rune shard.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Pyre Nova selected, BUY coin 400; same B kit, art direction, stock names and prices.
- Test: Use 2556×1179 content (2.168, passing between 2.146 and 2.193), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Overlay one tab row x=56 to 796 at y=68 to 116 pt, with equal-width targets and 8 pt gaps; Buy is x=56, y=313, w=272, h=56 pt. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Pyre Nova and Rune Stones are both 400 in their own Found weapons section; Greatsword is OWNED and Knight's Lance is 200. Scroll to verify Spiked Flail and Longbow are also 200, with no revealed weapons in Save A.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: shape or size. MEASURED: Rouge lite Game - Round 5 UI40-4 - 1786x1102.jpg, m1: selected item name and the fine helper line are visible only below the ring; there is no common selected-name line on other panes. Weapons tab face is 105×21 px on ~588 px content width (about 152×30 pt at 852 pt wide).

Change 2 of 6. Follows `UI40-4`, m2: Store layout B: Armour. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI40-4 m2 cropped stock/item art only, no old chrome; (2) UI40-1 m2 stock/plinth split as a composition reference only; (3) UI47-1 metal, wax and button finish swatch only; (4) CO9-1 take 2 Tourney Champion and CO9-5 Old Legion armour cut-outs.
- Change: Reflow the layout on the true sideways canvas, with a larger six-tab row, preview left, stock right, and the selected name and Buy fixed below the preview. Make the existing lord and achievement locks readable, with named details on focus; they cannot be bought in this save.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Tourney Champion selected, BUY coin 700; same B kit, art direction, stock names and prices.
- Test: Use 2556×1179 content (2.168, passing between 2.146 and 2.193), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Overlay one tab row x=56 to 796 at y=68 to 116 pt, with equal-width targets and 8 pt gaps; Buy is x=56, y=313, w=272, h=56 pt. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Tourney Champion 700 and Old Legion 800; Borderland Keep shows Beat Castellan Vane and no Buy; Crowned Marshal shows ACHIEVEMENT, Win all 80 levels. and 9 of 80 in focused detail.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: shape or size. MEASURED: Rouge lite Game - Round 5 UI40-4 - 1786x1102.jpg, m2: the lower stock row contains the two correct locks but their actual task/context is not in a focused detail block. Weapons tab face is 105×21 px on ~588 px content width (about 152×30 pt at 852 pt wide).

Change 3 of 6. Follows `UI40-4`, m3: Store layout B: Dyes. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI40-4 m3 cropped stock/item art only, no old chrome; (2) UI40-4 m2 as drawn again in Round 6 (the take that passed), its header, tab and action rectangles only; drawn after that redraw has passed; (3) UI47-1 metal, wax and button finish swatch only; (4) CO11-1 Azure and gold and CO12-2 Patterned Damascus steel material swatches.
- Change: Reflow the layout on the true sideways canvas, with a larger six-tab row, preview left, stock right, and the selected name and Buy fixed below the preview. Use identical armour, plume, pose and light in each dye comparison; only its material changes.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Azure and gold selected, BUY coin 250; same B kit, art direction, stock names and prices.
- Test: Use 2556×1179 content (2.168, passing between 2.146 and 2.193), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Overlay one tab row x=56 to 796 at y=68 to 116 pt, with equal-width targets and 8 pt gaps; Buy is x=56, y=313, w=272, h=56 pt. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Original Colours is OWNED; Azure and gold 250, Patterned Damascus steel 400, Obsidian Ember dye ACHIEVEMENT with Beat each of the 8 lords without a revive. and 0 of 8 when focused. Overlay the baseline/dyed silhouette at the same plinth angle; only materials change.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: shape or size. MEASURED: Rouge lite Game - Round 5 UI40-4 - 1786x1102.jpg, m3: Original Colours and Azure and gold do not share the same helm/outline. Weapons tab face is 105×21 px on ~588 px content width (about 152×30 pt at 852 pt wide).

Change 4 of 6. Follows `UI40-4`, m4: Store layout B: Banners. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI40-4 m4 cropped stock/item art only, no old chrome; (2) UI40-4 m2 as drawn again in Round 6 (the take that passed), its header, tab and action rectangles only; drawn after that redraw has passed; (3) UI47-1 metal, wax and button finish swatch only; (4) UI40-1 m4 Charging Boar and other banner art only, with no lettering.
- Change: Reflow the layout on the true sideways canvas, with a larger six-tab row, preview left, stock right, and the selected name and Buy fixed below the preview. Keep the banner silhouette and deep red/gold motif.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Charging Boar selected, BUY coin 200; same B kit, art direction, stock names and prices.
- Test: Use 2556×1179 content (2.168, passing between 2.146 and 2.193), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Overlay one tab row x=56 to 796 at y=68 to 116 pt, with equal-width targets and 8 pt gaps; Buy is x=56, y=313, w=272, h=56 pt. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Crimson Standard OWNED; Charging Boar, White Tower and Silver Crescent 200 apiece.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: shape or size. MEASURED: Rouge lite Game - Round 5 UI40-4 - 1786x1102.jpg, m4: the selected banner name is only on the stock card, not over Buy. Weapons tab face is 105×21 px on ~588 px content width (about 152×30 pt at 852 pt wide).

Change 5 of 6. Follows `UI40-4`, m5: Store layout B: Card Frames. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI40-4 m5 cropped stock/item art only, no old chrome; (2) UI40-4 m2 as drawn again in Round 6 (the take that passed), its header, tab and action rectangles only; drawn after that redraw has passed; (3) UI47-1 metal, wax and button finish swatch only; (4) UI40-1 m5 Riveted Iron and other frame art only, with no lettering.
- Change: Reflow the layout on the true sideways canvas, with a larger six-tab row, preview left, stock right, and the selected name and Buy fixed below the preview. Keep a sample card inside the selected frame.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Riveted Iron selected, BUY coin 400; same B kit, art direction, stock names and prices.
- Test: Use 2556×1179 content (2.168, passing between 2.146 and 2.193), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Overlay one tab row x=56 to 796 at y=68 to 116 pt, with equal-width targets and 8 pt gaps; Buy is x=56, y=313, w=272, h=56 pt. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Standard Frame OWNED; Riveted Iron, Carved Oak and Gold Filigree 400 apiece.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: shape or size. MEASURED: Rouge lite Game - Round 5 UI40-4 - 1786x1102.jpg, m5: the selected frame name is only on the stock card, not over Buy. Weapons tab face is 105×21 px on ~588 px content width (about 152×30 pt at 852 pt wide).

Change 6 of 6. Follows `UI40-4`, m6: Store layout B: Horse Cloth. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI40-4 m6 cropped stock/item art only, no old chrome; (2) UI40-4 m2 as drawn again in Round 6 (the take that passed), its header, tab and action rectangles only; drawn after that redraw has passed; (3) UI47-1 metal, wax and button finish swatch only; (4) UI40-1 m6 Midnight Chevrons and other cloth art only, with no lettering.
- Change: Reflow the layout on the true sideways canvas, with a larger six-tab row, preview left, stock right, and the selected name and Buy fixed below the preview. Keep the saddlecloth visible on the same horse, in the same pose.
- Keep: Save B wallet 4,825; single gold currency; tab order Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth; Midnight Chevrons selected, BUY coin 300; same B kit, art direction, stock names and prices.
- Test: Use 2556×1179 content (2.168, passing between 2.146 and 2.193), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Overlay one tab row x=56 to 796 at y=68 to 116 pt, with equal-width targets and 8 pt gaps; Buy is x=56, y=313, w=272, h=56 pt. Register the header, tab boxes and Buy outline across all six states: each edge differs by ≤2 logical px/pt. Tick the selected name, exact matching Buy price and all six tabs. Crimson Sunbursts OWNED; Midnight Chevrons, Pine Leaves and Amber Steps 300 apiece.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: shape or size. MEASURED: Rouge lite Game - Round 5 UI40-4 - 1786x1102.jpg, m6: the selected cloth name is only on the stock card, not over Buy. Weapons tab face is 105×21 px on ~588 px content width (about 152×30 pt at 852 pt wide).

## `UI76`, follows `UI41`: Stable (4 tiles, 4 pictures to draw)

### `UI76-1`, follows `UI41-1`: Stable, computer

Follows `UI41-1`, m1: Stable. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI41-1 m1 clean original; (2) MO15-1 White Hart cut-out as drawn in Round 5 (LR134: the cut-out of the second take replaces it by code once that take has passed).
- Change: Put the element word before each stage name (`Fire: Blazing Hooves`), add `Mounts change how you look, not how strong you are.` once under the mount strip, and show the White Hart (`MO15-1`) with its name `White Hart` in the ninth slot (LR111, LR134).
- Keep: Stall, Destrier, mount tiles, mutation rows, lock card, colours and kit.
- Test: Six of six mutation rows start with one of the six element words; the no-stats line appears exactly once; the ninth slot shows the White Hart and the words `White Hart`; shape 1.778 (1920x1080) within 0.005; no text floor on computer.
- Source: game-plan/SCREENS-menus.md, Layouts by device, Stable row; game-plan/GAME-PLAN-text.md, menu.stable keys (line_stage, no_stats, mount_name, equipped, ninth)
- Cause and evidence: plan gap. MEASURED clean UI41-1 m1 1100x619 = 1.777 (pass); rows read `Blazing Hooves` with no element word; ninth tile reads `The ninth mount`. STATED game-plan/SCREENS-menus.md UI8-1. LR134: the tile uses MO15-1 as drawn now and takes the cut-out of the second take once it has passed.

### `UI76-2`, follows `UI41-2`: Stable, iPad

Follows `UI41-2`, m1: Stable. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI41-2 m1 clean original; (2) MO15-1 White Hart cut-out as drawn in Round 5 (LR134: the cut-out of the second take replaces it by code once that take has passed).
- Change: Put the element word before each stage name (`Fire: Blazing Hooves`), add `Mounts change how you look, not how strong you are.` once under the mount strip, and show the White Hart (`MO15-1`) with its name `White Hart` in the ninth slot (LR111, LR134). Raise the stage lines to 14 pt, mount names and Equipped chips to 16 pt, and the back arrow to 96 px tall.
- Keep: Stall, Destrier, mount strip, mutation rows, lock card, colours and kit.
- Test: Six of six mutation rows start with one of the six element words; the no-stats line appears exactly once; the ninth slot shows the White Hart and the words `White Hart`; stage lines cap >=19.6 px (14 pt); mount names, ninth name and Equipped chips cap >=22.4 px (16 pt); all other text cap >=15.4 px (11 pt), cap height by connected components (`research/round6/tools/cap_height.py`) or dark-row band on gold tabs, on the clean picture scaled to the device width; shape 1.333 (2048x1536) within 0.005; every control >=96x96 px on the 2048-wide picture.
- Source: game-plan/SCREENS-menus.md, Layouts by device, Stable row; game-plan/GAME-PLAN-text.md, menu.stable keys (line_stage, no_stats, mount_name, equipped, ninth)
- Cause and evidence: plan gap. MEASURED clean UI41-2 m1 1100x825 = 1.333 (pass); stage lines 13.3 pt (plan 14, fail); mount names 14.6 pt and Equipped 13.3 pt (plan 16, fail); back arrow 134x74 px at 2048 (96 floor, fail). LR134: the tile uses MO15-1 as drawn now and takes the cut-out of the second take once it has passed.

### `UI76-3`, follows `UI41-3`: Stable, upright phone

Follows `UI41-3`, m1: Stable. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI41-3 m1 clean original; (2) MO15-1 White Hart cut-out as drawn in Round 5 (LR134: the cut-out of the second take replaces it by code once that take has passed).
- Change: Redraw at 1179x2556. Put the element word before each stage name (`Fire: Blazing Hooves`), add `Mounts change how you look, not how strong you are.` once under the mount strip, and show the White Hart (`MO15-1`) with its name `White Hart` in the ninth slot (LR111, LR134). Stage lines at 14 pt, mount names and Equipped chips at 16 pt, back arrow at 144 px.
- Keep: Stall, Destrier, mount strip, mutation rows, lock card, colours and kit.
- Test: Six of six mutation rows start with one of the six element words; the no-stats line appears exactly once; the ninth slot shows the White Hart and the words `White Hart`; stage lines cap >=29.4 px (14 pt); mount names, ninth name and Equipped chips cap >=33.6 px (16 pt); all other text cap >=23.1 px (11 pt), cap height by connected components (`research/round6/tools/cap_height.py`) or dark-row band on gold tabs, on the clean picture scaled to the device width; shape 0.461 (1179x2556) within 0.005; every control >=144x144 px on the 1179-wide picture.
- Source: game-plan/SCREENS-menus.md, Layouts by device, Stable row; game-plan/GAME-PLAN-text.md, menu.stable keys (line_stage, no_stats, mount_name, equipped, ninth)
- Cause and evidence: shape or size. MEASURED clean UI41-3 m1 1100x2744 = 0.401 (fail); stage lines 13.5 pt (plan 14, fail); mount names 12.2 pt (plan 16, fail); Equipped chip 9.2 pt (11 floor, fail); back arrow 86 px at 1179 (fail). LR134: the tile uses MO15-1 as drawn now and takes the cut-out of the second take once it has passed.

### `UI76-4`, follows `UI41-4`: Stable, sideways phone

Follows `UI41-4`, m1: Stable. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI41-4 m1 clean original; (2) MO15-1 White Hart cut-out as drawn in Round 5 (LR134: the cut-out of the second take replaces it by code once that take has passed).
- Change: Put the element word before each stage name (`Fire: Blazing Hooves`), add `Mounts change how you look, not how strong you are.` once under the mount strip, and show the White Hart (`MO15-1`) with its name `White Hart` in the ninth slot (LR111, LR134). Stage lines at 14 pt, mount names, ninth name and Equipped chips at 16 pt, back arrow and mutation rows at 144 px tall.
- Keep: Stall, Destrier, mount grid, lock card, colours and kit.
- Test: Six of six mutation rows start with one of the six element words; the no-stats line appears exactly once; the ninth slot shows the White Hart and the words `White Hart`; stage lines cap >=29.4 px (14 pt); mount names, ninth name and Equipped chips cap >=33.6 px (16 pt); all other text cap >=23.1 px (11 pt), cap height by connected components (`research/round6/tools/cap_height.py`) or dark-row band on gold tabs, on the clean picture scaled to the device width; shape 2.168 (2556x1179), passing between 2.146 and 2.193; every control >=144x144 px on the 2556-wide picture.
- Source: game-plan/SCREENS-menus.md, Layouts by device, Stable row; game-plan/GAME-PLAN-text.md, menu.stable keys (line_stage, no_stats, mount_name, equipped, ninth)
- Cause and evidence: shape or size. MEASURED clean UI41-4 m1 1100x508 = 2.165 (pass); stage lines 10.0 pt (11 floor, fail); mount names, ninth name and Equipped 11.1 pt (plan 16, fail); back arrow 121x58 px at 2556 and mutation rows 77 px tall (fail). LR134: the tile uses MO15-1 as drawn now and takes the cut-out of the second take once it has passed.

## `UI77`, follows `UI42`: Armoury (2 tiles, 4 pictures to draw)

### `UI77-1`, follows `UI42-3`: Armoury, upright phone

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI42-3`, m1: Codex: Armoury. Way: edit, 1 picture to draw. Device: upright phone.

- Pass in: UI42-3 m1 clean original.
- Change: Raise the recipe, found and Revealed lines to 16 pt and the Codex tabs to 14 pt, wrapping to two lines where the room allows; enlarge the back arrow to 144 px.
- Keep: Layout, icons, wording, colours.
- Test: recipe, found and Revealed lines cap >=33.6 px (16 pt); Codex tabs cap >=29.4 px (14 pt); all other text cap >=23.1 px (11 pt), cap height by connected components (`research/round6/tools/cap_height.py`) or dark-row band on gold tabs, on the clean picture scaled to the device width; shape 0.461 (1179x2556) within 0.005; every control >=144x144 px on the 1179-wide picture.
- Source: game-plan/GAME-PLAN-text.md, menu.codex keys (recipe_evolve, found_where, found_on_sale: 312/16; `tab_*`: 100/14 and 120/14); game-plan/SCREENS-menus.md, Layouts by device, Armoury row.
- Cause and evidence: shape or size. MEASURED clean UI42-3 m1 1100x2383 = 0.462 (pass); recipe 14.8 pt and found line 15.3 pt (plan 16, fail); description 12.2 pt (floor pass); tab 12.2 pt (plan 14, fail); back arrow 86x60 px at 1179 (fail)

Change 2 of 2. Follows `UI42-3`, m2: Codex: Armoury. Way: edit, 1 picture to draw. Device: upright phone.

- Pass in: UI42-3 m2 clean original.
- Change: Raise the recipe, found and Revealed lines to 16 pt and the Codex tabs to 14 pt, wrapping to two lines where the room allows; enlarge the back arrow to 144 px.
- Keep: Layout, icons, wording, colours.
- Test: recipe, found and Revealed lines cap >=33.6 px (16 pt); Codex tabs cap >=29.4 px (14 pt); all other text cap >=23.1 px (11 pt), cap height by connected components (`research/round6/tools/cap_height.py`) or dark-row band on gold tabs, on the clean picture scaled to the device width; shape 0.461 (1179x2556) within 0.005; every control >=144x144 px on the 1179-wide picture.
- Source: game-plan/GAME-PLAN-text.md, menu.codex keys (recipe_evolve, found_where, found_on_sale: 312/16; `tab_*`: 100/14 and 120/14); game-plan/SCREENS-menus.md, Layouts by device, Armoury row.
- Cause and evidence: shape or size. MEASURED clean UI42-3 m2 1100x2383 = 0.462 (pass); Revealed line 12.2 pt and recipe 14.3 pt (plan 16, fail); description 13.3 pt (floor pass); tab 12.2 pt (plan 14, fail); back arrow 84x80 px at 1179 (fail)

### `UI77-2`, follows `UI42-4`: Armoury, sideways phone

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI42-4`, m1: Codex: Armoury. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: UI42-4 m1 clean original.
- Change: Draw the moment again in the same frame (2556 by 1179, 2.168). The header bar grows so that the back arrow and the three top tabs are each at least 144 px tall; the four sub-tabs are at least 144 px tall; the recipe, found and Revealed lines are 16 pt, wrapping to two lines where the room allows. The grid and the detail panel give up the height. Drawn again, not edited (LR104): the layout is set out again, and the Round 5 picture is passed in for its look and its words.
- Keep: The frame's shape; the two panels side by side; every icon, word and colour as drawn.
- Test: recipe, found and Revealed lines cap >=33.6 px (16 pt); all other text cap >=23.1 px (11 pt), cap height by connected components (`research/round6/tools/cap_height.py`) or dark-row band on gold tabs, on the clean picture scaled to the device width; shape 2.168 (2556x1179), passing between 2.146 and 2.193; every control >=144x144 px on the 2556-wide picture.
- Source: game-plan/GAME-PLAN-text.md, menu.codex keys (recipe_evolve, found_where, found_on_sale: 312/16; `tab_*`: 100/14 and 120/14); game-plan/SCREENS-menus.md, Layouts by device, Armoury row.
- Cause and evidence: shape or size. MEASURED clean UI42-4 m1 1100x509 = 2.161 (inside the sideways band of 2.146 to 2.193, pass); recipe 13.3 pt and found line 15.5 pt (plan 16, fail); tabs 15.5 pt (pass); back arrow 144x86 px at 2556 (fail). The three top tabs are about 85 px tall and the four sub-tabs about 97 px tall at 2556 (fail), and the header bar is about 119 px tall inside its rails, so a 144 px arrow does not fit in it (MEASURED by a second checker on the full-size clean original of moment 1, Nov 29, 2026).

Change 2 of 2. Follows `UI42-4`, m2: Codex: Armoury. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: UI42-4 m2 clean original.
- Change: Draw the moment again in the same frame (2556 by 1179, 2.168). The header bar grows so that the back arrow and the three top tabs are each at least 144 px tall; the four sub-tabs are at least 144 px tall; the recipe, found and Revealed lines are 16 pt, wrapping to two lines where the room allows. The grid and the detail panel give up the height. Drawn again, not edited (LR104): the layout is set out again, and the Round 5 picture is passed in for its look and its words.
- Keep: The frame's shape; the two panels side by side; every icon, word and colour as drawn.
- Test: recipe, found and Revealed lines cap >=33.6 px (16 pt); all other text cap >=23.1 px (11 pt), cap height by connected components (`research/round6/tools/cap_height.py`) or dark-row band on gold tabs, on the clean picture scaled to the device width; shape 2.168 (2556x1179), passing between 2.146 and 2.193; every control >=144x144 px on the 2556-wide picture.
- Source: game-plan/GAME-PLAN-text.md, menu.codex keys (recipe_evolve, found_where, found_on_sale: 312/16; `tab_*`: 100/14 and 120/14); game-plan/SCREENS-menus.md, Layouts by device, Armoury row.
- Cause and evidence: shape or size. MEASURED clean UI42-4 m2 1100x509 = 2.161 (inside the sideways band of 2.146 to 2.193, pass); recipe and Revealed lines 11.1 pt (plan 16, fail); tabs 15.5 pt (pass); back arrow 139x81 px at 2556 (fail). The three top tabs are about 85 px tall and the four sub-tabs about 97 px tall at 2556 (fail), and the header bar is about 119 px tall inside its rails, so a 144 px arrow does not fit in it (MEASURED by a second checker on the full-size clean original of moment 1, Nov 29, 2026; moment 2 has the same header and tab rows, by looking).

## `UI78`, follows `UI43`: Bestiary of 176 entries (LR65) (4 tiles, 4 pictures to draw)

### `UI78-1`, follows `UI43-1`: Bestiary of 176 entries (LR65), computer

Follows `UI43-1`, m1: Codex: Bestiary. Way: edit, 1 picture to draw. Device: computer.

- Pass in: UI43-1 m1 clean original.
- Change: Add the header count `5 of 176 met` (five painted cells in this save) beside BESTIARY and a land jump row (`All lands`, then land names) above the grid.
- Keep: Grid, portraits, dark shapes, locks, tabs, colours.
- Test: Header count reads `N of 176 met` where N equals the painted cells shown (5); land row shows `All lands` and at least Borderland Keep as chips; no text floor on computer; shape 1.778 (1920x1080) within 0.005; no touch floor on computer.
- Source: game-plan/SCREENS-menus.md, Layouts by device, Bestiary row; game-plan/GAME-PLAN-text.md, menu.codex.bestiary_count and menu.codex.filter_all; game-plan/GAME-PLAN-exact-rules.md, H1 (slain count per entry)
- Cause and evidence: plan gap. MEASURED clean UI43-1 m1 1100x619 = 1.777 (pass); no count and no land row drawn; tab cap 17 px at 1100 (no computer floor). STATED Vampire Survivors Bestiary header shows unique enemies defeated and the maximum (https://vampire.survivors.wiki/w/Bestiary).

### `UI78-2`, follows `UI43-2`: Bestiary of 176 entries (LR65), iPad

Follows `UI43-2`, m1: Codex: Bestiary. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: UI43-2 m1 clean original.
- Change: Add the header count `5 of 176 met` (five painted cells in this save) beside BESTIARY and a land jump row (`All lands`, then land names) above the grid.
- Keep: Grid, portraits, dark shapes, locks, tabs, colours.
- Test: Header count reads `N of 176 met` where N equals the painted cells shown (5); land row shows `All lands` and at least Borderland Keep as chips; count and land chips cap >=22.4 px (16 pt); all other text cap >=15.4 px (11 pt), cap height by connected components (`research/round6/tools/cap_height.py`) or dark-row band on gold tabs, on the clean picture scaled to the device width; shape 1.333 (2048x1536) within 0.005; every control >=96x96 px on the 2048-wide picture.
- Source: game-plan/SCREENS-menus.md, Layouts by device, Bestiary row; game-plan/GAME-PLAN-text.md, menu.codex.bestiary_count and menu.codex.filter_all; game-plan/GAME-PLAN-exact-rules.md, H1 (slain count per entry)
- Cause and evidence: plan gap. MEASURED clean UI43-2 m1 1100x825 = 1.333 (pass); no count, no land row; tab 26.6 pt (pass); back 138x102 px, tabs 102 px tall, cells 354 px (pass at 2048). STATED Vampire Survivors Bestiary header shows unique enemies defeated and the maximum (https://vampire.survivors.wiki/w/Bestiary).

### `UI78-3`, follows `UI43-3`: Bestiary of 176 entries (LR65), upright phone

Follows `UI43-3`, m1: Codex: Bestiary. Way: edit, 1 picture to draw. Device: upright phone.

- Pass in: UI43-3 m1 clean original.
- Change: Add the header count `5 of 176 met` (five painted cells in this save) beside BESTIARY and a land jump row (`All lands`, then land names) above the grid. Raise the back arrow and the three tabs to 144 px tall.
- Keep: Grid, portraits, dark shapes, locks, tabs, colours.
- Test: Header count reads `N of 176 met` where N equals the painted cells shown (5); land row shows `All lands` and at least Borderland Keep as chips; count and land chips cap >=33.6 px (16 pt); all other text cap >=23.1 px (11 pt), cap height by connected components (`research/round6/tools/cap_height.py`) or dark-row band on gold tabs, on the clean picture scaled to the device width; shape 0.461 (1179x2556) within 0.005; every control >=144x144 px on the 1179-wide picture.
- Source: game-plan/SCREENS-menus.md, Layouts by device, Bestiary row; game-plan/GAME-PLAN-text.md, menu.codex.bestiary_count and menu.codex.filter_all; game-plan/GAME-PLAN-exact-rules.md, H1 (slain count per entry)
- Cause and evidence: plan gap. MEASURED clean UI43-3 m1 1100x2383 = 0.462 (pass); no count, no land row; tab 15.8 pt (pass); back arrow 144x107 px and tabs 96 px tall at 1179 (fail); cells 322 px (pass). STATED Vampire Survivors Bestiary header shows unique enemies defeated and the maximum (https://vampire.survivors.wiki/w/Bestiary).

### `UI78-4`, follows `UI43-4`: Bestiary of 176 entries (LR65), sideways phone

Follows `UI43-4`, m1: Codex: Bestiary. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: UI43-4 m1 clean original.
- Change: Add the header count `5 of 176 met` (five painted cells in this save) beside BESTIARY and a land jump row (`All lands`, then land names) above the grid. Raise the back arrow and the three tabs to 144 px tall.
- Keep: Grid, portraits, dark shapes, locks, tabs, colours.
- Test: Header count reads `N of 176 met` where N equals the painted cells shown (5); land row shows `All lands` and at least Borderland Keep as chips; count and land chips cap >=33.6 px (16 pt); all other text cap >=23.1 px (11 pt), cap height by connected components (`research/round6/tools/cap_height.py`) or dark-row band on gold tabs, on the clean picture scaled to the device width; shape 2.168 (2556x1179), passing between 2.146 and 2.193; every control >=144x144 px on the 2556-wide picture.
- Source: game-plan/SCREENS-menus.md, Layouts by device, Bestiary row; game-plan/GAME-PLAN-text.md, menu.codex.bestiary_count and menu.codex.filter_all; game-plan/GAME-PLAN-exact-rules.md, H1 (slain count per entry)
- Cause and evidence: plan gap. MEASURED clean UI43-4 m1 1100x508 = 2.165 (pass); no count, no land row; tab about 16.6 pt (pass); back arrow 151x93 px and tabs 88 px tall at 2556 (fail); cells 297 px tall (pass). STATED Vampire Survivors Bestiary header shows unique enemies defeated and the maximum (https://vampire.survivors.wiki/w/Bestiary).

## `UI79`, follows `UI44`: Achievements (4 tiles, 4 pictures to draw)

### `UI79-1`, follows `UI44-1`: Achievements, computer

Follows `UI44-1`, m1: Codex: Achievements. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI44-1 m1 clean original; (2) catalogue look cut-outs for CO2-3, CO10-3, CO13-5, CO2-2, CO10-2, CO2-1, CO10-1, CO13-1, CO13-3.
- Change: Give each prize preview its own catalogue look, so no two rows share a picture; a dye prize shows the knight in that dye plus a small swatch chip. Change the progress and header from `3 / 80` and `0/9` to `3 of 80` and `0 of 9`.
- Keep: Task words, rows, icons, frame, colours.
- Test: For every pair of rows the previews differ (a viewer given the nine reward codes matches each preview to its code, 9 of 9); each dye row has a swatch chip in the same colour as the knight's cloth; no `/` in any count; no text floor on computer; shape 1.778 (1920x1080) within 0.005; no touch floor on computer.
- Source: game-plan/SCREENS-menus.md, Layouts by device, Achievements row; game-plan/GAME-PLAN-text.md, menu.achievements keys (count, progress 150/14, reward 312/14) and achievement task keys (300/13)
- Cause and evidence: picture fault. MEASURED clean UI44-1 m1 1100x619 = 1.777 (pass); progress drawn `3 / 80`, header `0/9`; several prize previews are the same red-cloth knight; text cap 7 to 12 px at 1100 (no computer floor).

### `UI79-2`, follows `UI44-2`: Achievements, iPad

Follows `UI44-2`, m1: Codex: Achievements. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI44-2 m1 clean original; (2) catalogue look cut-outs for CO2-3, CO10-3, CO13-5, CO2-2, CO10-2, CO2-1, CO10-1, CO13-1, CO13-3.
- Change: Give each prize preview its own catalogue look, so no two rows share a picture; a dye prize shows the knight in that dye plus a small swatch chip. Change the progress and header from `3 / 80` and `0/9` to `3 of 80` and `0 of 9`.
- Keep: Task words, rows, icons, frame, colours.
- Test: For every pair of rows the previews differ (a viewer given the nine reward codes matches each preview to its code, 9 of 9); each dye row has a swatch chip in the same colour as the knight's cloth; no `/` in any count; task lines cap >=18.2 px (13 pt); progress and reward cap >=19.6 px (14 pt); all other text cap >=15.4 px (11 pt), cap height by connected components (`research/round6/tools/cap_height.py`) or dark-row band on gold tabs, on the clean picture scaled to the device width; shape 1.333 (2048x1536) within 0.005; every control >=96x96 px on the 2048-wide picture.
- Source: game-plan/SCREENS-menus.md, Layouts by device, Achievements row; game-plan/GAME-PLAN-text.md, menu.achievements keys (count, progress 150/14, reward 312/14) and achievement task keys (300/13)
- Cause and evidence: picture fault. MEASURED clean UI44-2 m1 1100x825 = 1.333 (pass); progress drawn `3 / 80`, header `0/9`; task 17.3 pt, progress 18.6 pt, reward 17.3 pt (pass); back 149x100 px (pass).

### `UI79-3`, follows `UI44-3`: Achievements, upright phone

Follows `UI44-3`, m1: Codex: Achievements. Way: edit, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI44-3 m1 clean original; (2) catalogue look cut-outs for CO2-3, CO10-3, CO13-5, CO2-2, CO10-2, CO2-1, CO10-1, CO13-1, CO13-3.
- Change: Give each prize preview its own catalogue look, so no two rows share a picture; a dye prize shows the knight in that dye plus a small swatch chip. Change the header from `0/9` to `0 of 9`. Task lines at 13 pt, progress and reward at 14 pt, back arrow at 144 px.
- Keep: Task words, rows, icons, frame, colours.
- Test: For every pair of rows the previews differ (a viewer given the nine reward codes matches each preview to its code, 9 of 9); each dye row has a swatch chip in the same colour as the knight's cloth; no `/` in any count; task lines cap >=27.3 px (13 pt); progress and reward cap >=29.4 px (14 pt); all other text cap >=23.1 px (11 pt), cap height by connected components (`research/round6/tools/cap_height.py`) or dark-row band on gold tabs, on the clean picture scaled to the device width; shape 0.461 (1179x2556) within 0.005; every control >=144x144 px on the 1179-wide picture.
- Source: game-plan/SCREENS-menus.md, Layouts by device, Achievements row; game-plan/GAME-PLAN-text.md, menu.achievements keys (count, progress 150/14, reward 312/14) and achievement task keys (300/13)
- Cause and evidence: picture fault. MEASURED clean UI44-3 m1 1100x2383 = 0.462 (pass); progress already `3 of 80`, header `0/9`; task 12.2 pt (plan 13, fail); progress 11.7 pt (plan 14, fail); reward 9.7 pt (11 floor, fail); back 141x92 px at 1179 (fail).

### `UI79-4`, follows `UI44-4`: Achievements, sideways phone

Follows `UI44-4`, m1: Codex: Achievements. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI44-4 m1 clean original; (2) catalogue look cut-outs for CO2-3, CO10-3, CO13-5, CO2-2, CO10-2, CO2-1, CO10-1, CO13-1, CO13-3.
- Change: Give each prize preview its own catalogue look, so no two rows share a picture; a dye prize shows the knight in that dye plus a small swatch chip. Change the progress and header from `3 / 80` and `0/9` to `3 of 80` and `0 of 9`. Task lines at 13 pt, progress and reward at 14 pt; back arrow and each row at 144 px tall.
- Keep: Task words, rows, icons, frame, colours.
- Test: For every pair of rows the previews differ (a viewer given the nine reward codes matches each preview to its code, 9 of 9); each dye row has a swatch chip in the same colour as the knight's cloth; no `/` in any count; task lines cap >=27.3 px (13 pt); progress and reward cap >=29.4 px (14 pt); all other text cap >=23.1 px (11 pt), cap height by connected components (`research/round6/tools/cap_height.py`) or dark-row band on gold tabs, on the clean picture scaled to the device width; shape 2.168 (2556x1179), passing between 2.146 and 2.193; every control >=144x144 px on the 2556-wide picture.
- Source: game-plan/SCREENS-menus.md, Layouts by device, Achievements row; game-plan/GAME-PLAN-text.md, menu.achievements keys (count, progress 150/14, reward 312/14) and achievement task keys (300/13)
- Cause and evidence: picture fault. MEASURED clean UI44-4 m1 1100x508 = 2.165 (pass); progress drawn `3 / 80`, header `0/9`; task 11.1 pt and long tasks 10.0 pt (plan 13, fail); progress 11.1 pt and reward 12.2 pt (plan 14, fail); back 163x98 px and rows 102 px tall at 2556 (fail).

## `UI80`, follows `UI45`: Prompts (4 tiles, 9 pictures to draw)

### `UI80-1`, follows `UI45-1`: Prompts, computer

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI45-1`, m2: Prompts: shared Pyre Nova Buy. Way: edit, 1 picture to draw. Device: computer. Drawn after `UI75-1` has passed.

- Pass in: (1) UI45-1 m2 single clean original for modal shell only; (2) UI40-1 m1 Round 6 Weapons parent only; use after its edit/redraw (the Round 6 tile `UI75-1`); (3) WE3-2 Pyre Nova ring cut-out.
- Change: Add the existing no-refund line under the found-weapon note and name the dialog BUY Pyre Nova? from the shared title key. Place this same modal over the dimmed revised Store Weapons parent; use the same dialog over Loadout.
- Keep: UI47-1 dark iron and wax shell, Pyre Nova fire ring and coin 400, Save B wallet 4,825, both Cancel and Buy, and the found-weapon note.
- Test: Use the 1920×1080 device box; check 11 logical px minimum type (larger keyed sizes win) and visible focus. If touch is supported, apply the same 48×48 logical-px target and 8 px gap. Direct readback: BUY Pyre Nova?, coin 400, Adds to card choices on every level. Not a starter., Weapons and looks cannot be refunded., CANCEL and BUY. Compare the Store and UI38 overlays: the exact same dialog copy, ring and coin. On a build verify Cancel returns to the same item at 4,825 and Buy returns to it at 4,425, with Pyre Nova still not a starter.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI45-1 - 1964x525.jpg, m2: the modal has the ring, 400 and the found-weapon note but no no-refund line; its heading is only Pyre Nova.

Change 2 of 2. Follows `UI45-1`, m4: Prompts: Giant Boar lock tip. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI45-1 m4 single clean original for modal shell only; (2) UI41-1 Giant Boar-focused Stable parent only.
- Change: Put Giant Boar as the heading above Beat Castellan Vane and Borderland Keep • Level 10. Keep the Stable parent and size the existing Back action to the touch floor where applicable.
- Keep: Forged padlock, Vane requirement, exact stage, dimmed Stable, no price, and Back only.
- Test: Use the 1920×1080 device box; check 11 logical px minimum type (larger keyed sizes win) and visible focus. If touch is supported, apply the same 48×48 logical-px target and 8 px gap. Read back Giant Boar, Beat Castellan Vane, Borderland Keep • Level 10 and BACK; no Buy or price. On a build, Back restores focus to the Giant Boar tile.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI45-1 - 1964x525.jpg, m4: the lock tip shows the gate and its stage, but the locked mount's name is not inside the dialog.

### `UI80-2`, follows `UI45-2`: Prompts, iPad

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI45-2`, m2: Prompts: shared Pyre Nova Buy. Way: edit, 1 picture to draw. Device: iPad. Drawn after `UI75-2` has passed.

- Pass in: (1) UI45-2 m2 single clean original for modal shell only; (2) UI40-2 m1 Round 6 Weapons parent only; use after its edit/redraw (the Round 6 tile `UI75-2`); (3) WE3-2 Pyre Nova ring cut-out.
- Change: Add the existing no-refund line under the found-weapon note and name the dialog BUY Pyre Nova? from the shared title key. Place this same modal over the dimmed revised Store Weapons parent; use the same dialog over Loadout.
- Keep: UI47-1 dark iron and wax shell, Pyre Nova fire ring and coin 400, Save B wallet 4,825, both Cancel and Buy, and the found-weapon note.
- Test: Use 2048×1536 content, not the surround. Mark each touch rectangle on a separate proof layer; measure at least 96×96 px with 16 px gaps and type at least 22 px nominal or keyed size if larger. Direct readback: BUY Pyre Nova?, coin 400, Adds to card choices on every level. Not a starter., Weapons and looks cannot be refunded., CANCEL and BUY. Compare the Store and UI38 overlays: the exact same dialog copy, ring and coin. On a build verify Cancel returns to the same item at 4,825 and Buy returns to it at 4,425, with Pyre Nova still not a starter.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI45-2 - 1964x616.jpg, m2: the modal has the ring, 400 and the found-weapon note but no no-refund line; its heading is only Pyre Nova.

Change 2 of 2. Follows `UI45-2`, m4: Prompts: Giant Boar lock tip. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI45-2 m4 single clean original for modal shell only; (2) UI41-2 Giant Boar-focused Stable parent only.
- Change: Put Giant Boar as the heading above Beat Castellan Vane and Borderland Keep • Level 10. Keep the Stable parent and size the existing Back action to the touch floor where applicable.
- Keep: Forged padlock, Vane requirement, exact stage, dimmed Stable, no price, and Back only.
- Test: Use 2048×1536 content, not the surround. Mark each touch rectangle on a separate proof layer; measure at least 96×96 px with 16 px gaps and type at least 22 px nominal or keyed size if larger. Read back Giant Boar, Beat Castellan Vane, Borderland Keep • Level 10 and BACK; no Buy or price. On a build, Back restores focus to the Giant Boar tile.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI45-2 - 1964x616.jpg, m4: the lock tip shows the gate and its stage, but the locked mount's name is not inside the dialog.

### `UI80-3`, follows `UI45-3`: Prompts, upright phone

4 changes, 3 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 4. Follows `UI45-3`, m1: Prompts: Abandon this run, upright phone, crop. Way: by code, no picture to draw. Device: upright phone.

- Pass in: UI45-3 m1 clean original (794 by 1981)
- Change: Crop. Cut the picture by code to its central band, y 130 to 1852 of 1981 (794 by 1722, 0.461). The dialog and both its buttons lie inside the band; only the blurred parent screen is cut.
- Keep: The band itself, pixel for pixel: the dialog, its words and both buttons.
- Test: By code: width over height 0.461 within 0.005, and the band y 130 to 1852 unchanged pixel for pixel. A reviewer ticks that no part of the dialog frame, its seal or its buttons lay in the two cut bands. The two buttons stay at least 144 px tall on the picture scaled to 1179 px wide.
- Source: game-plan/LEAD-RULINGS.md, LR125 (the three screen tests) and LR104; references/drafts/round-5/README.md, UI34-3 (the central band of an upright-phone picture)
- Cause and evidence: shape or size. MEASURED by Project Planner, Nov 29, 2026, on the clean original of UI45-3 m1 (794 by 1981, ratio 0.401) with a pixel ruler: the dialog frame lies inside the band y 130 to 1852; CANCEL is about 113 px tall and CONFIRM about 123 px, which is 168 px and 183 px on a 1179 px wide picture. No entry covered this moment.

Change 2 of 4. Follows `UI45-3`, m2: Prompts: shared Pyre Nova Buy. Way: draw again, 1 picture to draw. Device: upright phone. Drawn after `UI75-3` has passed.

- Pass in: (1) UI45-3 m2 single clean original for modal shell only; (2) UI40-3 m1 Round 6 Weapons parent only; use after its edit/redraw (the Round 6 tile `UI75-3`); (3) WE3-2 Pyre Nova ring cut-out.
- Change: Add the existing no-refund line under the found-weapon note and name the dialog BUY Pyre Nova? from the shared title key. Place the same modal over the revised same-device Store Weapons parent on the true uncropped phone canvas; use the same dialog over Loadout. Drawn again, not edited (LR104: a change of shape is never an edit): the Round 5 picture is passed in for its look and its words, and the whole layout is set out again inside the true shape.
- Keep: UI47-1 dark iron and wax shell, Pyre Nova fire ring and coin 400, Save B wallet 4,825, both Cancel and Buy, and the found-weapon note.
- Test: Use 1179×2556 content (0.461±0.005), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Direct readback: BUY Pyre Nova?, coin 400, Adds to card choices on every level. Not a starter., Weapons and looks cannot be refunded., CANCEL and BUY. Compare the Store and UI38 overlays: the exact same dialog copy, ring and coin. On a build verify Cancel returns to the same item at 4,825 and Buy returns to it at 4,425, with Pyre Nova still not a starter.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI45-3 - 1964x682.jpg, m2: the modal has the ring, 400 and the found-weapon note but no no-refund line; its heading is only Pyre Nova.

Change 3 of 4. Follows `UI45-3`, m3: Prompts: Refund upgrades, upright phone, true shape. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: UI45-3 m3 clean original (the look, the dialog and every word)
- Change: Draw the moment again at the true upright-phone shape, 0.461. Every part of the screen that is not background lies inside the frame: the wallet plaque sits wholly inside it at the top right, and the dialog keeps its place and its size. Nothing is added and no word changes.
- Keep: The dialog shell, seal and laurel, its heading, both paragraphs of body text and the two buttons, word for word as drawn; the wallet plaque with its coins and its number as drawn; the blurred forge behind.
- Test: By code: width over height 0.461 within 0.005. A reviewer reads every word against the Round 5 moment: none differs. The wallet plaque is whole, with at least 24 px between it and the picture's top edge on the 1179 px wide picture. Both buttons are at least 144 px tall on the 1179 px wide picture; the smallest text has a cap height of at least 23 px there (`research/round6/tools/cap_height.py`).
- Source: game-plan/LEAD-RULINGS.md, LR125 (the three screen tests) and LR104; references/drafts/round-5/README.md, UI34-3 (the central band of an upright-phone picture)
- Cause and evidence: shape or size. MEASURED by Project Planner, Nov 29, 2026, on the clean original of UI45-3 m3 (794 by 1981, ratio 0.401) with a pixel ruler: the wallet plaque spans about y 75 to 150, across the band line at y 130, so the crop to the true shape would cut it in two. No entry covered this moment.

Change 4 of 4. Follows `UI45-3`, m4: Prompts: Giant Boar lock tip. Way: draw again, 1 picture to draw. Device: upright phone. Drawn after `UI76-3` has passed.

- Pass in: (1) UI45-3 m4 single clean original for modal shell only; (2) UI41-3 m1, the Stable with the Giant Boar in focus, as the parent only: the Round 6 take, drawn again at the true shape (the Round 6 tile `UI76-3`).
- Change: Put Giant Boar as the heading above Beat Castellan Vane and Borderland Keep • Level 10. Keep the Stable parent and size the existing Back action to the touch floor where applicable. Refit the parent art to the true upright canvas without cropping any active control. Drawn again, not edited (LR104: a change of shape is never an edit): the Round 5 picture is passed in for its look and its words, and the whole layout is set out again inside the true shape.
- Keep: Forged padlock, Vane requirement, exact stage, dimmed Stable, no price, and Back only.
- Test: Use 1179×2556 content (0.461±0.005), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Read back Giant Boar, Beat Castellan Vane, Borderland Keep • Level 10 and BACK; no Buy or price. On a build, Back restores focus to the Giant Boar tile.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI45-3 - 1964x682.jpg, m4: the lock tip shows the gate and its stage, but the locked mount's name is not inside the dialog.

### `UI80-4`, follows `UI45-4`: Prompts, sideways phone

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI45-4`, m2: Prompts: shared Pyre Nova Buy. Way: edit, 1 picture to draw. Device: sideways phone. Drawn after `UI75-4` has passed.

- Pass in: (1) UI45-4 m2 single clean original for modal shell only; (2) UI40-4 m1 Round 6 Weapons parent only; use after its edit/redraw (the Round 6 tile `UI75-4`); (3) WE3-2 Pyre Nova ring cut-out.
- Change: Add the existing no-refund line under the found-weapon note and name the dialog BUY Pyre Nova? from the shared title key. Place this same modal over the dimmed revised Store Weapons parent; use the same dialog over Loadout.
- Keep: UI47-1 dark iron and wax shell, Pyre Nova fire ring and coin 400, Save B wallet 4,825, both Cancel and Buy, and the found-weapon note.
- Test: Use 2556×1179 content (2.168, passing between 2.146 and 2.193), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Direct readback: BUY Pyre Nova?, coin 400, Adds to card choices on every level. Not a starter., Weapons and looks cannot be refunded., CANCEL and BUY. Compare the Store and UI38 overlays: the exact same dialog copy, ring and coin. On a build verify Cancel returns to the same item at 4,825 and Buy returns to it at 4,425, with Pyre Nova still not a starter.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI45-4 - 1964x476.jpg, m2: the modal has the ring, 400 and the found-weapon note but no no-refund line; its heading is only Pyre Nova.

Change 2 of 2. Follows `UI45-4`, m4: Prompts: Giant Boar lock tip. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI45-4 m4 single clean original for modal shell only; (2) UI41-4 Giant Boar-focused Stable parent only.
- Change: Put Giant Boar as the heading above Beat Castellan Vane and Borderland Keep • Level 10. Keep the Stable parent and size the existing Back action to the touch floor where applicable.
- Keep: Forged padlock, Vane requirement, exact stage, dimmed Stable, no price, and Back only.
- Test: Use 2556×1179 content (2.168, passing between 2.146 and 2.193), not the surround. On a proof layer measure all touch rectangles ≥144×144 px and gaps ≥24 px; type ≥33 px nominal (about 23 px cap height) or larger keyed size. Read back Giant Boar, Beat Castellan Vane, Borderland Keep • Level 10 and BACK; no Buy or price. On a build, Back restores focus to the Giant Boar tile.
- Source: game-plan/SCREENS-menus.md, Round 6 Store, Loadout and prompts.
- Cause and evidence: picture fault. MEASURED: Rouge lite Game - Round 5 UI45-4 - 1964x476.jpg, m4: the lock tip shows the gate and its stage, but the locked mount's name is not inside the dialog.

## `UI81`, follows `UI46`: Win and ending (4 tiles, 10 pictures to draw)

### `UI81-1`, follows `UI46-1`: Win and ending, computer

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI46-1`, m2: Win and ending: World Map with the fog lifting over the next land. Way: edit, 1 picture to draw. Device: computer.

- Pass in: UI46-1 m2 clean original.
- Change: On the rightmost land plaque of the second row (lower right of the map), change the painted words `DAWNREACH TERRACE` to `HIGHDAWN TERRACE`, on one line, in the same gold capital lettering, cap height and colour, centred where the old words sit. Nothing else in the picture changes.
- Keep: The plaque plate, frame and rivets; its padlock; the `0/10` counter under it; the other seven land plaques with their words (`BORDERLAND KEEP`, `BLACKWOOD WEALD`, `BLIGHTED MIRE`, `SCORCHED WASTES`, `FROSTPEAK PASS`, `ASHEN CITADEL`, `GLOAMING GLADE`) and their counters (Borderland Keep at `10/10` and the other six at `0/10`); the `WORLD MAP` header and the back arrow; the map painting, the fog, the road and the eight flags.
- Test: A reviewer reads the plaque and it reads `HIGHDAWN TERRACE`, letter for letter as row `{land_caps}` in section 2 of `game-plan/GAME-PLAN-text.md` gives it for key `menu.map.land_name`. None of the eight old names is painted anywhere in the picture, in any letter case: `Dawnreach Terrace`, `Sun-Wheel`, `Lady of the Ring`, `Gilded Hob-King`, `Dusk Moth`, `Seraph of the Choir`, `Colossus of the Gate`, `Thurifer`. The new words lie inside the box x 1302 to 1620, y 525 to 562 px on the clean original (the old words plus a margin of 7 to 11 px, inside the plaque frame); outside that box the picture is unchanged, mean absolute difference at most 4 of 255 per channel, measured by script on the two pictures at 1672 by 941 px. The cap height of the new words is at least 6.7 px (the 11 pt text floor: 7.7 px on a 1920 px wide computer picture, scaled to 1672 px) and within 2 px of the old cap height of 20 px.
- Source: game-plan/GAME-PLAN-text.md, key `menu.map.land_name` (text `{land_caps}`) and section 2 Placeholders, row `{land_caps}` (`HIGHDAWN TERRACE`); game-plan/GAME-PLAN-catalogue.md, heading LA8: Highdawn Terrace.
- Cause and evidence: plan change. MEASURED: opened `Rouge lite Game - Round 5 UI46-1_m2 - Clean - 1672x941.webp` at full size and read a crop enlarged 3 times: the gold capitals `DAWNREACH TERRACE` sit at x 1312 to 1610, y 534 to 553 px (cap height 20 px, by a gold-pixel count) on the rightmost land plaque of the second row (lower right of the map), with `0/10` under it.

Change 2 of 2. Follows `UI46-1`, m6: Win and ending: the fully open World Map. Way: edit, 1 picture to draw. Device: computer.

- Pass in: UI46-1 m6 clean original.
- Change: On the rightmost land plaque of the second row (lower right of the map), change the painted words `DAWNREACH TERRACE` to `HIGHDAWN TERRACE`, on one line, in the same gold capital lettering, cap height and colour, centred where the old words sit. Nothing else in the picture changes.
- Keep: The plaque plate, frame and rivets; the `10/10` counter under it; the other seven land plaques with their words (`BORDERLAND KEEP`, `BLACKWOOD WEALD`, `BLIGHTED MIRE`, `SCORCHED WASTES`, `FROSTPEAK PASS`, `ASHEN CITADEL`, `GLOAMING GLADE`) and their counters (all seven at `10/10`); the `WORLD MAP` header and the back arrow; the map painting, the road and the eight flags.
- Test: A reviewer reads the plaque and it reads `HIGHDAWN TERRACE`, letter for letter as row `{land_caps}` in section 2 of `game-plan/GAME-PLAN-text.md` gives it for key `menu.map.land_name`. None of the eight old names is painted anywhere in the picture, in any letter case: `Dawnreach Terrace`, `Sun-Wheel`, `Lady of the Ring`, `Gilded Hob-King`, `Dusk Moth`, `Seraph of the Choir`, `Colossus of the Gate`, `Thurifer`. The new words lie inside the box x 1302 to 1620, y 525 to 562 px on the clean original (the old words plus a margin of 7 to 11 px, inside the plaque frame); outside that box the picture is unchanged, mean absolute difference at most 4 of 255 per channel, measured by script on the two pictures at 1672 by 941 px. The cap height of the new words is at least 6.7 px (the 11 pt text floor: 7.7 px on a 1920 px wide computer picture, scaled to 1672 px) and within 2 px of the old cap height of 20 px.
- Source: game-plan/GAME-PLAN-text.md, key `menu.map.land_name` (text `{land_caps}`) and section 2 Placeholders, row `{land_caps}` (`HIGHDAWN TERRACE`); game-plan/GAME-PLAN-catalogue.md, heading LA8: Highdawn Terrace.
- Cause and evidence: plan change. MEASURED: opened `Rouge lite Game - Round 5 UI46-1_m6 - Clean - 1672x941.webp` at full size and read a crop enlarged 3 times: the gold capitals `DAWNREACH TERRACE` sit at x 1312 to 1610, y 534 to 553 px (cap height 20 px, by a gold-pixel count) on the rightmost land plaque of the second row (lower right of the map), with `10/10` under it.

### `UI81-2`, follows `UI46-2`: Win and ending, iPad

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI46-2`, m2: Win and ending: World Map with the fog lifting over the next land. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: UI46-2 m2 clean original.
- Change: On the right land plaque of the bottom row, change the painted words `DAWNREACH TERRACE` to `HIGHDAWN TERRACE`, on one line, in the same gold capital lettering, cap height and colour, centred where the old words sit. Nothing else in the picture changes.
- Keep: The plaque plate, frame and rivets; its padlock; the `0/10` counter under it; the other seven land plaques with their words (`BORDERLAND KEEP`, `BLACKWOOD WEALD`, `BLIGHTED MIRE`, `SCORCHED WASTES`, `FROSTPEAK PASS`, `ASHEN CITADEL`, `GLOAMING GLADE`) and their counters (Borderland Keep at `10/10` and the other six at `0/10`); the `WORLD MAP` header and the back arrow; the map painting, the fog, the road and the eight flags.
- Test: A reviewer reads the plaque and it reads `HIGHDAWN TERRACE`, letter for letter as row `{land_caps}` in section 2 of `game-plan/GAME-PLAN-text.md` gives it for key `menu.map.land_name`. None of the eight old names is painted anywhere in the picture, in any letter case: `Dawnreach Terrace`, `Sun-Wheel`, `Lady of the Ring`, `Gilded Hob-King`, `Dusk Moth`, `Seraph of the Choir`, `Colossus of the Gate`, `Thurifer`. The new words lie inside the box x 960 to 1255, y 746 to 779 px on the clean original (the old words plus a margin of 7 to 11 px, inside the plaque frame); outside that box the picture is unchanged, mean absolute difference at most 4 of 255 per channel, measured by script on the two pictures at 1448 by 1086 px. The cap height of the new words is at least 10.9 px (the 11 pt text floor: 15.4 px on a 2048 px wide iPad picture, scaled to 1448 px) and within 2 px of the old cap height of 18 px.
- Source: game-plan/GAME-PLAN-text.md, key `menu.map.land_name` (text `{land_caps}`) and section 2 Placeholders, row `{land_caps}` (`HIGHDAWN TERRACE`); game-plan/GAME-PLAN-catalogue.md, heading LA8: Highdawn Terrace.
- Cause and evidence: plan change. MEASURED: opened `Rouge lite Game - Round 5 UI46-2_m2 - Clean - 1448x1086.webp` at full size and read a crop enlarged 3 times: the gold capitals `DAWNREACH TERRACE` sit at x 970 to 1245, y 754 to 771 px (cap height 18 px, by a gold-pixel count) on the right land plaque of the bottom row, with `0/10` under it.

Change 2 of 2. Follows `UI46-2`, m6: Win and ending: the fully open World Map. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: UI46-2 m6 clean original.
- Change: On the right land plaque of the bottom row, change the painted words `DAWNREACH TERRACE` to `HIGHDAWN TERRACE`, on one line, in the same gold capital lettering, cap height and colour, centred where the old words sit. Nothing else in the picture changes.
- Keep: The plaque plate, frame and rivets; the `10/10` counter under it; the other seven land plaques with their words (`BORDERLAND KEEP`, `BLACKWOOD WEALD`, `BLIGHTED MIRE`, `SCORCHED WASTES`, `FROSTPEAK PASS`, `ASHEN CITADEL`, `GLOAMING GLADE`) and their counters (all seven at `10/10`); the `WORLD MAP` header and the back arrow; the map painting, the road and the eight flags.
- Test: A reviewer reads the plaque and it reads `HIGHDAWN TERRACE`, letter for letter as row `{land_caps}` in section 2 of `game-plan/GAME-PLAN-text.md` gives it for key `menu.map.land_name`. None of the eight old names is painted anywhere in the picture, in any letter case: `Dawnreach Terrace`, `Sun-Wheel`, `Lady of the Ring`, `Gilded Hob-King`, `Dusk Moth`, `Seraph of the Choir`, `Colossus of the Gate`, `Thurifer`. The new words lie inside the box x 960 to 1255, y 746 to 779 px on the clean original (the old words plus a margin of 7 to 11 px, inside the plaque frame); outside that box the picture is unchanged, mean absolute difference at most 4 of 255 per channel, measured by script on the two pictures at 1448 by 1086 px. The cap height of the new words is at least 10.9 px (the 11 pt text floor: 15.4 px on a 2048 px wide iPad picture, scaled to 1448 px) and within 2 px of the old cap height of 18 px.
- Source: game-plan/GAME-PLAN-text.md, key `menu.map.land_name` (text `{land_caps}`) and section 2 Placeholders, row `{land_caps}` (`HIGHDAWN TERRACE`); game-plan/GAME-PLAN-catalogue.md, heading LA8: Highdawn Terrace.
- Cause and evidence: plan change. MEASURED: opened `Rouge lite Game - Round 5 UI46-2_m6 - Clean - 1448x1086.webp` at full size and read a crop enlarged 3 times: the gold capitals `DAWNREACH TERRACE` sit at x 970 to 1244, y 754 to 771 px (cap height 18 px, by a gold-pixel count) on the right land plaque of the bottom row, with `10/10` under it.

### `UI81-3`, follows `UI46-3`: Win and ending, upright phone

4 changes, 4 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 4. Follows `UI46-3`, m1: Win and ending: Mount won, Giant Boar, upright phone, true shape. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: UI46-3 m1 clean original (the look, the painting and every word)
- Change: Draw the moment again at the true upright-phone shape, 0.461, with the panel frame, the Back arrow, the heading, the painting, the mount's name and the button all inside it. The Back arrow's frame grows to the touch floor. Nothing is added and no word changes.
- Keep: The panel frame with its rivets, the seal and laurel, the heading `MOUNT WON`, the painting of the knight on the mount as drawn, the name `GIANT BOAR` and the button `CONTINUE`, word for word; the order of the parts from top to bottom.
- Test: By code: width over height 0.461 within 0.005. The Back arrow's drawn frame and the `CONTINUE` button are each at least 144 by 144 px on the 1179 px wide picture. A reviewer reads `MOUNT WON`, `GIANT BOAR` and `CONTINUE` and ticks that the panel frame is whole on all four sides and that the knight and the mount are the same as in the Round 5 moment.
- Source: game-plan/LEAD-RULINGS.md, LR125 (the three screen tests) and LR104; references/drafts/round-5/README.md, UI34-3 (the central band of an upright-phone picture)
- Cause and evidence: shape or size. MEASURED by Project Planner, Nov 29, 2026, on the clean original of UI46-3 m1 (794 by 1981, ratio 0.401) with a pixel ruler: the panel frame runs from the top edge to the bottom edge, and the Back arrow's frame spans about x 55 to 187 and y 58 to 148 (132 by 90 px, which is 196 by 134 px on a 1179 px wide picture, under the 144 px floor) and lies partly in the top band a crop would cut. No entry covered this moment.

Change 2 of 4. Follows `UI46-3`, m2: Win and ending: World Map with the fog lifting over the next land. Way: edit, 1 picture to draw. Device: upright phone.

- Pass in: UI46-3 m2 clean original.
- Change: On the eighth and lowest land plaque, change the painted words `DAWNREACH TERRACE` to `HIGHDAWN TERRACE`, on one line, in the same gold capital lettering, cap height and colour, centred where the old words sit. Nothing else in the picture changes.
- Keep: The plaque plate, frame and rivets; its padlock; the `0/10` counter under it; the other seven land plaques with their words (`BORDERLAND KEEP`, `BLACKWOOD WEALD`, `BLIGHTED MIRE`, `SCORCHED WASTES`, `FROSTPEAK PASS`, `ASHEN CITADEL`, `GLOAMING GLADE`) and their counters (Borderland Keep at `10/10` and the other six at `0/10`); the `WORLD MAP` header and the back arrow; the map painting, the fog, the road and the eight flags.
- Test: A reviewer reads the plaque and it reads `HIGHDAWN TERRACE`, letter for letter as row `{land_caps}` in section 2 of `game-plan/GAME-PLAN-text.md` gives it for key `menu.map.land_name`. None of the eight old names is painted anywhere in the picture, in any letter case: `Dawnreach Terrace`, `Sun-Wheel`, `Lady of the Ring`, `Gilded Hob-King`, `Dusk Moth`, `Seraph of the Choir`, `Colossus of the Gate`, `Thurifer`. The new words lie inside the box x 453 to 757, y 1582 to 1615 px on the clean original (the old words plus a margin of 7 to 11 px, inside the plaque frame); outside that box the picture is unchanged, mean absolute difference at most 4 of 255 per channel, measured by script on the two pictures at 852 by 1846 px. The cap height of the new words is at least 16.6 px (the 11 pt text floor: 23 px on a 1179 px wide phone picture, scaled to 852 px) and within 2 px of the old cap height of 19 px.
- Source: game-plan/GAME-PLAN-text.md, key `menu.map.land_name` (text `{land_caps}`) and section 2 Placeholders, row `{land_caps}` (`HIGHDAWN TERRACE`); game-plan/GAME-PLAN-catalogue.md, heading LA8: Highdawn Terrace.
- Cause and evidence: plan change. MEASURED: opened `Rouge lite Game - Round 5 UI46-3_m2 - Clean - 852x1846.webp` at full size and read a crop enlarged 3 times: the gold capitals `DAWNREACH TERRACE` sit at x 460 to 748, y 1590 to 1608 px (cap height 19 px, by a gold-pixel count) on the eighth and lowest land plaque, with `0/10` under it.

Change 3 of 4. Follows `UI46-3`, m3: Win and ending: Mount won, Gryphon, upright phone, true shape. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: UI46-3 m3 clean original (the look, the painting and every word)
- Change: Draw the moment again at the true upright-phone shape, 0.461, with the panel frame, the Back arrow, the heading, the painting, the mount's name and the button all inside it. The Back arrow's frame grows to the touch floor. Nothing is added and no word changes.
- Keep: The panel frame with its rivets, the seal and laurel, the heading `MOUNT WON`, the painting of the knight on the mount as drawn, the name `GRYPHON` and the button `CONTINUE`, word for word; the order of the parts from top to bottom.
- Test: By code: width over height 0.461 within 0.005. The Back arrow's drawn frame and the `CONTINUE` button are each at least 144 by 144 px on the 1179 px wide picture. A reviewer reads `MOUNT WON`, `GRYPHON` and `CONTINUE` and ticks that the panel frame is whole on all four sides and that the knight and the mount are the same as in the Round 5 moment.
- Source: game-plan/LEAD-RULINGS.md, LR125 (the three screen tests) and LR104; references/drafts/round-5/README.md, UI34-3 (the central band of an upright-phone picture)
- Cause and evidence: shape or size. MEASURED by Project Planner, Nov 29, 2026, on the clean original of UI46-3 m3 (794 by 1981, ratio 0.401) by eye beside moment 1: the same panel, running edge to edge, with the Back arrow in the top band; the arrow was measured on moment 1. No entry covered this moment.

Change 4 of 4. Follows `UI46-3`, m6: Win and ending: the fully open World Map. Way: edit, 1 picture to draw. Device: upright phone.

- Pass in: UI46-3 m6 clean original.
- Change: On the eighth and lowest land plaque, change the painted words `DAWNREACH TERRACE` to `HIGHDAWN TERRACE`, on one line, in the same gold capital lettering, cap height and colour, centred where the old words sit. Nothing else in the picture changes.
- Keep: The plaque plate, frame and rivets; the `10/10` counter under it; the other seven land plaques with their words (`BORDERLAND KEEP`, `BLACKWOOD WEALD`, `BLIGHTED MIRE`, `SCORCHED WASTES`, `FROSTPEAK PASS`, `ASHEN CITADEL`, `GLOAMING GLADE`) and their counters (all seven at `10/10`); the `WORLD MAP` header and the back arrow; the map painting, the road and the eight flags.
- Test: A reviewer reads the plaque and it reads `HIGHDAWN TERRACE`, letter for letter as row `{land_caps}` in section 2 of `game-plan/GAME-PLAN-text.md` gives it for key `menu.map.land_name`. None of the eight old names is painted anywhere in the picture, in any letter case: `Dawnreach Terrace`, `Sun-Wheel`, `Lady of the Ring`, `Gilded Hob-King`, `Dusk Moth`, `Seraph of the Choir`, `Colossus of the Gate`, `Thurifer`. The new words lie inside the box x 453 to 757, y 1582 to 1615 px on the clean original (the old words plus a margin of 7 to 11 px, inside the plaque frame); outside that box the picture is unchanged, mean absolute difference at most 4 of 255 per channel, measured by script on the two pictures at 852 by 1846 px. The cap height of the new words is at least 16.6 px (the 11 pt text floor: 23 px on a 1179 px wide phone picture, scaled to 852 px) and within 2 px of the old cap height of 19 px.
- Source: game-plan/GAME-PLAN-text.md, key `menu.map.land_name` (text `{land_caps}`) and section 2 Placeholders, row `{land_caps}` (`HIGHDAWN TERRACE`); game-plan/GAME-PLAN-catalogue.md, heading LA8: Highdawn Terrace.
- Cause and evidence: plan change. MEASURED: opened `Rouge lite Game - Round 5 UI46-3_m6 - Clean - 852x1846.webp` at full size and read a crop enlarged 3 times: the gold capitals `DAWNREACH TERRACE` sit at x 460 to 747, y 1590 to 1608 px (cap height 19 px, by a gold-pixel count) on the eighth and lowest land plaque, with `10/10` under it.

### `UI81-4`, follows `UI46-4`: Win and ending, sideways phone

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI46-4`, m2: Win and ending: World Map with the fog lifting over the next land. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: UI46-4 m2 clean original.
- Change: On the rightmost land plaque of the second row, change the painted words `DAWNREACH TERRACE` to `HIGHDAWN TERRACE`, on one line, in the same gold capital lettering, cap height and colour, centred where the old words sit. Nothing else in the picture changes.
- Keep: The plaque plate, frame and rivets; its padlock; the `0/10` counter under it; the other seven land plaques with their words (`BORDERLAND KEEP`, `BLACKWOOD WEALD`, `BLIGHTED MIRE`, `SCORCHED WASTES`, `FROSTPEAK PASS`, `ASHEN CITADEL`, `GLOAMING GLADE`) and their counters (Borderland Keep at `10/10` and the other six at `0/10`); the `WORLD MAP` header and the back arrow; the map painting, the fog, the road and the eight flags.
- Test: A reviewer reads the plaque and it reads `HIGHDAWN TERRACE`, letter for letter as row `{land_caps}` in section 2 of `game-plan/GAME-PLAN-text.md` gives it for key `menu.map.land_name`. None of the eight old names is painted anywhere in the picture, in any letter case: `Dawnreach Terrace`, `Sun-Wheel`, `Lady of the Ring`, `Gilded Hob-King`, `Dusk Moth`, `Seraph of the Choir`, `Colossus of the Gate`, `Thurifer`. The new words lie inside the box x 1523 to 1803, y 466 to 498 px on the clean original (the old words plus a margin of 7 to 11 px, inside the plaque frame); outside that box the picture is unchanged, mean absolute difference at most 4 of 255 per channel, measured by script on the two pictures at 1844 by 853 px. The cap height of the new words is at least 16.6 px (the 11 pt text floor: 23 px on a 2556 px wide sideways phone picture, scaled to 1844 px) and within 2 px of the old cap height of 17 px.
- Source: game-plan/GAME-PLAN-text.md, key `menu.map.land_name` (text `{land_caps}`) and section 2 Placeholders, row `{land_caps}` (`HIGHDAWN TERRACE`); game-plan/GAME-PLAN-catalogue.md, heading LA8: Highdawn Terrace.
- Cause and evidence: plan change. MEASURED: opened `Rouge lite Game - Round 5 UI46-4_m2 - Clean - 1844x853.webp` at full size and read a crop enlarged 3 times: the gold capitals `DAWNREACH TERRACE` sit at x 1533 to 1794, y 474 to 490 px (cap height 17 px, by a gold-pixel count) on the rightmost land plaque of the second row, with `0/10` under it.

Change 2 of 2. Follows `UI46-4`, m6: Win and ending: the fully open World Map. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: UI46-4 m6 clean original.
- Change: On the rightmost land plaque of the second row, change the painted words `DAWNREACH TERRACE` to `HIGHDAWN TERRACE`, on one line, in the same gold capital lettering, cap height and colour, centred where the old words sit. Nothing else in the picture changes.
- Keep: The plaque plate, frame and rivets; the `10/10` counter under it; the other seven land plaques with their words (`BORDERLAND KEEP`, `BLACKWOOD WEALD`, `BLIGHTED MIRE`, `SCORCHED WASTES`, `FROSTPEAK PASS`, `ASHEN CITADEL`, `GLOAMING GLADE`) and their counters (all seven at `10/10`); the `WORLD MAP` header and the back arrow; the map painting, the road and the eight flags.
- Test: A reviewer reads the plaque and it reads `HIGHDAWN TERRACE`, letter for letter as row `{land_caps}` in section 2 of `game-plan/GAME-PLAN-text.md` gives it for key `menu.map.land_name`. None of the eight old names is painted anywhere in the picture, in any letter case: `Dawnreach Terrace`, `Sun-Wheel`, `Lady of the Ring`, `Gilded Hob-King`, `Dusk Moth`, `Seraph of the Choir`, `Colossus of the Gate`, `Thurifer`. The new words lie inside the box x 1517 to 1803, y 466 to 498 px on the clean original (the old words plus a margin of 7 to 11 px, inside the plaque frame); outside that box the picture is unchanged, mean absolute difference at most 4 of 255 per channel, measured by script on the two pictures at 1844 by 853 px. The cap height of the new words is at least 16.6 px (the 11 pt text floor: 23 px on a 2556 px wide sideways phone picture, scaled to 1844 px) and within 2 px of the old cap height of 17 px.
- Source: game-plan/GAME-PLAN-text.md, key `menu.map.land_name` (text `{land_caps}`) and section 2 Placeholders, row `{land_caps}` (`HIGHDAWN TERRACE`); game-plan/GAME-PLAN-catalogue.md, heading LA8: Highdawn Terrace.
- Cause and evidence: plan change. MEASURED: opened `Rouge lite Game - Round 5 UI46-4_m6 - Clean - 1844x853.webp` at full size and read a crop enlarged 3 times: the gold capitals `DAWNREACH TERRACE` sit at x 1527 to 1793, y 474 to 490 px (cap height 17 px, by a gold-pixel count) on the rightmost land plaque of the second row, with `10/10` under it.

## `UI82`, follows `UI48`: Resume panel (2 tiles, 4 pictures to draw)

### `UI82-1`, follows `UI48-3`: Resume panel, upright phone

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI48-3`, m1: Resume Run. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: UI48-3 m1 clean original.
- Change: Redraw at 1179x2556. land and level lines at 16 pt; build-strip captions at 11 pt or more; BACK at 144 px tall.
- Keep: Land card, build strip, warning wording, RESUME and ABANDON.
- Test: land, level and saved-time lines cap >=33.6 px (16 pt); all other text cap >=23.1 px (11 pt), cap height by connected components (`research/round6/tools/cap_height.py`) or dark-row band on gold tabs, on the clean picture scaled to the device width; shape 0.461 (1179x2556) within 0.005; every control >=144x144 px on the 1179-wide picture.
- Source: game-plan/GAME-PLAN-text.md, menu.resume keys (boss_note 312/16/3, land and level 150/16, BACK 90/16); build-strip captions have no key, so the 11 pt floor applies.
- Cause and evidence: shape or size. MEASURED clean UI48-3 m1 1100x2744 = 0.401 (fail); no boss note (not saved in a fight); captions 11.7 pt (floor pass); Level line 15.8 pt (plan 16, fails by 0.4 px cap, inside measuring error); BACK 238x75 px at 1179 (fail)

Change 2 of 2. Follows `UI48-3`, m2: Resume Run. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: UI48-3 m2 clean original.
- Change: Redraw at 1179x2556. Boss note at 16 pt; land and level lines at 16 pt; build-strip captions at 11 pt or more; BACK at 144 px tall.
- Keep: Land card, build strip, warning wording, RESUME and ABANDON.
- Test: boss note cap >=33.6 px (16 pt); land, level and saved-time lines cap >=33.6 px (16 pt); all other text cap >=23.1 px (11 pt), cap height by connected components (`research/round6/tools/cap_height.py`) or dark-row band on gold tabs, on the clean picture scaled to the device width; shape 0.461 (1179x2556) within 0.005; every control >=144x144 px on the 1179-wide picture.
- Source: game-plan/GAME-PLAN-text.md, menu.resume keys (boss_note 312/16/3, land and level 150/16, BACK 90/16); build-strip captions have no key, so the 11 pt floor applies.
- Cause and evidence: shape or size. MEASURED clean UI48-3 m2 1100x2744 = 0.401 (fail); boss note 12.2 pt (plan 16, fail); captions 12.2 to 12.7 pt (floor pass); BACK 214x72 px at 1179 (fail); RESUME and ABANDON about 155 px tall (pass)

### `UI82-2`, follows `UI48-4`: Resume panel, sideways phone

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI48-4`, m1: Resume Run. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: UI48-4 m1 clean original.
- Change: land and level lines at 16 pt; build-strip captions at 11 pt or more; BACK at 144 px tall.
- Keep: Land card, build strip, warning wording, RESUME and ABANDON.
- Test: land, level and saved-time lines cap >=33.6 px (16 pt); all other text cap >=23.1 px (11 pt), cap height by connected components (`research/round6/tools/cap_height.py`) or dark-row band on gold tabs, on the clean picture scaled to the device width; shape 2.168 (2556x1179), passing between 2.146 and 2.193; every control >=144x144 px on the 2556-wide picture.
- Source: game-plan/GAME-PLAN-text.md, menu.resume keys (boss_note 312/16/3, land and level 150/16, BACK 90/16); build-strip captions have no key, so the 11 pt floor applies.
- Cause and evidence: shape or size. MEASURED clean UI48-4 m1 1100x508 = 2.165 (pass); no boss note; weapon captions 10.0 pt (11 floor, fail), relic captions 11.1 pt (pass); BACK 286x88 px at 2556 (fail)

Change 2 of 2. Follows `UI48-4`, m2: Resume Run. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: UI48-4 m2 clean original.
- Change: Boss note at 16 pt; land and level lines at 16 pt; build-strip captions at 11 pt or more; BACK at 144 px tall.
- Keep: Land card, build strip, warning wording, RESUME and ABANDON.
- Test: boss note cap >=33.6 px (16 pt); land, level and saved-time lines cap >=33.6 px (16 pt); all other text cap >=23.1 px (11 pt), cap height by connected components (`research/round6/tools/cap_height.py`) or dark-row band on gold tabs, on the clean picture scaled to the device width; shape 2.168 (2556x1179), passing between 2.146 and 2.193; every control >=144x144 px on the 2556-wide picture.
- Source: game-plan/GAME-PLAN-text.md, menu.resume keys (boss_note 312/16/3, land and level 150/16, BACK 90/16); build-strip captions have no key, so the 11 pt floor applies.
- Cause and evidence: shape or size. MEASURED clean UI48-4 m2 1100x508 = 2.165 (pass); boss note 15.5 pt (plan 16, fail); captions 11.1 pt (floor pass); BACK 279x81 px at 2556 (fail)
