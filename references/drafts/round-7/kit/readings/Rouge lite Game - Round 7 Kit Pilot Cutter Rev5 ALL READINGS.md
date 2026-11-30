# Rouge lite Game: kit cutter revision 5

STATED: 5:54 AM MST, Nov 30, 2026. This is an evidence replay. No new art, no move to another method, and no repository filing. MEASURED: all 43 frozen revision 4 controls reproduced unchanged. The exact original join gates agree with revision 4 where both could score the same caps.

## Desk summary

- MEASURED K01 t2 panel.frame: FAIL, start 13.27 dE. No tested inward cut passes all joins. Best sampled one-end/equal move: 8.00 dE. Smallest panel usage is unstated; painted check 5 remains UNKNOWN.
- MEASURED K13a t1 button.gold: FAIL, start 42.34 dE. No tested inward cut passes all joins. Best sampled one-end/equal move: 11.71 dE. Proposed 84/84 px caps let check 5 pass and three native files be cut; the full between-cap interval was not plain.
- MEASURED K13a t2 button.gold: FAIL, start 19.75 dE. No tested inward cut passes all joins. Best sampled one-end/equal move: 9.58 dE. Check 4 was already short before widening.
- MEASURED K13b t1 button.iron: FAIL, check 11 UNKNOWN. Seven components vs one ordered, bad background and confirmed OCR; no ordered cap to shift.
- MEASURED K13b t2 button.iron: FAIL, start 14.87 dE. No tested inward cut passes all joins. Best sampled one-end/equal move: 3.71 dE.
- MEASURED K15 t1 tab.selected: FAIL check 12, 778/1324 px plain, 0 studs. Checked only a provisional geometric split; accepted check 11 remains UNKNOWN.
- MEASURED K15 t1 tab.unselected: FAIL, start 7.96 dE. No tested inward cut passes all joins. Best sampled one-end/equal move: 3.30 dE.
- MEASURED K15 t2 tab.selected: FAIL check 12, 791/1490 px plain, 2 studs. Checked only a provisional geometric split; accepted check 11 remains UNKNOWN.
- MEASURED K15 t2 tab.unselected: FAIL, start 3.20 dE. All tested joins clear check 11 (112/151 px at 1.97 dE), but the required 4/5/7 combination did not pass. Check 7 still fails at 166 vs 180 px.
- MEASURED K15 t1/t2 square pips: fixed-size pieces, no cap/run join or slice remedy. Their revision 4 readings are unchanged.

## Reading conventions

STATED: check 11 uses the middle half in three bands, at 3 px/pt, ±2 pt (13 adjacent pairs), and CIE76 ≤2. The exact revision 4 gate requires at least 80% shared opaque pixels for every pair in a scoreable band. Partial observations are retained in CSV but do not alter the formal check. In the band table `?` means unmeasured; `no` means the whole band is UNKNOWN for the gate. Positions are half-open native source cuts from the two outer edges, unless labeled laid columns.

PROPOSAL: the slice-only search samples an independent 4 native px grid for both caps, plus each exact one-end terminal, in order of minimum total shift. Every fitted grid pair until the first full pass is addressed; skips are forced by a cap-only failure or UNKNOWN that the other end cannot change. There is no proof for untested sub-grid positions. The recorded one-end/equal-move best is an observed sample, not an exhaustive optimum. A slice cannot be adopted unless checks 4, 5, 7 and 11 pass. Once a cap is too wide in a tested box, further inward movement cannot restore the required center width.

PROPOSAL: the comparison lays keep the same starting slices and heights. The edge-fed lay takes from the columns next to each cap and uses a linear blend only through the center fifth. The mirrored lay takes the left half of the central crop and reflects that half at the middle. These are evidence only; neither is a remedy ruling.

## Slice attempt and baseline

### K01 t2 panel.frame (1440/918 px)

STATED phone boxes: upright up to 361 x 758; sideways up to 734 x 357. PROPOSAL: 25 pt original top rail, its measured native cut depth fixes the original scale throughout the search.

UNKNOWN: No minimum panel.frame phone box in the order or tracked pilot layouts; used both declared upper bounds, 361×758 and 734×357. Limit only for those boxes.

horizontal: start caps 88/88 native px; original FAIL 13.27 dE. Evidence only: feather FAIL 10.85 dE; mirror FAIL 13.27 dE.

Start recheck: 4 Plain run: top PASS 24.79 vs 11.33 run per height or band; 4 Marks: top PASS 0 vs 0 marks; 4 Plain run: bottom PASS 24.75 vs 11.33 run per height or band; 4 Marks: bottom PASS 0 vs 0 marks; 5 Painted corner acceptance UNKNOWN UNKNOWN vs UNKNOWN; 7 horizontal slice positions PASS 88/88 vs in native source bounds px; 7 Size floor PASS 918.00 vs 180.00 px.

MEASURED limiting tested use 361x758 (top): 1069 laid px total cap budget (1083 minus 14), at native-to-output scale 0.862069. Individual native maxima with the other cap held at start: 1152/1152 px. Rounding and all other tested boxes also apply. 35778 of 35778 fitted grid pairs considered; 0 full seam evaluations, 35778 impossible by cap-only reading.

MEASURED no grid pass. Best single-end/equal-shift sample: caps 604/604 px at 8.00 dE. 4 Plain run: top FAIL 4.83 vs 11.33 run per height or band; 4 Marks: top PASS 0 vs 0 marks; 4 Plain run: bottom FAIL 4.83 vs 11.33 run per height or band; 4 Marks: bottom PASS 0 vs 0 marks; 5 Painted corner acceptance UNKNOWN UNKNOWN vs UNKNOWN; 7 horizontal slice positions PASS 604/604 vs in native source bounds px; 7 Size floor PASS 918.00 vs 180.00 px.

| Laid use | Rail | Band | Scored pairs | UNKNOWN | Median dE | p95 dE | Greatest dE |
|---|---|---|---:|---:|---:|---:|---:|
| 361x758 | top | band1 | 916 | 0 | 2.05 | 6.09 | 10.16 |
| 361x758 | top | band2 | 0 | 916 | UNKNOWN | UNKNOWN | UNKNOWN |
| 361x758 | top | band3 | 0 | 916 | UNKNOWN | UNKNOWN | UNKNOWN |
| 361x758 | top | pooled | 916 | 1832 | 2.05 | 6.09 | 10.16 |
| 734x357 | top | band1 | 2035 | 0 | 2.01 | 6.21 | 11.43 |
| 734x357 | top | band2 | 0 | 2035 | UNKNOWN | UNKNOWN | UNKNOWN |
| 734x357 | top | band3 | 0 | 2035 | UNKNOWN | UNKNOWN | UNKNOWN |
| 734x357 | top | pooled | 2035 | 4070 | 2.01 | 6.21 | 11.43 |
| 361x758 | bottom | band1 | 0 | 916 | UNKNOWN | UNKNOWN | UNKNOWN |
| 361x758 | bottom | band2 | 0 | 916 | UNKNOWN | UNKNOWN | UNKNOWN |
| 361x758 | bottom | band3 | 916 | 0 | 1.28 | 3.55 | 9.00 |
| 361x758 | bottom | pooled | 916 | 1832 | 1.28 | 3.55 | 9.00 |
| 734x357 | bottom | band1 | 0 | 2035 | UNKNOWN | UNKNOWN | UNKNOWN |
| 734x357 | bottom | band2 | 0 | 2035 | UNKNOWN | UNKNOWN | UNKNOWN |
| 734x357 | bottom | band3 | 2035 | 0 | 1.28 | 3.66 | 9.13 |
| 734x357 | bottom | pooled | 2035 | 4070 | 1.28 | 3.66 | 9.13 |

MEASURED p95 exceeds 2 in the uninterrupted run: 361x758 top band1 (6.09), 361x758 top pooled (6.09), 734x357 top band1 (6.21), 734x357 top pooled (6.21), 361x758 bottom band3 (3.55), 361x758 bottom pooled (3.55), 734x357 bottom band3 (3.66), 734x357 bottom pooled (3.66). The same line calls sections of native laid grain a fault, so this is a measure question for Planner, not a paint-only finding. A particular seam can still pass individually.

Every failing or incomplete band in the original lay, first-column x through x+12. The next column of each pair is x+1 through x+13.

