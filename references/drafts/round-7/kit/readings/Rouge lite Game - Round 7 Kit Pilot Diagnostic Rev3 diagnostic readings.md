# Round 7 kit cut readings

MEASURED unless marked STATED, UNKNOWN or PROPOSAL. Every returned raw take gets a separate record.
A failed take is not a retake order, a selected candidate or an approval. Look records are not gates.

| Take | Cutter version | Raw px | Overall | Piece and verdict |
|---|---|---:|---|---|
| K01 t1 | kitcut7-r3 | 1536×1024 | fail | Non-key diagnostic: 304 components; main 1386×902; all raw components kept in JSON. |
| K01 t2 | kitcut7-r3 | 1536×1024 | fail | panel.frame.webp 1440×918 fail |
| K04 t1 | kitcut7-r3 | 1536×1024 | tie | floor.iron.webp 1536×1024 tie |
| K05 t1 | kitcut7-r3 | 1536×1024 | fail | floor.parchment.webp 1530×969 fail |
| K13 t1 | kitcut7-r3 | 2752×1536 | fail | button.gold.webp 2548×481 fail; button.iron.webp 2526×473 fail |
| K13 t2 | kitcut7-r3 | 2752×1536 | fail | unassigned.01.webp 2512×284 fail; unassigned.02.webp 2561×586 fail; unassigned.03.webp 424×172 fail; unassigned.04.webp 351×172 fail |
| K13a t1 | kitcut7-r3 | 2172×724 | fail | button.gold.webp 2022×204 fail |
| K13a t2 | kitcut7-r3 | 2172×724 | fail | button.gold.webp 2024×258 fail |
| K13b t1 | kitcut7-r3 | 2752×1536 | fail | unassigned.01.webp 2632×383 fail; unassigned.02.webp 7×6 fail; unassigned.03.webp 6×4 fail; unassigned.04.webp 5×2 fail; unassigned.05.webp 8×3 fail; unassigned.06.webp 4×4 fail; unassigned.07.webp 2752×997 fail |
| K13b t2 | kitcut7-r3 | 2172×724 | fail | button.iron.webp 1985×180 fail |
| K15 t1 | kitcut7-r3 | 1536×1024 | fail | tab.unselected.webp 1414×193 fail; tab.selected.webp 1414×193 fail; pips.square_filled.webp 238×239 tie; pips.square_empty.webp 238×239 fail |
| K15 t2 | kitcut7-r3 | 1670×941 | fail | tab.unselected.webp 1568×166 fail; tab.selected.webp 1568×166 fail; pips.square_filled.webp 247×247 fail; pips.square_empty.webp 247×247 tie |

## K01 t1

Raw: Rouge lite Game - Round 7 Kit K01 Take 1 Raw - 1536x1024.png.

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| Raw picture | 1 Background: ordered key not present (generator alpha diagnostic) | Four corners are one colour, the key colour asked for. | transparent background | (255, 0, 255) | 0 |  | fail. |
| Raw picture | 2 Cut: connected generator-alpha pieces | Remove the key colour; count equals count asked for. | 304 | 1 | 0 | pieces | fail. |
| Raw picture | 2 Cut: piece touches canvas | Remove the key colour; count equals count asked for. | 60 | >0 | 0 | px | pass. |
| unassigned.01.webp | 3 Fringe | No pixel of a piece lies in the key's hue band. |  |  |  |  | not applicable. |
| unassigned.01.webp | 4 Hollow middle: key coverage | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 99.5763 | 99 | 0 | percent | pass. |
| unassigned.01.webp | 4 Plain run: top | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0.1017 | 11.3333 | 0.1204 | run per height or band | fail. Raw 6/59 px; ordered 1224/108 px. |
| unassigned.01.webp | 4 Plain run: bottom | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 11.3333 | 0.1204 | run per height or band | fail. Raw 0/58 px; ordered 1224/108 px. |
| unassigned.01.webp | 4 Plain run: left | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 6.5926 | 0.1204 | run per height or band | fail. Raw 0/58 px; ordered 712/108 px. |
| unassigned.01.webp | 4 Plain run: right | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 6.5926 | 0.1204 | run per height or band | fail. Raw 0/57 px; ordered 712/108 px. |
| unassigned.01.webp | 5 Mirror: four corners (worst p90 CIE76) | End caps match when one is flipped; all four corners match. | 61.2037 | 10 | 1 | delta E | fail. |
| unassigned.01.webp | 5 Mirror: four corners (alpha mismatch) | End caps match when one is flipped; all four corners match. | 4.1857 | 6 | 1 | percent | pass. |
| unassigned.01.webp | 5 Mirror: corner dimensions | End caps match when one is flipped; all four corners match. | 5 | 6 | 2 | px | tie. |
| unassigned.01.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 8 | 0 | 0 | recognized tokens | fail. |
| unassigned.01.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"hollow","hole":[58,59,1329,844],"run":{"top":[692,698],"bottom":[693,693],"left":[451,451],"right":[451,451]},"corners":{"TL":[692,451],"TR":[688,451],"BL":[693,451],"BR":[693,451]},"band_widths":{"top":59,"bottom":58,"left":58,"right":57}} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| unassigned.01.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 902 | 180 | 0 | px | pass. |

## K01 t2

