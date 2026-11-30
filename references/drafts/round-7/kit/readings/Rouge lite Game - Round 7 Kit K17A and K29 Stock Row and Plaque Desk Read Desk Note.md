# Rouge lite Game: K17A plate.row stock comparison and K29 plaque fringe

MEASURED: K17A row take 2 fixes the only failing r5 stock row: the top rail goes from 638/51 = 12.510 to 1093/51 = 21.431 against 18.000. All four r5 rail runs and all mark rows pass on take 2. The frozen bright fringe count falls from 1208 to 999 but remains a fail; r5 clears it on both takes. UNKNOWN under stock: painted corner acceptance and phone joins, both takes and both revisions.

STATED: “N/A” is an inapplicable stock row, not a pass. Checks 1 and 2 are shared sheet rows. No separate layout diagnostic is included in the stock table.

| Stock row | Frozen take 1 | Frozen take 2 | R5 take 1 | R5 take 2 |
|---|---|---|---|---|
| MEASURED: Sheet, 1 Background (a) one colour: corner medians spread | PASS (2.5) | PASS (4) | PASS (2.5) | PASS (4) |
| MEASURED: Sheet, 1 Background (a) one colour: 16px frame p99 spread | PASS (11) | PASS (11) | PASS (11) | PASS (11) |
| MEASURED: Sheet, 1 Background (b) key asked for: measured key in asked hue band | PASS (rgb(251, 3, 250)) | PASS (rgb(251, 7, 251)) | PASS (rgb(251, 3, 250)) | PASS (rgb(251, 7, 251)) |
| MEASURED: Sheet, 2 Cut: connected pieces | PASS (3) | PASS (3) | PASS (3) | PASS (3) |
| MEASURED: Sheet, 2 Cut: piece touches canvas | PASS (95) | PASS (94) | PASS (95) | PASS (94) |
| MEASURED: plate.row, 3 Fringe: visible pixels in key hue | FAIL (1208) | FAIL (999) | PASS (0) | PASS (0) |
| MEASURED: plate.row, 3 Fringe: dark visible key at contour | PASS (0) | PASS (0) | PASS (0) | PASS (0) |
| MEASURED: plate.row, 4 Hollow middle: key coverage | PASS (99.471%) | PASS (100%) | PASS (99.537%) | PASS (100%) |
| MEASURED: plate.row, 4 Plain run: top | PASS (19.137) | PASS (21.019) | FAIL (12.51) | PASS (21.431) |
| MEASURED: plate.row, 4 Rail marks: top | PASS (0) | PASS (0) | PASS (0) | PASS (0) |
| MEASURED: plate.row, 4 Plain run: bottom | PASS (20.278) | PASS (20.241) | PASS (20.278) | PASS (20.241) |
| MEASURED: plate.row, 4 Rail marks: bottom | PASS (0) | PASS (0) | PASS (0) | PASS (0) |
| MEASURED: plate.row, 4 Plain run: left | PASS (4.377) | PASS (4.296) | PASS (4.462) | PASS (4.377) |
| MEASURED: plate.row, 4 Rail marks: left | PASS (0) | PASS (0) | PASS (0) | PASS (0) |
| MEASURED: plate.row, 4 Plain run: right | PASS (4.296) | PASS (4.218) | PASS (4.377) | PASS (4.296) |
| MEASURED: plate.row, 4 Rail marks: right | PASS (0) | PASS (0) | PASS (0) | PASS (0) |
| UNKNOWN: plate.row, 5 Mirror: painted corner acceptance | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| MEASURED: plate.row, 6 Reading: OCR | PASS (0) | PASS (0) | PASS (0) | PASS (0) |
| MEASURED: plate.row, 7 Slices: measured in the extracted piece | PASS (corner and rail positions recorded) | PASS (corner and rail positions recorded) | PASS (corner and rail positions recorded) | PASS (corner and rail positions recorded) |
| MEASURED: plate.row, 7 Size floor: keyed short side | PASS (337) | PASS (338) | PASS (337) | PASS (337) |
| MEASURED: plate.row, 8 Delivery: measured slice exports | PASS (8) | PASS (8) | PASS (8) | PASS (8) |
| STATED: plate.row, 9 Way 1 | N/A | N/A | N/A | N/A |
| STATED: plate.row, 10 Way 3 | N/A | N/A | N/A | N/A |
| UNKNOWN: plate.row, 11 Cap/run join at phone size | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |
| STATED: plate.row, 12 Selected tab | N/A | N/A | N/A | N/A |

## K29 plaque edit location

MEASURED: All 50 dark Check 3 pixels sit on the bottom edge alone, at raw y = 284 and sparse x positions from 113 through 1486, inclusive. Each is exactly 4.000 px from the nearest alpha-zero sample at the same x, raw y = 288. The last visible outline row there is y = 287, so they are 3 rows inward from that visible row. There are no hits on the top, left or right.

STATED: The CSV is the complete zero-indexed raw (x,y) list, with keyed local coordinates and measured distance. The location is in the take-1 plaque only; no raw sheet or new paint is included.