| Use (pt) | Rail, join | Band | Seam x | First x | 13 successive CIE76 readings | Complete band |
|---|---|---|---:|---:|---|---|
| 361x758 | top, TL–top | band1 | 76 | 70 | 1.20 / 0.92 / 1.79 / 2.02 / 5.09 / 13.27 / 0.97 / 1.30 / 0.59 / 1.32 / 0.91 / 0.88 / 1.41 | yes |
| 361x758 | top, TL–top | band2 | 76 | 70 | 15.03 / 5.90 / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x758 | top, TL–top | band3 | 76 | 70 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x758 | top, TR–top | band1 | 1007 | 1001 | 4.16 / 3.11 / 1.56 / 0.98 / 0.56 / 9.90 / 2.44 / 1.99 / 1.26 / 2.85 / 1.21 / 2.54 / 5.42 | yes |
| 361x758 | top, TR–top | band2 | 1007 | 1001 | ? / ? / ? / ? / ? / ? / ? / ? / 5.92 / 14.01 / 11.17 / 4.68 / 2.97 | no |
| 361x758 | top, TR–top | band3 | 1007 | 1001 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 734x357 | top, TL–top | band1 | 76 | 70 | 1.20 / 0.92 / 1.79 / 2.02 / 5.09 / 12.24 / 4.89 / 2.37 / 7.09 / 3.02 / 2.05 / 2.35 / 1.40 | yes |
| 734x357 | top, TL–top | band2 | 76 | 70 | 15.03 / 5.90 / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 734x357 | top, TL–top | band3 | 76 | 70 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 734x357 | top, TR–top | band1 | 2126 | 2120 | 2.05 / 3.02 / 7.09 / 2.37 / 4.89 / 8.97 / 2.44 / 1.99 / 1.26 / 2.85 / 1.21 / 2.54 / 5.42 | yes |
| 734x357 | top, TR–top | band2 | 2126 | 2120 | ? / ? / ? / ? / ? / ? / ? / ? / 5.92 / 14.01 / 11.17 / 4.68 / 2.97 | no |
| 734x357 | top, TR–top | band3 | 2126 | 2120 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x758 | bottom, BL–bottom | band1 | 76 | 70 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x758 | bottom, BL–bottom | band2 | 76 | 70 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x758 | bottom, BL–bottom | band3 | 76 | 70 | 2.83 / 3.66 / 4.19 / 4.48 / 2.32 / 3.83 / 0.96 / 0.72 / 0.67 / 0.62 / 0.46 / 0.91 / 0.64 | yes |
| 361x758 | bottom, BR–bottom | band1 | 1007 | 1001 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x758 | bottom, BR–bottom | band2 | 1007 | 1001 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x758 | bottom, BR–bottom | band3 | 1007 | 1001 | 0.63 / 0.60 / 1.33 / 0.65 / 0.67 / 6.08 / 0.35 / 4.10 / 5.57 / 2.08 / 2.67 / 1.86 / 0.48 | yes |
| 734x357 | bottom, BL–bottom | band1 | 76 | 70 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 734x357 | bottom, BL–bottom | band2 | 76 | 70 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 734x357 | bottom, BL–bottom | band3 | 76 | 70 | 2.83 / 3.66 / 4.19 / 4.48 / 2.32 / 5.95 / 0.80 / 2.51 / 1.06 / 0.72 / 1.10 / 0.86 / 3.10 | yes |
| 734x357 | bottom, BR–bottom | band1 | 2126 | 2120 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 734x357 | bottom, BR–bottom | band2 | 2126 | 2120 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 734x357 | bottom, BR–bottom | band3 | 2126 | 2120 | 1.10 / 0.72 / 1.06 / 2.51 / 0.80 / 6.66 / 0.35 / 4.10 / 5.57 / 2.08 / 2.67 / 1.86 / 0.48 | yes |

vertical: start caps 87/104 native px; original FAIL 11.09 dE. Evidence only: feather FAIL 12.43 dE; mirror FAIL 11.09 dE.

Start recheck: 4 Plain run: left PASS 14.59 vs 6.59 run per height or band; 4 Marks: left PASS 0 vs 0 marks; 4 Plain run: right PASS 14.90 vs 6.59 run per height or band; 4 Marks: right PASS 0 vs 0 marks; 5 Painted corner acceptance UNKNOWN UNKNOWN vs UNKNOWN; 7 vertical slice positions PASS 87/104 vs in native source bounds px; 7 Size floor PASS 918.00 vs 180.00 px.

MEASURED limiting tested use 734x357 (left): 1057 laid px total cap budget (1071 minus 14), at native-to-output scale 0.862069. Individual native maxima with the other cap held at start: 813/830 px. Rounding and all other tested boxes also apply. 16655 of 16655 fitted grid pairs considered; 0 full seam evaluations, 16655 impossible by cap-only reading.

MEASURED no grid pass. Best single-end/equal-shift sample: caps 87/612 px at 6.60 dE. 4 Plain run: left FAIL 4.22 vs 6.59 run per height or band; 4 Marks: left PASS 0 vs 0 marks; 4 Plain run: right FAIL 4.31 vs 6.59 run per height or band; 4 Marks: right PASS 0 vs 0 marks; 5 Painted corner acceptance UNKNOWN UNKNOWN vs UNKNOWN; 7 vertical slice positions PASS 87/612 vs in native source bounds px; 7 Size floor PASS 918.00 vs 180.00 px.

| Laid use | Rail | Band | Scored pairs | UNKNOWN | Median dE | p95 dE | Greatest dE |
|---|---|---|---:|---:|---:|---:|---:|
| 361x758 | left | band1 | 2094 | 0 | 1.74 | 5.56 | 15.22 |
| 361x758 | left | band2 | 0 | 2094 | UNKNOWN | UNKNOWN | UNKNOWN |
| 361x758 | left | band3 | 0 | 2094 | UNKNOWN | UNKNOWN | UNKNOWN |
| 361x758 | left | pooled | 2094 | 4188 | 1.74 | 5.56 | 15.22 |
| 734x357 | left | band1 | 891 | 0 | 1.75 | 5.57 | 12.69 |
| 734x357 | left | band2 | 0 | 891 | UNKNOWN | UNKNOWN | UNKNOWN |
| 734x357 | left | band3 | 0 | 891 | UNKNOWN | UNKNOWN | UNKNOWN |
| 734x357 | left | pooled | 891 | 1782 | 1.75 | 5.57 | 12.69 |
| 361x758 | right | band1 | 0 | 2094 | UNKNOWN | UNKNOWN | UNKNOWN |
| 361x758 | right | band2 | 0 | 2094 | UNKNOWN | UNKNOWN | UNKNOWN |
| 361x758 | right | band3 | 2094 | 0 | 2.20 | 6.63 | 14.34 |
| 361x758 | right | pooled | 2094 | 4188 | 2.20 | 6.63 | 14.34 |
| 734x357 | right | band1 | 0 | 891 | UNKNOWN | UNKNOWN | UNKNOWN |
| 734x357 | right | band2 | 0 | 891 | UNKNOWN | UNKNOWN | UNKNOWN |
| 734x357 | right | band3 | 891 | 0 | 2.20 | 6.77 | 13.27 |
| 734x357 | right | pooled | 891 | 1782 | 2.20 | 6.77 | 13.27 |

MEASURED p95 exceeds 2 in the uninterrupted run: 361x758 left band1 (5.56), 361x758 left pooled (5.56), 734x357 left band1 (5.57), 734x357 left pooled (5.57), 361x758 right band3 (6.63), 361x758 right pooled (6.63), 734x357 right band3 (6.77), 734x357 right pooled (6.77). The same line calls sections of native laid grain a fault, so this is a measure question for Planner, not a paint-only finding. A particular seam can still pass individually.

Every failing or incomplete band in the original lay, first-column x through x+12. The next column of each pair is x+1 through x+13.

| Use (pt) | Rail, join | Band | Seam x | First x | 13 successive CIE76 readings | Complete band |
|---|---|---|---:|---:|---|---|
| 361x758 | left, TL–left | band1 | 75 | 69 | 2.10 / 1.52 / 4.51 / 0.79 / 2.05 / 8.51 / 2.99 / 3.23 / 1.92 / 0.50 / 0.83 / 1.39 / 1.42 | yes |
| 361x758 | left, TL–left | band2 | 75 | 69 | 4.69 / 17.17 / 7.66 / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x758 | left, TL–left | band3 | 75 | 69 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x758 | left, BL–left | band1 | 2184 | 2178 | 0.83 / 0.50 / 1.92 / 3.23 / 2.99 / 5.13 / 1.18 / 1.57 / 0.96 / 1.04 / 2.05 / 7.57 / 9.28 | yes |
| 361x758 | left, BL–left | band2 | 2184 | 2178 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x758 | left, BL–left | band3 | 2184 | 2178 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 734x357 | left, TL–left | band1 | 75 | 69 | 2.10 / 1.52 / 4.51 / 0.79 / 2.05 / 3.11 / 3.58 / 2.57 / 3.61 / 2.31 / 2.30 / 2.82 / 1.46 | yes |
| 734x357 | left, TL–left | band2 | 75 | 69 | 4.69 / 17.17 / 7.66 / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 734x357 | left, TL–left | band3 | 75 | 69 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 734x357 | left, BL–left | band1 | 981 | 975 | 2.30 / 2.31 / 3.61 / 2.57 / 3.58 / 3.75 / 1.18 / 1.57 / 0.96 / 1.04 / 2.05 / 7.57 / 9.28 | yes |
| 734x357 | left, BL–left | band2 | 981 | 975 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 734x357 | left, BL–left | band3 | 981 | 975 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x758 | right, TR–right | band1 | 75 | 69 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x758 | right, TR–right | band2 | 75 | 69 | 3.20 / 7.69 / 6.42 / 5.58 / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x758 | right, TR–right | band3 | 75 | 69 | 2.13 / 3.30 / 5.01 / 0.84 / 2.58 / 11.09 / 4.07 / 4.70 / 4.82 / 2.51 / 2.02 / 1.35 / 1.43 | yes |
| 361x758 | right, BR–right | band1 | 2184 | 2178 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x758 | right, BR–right | band2 | 2184 | 2178 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x758 | right, BR–right | band3 | 2184 | 2178 | 2.02 / 2.51 / 4.82 / 4.70 / 4.07 / 7.74 / 4.13 / 1.64 / 1.63 / 1.41 / 1.73 / 5.22 / 3.37 | yes |
| 734x357 | right, TR–right | band1 | 75 | 69 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 734x357 | right, TR–right | band2 | 75 | 69 | 3.20 / 7.69 / 6.42 / 5.58 / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 734x357 | right, TR–right | band3 | 75 | 69 | 2.13 / 3.30 / 5.01 / 0.84 / 2.58 / 9.82 / 2.61 / 4.44 / 2.65 / 2.36 / 1.52 / 0.74 / 1.11 | yes |
| 734x357 | right, BR–right | band1 | 981 | 975 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 734x357 | right, BR–right | band2 | 981 | 975 | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 734x357 | right, BR–right | band3 | 981 | 975 | 1.52 / 2.36 / 2.65 / 4.44 / 2.61 / 7.04 / 4.13 / 1.64 / 1.63 / 1.41 / 1.73 / 5.22 / 3.37 | yes |

