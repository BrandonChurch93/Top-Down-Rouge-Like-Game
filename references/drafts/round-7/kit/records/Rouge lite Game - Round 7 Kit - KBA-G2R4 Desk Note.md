# Dusk Knight: G2R-4 Check 11 desk read

MEASURED: K01 take 3 used the corner numbers, not the run bounds. The ruled slice lowers the worst cap/run window from 12.254 to 6.660 dE on the unscaled-corner lay, still above 2.000. The resulting Check 11 fault is not evidence that the earlier mirrored-run chevron remains. STATED: No kit file, standing cut or bin was changed by this read; this is evidence for the final report, not a look approval.

## Proof and historical cut

- **Held source:** MEASURED: The r5 panel pixels match the attached kit row at SHA-256 `800870d36798207664b24ed19325b48827e7609364b4f2fa659773159558071e`. Replaying the held assay on them matches the entire recorded Check 11 row, including all band values and missing bands. `r7/cutter_r5_work/Runs/K01 t3/R5 Cut/parts.json:1346–1353` holds the limit and the recorded tolerance, 2.000 dE and ±0.000.
- **Known continuous control:** MEASURED: The top run's native crop [726,32,886,52) was split at x806 and rejoined to its immediate next columns, without scaling, mirroring or a blended join. The rejoined pixels match the uncut crop byte for byte. All three bands read, 1.037 to 1.364 dE, PASS. This is a smooth native positive control chosen before the candidate runs, not a claim that every textured continuous patch passes the historic screen.
- **Where and how it cut:** MEASURED: L/T/R/B 87/85/88/86 native px, the larger corner number on each side. Horizontal rails have caps 87/88; vertical rails 85/86. The old test scaled the top strip to 75 laid px (25 pt at 3 px/pt), with all sides sharing the factor 75/85. Runs are centered crops, or alternating mirrored copies if too short, not length-stretched and not same-direction tiles. Upright horizontal rails use one crop, upright vertical rails four copies; sideways horizontal and vertical rails two copies. See `r7/kitcut7_rev5/frozen_rev4/kitchecks4.py:70–92,131–147,236–239` and the held row at `parts.json:1355–1364,1455–1464,1736–1739`.
- **Where the 12.254 sits:** MEASURED: Top rail, left cap/run window, both 361×758 and 734×357 pt phones. The join is at laid x77. The maximum is between x71 and x72, within the left cap, in the middle sampled band, rows [31,44), not on the exact cap boundary and not on a run-to-run mirror. See the held `parts.json:1355–1387,1545–1577`. The separate one-row choke reported at `r7/cutter_r5_work/Delivery/Desk Note.md:14` does not lower it.

## New cut

MEASURED: `Joins.tsv` has all 16 start/end windows across the same two phones, and `Readings.json` has the band rows, alpha gaps and maximum coordinates. Read the native-corner columns for the G2R-4 lay: the retained ends are carried at original pixel size, the run is center-cropped or mirrored to fit, and the same ±6 laid-px Check 11 statistic is applied. The comparison columns preserve the historic global phone scale and change the slices only; that is not the native-corner result.

- **Native corners:** MEASURED: 14 windows have a measured value above 2; two left-rail end windows have no usable bands and are not judged. Peak 6.660 dE, sideways bottom rail at its left cap, across 123→124 at the actual boundary in rows [56,72). Old top-left windows 12.254/12.254 become 4.714/3.951 upright/sideways. No reading is in the stored ±0.000 tie interval. A below-limit partial window would not be a pass. Crops are retained for all windows, including gaps.
- **Same historical scale:** MEASURED: Peak is 7.760 dE, sideways top-left; right-rail windows give no score there at the new slice depths. This corroborates the cap/run fault on the old scale without treating incomplete bands as clean. Neither diagnostic is a rerun of the released composer or a reading at the true layout extrema.
- **Run against itself:** STATED: The held assay gives `seam_read` only its two cap/run boundaries; it does not instrument the interior mirror joins. No number is claimed for the cosmetic iron or stone line. That phone lay remains with knight_builder_b.

## Side calculations and the five other bins

MEASURED: Each cell gives corner / further-in shared-rail run bound (run ÷ corner), followed by the number used. Right and bottom depths are measured inward from the far image edge. A ratio equal to 1 selects the corner; beyond 1.5 the rule would also keep the corner. The calculations use the attached `kit_parts_measured.json` as written, including the unsound 232 px corner diagnostic on the heavy default frame; no better corner is supplied by this test.

| Frame | Left | Top | Right | Bottom | Held piece bin and its basis |
|---|---|---|---|---|---|
| panel.frame, K01 t3 | 87 / 124 (1.425), run 124 | 85 / 100 (1.176), run 100 | 88 / 124 (1.409), run 124 | 86 / 96 (1.116), run 96 | Fault, Check 11; retest above. |
| card.frame.default, K06 t1 | 232 / 47 (0.203), corner 232 | 47 / 60 (1.277), run 60 | 49 / 47 (0.959), corner 49 | 48 / 60 (1.250), run 60 | Not judged; corner/join not scored. Default 8 pt phone diagnostic 16.366 dE, not its bin. `r7/K06_take1_review/Desk Note.md:12`. |
| card.frame.gold, K07 t2 | 43 / 43 (1.000), corner 43 | 46 / 45 (0.978), corner 46 | 44 / 52 (1.182), run 52 | 52 / 45 (0.865), corner 52 | Fault; painted specks repeat along the top rail in the long lay. Default 8 pt phone diagnostic 8.178 dE is separate. `kit_parts_status.tsv:18`; `r7/K07_take2_review/Desk Note.md:3,10`. |
| card.frame.cosmetic.1, K21 t1 iron | 79 / 88 (1.114), run 88 | 79 / 87 (1.101), run 87 | 80 / 78 (0.975), corner 80 | 82 / 80 (0.976), corner 82 | Not judged; no full frame read. Old 37.743 dE diagnostic cut at band widths, not a scored Check 11. `kit_parts_status.tsv:54`; `r7/K21_take1_review/Desk Note.md:12–14`. |
| card.frame.cosmetic.4, K22 t2 stone | 83 / 87 (1.048), run 87 | 82 / 96 (1.171), run 96 | 86 / 82 (0.953), corner 86 | 82 / 82 (1.000), corner 82 | Fault; Check 4 span and real-lay repeat counts, not Check 11. Default 8 pt phone diagnostic 16.691 dE, not its bin. `kit_parts_status.tsv:57`; `r7/K22_take2_review/Desk Note.md:3–12`. |
| card.frame.cosmetic.6, K23 t1 bone | 84 / 105 (1.250), run 105 | 106 / 108 (1.019), run 108 | 84 / 105 (1.250), run 105 | 111 / 110 (0.991), corner 111 | Fault; Check 4 spans, later bounded real-lay left and right fail. Default 8 pt phone diagnostic 63.796 dE, not its bin. `kit_parts_status.tsv:59`; `r7/K23_take1_review/Desk Note.md:3–12`. |

STATED: None of those five bins rests on a corner-cut Check 11 decision, so none was rerun for a bin. Kit records keep their own numbers; the side calculations are a separate G2R-4 read.
