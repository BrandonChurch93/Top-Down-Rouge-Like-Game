# Rouge lite Game: K08 take 1, slice line and scroll supplement

MEASURED: This desk supplement reads the already delivered take. The frozen verdict, 26 px gap and 42 px margin against the 48 px order remain on record. There is no repaint, change to the cutter, or art approval. Paint order identifies the third piece as the dark track and the fourth as the gold thumb; the old size-assigned filenames reverse those names.

## Both bars at phone size

STATED: The phone scale is 3 px per point. The upright cases are boss 225×16 pt and XP 386×12 pt. The sideways widths 300 and 836 pt are carried forward as PROPOSAL, with the same respective heights. Way 3 keeps the caps, reads each row median from the remaining native plain run and adds the same iron field at grain gain 0.35. The search grows either cap only into its measured initial plain run, holding at least 387 native px for boss and 383 for XP to keep the ordered run/depth. It tested 3,730 and 4,466 cap pairs on a 4 px grid, with exact terminal widths and local 1 px refinement. These are best tested results, not claims about untested pairs.

MEASURED: The whole caps are not under 2 pt. At start they are 9/9 laid px for boss and 12/12 for XP, but their last painted ornament lies close enough to the join that the full window still reads the cap's own work. In the limited version we project the original measured ornament endpoint through the cap's resize, count from the last ornament column as the boundary, and keep the full run side. For the starting slice this leaves just the boundary column of the cap as the anchor. This is separate from the full-window measurement, not a replacement for it.

| Use | Starting full / limited, r4 dE | Starting full / limited, r5 dE | Best exact join, r5 dE; caps near/far and slice positions | Best limited-window result, r5 dE; caps near/far |
|---|---:|---:|---|---|
| Boss upright | 50.573 / 2.755 | 55.262 / 2.767 | 0.387; 47/84, [47,648) | 0.561; 60/159 |
| Boss sideways | 50.573 / 3.176 | 55.262 / 3.190 | 0.287; 66/154, [66,578) | 0.528; 154/160 |
| XP upright | 19.046 / 2.724 | 19.867 / 2.775 | 0.357; 191/202, [191,617) | 0.794; 110/120 |
| XP sideways | 19.046 / 2.724 | 19.867 / 2.775 | 0.366; 78/282, [78,537) | 0.777; 102/109 |

MEASURED: The two uses prefer different individual optima, but each bar has a shared slice below 2 dE on the proposed limited reading. The least-movement sampled shared slices were boss 35/45 caps with run [35,687), limited 1.976/1.951 dE upright/sideways, and XP 68/69 with run [68,750), limited 1.967/1.691 dE. The matching whole-window readings are boss 62.982/62.982 and XP 14.228/14.228 dE. The shared minimal cuts also pass the same geometric cap-pair screens: boss cap tone 5.183 dE, alpha mismatch 0.785%, width delta 0.053 of painted height; XP 2.736 dE, 0.370%, 0.005 respectively. Planner's check selection is UNKNOWN.

MEASURED: Both window readings can also pass together without sacrificing the cap-tone, cap-width or outline screens. The smallest such sampled shared candidates are boss 50/59 with run [50,673), 13/15 phone cap px and full 1.278/1.060 dE; and XP 85/97 with run [85,722), 16/18 phone cap px and full 1.880/1.880 dE (limited 1.110/1.093). Cap tone and width delta read 4.336 dE and 0.047 for boss, and 2.533 dE and 0.063 for XP. These deeper slice lines leave respectively 623 and 637 native plain pixels. Both are diagnostic recuts only.

## Check 10: slow change in the same unit as grain

MEASURED: Earlier counts used p95-minus-p05 of slow L* versus the grain for each fully opaque depth row. The new comparison uses CIE76 dE, smooths native samples along each row at sigma 6 px, and measures the two smoothed endpoints; grain is the p95 length of the unsmoothed colour residual in the indicated row. The table pairs the greatest slow end-to-end change with the grain on that same row and shows the median of the per-row grain readings. The CSVs also show the largest within-run slow spread, to avoid equating a matched start/end with a flat row.

| Painted piece | Earlier r4 row count | R5 endpoint change greater than grain | Largest endpoint change dE | Same-row grain dE | Median row grain dE |
|---|---:|---:|---:|---:|---:|
| Boss bar | 139/182 | 21/182 | 9.117 | 2.692 | 1.951 |
| XP bar | 152/182 | 35/182 | 11.018 | 16.114 | 1.959 |
| Dark track | 190/204 | 170/204 | 20.586 | 6.662 | 2.177 |
| Gold thumb | 204/204 | 77/204 | 16.955 | 8.724 | 5.400 |

## Painted scrolls

MEASURED: The dark track has 485 px free of the rung marks in r4, native [31,516), and 484 px in r5, [31,515). Both clear 360 px. The four r4 groups sit at local y [516,518), 522, 534 and 536 (raw y 590–591, 596, 608 and 610). The CIE76 medians against the nearby face, in the middle half of each marked row, are 3.690/10.719 dE for the first group and then 11.766, 6.756 and 9.548 dE. R5 reads 3.657/10.799, 11.851, 6.796 and 9.600 dE at the same raw rows. Its mark detector widens the first group to [515,518) and no longer calls y536 a separate group; the fixed-coordinate colour read is retained. The 4× crop shows the marks at the foot of the rim, not spread throughout the face.

PROPOSAL: The dark track starts from the rim-only r5 cap bounds of 31/23 px and advances only into the confirmed plain stretch. At 6 pt across and the proposed 96 pt length, those caps lay at 3/2 px. The full window is UNKNOWN because it does not fit; the maximum adjacent sample seen in its clipped view is 30.526 dE and the limited reading also peaks at 30.526. All 2,850 integer growth pairs that retain at least 410 native px were checked. There is no first passing addition of plain pixels at this footprint: best limited is 3.717 dE at 40/56, run [40,482), phone caps 4/5 px, with full UNKNOWN; even the best exact-pair result is 2.827 dE at 40/82, run [40,456). The 410 px floor preserves the ordered run/depth for the extracted width; it is stricter than the literal 360 px. Real scroll length extrema are UNKNOWN.

MEASURED: Gold thumb r4 mirrored caps read 22.872 dE p90 versus 10, while 1.269% outline mismatch and 0.112 width delta pass their lines. The frozen upper outer bevel is brighter by median 22.268 L* than the corresponding bottom strip. The next cross-bevel zone instead reads only +1.260 L* on median; the inner highlight reverses, with the bottom brighter by 8.899 L*, and the adjacent painted face still differs by 6.920 dE. Thus top-end light and bottom-end shade explain the largest contribution, but this is not just a uniform tone lift of one bevel: the highlight also falls at a different depth and the nearby face is not equal. R5 cap tone remains 21.565 dE p90. The separate 4× top/reflected-bottom comparisons show the placement, before and after the cleanup.