MEASURED check 5: painted acceptance UNKNOWN. Native pair maxima: p90 48.88 dE, alpha 2.74%, corner dimensional difference 0.396 of band. Clean native duplicate p90 0.00 / alpha 0.00%; deliberately notched native comparator alpha 12.09%. The native known-bad copy proves alpha mismatch response only; the existing symmetric synthetic bounds are not a ruling on directionally lit painted corners.
The four turned, native 1:1 corners are in `four_corners_1x.png`; full pair readings and the notched comparator are adjacent.

Per-column native L*, a*, b* CSV and chart are `tone_<rail>.*`; full laid join/window CSV, run-baseline CSV, diagnostic renders, and machine-readable search are under this take’s results folder.

### K13a t1 button.gold (2022/204 px)

STATED phone boxes: upright 120 to 361 x 56; sideways 120 to 272 x 52. PROPOSAL: Both orientations’ named single-line bounds; 272×56 pt Buy retained for gold.

PROPOSAL: at each end, first eight columns at ≥98% of median central solid depth locate the bevel; the farther edge of a circular rim containing the independently detected stud locates where the ornament clears. Use the farther of those two. This is measured structural cap support, not a visible line between cap paint and run paint. The 132/230 pooled shading interval is kept as separate tone evidence.

MEASURED check 8: structural extraction PASS, 3 slices at cap widths 84/84 px; eligible plain-run delivery FAIL, placed 84/1938 vs measured plain 132/1792 native px. Three native structural exports exist. For eligible delivery the delivered run must be wholly plain; a physically measured split is not sufficient.

plate: start caps 84/84 native px; original FAIL 42.34 dE. Evidence only: feather FAIL 21.59 dE; mirror FAIL 42.34 dE.

Start recheck: 4 Plain run PASS 8.22 vs 7.92 run per height or band; 4 Marks PASS 0 vs 0 marks; 5 Cap tone p90 PASS 7.12 vs 10.00 CIE76 dE; 5 Cap alpha mismatch PASS 0.21 vs 5.00 %; 5 Cap width delta PASS 0.00 vs 0.15 of paint height; 7 Slice positions PASS 84/1938 vs ordered half-open positions source px; 7 Size floor PASS 204.00 vs 180.00 px.

MEASURED limiting tested use 120x56 (plate): 346 laid px total cap budget (360 minus 14), at native-to-output scale 0.823529. Individual native maxima with the other cap held at start: 336/336 px. Rounding and all other tested boxes also apply. 2080 of 2080 fitted grid pairs considered; 169 full seam evaluations, 1911 impossible by cap-only reading.

MEASURED no grid pass. Best single-end/equal-shift sample: caps 204/204 px at 11.71 dE. 4 Plain run FAIL 7.86 vs 7.92 run per height or band; 4 Marks PASS 0 vs 0 marks; 5 Cap tone p90 FAIL 13.94 vs 10.00 CIE76 dE; 5 Cap alpha mismatch PASS 0.08 vs 5.00 %; 5 Cap width delta PASS 0.00 vs 0.15 of paint height; 7 Slice positions PASS 204/1818 vs ordered half-open positions source px; 7 Size floor PASS 204.00 vs 180.00 px.

| Laid use | Rail | Band | Scored pairs | UNKNOWN | Median dE | p95 dE | Greatest dE |
|---|---|---|---:|---:|---:|---:|---:|
| 120x52 | plate | band1 | 217 | 0 | 0.47 | 1.86 | 3.06 |
| 120x52 | plate | band2 | 217 | 0 | 0.58 | 1.59 | 4.02 |
| 120x52 | plate | band3 | 217 | 0 | 0.51 | 1.49 | 2.92 |
| 120x52 | plate | pooled | 651 | 0 | 0.53 | 1.75 | 4.02 |
| 120x56 | plate | band1 | 207 | 0 | 0.47 | 1.55 | 2.94 |
| 120x56 | plate | band2 | 207 | 0 | 0.56 | 1.49 | 3.41 |
| 120x56 | plate | band3 | 207 | 0 | 0.47 | 1.39 | 3.05 |
| 120x56 | plate | pooled | 621 | 0 | 0.50 | 1.49 | 3.41 |
| 272x52 | plate | band1 | 673 | 0 | 0.47 | 1.68 | 4.47 |
| 272x52 | plate | band2 | 673 | 0 | 0.56 | 1.59 | 4.61 |
| 272x52 | plate | band3 | 673 | 0 | 0.57 | 1.69 | 3.22 |
| 272x52 | plate | pooled | 2019 | 0 | 0.54 | 1.67 | 4.61 |
| 272x56 | plate | band1 | 663 | 0 | 0.46 | 1.49 | 4.35 |
| 272x56 | plate | band2 | 663 | 0 | 0.53 | 1.52 | 3.98 |
| 272x56 | plate | band3 | 663 | 0 | 0.56 | 1.58 | 3.14 |
| 272x56 | plate | pooled | 1989 | 0 | 0.51 | 1.55 | 4.35 |
| 361x56 | plate | band1 | 930 | 0 | 0.47 | 1.45 | 4.37 |
| 361x56 | plate | band2 | 930 | 0 | 0.51 | 1.51 | 4.38 |
| 361x56 | plate | band3 | 930 | 0 | 0.55 | 1.57 | 3.14 |
| 361x56 | plate | pooled | 2790 | 0 | 0.50 | 1.51 | 4.38 |

Every failing or incomplete band in the original lay, first-column x through x+12. The next column of each pair is x+1 through x+13.

