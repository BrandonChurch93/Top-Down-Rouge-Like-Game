# plan_gaps_reader_b: Round 6 README, Plan gaps, lines 273 to 323

Written Nov 30, 2026, early morning MT. Slice: 51 README lines (273 to 323; 324 is blank). Grouped into 24 gaps in `gaps.jsonl`. Three of the 24 are with other helpers (one line each). 21 judged here.

Plan read at `/home/user/workspace/tdr_r6` (e11161a). README at `/home/user/workspace/r6_drafts/references/drafts/round-6/README.md`.

## Counts

- 24 gaps (21 mine, 3 with other helpers: AT93 danger colour; the JOIN and leftover lines 298 to 303 and 313; UI66 lines 319 to 323).
- 14 need a ruling.
- Not plan gaps at all (process or status notes, or the card already answers): 5 groups, lines 275/278/309, 276/277/308, 283/286/291/294, 285/293, 287.
- The run's answer is wrong on the page in 4: AT169-1 and AT140-2 (the run's own pick), AT178-3 and AT132-1 (the run obeyed a wrong entry or table and flagged it).
- None is for Brandon.

## Evidence

### AT169-1, line 304 (the largest finding)

- MEASURED: `grep -n "18 L\|0\.55 s\|9\.9" game-plan/boss-cards/LA6-ashen-citadel.md` prints nothing.
- MEASURED: LA6-ashen-citadel.md line 103: `Twin Cinder Cross | S4 Cross Swoop (stronger form; two 1.2 s tells, two 1.8 L Stampede lanes in X, 10 L/s, Heavy)`. Line 100, Cinder Swoop: `S1 Swoop (1.2 s tell, ... 10 L/s, Heavy)`.
- MEASURED: `grep -rn "18 L/s" game-plan/*.md` finds only BALANCE-weapons.md line 1189 (Longbow arrows).
- MEASURED: the numbers are in the entry only: references/ROUND6-strips-AT70-AT92.md line 505 (`1.0 s on LA6 card / 1.2 s kit`) and line 514 (`0.55 s at 18 L/s on LA6 card`).
- STATED (README line 192): the overlays' scale is `89 px/L from fitting 9.90 L between the visible SW entry and NE travel`; 9.90 = 18 x 0.55. `LA6 card 1.0 s / 0.55 s at 18 L/s governs; generic kit 1.2 s / 10 L/s is not substituted.`
- MEASURED (LANDED.json): AT169-1_m1, _m1a, _m2 and AT169-1_m1_c, _m1a_c, _m2_c all `pass`, take 1.
- UNKNOWN: what the captions under AT169-1 print (caption-times.md has no AT79-1 row); I did not open the overlays.
- ENEMIES-bosses.md line 235: a card may change a kit number only as a named override that it lists. The LA6 card lists none for S4.

### AT178-3, line 311

- MEASURED: ENEMIES-lords.md line 293, Death: `K1 Both stones lose height; K2 one tips into sand; K3 crown bows; K4 torso turns into crossed curtains of grit; K5 the other stone comes down gently; K6 wind uncovers one empty crown print.`
- MEASURED: entry AT178-3 Change: `the second pillar drops beside it in m3 (K3)`; its Test asks `zero horizontal stone pillars float in mid-air` in m3 and m4.
- MEASURED by looking at `clean/Rouge lite Game - Round 6 AT178-3_m3 - Clean - 1672x941.webp`: the Pharaoh stands on a sand twist, arms open; two banded stones lie in the sand, one each side of him; none floats. So the second stone is down two keys early. m4 not opened.
- LANDED.json: AT178-3_m3 and _m4 `pass`.

### AT132-1, line 318

