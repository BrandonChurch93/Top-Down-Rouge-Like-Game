# Rouge lite Game: knight_builder_b desk note for KBB20 (gold card frame, way 3 beside way 4)

The game's title is Dusk Knight. These plates are for looking and measuring. They are not a packet and not blind material, and nothing went to a seat. No picture file was changed. No card number, card place or key of Packets I, I-T or J appears in this note or in any file name. Every claim carries a label: MEASURED, STATED or UNKNOWN.

Attached:
- the five side-by-side plates;
- kbb-R7-KBB20-gold-card-frame-15-lays-before-ground.tar.xz (the fifteen RGBA lays as PNG);
- kbb-R7-KBB20-record.tar.xz (the scripts kbb20_parts.py, kbb20_lay.py, kbb20_measure.py and kbb20_tables.py, the JSON they wrote, tables.md and the parts.json used).

In total these come to 9.9 MB (MEASURED).

## What I laid

The piece matches root's copy (MEASURED). It is card.frame.gold, the K07 take 2 revision 5 cut I laid in part 2:
- 695 x 697, RGBA;
- sha256 80cb5af134c5506f41b89b1d80db800b86ebd32a02772c35459f731b887baef9, asserted by the script;
- slices left 43, top 45, right 52, bottom 45, read from the part 2 parts.json.

Shared settings (STATED from the part 2 settings, all taken unchanged):
- the five part 2 uses, at 3 px per unit;
- slice_pt 9 and band_ref_px 44, so the scale is s = 0.61364;
- corner boxes of 26, 32, 28 and 28 frame px.

Ground (STATED):
- floor.iron at 2 px per unit, drawn ×1.5 with LANCZOS, with 90 px of ground on each side, as in part 2;
- each size uses one floor crop under all three of its lays: the crop that size's way 4 lay had in part 2.

