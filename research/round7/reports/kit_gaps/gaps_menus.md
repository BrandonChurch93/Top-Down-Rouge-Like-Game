# Kit gaps: MENUS half

Reader: `/root/kit_gap_reader_menus`. Written Mon Nov 30 2026, 1:31 AM Mountain Time.
Order read: `dk_compose/kit/KIT-PARTS.md` and `kit_parts.json` as they stood at 1:22 AM (68 parts, 91 icons).
Short paths: `SCREENS` = `tdr_r6/game-plan/SCREENS-menus.md`; `SETTINGS` = `tdr_r6/game-plan/GAME-PLAN-settings.md`; `TEXT` = `tdr_r6/game-plan/GAME-PLAN-text.md`; `ORDER` = `dk_compose/kit/KIT-PARTS.md`; `ROWS` = `dk_decisions/round7/rulings_drafter_screens/rows.md`.

## Short answer

- MEASURED by me, reading every line of SCREENS (626 lines), SETTINGS (305 lines) and TEXT lines 302 to 652 against the order: no menu screen needs a wholly new kind of painted part. Almost every drawn thing is in the order or is made by code under LR-K2, LR-K5, LR-K6, LR-K7, LR-K8.
- Truly missing or wrong: 3 part matters (one conflict, one size, one shape) and 2 icon matters (one swap, one small add). Table 1.
- Things the order should name so the composer does not guess (served by an existing part or by code): 9. Table 2.
- Held by the order but asked by no menus line: 7. Table 3.
- The Settings counts in the order match the plan. MEASURED by me on SETTINGS lines 28 to 59: 8 sliders, 10 on-off toggles, 12 choice rows.

## Table 1. Truly missing or wrong

| # | Kind | Plan file and line | What it is | Could an existing part or icon serve | PROPOSAL |
|---|---|---|---|---|---|
| M1 | Part, conflict | ROWS line 4 (LR-U4); ORDER line 56 and line 172 (K10) | The Delete save plate. STATED LR-U4: fill `#CC2C16`, "set by code (LR229 (5)) and is not asked of the generator"; the orange fills on four Round 6 Delete pictures are named a fault. The order paints `button.danger` with an "orange-red face". | Yes: `button.iron` (same nine-slice, same 52 pt height). | By code. Drop the painted orange-red face from K10. Make `button.danger` the `button.iron` piece with its face recoloured inside its mask to `#CC2C16` and a white label. If the lead wants its own outline, paint it neutral grey and still set the colour by code. Why: a painted red cannot hold the hue test of LR-U4. |
| M2 | Part, size | SCREENS line 14, line 530; TEXT lines 355 to 357; SETTINGS line 248; ORDER line 107 | The storage banner: `menu.save.cannot_save` (room 312/16/2, so up to two lines at 16 pt) plus two small buttons, `menu.save.retry` and `menu.save.export_btn` (132 pt each; `button.small` is 36 drawn, 48 touch). It stays up, it is not a passing notice. The order gives it `ribbon.caption`, 36 to 64 pt high on the upright phone. | Partly. On 361 pt width two 132 pt buttons leave 73 pt for the words, so the words must sit above the buttons: about 40 pt of text plus 48 pt of buttons plus edges is about 104 to 112 pt. MEASURED by my sum, not on a picture. `banner.danger` cannot serve: its colour is kept for danger. | Change, no new paint. Either let `ribbon.caption` stretch to 112 pt high on the phone (its cut must then be nine-slice with plain top and bottom edges, not a ribbon with tails), or name the banner in ORDER 1b as `plate.row` (nine-slice, 361 wide) + `warning` icon + two `button.small`. I favour `plate.row`: it already stretches both ways. The same build serves the extra-tab notice with `Take over`. |
| M3 | Part, shape | SCREENS lines 139 to 141 ("three gold squares and one dark square"), line 478 ("ten five-square training rows"); ORDER line 78 | The rank marks on the ten Upgrades rows. The plan says squares. `pips` paints diamond, star and dot only, and lists "Upgrades rows" as a user. | Yes if the lead rules it: the diamond pip. | Lead to rule. My choice for the player: use the diamond pip on Upgrades too, so a rank looks the same on a card, in the HUD and in the shop; no new paint. If the squares stay, add `pips` square filled and square empty to K15 (two pieces, 180 x 180). |
| M4 | Icon, swap | TEXT line 488 (`menu.loadout.outfitter`, "Route to the Outfitter"); SCREENS lines 481, 486; SCREENS lines 477, 519 (Main doors: Level Select, Upgrades, Store, Stable, Codex); ORDER line 246 | A mark for the Outfitter route on the Loadout. The order's six "door" icons hold a Loadout door, but Main has no Loadout door: Loadout opens from the level panel. | No icon in the list reads as "change your look". | Swap the Loadout door icon for an Outfitter icon (an armour stand). Menu icons stay at 12. LR-K7 keeps the word `OUTFITTER` as the label; the icon is the small mark beside it. |
| M5 | Icon, add | SCREENS line 540 (tappable list holds "plinth turns or preview"), line 541 ("compact inspect preview y 228 to 400"), line 501 | A mark that says the small Store preview on the upright phone opens larger. | No. `info` says "read more", not "see larger". | One new icon, "expand" (two corner arrows), in the button icon set. Low need: if the lead rules the compact preview does not open, drop this row. Why: a picture that can be tapped should show it. |