Raw: Rouge lite Game - Round 7 Kit K01 Take 2 Raw - 1536x1024.png.

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| Raw picture | 1 Background (a) one colour: corner medians spread | Four corners are one colour, the key colour asked for. | 3 | 4 | 0 | RGB levels | pass. |
| Raw picture | 1 Background (a) one colour: 16px frame p99 spread | Four corners are one colour, the key colour asked for. | 9 | 12 | 0 | RGB levels | pass. |
| Raw picture | 1 Background (b) key asked for: measured key in asked hue band | Four corners are one colour, the key colour asked for. | rgb(251, 4, 251) (dist from literal 4.0 RGB, reading only) | asked (255, 0, 255) hue band | 0 |  | pass. |
| Raw picture | 2 Cut: connected pieces | Remove the key colour; count equals count asked for. | 1 | 1 | 0 | pieces | pass. |
| Raw picture | 2 Cut: piece touches canvas | Remove the key colour; count equals count asked for. | 48 | >0 | 0 | px | pass. |
| panel.frame.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| panel.frame.webp | 4 Hollow middle: key coverage | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 99.6605 | 99 | 0 | percent | pass. |
| panel.frame.webp | 4 Plain run: top | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 11.3333 | 0.1204 | run per height or band | fail. Raw 0/48 px; ordered 1224/108 px. |
| panel.frame.webp | 4 Plain run: bottom | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 11.3333 | 0.1204 | run per height or band | fail. Raw 0/48 px; ordered 1224/108 px. |
| panel.frame.webp | 4 Plain run: left | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 6.5926 | 0.1204 | run per height or band | fail. Raw 0/49 px; ordered 712/108 px. |
| panel.frame.webp | 4 Plain run: right | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 6.5926 | 0.1204 | run per height or band | fail. Raw 0/48 px; ordered 712/108 px. |
| panel.frame.webp | 5 Mirror: four corners (worst p90 CIE76) | End caps match when one is flipped; all four corners match. | 61.6207 | 10 | 1 | delta E | fail. |
| panel.frame.webp | 5 Mirror: four corners (alpha mismatch) | End caps match when one is flipped; all four corners match. | 1.5023 | 6 | 1 | percent | pass. |
| panel.frame.webp | 5 Mirror: corner dimensions | End caps match when one is flipped; all four corners match. | 0 | 6 | 2 | px | pass. |
| panel.frame.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 2 | 0 | 0 | recognized tokens | fail. |
| panel.frame.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"hollow","hole":[49,48,1392,870],"run":{"top":[720,720],"bottom":[720,720],"left":[459,459],"right":[459,459]},"corners":{"TL":[720,459],"TR":[720,459],"BL":[720,459],"BR":[720,459]},"band_widths":{"top":48,"bottom":48,"left":49,"right":48}} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| panel.frame.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 918 | 180 | 0 | px | pass. |

UI17-1 look record only. Lab and high-pass L* standard deviation use the same-size drawn swatches.

| Piece | Reference Lab and grain | Cut Lab and grain | Δ Lab (cut less reference) |
|---|---|---|---|
| panel.frame.webp | UNKNOWN: no valid measured top edge from which to take a face swatch | UNKNOWN | |

## K04 t1

Raw: Rouge lite Game - Round 7 Kit K04 Take 1 Raw - 1536x1024.png.

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| Raw picture | 1 Background key | Four corners are one colour, the key colour asked for. |  |  |  |  | not applicable. |
| Raw picture | 2 Cut: whole floor stays whole | Remove the key colour; count equals count asked for. | 1 | 1 | 0 | piece | pass. |
| floor.iron.webp | 3 Fringe | No pixel of a piece lies in the key's hue band. |  |  |  |  | not applicable. |
| floor.iron.webp | 4 Floor: maximum cell-tone deviation (8x6) | §1 floor order: even field; no darker edges, seams or objects. Not a numeric §6 line. | 0.3665 | 5 | 0.4 | delta E | pass. PROPOSAL by cutter. |
| floor.iron.webp | 4 Floor: deepest edge/corner darkening | §1 floor order: even field; no darker edges, seams or objects. Not a numeric §6 line. | 0.2441 | 4 | 0.4 | L* levels | pass. PROPOSAL by cutter. |
| floor.iron.webp | 4 Floor: broad seam | §1 floor order: even field; no darker edges, seams or objects. Not a numeric §6 line. | 0.1926 | 1.2 | 0.12 | delta E per px | pass. PROPOSAL by cutter. |
| floor.iron.webp | 4 Floor: largest salient coherent region | §1 floor order: even field; no darker edges, seams or objects. Not a numeric §6 line. | 0 | 0.5 | 0.1 | percent of canvas | pass. PROPOSAL by cutter. |
| floor.iron.webp | 5 Floor: far-apart crop tone | §1 floor order: even field; no darker edges, seams or objects. Not a numeric §6 line. | 0.2247 | 4 | 0.4 | delta E | pass. PROPOSAL by cutter. |
| floor.iron.webp | 5 Floor: far-apart crop grain | §1 floor order: even field; no darker edges, seams or objects. Not a numeric §6 line. | 7.5367 | 28 | 2 | percent relative difference | pass. PROPOSAL by cutter. |
| floor.iron.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 3 | 0 | 0 | recognized tokens | tie. |
| floor.iron.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"floor","source_crop":[0,0,1536,1024]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |

PROPOSAL by root: every 16 px edge strip within 1.0 L* of the common centre mean.
MEASURED raw centre 12.5838; raw edge differences {"top":-0.0773,"bottom":-0.3456,"left":-0.0804,"right":-0.3024}; largest supported crop [0,0,1536,1024]; crop edge differences {"top":-0.0773,"bottom":-0.3456,"left":-0.0804,"right":-0.3024}. full native canvas qualifies; global optimum.
Top-only insets: {"0":-0.07726041272230155,"16":-0.05545703366346366,"32":0.16060831353120797,"48":0.3877042452996253,"64":0.2904448628927554,"80":0.3587371329968452,"96":0.259405247420597,"112":0.08060373072875393,"128":0.11574315235071175}.

UI17-1 look record only. Lab and high-pass L* standard deviation use the same-size drawn swatches.

| Piece | Reference Lab and grain | Cut Lab and grain | Δ Lab (cut less reference) |
|---|---|---|---|
| floor.iron.webp | 12.132, 1.9219, 2.803; grain 0.8651 | 12.2985, 1.388, 3.4954; grain 1.5384 | 0.1665, -0.5339, 0.6924 |

