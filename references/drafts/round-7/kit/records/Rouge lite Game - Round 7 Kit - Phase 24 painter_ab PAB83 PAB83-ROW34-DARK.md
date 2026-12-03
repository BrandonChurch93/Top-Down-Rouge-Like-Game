# PAB83: row 34, line d., the dark patch: can the reader tell edge shading from a new patch?

painter_ab, Wed Dec 2 2026. The script is dark83b.py. All figures come from PAB83-ROW34-DARK.tsv and are MEASURED unless marked.

## The reader, unchanged from job82d.py
- L* is blurred with a σ4 Gaussian.
- Px under the threshold of 23.04 (row 34's) are kept.
- A place is an 8-connected run of 25 px or more inside the read mask.
- Each parent's own threshold, by the same rule, is given beside the result for the record.

## A first run, renamed and kept
dark83.py laid the must-fail plant (cast shadow: a 30x12 box at 0.55 brightness) at the band's densest window, x 255–285, y 510–522.

That window fell inside a place the parent already has, [242,500,330,527). The plant only grew that place from 1,007 to 1,027 px, so it shows nothing about a new patch.

The run's .tsv is kept as PAB83-ROW34-DARK_NOT-PROVED-plant-fell-in-a-parent-place.tsv. dark83b.py, a new file, keeps that plant and adds a second one away from all parent marks.

## The marked place, re-read
- On row 34 take 2, on the laid px: 1 place, [361,469,367,475), 25 px.
- Its blurred L* runs from 22.15 to 23.02 (mean 22.59).
- Its px lie 4.12 to 8.49 px from body_matte_r1.

## The band (STATED definition)
The band is every px that:
- lies outside body_matte_r1, at an Euclidean distance of 8.49 px or less from the matte (the farthest the marked place lies);
- lies in none of paint_fp_r1, paint_fp_far_r2, paint_fp_rest_r2, old_mark_r1, unresolved_r1 or unsupported_floor_r1.

It runs all the way round the toad. Its lower part takes in the toad's own cast shading on the floor.

## Results
| sample | band px | places marked | px marked | places per 1,000 band px | places of 25–50 px (sizes) |
|---|---|---|---|---|---|
| row 34 parent | 10,068 | 8 | 3,287 | 0.795 | 0 (smallest 55) |
| row 34 take 2 | 10,068 | 8 | 3,287 | 0.795 | 0 |
| row 32 parent | 9,244 | 9 | 3,671 | 0.974 | 1 (27) |
| row 33 parent | 10,640 | 12 | 3,549 | 1.128 | 4 (28, 37, 43, 48) |
| row 34 laid px within 8.49 px of the matte | 97 | 1 | 25 | 10.3 | 1 (25) |

- Row 34 take 2 equals the parent on 10,068 of 10,068 band px. Its marks agree with the parent's px for px, so the two counts agree.
- Every place, with its box, px and blurred L* range, is in the .tsv. The large places are the toad's cast shade under its body, from 1,000 to 1,346 px.
- The parent places closest in size to the laid mark:
  - row 32: [114,407,121,413), 27 px, blurred L* 22.14–23.03 (mean 22.62);
  - row 33: [207,309,213,316), 28 px, blurred L* 21.53–22.98 (mean 22.19).
- For the record, each parent's own threshold gives row 34: 23.22, 8 places; row 32: 21.11, 9 places; row 33: 21.30, 9 places.

## The plant as the yardstick of a new patch
The second plant is the same cast-shadow plant, laid in the row 34 parent's band where the parent has no mark within 20 px. It sits at x 263–293, y 312–324, above the toad, and is clipped to the band, giving 256 px planted.

- The reader marks 1 new place of 29 px, all on the plant, at [267,315,276,320). Its blurred L* runs from 21.45 to 23.03 (mean 22.23).
- Blurred L* on the plant px averages 36.23 before the plant and 27.77 after.
- Weaker plants on the same px are not marked: 0 places at ×0.85, ×0.90 and ×0.95.

## What the numbers show
- MEASURED: the reader marks untouched parent shading in this band at 0.795, 0.974 and 1.128 places per 1,000 band px (rows 34, 32 and 33). The one laid-px mark is 1 place in 97 laid px of the same band (10.3 per 1,000).
- MEASURED: at the run floor, a real new patch (the plant gives 29 px, mean blurred L* 22.23) and the parent's own small shading places (27 px at 22.62, 28 px at 22.19) carry the same size and the same blurred L*. So does the laid mark (25 px at 22.59).
- So, by these numbers, a mark at the run floor on this edge cannot be told from the parent's own shading by this reader. The test is not proved for that question, so nothing new is binned. Line d., dark patch, of row 34 stays not judged, with these numbers beside it.
- UNKNOWN: whether 1 place in 97 px against about 1 in 1,000 means anything. A sample of 97 px is too small to say. The laid px also lie in the toad's lower-right corner, where the parent's shading is densest; my reading at 400% in PAB82-B is STATED, not measured.

## Files
Files are listed by SHA256SUMS. Nothing was written outside r6/marks/out/pab83/. No Git.
