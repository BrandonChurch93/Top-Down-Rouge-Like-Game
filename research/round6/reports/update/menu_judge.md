# menu_judge, Round 6: UI33 Main menu and the screen tests

Mountain Time, Nov 29, 2026. Old names throughout. Labels: MEASURED (how), STATED (where), UNKNOWN, PROPOSAL.

## Decisions

- Four entries, one per UI33 tile, each moment one generator call: 3 edits (UI33-1 computer, UI33-2 iPad, UI33-3 upright phone) and 1 draw again (UI33-4 sideways phone). 16 pictures in total.
- Three rulings: LR123 (B approved, replaces LR15's working-pick status without editing LR15), -2 (no drawn Back on touch shapes), -3 (the three screen tests, 44 pt becomes 48 pt).
- One gap, #14: plan changed. The lead MEASURED that seed 21329 killed its 5:00 boss (BALANCE.md line 705), so moment 3 on every device now uses the End-the-run-before-any-gold fixture (wallet 0, no save, Codex and Stable locked), written into the SCREENS-menus Main menu brief row and the four entries.
- Plan patch: 15 hunks in 5 files, no new files (mkpatch.sh). Files: GAME-PLAN-settings.md, GAME-PLAN-exact-rules.md, SCREENS-menus.md, GAME-PLAN-systems.md, game-plan/README.md.

## What the patch changes

- GAME-PLAN-settings.md: the Text size row and the touch line now say 48 x 48 pt. The Title and Main menu (Layout B) row adds: no Back arrow on Main on touch shapes, Escape and controller B return Main to Title when no detail is open.
- GAME-PLAN-exact-rules.md, I4 table, Main menu row: adds that iPad and phones draw no Back arrow and that the other three routes stay.
- SCREENS-menus.md, row A1: the Apple 44 pt sentence is replaced by the three screen tests, each with its source and how it is measured. Back table row Main menu: notes no drawn Back on touch. Lines 83, 98, 114, 425, 426 and 473: `working` B becomes `approved` B citing LR123.
- GAME-PLAN-systems.md: screen list item 2 and row D47 cite LR123; the `Still Brandon's to decide` line for the menu layout is removed. game-plan/README.md: the same line is removed.

Left alone for the lead, because they also cover the Store (store_judge may patch them): SCREENS-menus.md lines 48, 57, 588 and 600; PLAN.md line 521 (`B is Project Planner's working pick`); references/SHEETS-PLAN.md line 592 (Store). LEAD-RULINGS.md LR15 is not edited.

## How each screen test is measured on a picture

- Shape: picture width divided by height, screen area only (no bezel). Pass is 0.456 to 0.466 upright, 2.163 to 2.173 sideways.
- Touch floor: draw a box around each control's drawn frame (outer edge of the plaque or icon tile). Pass is both sides at least 144 px on a 1179 px wide phone picture, 96 px on a 2048 px wide iPad picture; on other pictures multiply by picture width over 1179 (or 2048).
- Text floor: threshold the light text pixels and take the rows covered by a capital letter (for example T or D). Pass is cap height at least 23 px on a 1179 px wide phone picture, scaled by width; where the plan gives a larger size, that size times 0.7 for cap height.

## Measurements

MEASURED on the UI33-3 clean originals (1100 by 2744 px each), with a 50 px grid and a brightness threshold above 170, plus or minus 1 px. 1100 px = 393 pt, so 1 px = 0.357 pt.

| Item | Pixels | Points | Test |
|---|---|---|---|
| Picture shape | 1100 / 2744 | 0.401 | fail (0.461) |
| m1 bottom row height | 140 | 50 | pass as drawn; at the true shape about 43.5 pt, fail |
| m1 row widths | 295 to 315 | 105 to 113 | pass |
| m3 bottom row height | 125 | 45 | fail |
| Gear, m1 | 114 by 95 | 41 by 34 | fail |
| Back arrow, m1 | 250 by 95 | 89 by 34 | removed by LR124 |
| Lock tip cap height, m3 | 22 (23.6 at 1179 width) | about 11 pt type | at the 11 pt floor; under the plan's 16 pt for notes |

MEASURED in task 1 on the Round 5 tiles (grid overlay): UI33-4 row 17.4 px tall at 1 px = 1.73 pt, so 30 pt; the DUSK KNIGHT title sits beside BACK and the seal and leaves sit apart above the Resume card. No tile shows the NEW badge. The UI33-3 Store shows only the coin; the other shapes show coin, horse head and book. The m2 `Run abandoned. 266 gold kept.` line sits in a button plaque.

Correction: in task 1 I put the UI33-3 lock tips at about 9 pt from a 4 px glyph on the reduced tile. The clean original gives about 11 pt. The fault that stands is against the plan's 16 pt for notes (PROPOSAL reading, below), not the 11 pt floor.

## Pages opened in this task

- [Apple accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility): iOS and iPadOS controls default 44 by 44 pt, minimum 28 by 28 pt.
- [Apple typography](https://developer.apple.com/design/human-interface-guidelines/typography): iOS and iPadOS text default 17 pt, minimum 11 pt.
- [Material 3 structure](https://m3.material.io/foundations/designing/structure): `consider making touch targets at least 48 x 48dp`; `iOS recommends 44 x 44dp targets`; 8 dp between targets.
- [Vampire Survivors main menu](https://vampire.survivors.wiki/w/Main_menu): top row is Poncle Account, Quit, Options; no Back listed.
- [Survivor.io guide, Talk Android](https://www.talkandroid.com/24372-survivor-io-ultimate-game-guide-with-tips-2023/): home screen has avatar and three-line menu at top left, Shop, Equipment, Battle, Stages, Evolve at the bottom; no Back described.

## Checks run

- check_text.py: `ERRORS: none`.
- check_build.py: `PASS: arithmetic and source-row checks only.`
- check_weapons.py: ran to the end, last line `Sum of the six largest estimates: 71 weapon bodies (estimate).`
- check_catalogue.py: did not finish within 60 s or 25 s; no catalogue row was changed. UNKNOWN result.

## The case against

- 48 pt instead of 44: Apple, the iOS platform owner, asks 44 and allows 28; 48 costs room on the upright phone. Answer: 48 meets both pages and the row at 113 by 50 pt already fits three across.
- No Back on touch: an iOS player cannot reach Title from Main by touch. Answer: Title holds only Ride, Resume and the gear, all on Main; if Title ever gains something Main lacks, this ruling must be revisited.
- UI33-3 as an edit: the shape changes from 0.401 to 0.461, which may need a full repaint rather than an edit. Answer: the approved report says change -1 to -3; the painting and parts are right and only the frame proportions move. If the generator cannot refit, the lead should switch it to draw again (same 4 pictures).
- Lock tips at 16 pt: the painter budget gives 16 px to `wrapped prompts and notes` at a 390 CSS px viewport and says to put the lock tip in a full panel; reading the tip as a note is my PROPOSAL. If the lead reads it as a compact label, the floor is 11 pt and the m3 tips pass.
- Computer entry: the computer shape has no touch floor, so its test is yes-or-no checks only.

## UNKNOWNs

- The early-menu fixture is the lead's PROPOSAL until it is numbered in LEAD-RULINGS.md.
- The computer picture's point width is not given in the brief; no point test is set for it.
- check_catalogue.py result.
- UI33-1 and UI33-2 sizes in points were not measured again in this task; the iPad entry's tests are written against the 2048 px picture.