## K05 t1

Raw: Rouge lite Game - Round 7 Kit K05 Take 1 Raw - 1536x1024.png.

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| Raw picture | 1 Background key | Four corners are one colour, the key colour asked for. |  |  |  |  | not applicable. |
| Raw picture | 2 Cut: whole floor stays whole | Remove the key colour; count equals count asked for. | 1 | 1 | 0 | piece | pass. |
| floor.parchment.webp | 3 Fringe | No pixel of a piece lies in the key's hue band. |  |  |  |  | not applicable. |
| floor.parchment.webp | 4 Floor: maximum cell-tone deviation (8x6) | §1 floor order: even field; no darker edges, seams or objects. Not a numeric §6 line. | 2.1907 | 5 | 0.4 | delta E | pass. PROPOSAL by cutter. |
| floor.parchment.webp | 4 Floor: deepest edge/corner darkening | §1 floor order: even field; no darker edges, seams or objects. Not a numeric §6 line. | 1.5259 | 4 | 0.4 | L* levels | pass. PROPOSAL by cutter. |
| floor.parchment.webp | 4 Floor: broad seam | §1 floor order: even field; no darker edges, seams or objects. Not a numeric §6 line. | 0.4553 | 1.2 | 0.12 | delta E per px | pass. PROPOSAL by cutter. |
| floor.parchment.webp | 4 Floor: largest salient coherent region | §1 floor order: even field; no darker edges, seams or objects. Not a numeric §6 line. | 0 | 0.5 | 0.1 | percent of canvas | pass. PROPOSAL by cutter. |
| floor.parchment.webp | 5 Floor: far-apart crop tone | §1 floor order: even field; no darker edges, seams or objects. Not a numeric §6 line. | 0.7184 | 4 | 0.4 | delta E | pass. PROPOSAL by cutter. |
| floor.parchment.webp | 5 Floor: far-apart crop grain | §1 floor order: even field; no darker edges, seams or objects. Not a numeric §6 line. | 1.7116 | 28 | 2 | percent relative difference | pass. PROPOSAL by cutter. |
| floor.parchment.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 7 | 0 | 0 | recognized tokens | fail. |
| floor.parchment.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"floor","source_crop":[6,55,1536,1024]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |

PROPOSAL by root: every 16 px edge strip within 1.0 L* of the common centre mean.
MEASURED raw centre 75.4771; raw edge differences {"top":-2.6061,"bottom":-0.9256,"left":-1.1345,"right":-0.6417}; largest supported crop [6,55,1536,1024]; crop edge differences {"top":-0.9749,"bottom":-0.9212,"left":-0.9746,"right":-0.5695}. exhaustive native one-pixel branch-and-bound; global maximum area.
Top-only insets: {"0":-2.606147410094664,"16":-1.9368361747462757,"32":-1.5632235821286002,"48":-1.1959929084975727,"64":-0.7421211715737144,"80":-0.7084616836109916,"96":-1.0079380190570362,"112":-0.7882859623630054,"128":-0.5200861708521103}.

UI17-1 look record only. Lab and high-pass L* standard deviation use the same-size drawn swatches.

| Piece | Reference Lab and grain | Cut Lab and grain | Δ Lab (cut less reference) |
|---|---|---|---|
| floor.parchment.webp | 68.7345, 11.6749, 34.5014; grain 2.609 | 75.3406, 11.5539, 43.4618; grain 1.5231 | 6.6061, -0.121, 8.9603 |

## K13 t1

Raw: Rouge lite Game - Round 7 Kit K13 Take 1 Raw - 2752x1536.png.

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| Raw picture | 1 Background (a) one colour: corner medians spread | Four corners are one colour, the key colour asked for. | 18.5 | 4 | 0 | RGB levels | fail. |
| Raw picture | 1 Background (a) one colour: 16px frame p99 spread | Four corners are one colour, the key colour asked for. | 17 | 12 | 0 | RGB levels | fail. |
| Raw picture | 1 Background (b) key asked for: measured key in asked hue band | Four corners are one colour, the key colour asked for. | rgb(253, 3, 251) (dist from literal 4.0 RGB, reading only) | asked (255, 0, 255) hue band | 0 |  | pass. |
| Raw picture | 2 Cut: connected pieces | Remove the key colour; count equals count asked for. | 2 | 2 | 0 | pieces | pass. |
| Raw picture | 2 Cut: tiny non-key islands | Remove the key colour; count equals count asked for. | 1 | 0 | 0 | islands | fail. |
| Raw picture | 2 Cut: piece touches canvas | Remove the key colour; count equals count asked for. | 102 | >0 | 0 | px | pass. |
| button.gold.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| button.gold.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 7.9189 | 0.0108 | run per height or band | fail. Raw 0/478 px; ordered 1465/185 px. |
| button.gold.webp | 5 Mirror: end caps (p90 CIE76) | End caps match when one is flipped; all four corners match. | 16.9125 | 10 | 1 | delta E | fail. |
| button.gold.webp | 5 Mirror: end caps (alpha mismatch) | End caps match when one is flipped; all four corners match. | 0.0113 | 5 | 1 | percent | pass. |
| button.gold.webp | 5 Mirror: cap widths | End caps match when one is flipped; all four corners match. | 0 | 6 | 2 | px | pass. |
| button.gold.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 9 | 0 | 0 | recognized tokens | fail. |
| button.gold.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"axis":"x","plain":[1274,1274],"cap_widths":[1274,1274]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| button.gold.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 481 | 180 | 0 | px | pass. |
| button.iron.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 2 | 0 | 0 | pixels | fail. |
| button.iron.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 8.1944 | 0.0111 | run per height or band | fail. Raw 0/472 px; ordered 1475/180 px. |
| button.iron.webp | 5 Mirror: end caps (p90 CIE76) | End caps match when one is flipped; all four corners match. | 15.415 | 10 | 1 | delta E | fail. |
| button.iron.webp | 5 Mirror: end caps (alpha mismatch) | End caps match when one is flipped; all four corners match. | 0.0216 | 5 | 1 | percent | pass. |
| button.iron.webp | 5 Mirror: cap widths | End caps match when one is flipped; all four corners match. | 0 | 6 | 2 | px | pass. |
| button.iron.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 3 | 0 | 0 | recognized tokens | fail. |
| button.iron.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"axis":"x","plain":[1263,1263],"cap_widths":[1263,1263]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| button.iron.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 473 | 180 | 0 | px | pass. |

