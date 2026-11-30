# Rouge lite Game: K13b take 3, frozen cut and separate edge reading

MEASURED: the frozen cut **FAILS** with 153 key-hue pixels against zero and a 16.657 dE peak at the measured 80/79 px caps. The unchanged revision 5 bounded search first passes checks 4/5/7/11 with 88/87 px caps, at 1.238 dE maximum. That slice-only result does not change the frozen sheet verdict. The separate edge recovery clears all 153 hue hits but does not fix the starting join.

## Checks 1 to 8

- **Background and cut:** MEASURED corner spread 4/4, 16 px frame p99 9/12, key (250,15,250) in the ordered hue band. One standalone piece, no tiny islands, minimum canvas margin 93 px. The 2,172 × 724 raw is SHA-256 `fdd9c1be5a24898bfcd49bc449d219a065e9ab06d8db21cb23378ccb675ce18d`.
- **Fringe:** MEASURED 153/0 fail frozen; dark contour 0/0 passes. The separate edge way recovers all 153, deepest 2.000 px. One raw blend fit lowered alpha by 15 levels, 152 keep alpha, and no alpha rises or becomes clear. It leaves the same cap coordinates and 16.657 dE starting join.
- **Plain run:** MEASURED the frozen cutter finds 1,826 px plain, 10.201 run/depth against 8.194, and no interior marks. STATED: the holder's separate inner-face probe finds 1,830 px; the frozen K13b line uses the ordered 1,475 px over 180 px depth, not the gold order's 1,465 px.
- **Cap comparison:** STATED the holder's rev 2 p90 at 10.592 dE was a tie around the older 10 dE line. It is not a rev 4 tie: the frozen measured 80/79 px cap pair gives 7.724 dE against 10, 0.289% alpha difference against 5%, and 0.006 width difference against 0.150 of paint height. All three pass. At the bounded reslice the values are 7.358 dE, 0.257% and 0.006, also passing.
- **Reading, size and exports:** MEASURED zero confirmed OCR hits, bounding box [94,271,2079,452], 1,985 × 181 px, keyed short-side line 180. Three measured native slices exported under each cut. The holder's one low-confidence rivet reading was a separate tool.

## Check 11 at the iron button's ordered phone widths

All ordered iron cases are 52 pt high, measured at 3 px/pt. These are not the holder's 56 pt simulated boxes. The bounded search used 4 px inward steps plus the exact terminal positions, and checks the starting geometry first. The first candidate that passes check 11 also passes 4/5/7; its 1,810 px run is 10.112 against 8.194.

| Use | Measured 80/79 px caps | First passing 88/87 px caps |
|---|---:|---:|
| 120 × 52 pt, both orientations | 16.657 dE | 1.185 dE |
| 272 × 52 pt, sideways | 16.657 dE | 1.238 dE |
| 361 × 52 pt, upright | 16.657 dE | 1.185 dE |

The three 1:1 phone cards compare the frozen original left to the bounded reslice right. All 36 seam rows and the unchanged revision 5 traces are included, plus the three native reslice crops from the frozen full piece. The original, edge-way and resliced parts are separate diagnostic exports, none an approved replacement.
