# Round 7 kit cut readings

MEASURED unless marked STATED, UNKNOWN or PROPOSAL. Every returned raw take gets a separate record.
A failed take is not a retake order, a selected candidate or an approval. Look records are not gates.

| Take | Cutter version | Raw px | Overall | Piece and verdict |
|---|---|---:|---|---|
| K01 t2 | kitcut7-r3 | 1536×1024 | UNKNOWN | panel.frame.webp 1440×918 UNKNOWN |

## K01 t2

Raw: Rouge lite Game - Round 7 Kit K01 Take 2 Raw - 1536x1024.png.
STATED: light comes from the upper left; a flipped cap never matches fleck for fleck.
Cutter SHA-256: 6e11bcb9eb9e7aa5d069cd5f76ee3b124d91afafe78b4d5142fed913c60e9260.

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| Raw picture | 1 Background (a) one colour: corner medians spread | Four corners are one colour, the key colour asked for. | 3 | 4 | 0 | RGB levels | pass. |
| Raw picture | 1 Background (a) one colour: 16px frame p99 spread | Four corners are one colour, the key colour asked for. | 9 | 12 | 0 | RGB levels | pass. |
| Raw picture | 1 Background (b) key asked for: measured key in asked hue band | Four corners are one colour, the key colour asked for. | rgb(251, 4, 251) (dist from literal 4.0 RGB, reading only) | asked (255, 0, 255) hue band | 0 |  | pass. |
| Raw picture | 2 Cut: connected pieces | Remove the key colour; count equals count asked for. | 1 | 1 | 0 | pieces | pass. |
| Raw picture | 2 Cut: piece touches canvas | Remove the key colour; count equals count asked for. | 48 | >0 | 0 | px | pass. |
| panel.frame.webp | 3 Fringe: visible pixels in key hue | No pixel of a piece lies in the key's hue band. | 0 | 0 | 0 | pixels | pass. |
| panel.frame.webp | 4 Hollow middle: key coverage | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 99.6605 | 99 | 0 | percent | pass. |
| panel.frame.webp | 4 Plain run: top | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 20.2708 | 11.3333 | 0 | run per height or band | pass. Raw 973/48 px; ordered 1224/108 px. |
| panel.frame.webp | 4 Rail marks: top | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 0 | 0 | confirmed interruptions | pass. |
| panel.frame.webp | 4 Plain run: bottom | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 25.0833 | 11.3333 | 0 | run per height or band | pass. Raw 1204/48 px; ordered 1224/108 px. |
| panel.frame.webp | 4 Rail marks: bottom | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 0 | 0 | confirmed interruptions | pass. |
| panel.frame.webp | 4 Plain run: left | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 9.8163 | 6.5926 | 0 | run per height or band | pass. Raw 481/49 px; ordered 712/108 px. |
| panel.frame.webp | 4 Rail marks: left | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 0 | 0 | confirmed interruptions | pass. |
| panel.frame.webp | 4 Plain run: right | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 14.9792 | 6.5926 | 0 | run per height or band | pass. Raw 719/48 px; ordered 712/108 px. |
| panel.frame.webp | 4 Rail marks: right | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 0 | 0 | confirmed interruptions | pass. |
| panel.frame.webp | 5 Mirror: painted corner acceptance | End caps match when one is flipped; all four corners match. |  |  |  |  | UNKNOWN. |
| panel.frame.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 0 | 0 | 0 | confirmed hits | pass. Took 3.682 s. Rev 1: {"verdict":"fail","value":2,"legacy_label":null,"symmetric_small_end_marks":[],"timeout_each_s":12}. |
| panel.frame.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"hollow","hole":[49,48,1392,870],"run":{"top":[343,1316],"bottom":[112,1316],"left":[340,821],"right":[100,819]},"rail_interruptions":{"top":[],"bottom":[],"left":[],"right":[]},"band_widths":{"top":48,"bottom":48,"left":49,"right":48},"corners":{"TL":[86,85],"TR":[86,87],"BL":[88,87],"BR":[88,104]},"corner_sample":[86,85]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |
| panel.frame.webp | 7 Size floor: keyed short side | LR-K1 (4): at least 180 px on the shorter side. | 918 | 180 | 0 | px | pass. |

panel.frame.webp: UNKNOWN to lead and Planner at 1:1: 5 Mirror: painted corner acceptance.

panel.frame.webp, rev 1 finder on the same extracted pixels:

| Piece | Check | Order words | Reading | Line | Tolerance | Unit | Result |
|---|---|---|---|---|---|---|---|
| panel.frame.webp | 4 Hollow middle: key coverage | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 99.6605 | 99 | 0 | percent | pass. |
| panel.frame.webp | 4 Plain run: top | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 1224 | 2 | px | fail. |
| panel.frame.webp | 4 Plain run: bottom | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 1224 | 2 | px | fail. |
| panel.frame.webp | 4 Plain run: left | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 712 | 2 | px | fail. |
| panel.frame.webp | 4 Plain run: right | Plain run is low change along its length, at least the length asked; for a border, each straight edge. | 0 | 712 | 2 | px | fail. |
| panel.frame.webp | 5 Mirror: four corners (worst p90 CIE76) | End caps match when one is flipped; all four corners match. | 61.6207 | 10 | 1 | delta E | fail. |
| panel.frame.webp | 5 Mirror: four corners (alpha mismatch) | End caps match when one is flipped; all four corners match. | 1.5023 | 6 | 1 | percent | pass. |
| panel.frame.webp | 5 Mirror: corner dimensions | End caps match when one is flipped; all four corners match. | 0 | 6 | 2 | px | pass. |

Working lines:
- PROPOSAL: <= 4.0 RGB across 6x6 corner medians (pairwise and vs 16px frame median) allows 1-3 level generator corner jitter while catching a 5-level wrong corner, 12-level halves, ramps, and symmetric dark corners.
- PROPOSAL: <= 12.0 RGB at p99 inside the 16px outer frame allows normal generator border noise and 1px canvas-edge compression while catching split halves, ramps, and heavy corner darkening.
- PROPOSAL: measured key must fall inside asked hue +/-18 deg with S>=0.55 and V>=0.3; distance from literal is printed as a reading only so clean off-literal magenta like [250,4,250] passes while wrong hues like green fail.
- PROPOSAL: mask band = min(48, ceil(max(frame_p99, frame_max)) + 3) = 35 RGB around measured key (251, 4, 251) (equals 3 on noiseless synthetic fields and adapts to real field noise without swallowing foreground).
- PROPOSAL: fringe band uses measured key hue +/-18 deg with S>=0.55 and V>=0.3 so neon key spill fails at 0 px while dark iron and dull purple body tones survive.
- PROPOSAL: ordered run / ordered height stays fixed. Pool along paint to separate its grains from a sustained field, alpha-profile break or cap: 9 Lab, 2.5% alpha, three columns; outer 8.5% compact ornament uses 12 L*, 4.5% of height on both axes and 0.2% of height squared in area. Comparators: untouched K13b t2 keeps its run; neither K13 t1 half can reach its ratio even at full width.
- PROPOSAL: a local mark must exceed both the run's native grain area (3 times the p75 block peak) and its native contrast (1.25 times the p90 of component p90s); a coherent dark cross-depth line is tested separately against the p98.5 local dark residual, at least 72% of solid depth and 3 times the background p98 column coverage. Reason: a localized ornament or thin crack can be hidden by pooling, unlike a coherent mark-free face. Comparators: untouched K13b t2 and its diagnostic mid-run rivet / 2 px crack copies, NOT ART.
- PROPOSAL: read four true corner crops at 1:1 using the inner-hole bevel endpoints; do not treat rails in the inferred cap crops as parts of the corner. Record shape, low-pass p90 and depth delta. The cap line is not a validated colour threshold for four differently lit corners. On painted frames the acceptance verdict remains UNKNOWN pending the lead and Planner's 1:1 look and a real known-bad corner comparator.
- PROPOSAL: confirm a token only by two distinct probes with at least 65% smaller-box overlap and one confidence >=55, or an isolated opaque-face glyph at confidence >=55 (37 grayscale residual, 12–66% of height with min 14 px, 0.25–1.35 aspect, 13–72% box coverage). Reason: reject legible letters without scoring grain as characters. Comparators: untouched K13b t2 has no confirmed hit; K13 t2 fragment 03 reads 1,284; the placed A is a separate pilot diagnostic, NOT ART.

UI17-1 look record only. Lab and high-pass L* standard deviation use the same-size drawn swatches.

| Piece | Reference Lab and grain | Cut Lab and grain | Δ Lab (cut less reference) |
|---|---|---|---|
| panel.frame.webp | 35.3495, 2.5311, 1.6042; grain 15.5218 | 36.0534, 7.9077, 13.1103; grain 5.2054 | 0.7039, 5.3766, 11.5061 |