UI17-1 look record only. Lab and high-pass L* standard deviation use the same-size drawn swatches.

| Piece | Reference Lab and grain | Cut Lab and grain | Δ Lab (cut less reference) |
|---|---|---|---|
| button.gold.webp | 61.2622, 23.3448, 60.7855; grain 3.1906 | 72.8153, 14.9497, 63.1386; grain 1.2034 | 11.5531, -8.3951, 2.3531 |
| button.iron.webp | 23.2364, 0.9057, 0.5245; grain 1.8285 | 24.4105, 2.3492, 2.8871; grain 1.3107 | 1.1741, 1.4435, 2.3626 |

## K13 t2

Raw: Rouge lite Game - Round 7 Kit K13 Take 2 Raw - 2752x1536.png.

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| Raw picture | 1 Background (a) one colour: corner medians spread | Four corners are one colour, the key colour asked for. | 18.5 | 4 | 0 | RGB levels | fail. |
| Raw picture | 1 Background (a) one colour: 16px frame p99 spread | Four corners are one colour, the key colour asked for. | 17 | 12 | 0 | RGB levels | fail. |
| Raw picture | 1 Background (b) key asked for: measured key in asked hue band | Four corners are one colour, the key colour asked for. | rgb(252, 3, 249) (dist from literal 6.0 RGB, reading only) | asked (255, 0, 255) hue band | 0 |  | pass. |
| Raw picture | 2 Cut: connected pieces | Remove the key colour; count equals count asked for. | 4 | 2 | 0 | pieces | fail. |
| Raw picture | 2 Cut: tiny non-key islands | Remove the key colour; count equals count asked for. | 19 | 0 | 0 | islands | fail. |
| Raw picture | 2 Cut: piece touches canvas | Remove the key colour; count equals count asked for. | 62 | >0 | 0 | px | pass. |
| unassigned.01.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 40304 | 0 | 0 | pixels | fail. |
| unassigned.01.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0.5018 | 7.9189 | 0.0108 | run per height or band | fail. Raw 142/283 px; ordered 1465/185 px. |
| unassigned.01.webp | 5 Mirror: end caps (p90 CIE76) | End caps match when one is flipped; all four corners match. | 11.2034 | 10 | 1 | delta E | fail. |
| unassigned.01.webp | 5 Mirror: end caps (alpha mismatch) | End caps match when one is flipped; all four corners match. | 0.0908 | 5 | 1 | percent | pass. |
| unassigned.01.webp | 5 Mirror: cap widths | End caps match when one is flipped; all four corners match. | 82 | 6 | 2 | px | fail. |
| unassigned.01.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 3 | 0 | 0 | recognized tokens | fail. |
| unassigned.01.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"axis":"x","plain":[1144,1286],"cap_widths":[1144,1226]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| unassigned.01.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 284 | 180 | 0 | px | pass. |
| unassigned.02.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 66069 | 0 | 0 | pixels | fail. |
| unassigned.02.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. |  |  |  |  | not applicable. |
| unassigned.02.webp | 5 Mirror | End caps match when one is flipped; all four corners match. |  |  |  |  | not applicable. |
| unassigned.02.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 21 | 0 | 0 | recognized tokens | fail. |
| unassigned.02.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"fixed"} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| unassigned.02.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 586 | 180 | 0 | px | pass. |
| unassigned.03.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 8332 | 0 | 0 | pixels | fail. |
| unassigned.03.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0.152 | 8.1944 | 0.0111 | run per height or band | fail. Raw 26/171 px; ordered 1475/180 px. |
| unassigned.03.webp | 5 Mirror: end caps (p90 CIE76) | End caps match when one is flipped; all four corners match. | 53.8151 | 10 | 1 | delta E | fail. |
| unassigned.03.webp | 5 Mirror: end caps (alpha mismatch) | End caps match when one is flipped; all four corners match. | 0.8961 | 5 | 1 | percent | pass. |
| unassigned.03.webp | 5 Mirror: cap widths | End caps match when one is flipped; all four corners match. | 24 | 6 | 2 | px | fail. |
| unassigned.03.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 1 | 0 | 0 | recognized tokens | fail. |
| unassigned.03.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"axis":"x","plain":[187,213],"cap_widths":[187,211]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| unassigned.03.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 172 | 180 | 0 | px | fail. |
| unassigned.04.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 7017 | 0 | 0 | pixels | fail. |
| unassigned.04.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. |  |  |  |  | not applicable. |
| unassigned.04.webp | 5 Mirror | End caps match when one is flipped; all four corners match. |  |  |  |  | not applicable. |
| unassigned.04.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 0 | 0 | 0 | recognized tokens | pass. |
| unassigned.04.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"fixed"} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| unassigned.04.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 172 | 180 | 0 | px | fail. |

UI17-1 look record only. Lab and high-pass L* standard deviation use the same-size drawn swatches.

| Piece | Reference Lab and grain | Cut Lab and grain | Δ Lab (cut less reference) |
|---|---|---|---|
| unassigned.01.webp | 61.2622, 23.3448, 60.7855; grain 3.1906 | 71.8777, 15.7641, 60.5712; grain 0.463 | 10.6155, -7.5806, -0.2143 |
| unassigned.02.webp | UNKNOWN: no cut piece matched an ordered UI17-1 reference | UNKNOWN | |
| unassigned.03.webp | 23.2364, 0.9057, 0.5245; grain 1.8285 | 22.3829, 4.9306, 5.0723; grain 7.9231 | -0.8534, 4.0249, 4.5477 |
| unassigned.04.webp | UNKNOWN: no cut piece matched an ordered UI17-1 reference | UNKNOWN | |

