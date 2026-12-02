# EDGE-LINES: the outer-line test over the 258 pictures on main (PAB-REDRAW-40, job 2; painter_ab)

Root's working picks and Project Planner's proposals; nothing here is Brandon's rule or an approval. Only Brandon approves a look. A catch is not a fault bin and a count is not an approval; nothing is mended. Made apart from Project Planner's list, which I have not seen. Labels: MEASURED, STATED or UNKNOWN.

## The test

- Project Planner's words, as root gave them (STATED): "an outer row or column with three runs or more and under 0.6 of the next line's solid px".
- Read here (MEASURED by `edge1.py`): for each picture, the outermost row or column on each of the four sides; solid = alpha > 0 on the decoded RGBA (4 pictures are RGB with no alpha channel: `fill.goldleaf.field.webp`, `floor.iron.floor.2274x1422.png`, `floor.iron.floor.webp`, `floor.parchment.floor.webp`; every px of theirs counts solid, so their outer lines are 1 run and none is caught). Runs = maximal stretches of solid px along the line. Caught when runs >= 3 and solid px < 0.6 x the solid px of the next line in. The same for the second line in (against the third), for information only.
- Class, named in the tool before the run: half-clear fringe if the line's solid px have mean alpha < 128; else dark on bright if their mean luma (0.299 R + 0.587 G + 0.114 B) is 40 or more under that of the solid px directly inward of them; bright on dark if 40 or more over; alike otherwise.
- Pictures: the 258 in r6/kit/out/root_scan2/KIT-ON-MAIN-PICTURES-2.tsv (main 833d94a, STATED by root), each checked against its listed bytes and sha256 before reading (MEASURED). Read only.

## The test proved first (MEASURED)

| made-up line (next line 100 solid px) | runs | solid | caught | wanted |
|---|---|---|---|---|
| 3 runs, half the next line | 3 | 50 | True | caught |
| 1 run, half the next line | 1 | 50 | False | not caught |
| 3 runs, 0.9 of the next line | 3 | 90 | False | not caught |

## Count (MEASURED, frozen)

- Outer lines caught: 66 on 54 pieces (of 258 pictures, 1,032 outer lines). By class: alike 42, dark on bright 2, half-clear fringe 22.
- Second lines in caught (information only): 13 on 9 pieces.
- Among the 64 lines the Mend 2 record flags "S pixels lie between K pixels": 17 of the caught outer lines, and 4 of the caught second lines in (listed in the last column).
- Other readings of solid, for information only (`edge1b.py`, EDGE-LINES-SOLID-READINGS.tsv): alpha > 0: 66 lines on 54 pieces; alpha >= 128: 57 lines on 49 pieces; alpha = 255: 79 lines on 61 pieces. The main count stays alpha > 0, the order's reading.

## Caught outer lines (MEASURED)

