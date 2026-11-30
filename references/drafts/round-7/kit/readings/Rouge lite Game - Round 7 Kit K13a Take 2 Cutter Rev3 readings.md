# Round 7 kit cut readings

MEASURED unless marked STATED, UNKNOWN or PROPOSAL. Every returned raw take gets a separate record.
A failed take is not a retake order, a selected candidate or an approval. Look records are not gates.

| Take | Cutter version | Raw px | Overall | Piece and verdict |
|---|---|---:|---|---|
| K13a t2 | kitcut7-r3 | 2172×724 | fail | button.gold.webp 2024×258 fail |

## K13a t2

Raw: Rouge lite Game - Round 7 Kit K13a Take 2 Raw - 2172x724.png.
STATED: light comes from the upper left; a flipped cap never matches fleck for fleck.
Cutter SHA-256: 6e11bcb9eb9e7aa5d069cd5f76ee3b124d91afafe78b4d5142fed913c60e9260.

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| Raw picture | 1 Background (a) one colour: corner medians spread | Four corners are one colour, the key colour asked for. | 4 | 4 | 0 | RGB levels | pass. |
| Raw picture | 1 Background (a) one colour: 16px frame p99 spread | Four corners are one colour, the key colour asked for. | 10 | 12 | 0 | RGB levels | pass. |
| Raw picture | 1 Background (b) key asked for: measured key in asked hue band | Four corners are one colour, the key colour asked for. | rgb(251, 4, 250) (dist from literal 5.0 RGB, reading only) | asked (255, 0, 255) hue band | 0 |  | pass. |
| Raw picture | 2 Cut: connected pieces | Remove the key colour; count equals count asked for. | 1 | 1 | 0 | pieces | pass. |
| Raw picture | 2 Cut: piece touches canvas | Remove the key colour; count equals count asked for. | 74 | >0 | 0 | px | pass. |
| button.gold.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| button.gold.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 6.5292 | 7.9189 | 0 | run per height or band | fail. Raw 1678/257 px; ordered 1465/185 px. |
| button.gold.webp | 4 Plain run: interior marks | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 0 | 0 | confirmed interruptions | pass. |
| button.gold.webp | 5 Mirror: end caps (low-pass p90 CIE76) | End caps match when one is flipped; all four corners match. | 8.3082 | 10 | 0 | delta E | pass. |
| button.gold.webp | 5 Mirror: end caps (alpha mismatch) | End caps match when one is flipped; all four corners match. | 0.1279 | 5 | 0 | percent | pass. |
| button.gold.webp | 5 Mirror: cap widths | End caps match when one is flipped; all four corners match. | 0.1318 | 0.15 | 0 | of piece height | pass. |
| button.gold.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 0 | 0 | 0 | confirmed hits | pass. Took 2.472 s. Rev 1: {"verdict":"fail","value":3,"legacy_label":null,"symmetric_small_end_marks":[],"timeout_each_s":12}. |
| button.gold.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"axis":"x","plain":[156,1834],"pooled_plain":[156,1834],"cap_widths":[156,190],"cap_endpoints":"measured","paint_interruptions":[]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| button.gold.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 258 | 180 | 0 | px | pass. |

button.gold.webp: STATED G22 way 2: keep the better plate with caps and rim; rebuild the middle from the matching painted field, tone matched without stretch. Gold needs fill.goldleaf; do not substitute another field as a passing kit part.

button.gold.webp, rev 1 finder on the same extracted pixels:

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| button.gold.webp | 4 Plain run | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 1465 | 2 | px | fail. |
| button.gold.webp | 5 Mirror: end caps (p90 CIE76) | End caps match when one is flipped; all four corners match. | 17.1178 | 10 | 1 | delta E | fail. |
| button.gold.webp | 5 Mirror: end caps (alpha mismatch) | End caps match when one is flipped; all four corners match. | 0.0684 | 5 | 1 | percent | pass. |
| button.gold.webp | 5 Mirror: cap widths | End caps match when one is flipped; all four corners match. | 0 | 6 | 2 | px | pass. |

Working lines:
- PROPOSAL: <= 4.0 RGB across 6x6 corner medians (pairwise and vs 16px frame median) allows 1-3 level generator corner jitter while catching a 5-level wrong corner, 12-level halves, ramps, and symmetric dark corners.
- PROPOSAL: <= 12.0 RGB at p99 inside the 16px outer frame allows normal generator border noise and 1px canvas-edge compression while catching split halves, ramps, and heavy corner darkening.
- PROPOSAL: measured key must fall inside asked hue +/-18 deg with S>=0.55 and V>=0.3; distance from literal is printed as a reading only so clean off-literal magenta like [250,4,250] passes while wrong hues like green fail.
- PROPOSAL: mask band = min(48, ceil(max(frame_p99, frame_max)) + 3) = 35 RGB around measured key (251, 4, 250) (equals 3 on noiseless synthetic fields and adapts to real field noise without swallowing foreground).
- PROPOSAL: fringe band uses measured key hue +/-18 deg with S>=0.55 and V>=0.3 so neon key spill fails at 0 px while dark iron and dull purple body tones survive.
- PROPOSAL: ordered run / ordered height stays fixed. Pool along paint to separate its grains from a sustained field, alpha-profile break or cap: 9 Lab, 2.5% alpha, three columns; outer 8.5% compact ornament uses 12 L*, 4.5% of height on both axes and 0.2% of height squared in area. Comparators: untouched K13b t2 keeps its run; neither K13 t1 half can reach its ratio even at full width.
- PROPOSAL: a local mark must exceed both the run's native grain area (3 times the p75 block peak) and its native contrast (1.25 times the p90 of component p90s); a coherent dark cross-depth line is tested separately against the p98.5 local dark residual, at least 72% of solid depth and 3 times the background p98 column coverage. Reason: a localized ornament or thin crack can be hidden by pooling, unlike a coherent mark-free face. Comparators: untouched K13b t2 and its diagnostic mid-run rivet / 2 px crack copies, NOT ART.
- PROPOSAL: compare actual reflected caps only: shape mismatch at most 5%, end width difference at most 0.15 of paint height, low-pass colour p90 at most 10 Lab. These test geometry and material rather than repeated flecks. Comparators: K13b t2 supports two true matching caps; K13 t2 fragment 03 does not support paired true caps and carries coins and text. Without endpoints, do not score half-plates.
- PROPOSAL: confirm a token only by two distinct probes with at least 65% smaller-box overlap and one confidence >=55, or an isolated opaque-face glyph at confidence >=55 (37 grayscale residual, 12–66% of height with min 14 px, 0.25–1.35 aspect, 13–72% box coverage). Reason: reject legible letters without scoring grain as characters. Comparators: untouched K13b t2 has no confirmed hit; K13 t2 fragment 03 reads 1,284; the placed A is a separate pilot diagnostic, NOT ART.

UI17-1 look record only. Lab and high-pass L* standard deviation use the same-size drawn swatches.

| Piece | Reference Lab and grain | Cut Lab and grain | Δ Lab (cut less reference) |
|---|---|---|---|
| button.gold.webp | 61.2622, 23.3448, 60.7855; grain 3.1906 | 69.8759, 22.364, 69.4869; grain 2.8936 | 8.6138, -0.9807, 8.7014 |
