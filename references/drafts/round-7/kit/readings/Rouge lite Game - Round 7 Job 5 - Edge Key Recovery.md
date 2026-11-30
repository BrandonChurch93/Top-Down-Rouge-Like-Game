# Rouge lite Game: Job 5, edge key recovery

MEASURED: the second cut clears check 3 on K26 and on K13a take 3 without raising alpha or changing any non-key-hue pixel. K24 still fails: the crest has 14 key-hue pixels deeper than 2 px, and the separate one-pixel island is unchanged. K13a take 3 still fails check 1 and its original check 11. K26's experimental cutter returns a numeric PASS; the frozen cutter FAIL remains the record. Nothing is cleared for the kit by this report.

## Switch and proof

The copy is `kitcut7_edge.py`, version `kitcut7-r4-edge-way`, SHA-256 `f88700a623563df87f8b33f045fe265ebf54b00cb9da7822552a7c9192fe567b`. It has one recovery flag, `--edge-key-recovery`. It verifies the same frozen cutter family, order and calibration before using the copied cutter. Check 3 remains zero.

- **Recovery:** after the original matte, only visible key-hue pixels up to 2 px from a transparent sample can change. This distance includes the outside edge and any hole. The RGB comes from the nearest fully opaque, non-key pixel of the same piece, at most 8 px away.
- **Alpha:** fit the raw RGB as a mixture of the measured key and the chosen donor. If the fit is within 2 RGB levels in every channel, lower to that inferred coverage only where it is below the original alpha; otherwise retain the original alpha. This avoids lowering twice or assigning a key share to a poor fit. No nonzero alpha was cleared. MEASURED: 12 real pixels had their alpha lowered, nine in K24 and three in K26; none in K13a.
- **Controls:** MEASURED 300 one-pixel ring, 592 two-pixel ring and 852 outer/inner ring pixels each recover with zero remaining. The previously clean matte is byte-for-byte identical. Ten planted pixels four pixels inside survive and fail, both at the switch stage and through the full cutter.
- **Proof cards:** 14 native cards and 31 phone cards, each with frozen above recovery at K04 iron, K05 parchment, near-black (19,20,21) and near-white (242,243,240). Open at 100% for one card pixel per screen pixel. Each part also has an 8× nearest-neighbour file showing only changed pixels; its origin in the native crop is in the proof index. K26 caps and the square key have known proposed phone heights (20 and 28 pt); their phone box widths are UNKNOWN. Those cards use the measured aspect as a proof, not a proposed layout. K13a shows the five ordered single-line uses; the two-line 72 pt height is STATED, but its width is UNKNOWN.

## What changed by piece

MEASURED: the contained box share is the area of the fitted picture rectangle divided by the asked rectangle, not a claim about the opaque painted area. Detailed measured/asked dimensions, changed counts and all old/new check rows are in the CSV and JSON.

| Piece | Check 3 count, frozen to copy | Pixels recovered | Deepest recovered, px | Measured / asked w:h | Asked box filled |
|---|---:|---:|---:|---:|---:|
| K24 `node:cleared` | 94 to 0 | 94 | 1.414 | 0.9944 / 1.0000 | 99.44% |
| K24 `node:current` | 105 to 0 | 105 | 1.414 | 0.9915 / 1.0000 | 99.15% |
| K24 `node:open` | 9 to 0 | 9 | 1.000 | 0.9943 / 1.0000 | 99.43% |
| K24 `node:locked` | 12 to 0 | 12 | 2.000 | 0.9972 / 1.0000 | 99.72% |
| K24 `panel.crest:crest` | 281 to 14 | 267 | 2.000 | 4.0821 / 3.6842 | 90.25% |
| K26 `cap.round:cap` | 1 to 0 | 1 | 1.000 | 0.9738 / 1.0000 | 97.38% |
| K26 `cap.bumper:cap` | 14 to 0 | 14 | 1.000 | 2.1111 / 1.7600 | 83.37% |
| K26 `cap.trigger:cap` | 15 to 0 | 15 | 1.000 | 0.8157 / 0.8421 | 96.87% |
| K26 `cap.small:cap` | 6 to 0 | 6 | 1.414 | 1.8469 / 1.4545 | 78.76% |
| K26 `cap.stick:cap` | 5 to 0 | 5 | 1.000 | 0.9660 / 1.0000 | 96.60% |
| K26 `cap.dpad:cap` | 125 to 0 | 125 | 1.000 | 1.0180 / 1.0000 | 98.23% |
| K26 `key.square:cap` | 179 to 0 | 179 | 1.000 | 1.0167 / 1.0000 | 98.36% |
| K26 `frame.ready:frame` | 3 to 0 | 3 | 1.000 | 1.0202 / 1.0000 | 98.02% |
| K13a take 3 `button.gold:normal` | 6 to 0 | 6 | 2.000 | 9.9118 / 8.5189 | Not fixed |

- **K24 island:** MEASURED raw (412,696) is RGB (1,228,0) against key (3,249,5). Maximum channel distance is 21 RGB levels, one above the component mask's 20; Euclidean distance is 21.679. It is inside the crest's crop box but outside the crest's alpha. The nearest kept crest sample is (412,694), 2 px away. The island is still counted, not reclassified or removed. The deepest remaining crest hue hit is 5.099 px; all 14 raw coordinates are in the proof index.
- **K13a corner keys:** MEASURED re-keying the same raw by each corner changes alpha, unlike the Job 4 one-level spread-only perturbation, which held the actual key fixed. With the frozen mask band and frame noise held at 34 and 9, the four corner cuts differ from the frame cut on 2,107 (top left), 3,874 (top right), 1,216 (bottom left) and 3,852 (bottom right) alpha pixels. Across any two of the five cuts the range is 1,107–3,982. Recomputing the frame noise and band for each candidate key gives 2,107, 4,259, 1,711 and 3,852 versus frame; the all-pairs range is 1,625–4,611. The JSON gives all ten pairs both ways, with support and peak alpha changes separately. The real 5/4 corner spread verdict and the 51.798 dE original join do not move.

## K28 take 2, whole field

MEASURED: the unchanged cutter's whole 1,536 × 1,024 input has zero confirmed OCR hits and passes far-apart tone at 1.897/4 dE, versus take 1's 4.801/4. Far-apart grain 2.213/28%, cell tone 1.807/5 dE, deepest edge/corner darkening 1.282/4 L*, broad seam 0.657/1.2 and largest coherent region 0.0051/0.5% all pass the frozen numeric lines. No separate object was apparent in the raw field.

The separate ±1 L* native-edge proposal still misses on the whole take 2: top −0.372, bottom −1.726, left −1.313 and right −1.165. The largest qualifying rectangle found by the exhaustive search is [5, 0, 1528, 990], 1,523 × 990 px; its edge deltas are −0.373, −0.983, −0.954 and −0.990 L*. Neither that rectangle nor take 1's 1,304 × 861 rectangle is adopted. K28 stays a whole-field reading, not a crop instruction or an approval.