| picture | side | runs | solid px | next line solid px | ratio | mean luma, line | mean luma, next inward | mean alpha, line | class | Mend 2 "S between K" flag |
|---|---|---|---|---|---|---|---|---|---|---|
| `badge.iron.webp` | top | 79 | 231 | 1418 | 0.1629 | 39.92 | 39.69 | 127.1 | half-clear fringe | - |
| `badge.iron.webp` | left | 6 | 15 | 102 | 0.1471 | 44.05 | 45.75 | 123.9 | half-clear fringe | - |
| `bar.groove.track.track.webp` | top | 12 | 37 | 535 | 0.0692 | 42.39 | 42.39 | 138.7 | alike | - |
| `bar.health.track.track.webp` | top | 20 | 38 | 1168 | 0.0325 | 93.5 | 100.16 | 124.7 | half-clear fringe | - |
| `bar.xp.track.track.webp` | top | 54 | 204 | 672 | 0.3036 | 99.42 | 101.25 | 123.3 | half-clear fringe | - |
| `button.small.gold.normal.webp` | bottom | 27 | 130 | 1400 | 0.0929 | 5.43 | 5.58 | 132.3 | alike | - |
| `button.small.iron.normal.webp` | top | 20 | 36 | 1400 | 0.0257 | 96.48 | 96.48 | 104.4 | half-clear fringe | - |
| `cap.bumper.cap.webp` | top | 14 | 81 | 229 | 0.3537 | 13.21 | 9.34 | 141.7 | alike | - |
| `cap.bumper.cap.webp` | right | 8 | 39 | 89 | 0.4382 | 14.71 | 16.78 | 132.2 | alike | - |
| `cap.dpad.cap.webp` | left | 5 | 21 | 99 | 0.2121 | 15.9 | 17.63 | 198.7 | alike | F011 (S between K 18) |
| `cap.small.cap.webp` | top | 12 | 106 | 211 | 0.5024 | 12.49 | 8.94 | 142.7 | alike | - |
| `card.frame.cosmetic.frame_2.webp` | left | 8 | 61 | 173 | 0.3526 | 18.49 | 21.09 | 132.1 | alike | - |
| `card.frame.cosmetic.frame_3.webp` | top | 6 | 20 | 105 | 0.1905 | 1.02 | 1.02 | 134.8 | alike | - |
| `card.frame.cosmetic.frame_4.webp` | top | 8 | 47 | 104 | 0.4519 | 0.0 | 0.0 | 133.8 | alike | - |
| `card.frame.cosmetic.frame_5.webp` | top | 3 | 54 | 128 | 0.4219 | 34.66 | 32.11 | 151.4 | alike | - |
| `card.frame.cosmetic.frame_5.webp` | right | 9 | 73 | 133 | 0.5489 | 25.1 | 25.71 | 231.1 | alike | F020 (S between K 53) |
| `card.frame.cosmetic.frame_6.webp` | top | 3 | 57 | 153 | 0.3725 | 40.44 | 48.74 | 231.5 | alike | - |
| `card.frame.cosmetic.frame_6.webp` | left | 6 | 81 | 170 | 0.4765 | 20.18 | 20.18 | 170.0 | alike | - |
| `card.frame.evolved.frame.webp` | top | 3 | 7 | 12 | 0.5833 | 82.02 | 114.17 | 255.0 | alike | - |
| `card.frame.gold.frame.webp` | bottom | 5 | 14 | 695 | 0.0201 | 3.68 | 3.68 | 129.1 | alike | - |
| `chip.selected.webp` | top | 79 | 451 | 1079 | 0.418 | 100.75 | 104.39 | 127.9 | half-clear fringe | F025 (S between K 376) |
| `field.text.field.webp` | top | 31 | 129 | 896 | 0.144 | 24.87 | 24.5 | 133.1 | alike | - |
| `field.text.field.webp` | right | 4 | 14 | 302 | 0.0464 | 5.34 | 5.34 | 137.0 | alike | - |
| `key.square.cap.webp` | left | 15 | 151 | 258 | 0.5853 | 7.94 | 8.17 | 135.0 | alike | - |
| `key.wide.cap.webp` | top | 35 | 190 | 871 | 0.2181 | 7.26 | 7.25 | 132.7 | alike | - |
| `panel.frame.frame.webp` | top | 8 | 97 | 181 | 0.5359 | 18.21 | 22.56 | 136.4 | alike | - |
| `panel.frame.frame.webp` | right | 4 | 30 | 175 | 0.1714 | 27.55 | 22.08 | 234.7 | alike | F037 (S between K 30) |
| `panel.parchment.frame.frame.webp` | left | 14 | 155 | 720 | 0.2153 | 7.04 | 6.64 | 132.0 | alike | - |
| `path.dash.travelled.webp` | left | 3 | 9 | 34 | 0.2647 | 8.1 | 7.26 | 191.3 | alike | F039 (S between K 2) |
| `pips.dot_empty.png` | top | 4 | 11 | 28 | 0.3929 | 225.93 | 225.93 | 1.0 | half-clear fringe | - |
| `pips.dot_empty.png` | bottom | 3 | 6 | 19 | 0.3158 | 0.0 | 150.32 | 1.0 | half-clear fringe | - |
| `plaque.land.plaque.webp` | top | 5 | 13 | 1458 | 0.0089 | 104.34 | 104.34 | 115.7 | half-clear fringe | - |
| `plaque.land.plaque.webp` | left | 12 | 81 | 145 | 0.5586 | 15.16 | 15.16 | 132.2 | alike | - |
| `plate.row.row.webp` | left | 22 | 160 | 288 | 0.5556 | 26.8 | 26.8 | 253.0 | alike | F042 (S between K 127) |
| `redraw/banner.red.banner.png` | top | 6 | 16 | 56 | 0.2857 | 29.85 | 128.42 | 101.6 | half-clear fringe | - |
| `redraw/bar.boss.track.track.png` | bottom | 71 | 494 | 1978 | 0.2497 | 35.96 | 35.96 | 130.2 | alike | - |
| `redraw/bar.groove.track.track.png` | right | 3 | 5 | 9 | 0.5556 | 170.54 | 191.78 | 72.2 | half-clear fringe | - |
| `redraw/button.disabled.plate.png` | top | 61 | 161 | 1997 | 0.0806 | 110.62 | 133.23 | 249.1 | alike | F046 (S between K 157) |
| `redraw/button.iron.normal.png` | left | 4 | 55 | 103 | 0.534 | 20.29 | 49.19 | 242.2 | alike | F049,F050 (S between K 38) |
| `redraw/card.frame.cosmetic.frame_1.png` | left | 4 | 48 | 202 | 0.2376 | 33.18 | 113.32 | 219.1 | dark on bright | - |
| `redraw/card.frame.cosmetic.frame_1.png` | right | 4 | 48 | 202 | 0.2376 | 16.1 | 54.26 | 227.1 | alike | - |
| `redraw/card.frame.cosmetic.frame_2.png` | top | 4 | 50 | 204 | 0.2451 | 113.0 | 150.49 | 235.5 | alike | - |
| `redraw/card.frame.cosmetic.frame_2.png` | bottom | 4 | 52 | 204 | 0.2549 | 7.49 | 26.88 | 180.0 | alike | - |
| `redraw/card.frame.cosmetic.frame_3_t2.png` | right | 9 | 44 | 75 | 0.5867 | 44.64 | 50.24 | 223.2 | alike | F055 (S between K 40) |
| `redraw/card.frame.cosmetic.frame_4_t2.png` | left | 5 | 9 | 59 | 0.1525 | 65.69 | 63.81 | 221.3 | alike | F056 (S between K 6) |
| `redraw/card.frame.cosmetic.frame_5_t2.png` | right | 5 | 18 | 1050 | 0.0171 | 79.39 | 79.39 | 183.4 | alike | F064 (S between K 16) |
| `redraw/card.frame.evolved.frame_t6.webp` | left | 4 | 5 | 13 | 0.3846 | 82.26 | 114.11 | 212.8 | alike | - |
| `redraw/card.frame.gold.frame.png` | top | 85 | 265 | 1173 | 0.2259 | 18.21 | 54.96 | 251.9 | alike | F069 (S between K 261) |
| `redraw/icon.book.png` | bottom | 4 | 31 | 95 | 0.3263 | 12.4 | 46.3 | 152.1 | alike | - |
| `redraw/icon.crown.crown_t1.png` | top | 3 | 4 | 8 | 0.5 | 153.29 | 226.72 | 73.8 | half-clear fringe | - |
| `redraw/icon.crown.crown_t1.png` | left | 4 | 8 | 14 | 0.5714 | 157.62 | 165.15 | 62.5 | half-clear fringe | - |
| `redraw/icon.crown.crown_t4.png` | left | 4 | 8 | 14 | 0.5714 | 88.0 | 115.68 | 76.2 | half-clear fringe | - |
| `redraw/icon.pause.png` | left | 4 | 13 | 76 | 0.1711 | 20.68 | 31.38 | 73.8 | half-clear fringe | - |
| `redraw/icon.settings_tile.bell.png` | bottom | 3 | 15 | 44 | 0.3409 | 15.88 | 14.91 | 103.2 | half-clear fringe | - |
| `redraw/icon.stat.shield.png` | top | 3 | 6 | 21 | 0.2857 | 50.07 | 166.9 | 80.0 | half-clear fringe | - |
| `redraw/icon.stat.sun_ring.png` | bottom | 3 | 4 | 7 | 0.5714 | 100.05 | 147.32 | 50.0 | half-clear fringe | - |
| `redraw/panel.parchment.ornament.corner.png` | left | 3 | 5 | 11 | 0.4545 | 70.38 | 71.82 | 33.2 | half-clear fringe | - |
| `redraw/pennant.victory.pennant.png` | top | 38 | 284 | 530 | 0.5358 | 43.21 | 84.87 | 78.0 | half-clear fringe | F082 (S between K 226) |
| `redraw/plaque.land.plaque.png` | top | 16 | 93 | 1858 | 0.0501 | 33.52 | 133.6 | 254.8 | dark on bright | F083 (S between K 90) |
| `redraw/plinth.turning_t2.webp` | top | 13 | 42 | 329 | 0.1277 | 112.41 | 133.61 | 204.1 | alike | F092 (S between K 27) |
| `redraw/plinth.turning_t3.webp` | top | 4 | 8 | 301 | 0.0266 | 163.12 | 163.12 | 151.5 | alike | F096 (S between K 1) |
| `redraw/tab.selected.png` | bottom | 3 | 104 | 342 | 0.3041 | 9.56 | 14.86 | 104.7 | half-clear fringe | - |
| `ribbon.caption.ribbon.webp` | top | 30 | 89 | 1243 | 0.0716 | 67.2 | 67.2 | 132.9 | alike | - |
| `ribbon.caption.ribbon.webp` | right | 14 | 128 | 242 | 0.5289 | 16.3 | 16.3 | 171.8 | alike | F101 (S between K 80) |
| `stepper.plate.plate.webp` | top | 59 | 251 | 1995 | 0.1258 | 84.63 | 84.63 | 110.2 | half-clear fringe | - |
| `tab.unselected.webp` | left | 4 | 11 | 104 | 0.1058 | 7.76 | 7.76 | 133.0 | alike | - |

