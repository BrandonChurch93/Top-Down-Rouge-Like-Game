# Revive prompt (FALLEN): the rules in words

Results layout writer, Tue Dec 1, 2026, 10:22 AM MT (clock read); brought up to Part B's first half at 1:36 PM MT and to the close of round 4 on Wed Dec 2, 2026, at 6:51 AM MT (clock read): the pins as fields, the window pictures, FALLEN on the taller head, the count on the library's stamp 24b (`dk/widgets.py` 10f080cfdd97033f5eb3c7c7d18baaab), the compose tool's release 6 (`compose.py` 81d9ebdc95243f123d00176288e94449) and its kit (`parts/parts.json` 8ada74b6805562dc0dee50dc68a34da3, 246 ids), live at round 4's snapshot of 5:48:58 AM MT, Dec 2 (STATED by the lead); the three md5 MEASURED by me at 5:59 AM MT. The figures under `Arrangement` are those of the layouts in `layouts/revive_prompt/` as they stand. The panel's lines were written again; the other figures under `Arrangement` were checked against the layouts on Dec 2, 6:02 AM MT (MEASURED by me: each figure is held by a layout of the module). Where a line here and a layout differ, the layout holds. Labels: MEASURED (by me, from those layouts unless a line says otherwise), STATED (where), UNKNOWN, PROPOSAL. Sizes are pt of the shape, px on the computer; 1 L is 32.1 pt on the upright phone. Every ruling named here is a PROPOSAL of Project Planner.

## What the screen is

The prompt that stops the run when the knight falls with a Revive charge unused. What it holds and does is in `game-plan/SCREENS-run.md`, section `Screen 23 (New): Revive prompt and post-revive safety window`, Moment 1. It was built to Round 6 `UI65-3` moment 1 (upright phone), `UI65-4` moment 1 take 2 (sideways phone), `UI65-2` moment 1 (iPad) and `UI65-1` moment 1 (computer). The module is `screens/revive_prompt.py`.

## Arrangement

On every shape: the field is frozen on the lethal frame and the HUD stands as in the run (`chrome.hud`). A crimson-dark vignette lies at the screen's edges only (R36). Round the fallen rider a red ring with four points, 3 L across, the ground inside it left as it is (P2-35). The panel `FALLEN` stands at the rider's right on the three wide shapes and at the page's foot on the upright phone (P2C-34), with its own local dim (LR153, R36). The head is the full head: the crest with the seal, the word `FALLEN` in `display` by fit, the rule (`victory Q10`). Under it the line `run.revive.subline` in `body` Bold, then `RISE AGAIN` (gold, the main kind) and `FALL` (iron, the second kind).

Computer, 1920 by 1080 px.
- The panel is 718 by 350.5 at x 1154, y 380 (718 px: P2-16). Its inner edge stands 74 px (0.93 L) clear of the ring, which stands (P2C-100 (c)).
- `FALLEN` 82; the line 30, on one line.
- The two buttons side by side at their full step: `RISE AGAIN` 414 by 102, word 56; `FALL` 237 by 102, word 51 (P2-16).

iPad, 1024 by 768 pt.
- The panel is 364.5 by 358 at x 635.5, y 307.5: as wide as leaves 1 L clear of the ring (49.5 pt), no wider than 400 (P2C-100 (a)).
- `FALLEN` 60; the line 20, two lines broken at the full stop.
- The two buttons one over the other at their full step, each 324.5 wide: `RISE AGAIN` above, 80 high, word 38; `FALL` 68 high, word 30 (P2C-100 (a)).

Sideways phone, 852 by 393 pt.
- The panel is 309 by 191 at x 484, y 162 (309: P2-16). It stands 9.5 pt (0.30 L) clear of the ring, which stands (P2C-100 (c)).
- `FALLEN` 32; the line 16, two lines broken at the full stop.
- The two buttons side by side at the ladder's last step: `RISE AGAIN` 157 by 52, word 18; `FALL` 106 by 52, word 17 (P2C-100 (b); accepted as built, P2C-80 (e)).

