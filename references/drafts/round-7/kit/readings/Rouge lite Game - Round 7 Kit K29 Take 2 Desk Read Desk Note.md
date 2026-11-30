# Rouge lite Game: K29 take 2, plaque and groove edit

MEASURED: The plaque clears all 50 of its prior r5 dark-hit coordinates on the bottom edge, but r5 Check 3 still fails at one new pixel on the lower left bevel, raw (78,255). It is 3.606 px from the nearest clear sample at (75,257) and is rgba(9,1,7,255) in the cut. Frozen Check 3 clears, with bright fringe 1346 to 0 and dark fringe zero. The r5 limit remains zero. STATED: This was the second take.

MEASURED: The groove's bright warm count drops from 2279 to 2 using OpenCV HSV hue 10 to 35, saturation at least 70 and value at least 180 on the raw keyed paint. The two pixels are at (279,659) and (279,660), near the outer top edge, not a line around the trough. Both groove takes clear stock run, marks, mirror, slice export and fringe in both cuts; take 2 r5 run is 556 px against 557 px on take 1.

| MEASURED piece | Frozen run px, take 1 to take 2 | R5 run px, take 1 to take 2 | R5 run ratio, take 1 to take 2, against line | R5 Check 5 tone, take 1 to take 2 | R5 bright/dark fringe, take 1 to take 2 |
|---|---:|---:|---:|---:|---:|
| plaque.land | 1465 to 1464 | 1465 to 1464 | 7.010 to 7.005, against 5.078 | 3.345 to 2.393 dE | 0/50 to 0/1 |
| bar.groove.track | 557 to 553 | 557 to 556 | 2.704 to 2.686, against 2.000 | 2.626 to 2.169 dE | 0/0 to 0/0 |
| bar.health.track, standing comparison | 1177 to 1178 | 1177 to 1178 | 5.686 to 5.691, against 4.856 | 2.942 to 2.593 dE | 0/0 to 0/0 |
| plate.pointed, standing comparison | 600 to 599 | 600 to 599 | 2.927 to 2.922, against 2.233 | UNKNOWN on both | 0/0 to 0/0 |

MEASURED: Both standing pieces changed at the same raw coordinates: 36,488 of 267,566 take-1 health paint pixels (13.64%) and 17,964 of 143,344 pointed paint pixels (12.53%) change by more than 12 in at least one RGB channel. Frozen health bright fringe rises from 1 to 241; r5 clears both. Frozen pointed bright fringe declines from 58 to 9 and r5 clears both, but frozen take 2 loses the supported endpoints and its three take-1 exports. The right candidate is now 97 px against support of 96.300 frozen and 96.160 r5. UNKNOWN: Stock pointed mirror and slice export in both take-2 cuts. STATED: These are comparisons only; the earlier 100 px widened-support diagnostic belongs to take 1.

MEASURED: Both engines auto-swap the bottom names again. The scoped v3 binding restores their painted identities, leaving the whole-cut bytes identical to stock by position. All four take-2 runs and mark checks pass and no OCR is confirmed. Both engines export three diagnostic slices each for the plaque, groove and health track. Raw is 1672×941 with four pieces, key (249,5,251), corner spread 2.50 against 4.00, frame p99 10 against 12. UNKNOWN: Stock Check 11 on all four pieces. No alternate lay was scored.
