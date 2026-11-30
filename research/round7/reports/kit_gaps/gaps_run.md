# Kit gaps: RUN half

Written by the RUN kit gap reader for Project Planner, 1:30 AM MST, Nov 30, 2026 (`TZ=America/Boise date`).
Checked against the order in `KIT-PARTS.md` and `kit_parts.json` (68 parts, 82 small icons, 9 medals) and the rulings LR-K1 to LR-K9. Plan read at commit `8f1c7ee`.

## The short of it

- Missing parts: **0 new**. Three things need an existing part to cover one more use (section 2).
- Missing icons: **11 new** (5 status, 1 controller lost, 1 chest, 1 heal, 1 hits taken, 2 stat). They fit one more icon picture of twelve.
- The order holds 15 parts and 36 small icons (plus 9 medals) that no RUN line needs. Most belong to MENUS, which I did not read. Two (`stick.ring`, `stick.knob`) are ruled by code (LR-K8) and are still in the order files.
- Seven PROPOSALS for the lead to rule (section 4).

Labels: MEASURED (by me, on the file named), STATED (file and line), UNKNOWN, PROPOSAL (mine).

## 1. Missing icons

| # | Missing thing | Plan file and line | What it is | Could an existing icon serve | PROPOSAL |
|---|---|---|---|---|---|
| 1 | Bleed status icon | STATED `GAME-PLAN-systems.md` 172, 181, 555 | A falling drop. Shows in a short row above a foe and under the boss bar. | Steel element icon, poorly: the plan names its own shape | New icon |
| 2 | Burn status icon | STATED systems 173, 181, 555 | A flame | Fire element icon, poorly | New icon |
| 3 | Chill status icon | STATED systems 174, 181, 555 | A snowflake, with stack pips | Frost element icon, poorly. The stack pips: `pips` dot serves | New icon; pips by the `pips` dot |
| 4 | Shock status icon | STATED systems 175, 181, 555 | A spark | Storm element icon, poorly | New icon |
| 5 | Rot status icon | STATED systems 177, 181, 555 | A cracked spore | Blight element icon, poorly | New icon |
| 6 | Controller lost icon | STATED `SCREENS-run.md` 1103 ("Shows a controller-disconnected icon"); title key `run.ctrl.lost_title`, `GAME-PLAN-text.md` 262 | A game controller with a break or a slash, on the Controller lost panel | No. Input icons hold a left stick, not a whole controller | New icon |
| 7 | Chest mark | STATED SCREENS-run 1238 ("one clean edge arrow with a small chest icon"); marker boxes at 299, 314, 330; also 137, 192; systems 280 | A small closed chest that rides beside the guide arrow at the screen edge | No | New icon |
| 8 | Heal card picture | STATED SCREENS-run 81 (Supplies hand: Heal then Gold); text 139 to 141 | The picture in the art well of the `Heal` fallback card | The Roast Haunch pickup on sheet PA4 (systems 123) if it cuts clean: UNKNOWN, I did not open PA4. Health stat icon, if drawn large | New icon, drawn like an item icon (see P6) |
| 9 | Hits taken icon | STATED SCREENS-run 731 (Pause run header: time, gold so far, hits taken); text 228 | A dented shield, beside the hourglass, coin and skull on the Pause header | No | New icon |
| 10 | Critical chance stat icon | STATED SCREENS-run 733; text 237 | Icon for the `Critical chance` row of Pause Stats | No | New icon (see P5) |
| 11 | Chest luck stat icon | STATED SCREENS-run 733; text 238 | Icon for the `Chest luck bonus` row of Pause Stats | No | New icon (see P5) |

MEASURED (by me, on KIT-PARTS.md section 3): none of the eleven is in any icon class of the order. STATED (systems 181): "no status icon is drawn on any sheet so far".

## 2. Parts: nothing new, three wider uses

| Thing the plan needs | Plan file and line | What it is | Existing part that serves | PROPOSAL |
|---|---|---|---|---|
| Edge marker backing for the chest, shrine and elite arrows | STATED SCREENS-run 1238, 299, 314, 330 (87 x 56 px; 54 x 39 pt; 45 x 26 pt) | Small dark backing that holds the guide arrow and the chest mark | None fits whole: `pill.dark` is 28 to 40 high | By code: the same small solid neutral backing the always-on markers use (STATED `GAME-PLAN-settings.md` 133, 72 x 54 px). No new part. Icons on it: `guide arrow` plus the new chest mark |
| `End the run` and `Restart` buttons, "muted crimson/iron warning" | STATED SCREENS-run 1047, 1048; text 250, 255 | The destroying choice on the Leave prompt and the two confirms | `button.danger` (listed for Settings Delete save only) | Use `button.danger`; add these three prompts to its screens. Any muting is a tint by code |
| Chill stack count | STATED systems 174 | Small pips beside the snowflake | `pips` dot | Add this use to `pips` |