- MEASURED: ENEMIES-bosses.md, Card G1: `Strike, 0.5 s`, `Recovery, 0.6 s`.
- MEASURED: research/round6/caption-times.md line 74: `AT41-1 | m3 | recovery | 0.50 | Recovery 0.50 s | card G1: 0.50 s recovery`; line 107, same kit on AT47-1: `Recovery 0.6 s | Kit G1 Recovery: 0.6 s`. There is no AT41-1 m2 row.
- LR97: every time under a strip comes from its card.
- UNKNOWN: how many other rows of caption-times.md misquote their card; I checked only the G1 rows (AT38-1, AT41-1, AT47-1). A full check of the table against the cards is worth one helper.

### G2 and G3 marks, lines 281 to 295

- MEASURED: LA6-ashen-citadel.md, Giant Hellhound, Giant-only move: `Mark: three Charge lanes (FX6-2), 1.30 L wide by 2.25 L long`. So for AT135-1 the card names the way and LR217 does not apply.
- MEASURED: SHEETS-PLAN.md section 10 names `Charge lane (FX6-2), three lanes` on AT32-2, AT35-2, AT41-2, AT44-2, AT47-2, AT50-2. With AT8-4 (LA1) that is seven G2 strips.
- MEASURED: ENEMIES-bosses.md, Card G2: `Each fills in 0.9 s`, no code. ENEMIES-behaviours.md line 743, giant row: `Charge lane`, no code. LA8-dawnreach-terrace.md, Giant Brazen Eye-Wheel: no code. ENEMIES-behaviours.md line 47: the Cut-in lane is way A, chevrons, FX6-2.
- LR217 text: where a card names a lane and not the way, `fills` means way B. Read on card G2 alone it gives FX6-3, against the LA6 card and SHEETS-PLAN. This is the real conflict to close.
- MEASURED arithmetic on the G2 timeline: at 0.90 s lanes are at 1.0, 0.5, 0.0; at 1.05 s at 1.0, 0.67, 0.17; at 1.50 s lane 3 is at 0.67 while lunge 2 runs (1.35 to 1.65 s). The run's figures match.
- STATED (README lines 284, 292): G3 lane as laid is 5.19 L on AT135-2 and 7.94 L on AT140-2 against the card's 4.8 L. Not re-measured. The AT140-2 entry's Change omits the length; the AT135-2 entry gives 4.80 L.
- UNKNOWN: which way the seven AT100-4 plates show the lanes.

### Border test, lines 305 to 307 and 310

- MEASURED: `grep -c "Strip Tests border mean absolute difference"`: 16 in ROUND6-strips-AT70-AT92.md, 0 in the other two strip files.
- STATED (README 447 to 451): AT172-1_m2a 14.92, AT172-2_m3 13.03, AT173-1_m2a 16.80, AT175-1_m4 9.41 of 255.
- Pictures not opened; the judgement that the test is at fault rests on the README's account of what crosses the border band.

### AT180-2, line 312

- MEASURED: `grep -c -i squash game-plan/LEAD-RULINGS.md` is 0. `grep -c "Minimum-area rectangle" references/ROUND6-*.md`: 3, all in ROUND6-strips-AT70-AT92.md.
- STATED (README 198, 705): 207.4 px per L, squash 0.4773, plate 3.201 by 0.559 L, pass.

### Notes that are not gaps

- MEASURED (LANDED.json, `ls clean`): no AT102-3 plate and no AT115-1 plate exist; AT174-3 captions were printed (README 696); AT100-4_plate1 to plate7 pass; AT141-1_plate1 pass; AT160-3 has m1 and m3 only.
- MEASURED: 8 Test lines in ROUND6-strips-*.md name a `code plate` or `mark plate`.

## What I did not get to

- No competitor or guideline pages were opened; none of these 21 turned on a design choice except PL-PR16 (narrow mark edge), whose proposed numbers are mine and unresearched (sure: low). It should be set with the mark-edge helper's ruling.
- Pictures opened: one (AT178-3_m3). AT140-2, AT169-1 overlays, AT178-3_m4 and the border-test pictures were not opened.
- PL-LB1-3, PL-PR8, PL-PR11: judged from the README lines only; no entry prints for those codes under entry.py.
- The prompt's METHOD part was not read.