| Use (pt) | Rail, join | Band | Seam x | First x | 13 successive CIE76 readings | Complete band |
|---|---|---|---:|---:|---|---|
| 120x52 | plate, left | band1 | 64 | 58 | 0.66 / 0.68 / 0.24 / 0.33 / 1.46 / 24.17 / 0.37 / 0.32 / 0.37 / 0.80 / 1.67 / 1.63 / 0.56 | yes |
| 120x52 | plate, left | band2 | 64 | 58 | 0.89 / 2.78 / 12.57 / 5.97 / 20.85 / 37.91 / 0.39 / 2.13 / 2.08 / 0.74 / 1.08 / 1.75 / 0.57 | yes |
| 120x52 | plate, left | band3 | 64 | 58 | 2.80 / 1.65 / 0.60 / 0.57 / 0.51 / 12.65 / 0.15 / 0.56 / 1.21 / 1.16 / 1.00 / 1.29 / 0.91 | yes |
| 120x52 | plate, right | band1 | 296 | 290 | 0.28 / 0.38 / 0.81 / 0.48 / 1.21 / 17.30 / 0.29 / 0.14 / 0.42 / 0.24 / 0.34 / 1.12 / 0.81 | yes |
| 120x52 | plate, right | band2 | 296 | 290 | 0.21 / 0.79 / 0.42 / 0.26 / 0.48 / 34.46 / 21.59 / 6.24 / 11.89 / 6.23 / 5.36 / 7.51 / 5.85 | yes |
| 120x52 | plate, right | band3 | 296 | 290 | 0.60 / 0.17 / 1.08 / 0.33 / 1.55 / 16.33 / 2.00 / 1.12 / 0.19 / 0.51 / 1.18 / 2.08 / 3.04 | yes |
| 120x56 | plate, left | band1 | 69 | 63 | 0.60 / 0.56 / 0.35 / 0.57 / 1.39 / 22.62 / 0.23 / 0.32 / 0.44 / 0.86 / 0.28 / 0.59 / 0.20 | yes |
| 120x56 | plate, left | band2 | 69 | 63 | 1.24 / 5.89 / 11.22 / 9.60 / 19.08 / 36.68 / 0.35 / 0.33 / 0.26 / 0.19 / 0.92 / 0.24 / 0.90 | yes |
| 120x56 | plate, left | band3 | 69 | 63 | 2.61 / 0.92 / 0.75 / 0.47 / 0.39 / 20.24 / 0.33 / 0.47 / 0.28 / 0.20 / 0.40 / 0.68 / 0.09 | yes |
| 120x56 | plate, right | band1 | 291 | 285 | 0.87 / 0.44 / 0.10 / 0.65 / 0.53 / 21.59 / 0.32 / 0.19 / 0.64 / 0.30 / 0.08 / 0.46 / 1.14 | yes |
| 120x56 | plate, right | band2 | 291 | 285 | 0.88 / 0.15 / 0.23 / 0.53 / 1.03 / 32.94 / 20.27 / 9.35 / 10.14 / 8.07 / 3.96 / 6.56 / 6.48 | yes |
| 120x56 | plate, right | band3 | 291 | 285 | 0.22 / 0.68 / 0.62 / 0.84 / 0.64 / 14.16 / 1.97 / 1.16 / 0.36 / 0.49 / 0.65 / 1.70 / 2.46 | yes |
| 272x52 | plate, left | band1 | 64 | 58 | 0.66 / 0.68 / 0.24 / 0.33 / 1.46 / 29.82 / 0.21 / 0.80 / 0.75 / 0.47 / 0.91 / 1.56 / 0.53 | yes |
| 272x52 | plate, left | band2 | 64 | 58 | 0.89 / 2.78 / 12.57 / 5.97 / 20.85 / 37.98 / 1.25 / 0.20 / 1.47 / 0.80 / 0.39 / 0.54 / 0.55 | yes |
| 272x52 | plate, left | band3 | 64 | 58 | 2.80 / 1.65 / 0.60 / 0.57 / 0.51 / 10.29 / 0.53 / 1.35 / 0.71 / 1.02 / 0.37 / 0.38 / 0.60 | yes |
| 272x52 | plate, right | band1 | 752 | 746 | 1.20 / 0.87 / 0.10 / 0.52 / 0.63 / 18.62 / 0.29 / 0.14 / 0.42 / 0.24 / 0.34 / 1.12 / 0.81 | yes |
| 272x52 | plate, right | band2 | 752 | 746 | 0.23 / 0.21 / 0.64 / 0.57 / 0.53 / 27.93 / 21.59 / 6.24 / 11.89 / 6.23 / 5.36 / 7.51 / 5.85 | yes |
| 272x52 | plate, right | band3 | 752 | 746 | 0.19 / 0.17 / 0.25 / 0.64 / 0.49 / 16.49 / 2.00 / 1.12 / 0.19 / 0.51 / 1.18 / 2.08 / 3.04 | yes |
| 272x56 | plate, left | band1 | 69 | 63 | 0.60 / 0.56 / 0.35 / 0.57 / 1.39 / 29.27 / 0.50 / 2.26 / 0.34 / 0.31 / 0.71 / 0.28 / 1.04 | yes |
| 272x56 | plate, left | band2 | 69 | 63 | 1.24 / 5.89 / 11.22 / 9.60 / 19.08 / 42.34 / 0.90 / 1.97 / 0.40 / 0.14 / 0.23 / 0.68 / 0.97 | yes |
| 272x56 | plate, left | band3 | 69 | 63 | 2.61 / 0.92 / 0.75 / 0.47 / 0.39 / 13.39 / 0.41 / 0.36 / 0.87 / 0.66 / 0.48 / 0.35 / 0.64 | yes |
| 272x56 | plate, right | band1 | 747 | 741 | 0.55 / 0.56 / 0.48 / 0.63 / 0.51 / 16.77 / 0.32 / 0.19 / 0.64 / 0.30 / 0.08 / 0.46 / 1.14 | yes |
| 272x56 | plate, right | band2 | 747 | 741 | 1.09 / 1.03 / 0.93 / 0.32 / 0.43 / 33.55 / 20.27 / 9.35 / 10.14 / 8.07 / 3.96 / 6.56 / 6.48 | yes |
| 272x56 | plate, right | band3 | 747 | 741 | 0.94 / 0.98 / 0.31 / 0.30 / 1.16 / 16.59 / 1.97 / 1.16 / 0.36 / 0.49 / 0.65 / 1.70 / 2.46 | yes |
| 361x56 | plate, left | band1 | 69 | 63 | 0.60 / 0.56 / 0.35 / 0.57 / 1.39 / 28.43 / 0.28 / 0.28 / 0.88 / 0.16 / 0.41 / 0.30 / 0.35 | yes |
| 361x56 | plate, left | band2 | 69 | 63 | 1.24 / 5.89 / 11.22 / 9.60 / 19.08 / 38.34 / 0.24 / 0.80 / 1.19 / 0.25 / 1.57 / 0.69 / 0.61 | yes |
| 361x56 | plate, left | band3 | 69 | 63 | 2.61 / 0.92 / 0.75 / 0.47 / 0.39 / 19.05 / 0.64 / 0.40 / 1.81 / 0.91 / 0.71 / 0.38 / 0.84 | yes |
| 361x56 | plate, right | band1 | 1014 | 1008 | 0.74 / 0.61 / 0.44 / 1.20 / 0.21 / 19.71 / 0.32 / 0.19 / 0.64 / 0.30 / 0.08 / 0.46 / 1.14 | yes |
| 361x56 | plate, right | band2 | 1014 | 1008 | 0.65 / 0.87 / 0.10 / 0.33 / 0.63 / 33.14 / 20.27 / 9.35 / 10.14 / 8.07 / 3.96 / 6.56 / 6.48 | yes |
| 361x56 | plate, right | band3 | 1014 | 1008 | 0.47 / 0.32 / 0.58 / 0.26 / 1.02 / 16.62 / 1.97 / 1.16 / 0.36 / 0.49 / 0.65 / 1.70 / 2.46 | yes |

Per-column native L*, a*, b* CSV and chart are `tone_<rail>.*`; full laid join/window CSV, run-baseline CSV, diagnostic renders, and machine-readable search are under this take’s results folder.

### K13a t2 button.gold (2024/258 px)

STATED phone boxes: upright 120 to 361 x 56; sideways 120 to 272 x 52. PROPOSAL: Both orientations’ named single-line bounds; 272×56 pt Buy retained for gold.

plate: start caps 156/190 native px; original FAIL 19.75 dE. Evidence only: feather FAIL 3.61 dE; mirror FAIL 23.67 dE.

Start recheck: 4 Plain run FAIL 6.53 vs 7.92 run per height or band; 4 Marks PASS 0 vs 0 marks; 5 Cap tone p90 PASS 8.48 vs 10.00 CIE76 dE; 5 Cap alpha mismatch PASS 0.13 vs 5.00 %; 5 Cap width delta PASS 0.13 vs 0.15 of paint height; 7 Slice positions PASS 156/1834 vs ordered half-open positions source px; 7 Size floor PASS 258.00 vs 180.00 px.

MEASURED limiting tested use 120x56 (plate): 346 laid px total cap budget (360 minus 14), at native-to-output scale 0.651163. Individual native maxima with the other cap held at start: 341/375 px. Rounding and all other tested boxes also apply. 1130 of 1130 fitted grid pairs considered; 97 full seam evaluations, 1033 impossible by cap-only reading.

MEASURED no grid pass. Best single-end/equal-shift sample: caps 224/258 px at 9.58 dE. 4 Plain run FAIL 6.00 vs 7.92 run per height or band; 4 Marks PASS 0 vs 0 marks; 5 Cap tone p90 PASS 8.47 vs 10.00 CIE76 dE; 5 Cap alpha mismatch PASS 0.10 vs 5.00 %; 5 Cap width delta PASS 0.13 vs 0.15 of paint height; 7 Slice positions PASS 224/1766 vs ordered half-open positions source px; 7 Size floor PASS 258.00 vs 180.00 px.

| Laid use | Rail | Band | Scored pairs | UNKNOWN | Median dE | p95 dE | Greatest dE |
|---|---|---|---:|---:|---:|---:|---:|
| 120x52 | plate | band1 | 136 | 0 | 0.62 | 1.81 | 2.93 |
| 120x52 | plate | band2 | 136 | 0 | 0.70 | 2.01 | 2.81 |
| 120x52 | plate | band3 | 136 | 0 | 0.72 | 2.02 | 2.90 |
| 120x52 | plate | pooled | 408 | 0 | 0.68 | 1.99 | 2.93 |
| 120x56 | plate | band1 | 119 | 0 | 0.59 | 1.65 | 2.29 |
| 120x56 | plate | band2 | 119 | 0 | 0.71 | 1.87 | 2.78 |
| 120x56 | plate | band3 | 119 | 0 | 0.73 | 2.07 | 3.21 |
| 120x56 | plate | pooled | 357 | 0 | 0.67 | 1.87 | 3.21 |
| 272x52 | plate | band1 | 592 | 0 | 0.61 | 1.81 | 3.53 |
| 272x52 | plate | band2 | 592 | 0 | 0.65 | 2.01 | 6.96 |
| 272x52 | plate | band3 | 592 | 0 | 0.67 | 1.94 | 3.12 |
| 272x52 | plate | pooled | 1776 | 0 | 0.63 | 1.94 | 6.96 |
| 272x56 | plate | band1 | 575 | 0 | 0.57 | 1.80 | 3.27 |
| 272x56 | plate | band2 | 575 | 0 | 0.61 | 1.76 | 6.93 |
| 272x56 | plate | band3 | 575 | 0 | 0.66 | 1.85 | 3.21 |
| 272x56 | plate | pooled | 1725 | 0 | 0.61 | 1.80 | 6.93 |
| 361x56 | plate | band1 | 842 | 0 | 0.59 | 1.76 | 3.61 |
| 361x56 | plate | band2 | 842 | 0 | 0.61 | 1.90 | 5.59 |
| 361x56 | plate | band3 | 842 | 0 | 0.64 | 1.85 | 3.06 |
| 361x56 | plate | pooled | 2526 | 0 | 0.61 | 1.85 | 5.59 |

MEASURED p95 exceeds 2 in the uninterrupted run: 120x52 plate band2 (2.01), 120x52 plate band3 (2.02), 120x56 plate band3 (2.07), 272x52 plate band2 (2.01). The same line calls sections of native laid grain a fault, so this is a measure question for Planner, not a paint-only finding. A particular seam can still pass individually.

Every failing or incomplete band in the original lay, first-column x through x+12. The next column of each pair is x+1 through x+13.