## K13a t1

Raw: Rouge lite Game - Round 7 Kit K13a Take 1 Raw - 2172x724.png.

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| Raw picture | 1 Background (a) one colour: corner medians spread | Four corners are one colour, the key colour asked for. | 2 | 4 | 0 | RGB levels | pass. |
| Raw picture | 1 Background (a) one colour: 16px frame p99 spread | Four corners are one colour, the key colour asked for. | 9 | 12 | 0 | RGB levels | pass. |
| Raw picture | 1 Background (b) key asked for: measured key in asked hue band | Four corners are one colour, the key colour asked for. | rgb(251, 4, 250) (dist from literal 5.0 RGB, reading only) | asked (255, 0, 255) hue band | 0 |  | pass. |
| Raw picture | 2 Cut: connected pieces | Remove the key colour; count equals count asked for. | 1 | 1 | 0 | pieces | pass. |
| Raw picture | 2 Cut: piece touches canvas | Remove the key colour; count equals count asked for. | 75 | >0 | 0 | px | pass. |
| button.gold.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| button.gold.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 7.9189 | 0.0108 | run per height or band | fail. Raw 0/202 px; ordered 1465/185 px. |
| button.gold.webp | 5 Mirror: end caps (p90 CIE76) | End caps match when one is flipped; all four corners match. | 16.3344 | 10 | 1 | delta E | fail. |
| button.gold.webp | 5 Mirror: end caps (alpha mismatch) | End caps match when one is flipped; all four corners match. | 0.0144 | 5 | 1 | percent | pass. |
| button.gold.webp | 5 Mirror: cap widths | End caps match when one is flipped; all four corners match. | 0 | 6 | 2 | px | pass. |
| button.gold.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 6 | 0 | 0 | recognized tokens | fail. |
| button.gold.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"axis":"x","plain":[1011,1011],"cap_widths":[1011,1011]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| button.gold.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 204 | 180 | 0 | px | pass. |

UI17-1 look record only. Lab and high-pass L* standard deviation use the same-size drawn swatches.

| Piece | Reference Lab and grain | Cut Lab and grain | Δ Lab (cut less reference) |
|---|---|---|---|
| button.gold.webp | 61.2622, 23.3448, 60.7855; grain 3.1906 | 71.2628, 21.1154, 70.7903; grain 3.0504 | 10.0006, -2.2293, 10.0048 |

## K13a t2

Raw: Rouge lite Game - Round 7 Kit K13a Take 2 Raw - 2172x724.png.

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| Raw picture | 1 Background (a) one colour: corner medians spread | Four corners are one colour, the key colour asked for. | 4 | 4 | 0 | RGB levels | pass. |
| Raw picture | 1 Background (a) one colour: 16px frame p99 spread | Four corners are one colour, the key colour asked for. | 10 | 12 | 0 | RGB levels | pass. |
| Raw picture | 1 Background (b) key asked for: measured key in asked hue band | Four corners are one colour, the key colour asked for. | rgb(251, 4, 250) (dist from literal 5.0 RGB, reading only) | asked (255, 0, 255) hue band | 0 |  | pass. |
| Raw picture | 2 Cut: connected pieces | Remove the key colour; count equals count asked for. | 1 | 1 | 0 | pieces | pass. |
| Raw picture | 2 Cut: piece touches canvas | Remove the key colour; count equals count asked for. | 74 | >0 | 0 | px | pass. |
| button.gold.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| button.gold.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 7.9189 | 0.0108 | run per height or band | fail. Raw 0/257 px; ordered 1465/185 px. |
| button.gold.webp | 5 Mirror: end caps (p90 CIE76) | End caps match when one is flipped; all four corners match. | 17.1178 | 10 | 1 | delta E | fail. |
| button.gold.webp | 5 Mirror: end caps (alpha mismatch) | End caps match when one is flipped; all four corners match. | 0.0684 | 5 | 1 | percent | pass. |
| button.gold.webp | 5 Mirror: cap widths | End caps match when one is flipped; all four corners match. | 0 | 6 | 2 | px | pass. |
| button.gold.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 3 | 0 | 0 | recognized tokens | fail. |
| button.gold.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"axis":"x","plain":[1012,1012],"cap_widths":[1012,1012]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| button.gold.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 258 | 180 | 0 | px | pass. |

UI17-1 look record only. Lab and high-pass L* standard deviation use the same-size drawn swatches.

| Piece | Reference Lab and grain | Cut Lab and grain | Δ Lab (cut less reference) |
|---|---|---|---|
| button.gold.webp | 61.2622, 23.3448, 60.7855; grain 3.1906 | 69.8759, 22.364, 69.4869; grain 2.8936 | 8.6138, -0.9807, 8.7014 |

## K13b t1

