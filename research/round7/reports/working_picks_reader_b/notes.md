# working_picks_reader_b: README Working picks, lines 126 to 219

Source: /home/user/workspace/r6_drafts/references/drafts/round-6/README.md (line 220 is blank). Plan: /home/user/workspace/tdr_r6 at e11161a.
Output: picks.jsonl (35 grouped picks covering all 94 lines). Counts: K 20, R 10, W 5, E 0.
No pick in this slice is a matter of taste on one of Brandon's picks, so none is E. No pick claims Brandon's approval.

## What I did
- MEASURED: read all 94 lines; grouped lines that are one pick on several tiles.
- MEASURED: ran `python3 research/round6/tools/entry.py <code>` for AT108, AT112, AT122 to AT127, AT130, AT131, AT141 to AT152, AT157, AT160, AT161, AT168, AT169, AT173, AT180 to AT182, PL-LB2, PL-PR7, PR8, PR11, PR16. Read in full only: AT108, AT112, AT125, AT141, AT142-2, AT144-1, AT147-1, AT148-2, AT150-1, AT151, AT152, AT157.
- MEASURED: grepped game-plan/*.md, PLAN.md and prompts/08 for squash, px/L, projection, gate line.
- Opened (downscaled copies in this folder): AT147-1_plate1, AT142-2_plate1, AT151-1_plate1, AT141-1_plate1. AT157-1_plate1.jpg was made but not opened.

## Not done
- Did not open the pictures of AT143 to AT146, AT148 to AT150, AT160 to AT169, AT180 to AT182, PL-LB, PL-PR. Their rows say so.
- Did not read the cards for AT127, AT160-3, AT168-2, AT169-3, PL-PR16; marked low.
- Did not read competitor or guideline pages. The flat-ground claim about Vampire Survivors and Survivor.io is from memory: UNKNOWN until read.
- Cross-check against lines 30 to 125 was by grep only (squash, fill-for-its-time, no mask).

## Findings

### 1. Lord arena plates come in two forms (W, lines 145 to 158)
- STATED, LR164 (LEAD-RULINGS.md line 221): plate of the playable arena, 16.00 L across, circular rim at 8.00 L, the real 1179 px portrait crop at 96.4 px/L.
- MEASURED, AT151-1_plate1 (6720 x 2888, kbb_arena.py): four top-down panels, round rim, `1 L = 96.4 px` bar, dashed phone box, labels, working pick named on the plate. Follows LR164.
- MEASURED, AT147-1_plate1 (1760 x 990): arena is an ellipse, about 1530 px wide and squashed to .55; no phone box. Lane widths read about 1.19 L and the gap 2.17 L, so the geometry is right. Its entry test says `Measure width and corridor in floor coordinates, not projected screen pixels ... 1542 px ... an upright-phone box 1179 px wide is drawn ... nothing is squeezed to fit`. LANDED.json: pass on plates 1 to 4. That pass does not match the test.
- MEASURED, AT142-2_plate1 (2568 x 720): two 1280 x 720 floor crops with the fork; no rim, no box, no labels. Fork about 358 px along x, about 4.85 L at 80 px/L (card 4.8 L).
- STATED, README: AT142-2, AT143-1, AT149-2 at 1280 px per 16 L (80 px/L); AT144 to AT146, AT148-1, AT149-1, AT150-1 at 80.0; AT147-1 at 96.4; AT148-2 at 72. All squash .55.
- MEASURED: of the by-code entries for AT142 to AT150, only AT147-1 carries the line `Plate scale: 96.4 px per L`. The others say `16 L plate` or `arena scale`. So for those the entry is loose and LR164 is what they disagree with.
- 80.0 and 72.0 px/L are the computer scales of Option B and Option C in BALANCE-feel.md lines 75, 76.
- Plates touched: 29 on AT142 to AT150 (AT142-2 1, AT143-1 1, AT144-1 1, AT145-1 2, AT145-2 4, AT146-1 4, AT146-2 5, AT147-1 4, AT148-1 1, AT148-2 3, AT149-1 1, AT149-2 1, AT150-1 1), all by code.
- Case against: the squashed plates sit on the painted floor and show how the mark looks in the art; the flat ones show the numbers. Both could be kept, with the flat one as the ruled form.

### 2. No plan file gives a ground squash (R, lines 204 to 209, 214, 218)
- MEASURED: grep for squash, projection, foreshorten in game-plan/, PLAN.md, prompts/08 finds no number. ROUND6-strips files use squash only as per-strip measures.
- STATED, BALANCE-feel.md lines 57, 58, 142: 1179 x 2556 px shows 12.23 x 26.50 L at 96.4 px/L, the same px per L up and across. The view, zoom and ring-fit tables assume a flat ground.
- MEASURED, README: squash values .35, .45, .4773, .52, .55, .56, .57, .58, .581, .59, .60, .61, 1. LA6 has .35, .45, .60. LA1 has .61 and .4773.
- So the build needs one sentence: flat, or one tilt for the whole game with the view table redone.

### 3. AT112-2 crescent shares (W, line 129)
- STATED, ENEMIES-elites.md lines 54 to 58: tell 0.95 s, four wind-up keys, `W4 ... crescent reaches 80% sweep`.
- STATED, LR166: tell keys spaced evenly to 0.8 T. LR167: progress linear from 0 on tell frame 1.
- So W1 0%, W2 26.7%, W3 53.3%, W4 80%. The entry (Project Planner's) says 40% and 60%, which fits 20/40/60/80. The run followed the entry. 13.3 points of 110 degrees is 14.7 degrees; the test allows 5.
- Not checked: whether strip m2 and m3 are W2 and W3. The entry says they are.

### 4. Front depths the cards lack (R, lines 144, 160, 162, 165)
- STATED, ENEMIES-lords.md: A1 line 478 `1.6 L wide lance front` (no depth); A6 line 533 `leading head`; R1 line 667 `only the moving head hurts`.
- STATED, other cards in the same file: 0.7 (line 199), 0.60 (266), 0.5 (422), 0.70 (444), 0.8 (544, 689), 0.7 (644), 0.60 (733); A3 0.6 and A4 0.65 for the same lord as A1.
- Picks: 0.50 L (A1), 14 degree wedge (A6), 0.60 L (R1), 20 px for reading (Antler Rush).

### 5. Gate at the south (R, lines 159 to 167)
- MEASURED: grep finds `gate line` as an axis in LR100 and cards R2, R6, R8, and nothing on where the gate is on screen. The eight LA arena pictures were not checked against south.

### 6. Fill on a still (R, line 126)
- STATED, entry test: first tell moment not above 25%, last 100%. LR167 linear. Picks 0/33.3/66.7/100 and 0/50/100 pass. LR166 holds the last key from 0.8 T to T, so the last still at 100% is the end of the hold.

### 7. Arithmetic that checks
- 118 / 1.85 x 1100/450 = 155.9 (README 591); 122 gives 161.2 (597); 94 gives 124.2 (598); 49.5 x 1100/450 = 121.0 (637).
- 1.2 / 1.85 = 0.6486 (AT125).
