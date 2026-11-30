# Round 7 kit cut readings

MEASURED unless marked STATED, UNKNOWN or PROPOSAL. Every returned raw take gets a separate record.
A failed take is not a retake order, a selected candidate or an approval. Look records are not gates.

| Take | Cutter version | Raw px | Overall | Piece and verdict |
|---|---|---:|---|---|
| K04 t1 | kitcut7-r3 | 1536×1024 | pass | floor.iron.webp 1536×1024 pass |

## K04 t1

Raw: Rouge lite Game - Round 7 Kit K04 Take 1 Raw - 1536x1024.png.
STATED: light comes from the upper left; a flipped cap never matches fleck for fleck.
Cutter SHA-256: 6e11bcb9eb9e7aa5d069cd5f76ee3b124d91afafe78b4d5142fed913c60e9260.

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
| floor.iron.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 0 | 0 | 0 | confirmed hits | pass. Took 17.054 s. Rev 1: {"verdict":"UNKNOWN","value":3,"legacy_label":"tie","symmetric_small_end_marks":[],"timeout_each_s":12}. |
| floor.iron.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"floor","source_crop":[0,0,1536,1024]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |

Working lines:
- PROPOSAL: confirm a token only by two distinct probes with at least 65% smaller-box overlap and one confidence >=55, or an isolated opaque-face glyph at confidence >=55 (37 grayscale residual, 12–66% of height with min 14 px, 0.25–1.35 aspect, 13–72% box coverage). Reason: reject legible letters without scoring grain as characters. Comparators: untouched K13b t2 has no confirmed hit; K13 t2 fragment 03 reads 1,284; the placed A is a separate pilot diagnostic, NOT ART.

PROPOSAL by root: every 16 px edge strip within 1.0 L* of the common centre mean.
MEASURED raw centre 12.5838; raw edge differences {"top":-0.0773,"bottom":-0.3456,"left":-0.0804,"right":-0.3024}; largest supported crop [0,0,1536,1024]; crop edge differences {"top":-0.0773,"bottom":-0.3456,"left":-0.0804,"right":-0.3024}. full native canvas qualifies; global optimum.
Top-only insets: {"0":-0.07726041272230155,"16":-0.05545703366346366,"32":0.16060831353120797,"48":0.3877042452996253,"64":0.2904448628927554,"80":0.3587371329968452,"96":0.259405247420597,"112":0.08060373072875393,"128":0.11574315235071175}.

UI17-1 look record only. Lab and high-pass L* standard deviation use the same-size drawn swatches.

| Piece | Reference Lab and grain | Cut Lab and grain | Δ Lab (cut less reference) |
|---|---|---|---|
| floor.iron.webp | 12.132, 1.9219, 2.803; grain 0.8651 | 12.2985, 1.388, 3.4954; grain 1.5384 | 0.1665, -0.5339, 0.6924 |
