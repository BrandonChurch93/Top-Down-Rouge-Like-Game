# Round 7 kit cut readings

MEASURED unless marked STATED, UNKNOWN or PROPOSAL. Every returned raw take gets a separate record.
A failed take is not a retake order, a selected candidate or an approval. Look records are not gates.

| Take | Cutter version | Raw px | Overall | Piece and verdict |
|---|---|---:|---|---|
| K15 t1 | kitcut7-r3 | 1536×1024 | UNKNOWN | tab.unselected.webp 1414×193 pass; tab.selected.webp 1414×193 UNKNOWN; pips.square_filled.webp 238×239 pass; pips.square_empty.webp 238×239 pass |

## K15 t1

Raw: Rouge lite Game - Round 7 Kit K15 Take 1 Raw - 1536x1024.png.
STATED: light comes from the upper left; a flipped cap never matches fleck for fleck.
Cutter SHA-256: 6e11bcb9eb9e7aa5d069cd5f76ee3b124d91afafe78b4d5142fed913c60e9260.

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
| tab.unselected.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 6.9167 | 4.6565 | 0 | run per height or band | pass. Raw 1328/192 px; ordered 1369/294 px. |
| tab.unselected.webp | 4 Plain run: interior marks | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 0 | 0 | confirmed interruptions | pass. |
| tab.unselected.webp | 5 Mirror: end caps (low-pass p90 CIE76) | End caps match when one is flipped; all four corners match. | 8.3391 | 10 | 0 | delta E | pass. |
| tab.unselected.webp | 5 Mirror: end caps (alpha mismatch) | End caps match when one is flipped; all four corners match. | 0.9671 | 5 | 0 | percent | pass. |
| tab.unselected.webp | 5 Mirror: cap widths | End caps match when one is flipped; all four corners match. | 0 | 0.15 | 0 | of piece height | pass. |
| tab.unselected.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 0 | 0 | 0 | confirmed hits | pass. Took 5.205 s. Rev 1: {"verdict":"UNKNOWN","value":6,"legacy_label":"tie","symmetric_small_end_marks":[],"timeout_each_s":12}. |
| tab.unselected.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"axis":"x","plain":[43,1371],"pooled_plain":[43,1371],"cap_widths":[43,43],"cap_endpoints":"measured","paint_interruptions":[]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| tab.unselected.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 193 | 180 | 0 | px | pass. |
| tab.selected.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| tab.selected.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 5.3698 | 4.6565 | 0 | run per height or band | pass. Raw 1031/192 px; ordered 1369/294 px. |
| tab.selected.webp | 4 Plain run: interior marks | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 0 | 0 | confirmed interruptions | pass. |
| tab.selected.webp | 5 Mirror: true cap endpoints | End caps match when one is flipped; all four corners match. |  |  |  |  | UNKNOWN. |
| tab.selected.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 0 | 0 | 0 | confirmed hits | pass. Took 4.343 s. Rev 1: {"verdict":"fail","value":7,"legacy_label":null,"symmetric_small_end_marks":[],"timeout_each_s":12}. |
| tab.selected.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"axis":"x","plain":[113,1144],"pooled_plain":[113,1144],"cap_widths":null,"cap_endpoints":"UNKNOWN","paint_interruptions":[]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| tab.selected.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 193 | 180 | 0 | px | pass. |
| pips.square_filled.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| pips.square_filled.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. |  |  |  |  | not applicable. |
| pips.square_filled.webp | 5 Mirror | End caps match when one is flipped; all four corners match. |  |  |  |  | not applicable. |
| pips.square_filled.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 0 | 0 | 0 | confirmed hits | pass. Took 1.244 s. Rev 1: {"verdict":"UNKNOWN","value":3,"legacy_label":"tie","symmetric_small_end_marks":[],"timeout_each_s":12}. |
| pips.square_filled.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"fixed"} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| pips.square_filled.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 238 | 180 | 0 | px | pass. |
| pips.square_empty.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| pips.square_empty.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. |  |  |  |  | not applicable. |
| pips.square_empty.webp | 5 Mirror | End caps match when one is flipped; all four corners match. |  |  |  |  | not applicable. |
| pips.square_empty.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 0 | 0 | 0 | confirmed hits | pass. Took 0.95 s. Rev 1: {"verdict":"fail","value":1,"legacy_label":null,"symmetric_small_end_marks":[],"timeout_each_s":12}. |
| pips.square_empty.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"fixed"} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| pips.square_empty.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 238 | 180 | 0 | px | pass. |

tab.unselected.webp, rev 1 finder on the same extracted pixels:

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| tab.unselected.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 1369 | 2 | px | fail. |
| tab.unselected.webp | 5 Mirror: end caps (p90 CIE76) | End caps match when one is flipped; all four corners match. | 9.1473 | 10 | 1 | delta E | UNKNOWN. |
| tab.unselected.webp | 5 Mirror: end caps (alpha mismatch) | End caps match when one is flipped; all four corners match. | 0.0442 | 5 | 1 | percent | pass. |
| tab.unselected.webp | 5 Mirror: cap widths | End caps match when one is flipped; all four corners match. | 0 | 6 | 2 | px | pass. |