## Caught second lines in, for information only (MEASURED)

| picture | side | runs | solid px | next line solid px | ratio | mean luma, line | mean luma, next inward | mean alpha, line | class | Mend 2 "S between K" flag |
|---|---|---|---|---|---|---|---|---|---|---|
| `node.current.webp` | top | 4 | 40 | 80 | 0.5 | 46.43 | 94.43 | 244.7 | dark on bright | F034 (S between K 14) |
| `pips.dot_empty.png` | bottom | 4 | 19 | 39 | 0.4872 | 158.41 | 20.92 | 1.4 | half-clear fringe | - |
| `pips.dot_empty.png` | right | 5 | 8 | 21 | 0.381 | 19.06 | 97.09 | 1.0 | half-clear fringe | - |
| `pips.dot_filled.png` | top | 3 | 10 | 26 | 0.3846 | 225.93 | 225.93 | 1.0 | half-clear fringe | - |
| `pips.dot_filled.png` | right | 3 | 3 | 28 | 0.1071 | 76.24 | 37.97 | 1.0 | half-clear fringe | - |
| `redraw/banner.red.banner.png` | top | 7 | 56 | 450 | 0.1244 | 40.09 | 139.11 | 53.6 | half-clear fringe | - |
| `redraw/card.frame.cosmetic.frame_5_t2.png` | top | 3 | 74 | 203 | 0.3645 | 152.0 | 157.3 | 251.1 | alike | F058 (S between K 74) |
| `redraw/card.frame.cosmetic.frame_5_t2.png` | left | 3 | 82 | 1057 | 0.0776 | 99.12 | 99.05 | 255.0 | alike | F061 (S between K 82) |
| `redraw/icon.pause.png` | right | 4 | 18 | 72 | 0.25 | 21.89 | 81.29 | 136.4 | dark on bright | - |
| `redraw/icon.stat.crossed_swords.png` | left | 7 | 10 | 18 | 0.5556 | 159.21 | 178.48 | 115.1 | half-clear fringe | - |
| `redraw/panel.parchment.ornament.corner.png` | top | 3 | 5 | 18 | 0.2778 | 87.09 | 93.16 | 101.4 | half-clear fringe | - |
| `redraw/panel.parchment.ornament.corner.png` | left | 4 | 11 | 31 | 0.3548 | 68.79 | 52.72 | 36.5 | half-clear fringe | - |
| `redraw/tab.selected.png` | bottom | 30 | 342 | 610 | 0.5607 | 9.56 | 18.54 | 225.2 | alike | F100 (S between K 342) |

## Views (not landed)

- /dev/shm/pab_edge1/: `line_8x <picture> <side> - WxH.png` for each caught outer line (66): the outer line and the 2nd and 3rd in, at 8x, nearest, on dark (20, 18, 16) and parchment (214, 196, 160), in strips of 240 px; `piece_1to1 <picture> - WxH.jpg` for each caught piece (54): the piece at 1:1 on dark and on parchment, a red bar outside the caught side(s). In names, "/" is written "__". The 1:1 views are JPEG quality 88 to fit /dev/shm (MEASURED free after: about 0.65 MB); pieces wider than 1,972 px are cut into a left and a right half, stacked, still 1:1. List: edge1_views.txt.

## Files

- EDGE-LINES.tsv (caught outer lines, then caught second lines), EDGE-LINES-ALL.tsv (all 2,064 lines read), EDGE-LINES-SOLID-READINGS.tsv, edge1.json, edge1.py (sha256 `b7c3debf2f18c6535f3568dc0824b3756083385669cb5185153595441fb5e28c`), edge1b.py, edge1_views.py, mkedge_md.py, edge1_views.txt, SHA256SUMS.
