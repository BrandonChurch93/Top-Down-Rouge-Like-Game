# STATED: Dusk Knight. K17C take 2 at its named uses.

STATED: This is a separate Way 3 read of working pick 55, not an approval, stock rerun or picture change. Stock Checks 10 and 11 remain UNKNOWN. The cuts and the small PNGs here are diagnostic, not art.

STATED: The origin/main order at 90f4974d1b041146f665bd4ac685426e92d167ca gives the four devices in the KIT-PARTS.md table heading and in kit_parts.json, bar.escape.track, drawn_pt. The estimates are by eye from UI57-1_m4, plus or minus 30%. This read uses 3 pixels for each named unit. The order labels the final size in computer px, not pt, so 2280 × 36 is the requested diagnostic, not the computer's native 760 × 12.

MEASURED: The stock cut is 1523 × 227 px with 137/137 px caps and the 1249 px run [137, 1386). The lay scales each cap by height, rounds its width to the nearest pixel, and fills the remaining width from the median colour of each painted run row. No cap is cropped to fit the target card and no painted run is stretched.

STATED: The order specifies low-strength gold-leaf grain but no number. PROPOSAL: gain 0.35, using K28 take 2 fill.goldleaf with the field sampled at 2 px/pt. The lay multiplies the row colour by 1 + 0.35 × (field light divided by its mean minus 1). The gain is also the composer default, not an approved value.

## STATED: Check 11. Both cap-to-run joins.

STATED: The K29 read and unchanged seam_read agree on the reported peaks. Each join has three bands in the middle half of the card's height, each with 13 adjacent-column pairs, alpha at least 250 and at least 80% shared opaque rows per pair. Compare each band's maximum CIE76 distance to 2.000. All six bands are complete for each case in the table. The adjacent pair crossing the join itself is shown separately to distinguish a seam from a nearby cap edge.

| STATED: Named use | STATED: Stock 137/137 px, left/right window peak dE | STATED: Stock exact crossing, left/right peak dE | STATED: First equal native cut clearing the window, left/right peak dE |
|---|---:|---:|---|
| MEASURED: Upright phone, 225 × 8 | 3.265 / 23.617, FAIL | 0.892 / 1.050 | 151/151 px: 1.516 / 1.740, PASS |
| MEASURED: Sideways phone, about 300 × 8 | 3.265 / 23.617, FAIL | 1.226 / 1.259 | 151/151 px: 1.516 / 1.740, PASS |
| MEASURED: iPad, about 420 × 10 | 1.795 / 2.259, FAIL | 1.795 / 1.879 | 148/148 px: 1.410 / 1.755, PASS |
| MEASURED: Computer, about 760 × 12 | 1.658 / 1.274, PASS | 1.658 / 1.271 | Not needed; stock clears |

MEASURED: The equal depth search covered every integer from 77 through 548 native px. The lower bound keeps both full end shapes (73/71 px, first eight columns matching the central alpha contour) and both full stud masks (75/77 px). The upper bound leaves at least 426 px at the measured 213 px depth, preserving the stock order ratio of 460/230 = 2.000. The separate search is not bounded by the stock cap finder’s 161.235 px support window.

MEASURED: A window pass only counts as a recut if the native plain run, marks, mirror, slice and size screens also hold and the exact proposed span is detected as plain. The iPad's 136 px seam reading (1.990 dE) is excluded because its true plain run starts at 137 px and ends at 1386 px. The first common cut is 151/151 px and leaves 1221 px of plain run. The two phone, iPad and computer peaks there are 1.740, 1.740, 1.872 and 1.671 dE, respectively. The 148/148 px iPad-only cut leaves 1227 px.

## STATED: Check 10. Run only, not a stock verdict.

STATED: PROPOSAL: On each laid run row that is fully opaque at alpha at least 250, smooth Lab along the length with a 6 px Gaussian. Compare the smoothed end-to-end distance and the smoothed within-row spread to that row's 95th-percentile residual grain distance. Rows without full coverage are unscored. The spread detects change inside the run even if its ends happen to agree; both readings can include variation from the added field. The spec does not fix a grain separation or a numeric scoring rule for Check 10.