tab.selected.webp: UNKNOWN to lead and Planner at 1:1: 5 Mirror: true cap endpoints.

tab.selected.webp, rev 1 finder on the same extracted pixels:

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| tab.selected.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 1369 | 2 | px | fail. |
| tab.selected.webp | 5 Mirror: end caps (p90 CIE76) | End caps match when one is flipped; all four corners match. | 20.9478 | 10 | 1 | delta E | fail. |
| tab.selected.webp | 5 Mirror: end caps (alpha mismatch) | End caps match when one is flipped; all four corners match. | 0.0707 | 5 | 1 | percent | pass. |
| tab.selected.webp | 5 Mirror: cap widths | End caps match when one is flipped; all four corners match. | 0 | 6 | 2 | px | pass. |

Working lines:
- PROPOSAL: <= 4.0 RGB across 6x6 corner medians (pairwise and vs 16px frame median) allows 1-3 level generator corner jitter while catching a 5-level wrong corner, 12-level halves, ramps, and symmetric dark corners.
- PROPOSAL: <= 12.0 RGB at p99 inside the 16px outer frame allows normal generator border noise and 1px canvas-edge compression while catching split halves, ramps, and heavy corner darkening.
- PROPOSAL: measured key must fall inside asked hue +/-18 deg with S>=0.55 and V>=0.3; distance from literal is printed as a reading only so clean off-literal magenta like [250,4,250] passes while wrong hues like green fail.
- PROPOSAL: mask band = min(48, ceil(max(frame_p99, frame_max)) + 3) = 34 RGB around measured key (250, 3, 250) (equals 3 on noiseless synthetic fields and adapts to real field noise without swallowing foreground).
- PROPOSAL: fringe band uses measured key hue +/-18 deg with S>=0.55 and V>=0.3 so neon key spill fails at 0 px while dark iron and dull purple body tones survive.
- PROPOSAL: ordered run / ordered height stays fixed. Pool along paint to separate its grains from a sustained field, alpha-profile break or cap: 9 Lab, 2.5% alpha, three columns; outer 8.5% compact ornament uses 12 L*, 4.5% of height on both axes and 0.2% of height squared in area. Comparators: untouched K13b t2 keeps its run; neither K13 t1 half can reach its ratio even at full width.
- PROPOSAL: a local mark must exceed both the run's native grain area (3 times the p75 block peak) and its native contrast (1.25 times the p90 of component p90s); a coherent dark cross-depth line is tested separately against the p98.5 local dark residual, at least 72% of solid depth and 3 times the background p98 column coverage. Reason: a localized ornament or thin crack can be hidden by pooling, unlike a coherent mark-free face. Comparators: untouched K13b t2 and its diagnostic mid-run rivet / 2 px crack copies, NOT ART.
- PROPOSAL: compare actual reflected caps only: shape mismatch at most 5%, end width difference at most 0.15 of paint height, low-pass colour p90 at most 10 Lab. These test geometry and material rather than repeated flecks. Comparators: K13b t2 supports two true matching caps; K13 t2 fragment 03 does not support paired true caps and carries coins and text. Without endpoints, do not score half-plates.
- PROPOSAL: confirm a token only by two distinct probes with at least 65% smaller-box overlap and one confidence >=55, or an isolated opaque-face glyph at confidence >=55 (37 grayscale residual, 12–66% of height with min 14 px, 0.25–1.35 aspect, 13–72% box coverage). Reason: reject legible letters without scoring grain as characters. Comparators: untouched K13b t2 has no confirmed hit; K13 t2 fragment 03 reads 1,284; the placed A is a separate pilot diagnostic, NOT ART.

UI17-1 look record only. Lab and high-pass L* standard deviation use the same-size drawn swatches.

| Piece | Reference Lab and grain | Cut Lab and grain | Δ Lab (cut less reference) |
|---|---|---|---|
| tab.unselected.webp | UNKNOWN: the order names a separate pilot parts.json with two tab boxes, not a UI17-1 box | 16.7563, 1.3354, 5.8195; grain 8.4566 | |
| tab.selected.webp | UNKNOWN: the order names a separate pilot parts.json with two tab boxes, not a UI17-1 box | 65.0126, 22.1302, 67.4437; grain 7.9642 | |
| pips.square_filled.webp | UNKNOWN: the order names a separate pilot pip box and other shape references, not a UI17-1 square pip pair | 70.9717, 22.1289, 73.7539; grain 1.7587 | |
| pips.square_empty.webp | UNKNOWN: the order names a separate pilot pip box and other shape references, not a UI17-1 square pip pair | 16.4398, 0.8984, 3.2578; grain 0.8081 | |
