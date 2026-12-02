# Post-revive (the safety window): the rules in words

Results layout writer, Tue Dec 1, 2026, 10:23 AM MT (clock read); brought up to Part B's first half at 1:36 PM MT and to the close of round 4 on Wed Dec 2, 2026, at 6:51 AM MT (clock read): the pins as fields, the window pictures, the count on the library's stamp 24b (`dk/widgets.py` 10f080cfdd97033f5eb3c7c7d18baaab), the compose tool's release 6 (`compose.py` 81d9ebdc95243f123d00176288e94449) and its kit (`parts/parts.json` 8ada74b6805562dc0dee50dc68a34da3, 246 ids), live at round 4's snapshot of 5:48:58 AM MT, Dec 2 (STATED by the lead); the three md5 MEASURED by me at 5:59 AM MT. Labels: MEASURED (by me, from the layouts in `layouts/post_revive/` unless a line says otherwise), STATED (where), UNKNOWN, PROPOSAL. Sizes are pt of the shape, px on the computer. Every ruling named here is a PROPOSAL of Project Planner.

## What the screen is

The run itself for the 2.0 s after `RISE AGAIN`, with a gold safety aura round the rider. It has no words and no panel of its own. What it holds and does is in `game-plan/SCREENS-run.md`, section `Screen 23 (New): Revive prompt and post-revive safety window`, Moment 2; it has no heading of its own. It was built to Round 5 `UI30-3`, `UI30-4`, `UI30-2`, `UI30-1` moment 2 (upright phone, sideways phone, iPad, computer; crops of captioned strips, so painted sizes are rough). The module is `screens/post_revive.py`.

## Arrangement

