# Rouge lite Game - Round 7 Kit - Redraw Mend 3: Row 0 Cleared On The Land Plaque (painter_ab)

Root's working picks and Project Planner's proposals; nothing here is Brandon's rule or an approval. Only Brandon approves a look. Clear is not "passed". Labels: MEASURED, STATED or UNKNOWN.

Landed by the commit that carries this file. Made by painter_ab for root (PAB-REDRAW-40, 2:25 AM MT, Wed Dec 2), by code: the tool beside this record (`Rouge lite Game - Round 7 Kit - Redraw Mend 3 Row 0 Cleared On The Land Plaque painter_ab mend3.py`, sha256 `bbf3dd4f84127107071d6cf0b1be60dac77a4fdd6e1a2ebbbd367e6762d9bda5`) clears pixels and paints nothing. No generator call. Sources were read only; the mended file is a new file.

## The ask

Project Planner, Mail 29, 2:13 AM MT, Dec 2 (STATED; r6/pp/in/mail_pp_dec2_0213.txt, his, not Brandon's): "Row 0 holds 93 solid px in 16 broken runs, mean luma 33.5"; the piece shows "small dark dashes on the gold top rim".

Root, pick 430 (STATED; r6/kit/ROOT-PICKS-376-ON.md): "the 93 px left in row 0 are cleared, nothing is painted, the size stays 1927 by 681". The cause, MEASURED in the record of the second mend (landing 16): line F083, K 1,730, P 33, S 93, cleared 1,763 against the scan's 183, S between K 90.

## The rule, in numbers

- On row 0 only of `redraw/plaque.land.plaque.png`, every px of alpha > 0 is cleared to (0, 0, 0, 0). Alpha-0 px are unchanged. Nothing is painted. Size, mode and name unchanged. PNG is written as PNG.
- Classes on the line are Mend 2's (magenta key; given for the record, not used to choose): K alpha > 0 and (B - G >= 10, or B - G >= -5 with R - G >= 60); P alpha > 0, not K, inside a K run (gap 3 px or less) and more than 30 RGB from the px next inward; S the rest with alpha > 0; Z alpha 0.
- Check, proved before it judged: "row 0 holds no px of alpha over 0, and 0 px differ in rows 1 to 680" (against the landed file).

## The check proved (MEASURED)

| case | row 0 px alpha > 0 | px differing in rows 1 to 680 | result | wanted |
|---|---|---|---|---|
| landed file | 93 | 0 | fail | must fail half 1, 93 px |
| made-up copy, 1 px changed in row 5 | 0 | 1 | fail | must fail half 2 |
| made-up good copy | 0 | 0 | pass | must pass |
| the mended file, decoded | 0 | 0 | pass | pass |

## Per picture (MEASURED)

| picture | format, size | rule | lines | cleared | px differing outside the line | px left on the line |
|---|---|---|---|---|---|---|
| `redraw/plaque.land.plaque.png` | PNG 1927x681, RGBA | Mend 3 (row 0, alpha > 0) | 1 | 93 | 0 | 0 |

## Bytes before and after (MEASURED)

| picture | state | bytes | md5 | sha256 |
|---|---|---|---|---|
| `redraw/plaque.land.plaque.png` | before (as landed in 16) | 699,894 | `fab11ea7d9a8b62f393653df04def817` | `3753e3b7278de523d41bc53cd42e414482dece6aa625ad11b338d0b22bd09c88` |
| `redraw/plaque.land.plaque.png` | after | 699,643 | `b82349cfc02c30ef3873de3237f61510` | `41c361a3127f6fc35588d858ed9925bc1a2848862b090889fb946b779f7bbe43` |

- SHA-256 of the mended file's decoded RGBA bytes (1927 x 681 x 4, row by row): `304b2183f997a56849025972b7f631aa7bdf83e8ac5d50860e6da7f804d8ea8a` (before: `6cbdedafd7d6f89699b72ad30babdcc52294ebb92213dfb3cd6880984d3b570a`).
- The file before Mend 2 (for the views only, not written): 701,910 B, sha256 `971cfa35b307b1e6388ea53ed306b1fa57f9cdf80de7029b55b736d58351e1ab`; its row 0 held 1,856 px of alpha over 0.

## Per line (MEASURED)

| picture | ids | position | key | rule | K | P | S | Z | cleared | cleared K / P / S | at alpha 255 / below | runs | mean luma of the cleared px | differ outside |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `redraw/plaque.land.plaque.png` | F083 | top 0 (y 0) | magenta (Mend 2's) | Mend 3 | 0 | 0 | 93 | 1834 | 93 | 0 / 0 / 93 | 92 / 1 | 16 | 33.52 | 0 |

- Row 1 holds 1,858 px of alpha over 0 (MEASURED; unchanged).
- Runs cleared (x from, x to): 38-45; 295-298; 300-304; 724-730; 734-737; 744-755; 863-867; 1106-1115; 1121-1132; 1136-1139; 1313-1318; 1418-1421; 1497-1500; 1505-1508; 1848-1848; 1888-1890.

## Each cleared pixel before the mend (MEASURED)

| x | R | G | B | A | class |
|---|---|---|---|---|---|
| 38 | 90 | 25 | 16 | 255 | S |
| 39 | 82 | 24 | 17 | 255 | S |
| 40 | 83 | 28 | 27 | 255 | S |
| 41 | 83 | 27 | 30 | 255 | S |
| 42 | 81 | 26 | 30 | 255 | S |
| 43 | 78 | 25 | 29 | 255 | S |
| 44 | 76 | 24 | 28 | 255 | S |
| 45 | 75 | 21 | 28 | 255 | S |
| 295 | 76 | 19 | 26 | 255 | S |
| 296 | 77 | 19 | 26 | 255 | S |
| 297 | 75 | 20 | 28 | 255 | S |
| 298 | 75 | 19 | 28 | 255 | S |
| 300 | 75 | 17 | 26 | 255 | S |
| 301 | 75 | 17 | 25 | 255 | S |
| 302 | 73 | 17 | 24 | 255 | S |
| 303 | 73 | 17 | 24 | 255 | S |
| 304 | 72 | 16 | 24 | 255 | S |
| 724 | 62 | 13 | 21 | 255 | S |
| 725 | 62 | 13 | 21 | 255 | S |
| 726 | 63 | 12 | 21 | 255 | S |
| 727 | 64 | 13 | 20 | 255 | S |
| 728 | 64 | 13 | 21 | 255 | S |
| 729 | 65 | 14 | 21 | 255 | S |
| 730 | 65 | 14 | 22 | 255 | S |
| 734 | 65 | 14 | 23 | 255 | S |
| 735 | 65 | 14 | 20 | 255 | S |
| 736 | 63 | 15 | 20 | 255 | S |
| 737 | 63 | 14 | 20 | 255 | S |
| 744 | 67 | 13 | 21 | 255 | S |
| 745 | 68 | 13 | 20 | 255 | S |
| 746 | 68 | 14 | 23 | 255 | S |
| 747 | 67 | 15 | 24 | 255 | S |
| 748 | 67 | 16 | 24 | 255 | S |
| 749 | 67 | 17 | 24 | 255 | S |
| 750 | 68 | 18 | 25 | 255 | S |
| 751 | 68 | 19 | 22 | 255 | S |
| 752 | 68 | 19 | 20 | 255 | S |
| 753 | 68 | 20 | 20 | 255 | S |
| 754 | 70 | 19 | 21 | 255 | S |
| 755 | 70 | 19 | 26 | 255 | S |
| 863 | 75 | 20 | 28 | 255 | S |
| 864 | 72 | 19 | 26 | 255 | S |
| 865 | 70 | 18 | 24 | 255 | S |
| 866 | 67 | 16 | 23 | 255 | S |
| 867 | 64 | 15 | 23 | 255 | S |
| 1106 | 67 | 16 | 23 | 255 | S |
| 1107 | 66 | 15 | 22 | 255 | S |
| 1108 | 63 | 15 | 22 | 255 | S |
| 1109 | 62 | 14 | 22 | 255 | S |
| 1110 | 61 | 14 | 21 | 255 | S |
| 1111 | 63 | 13 | 21 | 255 | S |
| 1112 | 65 | 14 | 21 | 255 | S |
| 1113 | 66 | 13 | 21 | 255 | S |
| 1114 | 65 | 13 | 21 | 255 | S |
| 1115 | 66 | 13 | 22 | 255 | S |
| 1121 | 73 | 16 | 22 | 255 | S |
| 1122 | 71 | 15 | 21 | 255 | S |
| 1123 | 70 | 15 | 22 | 255 | S |
| 1124 | 64 | 15 | 22 | 255 | S |
| 1125 | 59 | 16 | 20 | 255 | S |
| 1126 | 57 | 15 | 20 | 255 | S |
| 1127 | 57 | 15 | 21 | 255 | S |
| 1128 | 58 | 16 | 20 | 255 | S |
| 1129 | 60 | 15 | 20 | 255 | S |
| 1130 | 60 | 17 | 21 | 255 | S |
| 1131 | 61 | 17 | 21 | 255 | S |
| 1132 | 63 | 15 | 24 | 255 | S |
| 1136 | 68 | 14 | 22 | 255 | S |
| 1137 | 66 | 14 | 20 | 255 | S |
| 1138 | 65 | 14 | 20 | 255 | S |
| 1139 | 65 | 14 | 21 | 255 | S |
| 1313 | 67 | 16 | 22 | 255 | S |
| 1314 | 67 | 16 | 20 | 255 | S |
| 1315 | 67 | 16 | 19 | 255 | S |
| 1316 | 67 | 16 | 20 | 255 | S |
| 1317 | 67 | 16 | 22 | 255 | S |
| 1318 | 67 | 15 | 24 | 255 | S |
| 1418 | 76 | 18 | 24 | 255 | S |
| 1419 | 74 | 18 | 23 | 255 | S |
| 1420 | 73 | 17 | 23 | 255 | S |
| 1421 | 73 | 17 | 26 | 255 | S |
| 1497 | 63 | 13 | 22 | 255 | S |
| 1498 | 65 | 13 | 22 | 255 | S |
| 1499 | 65 | 14 | 22 | 255 | S |
| 1500 | 65 | 14 | 22 | 255 | S |
| 1505 | 64 | 15 | 21 | 255 | S |
| 1506 | 64 | 15 | 20 | 255 | S |
| 1507 | 65 | 14 | 21 | 255 | S |
| 1508 | 66 | 14 | 22 | 255 | S |
| 1848 | 143 | 112 | 46 | 255 | S |
| 1888 | 58 | 5 | 11 | 255 | S |
| 1889 | 65 | 11 | 11 | 255 | S |
| 1890 | 88 | 52 | 1 | 235 | S |

## Proof sheet

- `Rouge lite Game - Round 7 Kit Redraw Mend 3 Land Plaque Top 12 Rows Before Mend 2 As Landed And After 8x Sheet 1 - 1928x3112.png`: the top 12 rows at 8x on a parchment ground (214, 196, 160), in strips of 240 px; in each strip, before Mend 2, as landed, after Mend 3. Made by code; a view, not a judgement.

## Not done here

- No look is judged. Whether the top wants a dark line painted back is a question of look, for a painter's take and Brandon's eye, and is not opened (pick 430). Take and bin unchanged (R3.18 take 3, not judged); the cutter's readings are not taken again (pick 377).
