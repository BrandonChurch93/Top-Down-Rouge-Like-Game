# Rouge lite Game: K09 take 1, frozen cut

MEASURED: all four cuts fail at least one frozen gate. Checks 1 and 2 pass: key (250,3,251), corner spread 3/4, frame p99 10/12, four pieces of four, zero tiny islands, minimum margin 60 px and minimum box gap 63 px. All four clear OCR and the dark contour subcheck. The supplement reads the phone boxes that are stated, using the unchanged check 11 measure without replacing the frozen verdict.

| Painted part | Size | Check 3, visible hue | Check 4, run/depth | Check 5, caps | Checks 7/8 |
|---|---:|---|---|---|---|
| Stat plate | 1,551 × 159 | 121, FAIL | 1,359/152 = 8.941 vs 8.111, PASS; no interior marks | 96/96 px; 8.077 dE, 0.160% alpha mismatch, same widths, PASS | Slice location measured; keyed size 159/180 FAIL; no exported set |
| Unselected chip | 1,167 × 218 | 0, PASS | 1,018/218 = 4.670 vs 4.727, FAIL; no interior marks | 74/75 px; 7.577 dE, 1.132% alpha mismatch, width delta 0.0046, PASS | Size PASS; three measured exports kept as diagnostics |
| Count bubble | 285 × 289 | 3, FAIL | Not applicable | Not applicable | Size PASS; fixed crop |
| Selected chip | 1,168 × 217 | 16, FAIL | 689/216 = 3.190 vs 4.727, FAIL; no discrete interior marks | UNKNOWN: no measured true cap endpoints | Size PASS; no supported cap/run set |

The stat run passes the cut's run/depth gate even though the raw run is fewer pixels than the 1,460 px ask. Its 159 px short side fails independently. The holder's 5 px figure for the selected chip came from a different inner-face probe; it is not the frozen pooled 689 px, and neither indicates a passing run.

## Check 11 and take count

- **Stat plate:** MEASURED FAIL at both stated maximum phone boxes with 96/96 px caps: 2.407 dE at 313 × 53 pt upright and 3.709 dE at 360 × 48 pt sideways, against 2.0. The narrow cases are UNKNOWN; there is no stated minimum.
- **Unselected chip:** MEASURED FAIL at the stated common minimum 56 × 32 pt with 74/75 px caps, peaking at 18.692 dE. The order does not specify either maximum.
- **Selected chip:** UNKNOWN even at the stated 56 × 32 pt minimum: the cutter does not establish endpoints. No center crop was passed off as a join.
- **Count bubble:** No joins; check 11 does not apply. This supplement cannot promote any piece: moving stat slice lines does not change the failed size floor; moving the unselected chip's lines inward only shortens its already short run. No alternate cap cuts were made.
- **Check 13:** STATED, not a pixel test. This is the first take of the method, per the holder's log; the second same-way try is not yet spent. The two-try method change has not been triggered. The holder is waiting for root's direction, and no new image was made.