Checked and served by the order as it stands (MEASURED by me against the part list): level badge (`seal` + `pill.dark`), `+{n}` waiting count (`bubble.count`), READY (`frame.ready` on phones, text on a gold `badge` elsewhere), `1 of 3` (`pill.dark`), card badges incl. `Held` and `Supplies` (`badge`), element tag (element icon + word), partner line with owned mark (`tick`), pick-mode lines (`ribbon.caption`), Banish confirm (`panel.frame` + two buttons), `Guarded` and `Level clear` (`ribbon.caption` or `pill.dark`), phase tag and twin label (`plate.pointed`), escape bar with gate (`bar.escape.track` + `gate`), Dread and twin bars, chest tiles, evolution choice cards and `Not now`, freed slot (`slot`), Pause tabs (`tab`), Pause rows (`plate.row`, `plate.stat`, `scroll`), Victory banner (`ribbon.red` + `star`), gold box and damage rows (`section.strip`, `plate.row`), Revive and Controller lost panels (`panel.frame`), captions with the input icons, timer flourishes (SCREENS-run 292, 307, 323).

## 3. What the order holds that no RUN line needs

This is "not needed by RUN". I did not read the MENUS plan, so I cannot say MENUS does not need them.

- Needed by no one, by ruling: `stick.ring`, `stick.knob` and picture K25 (LR-K8: by code). MEASURED: both ids are still in `kit_parts.json` and KIT-PARTS.md lines 143, 144, 187.
- Parts no RUN line names (13): `header.bar`, `tooltip`, `chip`, `knob.round`, `toggle.track`, `stepper.plate`, `field.text`, `plaque.land`, `node`, `node.badge`, `path.dash`, `ring.medallion`, `bar.groove.track`. Also the star look of `pips`.
- Button icons no RUN line names (14): refund, turn left, turn right, step left, step right, export, import, delete, reset, credits, abandon, back arrow, close, info.
- Marks no RUN line names (7): padlock, cross, lord crown, boss skull, found mark, chain link, question. The boss, lord and Runner edge marker is mark art (FX13-6, FX14-3), not these.
- Stat icons no RUN line names (3): Healing, Experience gain, Gold gain.
- Menu icons (12) and medals (9).
- Possible doubles, UNKNOWN: the `reroll` button icon and the Extra Reroll stat icon; the `redraw` button icon and the Chest redraw stat icon. One drawing each may do.

## 4. PROPOSALS for the lead to rule

- P1. Status icons are five new icons, not the element icons reused. Why: a card's element says what a weapon is; a mark over a foe says what is on it. The plan names a different shape for each (systems 172 to 177).
- P2. No icon for Smite or Freeze. Why: Smite is "a short burst of rays at the hit" and lasts for the hit only; Freeze is "an ice block over the body" (systems 174, 176). Both are effects on the field.
- P3. Edge marker backing by code, one backing for every edge marker. Why: the player learns one place and shape; the arrow and mark say which kind.
- P4. No shrine mark ordered. Why: the plan names shrine arrows (SCREENS-run 85, 137; systems 589) but no shrine is in the pickup list (systems 119 to 128) and no rule says what one does. UNKNOWN what it would show.
- P5. Pause Stats rows wear an icon, so Critical chance and Chest luck need one each. Why: the order's `plate.stat` is "an icon and a number" for Pause stats, and the other twelve rows have an icon in the order; two bare rows would look broken. If the lead rules words only, drop icons 10 and 11.
- P6. Heal card picture is a new item-style icon; the Gold card uses the `coin stack` icon. Why: PA4 was not opened and may not cut clean; one drawn icon is sure.
- P7. `button.danger` for `End the run` and `Restart`. Why: one look for every choice that throws work away.

## 5. Field art the plan says is not drawn (outside the kit)

- STATED systems 126 and 128: Stillwater Phial and War chest pictures are "to be drawn".
- UNKNOWN: a `purse` (50 gold, SCREENS-run 79) is not in the pickup table (systems 122 lists coin and pouch only).

## 6. What I read and what I did not

- Read line by line: `SCREENS-run.md` 1 to 1355. Long lines were cut at about 1,600 characters on screen, so the tail of some long table rows and paragraphs was not read; a word sweep for `icon`, `arrow`, `marker`, `status` and `seal` over the whole file covers those tails for icons, not for parts. `GAME-PLAN-text.md` sections 2 and 4 to 9 (lines 34 to 300) and the top of sections 12 to 14; I did not read every item, relic and mutation line (they are words, no parts). `GAME-PLAN-systems.md` Pickups (117 to 133), Status effects (166 to 181), card screen (239 to 262), Every screen (536 to 560), Settings (581 to 594), plus a word sweep of the whole file.
- Word sweeps only: `GAME-PLAN-settings.md` 133, `BALANCE-feel.md` 122 to 128, `ENEMIES-elites.md`, `ENEMIES-bosses.md`, `references/ROUND6-marks.md`, `references/SHEETS-PLAN.md`.
- Not read: `SCREENS-menus.md` beyond a sweep. No picture was opened.
