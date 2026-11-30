# Round 6 sweep list

For Project Planner. Measuring only: nothing is drawn from this list until Project Planner writes entries for it (r6/BRIEF.md).
Method: r6/BRIEF.md (the sweep line under Order) and r6/sweep/HOWTO.md. The shape test is LR125. Touch: the drawn frame of each finger control against 48 x 48 pt. Text: the cap height of the smallest text of each kind, by game/research/round6/tools/cap_height.py, passing at cap >= 0.70 x min_pt (11 pt unless noted).
Computer pictures are keys and mouse (`touched: false`): their control sizes are listed in r6/sweep/sweep.json and not tested. Their text is tested.
All values are MEASURED by r6/tools/sweepbox6.py. Boxes are in px of the shown copy (the file, or `shown_crop` inside it). Each failing picture has its boxes drawn in r6/sweep/look/<PIC>.jpg.
Set: 184 pictures; measured 184; failing 96; passing 88.
Marked by: painter_ab (the first 97), then horse_builder_b, horse_builder_a, look_developer_a, look_developer_b, knight_builder_a and knight_builder_b (shares from r6/tools/sweephand6.py); every share was checked by painter_ab on two pictures.

## Failing pictures

| picture | device | file | failing box | box (x0, y0, x1, y1) | measured | floor |
|---|---|---|---|---|---|---|
| UI19-2 | ipad | r5/clean/UI19-2_t1.webp | Pause | [1368, 50, 1429, 111] | 43.1 x 43.1 pt | 48 x 48 pt |
|  |  |  | Chest tab | [1366, 533, 1441, 588] | 53.0 x 38.9 pt | 48 x 48 pt |
|  |  |  | READY tag | [96, 123, 138, 138] | cap 5.4 pt (type about 7.7 pt) | 11 pt type (cap 7.7 pt) |
| UI19-4 | sideways | r5/clean/UI19-4_t1.webp | Pause | [1676, 47, 1738, 107] | 28.6 x 27.7 pt | 48 x 48 pt |
|  |  |  | Chest tab | [1740, 373, 1839, 427] | 45.7 x 24.9 pt | 48 x 48 pt |
|  |  |  | READY tag | [178, 116, 221, 130] | cap 3.0 pt (type about 4.4 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | Phase 1 of 3 | [1014, 119, 1124, 147] | cap 6.9 pt (type about 9.9 pt) | 11 pt type (cap 7.7 pt) |
| UI20-1_m1 | computer | r5/clean/UI20-1_m1_t1.webp | READY tag | [98, 124, 136, 138] | cap 6.9 pt (type about 9.8 pt) | 11 pt type (cap 7.7 pt) |
| UI20-2_m1 | ipad | r5/clean/UI20-2_m1_t1.webp | Pause | [1368, 50, 1429, 111] | 43.1 x 43.1 pt | 48 x 48 pt |
|  |  |  | Chest tab | [1366, 533, 1441, 588] | 53.0 x 38.9 pt | 48 x 48 pt |
|  |  |  | READY tag | [96, 123, 137, 138] | cap 5.7 pt (type about 8.1 pt) | 11 pt type (cap 7.7 pt) |
| UI20-4_m1 | sideways | r5/clean/UI20-4_m1_t1.webp | Pause | [1676, 47, 1738, 107] | 28.6 x 27.7 pt | 48 x 48 pt |
|  |  |  | Chest tab | [1740, 373, 1839, 427] | 45.7 x 24.9 pt | 48 x 48 pt |
|  |  |  | READY tag | [178, 116, 222, 130] | cap 2.8 pt (type about 4.0 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | Level 36 | [172, 63, 262, 90] | cap 7.4 pt (type about 10.5 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | Phase 2 of 3 | [1014, 121, 1125, 148] | cap 6.9 pt (type about 9.9 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | Guarded | [876, 202, 970, 229] | cap 7.4 pt (type about 10.5 pt) | 11 pt type (cap 7.7 pt) |
| UI22-3_m1 | phone | r5/clean/UI22-3_m1_t1.webp | Skip | [33, 1677, 247, 1762] | 98.7 x 39.2 pt | 48 x 48 pt |
| UI22-3_m2 | phone | r5/clean/UI22-3_m2_t1.webp | Skip | [33, 1677, 247, 1762] | 98.7 x 39.2 pt | 48 x 48 pt |
| UI22-3_m3 | phone | r5/clean/UI22-3_m3_t1.webp | Skip | [33, 1677, 247, 1762] | 98.7 x 39.2 pt | 48 x 48 pt |
| UI22-3_m4 | phone | r5/clean/UI22-3_m4_t1.webp | Skip | [33, 1677, 247, 1762] | 98.7 x 39.2 pt | 48 x 48 pt |
| UI22-3_m5 | phone | r5/clean/UI22-3_m5_t1.webp | Collect | [64, 1675, 545, 1767] | 221.9 x 42.4 pt | 48 x 48 pt |
| UI22-3_m6 | phone | r5/clean/UI22-3_m6_t1.webp | Redraw | [27, 1679, 282, 1763] | 117.6 x 38.7 pt | 48 x 48 pt |
|  |  |  | Collect | [305, 1675, 581, 1767] | 127.3 x 42.4 pt | 48 x 48 pt |
| UI22-3_m7 | phone | r5/clean/UI22-3_m7_t1.webp | Redraw | [27, 1679, 282, 1763] | 117.6 x 38.7 pt | 48 x 48 pt |
|  |  |  | Collect | [305, 1675, 581, 1767] | 127.3 x 42.4 pt | 48 x 48 pt |
| UI22-4_m1 | sideways | r5/clean/UI22-4_m1_t1.webp | Skip | [78, 712, 306, 790] | 105.2 x 36.0 pt | 48 x 48 pt |
| UI22-4_m2 | sideways | r5/clean/UI22-4_m2_t1.webp | Skip | [78, 712, 306, 790] | 105.2 x 36.0 pt | 48 x 48 pt |
| UI22-4_m3 | sideways | r5/clean/UI22-4_m3_t1.webp | Skip | [78, 712, 306, 790] | 105.2 x 36.0 pt | 48 x 48 pt |
| UI22-4_m4 | sideways | r5/clean/UI22-4_m4_t1.webp | Skip | [78, 712, 306, 790] | 105.2 x 36.0 pt | 48 x 48 pt |
| UI22-4_m5 | sideways | r5/clean/UI22-4_m5_t1.webp | Collect | [618, 746, 1205, 820] | 270.9 x 34.2 pt | 48 x 48 pt |
|  |  |  | card name Knights Lance | [526, 434, 694, 464] | cap 6.3 pt (type about 9.0 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | stat line Rank 4 to 5 | [542, 487, 658, 515] | cap 6.6 pt (type about 9.4 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | stat line Mount speed +2.5% | [1114, 516, 1317, 544] | cap 6.0 pt (type about 8.6 pt) | 11 pt type (cap 7.7 pt) |
| UI22-4_m6 | sideways | r5/clean/UI22-4_m6_t1.webp | Redraw | [475, 743, 855, 817] | 175.4 x 34.2 pt | 48 x 48 pt |
|  |  |  | Collect | [889, 743, 1348, 820] | 211.8 x 35.5 pt | 48 x 48 pt |
|  |  |  | card name Knights Lance | [526, 434, 694, 464] | cap 6.5 pt (type about 9.2 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | stat line Rank 4 to 5 | [542, 487, 658, 515] | cap 6.6 pt (type about 9.4 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | stat line Mount speed +2.5% | [1114, 516, 1317, 544] | cap 6.0 pt (type about 8.6 pt) | 11 pt type (cap 7.7 pt) |
| UI22-4_m7 | sideways | r5/clean/UI22-4_m7_t1.webp | Redraw | [475, 743, 855, 817] | 175.4 x 34.2 pt | 48 x 48 pt |
|  |  |  | Collect | [889, 743, 1348, 820] | 211.8 x 35.5 pt | 48 x 48 pt |
|  |  |  | card name Knights Lance | [526, 434, 694, 464] | cap 6.5 pt (type about 9.2 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | stat line Rank 4 to 5 | [542, 487, 658, 515] | cap 6.9 pt (type about 9.9 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | stat line Mount speed +2.5% | [1114, 516, 1317, 544] | cap 6.0 pt (type about 8.6 pt) | 11 pt type (cap 7.7 pt) |
| UI23-2_m1 | ipad | r5/clean/UI23-2_m1_t1.webp | Pause | [1371, 53, 1429, 109] | 41.0 x 39.6 pt | 48 x 48 pt |
| UI23-2_m2 | ipad | r5/clean/UI23-2_m2_t1.webp | Pause | [1371, 53, 1429, 109] | 41.0 x 39.6 pt | 48 x 48 pt |
| UI23-2_m3 | ipad | r5/clean/UI23-2_m3_t1.webp | Pause | [1371, 53, 1429, 109] | 41.0 x 39.6 pt | 48 x 48 pt |
| UI23-3_m1 | phone | r5/clean/UI23-3_m1_t1.webp | Skip | [33, 1435, 214, 1497] | 83.5 x 28.6 pt | 48 x 48 pt |
|  |  |  | Pause | [771, 59, 835, 119] | 29.5 x 27.7 pt | 48 x 48 pt |
|  |  |  | HUD Level 21 | [73, 75, 148, 99] | cap 6.9 pt (type about 9.9 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | HUD kills 2 504 | [789, 134, 833, 156] | cap 5.1 pt (type about 7.2 pt) | 11 pt type (cap 7.7 pt) |
| UI23-3_m2 | phone | r5/clean/UI23-3_m2_t1.webp | Skip | [33, 1402, 214, 1464] | 83.5 x 28.6 pt | 48 x 48 pt |
|  |  |  | Pause | [771, 59, 835, 119] | 29.5 x 27.7 pt | 48 x 48 pt |
|  |  |  | HUD Level 21 | [73, 75, 148, 99] | cap 6.6 pt (type about 9.5 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | HUD kills 2 504 | [789, 134, 833, 156] | cap 4.9 pt (type about 7.0 pt) | 11 pt type (cap 7.7 pt) |
| UI23-3_m3 | phone | r5/clean/UI23-3_m3_t2.webp | Skip | [33, 1435, 214, 1497] | 83.5 x 28.6 pt | 48 x 48 pt |
|  |  |  | Pause | [771, 59, 835, 119] | 29.5 x 27.7 pt | 48 x 48 pt |
|  |  |  | Rank 2 to 3 | [235, 725, 376, 752] | cap 7.4 pt (type about 10.5 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | HUD Level 21 | [73, 75, 148, 99] | cap 7.1 pt (type about 10.1 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | HUD kills 2 504 | [789, 134, 833, 156] | cap 5.1 pt (type about 7.2 pt) | 11 pt type (cap 7.7 pt) |
| UI23-4_m1 | sideways | r5/clean/UI23-4_m1_t1.webp | Skip | [303, 725, 547, 798] | 112.6 x 33.7 pt | 48 x 48 pt |
|  |  |  | Pause | [1677, 50, 1734, 105] | 26.3 x 25.4 pt | 48 x 48 pt |
|  |  |  | HUD Level 21 | [175, 63, 257, 90] | cap 7.4 pt (type about 10.5 pt) | 11 pt type (cap 7.7 pt) |
| UI23-4_m2 | sideways | r5/clean/UI23-4_m2_t1.webp | Skip | [303, 725, 547, 798] | 112.6 x 33.7 pt | 48 x 48 pt |
|  |  |  | Pause | [1677, 50, 1734, 105] | 26.3 x 25.4 pt | 48 x 48 pt |
|  |  |  | HUD Level 21 | [175, 63, 257, 90] | cap 7.4 pt (type about 10.5 pt) | 11 pt type (cap 7.7 pt) |
| UI23-4_m3 | sideways | r5/clean/UI23-4_m3_t1.webp | Skip | [303, 725, 547, 798] | 112.6 x 33.7 pt | 48 x 48 pt |
|  |  |  | Pause | [1677, 50, 1734, 105] | 26.3 x 25.4 pt | 48 x 48 pt |
|  |  |  | HUD Level 21 | [175, 63, 257, 90] | cap 7.4 pt (type about 10.5 pt) | 11 pt type (cap 7.7 pt) |
| UI25-2_m1 | ipad | r5/clean/UI25-2_m1_t1.webp | Skip | [1291, 990, 1375, 1028] | 59.4 x 26.9 pt | 48 x 48 pt |
|  |  |  | Pause | [1356, 52, 1414, 106] | 41.0 x 38.2 pt | 48 x 48 pt |
| UI25-2_m2 | ipad | r5/clean/UI25-2_m2_t1.webp | Skip | [1291, 990, 1375, 1028] | 59.4 x 26.9 pt | 48 x 48 pt |
|  |  |  | Pause | [1356, 52, 1414, 106] | 41.0 x 38.2 pt | 48 x 48 pt |
| UI25-2_m3 | ipad | r5/clean/UI25-2_m3_t1.webp | Skip | [1291, 990, 1375, 1028] | 59.4 x 26.9 pt | 48 x 48 pt |
|  |  |  | Pause | [1356, 52, 1414, 106] | 41.0 x 38.2 pt | 48 x 48 pt |
| UI25-2_m4 | ipad | r5/clean/UI25-2_m4_t1.webp | Pause | [1356, 52, 1414, 106] | 41.0 x 38.2 pt | 48 x 48 pt |
| UI25-3_m2 | phone | r5/clean/UI25-3_m2_t2.webp | Skip | [686, 195, 833, 248] | 67.8 x 24.4 pt | 48 x 48 pt |
|  |  |  | Pause | [771, 59, 835, 119] | 29.5 x 27.7 pt | 48 x 48 pt |
|  |  |  | HUD Level 21 | [73, 75, 148, 99] | cap 6.9 pt (type about 9.9 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | HUD kills 2 504 | [789, 134, 833, 156] | cap 5.4 pt (type about 7.6 pt) | 11 pt type (cap 7.7 pt) |
| UI25-3_m3 | phone | r5/clean/UI25-3_m3_t2.webp | Skip | [703, 191, 833, 233] | 60.0 x 19.4 pt | 48 x 48 pt |
|  |  |  | Pause | [771, 59, 835, 119] | 29.5 x 27.7 pt | 48 x 48 pt |
|  |  |  | HUD Level 21 | [73, 75, 148, 99] | cap 7.0 pt (type about 10.0 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | HUD kills 2 504 | [789, 134, 833, 156] | cap 5.4 pt (type about 7.7 pt) | 11 pt type (cap 7.7 pt) |
| UI25-3_m4 | phone | r5/clean/UI25-3_m4_t2.webp | Continue | [178, 1408, 672, 1510] | 227.9 x 47.0 pt | 48 x 48 pt |
|  |  |  | Pause | [771, 59, 835, 119] | 29.5 x 27.7 pt | 48 x 48 pt |
|  |  |  | HUD Level 21 | [73, 75, 148, 99] | cap 7.1 pt (type about 10.1 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | HUD kills 2 504 | [789, 134, 833, 156] | cap 5.1 pt (type about 7.2 pt) | 11 pt type (cap 7.7 pt) |
| UI25-4_m1 | sideways | r5/clean/UI25-4_m1_t1.webp | Skip | [1721, 767, 1804, 807] | 38.3 x 18.5 pt | 48 x 48 pt |
|  |  |  | Pause | [1677, 50, 1738, 103] | 28.2 x 24.5 pt | 48 x 48 pt |
|  |  |  | HUD Level 21 | [175, 63, 257, 90] | cap 7.4 pt (type about 10.5 pt) | 11 pt type (cap 7.7 pt) |
| UI25-4_m2 | sideways | r5/clean/UI25-4_m2_t1.webp | Skip | [1721, 767, 1804, 807] | 38.3 x 18.5 pt | 48 x 48 pt |
|  |  |  | Pause | [1677, 50, 1738, 103] | 28.2 x 24.5 pt | 48 x 48 pt |
|  |  |  | HUD Level 21 | [175, 63, 257, 90] | cap 7.5 pt (type about 10.7 pt) | 11 pt type (cap 7.7 pt) |
| UI25-4_m3 | sideways | r5/clean/UI25-4_m3_t1.webp | Skip | [1721, 767, 1804, 807] | 38.3 x 18.5 pt | 48 x 48 pt |
|  |  |  | Pause | [1677, 50, 1738, 103] | 28.2 x 24.5 pt | 48 x 48 pt |
|  |  |  | HUD Level 21 | [175, 63, 257, 90] | cap 7.6 pt (type about 10.8 pt) | 11 pt type (cap 7.7 pt) |
| UI25-4_m4 | sideways | r5/clean/UI25-4_m4_t1.webp | Continue | [735, 760, 1109, 828] | 172.6 x 31.4 pt | 48 x 48 pt |
|  |  |  | Pause | [1677, 50, 1738, 103] | 28.2 x 24.5 pt | 48 x 48 pt |
|  |  |  | One weapon slot freed | [698, 663, 817, 704] | cap 6.5 pt (type about 9.2 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | desc line | [735, 534, 1109, 558] | cap 7.4 pt (type about 10.5 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | HUD Level 21 | [175, 63, 257, 90] | cap 7.4 pt (type about 10.5 pt) | 11 pt type (cap 7.7 pt) |
| UI26-2_m2 | ipad | r5/clean/UI26-2_m2_t1.webp | Cancel | [573, 760, 862, 819] | 204.4 x 41.7 pt | 48 x 48 pt |
| UI26-3_m2 | phone | r5/clean/UI26-3_m2_t1.webp | Save and leave | [105, 873, 745, 973] | 295.2 x 46.1 pt | 48 x 48 pt |
|  |  |  | End the run | [112, 1055, 741, 1154] | 290.1 x 45.7 pt | 48 x 48 pt |
|  |  |  | Cancel | [125, 1237, 725, 1323] | 276.8 x 39.7 pt | 48 x 48 pt |
| UI26-3_m3 | phone | r5/clean/UI26-3_m3_t1.webp | End the run | [95, 989, 758, 1084] | 305.8 x 43.8 pt | 48 x 48 pt |
|  |  |  | Cancel | [90, 1110, 762, 1210] | 310.0 x 46.1 pt | 48 x 48 pt |
| UI26-4_m2 | sideways | r5/clean/UI26-4_m2_t1.webp | Save and leave | [630, 360, 1212, 439] | 268.9 x 36.5 pt | 48 x 48 pt |
|  |  |  | End the run | [639, 497, 1205, 573] | 261.5 x 35.1 pt | 48 x 48 pt |
|  |  |  | Cancel | [777, 622, 1067, 674] | 134.0 x 24.0 pt | 48 x 48 pt |
|  |  |  | Your run is kept line | [694, 450, 1152, 474] | cap 7.6 pt (type about 10.9 pt) | 11 pt type (cap 7.7 pt) |
| UI26-4_m3 | sideways | r5/clean/UI26-4_m3_t1.webp | End the run | [584, 531, 912, 610] | 151.4 x 36.5 pt | 48 x 48 pt |
|  |  |  | Cancel | [936, 527, 1262, 613] | 150.5 x 39.7 pt | 48 x 48 pt |
| UI27-4 | sideways | r5/clean/UI27-4_t1.webp | NEXT LEVEL | [386, 703, 688, 781] | 139.4 x 36.0 pt | 48 x 48 pt |
|  |  |  | UPGRADES | [701, 708, 952, 778] | 115.8 x 32.3 pt | 48 x 48 pt |
|  |  |  | RETRY | [972, 708, 1184, 778] | 97.8 x 32.3 pt | 48 x 48 pt |
|  |  |  | MAIN MENU | [1203, 708, 1466, 778] | 121.4 x 32.3 pt | 48 x 48 pt |
|  |  |  | Already in your purse | [501, 641, 708, 662] | cap 6.9 pt (type about 9.8 pt) | 11 pt type (cap 7.7 pt) |
| UI28-3_m2 | phone | r5/clean/UI28-3_m2_t1.webp | RETRY | [90, 1512, 762, 1595] | 310.0 x 38.3 pt | 48 x 48 pt |
|  |  |  | UPGRADES | [95, 1602, 754, 1672] | 304.0 x 32.3 pt | 48 x 48 pt |
|  |  |  | MAIN MENU | [95, 1685, 754, 1756] | 304.0 x 32.8 pt | 48 x 48 pt |
|  |  |  | Already in your purse | [235, 1174, 455, 1197] | cap 7.5 pt (type about 10.7 pt) | 11 pt type (cap 7.7 pt) |
| UI28-4_m1 | sideways | r5/clean/UI28-4_m1_t1.webp | RETRY | [701, 663, 1028, 752] | 150.9 x 41.1 pt | 48 x 48 pt |
|  |  |  | UPGRADES | [1057, 669, 1395, 745] | 156.0 x 35.1 pt | 48 x 48 pt |
|  |  |  | MAIN MENU | [1424, 669, 1721, 745] | 137.1 x 35.1 pt | 48 x 48 pt |
| UI28-4_m2 | sideways | r5/clean/UI28-4_m2_t1.webp | RETRY | [701, 663, 1028, 752] | 150.9 x 41.1 pt | 48 x 48 pt |
|  |  |  | UPGRADES | [1057, 669, 1395, 745] | 156.0 x 35.1 pt | 48 x 48 pt |
|  |  |  | MAIN MENU | [1424, 669, 1721, 745] | 137.1 x 35.1 pt | 48 x 48 pt |
|  |  |  | Already in your purse | [732, 603, 960, 625] | cap 7.5 pt (type about 10.7 pt) | 11 pt type (cap 7.7 pt) |
| UI29-2_m1 | ipad | r5/clean/UI29-2_m1_t1.webp | Pause | [1368, 50, 1433, 111] | 46.0 x 43.1 pt | 48 x 48 pt |
| UI29-2_m2 | ipad | r5/clean/UI29-2_m2_t1.webp | Pause | [1368, 50, 1433, 111] | 46.0 x 43.1 pt | 48 x 48 pt |
| UI29-2_m3 | ipad | r5/clean/UI29-2_m3_t1.webp | Pause | [1368, 50, 1433, 111] | 46.0 x 43.1 pt | 48 x 48 pt |
|  |  |  | READY tag | [99, 124, 132, 136] | cap 4.2 pt (type about 6.1 pt) | 11 pt type (cap 7.7 pt) |
| UI29-3_m1 | phone | r5/clean/UI29-3_m1_t1.webp | Pause | [771, 57, 839, 119] | 31.4 x 28.6 pt | 48 x 48 pt |
|  |  |  | HUD Level 1 | [74, 75, 145, 96] | cap 7.4 pt (type about 10.5 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | HUD kills 0 | [798, 136, 814, 154] | cap 6.5 pt (type about 9.2 pt) | 11 pt type (cap 7.7 pt) |
| UI29-3_m4 | phone | r5/clean/UI29-3_m4_t2.webp | Restart | [100, 992, 752, 1092] | 300.7 x 46.1 pt | 48 x 48 pt |
|  |  |  | Cancel | [95, 1110, 758, 1203] | 305.8 x 42.9 pt | 48 x 48 pt |
| UI29-4_m1 | sideways | r5/clean/UI29-4_m1_t1.webp | Pause | [1675, 49, 1738, 108] | 29.1 x 27.2 pt | 48 x 48 pt |
|  |  |  | HUD Level 1 | [178, 65, 251, 88] | cap 7.6 pt (type about 10.9 pt) | 11 pt type (cap 7.7 pt) |
| UI29-4_m2 | sideways | r5/clean/UI29-4_m2_t1.webp | Pause | [1675, 49, 1738, 108] | 29.1 x 27.2 pt | 48 x 48 pt |
|  |  |  | HUD Level 1 | [178, 65, 251, 88] | cap 7.6 pt (type about 10.8 pt) | 11 pt type (cap 7.7 pt) |
| UI29-4_m3 | sideways | r5/clean/UI29-4_m3_t1.webp | Pause | [1673, 49, 1736, 108] | 29.1 x 27.3 pt | 48 x 48 pt |
|  |  |  | HUD Level 21 | [178, 65, 258, 88] | cap 7.4 pt (type about 10.6 pt) | 11 pt type (cap 7.7 pt) |
| UI29-4_m4 | sideways | r5/clean/UI29-4_m4_t1.webp | Restart | [556, 538, 907, 626] | 162.0 x 40.6 pt | 48 x 48 pt |
|  |  |  | Cancel | [934, 534, 1292, 629] | 165.2 x 43.8 pt | 48 x 48 pt |
| UI30-2_m2 | ipad | r5/clean/UI30-2_m2_t1.webp | Pause | [1368, 50, 1433, 111] | 46.0 x 43.1 pt | 48 x 48 pt |
|  |  |  | READY tag | [99, 125, 132, 136] | cap 5.0 pt (type about 7.1 pt) | 11 pt type (cap 7.7 pt) |
| UI30-3_m2 | phone | r5/clean/UI30-3_m2_t1.webp | Pause | [771, 57, 839, 119] | 31.4 x 28.6 pt | 48 x 48 pt |
|  |  |  | HUD Level 21 | [74, 75, 149, 96] | cap 7.1 pt (type about 10.1 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | HUD kills 2 504 | [789, 134, 828, 156] | cap 5.5 pt (type about 7.9 pt) | 11 pt type (cap 7.7 pt) |
| UI30-4_m2 | sideways | r5/clean/UI30-4_m2_t1.webp | Pause | [1675, 49, 1738, 108] | 29.1 x 27.2 pt | 48 x 48 pt |
|  |  |  | HUD Level 21 | [191, 65, 272, 88] | cap 7.4 pt (type about 10.5 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | READY tag | [181, 120, 215, 129] | cap 2.8 pt (type about 4.0 pt) | 11 pt type (cap 7.7 pt) |
| UI35-3 | phone | r5/clean/UI35-3_t2.webp crop [0, 130, 794, 1852] | BACK | [19, 16, 163, 78] | 71.3 x 30.7 pt | 48 x 48 pt |
|  |  |  | Land banner Borderland Keep | [78, 110, 376, 157] | 147.5 x 23.3 pt | 48 x 48 pt |
|  |  |  | Land banner Blackwood Weald (locked, tip open) | [83, 356, 456, 411] | 184.6 x 27.2 pt | 48 x 48 pt |
|  |  |  | Land banner Blighted Mire (locked) | [82, 561, 393, 606] | 153.9 x 22.3 pt | 48 x 48 pt |
|  |  |  | Land banner Scorched Wastes (locked) | [76, 721, 397, 771] | 158.9 x 24.7 pt | 48 x 48 pt |
|  |  |  | Land banner Frostpeak Pass (locked) | [72, 883, 385, 931] | 154.9 x 23.8 pt | 48 x 48 pt |
|  |  |  | Land banner Ashen Citadel (locked) | [79, 1049, 392, 1099] | 154.9 x 24.7 pt | 48 x 48 pt |
|  |  |  | Land banner Gloaming Glade (locked) | [82, 1218, 415, 1268] | 164.8 x 24.7 pt | 48 x 48 pt |
|  |  |  | Land banner Dawnreach Terrace (locked) | [80, 1419, 451, 1469] | 183.6 x 24.7 pt | 48 x 48 pt |
|  |  |  | Lock tip line 2 (Borderland Keep - Level 10) | [139, 476, 399, 505] | cap 7.4 pt (type about 10.6 pt) | 11 pt type (cap 7.7 pt) |
| UI42-2_m1 | ipad | r5/clean/UI42-2_m1_t1.webp | Index scroll up arrow | [723, 354, 748, 382] | 17.7 x 19.8 pt | 48 x 48 pt |
|  |  |  | Index scroll thumb | [726, 382, 746, 482] | 14.1 x 70.7 pt | 48 x 48 pt |
|  |  |  | Index scroll down arrow | [723, 928, 748, 960] | 17.7 x 22.6 pt | 48 x 48 pt |
| UI42-2_m2 | ipad | r5/clean/UI42-2_m2_t1.webp | Index scroll up arrow | [723, 354, 748, 382] | 17.7 x 19.8 pt | 48 x 48 pt |
|  |  |  | Index scroll thumb | [726, 382, 746, 482] | 14.1 x 70.7 pt | 48 x 48 pt |
|  |  |  | Index scroll down arrow | [723, 928, 748, 960] | 17.7 x 22.6 pt | 48 x 48 pt |
| UI43-3_m2 | phone | r5/clean/UI43-3_m2_t1.webp | Back | [41, 54, 141, 129] | 46.1 x 34.6 pt | 48 x 48 pt |
|  |  |  | ARMOURY tab | [30, 190, 284, 257] | 117.2 x 30.9 pt | 48 x 48 pt |
|  |  |  | BESTIARY tab | [295, 190, 547, 257] | 116.2 x 30.9 pt | 48 x 48 pt |
|  |  |  | ACHIEVEMENTS tab | [558, 190, 822, 257] | 121.8 x 30.9 pt | 48 x 48 pt |
| UI43-3_m3 | phone | r5/clean/UI43-3_m3_t1.webp | Back | [41, 54, 141, 129] | 46.1 x 34.6 pt | 48 x 48 pt |
|  |  |  | ARMOURY tab | [30, 190, 284, 257] | 117.2 x 30.9 pt | 48 x 48 pt |
|  |  |  | BESTIARY tab | [295, 190, 547, 257] | 116.2 x 30.9 pt | 48 x 48 pt |
|  |  |  | ACHIEVEMENTS tab | [558, 190, 822, 257] | 121.8 x 30.9 pt | 48 x 48 pt |
| UI43-3_m4 | phone | r5/clean/UI43-3_m4_t1.webp | Back | [41, 54, 141, 129] | 46.1 x 34.6 pt | 48 x 48 pt |
|  |  |  | ARMOURY tab | [30, 190, 284, 257] | 117.2 x 30.9 pt | 48 x 48 pt |
|  |  |  | BESTIARY tab | [295, 190, 547, 257] | 116.2 x 30.9 pt | 48 x 48 pt |
|  |  |  | ACHIEVEMENTS tab | [558, 190, 822, 257] | 121.8 x 30.9 pt | 48 x 48 pt |
| UI43-3_m5 | phone | r5/clean/UI43-3_m5_t1.webp | Back | [41, 54, 141, 129] | 46.1 x 34.6 pt | 48 x 48 pt |
|  |  |  | ARMOURY tab | [30, 190, 284, 257] | 117.2 x 30.9 pt | 48 x 48 pt |
|  |  |  | BESTIARY tab | [295, 190, 547, 257] | 116.2 x 30.9 pt | 48 x 48 pt |
|  |  |  | ACHIEVEMENTS tab | [558, 190, 822, 257] | 121.8 x 30.9 pt | 48 x 48 pt |
| UI43-3_m6 | phone | r5/clean/UI43-3_m6_t1.webp | Back | [41, 54, 141, 129] | 46.1 x 34.6 pt | 48 x 48 pt |
|  |  |  | ARMOURY tab | [30, 190, 284, 257] | 117.2 x 30.9 pt | 48 x 48 pt |
|  |  |  | BESTIARY tab | [295, 190, 547, 257] | 116.2 x 30.9 pt | 48 x 48 pt |
|  |  |  | ACHIEVEMENTS tab | [558, 190, 822, 257] | 121.8 x 30.9 pt | 48 x 48 pt |
| UI43-4_m2 | sideways | r5/clean/UI43-4_m2_t1.webp | Back | [31, 19, 146, 84] | 53.1 x 30.0 pt | 48 x 48 pt |
|  |  |  | ARMOURY tab | [745, 20, 1089, 84] | 158.8 x 29.5 pt | 48 x 48 pt |
|  |  |  | BESTIARY tab | [1095, 20, 1443, 84] | 160.6 x 29.5 pt | 48 x 48 pt |
|  |  |  | ACHIEVEMENTS tab | [1457, 20, 1819, 84] | 167.1 x 29.5 pt | 48 x 48 pt |
| UI43-4_m3 | sideways | r5/clean/UI43-4_m3_t1.webp | Back | [31, 19, 146, 84] | 53.0 x 30.0 pt | 48 x 48 pt |
|  |  |  | ARMOURY tab | [745, 20, 1089, 84] | 158.7 x 29.5 pt | 48 x 48 pt |
|  |  |  | BESTIARY tab | [1095, 20, 1443, 84] | 160.5 x 29.5 pt | 48 x 48 pt |
|  |  |  | ACHIEVEMENTS tab | [1457, 20, 1819, 84] | 167.0 x 29.5 pt | 48 x 48 pt |
| UI43-4_m4 | sideways | r5/clean/UI43-4_m4_t1.webp | Back | [31, 19, 146, 84] | 53.1 x 30.0 pt | 48 x 48 pt |
|  |  |  | ARMOURY tab | [745, 20, 1089, 84] | 158.8 x 29.5 pt | 48 x 48 pt |
|  |  |  | BESTIARY tab | [1095, 20, 1443, 84] | 160.6 x 29.5 pt | 48 x 48 pt |
|  |  |  | ACHIEVEMENTS tab | [1457, 20, 1819, 84] | 167.1 x 29.5 pt | 48 x 48 pt |
| UI43-4_m5 | sideways | r5/clean/UI43-4_m5_t1.webp | Back | [31, 19, 146, 84] | 53.1 x 30.0 pt | 48 x 48 pt |
|  |  |  | ARMOURY tab | [745, 20, 1089, 84] | 158.8 x 29.5 pt | 48 x 48 pt |
|  |  |  | BESTIARY tab | [1095, 20, 1443, 84] | 160.6 x 29.5 pt | 48 x 48 pt |
|  |  |  | ACHIEVEMENTS tab | [1457, 20, 1819, 84] | 167.1 x 29.5 pt | 48 x 48 pt |
| UI43-4_m6 | sideways | r5/clean/UI43-4_m6_t1.webp | Back | [31, 19, 146, 84] | 53.1 x 30.0 pt | 48 x 48 pt |
|  |  |  | ARMOURY tab | [745, 20, 1089, 84] | 158.8 x 29.5 pt | 48 x 48 pt |
|  |  |  | BESTIARY tab | [1095, 20, 1443, 84] | 160.6 x 29.5 pt | 48 x 48 pt |
|  |  |  | ACHIEVEMENTS tab | [1457, 20, 1819, 84] | 167.1 x 29.5 pt | 48 x 48 pt |
| UI45-4_m1 | sideways | r5/clean/UI45-4_m1_t1.webp | Cancel | [523, 478, 897, 572] | 172.6 x 43.4 pt | 48 x 48 pt |
|  |  |  | Confirm | [925, 477, 1325, 573] | 184.6 x 44.3 pt | 48 x 48 pt |
| UI46-3_m4 | phone | r5/clean/UI46-3_m4_t1.webp | back | [43, 49, 173, 146] | 60.0 x 44.7 pt | 48 x 48 pt |
| UI46-3_m5 | phone | r5/clean/UI46-3_m5_t1.webp | back arrow | [81, 180, 204, 276] | 56.7 x 44.3 pt | 48 x 48 pt |
|  |  |  | back | [80, 1581, 329, 1681] | 114.9 x 46.1 pt | 48 x 48 pt |
|  |  |  | world map | [346, 1581, 769, 1681] | 195.1 x 46.1 pt | 48 x 48 pt |
| UI46-4_m1 | sideways | r5/clean/UI46-4_m1_t1.webp | back | [55, 45, 205, 127] | 69.2 x 37.8 pt | 48 x 48 pt |
| UI46-4_m3 | sideways | r5/clean/UI46-4_m3_t1.webp | back | [55, 45, 205, 127] | 69.2 x 37.8 pt | 48 x 48 pt |
| UI46-4_m4 | sideways | r5/clean/UI46-4_m4_t1.webp | back | [33, 21, 177, 118] | 66.5 x 44.8 pt | 48 x 48 pt |
| UI46-4_m5 | sideways | r5/clean/UI46-4_m5_t1.webp | back | [425, 639, 829, 728] | 186.7 x 41.1 pt | 48 x 48 pt |
|  |  |  | world map | [881, 639, 1412, 728] | 245.3 x 41.1 pt | 48 x 48 pt |
| UI48-2_m1 | ipad | r5/clean/UI48-2_m1_t1.webp | Back | [225, 95, 415, 158] | 134.4 x 44.6 pt | 48 x 48 pt |
| UI48-2_m2 | ipad | r5/clean/UI48-2_m2_t1.webp | Back | [225, 95, 415, 158] | 134.4 x 44.6 pt | 48 x 48 pt |
| UI50-1_m1 | computer | r5/clean/UI50-1_m1_t1.webp | READY tag | [115, 209, 150, 221] | cap 7.0 pt (type about 10.0 pt) | 11 pt type (cap 7.7 pt) |
| UI50-1_m2 | computer | r5/clean/UI50-1_m2_t1.webp | READY tag | [115, 209, 150, 221] | cap 6.6 pt (type about 9.4 pt) | 11 pt type (cap 7.7 pt) |
| UI50-1_m3 | computer | r5/clean/UI50-1_m3_t1.webp | READY tag | [115, 209, 150, 221] | cap 6.6 pt (type about 9.4 pt) | 11 pt type (cap 7.7 pt) |
| UI50-2_m1 | phone | r5/clean/UI50-2_m1_t1.webp crop [0, 104, 1179, 2660] | Pause | [1073, 82, 1159, 166] | 28.7 x 28.0 pt | 48 x 48 pt |
|  |  |  | Level 21 | [100, 103, 204, 130] | cap 6.8 pt (type about 9.7 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | READY tag | [116, 188, 152, 200] | cap 2.3 pt (type about 3.3 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | 2,504 kills | [1090, 190, 1148, 216] | cap 5.7 pt (type about 8.1 pt) | 11 pt type (cap 7.7 pt) |
| UI50-2_m2 | phone | r5/clean/UI50-2_m2_t1.webp crop [0, 104, 1179, 2660] | Pause | [1073, 82, 1159, 166] | 28.7 x 28.0 pt | 48 x 48 pt |
|  |  |  | Level 21 | [100, 103, 204, 130] | cap 6.8 pt (type about 9.7 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | READY tag | [116, 188, 152, 200] | cap 2.3 pt (type about 3.3 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | 2,504 kills | [1090, 190, 1148, 216] | cap 5.7 pt (type about 8.1 pt) | 11 pt type (cap 7.7 pt) |
| UI50-2_m3 | phone | r5/clean/UI50-2_m3_t1.webp crop [0, 104, 1179, 2660] | Pause | [1073, 82, 1159, 166] | 28.7 x 28.0 pt | 48 x 48 pt |
|  |  |  | Level 21 | [100, 103, 204, 130] | cap 6.8 pt (type about 9.7 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | READY tag | [116, 188, 152, 200] | cap 2.3 pt (type about 3.3 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | 2,504 kills | [1090, 190, 1148, 216] | cap 5.7 pt (type about 8.1 pt) | 11 pt type (cap 7.7 pt) |
| UI51-1_m1 | ipad | r5/clean/UI51-1_m1_t1.webp | Pause | [1368, 48, 1433, 113] | 46.0 x 46.0 pt | 48 x 48 pt |
|  |  |  | Chest tab | [1366, 532, 1444, 589] | 55.2 x 40.3 pt | 48 x 48 pt |
|  |  |  | READY tag | [96, 124, 132, 138] | cap 5.4 pt (type about 7.7 pt) | 11 pt type (cap 7.7 pt) |
| UI51-1_m2 | ipad | r5/clean/UI51-1_m2_t1.webp | Pause | [1368, 48, 1433, 113] | 46.0 x 46.0 pt | 48 x 48 pt |
|  |  |  | Chest tab | [1366, 532, 1444, 589] | 55.2 x 40.3 pt | 48 x 48 pt |
|  |  |  | READY tag | [96, 124, 132, 138] | cap 5.0 pt (type about 7.1 pt) | 11 pt type (cap 7.7 pt) |
| UI51-3_m1 | sideways | r5/clean/UI51-3_m1_t1.webp | Pause | [1673, 46, 1737, 109] | 29.6 x 29.1 pt | 48 x 48 pt |
|  |  |  | Chest tab | [1739, 372, 1837, 431] | 45.3 x 27.3 pt | 48 x 48 pt |
|  |  |  | Level 36 | [174, 64, 260, 91] | cap 7.4 pt (type about 10.6 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | READY tag | [184, 116, 217, 132] | cap 2.8 pt (type about 4.0 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | Phase 2 of 3 tag | [1015, 123, 1126, 148] | cap 6.5 pt (type about 9.3 pt) | 11 pt type (cap 7.7 pt) |
| UI51-3_m2 | sideways | r5/clean/UI51-3_m2_t1.webp | Pause | [1673, 46, 1737, 109] | 29.5 x 29.1 pt | 48 x 48 pt |
|  |  |  | Chest tab | [1739, 372, 1837, 431] | 45.2 x 27.2 pt | 48 x 48 pt |
|  |  |  | Level 36 | [173, 63, 260, 90] | cap 7.6 pt (type about 10.8 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | READY tag | [184, 115, 218, 132] | cap 2.8 pt (type about 4.0 pt) | 11 pt type (cap 7.7 pt) |
| UI53-1_m3 | computer | r5/clean/UI53-1_m3_t1.webp | READY tag | [103, 126, 137, 141] | cap 6.7 pt (type about 9.6 pt) | 11 pt type (cap 7.7 pt) |
| UI53-2_m3 | ipad | r5/clean/UI53-2_m3_t1.webp | Pause | [1368, 48, 1434, 114] | 46.7 x 46.7 pt | 48 x 48 pt |
|  |  |  | READY tag | [100, 123, 132, 137] | cap 3.5 pt (type about 5.1 pt) | 11 pt type (cap 7.7 pt) |
| UI53-3_m3 | phone | r5/clean/UI53-3_m3_t2.webp | Pause | [771, 55, 836, 120] | 30.0 x 30.0 pt | 48 x 48 pt |
|  |  |  | Side tab at the right edge | [791, 444, 850, 528] | 27.2 x 38.7 pt | 48 x 48 pt |
|  |  |  | Level 21 | [71, 72, 150, 97] | cap 7.0 pt (type about 10.0 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | READY tag | [86, 135, 108, 145] | cap 1.8 pt (type about 2.6 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | 2,504 kills | [786, 135, 829, 156] | cap 5.1 pt (type about 7.2 pt) | 11 pt type (cap 7.7 pt) |
| UI53-4_m3 | sideways | r5/clean/UI53-4_m3_t1.webp | Pause | [1674, 46, 1737, 109] | 29.1 x 29.1 pt | 48 x 48 pt |
|  |  |  | Level 21 | [174, 63, 260, 90] | cap 7.6 pt (type about 10.8 pt) | 11 pt type (cap 7.7 pt) |
|  |  |  | READY tag | [184, 116, 217, 132] | cap 2.8 pt (type about 4.0 pt) | 11 pt type (cap 7.7 pt) |

## Not measurable (box null)

- UI30-3_m2: READY tag: no letters found in the box
- UI53-1_m3: Side tab at the right edge: frame runs off the right edge of the picture; only its left point shows (about x 1657 to 1717, y 440 to 521)
- UI53-2_m3: Side tab at the right edge: frame runs off the right edge of the picture; only its left point shows (about x 1388 to 1448, y 500 to 578)
- UI53-4_m3: Side tab at the right edge: frame runs off the right edge of the picture; its right rim is not drawn (about x 1760 to 1844, y 363 to 487 show)

## Kept pictures measured under the floor

r6/BRIEF.md, METHOD, Kept pictures: where an entry's Change does not name a control, the control is measured and written on the tile. It is not a fault and gives no retake. Flag: inherited-under-floor. Source: r6/state/kept_measured.json (painter_cd, build 11).

| tile | entry | picture (take shown) | control | measured | floor | flag |
|---|---|---|---|---|---|---|
| UI61-3 | 2 | UI61-3_m1_c_t1 | BUILD/STATS tabs and RESUME/SETTINGS/RESTART/LEAVE buttons (kept from Round 5; this entry's Change does not name them) | 35.1 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI61-4 | 1 | UI61-4_m1_t2 | BUILD/STATS tabs (kept from Round 5; this entry's Change does not name them) | 35.1 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI61-4 | 1 | UI61-4_m1_t2 | RESUME button (kept from Round 5; this entry's Change does not name it) | 38.8 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI61-4 | 1 | UI61-4_m1_t2 | SETTINGS button (kept from Round 5; this entry's Change does not name it) | 36.9 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI61-4 | 1 | UI61-4_m1_t2 | RESTART/LEAVE buttons (kept from Round 5; this entry's Change does not name them) | 36.0 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI61-4 | 2 | UI61-4_m1_c_t1 | Pause action buttons (kept from Round 5; this entry's Change does not name them) | 28.6 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI61-4 | 2 | UI61-4_m1_c_t1 | Smallest Pause caption text (kept from Round 5; this entry's Change does not name it) | 5.3 pt | 11 pt | inherited-under-floor (kept-measured, not a fault) |
| UI63-3 | 2 | UI63-3_m2_t1 | RETRY button (kept from Round 5; this entry's Change does not name it) | 44.3 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI63-3 | 2 | UI63-3_m2_t1 | UPGRADES button (kept from Round 5; this entry's Change does not name it) | 35.1 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI63-3 | 2 | UI63-3_m2_t1 | MAIN MENU button (kept from Round 5; this entry's Change does not name it) | 34.1 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI63-3 | 2 | UI63-3_m2_t1 | 'Already in your purse' text (kept from Round 5; this entry's Change does not name it) | 5.7 pt | 11 pt | inherited-under-floor (kept-measured, not a fault) |
| UI63-3 | 3 | UI63-3_m3_c_t1 | RETRY button (kept from Round 5; this entry's Change does not name it) | 43.4 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI63-3 | 3 | UI63-3_m3_c_t1 | UPGRADES button (kept from Round 5; this entry's Change does not name it) | 35.1 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI63-3 | 3 | UI63-3_m3_c_t1 | MAIN MENU button (kept from Round 5; this entry's Change does not name it) | 34.1 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI63-3 | 3 | UI63-3_m3_c_t1 | 'Already in your purse' text (kept from Round 5; this entry's Change does not name it) | 10.7 pt | 11 pt | inherited-under-floor (kept-measured, not a fault) |
| UI63-4 | 2 | UI63-4_m3_c_t1 | RETRY button (kept from Round 5; this entry's Change does not name it) | 41.5 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI63-4 | 2 | UI63-4_m3_c_t1 | UPGRADES/MAIN MENU buttons (kept from Round 5; this entry's Change does not name them) | 34.6 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI63-4 | 2 | UI63-4_m3_c_t1 | 'Already in your purse' text (kept from Round 5; this entry's Change does not name it) | 10.6 pt | 11 pt | inherited-under-floor (kept-measured, not a fault) |
| UI66-2 | 3 | UI66-2_m3_c_t1 | BUILD tab (kept from Round 5; this entry's Change does not name it) | 203.0 x 42.4 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI66-3 | 2 | UI66-3_m2_c_t1 | Collect (kept from Round 5; this entry's Change does not name it) | 213.0 x 36.0 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI66-3 | 3 | UI66-3_m3_c_t1 | BUILD tab (kept from Round 5; this entry's Change does not name it) | 142.2 x 30.9 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI66-3 | 4 | UI66-3_m4_c_t1 | NEXT LEVEL (kept from Round 5; this entry's Change does not name it) | 140.3 x 29.1 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI66-3 | 5 | UI66-3_m5_c_t1 | RETRY (kept from Round 5; this entry's Change does not name it) | 145.4 x 37.4 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI86-2 | 1 | UI86-2_m1_c_t1 | Pause button (kept from Round 5; this entry's Change does not name it) | 38.2 x 44.6 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI86-2 | 4 | UI86-2_m4_c_t1 | Pause button (kept from Round 5; this entry's Change does not name it) | 35.4 x 42.4 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI86-2 | 5 | UI86-2_m5_c_t1 | Pause button (kept from Round 5; this entry's Change does not name it) | 39.6 x 43.8 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI86-2 | 7 | UI86-2_m7_c_t1 | Pause button (kept from Round 5; this entry's Change does not name it) | 36.1 x 42.4 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI86-3 | 4 | UI86-3_m4_c_t2 | Pause button (kept from Round 5; this entry's Change does not name it) | 32.8 x 32.3 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI86-3 | 5 | UI86-3_m5_c_t2 | Pause button (kept from Round 5; this entry's Change does not name it) | 32.8 x 36.4 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI86-4 | 1 | UI86-4_m1_c_t1 | Pause button (kept from Round 5; this entry's Change does not name it) | 28.2 x 26.8 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI86-4 | 4 | UI86-4_m4_c_t1 | Pause button (kept from Round 5; this entry's Change does not name it) | 29.6 x 29.1 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI86-4 | 5 | UI86-4_m5_c_t1 | Pause button (kept from Round 5; this entry's Change does not name it) | 27.3 x 29.1 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |
| UI86-4 | 7 | UI86-4_m7_c_t1 | Pause button (kept from Round 5; this entry's Change does not name it) | 28.2 x 28.6 pt | 48 x 48 pt | inherited-under-floor (kept-measured, not a fault) |

33 records on 21 pictures, 9 tiles.
