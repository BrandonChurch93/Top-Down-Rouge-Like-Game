# Round 7 kit cut readings

MEASURED unless marked STATED, UNKNOWN or PROPOSAL. Every returned raw take gets a separate record.
A failed take is not a retake order, a selected candidate or an approval. Look records are not gates.

| Take | Cutter version | Raw px | Overall | Piece and verdict |
|---|---|---:|---|---|
| K05 t1 | kitcut7-r3 | 1536×1024 | pass | floor.parchment.webp 1530×969 pass |

## K05 t1

Raw: Rouge lite Game - Round 7 Kit K05 Take 1 Raw - 1536x1024.png.
STATED: light comes from the upper left; a flipped cap never matches fleck for fleck.
Cutter SHA-256: 6e11bcb9eb9e7aa5d069cd5f76ee3b124d91afafe78b4d5142fed913c60e9260.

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
| floor.parchment.webp | 6 Reading: OCR | A text reader finds no letters or numbers. | 0 | 0 | 0 | confirmed hits | pass. Took 21.564 s. Rev 1: {"verdict":"fail","value":5,"legacy_label":null,"symmetric_small_end_marks":[],"timeout_each_s":12}. |
| floor.parchment.webp | 7 Slices: measured in the extracted piece | Measure the actual piece and set the slice lines from it. | {"kind":"floor","source_crop":[6,55,1536,1024]} | actual pixel boundaries, not plan substitutes | 0 | half-open px | pass. |

Working lines:
- PROPOSAL: confirm a token only by two distinct probes with at least 65% smaller-box overlap and one confidence >=55, or an isolated opaque-face glyph at confidence >=55 (37 grayscale residual, 12–66% of height with min 14 px, 0.25–1.35 aspect, 13–72% box coverage). Reason: reject legible letters without scoring grain as characters. Comparators: untouched K13b t2 has no confirmed hit; K13 t2 fragment 03 reads 1,284; the placed A is a separate pilot diagnostic, NOT ART.

PROPOSAL by root: every 16 px edge strip within 1.0 L* of the common centre mean.
MEASURED raw centre 75.4771; raw edge differences {"top":-2.6061,"bottom":-0.9256,"left":-1.1345,"right":-0.6417}; largest supported crop [6,55,1536,1024]; crop edge differences {"top":-0.9749,"bottom":-0.9212,"left":-0.9746,"right":-0.5695}. exhaustive native one-pixel branch-and-bound; global maximum area.
Top-only insets: {"0":-2.606147410094664,"16":-1.9368361747462757,"32":-1.5632235821286002,"48":-1.1959929084975727,"64":-0.7421211715737144,"80":-0.7084616836109916,"96":-1.0079380190570362,"112":-0.7882859623630054,"128":-0.5200861708521103}.

UI17-1 look record only. Lab and high-pass L* standard deviation use the same-size drawn swatches.

| Piece | Reference Lab and grain | Cut Lab and grain | Δ Lab (cut less reference) |
|---|---|---|---|
| floor.parchment.webp | 68.7345, 11.6749, 34.5014; grain 2.609 | 75.3406, 11.5539, 43.4618; grain 1.5231 | 6.6061, -0.121, 8.9603 |