| Use (pt) | Rail, join | Band | Seam x | First x | 13 successive CIE76 readings | Complete band |
|---|---|---|---:|---:|---|---|
| 120x52 | plate, left | band1 | 94 | 88 | 0.20 / 0.78 / 2.21 / 1.87 / 0.93 / 6.82 / 0.82 / 0.22 / 0.67 / 0.81 / 0.81 / 0.68 / 0.33 | yes |
| 120x52 | plate, left | band2 | 94 | 88 | 0.29 / 0.34 / 1.14 / 0.66 / 0.26 / 12.55 / 1.15 / 0.97 / 0.55 / 0.94 / 0.30 / 0.95 / 1.16 | yes |
| 120x52 | plate, left | band3 | 94 | 88 | 0.83 / 0.72 / 0.31 / 1.45 / 1.73 / 10.65 / 0.61 / 0.61 / 1.02 / 1.19 / 0.29 / 0.25 / 0.80 | yes |
| 120x52 | plate, right | band1 | 245 | 239 | 0.28 / 0.54 / 0.89 / 0.30 / 0.95 / 8.77 / 1.48 / 0.86 / 0.91 / 0.13 / 1.44 / 0.93 / 0.14 | yes |
| 120x52 | plate, right | band2 | 245 | 239 | 0.21 / 1.01 / 0.26 / 0.21 / 1.67 / 14.48 / 0.98 / 1.46 / 0.88 / 1.65 / 0.20 / 0.31 / 1.66 | yes |
| 120x52 | plate, right | band3 | 245 | 239 | 1.53 / 0.32 / 1.23 / 0.18 / 0.62 / 4.41 / 0.32 / 0.38 / 1.50 / 1.35 / 1.48 / 0.10 / 0.89 | yes |
| 120x56 | plate, left | band1 | 102 | 96 | 0.19 / 1.14 / 2.27 / 1.40 / 1.02 / 8.05 / 0.57 / 0.32 / 0.51 / 1.18 / 1.00 / 0.41 / 1.28 | yes |
| 120x56 | plate, left | band2 | 102 | 96 | 0.29 / 0.68 / 1.09 / 1.00 / 0.36 / 9.41 / 0.54 / 0.81 / 0.84 / 1.23 / 1.05 / 0.36 / 0.38 | yes |
| 120x56 | plate, left | band3 | 102 | 96 | 0.35 / 0.55 / 0.60 / 1.44 / 1.59 / 7.73 / 0.09 / 0.31 / 1.21 / 0.18 / 0.06 / 0.62 / 0.29 | yes |
| 120x56 | plate, right | band1 | 236 | 230 | 1.21 / 0.11 / 0.46 / 0.29 / 2.51 / 7.51 / 1.53 / 0.78 / 0.73 / 0.68 / 1.09 / 0.66 / 0.99 | yes |
| 120x56 | plate, right | band2 | 236 | 230 | 0.54 / 0.73 / 1.39 / 0.94 / 0.66 / 15.25 / 1.19 / 1.37 / 0.71 / 1.60 / 0.66 / 0.71 / 0.83 | yes |
| 120x56 | plate, right | band3 | 236 | 230 | 0.59 / 0.13 / 0.36 / 1.28 / 1.85 / 8.28 / 0.39 / 0.39 / 1.20 / 1.36 / 1.34 / 0.86 / 0.86 | yes |
| 272x52 | plate, left | band1 | 94 | 88 | 0.20 / 0.78 / 2.21 / 1.87 / 0.93 / 11.94 / 0.55 / 0.79 / 1.26 / 1.40 / 0.41 / 0.91 / 0.33 | yes |
| 272x52 | plate, left | band2 | 94 | 88 | 0.29 / 0.34 / 1.14 / 0.66 / 0.26 / 17.98 / 0.41 / 0.45 / 0.56 / 0.46 / 0.86 / 0.25 / 0.38 | yes |
| 272x52 | plate, left | band3 | 94 | 88 | 0.83 / 0.72 / 0.31 / 1.45 / 1.73 / 13.64 / 0.17 / 0.33 / 0.27 / 1.13 / 1.19 / 0.64 / 0.43 | yes |
| 272x52 | plate, right | band1 | 701 | 695 | 0.62 / 0.87 / 1.49 / 1.46 / 1.82 / 3.85 / 1.48 / 0.86 / 0.91 / 0.13 / 1.44 / 0.93 / 0.14 | yes |
| 272x52 | plate, right | band2 | 701 | 695 | 0.93 / 1.58 / 0.81 / 0.28 / 0.47 / 19.75 / 0.98 / 1.46 / 0.88 / 1.65 / 0.20 / 0.31 / 1.66 | yes |
| 272x52 | plate, right | band3 | 701 | 695 | 0.98 / 1.08 / 1.53 / 0.47 / 0.43 / 12.27 / 0.32 / 0.38 / 1.50 / 1.35 / 1.48 / 0.10 / 0.89 | yes |
| 272x56 | plate, left | band1 | 102 | 96 | 0.19 / 1.14 / 2.27 / 1.40 / 1.02 / 5.99 / 0.64 / 0.51 / 0.45 / 1.13 / 0.87 / 0.95 / 1.07 | yes |
| 272x56 | plate, left | band2 | 102 | 96 | 0.29 / 0.68 / 1.09 / 1.00 / 0.36 / 14.58 / 0.36 / 0.95 / 1.82 / 0.75 / 0.46 / 0.39 / 1.63 | yes |
| 272x56 | plate, left | band3 | 102 | 96 | 0.35 / 0.55 / 0.60 / 1.44 / 1.59 / 12.03 / 0.26 / 0.45 / 0.23 / 1.04 / 0.71 / 0.46 / 0.86 | yes |
| 272x56 | plate, right | band1 | 692 | 686 | 0.39 / 0.66 / 0.76 / 0.76 / 0.62 / 7.53 / 1.53 / 0.78 / 0.73 / 0.68 / 1.09 / 0.66 / 0.99 | yes |
| 272x56 | plate, right | band2 | 692 | 686 | 0.37 / 0.40 / 0.77 / 0.42 / 0.86 / 18.55 / 1.19 / 1.37 / 0.71 / 1.60 / 0.66 / 0.71 / 0.83 | yes |
| 272x56 | plate, right | band3 | 692 | 686 | 0.09 / 1.64 / 0.57 / 1.06 / 1.61 / 7.79 / 0.39 / 0.39 / 1.20 / 1.36 / 1.34 / 0.86 / 0.86 | yes |
| 361x56 | plate, left | band1 | 102 | 96 | 0.19 / 1.14 / 2.27 / 1.40 / 1.02 / 3.02 / 0.41 / 0.22 / 0.60 / 1.62 / 1.71 / 0.35 / 1.25 | yes |
| 361x56 | plate, left | band2 | 102 | 96 | 0.29 / 0.68 / 1.09 / 1.00 / 0.36 / 13.64 / 0.41 / 0.17 / 0.47 / 1.13 / 1.56 / 3.52 / 1.54 | yes |
| 361x56 | plate, left | band3 | 102 | 96 | 0.35 / 0.55 / 0.60 / 1.44 / 1.59 / 19.08 / 0.55 / 1.72 / 1.68 / 0.55 / 2.60 / 1.38 / 1.01 | yes |
| 361x56 | plate, right | band1 | 959 | 953 | 0.17 / 0.38 / 0.19 / 0.25 / 0.87 / 4.63 / 1.53 / 0.78 / 0.73 / 0.68 / 1.09 / 0.66 / 0.99 | yes |
| 361x56 | plate, right | band2 | 959 | 953 | 0.92 / 0.15 / 0.37 / 0.46 / 0.18 / 8.95 / 1.19 / 1.37 / 0.71 / 1.60 / 0.66 / 0.71 / 0.83 | yes |
| 361x56 | plate, right | band3 | 959 | 953 | 0.80 / 0.83 / 1.59 / 1.23 / 1.60 / 2.76 / 0.39 / 0.39 / 1.20 / 1.36 / 1.34 / 0.86 / 0.86 | yes |

Per-column native L*, a*, b* CSV and chart are `tone_<rail>.*`; full laid join/window CSV, run-baseline CSV, diagnostic renders, and machine-readable search are under this take’s results folder.

### K13b t1 button.iron (2632/383 px)

STATED phone boxes: upright 120 to 361 x 52; sideways 120 to 272 x 52. PROPOSAL: Both orientations’ named single-line bounds; 272×56 pt Buy retained for gold.

No bound native end on an exceptionally invalid ordered cut: 7 pieces instead of 1, background and OCR failed. Neither a crop guess nor a part alias is an ordered cap.

plate: start caps UNKNOWN native px; original UNKNOWN UNKNOWN dE. Evidence only: feather UNKNOWN UNKNOWN dE; mirror UNKNOWN UNKNOWN dE.

UNKNOWN: No supported starting slice line; no official remedy..

Every failing or incomplete band in the original lay, first-column x through x+12. The next column of each pair is x+1 through x+13.

| Use (pt) | Rail, join | Band | Seam x | First x | 13 successive CIE76 readings | Complete band |
|---|---|---|---:|---:|---|---|
| 120x52 | plate, left | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 120x52 | plate, left | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 120x52 | plate, left | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 120x52 | plate, right | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 120x52 | plate, right | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 120x52 | plate, right | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 272x52 | plate, left | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 272x52 | plate, left | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 272x52 | plate, left | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 272x52 | plate, right | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 272x52 | plate, right | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 272x52 | plate, right | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x52 | plate, left | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x52 | plate, left | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x52 | plate, left | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x52 | plate, right | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x52 | plate, right | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 361x52 | plate, right | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |

Per-column native L*, a*, b* CSV and chart are `tone_<rail>.*`; full laid join/window CSV, run-baseline CSV, diagnostic renders, and machine-readable search are under this take’s results folder.

### K13b t2 button.iron (1985/180 px)

STATED phone boxes: upright 120 to 361 x 52; sideways 120 to 272 x 52. PROPOSAL: Both orientations’ named single-line bounds; 272×56 pt Buy retained for gold.

plate: start caps 79/79 native px; original FAIL 14.87 dE. Evidence only: feather FAIL 14.87 dE; mirror FAIL 14.87 dE.

Start recheck: 4 Plain run PASS 10.15 vs 8.19 run per height or band; 4 Marks PASS 0 vs 0 marks; 5 Cap tone p90 PASS 7.59 vs 10.00 CIE76 dE; 5 Cap alpha mismatch PASS 0.30 vs 5.00 %; 5 Cap width delta PASS 0.00 vs 0.15 of paint height; 7 Slice positions PASS 79/1906 vs ordered half-open positions source px; 7 Size floor PASS 180.00 vs 180.00 px.

MEASURED limiting tested use 120x52 (plate): 346 laid px total cap budget (360 minus 14), at native-to-output scale 0.866667. Individual native maxima with the other cap held at start: 321/321 px. Rounding and all other tested boxes also apply. 1893 of 1893 fitted grid pairs considered; 946 full seam evaluations, 947 impossible by cap-only reading.

MEASURED no grid pass. Best single-end/equal-shift sample: caps 155/155 px at 3.71 dE. 4 Plain run PASS 9.31 vs 8.19 run per height or band; 4 Marks PASS 0 vs 0 marks; 5 Cap tone p90 PASS 5.66 vs 10.00 CIE76 dE; 5 Cap alpha mismatch PASS 0.27 vs 5.00 %; 5 Cap width delta PASS 0.00 vs 0.15 of paint height; 7 Slice positions PASS 155/1830 vs ordered half-open positions source px; 7 Size floor PASS 180.00 vs 180.00 px.

| Laid use | Rail | Band | Scored pairs | UNKNOWN | Median dE | p95 dE | Greatest dE |
|---|---|---|---:|---:|---:|---:|---:|
| 120x52 | plate | band1 | 209 | 0 | 0.67 | 1.57 | 2.74 |
| 120x52 | plate | band2 | 209 | 0 | 0.74 | 1.74 | 3.68 |
| 120x52 | plate | band3 | 209 | 0 | 0.70 | 1.57 | 3.03 |
| 120x52 | plate | pooled | 627 | 0 | 0.71 | 1.60 | 3.68 |
| 272x52 | plate | band1 | 665 | 0 | 0.69 | 1.68 | 4.04 |
| 272x52 | plate | band2 | 665 | 0 | 0.64 | 1.67 | 3.68 |
| 272x52 | plate | band3 | 665 | 0 | 0.65 | 1.54 | 3.05 |
| 272x52 | plate | pooled | 1995 | 0 | 0.66 | 1.64 | 4.04 |
| 361x52 | plate | band1 | 932 | 0 | 0.70 | 1.75 | 4.49 |
| 361x52 | plate | band2 | 932 | 0 | 0.65 | 1.75 | 3.67 |
| 361x52 | plate | band3 | 932 | 0 | 0.68 | 1.64 | 3.26 |
| 361x52 | plate | pooled | 2796 | 0 | 0.68 | 1.72 | 4.49 |

Every failing or incomplete band in the original lay, first-column x through x+12. The next column of each pair is x+1 through x+13.

| Use (pt) | Rail, join | Band | Seam x | First x | 13 successive CIE76 readings | Complete band |
|---|---|---|---:|---:|---|---|
| 120x52 | plate, left | band1 | 68 | 62 | 0.28 / 0.29 / 0.30 / 0.53 / 0.38 / 7.14 / 0.75 / 0.46 / 2.39 / 0.21 / 0.44 / 1.73 / 0.40 | yes |
| 120x52 | plate, left | band2 | 68 | 62 | 6.77 / 14.54 / 4.49 / 5.79 / 3.27 / 3.84 / 0.39 / 0.23 / 0.27 / 0.27 / 0.27 / 1.25 / 0.99 | yes |
| 120x52 | plate, left | band3 | 68 | 62 | 0.56 / 0.81 / 0.76 / 1.25 / 1.62 / 5.00 / 1.02 / 0.48 / 0.38 / 0.52 / 0.09 / 0.65 / 0.80 | yes |
| 120x52 | plate, right | band2 | 292 | 286 | 0.63 / 0.51 / 0.83 / 0.56 / 0.56 / 3.11 / 1.21 / 1.23 / 7.40 / 6.05 / 14.87 / 11.16 / 10.73 | yes |
| 272x52 | plate, left | band1 | 68 | 62 | 0.28 / 0.29 / 0.30 / 0.53 / 0.38 / 9.35 / 0.29 / 1.46 / 1.19 / 1.12 / 0.48 / 1.68 / 0.60 | yes |
| 272x52 | plate, left | band2 | 68 | 62 | 6.77 / 14.54 / 4.49 / 5.79 / 3.27 / 6.32 / 0.43 / 0.94 / 0.47 / 2.07 / 0.52 / 0.42 / 1.27 | yes |
| 272x52 | plate, left | band3 | 68 | 62 | 0.56 / 0.81 / 0.76 / 1.25 / 1.62 / 6.09 / 0.84 / 1.30 / 0.54 / 0.54 / 0.94 / 0.73 / 0.81 | yes |
| 272x52 | plate, right | band1 | 748 | 742 | 0.48 / 0.32 / 0.11 / 1.01 / 1.42 / 3.04 / 0.70 / 0.75 / 1.18 / 0.59 / 1.28 / 0.32 / 0.49 | yes |
| 272x52 | plate, right | band2 | 748 | 742 | 0.57 / 0.40 / 0.33 / 1.03 / 2.10 / 4.21 / 1.21 / 1.23 / 7.40 / 6.05 / 14.87 / 11.16 / 10.73 | yes |
| 272x52 | plate, right | band3 | 748 | 742 | 0.90 / 0.28 / 0.34 / 1.08 / 1.59 / 4.18 / 0.60 / 1.27 / 1.29 / 0.52 / 1.28 / 0.27 / 0.64 | yes |
| 361x52 | plate, left | band1 | 68 | 62 | 0.28 / 0.29 / 0.30 / 0.53 / 0.38 / 2.93 / 0.28 / 0.51 / 0.56 / 0.74 / 0.91 / 3.85 / 1.70 | yes |
| 361x52 | plate, left | band2 | 68 | 62 | 6.77 / 14.54 / 4.49 / 5.79 / 3.27 / 6.48 / 0.75 / 0.31 / 0.31 / 1.82 / 0.21 / 1.87 / 0.93 | yes |
| 361x52 | plate, left | band3 | 68 | 62 | 0.56 / 0.81 / 0.76 / 1.25 / 1.62 / 3.93 / 0.27 / 0.53 / 0.25 / 0.84 / 0.51 / 0.65 / 1.15 | yes |
| 361x52 | plate, right | band1 | 1015 | 1009 | 1.60 / 0.48 / 2.18 / 0.84 / 1.37 / 0.90 / 0.70 / 0.75 / 1.18 / 0.59 / 1.28 / 0.32 / 0.49 | yes |
| 361x52 | plate, right | band2 | 1015 | 1009 | 0.70 / 0.03 / 0.53 / 1.14 / 0.72 / 3.41 / 1.21 / 1.23 / 7.40 / 6.05 / 14.87 / 11.16 / 10.73 | yes |
| 361x52 | plate, right | band3 | 1015 | 1009 | 0.30 / 0.20 / 0.70 / 0.99 / 0.74 / 3.10 / 0.60 / 1.27 / 1.29 / 0.52 / 1.28 / 0.27 / 0.64 | yes |

Per-column native L*, a*, b* CSV and chart are `tone_<rail>.*`; full laid join/window CSV, run-baseline CSV, diagnostic renders, and machine-readable search are under this take’s results folder.

### K15 t1 tab.selected (1414/193 px)

STATED phone boxes: upright 88 or more x 52 (Store 115 x 52); sideways 88 or more x 52. PROPOSAL: 180 pt is the planned widest upright; 176.5 pt Codex (L15) and 115 pt Store retained. The actual maximum for all layouts is UNKNOWN.

PROPOSAL geometry-only comparator on the selected tab. No validated cap/face endpoints from the pooled profile; retain UNKNOWN for actual join and cap acceptance, and keep this lay out of the remedy verdict.

plate: start caps UNKNOWN native px; original UNKNOWN UNKNOWN dE. Evidence only: feather UNKNOWN UNKNOWN dE; mirror UNKNOWN UNKNOWN dE.

UNKNOWN: No supported starting slice line; no official remedy..

PROPOSAL selected-tab geometry only, caps 44/44 px: original 49.03, feather 4.25, mirror 50.56 dE. No reslice passes on the tested geometry grid. Best axis/equal sample 148/148 at 24.66 dE. These are not accepted endpoints.

Every failing or incomplete band in the original lay, first-column x through x+12. The next column of each pair is x+1 through x+13.

