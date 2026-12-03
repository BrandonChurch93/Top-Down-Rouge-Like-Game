# PAB82-B item 1: row 32, line a., the m7-keyed clause in the maker's words

painter_ab, run at about 12:16 PM MT on Wed Dec 2 2026. Runner: k7x82c.py, a new file. All numbers come from PAB82-ROW32-K7X.tsv and are MEASURED.

My first reading (PAB82-ROW32.md, -K7BANDS.tsv) stays as it is.

## The clause as root restated it
Px keyed from m7 equal m7 at shift (0,0), plus an offset for each channel. The offset is the same for every keyed px of one column x and changes smoothly along x.

## Proof of the counter
Plants on a copy where every keyed px is m7 + (−3,−6,−5):

| plant | reads |
|---|---|
| base | 0 px off; max step 0 in R, G and B |
| one px set +1 in G at (1268,439) | exactly that px off; steps unchanged |
| a step of 2 in B between neighbouring columns 1200 and 1201 | 0 px off; B max step 2, with 0 steps of 1 and 1 step over 1; R and G 0 |

Result: proved.

## Measures on the third file
- Keyed px: 7,464, in 233 columns from x 349 to 1381.
- Gaps in x: 2, between columns 360 and 370 and between columns 393 and 1185. Columns across a gap are not counted as neighbours, which leaves 230 neighbour pairs.
- Keyed px that do not carry their column's offset: 0 (the rule is 0).

Steps between neighbouring columns (the rule is at most 1):

| channel | largest step | steps of 1 | steps over 1 |
|---|---|---|---|
| R | 1 | 3 | 0 |
| G | 1 | 1 | 0 |
| B | 1 | 3 | 0 |

Column offsets (R,G,B), in runs of equal offset:

| columns | offset |
|---|---|
| 349–359 | (−1,−6,−5) |
| 360 and 370–393 | (−2,−6,−5) |
| 1185–1262 | (−3,−6,−5) |
| 1263–1274 | (−3,−6,−4) |
| 1275–1298 | (−4,−6,−4) |
| 1299–1307 | (−3,−6,−4) |
| 1308–1327 | (−3,−6,−3) |
| 1328–1339 | (−3,−5,−3) |
| 1340–1381 | (−3,−5,−4) |

The first reading's 8 x-bands are these column runs.

## Bins
- The clause: passed.
- Line a. of row 32, read anew: passed. Every other line of a. held in PAB82-ROW32.md:
  - 0 px changed outside the masks, on body, on unresolved and on fp_r1 outside REST.
  - The three keys split the masks, sharing nothing and missing nothing.
  - The call px match the raw call + (−1,−4,−3), with 2 px clipped at 0.
  - The 57 left px equal the first pass.

STATED: the order's sigma-35 smooth fit is root's quote of the maker's order. I did not read that order.
