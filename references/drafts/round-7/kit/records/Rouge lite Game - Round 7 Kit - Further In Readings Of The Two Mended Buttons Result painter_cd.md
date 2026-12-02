# DUSK KNIGHT | PCD33 | Mend 1 follow-up edge reading

MEASURED: reviewed Tue 2026-12-01 at 17:55–17:56 MST (clock: `TZ=America/Boise date`). STATED: Project Planner's 17:50 MT second-mend ruling (recorded in `r6/pp/in/mail_pp_dec1_1751.txt`) says to include the remaining stretches where the 8× reading calls them the key's line. This is a read-only visual review, not approval, a change to the art, or a new cutter reading.

## Scope and rule

- **MEASURED, identity:** Used the read-only copies under `r6/kit/out/pab53/land_r15/redraw/`, matching the request and the after entries of `facts.json` by bytes, MD5 and SHA-256. The iron file is 1500×156 RGBA, SHA-256 `b233528e28d3d8fcab14ba7bdf4a2e23fe2f403ce92be0bf1c4bf48e56d2c708`; the small gold file is 1278×192 RGBA, SHA-256 `d4fec92dd4714945e9408370e619a146716167002bced0cbaefe657c8e927d2f`. STATED: these are on main; no Git check was ordered or performed.
- **MEASURED, reconciliation:** Recomputed Mend 1 class K on the 8-bit straight RGBA decode: `A > 0` and either `B − G ≥ 10`, or both `B − G ≥ −5` and `R − G ≥ 60`. The root-loose gate (`A > 0`, `R − G ≥ 40`, `B − G ≥ 20`) is entirely inside class K here. The visible and opaque counts match every listed rule/position entry in `mend1.json` (28 checks). Opaque means `A = 255`.
- **MEASURED, exclusions:** Did not re-read iron y=3 (PCD32 F048), iron x=0 (F049/F050), or gold y=191 (F051/F052). Whole-line exclusions remove 6, 43 and 65 class-K pixels respectively; these K counts are not the PCD32 detector counts and do not newly judge any of those pixels. The Mend 1 cleared lines, iron y=0 and gold x=0, have zero class-K pixels left. Of 411 class-K pixels across both current files, 114 are on previously read lines and 297 are in this hand-in.
- **MEASURED, view and coordinates:** Every new class-K candidate was read on RGB (128,128,128) with nearest-neighbour 8× scaling. Each lossless PNG tile has a clean view on the left and a locator on the right marking the original candidate run. `view_id` locates the tile in `PCD33-8x-01.png` through `PCD33-8x-13.png` (20 original IDs per sheet except the last). Coordinates are zero-based and inclusive in the source image; a row has fixed y, a column has fixed x. The nearest image edge determines the axis (tie order top, bottom, left, right); contiguous K pixels along that axis form a run. There were 241 runs before visual sorting. Mixed runs were split at changes in reading, so a view ID can be repeated for adjacent, non-overlapping stretches in the TSV.

## Counts by eye

MEASURED: Each cell is stretches / pixels / opaque pixels. Nearest-edge distance is in pixels and is not distance from the bevel or alpha contour.

| File | Scope | Key line | Cannot tell | Piece colour | Total |
|---|---|---:|---:|---:|---:|
| `button.iron.normal.png` | Inward, ≥1 px | 30 / 36 / 6 | 42 / 51 / 1 | 0 / 0 / 0 | 72 / 87 / 7 |
| `button.iron.normal.png` | Unread outer edge | 0 / 0 / 0 | 2 / 2 / 0 | 0 / 0 / 0 | 2 / 2 / 0 |
| `button.small.gold.normal.png` | Inward, ≥1 px | 43 / 49 / 0 | 135 / 143 / 0 | 8 / 8 / 1 | 186 / 200 / 1 |
| `button.small.gold.normal.png` | Unread outer edge | 1 / 1 / 0 | 6 / 6 / 0 | 1 / 1 / 0 | 8 / 8 / 0 |
| **Both** | **All newly read** | **74 / 86 / 6** | **185 / 202 / 1** | **9 / 9 / 1** | **268 / 297 / 8** |

- **Iron:** Most clear finds form the plum stair-step outside the bright bevel, especially on the upper-left slope. There is also a dark-violet fleck at x=1492, y=133, beyond the lower-right dark rim; the neighboring y=134 pixel in the same candidate run cannot be distinguished at 8×.
- **Small gold:** Clear pink and violet pixels follow both upper shoulders. A few wine or purple flecks project beyond the dark lower bevel. The newly read outer-edge key pixel is row 0, x=30 (RGBA 171,15,57,49). The warm shaded lip on the opposite side at x=1277, y=31 reads as the piece's own upper bevel. The inward gold piece-colour pixels are warm shaded lip or dark-brown edge shading.
- **UNKNOWN:** The uncertain stretches include very faint candidates on mid-grey and muted transitions that cannot be separated from the soft bevel by eye. Class K alone is not evidence of a visible key line; this review does not determine source or appearance on a different background. No non-K pixels were newly classified.