Raw: Rouge lite Game - Round 7 Kit K13b Take 1 Raw - 2752x1536.png.

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| Raw picture | 1 Background (a) one colour: corner medians spread | Four corners are one colour, the key colour asked for. | 230 | 4 | 0 | RGB levels | fail. |
| Raw picture | 1 Background (a) one colour: 16px frame p99 spread | Four corners are one colour, the key colour asked for. | 230 | 12 | 0 | RGB levels | fail. |
| Raw picture | 1 Background (b) key asked for: measured key in asked hue band | Four corners are one colour, the key colour asked for. | rgb(250, 6, 247) (dist from literal 8.0 RGB, reading only) | asked (255, 0, 255) hue band | 0 |  | pass. |
| Raw picture | 2 Cut: connected pieces | Remove the key colour; count equals count asked for. | 7 | 1 | 0 | pieces | fail. |
| Raw picture | 2 Cut: tiny non-key islands | Remove the key colour; count equals count asked for. | 216 | 0 | 0 | islands | fail. |
| Raw picture | 2 Cut: piece touches canvas | Remove the key colour; count equals count asked for. | 0 | >0 | 0 | px | fail. |
| unassigned.01.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 67570 | 0 | 0 | pixels | fail. |
| unassigned.01.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 8.1944 | 0.0111 | run per height or band | fail. Raw 0/372 px; ordered 1475/180 px. |
| unassigned.01.webp | 5 Mirror: end caps (p90 CIE76) | End caps match when one is flipped; all four corners match. | 77.1338 | 10 | 1 | delta E | fail. |
| unassigned.01.webp | 5 Mirror: end caps (alpha mismatch) | End caps match when one is flipped; all four corners match. | 14.7721 | 5 | 1 | percent | fail. |
| unassigned.01.webp | 5 Mirror: cap widths | End caps match when one is flipped; all four corners match. | 0 | 6 | 2 | px | pass. |
| unassigned.01.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 2 | 0 | 0 | recognized tokens | fail. |
| unassigned.01.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"axis":"x","plain":[1316,1316],"cap_widths":[1316,1316]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| unassigned.01.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 383 | 180 | 0 | px | pass. |
| unassigned.02.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 17 | 0 | 0 | pixels | fail. |
| unassigned.02.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. |  |  |  |  | not applicable. |
| unassigned.02.webp | 5 Mirror | End caps match when one is flipped; all four corners match. |  |  |  |  | not applicable. |
| unassigned.02.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 0 | 0 | 0 | recognized tokens | pass. |
| unassigned.02.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"fixed"} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| unassigned.02.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 6 | 180 | 0 | px | fail. |
| unassigned.03.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 14 | 0 | 0 | pixels | fail. |
| unassigned.03.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. |  |  |  |  | not applicable. |
| unassigned.03.webp | 5 Mirror | End caps match when one is flipped; all four corners match. |  |  |  |  | not applicable. |
| unassigned.03.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 0 | 0 | 0 | recognized tokens | pass. |
| unassigned.03.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"fixed"} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| unassigned.03.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 4 | 180 | 0 | px | fail. |
| unassigned.04.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 9 | 0 | 0 | pixels | fail. |
| unassigned.04.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. |  |  |  |  | not applicable. |
| unassigned.04.webp | 5 Mirror | End caps match when one is flipped; all four corners match. |  |  |  |  | not applicable. |
| unassigned.04.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 0 | 0 | 0 | recognized tokens | pass. |
| unassigned.04.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"fixed"} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| unassigned.04.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 2 | 180 | 0 | px | fail. |
| unassigned.05.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 12 | 0 | 0 | pixels | fail. |
| unassigned.05.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. |  |  |  |  | not applicable. |
| unassigned.05.webp | 5 Mirror | End caps match when one is flipped; all four corners match. |  |  |  |  | not applicable. |
| unassigned.05.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 0 | 0 | 0 | recognized tokens | pass. |
| unassigned.05.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"fixed"} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| unassigned.05.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 3 | 180 | 0 | px | fail. |
| unassigned.06.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 10 | 0 | 0 | pixels | fail. |
| unassigned.06.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. |  |  |  |  | not applicable. |
| unassigned.06.webp | 5 Mirror | End caps match when one is flipped; all four corners match. |  |  |  |  | not applicable. |
| unassigned.06.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 0 | 0 | 0 | recognized tokens | pass. |
| unassigned.06.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"fixed"} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| unassigned.06.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 4 | 180 | 0 | px | fail. |
| unassigned.07.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 36011 | 0 | 0 | pixels | fail. |
| unassigned.07.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. |  |  |  |  | not applicable. |
| unassigned.07.webp | 5 Mirror | End caps match when one is flipped; all four corners match. |  |  |  |  | not applicable. |
| unassigned.07.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 24 | 0 | 0 | recognized tokens | fail. |
| unassigned.07.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"fixed"} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| unassigned.07.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 997 | 180 | 0 | px | pass. |

UI17-1 look record only. Lab and high-pass L* standard deviation use the same-size drawn swatches.

| Piece | Reference Lab and grain | Cut Lab and grain | Δ Lab (cut less reference) |
|---|---|---|---|
| unassigned.01.webp | 23.2364, 0.9057, 0.5245; grain 1.8285 | 46.918, 38.912, -6.6683; grain 1.6986 | 23.6816, 38.0063, -7.1929 |
| unassigned.02.webp | UNKNOWN: no cut piece matched an ordered UI17-1 reference | UNKNOWN | |
| unassigned.03.webp | UNKNOWN: no cut piece matched an ordered UI17-1 reference | UNKNOWN | |
| unassigned.04.webp | UNKNOWN: no cut piece matched an ordered UI17-1 reference | UNKNOWN | |
| unassigned.05.webp | UNKNOWN: no cut piece matched an ordered UI17-1 reference | UNKNOWN | |
| unassigned.06.webp | UNKNOWN: no cut piece matched an ordered UI17-1 reference | UNKNOWN | |
| unassigned.07.webp | UNKNOWN: no cut piece matched an ordered UI17-1 reference | UNKNOWN | |

## K13b t2

