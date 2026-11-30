# Round 7 lead working notes (Project Planner). Started Nov 30, 2026, 12:05 AM MT.

Reference chat at fe0717e (ninth landing, 717/842; faults 10+42+38+73=163). Worktree tdr_r6 on round6-build = fe0717e.
New rulings start at LR222 in game-plan/LEAD-RULINGS.md (new heading after LR221).

## Helper reports checked (evidence looked at by me)
- Q6 mark_edge_judge: CHECKED (LR163 text, crop looked). Ruling: FX13-6, FX14-3, FX15-2 judged on plate test (LR163); prompt 08 line 88 sentence corrected ("23 of 26"). No picture back. Build note: pale 3 px rim on plate for dark floors (LA2 plate vs floor 2.06:1) = look at build.
- Q1 danger_inherit_judge: CHECKED (window overlay + game-size side by side looked). KN1-1 rig 5.13% in window (cape, horse cloth), none exact. Recolour to dE 21 invisible and does not survive scaling (1.30% at 91 px). Ruling: inherited body excluded by alpha, measured once on own cut-out; knight exempt as hero (Brandon: "my favorite is KN1-1", PLAN.md line 273, Nov 28); by-code proof plate knight on each mark; LR184(c) measure+recolour at final cut size. 7 "legacy danger" faults: body part lifted; floor part goes with Q5.
- Q2 kept_controls_judge: read. Sideways phone = shrunk computer layout (26 of 29 gold controls under 48 pt incl. glow; Pause stack 43-46 pt apart). Proposes size table (primary 56/52, secondary 52, tabs 52, rows 52, Pause 48, gap 8, text 11, label 15), redraw 26 sideways tiles (73 entries, 69 pictures), iPad tab edits.
- faults_screens_a/b: generator cannot hit pt (canvas 852x1846 = 2.168 px/pt; misses 1-22%); propose compose screens by code from kit parts + layout in pt; font not named in plan (GAME-PLAN-text.md line 27). UI59 Skip must match UI22 (42 pt) = D. UI76-4_m1 and UI82-1_m1_c D (do not fit).
- Q4 white_hart_judge: 0.3995 = 2659/4428, 3 px under; filter spread 0.3959-0.4003; 21 of 28 picked pairs under 0.400. Ruling: tie; tolerance band; Brandon picks; six-place check open (plate prints 8 of 11 under minimum for both takes -> needs look).
- Q5 floor_join_judge: CHECKED (AT163-2_m1 crop: red slab left under boss, plain at game size; AT172-1_m2a sound). Ruling: cover first; all or nothing; mask under shadow; 3 px fringe recolour; drawn moments get place test (25 px blur, masked, 9/255 -> class 3), no join of drawn moments.
- Q7 ui86_judge: Change wins over general Keep; ways in order; ninth landing shows by-code removal failed on all four shapes (guard px, seam 13.74/12.77 > 9) -> next way = edit joined in mask.
- faults_strips_a (19): place tests on pose refs w/o tolerance; blind sort stricter than entry; method: draw body on picture carrying card marks, re-lay marks, test in L (0.25-0.5 L). AT136-1 rigid prop by code ruling needed.
- faults_plates (10): neutral cue grammar (never a flat floor shape/closed loop/glow); blind read on scene crop w/ 3 readers; redraw 6 cues; reject fades.
- faults_bodies_a (14), _b (13), _c (15): split paint from geometry; veteran_check.py fails a perfect picture (scales to own long side; largest single piece) -> TOOL FAULT (mine); tolerance on every line; dry-run tests on dummy; no stronger form before plain passes; Skylord core/span ruling; "no crimson anywhere" prompt rule repainted danger-coloured parts against Keep.
- plan_gaps_reader_a (34 gaps, 19 need ruling): upright crop window; computer/iPad shape test; fog boxes; frostbow string by code; UI67-3 m3 take 2 pass should be fault (gear moved by code into status-bar inset).
- plan_gaps_reader_b (24): AT169-1 entry numbers wrong (card: 1.2 s, 10 L/s); AT178-3 card K5 vs entry K3; G2 = FX6-2; ground numbers/projection; border test masks; caption-times.md line 74 misquote (0.6 s).
- working_picks_reader_a (43 picks; R 19, W 1): DELETE SAVE drawn orange not red; ground squash (no plan value); tell fill; LR160 widths are screen px; lane after strike; every ground mark by code.
- working_picks_reader_b (35; R 10, W 5): arena plates AT142-AT150 at 80 px/L squash .55 vs LR164 (29 plates); AT112-2 crescent keys; squash thirteen values .35 to 1; front depths missing (A1, R1, A6, Antler Rush); gate line placement.

## Pending helpers
stag_coat_judge (Q3), faults_strips_b, undrawn_inventory_a, undrawn_inventory_b.