Upright phone, 393 by 852 pt.
- The panel is 361 by 278 at x 16, y 540, at the page's foot; the crest of its head stands 27 pt under the ring's line.
- `FALLEN` 46; the line 16, two lines broken at the full stop (`victory Q13`).
- The two buttons one over the other, full width: `RISE AGAIN` 323 by 56 at y 683, word 32; `FALL` 323 by 52 at y 747, word 28.

At 125% and 150% Text size (MEASURED by the count; seen at both sizes on the four shapes in round 3).
- The same arrangement on every shape; the button words keep their size.
- Computer: the line breaks in two at the full stop from 125%; the panel is 350.5, 406.5 and 426.5 high at the three sizes. At 150% the open field has no room for it at the rider's height: it stands centred in the open field under the HUD, at y 475 (the module's rule; seen in round 3).
- Sideways phone: the panel is 191, 202 and 213.5 high at the three sizes.
- iPad: the panel is 358, 371.5 and 385 high at the three sizes; the head, the line in two lines and both plates hold in it.
- Upright phone: the panel's top stands at 540, 529 and 518 at the three sizes (278, 289 and 300 high), and the crest stands 27, 16 and 5 pt under the ring's line (P2C-193 (aq)).

The pins (P2C-141 (e), P2C-151 (c); the form of `SCHEMA.md` sections 1 and 2.1). A prompt is one block, the design box centred in the real safe box. This prompt is also drawn with the frozen field and the HUD under it, which lie over the whole window. As built the layout says `"over_field": true`: the HUD's pieces keep the HUD writer's pins, and each piece of the prompt takes `centre`, which is the block's own place. That the layout says `over_field` is my PROPOSAL (`READING.md` (b)): `SCHEMA.md` has a layout that includes another keep the included one's `over_field` and pins.

| Piece | Pin | Why |
|---|---|---|
| The field, frozen: its tiles, the fallen rider, the foes | none: the ground (marked `bleed`, the whole window) | The play field fills the whole window (P2C-141 (e)); the rider stands at its middle |
| The red ring round the fallen rider | none: it is laid inside the field's own group, last, so it is ground with the field | It lies on the rider. P2C-161 (b): `the field and what stands on it`; P2C-170 (b) (2): a small piece of the field takes the ground's transform. On every window it keeps its place and its size against the rider |
| The edge vignette (R36) | none: the ground (marked `bleed`, the whole window) | A dim layer over the field; it fills the window |
| The HUD's pieces (experience bar, health, level, clock, gold, kills, slots, Pause, the boss's room where there is one) | the HUD writer's pins, written by `dk/hud.py` | A layout that includes another takes the included one's pins (P2C-151 (c)); the table is in `out/hud/look/RULES.md`, section `Arrangement` (LR492) |
| The panel's local dim (LR153, R36) | `centre`, and marked `bleed`: it is a dim and reaches outside the design box | It is the prompt's own dim and stays under the panel; without the pin the tool would lay a small `bleed` piece of an `over_field` layout with the block and write a note |
| The panel `FALLEN`, the line, `RISE AGAIN`, `FALL` | `centre` each | One block (P2C-141 (e)). It stands by the rider: at his right on the wide shapes, under him on the upright phone, and its clear to the ring is ruled (P2C-100 (a), (c)) |