Raw: Rouge lite Game - Round 7 Kit K13b Take 2 Raw - 2172x724.png.

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| Raw picture | 1 Background (a) one colour: corner medians spread | Four corners are one colour, the key colour asked for. | 3 | 4 | 0 | RGB levels | pass. |
| Raw picture | 1 Background (a) one colour: 16px frame p99 spread | Four corners are one colour, the key colour asked for. | 10 | 12 | 0 | RGB levels | pass. |
| Raw picture | 1 Background (b) key asked for: measured key in asked hue band | Four corners are one colour, the key colour asked for. | rgb(251, 3, 250) (dist from literal 5.0 RGB, reading only) | asked (255, 0, 255) hue band | 0 |  | pass. |
| Raw picture | 2 Cut: connected pieces | Remove the key colour; count equals count asked for. | 1 | 1 | 0 | pieces | pass. |
| Raw picture | 2 Cut: piece touches canvas | Remove the key colour; count equals count asked for. | 93 | >0 | 0 | px | pass. |
| button.iron.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| button.iron.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 8.1944 | 0.0111 | run per height or band | fail. Raw 0/180 px; ordered 1475/180 px. |
| button.iron.webp | 5 Mirror: end caps (p90 CIE76) | End caps match when one is flipped; all four corners match. | 11.2322 | 10 | 1 | delta E | fail. |
| button.iron.webp | 5 Mirror: end caps (alpha mismatch) | End caps match when one is flipped; all four corners match. | 0.2564 | 5 | 1 | percent | pass. |
| button.iron.webp | 5 Mirror: cap widths | End caps match when one is flipped; all four corners match. | 1 | 6 | 2 | px | pass. |
| button.iron.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 2 | 0 | 0 | recognized tokens | tie. |
| button.iron.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"axis":"x","plain":[992,992],"cap_widths":[992,993]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| button.iron.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 180 | 180 | 0 | px | pass. |

UI17-1 look record only. Lab and high-pass L* standard deviation use the same-size drawn swatches.

| Piece | Reference Lab and grain | Cut Lab and grain | Δ Lab (cut less reference) |
|---|---|---|---|
| button.iron.webp | 23.2364, 0.9057, 0.5245; grain 1.8285 | 25.4512, 0.8199, 1.6954; grain 2.8159 | 2.2148, -0.0858, 1.1709 |

## K15 t1

Raw: Rouge lite Game - Round 7 Kit K15 Take 1 Raw - 1536x1024.png.

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| Raw picture | 1 Background (a) one colour: corner medians spread | Four corners are one colour, the key colour asked for. | 3 | 4 | 0 | RGB levels | pass. |
| Raw picture | 1 Background (a) one colour: 16px frame p99 spread | Four corners are one colour, the key colour asked for. | 9 | 12 | 0 | RGB levels | pass. |
| Raw picture | 1 Background (b) key asked for: measured key in asked hue band | Four corners are one colour, the key colour asked for. | rgb(250, 3, 250) (dist from literal 5.0 RGB, reading only) | asked (255, 0, 255) hue band | 0 |  | pass. |
| Raw picture | 2 Cut: connected pieces | Remove the key colour; count equals count asked for. | 4 | 4 | 0 | pieces | pass. |
| Raw picture | 2 Cut: piece touches canvas | Remove the key colour; count equals count asked for. | 61 | >0 | 0 | px | pass. |
| Raw picture | 5 Tab pair: width or height difference | End caps match when one is flipped; all four corners match. | 0 | 5 | 2 | px | pass. |
| Raw picture | 5 Tab pair: aligned alpha silhouette mismatch | End caps match when one is flipped; all four corners match. | 0.5035 | 3 | 1 | percent | pass. |
| tab.unselected.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| tab.unselected.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 4.6565 | 0.0068 | run per height or band | fail. Raw 0/192 px; ordered 1369/294 px. |
| tab.unselected.webp | 5 Mirror: end caps (p90 CIE76) | End caps match when one is flipped; all four corners match. | 9.1473 | 10 | 1 | delta E | tie. |
| tab.unselected.webp | 5 Mirror: end caps (alpha mismatch) | End caps match when one is flipped; all four corners match. | 0.0442 | 5 | 1 | percent | pass. |
| tab.unselected.webp | 5 Mirror: cap widths | End caps match when one is flipped; all four corners match. | 0 | 6 | 2 | px | pass. |
| tab.unselected.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 6 | 0 | 0 | recognized tokens | tie. |
| tab.unselected.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"axis":"x","plain":[707,707],"cap_widths":[707,707]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| tab.unselected.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 193 | 180 | 0 | px | pass. |
| tab.selected.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| tab.selected.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 4.6565 | 0.0068 | run per height or band | fail. Raw 0/192 px; ordered 1369/294 px. |
| tab.selected.webp | 5 Mirror: end caps (p90 CIE76) | End caps match when one is flipped; all four corners match. | 20.9478 | 10 | 1 | delta E | fail. |
| tab.selected.webp | 5 Mirror: end caps (alpha mismatch) | End caps match when one is flipped; all four corners match. | 0.0707 | 5 | 1 | percent | pass. |
| tab.selected.webp | 5 Mirror: cap widths | End caps match when one is flipped; all four corners match. | 0 | 6 | 2 | px | pass. |
| tab.selected.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 7 | 0 | 0 | recognized tokens | fail. |
| tab.selected.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"axis":"x","plain":[707,707],"cap_widths":[707,707]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| tab.selected.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 193 | 180 | 0 | px | pass. |
| pips.square_filled.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| pips.square_filled.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. |  |  |  |  | not applicable. |
| pips.square_filled.webp | 5 Mirror | End caps match when one is flipped; all four corners match. |  |  |  |  | not applicable. |
| pips.square_filled.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 3 | 0 | 0 | recognized tokens | tie. |
| pips.square_filled.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"fixed"} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| pips.square_filled.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 238 | 180 | 0 | px | pass. |
| pips.square_empty.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| pips.square_empty.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. |  |  |  |  | not applicable. |
| pips.square_empty.webp | 5 Mirror | End caps match when one is flipped; all four corners match. |  |  |  |  | not applicable. |
| pips.square_empty.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 1 | 0 | 0 | recognized tokens | fail. |
| pips.square_empty.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"fixed"} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| pips.square_empty.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 238 | 180 | 0 | px | pass. |

UI17-1 look record only. Lab and high-pass L* standard deviation use the same-size drawn swatches.

