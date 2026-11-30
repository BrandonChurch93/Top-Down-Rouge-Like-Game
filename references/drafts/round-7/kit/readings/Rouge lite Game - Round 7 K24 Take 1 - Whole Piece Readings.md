# Rouge lite Game: K24 take 1 whole-piece readings

MEASURED: the unchanged cutter finds five of five requested parts, but the sheet is **FAIL**. One extra one-pixel non-key island sits at raw [412, 696], and all five pieces fail the visible key-hue line. All five pass the separate dark-contour check and the OCR check, with zero hits in both.

- **Check 1:** MEASURED key RGB (3, 249, 5) is in the ordered green band. Corner spread 3 RGB levels against 4; outer-frame p99 4 against 12. All three key readings pass.
- **Check 2:** MEASURED canvas 1,672 × 941 px, five kept pieces against five ordered, one extra one-pixel island against zero. Canvas clearance 63 px passes the cutter's greater-than-zero gate. Two adjacent node box gaps, 45 and 43 px, are narrower than the stated 48 px painting target, not a separate cutter fail.
- **Checks 3, 6 and 7:** MEASURED in the table below. All are fixed, whole crops. All pass the 180 px keyed short-side floor. The KIT-PARTS line 179 dimensions are the asked paint sizes, not adopted pixel bounds.

| Ordered part | Raw box, half-open | Measured vs asked, px | Visible key hue | OCR |
|---|---|---|---:|---:|
| `node:cleared` | [63, 98, 416, 453] | 353 × 355 vs 340 × 340 | 94 | 0 |
| `node:current` | [461, 99, 812, 453] | 351 × 354 vs 340 × 340 | 105 | 0 |
| `node:open` | [855, 100, 1206, 453] | 351 × 353 vs 340 × 340 | 9 | 0 |
| `node:locked` | [1254, 99, 1607, 453] | 353 × 354 vs 340 × 340 | 12 | 0 |
| `panel.crest:crest` | [165, 544, 1508, 873] | 1,343 × 329 vs 1,400 × 380 | 281 | 0 |

MEASURED identities follow the painter's stated left-to-right order and the visible materials: red wax, gold, iron with a gold rim, and dark iron. The cutter's size-based assignment can swap same-size nodes; its original files and report are kept unchanged. The identity-named files are byte-for-byte copies with only the names mapped. They are not an approval; no run, slice or check 11 applies.