## Table 2. Not in the order by name, but served. PROPOSAL: name each in ORDER section 1b

| # | Plan file and line | What it is | What serves | PROPOSAL |
|---|---|---|---|---|
| S1 | SCREENS line 505; `LEAD-RULINGS.md` line 193 (LR136) | The dye swatch chip on an Achievements row. The dyes are not flat colours (STATED `GAME-PLAN-catalogue.md` lines 78 to 81: quartered, verdigris, Damascus, hammered). | `node.badge` (round plate, 18 to 30) as the rim, with a round crop of the dye's own picture (CO3, CO4, CO11, CO12) set inside by code. | By code from an existing part. Add "Achievements" to the users of `node.badge`. |
| S2 | SCREENS line 501 and line 541 ("Buy in a fixed bottom safe-area dock"; name and status in the fixed lower area) | The bottom dock on the upright Store, and the fixed `RIDE OUT` / Equip strip on the upright Loadout (line 500, by ROWS line 18). | `header.bar` (three-slice, 393 wide) turned upside down by code, over `floor.iron`. | By code. No paint. |
| S3 | ROWS line 18 (LR-U19: "A closed picker is a one-line row that names what is equipped"); SETTINGS line 234 (Remap keys row) | A "this row opens" mark at the right end of a row. | Icon `step right`; turned a quarter by code for "opens downward". | Reuse. Say so in the icon notes. |
| S4 | KIT-RULINGS LR-K5; SETTINGS line 185 | The backing under the key legend on the computer. | `pill.dark` per prompt, or a dark strip by code. | By code or `pill.dark`. No paint. |
| S5 | SETTINGS line 234 ("primary and secondary key slots") | An empty key slot in Remap keys. | `key.square` dimmed by code with a dash; the order already has a "listening" state by code (ORDER line 156). | By code. Add "empty" to the by-code states of `key.square` and `key.wide`. |
| S6 | ROWS line 11 (LR-U12 (c): "an empty slot is a faint empty ring of the same size"); ORDER line 119 | The empty slot on the Resume card. The ruling says a faint ring; the painted `slot` is a dark square. | A ring by code, or `slot` at low opacity. | Lead to rule. My choice: `slot` at low opacity, so the Resume card and the Pause tray look alike; it changes the word "ring" in LR-U12 (c) to "slot". |
| S7 | SCREENS line 226 (entry portrait), line 254 (lord phase pictures) | A frame round a large Codex picture. | `card.frame.dark` (nine-slice, hollow, any size). | Reuse. Add "Codex entry portrait" to its uses. |
| S8 | SCREENS line 230 ("separated by gold rules") | Upright rules between the three class words in a Bestiary footer. | A 1 pt gold line by code. `divider` is drawn to lie flat. | By code. |
| S9 | SCREENS line 189, line 480; TEXT line 530 (`menu.codex.unmet`, "Dark shape") | The dark found-weapon shape on a level seal, and the dark shapes of things not yet met in Armoury and Bestiary. | `node.badge` + the weapon's own icon darkened by code; Codex tiles darken the creature's own art by code. | By code. This is why the `question` mark has no user (Table 3). |

