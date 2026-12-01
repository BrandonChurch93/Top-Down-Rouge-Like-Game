# KBB30: proving each lay's record before it is read (Rouge lite Game)

knight_builder_b, Mon Nov 30 2026. Clock read 16:33:11 MST (America/Boise). Labels: MEASURED, STATED, UNKNOWN. Bins are passed / fault / not judged. A count is not an approval, and only Brandon approves a look. Nothing in `game/`, `references/approved/`, compose or the lay tool was changed.

## 1. Alignment by corners

Method (STATED): for each lay, the four corner pieces are made the way compose `frame()` makes them (LANCZOS at the slice corner box, the piece's effect brightness/saturate applied in sRGB, drop-shadow left out). Each is matched against the lay picture within ±4 px of the record's box. Tolerance: the best match must be ≤ 3.0 of 255 (T_RES), the second best must be at least 4.0 of 255 worse (T_SEP), and all 4 corners must read the same offset. Otherwise the lay is not judged.

Proof on controls first (MEASURED, `kbb30-1-align-proof-controls.tsv`): 984 of 984 held. Kind S puts synthetic corners into the lay at a known shift; kind P shifts the whole picture. The shifts were (0,0), (±1,0), (0,±1), (±2,0), (0,±2), (1,1), (−2,2) and (2,−1), on all 41 lays. Every unshifted control read 0, every 1 px control read 1 and every 2 px control read 2. Worst best 0.0; least separation 4.613 (L49/L50, S (1,1)), which is above 4.0.

Real lays (MEASURED, `kbb30-1-align-lays.tsv`): 41 of 41 judged. 40 read (0,0). L36 reads (0,+1) (record y 122, drawn 123), the same as the hand finding. Every best match is exactly 0.0; least separation 5.988. card.frame.gold needed the effect model: raw corners matched at 14 of 255, and the sRGB model matched at 0.0 (MEASURED). Also included: the 3 fixed-base lays (lay_fix), which read L09 (0,0), L44 (0,0) and L36 (0,+1).

## 2. How the record came to be off, and where the fix belongs

The cause was found by experiment (MEASURED, `kbb30-2-where-the-tool-draws.tsv`). I made 8 compose screens of L36's layout with only the frame box changed. Boxes at y 40.333, 40.1667, 40.5, 40.6667 (both written forms), 41 and x 301.333 pt are drawn at y 120, 120, 123, 123, 123 and x 903 px. The record rule round(v·k) says 121, 120, 122, 122, 123 and 904. Rule: the browser puts the box at a whole CSS px (pt), rounding half up, and then scales by k (3 px per pt here). The record takes the fractional box (L36: 40.6667 pt × 3 = 122.0 → 122), while the picture is drawn from 41 pt → 123.

Why the browser snaps is UNKNOWN; compose writes `top:{y:g}px` unchanged (STATED, line 554).

The fix belongs in the lay tool, not the record (STATED, my pick). The tool's `layout()` centres the box to 1/k pt, which is the source of the fraction. If it puts boxes at whole pt, layout, record and picture all agree, and nothing downstream has to guess at browser rounding. Correcting the record alone would hard-code a browser behaviour whose cause is UNKNOWN. The proposed change is `kbb30-lay-record.diff`, written against my lay script /tmp/p25/kbb22_lay.py line 48: `x = float(math.floor(x0 + (x1 - x0 - w)/2 + 0.5))`, the same for y, plus an assert that the record equals the whole-pt box × k. r6/tools/lay7.py is not on my desk; if it holds the same centring line, the same two lines apply (UNKNOWN until root looks). Until then, every lay record must be proved by corner alignment before reading.

Prediction for all 74 lays (STATED from the measured rule, `kbb30-2-predicted-offsets-74-lays.tsv`): 32 records off. 30 are off by (0,+1) and 2 by (+1,0) (L14, L20). They are the sideways_phone .6667 and ipad .5 boxes. The 41 lays I hold agree with the rule wherever it applies; the rest are UNKNOWN until laid and aligned. Earlier full-run lay records (KBB23/KBB25) are likely affected (STATED, not re-read here).

## 3. E_C colour, with records corrected and the centre-crop fault fixed

My working reading of "centre-crop fault fixed" (STATED, my working pick, as DIRECTION-0038 asks): the must-pass base must have no real colour step at a corner seam. So the bases are made by the tool itself from fixed parts. In each part, the corner strip is replaced by the painted run pixels beside it (`kbb30_fixparts.py`). The part is laid into `lay_fix` with the lay script, and the records are moved by the found offset. The tool's frame replica matches the tool lay to 0 of 255 (max 0) on L09, L44 and L36 (MEASURED). The fixed-part shas are L09 7b32d5b2, L44 8cce444d and L36 651f9716. The check code kbb28_cornercheck.py is unchanged (sha c6680051 asserted). Other pick: compare against the tool lay as it is, which carries real steps, for example L09 top-left 16.36. I set it aside because those steps are in the painted parts, so it cannot be a must-pass.

Lines as written: pass ≤ q75 or < 6; fault > q95 and ≥ 12 (of 255); a tie lies between. q75/q95 are per rail; for example L09 [4.94, 7.35], L44 [3.82, 5.86], L36 [2.84, 4.02]. Reading tolerance: the reading is the mean step in the window. The planted step it should read was measured separately (`kbb30_planted.py`), and the reading met it within ±0.06 of 255 on all 36 plants.

MEASURED, `kbb30-3-colour.tsv`:

| Group | Rows | Held | E_C range | Bins |
|---|---|---|---|---|
| Must-pass (3 fixed bases, every seam, plus unplanted seams of the 36 plant pictures) | 276 | 276 | 0.0–3.18 | 276 pass |
| Plants +6 (R and RGB, top-left and right-bottom, 3 bases); line: tie or fault | 12 | 6 | 2.64–6.19 | 6 pass (broke), 6 tie |
| Plants +12; line: fault | 12 | 6 | 8.45–12.19 | 6 tie (broke), 6 fault |
| Plants +24; line: fault and rise 24 ±1.0 | 12 | 10 (2 broke the rise line only) | 19.77–24.19 | 12 fault |

Verdict: E_C is still not proved under the lines as written; 298 of 312 lines held (MEASURED).

- The must-pass side is proved: every must-pass reading is under its line, at most 3.18.
- Not every plant is over its line. The 6 and 12 plants read their planted step to ±0.06, and that step sits on the bin lines themselves (6 and 12). So 12 bin lines broke, and by the rule those readings are ties.
- L09 right-bottom reads lower because its fixed base still has a −3.2 step there. The readings are R6 2.64, RGB6 4.53, R12 8.45 and RGB12 10.53.
- The 2 as-planted breaks (L09 top-left R24, RGB24: rise 21.9 against 24) are planting faults, not reading faults. R clips at 255 on 14 of 99 px, so the planted step really was 21.9, and E_C read 21.98.

I did not retune lines or plant sizes. One-line question for Planner/root: re-plant off the lines (for example +3 must pass, +18 and +36 must fault, planted on channels with no clipping), or keep the lines and plants as written? My working pick is to re-plant off the lines.

Tool lays with corrected records (reported, not must-pass; MEASURED): L09 has 1 fault (top-left 16.36), 4 ties and 3 passes. L44 has 4 ties (up to 10.23) and 4 passes. L36 has 8 passes. These are real steps in the painted parts.

## 4. The 64 KBB27 readings

All 8 KBB27 lays (p27/lay_m2) align at (0,0) with best 0.0 (MEASURED). The corrected records are identical to the records that were read, so none of the 64 bins change (MEASURED, `kbb30-4-kbb27-bins.tsv`). KBB27 stays 62 passed, 0 fault, 2 not judged.

## Files

- `kbb30-1-align-lays.tsv`, `kbb30-1-align-proof-controls.tsv`
- `kbb30-2-where-the-tool-draws.tsv`, `kbb30-2-predicted-offsets-74-lays.tsv`, `kbb30-lay-record.diff`
- `kbb30-3-colour.tsv`, `kbb30-4-kbb27-bins.tsv`
- `kbb30-code.tar.xz` holds the scripts and JSON readings. No pictures are in it. They stay in /tmp/p30 (lay_fix, colour, exp) until root says they are delivered.