| Piece | Reference Lab and grain | Cut Lab and grain | Δ Lab (cut less reference) |
|---|---|---|---|
| tab.unselected.webp | UNKNOWN: the order names a separate pilot parts.json with two tab boxes, not a UI17-1 box | 16.7563, 1.3354, 5.8195; grain 8.4566 | |
| tab.selected.webp | UNKNOWN: the order names a separate pilot parts.json with two tab boxes, not a UI17-1 box | 65.0126, 22.1302, 67.4437; grain 7.9642 | |
| pips.square_filled.webp | UNKNOWN: the order names a separate pilot pip box and other shape references, not a UI17-1 square pip pair | 70.9717, 22.1289, 73.7539; grain 1.7587 | |
| pips.square_empty.webp | UNKNOWN: the order names a separate pilot pip box and other shape references, not a UI17-1 square pip pair | 16.4398, 0.8984, 3.2578; grain 0.8081 | |

## K15 t2

Raw: Rouge lite Game - Round 7 Kit K15 Take 2 Raw - 1670x941.png.

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| Raw picture | 1 Background (a) one colour: corner medians spread | Four corners are one colour, the key colour asked for. | 3 | 4 | 0 | RGB levels | pass. |
| Raw picture | 1 Background (a) one colour: 16px frame p99 spread | Four corners are one colour, the key colour asked for. | 10 | 12 | 0 | RGB levels | pass. |
| Raw picture | 1 Background (b) key asked for: measured key in asked hue band | Four corners are one colour, the key colour asked for. | rgb(251, 3, 251) (dist from literal 4.0 RGB, reading only) | asked (255, 0, 255) hue band | 0 |  | pass. |
| Raw picture | 2 Cut: connected pieces | Remove the key colour; count equals count asked for. | 4 | 4 | 0 | pieces | pass. |
| Raw picture | 2 Cut: piece touches canvas | Remove the key colour; count equals count asked for. | 51 | >0 | 0 | px | pass. |
| Raw picture | 5 Tab pair: width or height difference | End caps match when one is flipped; all four corners match. | 0 | 5 | 2 | px | pass. |
| Raw picture | 5 Tab pair: aligned alpha silhouette mismatch | End caps match when one is flipped; all four corners match. | 0.02 | 3 | 1 | percent | pass. |
| tab.unselected.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| tab.unselected.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 4.6565 | 0.0068 | run per height or band | fail. Raw 0/165 px; ordered 1369/294 px. |
| tab.unselected.webp | 5 Mirror: end caps (p90 CIE76) | End caps match when one is flipped; all four corners match. | 10.2248 | 10 | 1 | delta E | tie. |
| tab.unselected.webp | 5 Mirror: end caps (alpha mismatch) | End caps match when one is flipped; all four corners match. | 0.0654 | 5 | 1 | percent | pass. |
| tab.unselected.webp | 5 Mirror: cap widths | End caps match when one is flipped; all four corners match. | 0 | 6 | 2 | px | pass. |
| tab.unselected.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 2 | 0 | 0 | recognized tokens | tie. |
| tab.unselected.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"axis":"x","plain":[784,784],"cap_widths":[784,784]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| tab.unselected.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 166 | 180 | 0 | px | fail. |
| tab.selected.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| tab.selected.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 4.6565 | 0.0068 | run per height or band | fail. Raw 0/165 px; ordered 1369/294 px. |
| tab.selected.webp | 5 Mirror: end caps (p90 CIE76) | End caps match when one is flipped; all four corners match. | 14.5878 | 10 | 1 | delta E | fail. |
| tab.selected.webp | 5 Mirror: end caps (alpha mismatch) | End caps match when one is flipped; all four corners match. | 0.0357 | 5 | 1 | percent | pass. |
| tab.selected.webp | 5 Mirror: cap widths | End caps match when one is flipped; all four corners match. | 0 | 6 | 2 | px | pass. |
| tab.selected.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 4 | 0 | 0 | recognized tokens | fail. |
| tab.selected.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"axis":"x","plain":[784,784],"cap_widths":[784,784]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| tab.selected.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 166 | 180 | 0 | px | fail. |
| pips.square_filled.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| pips.square_filled.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. |  |  |  |  | not applicable. |
| pips.square_filled.webp | 5 Mirror | End caps match when one is flipped; all four corners match. |  |  |  |  | not applicable. |
| pips.square_filled.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 1 | 0 | 0 | recognized tokens | fail. |
| pips.square_filled.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"fixed"} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| pips.square_filled.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 247 | 180 | 0 | px | pass. |
| pips.square_empty.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| pips.square_empty.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. |  |  |  |  | not applicable. |
| pips.square_empty.webp | 5 Mirror | End caps match when one is flipped; all four corners match. |  |  |  |  | not applicable. |
| pips.square_empty.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 1 | 0 | 0 | recognized tokens | tie. |
| pips.square_empty.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"fixed"} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| pips.square_empty.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 247 | 180 | 0 | px | pass. |

UI17-1 look record only. Lab and high-pass L* standard deviation use the same-size drawn swatches.

| Piece | Reference Lab and grain | Cut Lab and grain | Δ Lab (cut less reference) |
|---|---|---|---|
| tab.unselected.webp | UNKNOWN: the order names a separate pilot parts.json with two tab boxes, not a UI17-1 box | 17.8802, 1.3972, 4.9778; grain 11.7641 | |
| tab.selected.webp | UNKNOWN: the order names a separate pilot parts.json with two tab boxes, not a UI17-1 box | 64.5308, 16.2993, 58.5451; grain 12.6161 | |
| pips.square_filled.webp | UNKNOWN: the order names a separate pilot pip box and other shape references, not a UI17-1 square pip pair | 68.2938, 20.5234, 66.8516; grain 1.3709 | |
| pips.square_empty.webp | UNKNOWN: the order names a separate pilot pip box and other shape references, not a UI17-1 square pip pair | 16.0828, 0.9883, 2.207; grain 0.5533 | |