The three lays:
- **W4**: tool_kbb_R4b with the part 2 entry unchanged (anchored run, 32 px cross-fade, no flip). MEASURED: all five frame pictures are byte for byte the part 2 frame pictures (same file bytes).
- **W3-iron**: tool_kbb_R3 as it stands, with no line changed. The grain is floor.iron at strength 0.107. That is my Packet I rule (the robust std of the border's own straight edges, 0.011, over the field's robust std, 0.1035), and it is the same number part 2's record gives for this piece (MEASURED).
- **W3-gold**: the same tool. Only data changed, no code line. In the parts.json entry the grain source becomes fill.goldleaf, and the strength comes out at 0.151 by the same rule (0.011 over the goldleaf cut's robust std of 0.0730) (MEASURED). I also added one fill.goldleaf entry: the attached K28 take 2 cut, 1523 x 990, RGB, sha256 f9980227… (asserted), px_per_pt 2.
- About that px_per_pt: 2 is STATED from parts.template.json. The template also gives "px_per_pt_at_width [2, 1536]", but this cut is 1523 wide. I used 2 as the tool reads it and did not rescale for the 13 px difference.

The grain crop is the tool's own rule (STATED from the code). It takes one crop per rail, centred across the field:
- the top rail from the field's top rows, the bottom from its bottom rows;
- the left rail at 1/3 of the field's height, the right at 2/3.

The crop is scaled ×1.5 evenly on both axes (2 field px per unit to 3 frame px per unit). It is not stretched along one axis, not tiled and not mirrored. Crops in field px (MEASURED from the tool's notes):

| size | W3-iron top; bottom; left; right | W3-gold top; bottom; left; right |
|---|---|---|
| 361x96 | 683x19 at (795,0); 683x19 at (795,1403); 155x17 at (1059,466); 155x21 at (1059,938) | 683x19 at (420,0); 683x19 at (420,971); 155x17 at (684,322); 155x21 at (684,650) |
| 361x160 | 683x19 at (795,0); (795,1403); 283x17 at (995,466); 283x21 at (995,938) | 683x19 at (420,0); (420,971); 283x17 at (620,322); 283x21 at (620,650) |
| 400x120 | 761x19 at (756,0); (756,1403); 203x17 at (1035,466); 203x21 at (1035,938) | 761x19 at (381,0); (381,971); 203x17 at (660,322); 203x21 at (660,650) |
| 520x200 | 1001x19 at (636,0); (636,1403); 363x17 at (955,466); 363x21 at (955,938) | 1001x19 at (261,0); (261,971); 363x17 at (580,322); 363x21 at (580,650) |
| 640x220 | 1241x19 at (516,0); (516,1403); 403x17 at (935,466); 403x21 at (935,938) | 1241x19 at (141,0); (141,971); 403x17 at (560,322); 403x21 at (560,650) |

Corners: the four painted corners are kept as painted in all three lays. Both tools place them with the same code (STATED). MEASURED: on all ten way 3 lays, every corner box equals the way 4 lay's px for px.

Way 3 can be made for this border as section 8 words it ("multiplies in the grain of the matching field at low strength"), with nothing missing. The only change for W3-gold is the field named, which is root's working pick.

Plates: W4, W3-iron and W3-gold run left to right at 1:1. Each pane has a label set by code in a strip above it, outside the card: light grey on a near-black strip, and no danger colour.

## How each measure reads

All readings are on the frame picture before the ground, counting opaque px only (alpha > 250).

"Painted reference" means the part 2 no-join lay. That is the painting laid once at its natural size: the same tool and the same scale, with no join made (STATED). My recompute of its corner steps and ordinary readings matches the part 2 record (MEASURED).

The measures:
- a. Check 10 uses the part 2 gauge unchanged: a 33 px moving mean, the change against each line's p95 grain, and a ratio of 0.9–1.1 counted as a tie.
- b. Corner steps use the part 2 step gauge unchanged, at band depth round(band × s) − 1. The line asks whether a step is above its baseline (the same corner join on the painted reference).
  - Tolerance: that rail's ordinary p95 minus median on the painted reference (top 0.30, bottom 0.27, left 0.36, right 0.24). A reading within ± the tolerance is a tie.
  - This tolerance is my working line for this note. It is not proved against seats (UNKNOWN whether it tracks what a reader sees).
- c. Specks use the KBB18 rule with its numbers unchanged, worded as in KBB19: the 5 inner rows of round(band × s); 4.4 or more is a speck, 3.6 up to 4.4 a tie, marks 5 px apart; read from 12 px inside each corner join.
  - W4: each mark gets its raw place in the painting from the anchored run's segments (STATED from the code). That mapping puts every join within 0.2 frame px of the place the tool's note gives (MEASURED).
  - "Times found" counts the marks of that lay within 2.5 raw px; "times laid" counts the copies that hold that raw px.
- d. Colour: the mean L*, a*, b* of the rail band over the whole laid run. It is compared with the 8 px strip of each painted corner next to its join (same rows, dE76) and with the W4 rail of the same size.
  - Grain is the robust std of (grey ÷ line median − 1).
  - W4 lays painted px, so its rail-to-corner dE is the painting's own difference.
- e. Inner edge: the cross-section of each rail, line by line from the outer edge in, as the median Lab along the laid run.
  - A thin line is a line in the inner half that differs from the mean of its two neighbours by L* 10 or more on the painted reference: 6 lines top, 6 bottom, 4 left, 4 right.
  - "Kept" is the lay's contrast over the painted contrast. 0.5 is my working line for "survives as a line", with 0.4–0.6 a tie (not proved).
  - Broken lines are the inner-half lines of the painted reference whose run is not one colour (between 5% and 95% of opaque px darker than L* 15, or more than 2% see-through). Only the top rail's innermost two lines, 26 and 27, qualify: that is the dark line with the broken dashes.
  - On that line the painted reference reads 85.2% dark and 14.8% gold, with 0.0% see-through and 14 breaks along one painted copy (MEASURED). The breaks are gold bits in the dark line, not holes.

## Tables (MEASURED)

### 361x96 pt (1083x288 frame px)

Corners: all four corner boxes of both way 3 lays are equal px for px to the way 4 lay's: True (MEASURED).

| lay | rail | a. check 10: over / read, ties, worst | b. corner steps (dE76) vs baseline, verdict | c. specks and ties: raw place, times found (times laid) | d. rail L*a*b*; dE to corner 1 / 2; dE to the W4 rail; grain rail / corners | e. thin lines: least contrast kept, most dE to the painted run | e. broken dark line (lines 26-27): dark / not dark / see-through, breaks |
|---|---|---|---|---|---|---|---|
| W4 | top | not a way 3 lay | 1.04 vs 0.97 tie; 0.75 vs 0.76 tie (tol 0.3); worst middle join 0.81 vs ordinary p95 0.99 | 193.4 tie x2 (laid 3x); 268.4 speck x4 (laid 4x); 336.6 tie x2 (laid 4x); 389.0 tie x4 (laid 4x); 397.1 speck x4 (laid 4x) | 72.2, 2.0, 59.2; 6.11 / 2.8; 0.0; 0.0106 / 0.0066 | 0.99 (6 lines, all yes); 0.2 | line 26: 85.1% / 14.9% / 0.0%, 37 breaks; line 27: 85.0% / 15.0% / 0.0%, 37 breaks |
| W4 | bottom | not a way 3 lay | 1.14 vs 1.09 tie; 0.62 vs 0.63 tie (tol 0.27); worst middle join 0.63 vs ordinary p95 1.05 | none | 71.8, 3.5, 60.9; 3.51 / 1.0; 0.0; 0.0119 / 0.0105 | 0.99 (6 lines, all yes); 0.2 | none in the painting |
| W4 | left | not a way 3 lay | 0.75 vs 0.79 tie; 0.93 vs 0.95 tie (tol 0.36); worst middle join 0.6 vs ordinary p95 1.14 | 495.4 speck x1 (laid 1x); 627.4 speck x1 (laid 1x) | 69.2, 2.9, 65.7; 1.57 / 1.7; 0.0; 0.012 / 0.0114 | 0.99 (4 lines, all yes); 1.2 | none in the painting |
| W4 | right | not a way 3 lay | 0.87 vs 0.87 tie; 0.62 vs 0.64 tie (tol 0.24); worst middle join 0.43 vs ordinary p95 0.75 | none | 71.6, 5.0, 69.7; 2.87 / 0.55; 0.0; 0.0087 / 0.0073 | 0.97 (4 lines, all yes); 0.8 | none in the painting |
| W3-iron | top | 0 / 26, 5 ties, 1.06 | 1.67 vs 0.97 over; 1.58 vs 0.76 over (tol 0.3) | none | 71.8, 1.8, 59.0; 6.46 / 3.18; 0.49; 0.012 / 0.0066 | 0.99 (6 lines, all yes); 0.7 | line 26: 100.0% / 0.0% / 0.0%, 0 breaks; line 27: 100.0% / 0.0% / 0.0%, 0 breaks |
| W3-iron | bottom | 0 / 26, 2 ties, 0.979 | 1.17 vs 1.09 tie; 1.23 vs 0.63 over (tol 0.27) | none | 71.6, 3.4, 60.9; 3.44 / 0.91; 0.22; 0.0095 / 0.0105 | 0.98 (6 lines, all yes); 1.0 | none in the painting |
| W3-iron | left | 4 / 25, 3 ties, 1.65 | 3.05 vs 0.79 over; 1.07 vs 0.95 tie (tol 0.36) | none | 69.2, 2.8, 65.7; 1.63 / 1.76; 0.1; 0.0101 / 0.0114 | 0.99 (4 lines, all yes); 0.8 | none in the painting |
| W3-iron | right | 1 / 23, 2 ties, 1.215 | 2.58 vs 0.87 over; 1.07 vs 0.64 over (tol 0.24) | none | 71.5, 5.0, 69.7; 2.82 / 0.54; 0.1; 0.0107 / 0.0073 | 0.98 (4 lines, all yes); 0.6 | none in the painting |
| W3-gold | top | 4 / 26, 13 ties, 1.294 | 1.72 vs 0.97 over; 2.14 vs 0.76 over (tol 0.3) | none | 71.8, 1.8, 59.0; 6.46 / 3.17; 0.49; 0.0121 / 0.0066 | 0.98 (6 lines, all yes); 0.6 | line 26: 100.0% / 0.0% / 0.0%, 0 breaks; line 27: 100.0% / 0.0% / 0.0%, 0 breaks |
| W3-gold | bottom | 6 / 26, 7 ties, 1.498 | 1.56 vs 1.09 over; 1.95 vs 0.63 over (tol 0.27) | none | 71.6, 3.4, 60.8; 3.43 / 0.91; 0.24; 0.0112 / 0.0105 | 0.99 (6 lines, all yes); 0.7 | none in the painting |
| W3-gold | left | 2 / 25, 1 ties, 1.123 | 2.16 vs 0.79 over; 2.35 vs 0.95 over (tol 0.36) | none | 69.2, 2.8, 65.7; 1.63 / 1.78; 0.1; 0.0095 / 0.0114 | 0.98 (4 lines, all yes); 0.9 | none in the painting |
| W3-gold | right | 2 / 23, 6 ties, 1.425 | 0.98 vs 0.87 tie; 0.78 vs 0.64 tie (tol 0.24) | none | 71.5, 5.1, 69.7; 2.84 / 0.56; 0.14; 0.0099 / 0.0073 | 0.99 (4 lines, all yes); 0.4 | none in the painting |

### 361x160 pt (1083x480 frame px)

Corners: all four corner boxes of both way 3 lays are equal px for px to the way 4 lay's: True (MEASURED).

| lay | rail | a. check 10: over / read, ties, worst | b. corner steps (dE76) vs baseline, verdict | c. specks and ties: raw place, times found (times laid) | d. rail L*a*b*; dE to corner 1 / 2; dE to the W4 rail; grain rail / corners | e. thin lines: least contrast kept, most dE to the painted run | e. broken dark line (lines 26-27): dark / not dark / see-through, breaks |
|---|---|---|---|---|---|---|---|
| W4 | top | not a way 3 lay | 1.04 vs 0.97 tie; 0.75 vs 0.76 tie (tol 0.3); worst middle join 0.81 vs ordinary p95 0.99 | 193.4 tie x2 (laid 3x); 268.4 speck x4 (laid 4x); 336.6 tie x2 (laid 4x); 389.0 tie x4 (laid 4x); 397.1 speck x4 (laid 4x) | 72.2, 2.0, 59.2; 6.11 / 2.8; 0.0; 0.0106 / 0.0066 | 0.99 (6 lines, all yes); 0.2 | line 26: 85.1% / 14.9% / 0.0%, 37 breaks; line 27: 85.0% / 15.0% / 0.0%, 37 breaks |
| W4 | bottom | not a way 3 lay | 1.14 vs 1.09 tie; 0.62 vs 0.63 tie (tol 0.27); worst middle join 0.63 vs ordinary p95 1.05 | none | 71.8, 3.5, 60.9; 3.51 / 1.0; 0.0; 0.0119 / 0.0105 | 0.99 (6 lines, all yes); 0.2 | none in the painting |
| W4 | left | not a way 3 lay | 0.83 vs 0.79 tie; 0.88 vs 0.95 tie (tol 0.36); worst middle join 0.5 vs ordinary p95 1.08 | 495.9 tie x1 (laid 1x); 627.9 speck x1 (laid 1x) | 69.3, 2.9, 65.6; 1.44 / 1.7; 0.0; 0.0119 / 0.0114 | 0.98 (4 lines, all yes); 0.4 | none in the painting |
| W4 | right | not a way 3 lay | 0.85 vs 0.87 tie; 0.63 vs 0.64 tie (tol 0.24); worst middle join 0.5 vs ordinary p95 0.78 | none | 71.7, 5.0, 69.7; 2.93 / 0.6; 0.0; 0.009 / 0.0073 | 0.99 (4 lines, all yes); 0.2 | none in the painting |
| W3-iron | top | 0 / 26, 5 ties, 1.06 | 1.67 vs 0.97 over; 1.58 vs 0.76 over (tol 0.3) | none | 71.8, 1.8, 59.0; 6.46 / 3.18; 0.49; 0.012 / 0.0066 | 0.99 (6 lines, all yes); 0.7 | line 26: 100.0% / 0.0% / 0.0%, 0 breaks; line 27: 100.0% / 0.0% / 0.0%, 0 breaks |
| W3-iron | bottom | 0 / 26, 2 ties, 0.979 | 1.17 vs 1.09 tie; 1.23 vs 0.63 over (tol 0.27) | none | 71.6, 3.4, 60.9; 3.44 / 0.91; 0.22; 0.0095 / 0.0105 | 0.98 (6 lines, all yes); 1.0 | none in the painting |
| W3-iron | left | 2 / 25, 4 ties, 1.538 | 1.62 vs 0.79 over; 1.3 vs 0.95 tie (tol 0.36) | none | 69.2, 2.8, 65.7; 1.63 / 1.77; 0.17; 0.0112 / 0.0114 | 0.99 (4 lines, all yes); 0.8 | none in the painting |
| W3-iron | right | 1 / 23, 2 ties, 1.351 | 1.72 vs 0.87 over; 1.13 vs 0.64 over (tol 0.24) | none | 71.5, 5.1, 69.7; 2.82 / 0.54; 0.22; 0.0098 / 0.0073 | 0.98 (4 lines, all yes); 0.6 | none in the painting |
| W3-gold | top | 4 / 26, 13 ties, 1.294 | 1.72 vs 0.97 over; 2.14 vs 0.76 over (tol 0.3) | none | 71.8, 1.8, 59.0; 6.46 / 3.17; 0.49; 0.0121 / 0.0066 | 0.98 (6 lines, all yes); 0.6 | line 26: 100.0% / 0.0% / 0.0%, 0 breaks; line 27: 100.0% / 0.0% / 0.0%, 0 breaks |
| W3-gold | bottom | 6 / 26, 7 ties, 1.498 | 1.56 vs 1.09 over; 1.95 vs 0.63 over (tol 0.27) | none | 71.6, 3.4, 60.8; 3.43 / 0.91; 0.24; 0.0112 / 0.0105 | 0.99 (6 lines, all yes); 0.7 | none in the painting |
| W3-gold | left | 2 / 25, 9 ties, 1.224 | 2.42 vs 0.79 over; 1.34 vs 0.95 over (tol 0.36) | none | 69.2, 2.8, 65.7; 1.63 / 1.79; 0.17; 0.0101 / 0.0114 | 0.99 (4 lines, all yes); 0.8 | none in the painting |
| W3-gold | right | 3 / 23, 11 ties, 1.396 | 1.5 vs 0.87 over; 1.27 vs 0.64 over (tol 0.24) | none | 71.5, 5.1, 69.7; 2.83 / 0.55; 0.22; 0.0101 / 0.0073 | 0.99 (4 lines, all yes); 0.4 | none in the painting |

### 400x120 pt (1200x360 frame px)

Corners: all four corner boxes of both way 3 lays are equal px for px to the way 4 lay's: True (MEASURED).

| lay | rail | a. check 10: over / read, ties, worst | b. corner steps (dE76) vs baseline, verdict | c. specks and ties: raw place, times found (times laid) | d. rail L*a*b*; dE to corner 1 / 2; dE to the W4 rail; grain rail / corners | e. thin lines: least contrast kept, most dE to the painted run | e. broken dark line (lines 26-27): dark / not dark / see-through, breaks |
|---|---|---|---|---|---|---|---|
| W4 | top | not a way 3 lay | 1.06 vs 0.97 tie; 0.76 vs 0.76 tie (tol 0.3); worst middle join 0.59 vs ordinary p95 0.97 | 193.6 speck x4 (laid 4x); 269.3 speck x4 (laid 4x); 336.6 tie x1 (laid 4x); 388.3 tie x3 (laid 4x); 396.9 speck x4 (laid 4x) | 72.2, 2.0, 59.2; 6.11 / 2.8; 0.0; 0.0107 / 0.0066 | 0.99 (6 lines, all yes); 0.2 | line 26: 84.5% / 15.5% / 0.0%, 43 breaks; line 27: 84.6% / 15.4% / 0.0%, 45 breaks |
| W4 | bottom | not a way 3 lay | 1.18 vs 1.09 tie; 0.6 vs 0.63 tie (tol 0.27); worst middle join 0.69 vs ordinary p95 1.06 | none | 71.8, 3.4, 60.9; 3.5 / 0.99; 0.0; 0.0119 / 0.0105 | 0.99 (6 lines, all yes); 0.3 | none in the painting |
| W4 | left | not a way 3 lay | 0.82 vs 0.79 tie; 0.87 vs 0.95 tie (tol 0.36); worst middle join 0.47 vs ordinary p95 1.1 | 495.6 speck x1 (laid 1x); 627.6 speck x1 (laid 1x) | 69.3, 2.9, 65.7; 1.49 / 1.65; 0.0; 0.0124 / 0.0114 | 1.0 (4 lines, all yes); 0.4 | none in the painting |
| W4 | right | not a way 3 lay | 0.87 vs 0.87 tie; 0.66 vs 0.64 tie (tol 0.24); worst middle join 0.54 vs ordinary p95 0.8 | none | 71.6, 5.0, 69.6; 2.88 / 0.55; 0.0; 0.0089 / 0.0073 | 0.99 (4 lines, all yes); 0.2 | none in the painting |
| W3-iron | top | 0 / 26, 5 ties, 1.055 | 1.48 vs 0.97 over; 0.98 vs 0.76 tie (tol 0.3) | none | 71.8, 1.8, 59.0; 6.46 / 3.18; 0.49; 0.0122 / 0.0066 | 0.99 (6 lines, all yes); 0.7 | line 26: 100.0% / 0.0% / 0.0%, 0 breaks; line 27: 100.0% / 0.0% / 0.0%, 0 breaks |
| W3-iron | bottom | 0 / 26, 5 ties, 0.977 | 2.12 vs 1.09 over; 1.72 vs 0.63 over (tol 0.27) | none | 71.6, 3.4, 60.9; 3.44 / 0.91; 0.2; 0.0095 / 0.0105 | 0.98 (6 lines, all yes); 1.0 | none in the painting |
| W3-iron | left | 3 / 25, 3 ties, 1.426 | 2.18 vs 0.79 over; 1.26 vs 0.95 tie (tol 0.36) | none | 69.2, 2.8, 65.7; 1.64 / 1.78; 0.14; 0.0094 / 0.0114 | 0.99 (4 lines, all yes); 0.8 | none in the painting |
| W3-iron | right | 1 / 23, 0 ties, 1.115 | 1.12 vs 0.87 over; 1.34 vs 0.64 over (tol 0.24) | none | 71.5, 5.0, 69.7; 2.83 / 0.54; 0.14; 0.0133 / 0.0073 | 0.98 (4 lines, all yes); 0.6 | none in the painting |
| W3-gold | top | 5 / 26, 12 ties, 1.252 | 1.76 vs 0.97 over; 1.81 vs 0.76 over (tol 0.3) | none | 71.8, 1.8, 59.0; 6.45 / 3.17; 0.49; 0.0118 / 0.0066 | 0.99 (6 lines, all yes); 0.6 | line 26: 100.0% / 0.0% / 0.0%, 0 breaks; line 27: 100.0% / 0.0% / 0.0%, 0 breaks |
| W3-gold | bottom | 5 / 26, 9 ties, 1.543 | 1.68 vs 1.09 over; 0.79 vs 0.63 tie (tol 0.27) | none | 71.6, 3.4, 60.9; 3.43 / 0.9; 0.2; 0.0108 / 0.0105 | 0.97 (6 lines, all yes); 1.0 | none in the painting |
| W3-gold | left | 0 / 25, 2 ties, 0.952 | 1.99 vs 0.79 over; 1.39 vs 0.95 over (tol 0.36) | none | 69.2, 2.8, 65.7; 1.63 / 1.79; 0.14; 0.0099 / 0.0114 | 0.98 (4 lines, all yes); 0.9 | none in the painting |
| W3-gold | right | 2 / 23, 12 ties, 1.469 | 1.71 vs 0.87 over; 0.83 vs 0.64 tie (tol 0.24) | none | 71.5, 5.1, 69.7; 2.83 / 0.55; 0.17; 0.0109 / 0.0073 | 0.99 (4 lines, all yes); 0.4 | none in the painting |

### 520x200 pt (1560x600 frame px)

Corners: all four corner boxes of both way 3 lays are equal px for px to the way 4 lay's: True (MEASURED).

| lay | rail | a. check 10: over / read, ties, worst | b. corner steps (dE76) vs baseline, verdict | c. specks and ties: raw place, times found (times laid) | d. rail L*a*b*; dE to corner 1 / 2; dE to the W4 rail; grain rail / corners | e. thin lines: least contrast kept, most dE to the painted run | e. broken dark line (lines 26-27): dark / not dark / see-through, breaks |
|---|---|---|---|---|---|---|---|
| W4 | top | not a way 3 lay | 0.97 vs 0.97 tie; 0.76 vs 0.76 tie (tol 0.3); worst middle join 0.54 vs ordinary p95 0.99 | 193.7 tie x5 (laid 5x); 268.7 speck x5 (laid 5x); 388.9 tie x3 (laid 5x); 396.8 speck x5 (laid 5x) | 72.2, 2.0, 59.2; 6.09 / 2.78; 0.0; 0.0106 / 0.0066 | 0.99 (6 lines, all yes); 0.2 | line 26: 84.5% / 15.5% / 0.0%, 64 breaks; line 27: 84.4% / 15.6% / 0.0%, 66 breaks |
| W4 | bottom | not a way 3 lay | 1.09 vs 1.09 tie; 0.63 vs 0.63 tie (tol 0.27); worst middle join 0.87 vs ordinary p95 1.03 | none | 71.8, 3.4, 60.9; 3.5 / 0.98; 0.0; 0.0116 / 0.0105 | 0.99 (6 lines, all yes); 0.2 | none in the painting |
| W4 | left | not a way 3 lay | 0.72 vs 0.79 tie; 0.92 vs 0.95 tie (tol 0.36); worst middle join 0.41 vs ordinary p95 1.04 | 495.6 speck x1 (laid 1x); 627.6 speck x1 (laid 1x) | 69.4, 2.9, 65.6; 1.43 / 1.68; 0.0; 0.0118 / 0.0114 | 1.0 (4 lines, all yes); 0.2 | none in the painting |
| W4 | right | not a way 3 lay | 0.87 vs 0.87 tie; 0.59 vs 0.64 tie (tol 0.24); worst middle join 0.39 vs ordinary p95 0.79 | 630.9 tie x1 (laid 1x) | 71.7, 5.0, 69.7; 2.94 / 0.61; 0.0; 0.0087 / 0.0073 | 1.0 (4 lines, all yes); 0.3 | none in the painting |
| W3-iron | top | 0 / 26, 7 ties, 1.028 | 1.3 vs 0.97 over; 1.32 vs 0.76 over (tol 0.3) | none | 71.8, 1.8, 59.0; 6.46 / 3.18; 0.49; 0.0117 / 0.0066 | 0.99 (6 lines, all yes); 0.7 | line 26: 100.0% / 0.0% / 0.0%, 0 breaks; line 27: 100.0% / 0.0% / 0.0%, 0 breaks |
| W3-iron | bottom | 0 / 26, 2 ties, 0.918 | 1.25 vs 1.09 tie; 1.05 vs 0.63 over (tol 0.27) | none | 71.5, 3.4, 60.9; 3.42 / 0.9; 0.3; 0.0093 / 0.0105 | 0.99 (6 lines, all yes); 1.0 | none in the painting |
| W3-iron | left | 2 / 25, 5 ties, 1.591 | 2.75 vs 0.79 over; 1.62 vs 0.95 over (tol 0.36) | none | 69.2, 2.8, 65.7; 1.63 / 1.78; 0.24; 0.0106 / 0.0114 | 0.99 (4 lines, all yes); 0.8 | none in the painting |
| W3-iron | right | 2 / 23, 2 ties, 1.525 | 1.84 vs 0.87 over; 1.11 vs 0.64 over (tol 0.24) | none | 71.5, 5.1, 69.6; 2.8 / 0.53; 0.24; 0.0097 / 0.0073 | 0.98 (4 lines, all yes); 0.6 | none in the painting |
| W3-gold | top | 4 / 26, 14 ties, 1.24 | 2.56 vs 0.97 over; 1.29 vs 0.76 over (tol 0.3) | none | 71.8, 1.8, 59.0; 6.45 / 3.17; 0.49; 0.0121 / 0.0066 | 0.98 (6 lines, all yes); 0.6 | line 26: 100.0% / 0.0% / 0.0%, 0 breaks; line 27: 100.0% / 0.0% / 0.0%, 0 breaks |
| W3-gold | bottom | 9 / 26, 11 ties, 1.533 | 1.29 vs 1.09 tie; 1.16 vs 0.63 over (tol 0.27) | none | 71.6, 3.4, 60.9; 3.42 / 0.9; 0.2; 0.0107 / 0.0105 | 0.97 (6 lines, all yes); 1.0 | none in the painting |
| W3-gold | left | 2 / 25, 13 ties, 1.346 | 2.09 vs 0.79 over; 1.27 vs 0.95 tie (tol 0.36) | none | 69.2, 2.8, 65.7; 1.62 / 1.79; 0.24; 0.011 / 0.0114 | 0.99 (4 lines, all yes); 0.8 | none in the painting |
| W3-gold | right | 6 / 23, 7 ties, 1.458 | 1.85 vs 0.87 over; 0.95 vs 0.64 over (tol 0.24) | none | 71.5, 5.1, 69.7; 2.82 / 0.54; 0.22; 0.0107 / 0.0073 | 0.99 (4 lines, all yes); 0.4 | none in the painting |

### 640x220 pt (1920x660 frame px)

Corners: all four corner boxes of both way 3 lays are equal px for px to the way 4 lay's: True (MEASURED).

| lay | rail | a. check 10: over / read, ties, worst | b. corner steps (dE76) vs baseline, verdict | c. specks and ties: raw place, times found (times laid) | d. rail L*a*b*; dE to corner 1 / 2; dE to the W4 rail; grain rail / corners | e. thin lines: least contrast kept, most dE to the painted run | e. broken dark line (lines 26-27): dark / not dark / see-through, breaks |
|---|---|---|---|---|---|---|---|
| W4 | top | not a way 3 lay | 1.04 vs 0.97 tie; 0.75 vs 0.76 tie (tol 0.3); worst middle join 0.85 vs ordinary p95 0.97 | 193.4 tie x6 (laid 6x); 268.9 speck x6 (laid 6x); 337.1 tie x2 (laid 6x); 388.5 tie x5 (laid 6x); 396.8 speck x6 (laid 6x) | 72.2, 2.0, 59.2; 6.11 / 2.8; 0.0; 0.0106 / 0.0066 | 0.99 (6 lines, all yes); 0.2 | line 26: 85.3% / 14.7% / 0.0%, 71 breaks; line 27: 84.9% / 15.1% / 0.0%, 75 breaks |
| W4 | bottom | not a way 3 lay | 1.14 vs 1.09 tie; 0.62 vs 0.63 tie (tol 0.27); worst middle join 0.66 vs ordinary p95 1.05 | none | 71.8, 3.4, 60.9; 3.51 / 1.0; 0.0; 0.0116 / 0.0105 | 1.0 (6 lines, all yes); 0.3 | none in the painting |
| W4 | left | not a way 3 lay | 0.82 vs 0.79 tie; 0.88 vs 0.95 tie (tol 0.36); worst middle join 0.53 vs ordinary p95 1.1 | 495.4 speck x2 (laid 2x); 627.5 speck x1 (laid 1x) | 69.4, 2.9, 65.6; 1.43 / 1.68; 0.0; 0.012 / 0.0114 | 1.0 (4 lines, all yes); 0.3 | none in the painting |
| W4 | right | not a way 3 lay | 0.87 vs 0.87 tie; 0.62 vs 0.64 tie (tol 0.24); worst middle join 0.57 vs ordinary p95 0.78 | none | 71.7, 5.0, 69.7; 2.97 / 0.63; 0.0; 0.0085 / 0.0073 | 0.99 (4 lines, all yes); 0.2 | none in the painting |
| W3-iron | top | 0 / 26, 4 ties, 0.995 | 1.36 vs 0.97 over; 0.88 vs 0.76 tie (tol 0.3) | none | 71.8, 1.8, 59.0; 6.46 / 3.18; 0.49; 0.0117 / 0.0066 | 0.99 (6 lines, all yes); 0.7 | line 26: 100.0% / 0.0% / 0.0%, 0 breaks; line 27: 100.0% / 0.0% / 0.0%, 0 breaks |
| W3-iron | bottom | 0 / 26, 2 ties, 0.938 | 1.31 vs 1.09 tie; 1.54 vs 0.63 over (tol 0.27) | none | 71.5, 3.4, 60.8; 3.42 / 0.9; 0.32; 0.0096 / 0.0105 | 0.99 (6 lines, all yes); 1.0 | none in the painting |
| W3-iron | left | 2 / 25, 4 ties, 1.624 | 2.73 vs 0.79 over; 1.89 vs 0.95 over (tol 0.36) | none | 69.2, 2.8, 65.7; 1.64 / 1.78; 0.24; 0.0093 / 0.0114 | 0.99 (4 lines, all yes); 0.8 | none in the painting |
| W3-iron | right | 3 / 23, 3 ties, 1.666 | 1.68 vs 0.87 over; 1.43 vs 0.64 over (tol 0.24) | none | 71.5, 5.0, 69.6; 2.81 / 0.53; 0.22; 0.0099 / 0.0073 | 0.97 (4 lines, all yes); 0.6 | none in the painting |
| W3-gold | top | 5 / 26, 18 ties, 1.253 | 1.28 vs 0.97 over; 1.87 vs 0.76 over (tol 0.3) | none | 71.8, 1.8, 59.0; 6.46 / 3.18; 0.49; 0.0122 / 0.0066 | 0.98 (6 lines, all yes); 0.6 | line 26: 100.0% / 0.0% / 0.0%, 0 breaks; line 27: 100.0% / 0.0% / 0.0%, 0 breaks |
| W3-gold | bottom | 10 / 26, 9 ties, 1.509 | 1.44 vs 1.09 over; 1.57 vs 0.63 over (tol 0.27) | none | 71.6, 3.4, 60.8; 3.43 / 0.9; 0.22; 0.0107 / 0.0105 | 0.97 (6 lines, all yes); 0.9 | none in the painting |
| W3-gold | left | 3 / 25, 11 ties, 1.409 | 1.77 vs 0.79 over; 1.29 vs 0.95 tie (tol 0.36) | none | 69.2, 2.8, 65.7; 1.62 / 1.78; 0.24; 0.0102 / 0.0114 | 0.99 (4 lines, all yes); 0.8 | none in the painting |
| W3-gold | right | 7 / 23, 6 ties, 1.383 | 1.89 vs 0.87 over; 0.81 vs 0.64 tie (tol 0.24) | none | 71.5, 5.1, 69.6; 2.81 / 0.54; 0.24; 0.0104 / 0.0073 | 0.99 (4 lines, all yes); 0.4 | none in the painting |

Painted reference (the no-join lay, one copy of the painted run): top lines 26-27, line 26: dark 85.2%, see-through 0.0%; line 27: dark 85.2%, see-through 0.0%.
## What the tables show (MEASURED unless marked)

W4:
- All 40 corner steps tie their baselines. Every middle join is inside its rail's ordinary p95, as in part 2.
- Top rail: the painted specks at raw 268.4 and 397.1 are found in every copy. That is 4 times at 361 and 400 wide, 5 times at 520 and 6 times at 640. The ties at raw 193.4 and 389.0 return 2 to 6 times.
- The dark line's breaks are repeated with the paint: 37 breaks at 361 wide, 43 to 45 at 400, 64 to 66 at 520 and 71 to 75 at 640, against 14 in one painted copy.
- Left rail: two specks (raw 495.5, 627.5), each laid once, except raw 495.5, which is found twice at 640 wide.
- Bottom and right rails: no speck. One tie on the right rail at 520 wide, laid once.

W3-iron and W3-gold:
- No speck and no tie on any rail at any size.
- The top rail's broken dark line becomes one unbroken dark line: lines 26 and 27 read 100.0% dark with 0 breaks at every size. The gold bits in it are gone.
- Every thin line survives as a line, with at least 0.97 of its painted contrast and its median within dE 1.0 of the painted run.
- The rail's mean colour is within dE 0.5 of the W4 rail of the same size, and its grain (0.0093 to 0.0133) is in the W4 range (0.0085 to 0.0124). So neither mean colour nor grain strength shows another metal.
- Whether the kind of grain (the iron floor's crack lines, the goldleaf's mottle) reads as another metal is not measured here (UNKNOWN by measure). See my look.

Corner steps of the way 3 lays:
- W3-iron: 31 of 40 above their baselines (0.88 to 3.05 against baselines of 0.63 to 1.09). The worst is the left rail's top corner at 361x96, 3.05 against 0.79.
- W3-gold: 32 of 40 above (0.78 to 2.56).
- Way 4 has none above. The row median does not carry the painted shading into the run beside each corner.

Check 10:
- W3-iron: top and bottom have 0 lines over at every size (worst 0.92 to 1.06). The left rail has 2 to 4 over (worst 1.43 to 1.65) and the right 1 to 3 (worst 1.12 to 1.67).
- W3-gold: top 4 to 5 over (worst 1.24 to 1.29), bottom 5 to 10 (worst 1.50 to 1.54), left 0 to 3 (worst 0.95 to 1.41), right 2 to 7 (worst 1.38 to 1.47).
- So the goldleaf crop changes along the top and bottom rails more than its grain does, where the iron crop does not. The goldleaf field is a broad gold-leaf sheet, and a 19-row strip of it carries slow light changes along its length (STATED as my reading of why; the cause is not measured).

## My own look at 1:1 (my look, not blind; I know which pane is which)

640x220:
- W4: the top rail's inner edge shows small gold dashes in its dark line, in a row. In the stretch I looked at I did not pick out the repeat by eye.
- W3-iron: the inner edge is a clean, unbroken dark line. The gold face carries faint diagonal streaks: the iron floor's crack lines, lighter than the painted face. Near the top-left corner one lighter streak shows on the face.
- W3-gold: the face is evenly gold with a faint soft mottle, closer to the painted corners than W3-iron. The inner edge is unbroken.

361x96:
- At this size the three read nearly alike to me.
- The W4 inner-edge dashes show as a few gold flecks under the top rail.
- W3-iron's streaks are faint but there.
- W3-gold reads the smoothest. I saw no corner join step in any of the three at 1:1.

## What I chose, and what I could not do

Choices (STATED):
- One floor crop per size under all three lays, so the ground does not differ between panes.
- W3-gold's strength by the rule, 0.151, not part 2's 0.107. At 0.107 it would be a fourth lay, which I did not make.
- Tolerances for b and e are working lines I set here; they are not proved against seats.

Not done or not known:
- No measure of the kind of grain, so "another metal" is UNKNOWN beyond mean colour and grain strength.
- No reader has seen these plates.
- Way 3 has no mark-free proof for its corners: its corner steps are above baseline, and this note does not say whether a reader sees them (UNKNOWN).
- Which lay is used is Project Planner's to rule.

## Disk

Nothing was deleted for KBB20. Free space is 284,086,272 B after these outputs (MEASURED), above root's 150 MB stop line.
