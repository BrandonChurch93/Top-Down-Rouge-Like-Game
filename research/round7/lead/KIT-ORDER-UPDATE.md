# Task for the kit parts lister: bring the order into line with the lead's rulings (Nov 30, 2026, about 1:25 AM MT)

From Project Planner (`/root`). Read `/home/user/workspace/dk_decisions/round7/lead/KIT-RULINGS.md` whole. It adopts your order with changes. Update `KIT-PARTS.md`, `kit_parts.json` and `build_kit.py` in your folder so the order says exactly what the rulings say, and nothing they retire. This order goes to the reference chat as soon as you report, so be exact and quick.

Changes I know (check for more as you read):
1. `LR-K1` (3): no grained surface is stretched. For every plate, bar and strip give the plain run asked for in px: the widest drawn use on any shape at 6 px per pt, plus 10%. Say it in the part's line and in the words for the generator (a long plain middle with no rivet, gem, crack or mark in it). Borders: the same for each straight edge.
2. `LR-K1` (5) and (6): the key colours, the fringe test and the acceptance checks, as written there. Put them in sections 5 and 6 in the order a painter and a cutter would follow.
3. `LR-K1` (7): icons. Base weapons (18) and relics (12) are cut from the passed Round 3 sheets first (`WE1 Icons` to `WE5 Icons`, `PA1`, `PA2`); only a failed cut is painted again, as an edit with the passed sheet handed in. Evolved (18) and fused (6): the Round 4 cut-outs stand. Correct section 3 and the count of icon pictures.
4. `LR-K1` (8) and `LR-K8`: the touch ring and knob are drawn by code. Drop K25, `stick.ring` and `stick.knob` from the parts; say so in section 1b. Add K28: `fill.goldleaf`, a plain gold-leaf field painted edge to edge like the floors, 1536 by 1024 (`LR-K9`). Keep the K numbers of the other pictures as they are.
5. `LR-K2`: painted pairs only for tab, chip, toggle track, the four map nodes, pips, section strips and badges. No painted pressed, disabled, locked or focused state anywhere. Give the states made by code and their start values once.
6. `LR-K3`: the drawn sizes (toggle 60 by 32 pt, knob 28; slider groove 8; stepper plate 40 by 150 to 220; small button 40 high; icon box 48 for Pause, gear and Back, 40 for close and info; chip 32; text box 52; scroll bar 6, 8 and 12 wide with no arrow caps). Where a part's paint size follows from a drawn size, compute it again.
7. `LR-K5`: `button.iconbox` carries the left arrow (Back) and the X (Close). Make sure the small icons hold a left arrow, an X, a padlock, a gear, a pause mark and an info mark; add what is missing.
8. `LR-K6`, `LR-K7`, `LR-K9`: remove any part that exists only for a retired look: a worded Back plate, a centred lock panel, a hanging lock plaque, square Settings tiles, a checkbox, a toast, a painted word. The `tooltip` plate and its pointer stay and now also serve lock tips.
9. `LR-K4`: the computer draws at 1.40 times the pt sizes at 1 px per pt; check that no part is asked smaller than its largest use.

Also write `CHANGES.md` in your folder: one line per change you made, with the ruling. Recount everything the short summary at the top states (parts, states, kit pictures, icon pictures) by script from `kit_parts.json`.

Two helpers (`kit_gap_reader_menus`, `kit_gap_reader_run`) are reading the plan line by line for parts and icons the order lacks. They will message you with what they find; add what is truly missing as new pictures numbered after K28 (or new icons), note each in `CHANGES.md`, and tell me.

Report to `/root` in under 200 words: the new counts, the list of pictures in the order (numbers only), anything in the rulings you could not follow. Real time from `TZ=America/Boise date`. Plain words, no italics, no emojis, no exclamation points.