The window pictures (P2C-170 (b), LR492's pins): 16 for the prompt and the safety window together, drawn by me on Dec 1, 5:58 to 6:01 PM MT, before stamp 23. The HUD stood inside the insets, the panel whole, the ring round the rider, `notes` empty in all 16. One finding: at 750 by 832 the ring's lower arc lies under the seal of the `FALLEN` panel (`window_750x832_upright_phone.jpg` in this folder). The ring is in the field's group and follows the rider; the panel is pinned `centre`. The layout's pins cannot say it: the build keeps the panel clear of the ring on such a window (PROPOSAL of the writer; `READING.md` (e)).

MEASURED on the four layouts: nothing but the field, the vignette and the local dim lies outside the design box.

## Rulings that hold

1. R35 (LR368): the picture uses a save with Health at rank 5 and Revive owned: the prompt shows 0 / 150; clock, level, gold and kills are a dash with the LR102 label until a trace is read. R35's dashes and the HUD's `05:00` both hold, each on its own screen: R35 speaks of the results panel, and the HUD shows its start value (P2C-143 (c), sheet item 60).
2. R36 (LR369): the field freezes under a crimson-dark vignette at the screen's edges only; nothing is tinted within 4 L of the rider's ground pivot; at its strongest, at the edge, the ground still shows; the panel stands where LR153 puts it, with its own local dim. Its strength is a `build check`.
3. P2C-34: `FALLEN` stands at the rider's right, as painted. The module puts it at his left only where a boss or a chest stands at his right: the writer's PROPOSAL, accepted (P2C-143 (c), sheet item 61); no picture shows it.
4. P2-16 as amended by P2C-100 (a), (b) and (c): the side panel's width for `FALLEN` is a named value: 309 on the sideways phone, 718 px on the computer. On the iPad the two plates stand one over the other at their full step, `RISE AGAIN` above (38 on its 80 pt plate, `FALL` 30 on its 68), and the panel is as wide as leaves the ruled 1 L clear of the ring, no wider than 400, where the head, the line in two lines and both plates hold at 100%, 125% and 150%; else it keeps 400. On the sideways phone the pair stands side by side at the ladder's last step (18 and 17). On the computer side by side at the full step. The clear to the ring: 1 L on the iPad; 0.30 L on the sideways phone and 0.93 L on the computer stand: the ring and the rider are uncovered.
5. `Part 2, prompts.md, victory Q10` (SHARED N6): `FALLEN` is `display` by fit (from 46, 34, 60, 82) with the head's seal: 57, 80 and 112 on the upright phone, the iPad and the computer, 42 on the sideways phone. It is the panel that stops the run, not a confirm.
6. P2-35 (`Part 2, prompts.md, victory Q11`) with P2C-9: the mark round the rider is the ring on every shape, a red outline with its four points, the ground inside left as it is, not the filled disc; 3 L across, a named value of the library (96.3 pt at 32.1 pt a L); drawn by code as STAND-IN. Its art goes on the art list and it gets its plan line now (P2C-143 (c), sheet item 61): the edit `LR499-12`, a sentence in Moment 1 of Screen 23.
7. `Part 2, prompts.md, victory Q13` (13a point 7): the line is `body` Bold (16, 16, 20, 30). On the two phones two lines broken at the full stop, `Rise with 50% health.` over `Revives left this run: 1`; on the iPad and the computer one line where it holds, else the same break.
8. P2C-88 (c): `run.revive.rise` reads `RISE AGAIN` and `run.revive.fall` reads `FALL`. P2C-88 (f): the word on a button keeps its size at every Text size.
9. P2C-80 (e): the prompt on the sideways phone is accepted as built: the two sentences each on its own line, the larger gold plate, `FALL` beside it, the panel clear of the knight.
10. P2C-112 (g): the revive prompt is accepted (P2C-100 (h), P2C-105 (d)).
11. P2C-143 (c), sheet item 61: the panel at the rider's left where a boss or a chest stands at his right is accepted; the ring's art is owed and goes on the art list; the ring's plan line is `LR499-12`.
12. P2C-147 (i): the prompt lays no icon of its own; the HUD's icons are the HUD writer's. P2C-147 (j): the prompt has no list. P2C-153 (a): no tags. P2C-153 (b): both buttons stand in the panel at every Text size; nothing to report.
13. P2C-147 (p): each stand-in note names its part, or says that no kit piece is ordered.
14. P2C-141 (e) with P2C-151 (c) and P2C-170 (b): the pins are the table under `Arrangement`; the NOTE `pin missing` is on no layout.
15. P2C-161 (b) with P2C-170 (d): `bleed` stands on ground alone: the field with the ring in it, the vignette and the panel's local dim.
16. P2C-168 (b), (c) with P2C-143 (m) and P2C-173: the head and the pair's words are the same at the three Text sizes (MEASURED: `FALLEN` and both words on every shape); the pair is never larger than at 100%.
17. P2C-186 (a): the counts are under `Moments and counts`. P2C-186 (b): the prompt has no window that scrolls. P2C-188 (b), which PASS-2-START.md holds for every module: the prompt leaves nothing of the HUD out; its panel's box stands 91 pt or more from every piece of the HUD on the four shapes at the three sizes (MEASURED Dec 2, 6:02 AM MT, on the layouts, box against box; the least is on the sideways phone, to `Pause`: 102, 96.5 and 91 pt).
18. P2C-193 (aq), on stamp 23's taller head: the ring, the words' sizes and the two plates' heights stand. On the upright phone at 150% the air under the head gives 5 pt, and the gap between `RISE AGAIN` and `FALL` keeps its 8 pt; as laid there (top 518, height 300, 5 pt clear) it reads and is taken (STATED there). The figures of the three sizes are under `Arrangement`.
19. Stamp 24: the HUD's slot gaps stand on whole points (`dk/hud.py` 07dd23a6a263f718ff87218ea592490c, STATED by the lead, 3:06 AM MT). The prompt draws the HUD as it is; `screens/revive_prompt.py` is not changed since round 3.
20. The lead's rulings of Dec 2, 7:17 AM MT (STATED in his mails of 7:17 and 8:10 AM MT; PROPOSALS of Project Planner; in P2C-194 the foot rule is (b) (17), the sentence and balance rules are (e) (28), and the amendments of 8:10 AM MT are (e) (32) and (33), STATED in the second mail). The sentence rule: a text of two or three sentences starts each sentence on a new line, unless the whole holds one line. The balance rule: a text of two lines breaks so that no line is one word alone where a more even break holds the width; it begins at four words, a text of three words keeps the pairing of P2C-194 (e) (10), and a break does not part a name of two words where another break holds the width. On this screen (seen by me on the farm's pictures, 7:19 to 7:20 AM MT, Dec 2): the line under `FALLEN` holds two sentences, `Rise with 50% health.` and `Revives left this run: 1`; it stands on one line on the computer at 100% and on two lines on the 11 other pictures, each sentence on its own line. The rule is met as drawn: no text of this screen is in the text tools builder's table of the texts the rules lay otherwise than the pictures (`research/round7/reports/text_tools_builder/SENTENCES-r4.tsv`; MEASURED by me, 8:10 AM MT). The foot rule of the same mail does not touch this screen: it has no scrolling window.