Also checked and found in the order, no action: Best-lord bar (TEXT line 389: `bar.boss.track` + `bar.fill.red` + `bar.boss.notch`); `View victory` quiet link (SCREENS line 477: `button.small` iron); coin balance (`pill.dark` + coin); NEW badge (`badge` gold); land jump chips (`chip`); tabs (`tab`); Resume card (lead card frame, ORDER line 117); turn arrows on the plinth (icons `turn left`, `turn right`); map seals, checks, locks, crown, route (`node`, `node.badge`, `path.dash`, `plaque.land`); knight marker and fog (art, ORDER line 258); slider, toggle, stepper, text field for the save code (`field.text`), scroll bar; the six Settings group icons; padlock; medals.

## Table 3. In the order, asked by no menus line

| # | Order item | Why no line needs it | PROPOSAL |
|---|---|---|---|
| U1 | `button.danger` painted face (ORDER line 56, K10) | LR-U4 says the fill is by code and not asked of the generator. See M1. | Do not paint it. |
| U2 | `stick.ring` and `stick.knob` (ORDER lines 143, 144; picture K25, line 187) | LR-K1 (8) and LR-K8: by code; K25 is dropped. Not a menus part, but still in the order and in the count of 68. | Remove both and K25. The count falls to 66. |
| U3 | Menu icon "Loadout" door (ORDER line 246) | Main has five doors (SCREENS lines 477, 519). | Swap for Outfitter. See M4. |
| U4 | `bubble.count` on "Main menu" (ORDER line 100) | No menus line puts a count on Main. STATED SCREENS line 72: no mail, events or account badge is added; the one mark there is the NEW badge. | Strike "Main menu" from its users. The part stays for the run screens. |
| U5 | `ribbon.red` for "Title (if used), Credits" (ORDER line 106) | No menus line asks for a red ribbon on Title or Credits. Victory is the run reader's to check. | Strike those two users. |
| U6 | Mark `question` (ORDER line 245) | The plan shows unmet things as dark shapes (TEXT line 530; SCREENS lines 219, 254), not a question mark. UNKNOWN whether the run half uses it. | Drop unless the run reader finds a line. |
| U7 | Button icons `export`, `import`, `delete`, `retry`, `reset`, `credits`, `abandon` (seven) | The plan names these only as worded buttons and rows (SCREENS line 530; TEXT lines 355 to 357). Under LR-K7 words are the label and icons are a choice. | Lead to rule: keep as optional marks, or drop the seven and save about a quarter of the button icon picture. My choice: keep `delete` and `export` only (the two that act on the save), drop five. |

## Seen in passing (not kit; for the lead)

- STATED ROWS line 21 (LR-U22): "No button carries a second line of text inside its plate". STATED SCREENS line 109 and line 477: the Main `LEVEL SELECT` button carries a second line (`menu.main.land_line`). The order's two-line `button.gold` follows the plan. One of the two needs a word from the lead; PROPOSAL: LR-U22 is about the Defeat hint only, and the Main land line stays.
- STATED SCREENS line 504: the Bestiary land jump row is `menu.codex.filter_all` then the land names, on every device. That is nine chips. On a 361 pt row they do not fit side by side (PROPOSAL from my sum: nine chips at 61 pt or more is 549 pt). The row must scroll sideways or wrap to two lines: a layout matter, no new part.
- ROWS line 11 (LR-U12 (b)) says the NEW badge reference is UI10-3 "until a kit part exists". The gold `badge` is that part.

## What I read

`COMMON.md`, `KIT-GAPS.md`, `KIT-RULINGS.md` (whole), `KIT-PARTS.md` and `kit_parts.json` (whole), SCREENS (whole), SETTINGS (whole), TEXT lines 302 to 652 (every `menu.` key), ROWS LR-U1 to LR-U23, `GAME-PLAN-catalogue.md` lines 60 to 125. I opened no pictures: sizes above that are not quoted from a file are my sums and are marked so.
