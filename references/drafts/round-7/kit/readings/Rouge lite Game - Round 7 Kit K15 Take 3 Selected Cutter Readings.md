# Rouge lite Game: K15 take 3 selected cutter readings

MEASURED: take 3 selected clears check 12 at 1,323 of 1,323 px, with no break or studs, compared with take 1's 778 of 1,324 px. The actual mixed pair passes size, outline and corner matching. The selected plate still fails the unchanged phone-join check. Revision 5 found no passing slice-only move on the tested grid. The edge-fed feather lay passes at 1.87 dE as evidence only, not an adopted remedy or an approval.

## Selected-only cut and mixed pair

MEASURED: revision 4 identified the selected crop as `[61,413,1474,606)`, 1,413 × 193 px, matching the painter's box and size. The greatest raw difference outside the selected union box is 159 RGB levels. Only the selected WebP from take 3 was retained. The plate paired with it is take 1's unselected, 1,414 × 193 px; both square pips remain take 1's. Neither the other take 3 components nor their new pixel values contribute to the proposed pair.

| Check | Reading | Line | Result |
|---|---|---|---|
| 1: key | Corner spread 4 RGB levels; 16 px outer-frame p99 spread 9 RGB levels; measured key (249,15,250) | ≤4; ≤12; inside asked magenta hue band | PASS |
| 2: connected cut | 4 components to identify the sole selected export; nearest component to canvas edge 61 px | 4; >0 px cutter gate | PASS |
| 3: fringe | Bright key hue 0 px. Dark contour 915 to 0 px after the unchanged RGB-only recovery | 0 bright and 0 dark residual px | PASS |
| 4: full plain run | 1,286/191 px = 6.733 run per depth; 0 marks; contiguous source columns `[65,1351)` | 1,369/294 = 4.656; 0 marks | PASS |
| 5: selected cap mirror | Low-pass p90 7.575 CIE76 dE; reflected alpha mismatch 1.819%; cap-width delta 0.0155 of paint height | ≤10.000 dE; ≤5%; ≤0.15 | PASS |
| 5: actual mixed pair | 1 px greatest width/height difference; aligned alpha mismatch 0.536% | ≤5 px (tie ±2); ≤3% (tie ±1) | PASS |
| 6: reading | 0 confirmed text hits | 0 | PASS |
| 7: slices and size | Native caps 65/62 px; center `[65,1351)`; short side 193 px | Measured half-open slices; ≥180 px | PASS |
| 8: slice delivery | 3 native diagnostic slices from the selected plate only | 2 caps and 1 plain run, ordered way 0 | PASS |
| 9: way 1 | Ordered way 0, no way 1 acceptance test | Not applicable | N/A |
| 10: way 3 | Ordered way 0, no way 3 acceptance test | Not applicable | N/A |
| 11: phone joins, revision 4 | 3.318 dE, right join top band, 115 × 52 pt, laid columns 294 to 295 | ≤2 CIE76 dE in every measured band and pair | FAIL |
| 11: phone joins, revision 5 | Same 3.318 dE at the measured caps. No passing slice pair among 1,083 fitted grid candidates. Best observed one-end/equal move 141/62 px at 3.155 dE; its width mismatch also fails check 5 (0.409 vs 0.15) | ≤2 CIE76 dE; 4/5/7 must still pass after shift | FAIL |
| 12: whole inner face | 45 px inset, box `[45,45,1368,148)`; accepted inner `[0,1323)`; 1,323 px plain and no first break; 0 compact or cross-depth marks | Entire 1,323 px inner width; 0 marks | PASS |
| 12: whole plate studs | 0 stud or rivet candidates | 0 | PASS |
| 12: actual mixed-pair corners | TL 0.105%, TR 2.568%, BL 1.802%, BR 1.593%; greatest 2.568% | ≤5% | PASS |
| 13: attempt rule | STATED first try by the changed selected-only edit method | No more than two by the same method | PASS, procedural |
| 14: approved-sheet icon cutter | Not an icon | Not applicable | N/A |

## Independent checks against the painter's readings

- **Box and re-encode:** Confirmed the selected bounds and 159-level maximum change outside the union. The mixed-pair alpha score is 0.536%, not 0.470%, under the unchanged revision 4 aligned alpha method. Both readings pass the 3% line; no whole-plate score is taken from the re-encoded t3 mate.
- **Mirrored end caps:** The original revision 2 cutter independently reproduces the older 10.847 dE tie at its 10 dE line with a ±1 dE tolerance. The unchanged revision 4 low-pass native-cap comparator reads 7.575 dE and passes at 10, using a different cap finding and comparison method. These are not interchangeable.
- **Old inner-face tone probe:** Independently reproduces 1,263/1,323 at dev96 ≤8.0, with the first break at inner column 1,263 (selected-local 1,308; raw 1,369), then inner columns 1,264 and 1,265 at 8.225, 8.776 and 9.240 dE respectively across the three columns. At ≤10.0 no break appears and 1,323/1,323 is plain. Neither old probe changes revision 4's gate, which reads the entire interval plain without interruption.
- **Revision 5 diagnosis:** Tested 88, 115, 176.5 and proposed 180 pt widths at 52 pt high and 3 px/pt. The narrowest 264 px lay holds at most 250 combined laid cap pixels, leaving the existing 14 px run needed for the windows. The run's greatest band p95 is 1.641 dE, below 2. The edge-fed/feather lay reads 1.871 dE and passes on tested sizes as evidence only; the mirrored lay reads 4.069 dE and fails. No alternate composition was adopted.

Full laid seam traces, baseline CSV, source tone chart and numeric slice search are under `revision5/`. The native pair sheet shows the actual t1/t3 pair. MEASURED: the fresh post-t3 replay passed all 43 frozen controls; control verdicts, target readings, tolerances and the lock matched before and after. The result is a working reading for Planner, not approval.