| STATED: Use | STATED: Stock, rows exceeding own grain: ends; spread | STATED: First equal cut, same counts |
|---|---|---|
| MEASURED: Upright phone | 1/14; 14/14 | 0/14; 14/14 |
| MEASURED: Sideways phone | 0/14; 14/14 | 0/14; 14/14 |
| MEASURED: iPad | 0/16; 16/16 | 1/16; 16/16 |
| MEASURED: Computer | 4/20; 20/20 | Not needed for Check 11 |

MEASURED: The largest stock laid-run slow spreads were 4.336, 4.330, 4.386 and 5.660 dE, against 1.776, 1.615, 2.046 and 1.623 dE of grain on those same rows, in use order. On the native painted stock run, separate from the lay, the counts were 35/134 for ends and 134/134 for spread. The proposed spread screen does not clear on any of these lays. That is not a stock Check 10 result.

## STATED: Card geometry and contrast.

STATED: Cap dimensions mean the raster cut rectangle, not its bounding box of solid pixels. Stud size is the opaque bounding box with at least half the projected stud mask; contrast is median CIE76 distance to nearby opaque cap-well paint, excluding other gold. The source studs are 42 × 71 px. The gold-line sizes below are laid length × projected painted thickness, top then bottom. The row counts use the same gold predicate as the native profile (red above 120 and red minus blue above 50), plus alpha at least 250. All lengths are in card pixels.

| STATED: Use and whole piece | STATED: One cap, stock then first equal | STATED: One stud as rendered, median contrast left/right | STATED: Gold lines, stock then first equal |
|---|---|---|---|
| MEASURED: Upright phone, 675 × 24 | 14 × 24; 16 × 24 | 4 × 6 at both cuts; 25.09/23.12 dE stock, 23.36/22.63 dE at 151 | 647 × 0.423 / 647 × 0.529; 643 × 0.423 / 643 × 0.529. Top no gold row; bottom 647/647 then 643/643 gold pixels in one row. |
| MEASURED: Sideways phone, 900 × 24 | 14 × 24; 16 × 24 | 4 × 6 at both cuts; 25.09/23.12 dE stock, 23.36/22.63 dE at 151 | 872 × 0.423 / 872 × 0.529; 868 × 0.423 / 868 × 0.529. Top no gold row; bottom 872/872 then 867/868 gold pixels in one row. |
| MEASURED: iPad, 1260 × 30 | 18 × 30; 20 × 30 | 5 × 8 at both cuts; 25.43/22.94 dE stock, 27.08/26.33 dE at 148 | 1224 × 0.529 / 1224 × 0.661; 1220 × 0.529 / 1220 × 0.661. Top 1058/1224 then 1059/1220 gold pixels; bottom 1224/1224 then 1220/1220, one row each. |
| MEASURED: Computer, 2280 × 36 | 22 × 36 stock | 6 × 10; 22.43/26.03 dE stock | 2236 × 0.634 / 2236 × 0.793. Both lines have 2236/2236 gold pixels, one row each. |

MEASURED: At 24 px high, the upper line projects to 0.423 px and mixes with its neighbouring rows. Its warmest rendered row has median RGB 103/91/58 on both phones, below the gold predicate; the lower line keeps a gold row. Both raw stud masks survive the downscale, but the lay keeps the painted arrow-point outline; it does not turn it into small diamond ends.

STATED: The height-matched Way 3 lay can be made at all four sizes. If "scaled whole" instead means scaling the complete painted strip uniformly before laying, that cannot also reach any named width: it would make widths of about 161, 161, 201 and 242 px, respectively. The named Way 3 instruction supplies the width without stretching. If "gold line channel" requires two separately gold raster rows on the 8 pt phones, that cannot be met by this direct row-median lay with the painted profile and chosen grain sampling. A minimum screen stroke or an explicit rule for subpixel tint is a Project Planner gap, not a new paint fail. The order's "small diamond ends" describes a different outline than the standing paint; no shape is changed here.

UNKNOWN: No result here establishes the untested sizes within the plus or minus 30% estimates, or native computer rendering. No stock verdict changes.