On the four shapes alike (computer 1920 by 1080 px, iPad 1024 by 768 pt, sideways phone 852 by 393 pt, upright phone 393 by 852 pt): the HUD and the field are the HUD writer's (`chrome.hud`), laid as in any run; nothing of the prompt is left. The aura is centred on the mount's ground point and reaches 1.5 L to each side, 3 L across, the size of the red ring of FALLEN (MEASURED: its box is 104 by 103.5 pt on the upright phone and 264 by 260 px on the computer). The aura's size is the writer's PROPOSAL, read off the painting and said in the module; it is accepted (P2C-143 (c), sheet item 61). The rider stands at full strength inside the aura. The foes stay where the HUD lays them (the writer's PROPOSAL, said in the module). Health reads 75 / 150 (R35).

At 125% and 150% Text size: the same arrangement on every shape; only the HUD's readouts grow (MEASURED by the count; seen at both sizes on the four shapes in round 3).

The pins (P2C-141 (e), P2C-151 (c); the form of `SCHEMA.md` sections 1 and 2.1). This is the run itself, shown over the live field: the layout says `"over_field": true`, and each top-level piece that is not ground carries its `pin`. As built:

| Piece | Pin | Why |
|---|---|---|
| The field: its tiles, the rider and its mount bar, the foes | none: the ground (marked `bleed`, the whole window) | The play field fills the whole window (P2C-141 (e)); the rider stands at its middle |
| The gold safety aura | none: it is laid inside the field's own group, last, over the rider and the foes, so it is ground with the field | It lies on the rider, round the mount's ground point. P2C-161 (b) names `the field and what stands on it` as ground, and P2C-170 (b) (2) gives a small piece of the field the ground's transform: laid in the field's group it takes that transform on every window and keeps its place and its size against the rider. (The first half's table said `centre`; a pin moves a piece by the block's scale and the field by the window's, so the aura would leave the rider on a window whose two scales differ.) |
| The HUD's pieces (experience bar, health, level, clock, gold, kills, slots, Pause) | the HUD writer's pins, written by `dk/hud.py` on each piece: `span_top`, `top_left`, `top`, `top_right` | A layout that includes another takes the included one's pins (P2C-151 (c)); the table is in `out/hud/look/RULES.md`, section `Arrangement` (LR492) |

The window pictures (P2C-170 (b), LR492's pins): drawn by me on Dec 1, 5:58 to 6:01 PM MT, before stamp 23, with the prompt's (16 together). The HUD stood inside the insets and the aura round the rider on each; `notes` empty. No fault seen. The pictures were scratch and are not kept.

MEASURED on the four layouts: nothing but the field lies outside the design box.

## Rulings that hold

1. R35 (LR368): the picture uses a save with Health at rank 5 and Revive owned: the rise shows 75 / 150; clock, level, gold and kills are a dash with the LR102 label until a trace is read. R35's dashes and the HUD's `05:00` both hold, each on its own screen: R35 speaks of the results panel, and the HUD shows its start value (P2C-143 (c), sheet item 60).
2. The plan's own figures stand: the safety window lasts 2.0 s (`revive_safety_s = 2.0`, LR34), at 50% health (`revive_health = 0.50`).
3. P2C-143 (c), sheet item 61: the aura 3 L across is accepted (the picture named there: `out/post_revive/look/post_revive_safety_upright_phone.jpg`).
4. P2C-141 (e) with P2C-151 (c) and P2C-170 (b): the layout lies over the live field and says `over_field`; the pins are the table under `Arrangement`; the NOTE `pin missing` is on no layout. P2C-161 (b) with P2C-170 (d): `bleed` stands on the field alone, the aura in it. P2C-186 (a): the counts are under `Moments and counts`. P2C-186 (b), P2C-188 (b): the screen has no window that scrolls and no overlay; the whole HUD is drawn.
5. P2C-147 (i), (j), P2C-153 (a), (b): the screen lays no icon, list, tag or button of its own; the HUD's are the HUD writer's. P2C-147 (p): the aura's note says that no kit piece is ordered.
6. Stamp 24: the HUD's slot gaps stand on whole points (`dk/hud.py` 07dd23a6a263f718ff87218ea592490c, STATED by the lead, 3:06 AM MT). The window draws the HUD as it is; `screens/post_revive.py` is not changed since round 3.

## Moments and counts

- Moments: one, `post_revive_safety`, on the four shapes. 4 layouts.
- The count of the first half, MEASURED by me, Dec 1, 1:30 to 1:33 PM MT, built in memory at 100%, 125% and 150% (4 layouts at each size), no picture: 0 warnings, the lint exit 0, the longest values exit 0, 0 misses at every size. The library counted on: its `README.md` names the stamp of 12:16 PM MT (the seventeenth, live since 12:17 PM MT as the lead's Part B task states).
- The last count, on the library's stamp 24b (`dk/widgets.py` 10f080cfdd97033f5eb3c7c7d18baaab), the compose tool's release 6 (`compose.py` 81d9ebdc95243f123d00176288e94449) and its kit (`parts/parts.json` 8ada74b6805562dc0dee50dc68a34da3, 246 ids), live at round 4's snapshot of 5:48:58 AM MT, Dec 2 (STATED by the lead); the three md5 MEASURED by me at 5:59 AM MT. Counted without render, MEASURED by me, Dec 2, 5:59 to 6:00 AM MT (clock read), on the module as the snapshot took it (`screens/post_revive.py` 6fa87446be1fea296075a4d7f8697bea): 4 layouts at each of 100%, 125% and 150%, 0 warnings, the lint exit 0, the longest values exit 0, 0 `MISS`. The layouts are byte for byte those of my count of 5:01 to 5:15 AM MT on stamp 24a (`research/round7/reports/results_layout_writer/R4-READY.md`). Drawn: Round 4: the farm drew 4 pictures of this screen at each of 100%, 125% and 150% from the snapshot (STATED by the lead, 6:27 AM MT, Dec 2: `out/post_revive/<moment>_<shape>.webp`, with `_t125` and `_t150`). MEASURED by me, 6:48 AM MT: each of the 12 measures files says `PASS`, and the layouts the farm drew from (`research/round7/lead/farm/r4/layouts/`) are those of my count but for one key, `x`, that only the count in memory writes. Read by me, every picture, between 6:29 and 6:46 AM MT (the file times of my first and last sheet), on sheets under `/tmp` at 1 px a pt for the phones, 0.8 for the iPad and 0.57 for the computer, with closer cuts of the places named under `## Known items`; the sheets are deleted. Nothing was drawn on this machine since the snapshot. Before it: round 3's pictures, the farm's, read by me on Dec 2, 1:57 to 2:15 AM MT. The layouts in `layouts/post_revive/` are those of this state at 100%.
- What the eyes found. Round 3 (read by me Dec 2, 1:57 to 2:15 AM MT; `research/round7/reports/results_layout_writer/R3-READ.md`): nothing wrong seen on the four shapes at the three sizes. Round 4 (12 pictures, read 6:29 to 6:46 AM MT, Dec 2): no fault. The pictures at 125% and 150% show the HUD at the sizes of 100%; the HUD's pieces are the HUD's (LR492).

## Stand-ins

Two remain (P2C-147 (p): each names its part, or says that none is ordered).

| What | Where | What stands in | Ends with | Ruling |
|---|---|---|---|---|
| The gold safety aura: its strength and the painted effect itself (flames, sparks, the ring's soft edge; `DIFF.md` S1 and T1) | Every shape | By code: a thin gold ring on the ground, a glow at its rim and a pale arch of light over the rider; about a third of the painted strength, by eye. No kit piece is ordered | Art owed, not kit (the last list of `lead/kit-redraw/KIT-REDRAW-ORDER.md`: the fallen rider and the aura (revive)) | P2C-143 (c), sheet item 61 (the size) |
| The field and the HUD's plates | Every shape | Tiles of the Round 5 field with eight large foes; the HUD as the HUD writer built it, with `slot.hud` of kit load 2 (seen in the pictures) | Art owed, not kit (the HUD's field); the HUD's pieces are the HUD writer's (LR492) | R35 |

## Open

None of Brandon's. The aura's size is accepted (sheet item 61). Its strength and the foes' places stay the writer's PROPOSALS, said in the module.

## Plan facts replaced

`LR499-03` (the pointer line, shared with the revive prompt).

## Known items

None.