| Use (pt) | Rail, join | Band | Seam x | First x | 13 successive CIE76 readings | Complete band |
|---|---|---|---:|---:|---|---|
| 88x52 | plate, left | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 88x52 | plate, left | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 88x52 | plate, left | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 88x52 | plate, right | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 88x52 | plate, right | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 88x52 | plate, right | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 115x52 | plate, left | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 115x52 | plate, left | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 115x52 | plate, left | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 115x52 | plate, right | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 115x52 | plate, right | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 115x52 | plate, right | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 176.5x52 | plate, left | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 176.5x52 | plate, left | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 176.5x52 | plate, left | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 176.5x52 | plate, right | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 176.5x52 | plate, right | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 176.5x52 | plate, right | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 180x52 | plate, left | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 180x52 | plate, left | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 180x52 | plate, left | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 180x52 | plate, right | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 180x52 | plate, right | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 180x52 | plate, right | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |

Per-column native L*, a*, b* CSV and chart are `tone_<rail>.*`; full laid join/window CSV, run-baseline CSV, diagnostic renders, and machine-readable search are under this take’s results folder.

### K15 t1 tab.unselected (1414/193 px)

STATED phone boxes: upright 88 or more x 52 (Store 115 x 52); sideways 88 or more x 52. PROPOSAL: 180 pt is the planned widest upright; 176.5 pt Codex (L15) and 115 pt Store retained. The actual maximum for all layouts is UNKNOWN.

plate: start caps 43/43 native px; original FAIL 7.96 dE. Evidence only: feather PASS 1.64 dE; mirror FAIL 7.55 dE.

Start recheck: 4 Plain run PASS 6.92 vs 4.66 run per height or band; 4 Marks PASS 0 vs 0 marks; 5 Cap tone p90 PASS 8.28 vs 10.00 CIE76 dE; 5 Cap alpha mismatch PASS 0.97 vs 5.00 %; 5 Cap width delta PASS 0.00 vs 0.15 of paint height; 7 Slice positions PASS 43/1371 vs ordered half-open positions source px; 7 Size floor PASS 193.00 vs 180.00 px.

MEASURED limiting tested use 88x52 (plate): 250 laid px total cap budget (264 minus 14), at native-to-output scale 0.808290. Individual native maxima with the other cap held at start: 266/266 px. Rounding and all other tested boxes also apply. 1623 of 1623 fitted grid pairs considered; 1623 full seam evaluations, 0 impossible by cap-only reading.

MEASURED no grid pass. Best single-end/equal-shift sample: caps 155/155 px at 3.30 dE. 4 Plain run PASS 5.75 vs 4.66 run per height or band; 4 Marks PASS 0 vs 0 marks; 5 Cap tone p90 PASS 5.77 vs 10.00 CIE76 dE; 5 Cap alpha mismatch PASS 0.21 vs 5.00 %; 5 Cap width delta PASS 0.00 vs 0.15 of paint height; 7 Slice positions PASS 155/1259 vs ordered half-open positions source px; 7 Size floor PASS 193.00 vs 180.00 px.

| Laid use | Rail | Band | Scored pairs | UNKNOWN | Median dE | p95 dE | Greatest dE |
|---|---|---|---:|---:|---:|---:|---:|
| 88x52 | plate | band1 | 179 | 0 | 0.40 | 0.92 | 2.09 |
| 88x52 | plate | band2 | 179 | 0 | 0.43 | 0.98 | 1.35 |
| 88x52 | plate | band3 | 179 | 0 | 0.36 | 0.80 | 1.18 |
| 88x52 | plate | pooled | 537 | 0 | 0.39 | 0.91 | 2.09 |
| 115x52 | plate | band1 | 260 | 0 | 0.42 | 1.04 | 1.94 |
| 115x52 | plate | band2 | 260 | 0 | 0.41 | 0.94 | 1.37 |
| 115x52 | plate | band3 | 260 | 0 | 0.35 | 0.85 | 1.16 |
| 115x52 | plate | pooled | 780 | 0 | 0.39 | 0.97 | 1.94 |
| 176.5x52 | plate | band1 | 445 | 0 | 0.40 | 1.00 | 2.09 |
| 176.5x52 | plate | band2 | 445 | 0 | 0.37 | 0.86 | 1.35 |
| 176.5x52 | plate | band3 | 445 | 0 | 0.38 | 0.80 | 1.38 |
| 176.5x52 | plate | pooled | 1335 | 0 | 0.38 | 0.88 | 2.09 |
| 180x52 | plate | band1 | 455 | 0 | 0.41 | 1.00 | 2.09 |
| 180x52 | plate | band2 | 455 | 0 | 0.37 | 0.86 | 1.35 |
| 180x52 | plate | band3 | 455 | 0 | 0.38 | 0.80 | 1.38 |
| 180x52 | plate | pooled | 1365 | 0 | 0.38 | 0.89 | 2.09 |

Every failing or incomplete band in the original lay, first-column x through x+12. The next column of each pair is x+1 through x+13.

| Use (pt) | Rail, join | Band | Seam x | First x | 13 successive CIE76 readings | Complete band |
|---|---|---|---:|---:|---|---|
| 88x52 | plate, left | band1 | 35 | 29 | 0.26 / 0.41 / 0.86 / 0.54 / 0.58 / 3.68 / 0.75 / 0.28 / 0.37 / 0.31 / 0.22 / 0.34 / 0.42 | yes |
| 88x52 | plate, left | band2 | 35 | 29 | 0.42 / 0.35 / 0.88 / 0.74 / 0.30 / 2.48 / 0.48 / 0.23 / 0.83 / 0.29 / 0.33 / 0.14 / 0.42 | yes |
| 88x52 | plate, left | band3 | 35 | 29 | 0.45 / 0.58 / 0.82 / 0.46 / 0.96 / 2.57 / 0.81 / 0.34 / 0.11 / 0.50 / 0.31 / 0.29 / 0.20 | yes |
| 88x52 | plate, right | band1 | 229 | 223 | 0.50 / 0.50 / 0.45 / 0.66 / 0.41 / 4.89 / 0.53 / 0.42 / 0.98 / 0.84 / 0.51 / 1.18 / 1.64 | yes |
| 88x52 | plate, right | band2 | 229 | 223 | 0.46 / 0.95 / 0.30 / 0.66 / 0.87 / 3.31 / 0.44 / 0.27 / 0.26 / 0.38 / 0.38 / 0.87 / 0.82 | yes |
| 88x52 | plate, right | band3 | 229 | 223 | 0.72 / 0.18 / 0.44 / 0.76 / 1.38 / 4.38 / 0.24 / 0.41 / 0.22 / 0.50 / 0.49 / 0.64 / 1.24 | yes |
| 115x52 | plate, left | band1 | 35 | 29 | 0.26 / 0.41 / 0.86 / 0.54 / 0.58 / 6.88 / 0.27 / 0.76 / 0.27 / 1.19 / 0.59 / 0.49 / 0.34 | yes |
| 115x52 | plate, left | band2 | 35 | 29 | 0.42 / 0.35 / 0.88 / 0.74 / 0.30 / 2.38 / 0.31 / 0.75 / 0.24 / 0.74 / 0.43 / 0.21 / 0.49 | yes |
| 115x52 | plate, left | band3 | 35 | 29 | 0.45 / 0.58 / 0.82 / 0.46 / 0.96 / 2.71 / 0.61 / 0.34 / 0.86 / 0.14 / 0.54 / 0.32 / 0.32 | yes |
| 115x52 | plate, right | band1 | 310 | 304 | 0.41 / 0.34 / 0.85 / 0.55 / 0.44 / 4.37 / 0.53 / 0.42 / 0.98 / 0.84 / 0.51 / 1.18 / 1.64 | yes |
| 115x52 | plate, right | band2 | 310 | 304 | 0.35 / 0.12 / 0.19 / 0.25 / 0.21 / 3.09 / 0.44 / 0.27 / 0.26 / 0.38 / 0.38 / 0.87 / 0.82 | yes |
| 115x52 | plate, right | band3 | 310 | 304 | 0.56 / 0.37 / 0.93 / 0.18 / 0.31 / 2.65 / 0.24 / 0.41 / 0.22 / 0.50 / 0.49 / 0.64 / 1.24 | yes |
| 176.5x52 | plate, left | band1 | 35 | 29 | 0.26 / 0.41 / 0.86 / 0.54 / 0.58 / 7.30 / 0.62 / 0.18 / 0.72 / 0.53 / 0.44 / 0.53 / 0.67 | yes |
| 176.5x52 | plate, left | band2 | 35 | 29 | 0.42 / 0.35 / 0.88 / 0.74 / 0.30 / 3.97 / 0.71 / 0.40 / 0.06 / 0.54 / 0.67 / 0.38 / 0.38 | yes |
| 176.5x52 | plate, left | band3 | 35 | 29 | 0.45 / 0.58 / 0.82 / 0.46 / 0.96 / 3.30 / 0.39 / 0.46 / 0.72 / 0.43 / 0.25 / 0.16 / 0.45 | yes |
| 176.5x52 | plate, right | band1 | 495 | 489 | 0.20 / 0.57 / 0.13 / 0.33 / 0.69 / 4.43 / 0.53 / 0.42 / 0.98 / 0.84 / 0.51 / 1.18 / 1.64 | yes |
| 176.5x52 | plate, right | band2 | 495 | 489 | 1.03 / 0.72 / 0.62 / 0.48 / 0.18 / 3.61 / 0.44 / 0.27 / 0.26 / 0.38 / 0.38 / 0.87 / 0.82 | yes |
| 176.5x52 | plate, right | band3 | 495 | 489 | 0.30 / 0.45 / 0.30 / 0.24 / 0.22 / 4.54 / 0.24 / 0.41 / 0.22 / 0.50 / 0.49 / 0.64 / 1.24 | yes |
| 180x52 | plate, left | band1 | 35 | 29 | 0.26 / 0.41 / 0.86 / 0.54 / 0.58 / 7.55 / 0.30 / 0.54 / 0.50 / 0.39 / 0.10 / 0.62 / 0.18 | yes |
| 180x52 | plate, left | band2 | 35 | 29 | 0.42 / 0.35 / 0.88 / 0.74 / 0.30 / 4.14 / 0.30 / 0.40 / 0.42 / 0.32 / 0.60 / 0.71 / 0.40 | yes |
| 180x52 | plate, left | band3 | 35 | 29 | 0.45 / 0.58 / 0.82 / 0.46 / 0.96 / 2.82 / 0.23 / 0.09 / 0.18 / 0.31 / 0.32 / 0.39 / 0.46 | yes |
| 180x52 | plate, right | band1 | 505 | 499 | 0.29 / 1.09 / 0.59 / 1.15 / 0.70 / 7.96 / 0.53 / 0.42 / 0.98 / 0.84 / 0.51 / 1.18 / 1.64 | yes |
| 180x52 | plate, right | band2 | 505 | 499 | 0.33 / 0.19 / 0.59 / 0.19 / 0.35 / 3.86 / 0.44 / 0.27 / 0.26 / 0.38 / 0.38 / 0.87 / 0.82 | yes |
| 180x52 | plate, right | band3 | 505 | 499 | 0.23 / 0.28 / 0.88 / 0.22 / 0.48 / 3.87 / 0.24 / 0.41 / 0.22 / 0.50 / 0.49 / 0.64 / 1.24 | yes |

