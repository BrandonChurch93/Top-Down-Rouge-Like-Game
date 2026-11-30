# Rouge lite Game: K26 take 1 whole-piece readings

MEASURED: the unchanged cutter finds all eight requested parts and no tiny islands, but the sheet is **FAIL**. Every part retains visible pixels in the ordered key-hue band. The 348 hits are within 1.42 px of the alpha outline, including any hollow boundaries; none is more than 2 px inside. That is consistent with the painter's zero reading after eroding away a 2 px edge, but the unchanged full-piece gate counts the fringe.

- **Check 1:** MEASURED RGB (251, 3, 250) in the ordered magenta band. Corner spread 3 RGB levels against 4; outer-frame p99 10 against 12. All three pass.
- **Check 2:** MEASURED canvas 1,672 × 941 px, 8/8 connected pieces, no islands, minimum edge clearance 59 px and minimum bounding-box gap 49 px. All applicable cutter count and boundary checks pass.
- **Checks 3, 6 and 7:** MEASURED in the table. All eight pass the separate dark-contour check with zero hits, the OCR check with zero confirmed hits, and the fixed-cut 180 px short-side floor. KIT-PARTS line 180 gives the asked paint dimensions; the actual whole pieces remain as measured. The Ready frame's centre is transparent.

| Ordered part | Raw box, half-open | Measured vs asked, px | Visible key hue | OCR |
|---|---|---|---:|---:|
| `cap.round:cap` | [59, 115, 356, 420] | 297 × 305 vs 300 × 300 | 1 | 0 |
| `cap.bumper:cap` | [405, 162, 842, 369] | 437 × 207 vs 440 × 250 | 14 | 0 |
| `cap.trigger:cap` | [898, 90, 1168, 421] | 270 × 331 vs 320 × 380 | 15 | 0 |
| `cap.small:cap` | [1227, 162, 1613, 371] | 386 × 209 vs 320 × 220 | 6 | 0 |
| `cap.stick:cap` | [60, 525, 373, 849] | 313 × 324 vs 320 × 320 | 5 | 0 |
| `cap.dpad:cap` | [445, 516, 784, 849] | 339 × 333 vs 320 × 320 | 125 | 0 |
| `key.square:cap` | [870, 530, 1175, 830] | 305 × 300 vs 300 × 300 | 179 | 0 |
| `frame.ready:frame` | [1260, 494, 1613, 840] | 353 × 346 vs 400 × 400 | 3 | 0 |

MEASURED identities match the painter's two-row order and actual shapes. The size-based cutter swapped the arched trigger and cross-shaped D-pad; its original folder and judgement are unchanged. The correctly named files are byte-identical copies of the keyed whole pieces. No run, slice or check 11 applies. None is cleared for the kit by this report.