## Moments and counts

- Moments: one, the prompt, on the four shapes. 4 layouts.
- The count of the first half, MEASURED by me, Dec 1, 1:30 to 1:33 PM MT, built in memory at 100%, 125% and 150% (4 layouts at each size), no picture: 0 warnings, the lint exit 0, the longest values exit 0, 0 misses at every size. The library counted on: its `README.md` names the stamp of 12:16 PM MT (the seventeenth, live since 12:17 PM MT as the lead's Part B task states).
- The last count, on the library's stamp 24b (`dk/widgets.py` 10f080cfdd97033f5eb3c7c7d18baaab), the compose tool's release 6 (`compose.py` 81d9ebdc95243f123d00176288e94449) and its kit (`parts/parts.json` 8ada74b6805562dc0dee50dc68a34da3, 246 ids), live at round 4's snapshot of 5:48:58 AM MT, Dec 2 (STATED by the lead); the three md5 MEASURED by me at 5:59 AM MT. Counted without render, MEASURED by me, Dec 2, 5:59 to 6:00 AM MT (clock read), on the module as the snapshot took it (`screens/revive_prompt.py` 0d6e21945354158d38733e0f4fe75cdd): 4 layouts at each of 100%, 125% and 150%, 0 warnings, the lint exit 0, the longest values exit 0, 0 `MISS`. The layouts are byte for byte those of my count of 5:01 to 5:15 AM MT on stamp 24a (`research/round7/reports/results_layout_writer/R4-READY.md`). Drawn: Round 4: the farm drew 4 pictures of this screen at each of 100%, 125% and 150% from the snapshot (STATED by the lead, 6:27 AM MT, Dec 2: `out/revive_prompt/<moment>_<shape>.webp`, with `_t125` and `_t150`). MEASURED by me, 6:48 AM MT: each of the 12 measures files says `PASS`, and the layouts the farm drew from (`research/round7/lead/farm/r4/layouts/`) are those of my count but for one key, `x`, that only the count in memory writes. Read by me, every picture, between 6:29 and 6:46 AM MT (the file times of my first and last sheet), on sheets under `/tmp` at 1 px a pt for the phones, 0.8 for the iPad and 0.57 for the computer, with closer cuts of the places named under `## Known items`; the sheets are deleted. Nothing was drawn on this machine since the snapshot. Before it: round 3's pictures, the farm's, read by me on Dec 2, 1:57 to 2:15 AM MT. The layouts in `layouts/revive_prompt/` are those of this state at 100%.
- What the eyes found. Round 3 (read by me Dec 2, 1:57 to 2:15 AM MT; `research/round7/reports/results_layout_writer/R3-READ.md`): nothing wrong seen on the four shapes at the three sizes; FALLEN's head on the upright phone at 150% reads well, none of its parts touching. Round 4 (12 pictures, read 6:29 to 6:46 AM MT, Dec 2): no fault. On the upright phone at 150% the seal stands close under the ring's lower arc (5 pt by the count) and does not touch it.

## Stand-ins

Four remain (P2C-147 (p): each names its part, or says that none is ordered).

| What | Where | What stands in | Ends with | Ruling |
|---|---|---|---|---|
| The red ring round the fallen rider | Every shape | An outline with four points, 3 L across, by code. No kit piece is ordered | Art owed: the ring's art goes on the art list (P2C-143 (c), sheet item 61) | P2-35; P2C-9 |
| The fallen rider | Every shape | The rider as the HUD's field draws him, upright | Art owed, not kit (the last list of `lead/kit-redraw/KIT-REDRAW-ORDER.md`: the fallen rider and the aura (revive)) | none names it; LR153 keeps him uncovered |
| The rule under `FALLEN` | Every shape | A short rule with a diamond, by code. The kit's `divider` has not landed: `parts/parts.json` holds the old file with the status fault | 2.11 `divider` | `victory Q10` |
| The field and the HUD's plates | Every shape | Tiles of the Round 5 field with few large foes; the HUD as the HUD writer built it, with `slot.hud` of kit load 2 (seen in the pictures) and `icon.boss_skull` a placeholder | Art owed, not kit (the HUD's field); the HUD's pieces are the HUD writer's (LR492) | R35; Part 1 point 35 |

Ended by the kit switch (seen in the pictures of rounds 1 to 3):

- The crest and the seal: `panel.crest`, `seal`, `seal.star.wax`.
- The button faces: `button.gold`, `button.iron`.
- The panel's frame: `panel.frame` with `slice_pt` 29.0 in `parts/parts.json` (MEASURED; Part 1 point 43).

Closed, not a stand-in: the vignette by code is ruled (R36).

## Open

None of Brandon's. The vignette's strength is a `build check` (R36).

## Plan facts replaced

`LR499-03` (the pointer line, shared with the post-revive window), `LR499-10` (the buttons' words in capitals), `LR499-11` (the iPad's buttons one over the other), `LR499-12` (the red ring's plan line, P2-35).

## Known items

None.