Per-column native L*, a*, b* CSV and chart are `tone_<rail>.*`; full laid join/window CSV, run-baseline CSV, diagnostic renders, and machine-readable search are under this take’s results folder.

### K15 t2 tab.selected (1568/166 px)

STATED phone boxes: upright 88 or more x 52 (Store 115 x 52); sideways 88 or more x 52. PROPOSAL: 180 pt is the planned widest upright; 176.5 pt Codex (L15) and 115 pt Store retained. The actual maximum for all layouts is UNKNOWN.

PROPOSAL geometry-only comparator on the selected tab. No validated cap/face endpoints from the pooled profile; retain UNKNOWN for actual join and cap acceptance, and keep this lay out of the remedy verdict.

plate: start caps UNKNOWN native px; original UNKNOWN UNKNOWN dE. Evidence only: feather UNKNOWN UNKNOWN dE; mirror UNKNOWN UNKNOWN dE.

UNKNOWN: No supported starting slice line; no official remedy..

PROPOSAL selected-tab geometry only, caps 65/61 px: original 86.97, feather 62.15, mirror 86.97 dE. No reslice passes on the tested geometry grid. Best axis/equal sample 125/121 at 28.25 dE. These are not accepted endpoints.

Every failing or incomplete band in the original lay, first-column x through x+12. The next column of each pair is x+1 through x+13.

| Use (pt) | Rail, join | Band | Seam x | First x | 13 successive CIE76 readings | Complete band |
|---|---|---|---:|---:|---|---|
| 88x52 | plate, left | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 88x52 | plate, left | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 88x52 | plate, left | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 88x52 | plate, right | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 88x52 | plate, right | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 88x52 | plate, right | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 115x52 | plate, left | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 115x52 | plate, left | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 115x52 | plate, left | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 115x52 | plate, right | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 115x52 | plate, right | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 115x52 | plate, right | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 176.5x52 | plate, left | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 176.5x52 | plate, left | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 176.5x52 | plate, left | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 176.5x52 | plate, right | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 176.5x52 | plate, right | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 176.5x52 | plate, right | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 180x52 | plate, left | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 180x52 | plate, left | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 180x52 | plate, left | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 180x52 | plate, right | band1 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 180x52 | plate, right | band2 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |
| 180x52 | plate, right | band3 | ? | ? | ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? / ? | no |

Per-column native L*, a*, b* CSV and chart are `tone_<rail>.*`; full laid join/window CSV, run-baseline CSV, diagnostic renders, and machine-readable search are under this take’s results folder.

### K15 t2 tab.unselected (1568/166 px)

STATED phone boxes: upright 88 or more x 52 (Store 115 x 52); sideways 88 or more x 52. PROPOSAL: 180 pt is the planned widest upright; 176.5 pt Codex (L15) and 115 pt Store retained. The actual maximum for all layouts is UNKNOWN.

plate: start caps 112/111 native px; original FAIL 3.20 dE. Evidence only: feather PASS 1.00 dE; mirror FAIL 4.90 dE.

Start recheck: 4 Plain run PASS 8.15 vs 4.66 run per height or band; 4 Marks PASS 0 vs 0 marks; 5 Cap tone p90 PASS 7.51 vs 10.00 CIE76 dE; 5 Cap alpha mismatch PASS 0.53 vs 5.00 %; 5 Cap width delta PASS 0.01 vs 0.15 of paint height; 7 Slice positions PASS 112/1457 vs ordered half-open positions source px; 7 Size floor FAIL 166.00 vs 180.00 px.

MEASURED limiting tested use 88x52 (plate): 250 laid px total cap budget (264 minus 14), at native-to-output scale 0.939759. Individual native maxima with the other cap held at start: 155/154 px. Rounding and all other tested boxes also apply. 68 of 68 fitted grid pairs considered; 68 full seam evaluations, 0 impossible by cap-only reading.

MEASURED first check 11 pass: caps 112/151 at 1.97 dE. 4 Plain run PASS 7.91 vs 4.66 run per height or band; 4 Marks PASS 0 vs 0 marks; 5 Cap tone p90 PASS 7.48 vs 10.00 CIE76 dE; 5 Cap alpha mismatch PASS 0.53 vs 5.00 %; 5 Cap width delta FAIL 0.23 vs 0.15 of paint height; 7 Slice positions PASS 112/1417 vs ordered half-open positions source px; 7 Size floor FAIL 166.00 vs 180.00 px.

No passing intersect of checks 4, 5, 7 and 11 was established.

| Laid use | Rail | Band | Scored pairs | UNKNOWN | Median dE | p95 dE | Greatest dE |
|---|---|---|---:|---:|---:|---:|---:|
| 88x52 | plate | band1 | 40 | 0 | 0.43 | 0.78 | 0.92 |
| 88x52 | plate | band2 | 40 | 0 | 0.34 | 0.78 | 1.07 |
| 88x52 | plate | band3 | 40 | 0 | 0.44 | 0.98 | 1.01 |
| 88x52 | plate | pooled | 120 | 0 | 0.42 | 0.94 | 1.07 |
| 115x52 | plate | band1 | 121 | 0 | 0.38 | 0.86 | 0.96 |
| 115x52 | plate | band2 | 121 | 0 | 0.37 | 0.83 | 1.13 |
| 115x52 | plate | band3 | 121 | 0 | 0.37 | 0.86 | 1.35 |
| 115x52 | plate | pooled | 363 | 0 | 0.37 | 0.86 | 1.35 |
| 176.5x52 | plate | band1 | 306 | 0 | 0.33 | 0.74 | 1.10 |
| 176.5x52 | plate | band2 | 306 | 0 | 0.36 | 0.78 | 1.17 |
| 176.5x52 | plate | band3 | 306 | 0 | 0.38 | 0.82 | 1.14 |
| 176.5x52 | plate | pooled | 918 | 0 | 0.36 | 0.81 | 1.17 |
| 180x52 | plate | band1 | 316 | 0 | 0.33 | 0.74 | 1.10 |
| 180x52 | plate | band2 | 316 | 0 | 0.36 | 0.81 | 1.17 |
| 180x52 | plate | band3 | 316 | 0 | 0.38 | 0.82 | 1.14 |
| 180x52 | plate | pooled | 948 | 0 | 0.36 | 0.81 | 1.17 |

Every failing or incomplete band in the original lay, first-column x through x+12. The next column of each pair is x+1 through x+13.

| Use (pt) | Rail, join | Band | Seam x | First x | 13 successive CIE76 readings | Complete band |
|---|---|---|---:|---:|---|---|
| 88x52 | plate, right | band3 | 160 | 154 | 0.24 / 1.04 / 0.41 / 0.82 / 0.45 / 3.00 / 0.17 / 0.23 / 0.43 / 0.25 / 0.29 / 0.82 / 0.38 | yes |
| 115x52 | plate, right | band3 | 241 | 235 | 0.30 / 0.03 / 0.29 / 0.24 / 0.58 / 3.20 / 0.17 / 0.23 / 0.43 / 0.25 / 0.29 / 0.82 / 0.38 | yes |
| 176.5x52 | plate, left | band3 | 105 | 99 | 0.25 / 0.42 / 0.22 / 0.42 / 0.22 / 2.04 / 0.35 / 0.54 / 0.56 / 0.80 / 0.48 / 0.31 / 0.41 | yes |
| 180x52 | plate, right | band3 | 436 | 430 | 0.44 / 0.14 / 0.26 / 0.14 / 0.31 / 2.05 / 0.17 / 0.23 / 0.43 / 0.25 / 0.29 / 0.82 / 0.38 | yes |

Per-column native L*, a*, b* CSV and chart are `tone_<rail>.*`; full laid join/window CSV, run-baseline CSV, diagnostic renders, and machine-readable search are under this take’s results folder.

