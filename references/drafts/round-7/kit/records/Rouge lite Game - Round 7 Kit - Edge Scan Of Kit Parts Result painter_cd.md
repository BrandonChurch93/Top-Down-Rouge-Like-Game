# PCD-REDRAW-32: DUSK KNIGHT kit-edge tint scan

2026-12-01 17:29:26 MST (TZ=America/Boise, clock read). MEASURED on root’s staged Landing 13 kit images. No pictures were edited. A visible tint line is not proof of its export history, and no look is approved here.

## Rule and proof before judgment

Decoded PNG and WebP through Pillow to straight 8-bit RGBA, with the same alpha rule for both. RGB inputs without an alpha channel become A=255. In decoded channel units, the magenta candidate rule is A>0, R−G≥40 and B−G≥30; the green rule is A>0, G−R≥40 and G−B≥30. Opaque means A=255; medians are channel-wise, unweighted, over hits only (including alpha). Span is [first, last] inclusive, zero-based x for rows and y for columns. Longest is the maximum consecutive hit run, not the span. For eye review, a line/key pair flags on at least 8 hits total or at least 3 consecutive hits. Smaller counts and single pixels are still in the TSV, not called clean or reviewed by eye. The two requested root examples were also rerun under A>0, R−G≥40, B−G≥20, even where already flagged.

| Control | STATED by Planner or root | MEASURED strict hits / opaque | MEASURED strict median RGBA; span; longest | MEASURED loose hits / opaque |
|---|---|---:|---|---:|
| Iron top, 1500×156 | Planner 1,172 described as opaque; root 1,213 | 1173 / 1151 | 130,53,96,255; 26,1472; 80 | 1213 / 1190 |
| Small gold left, 1278×192 | Planner about 30; root 31 | 26 / 17 | 170.5,49,86,255; 29,154; 11 | 31 / 20 |
| Iron left, supplemental | root 38 | 11 / 9 | 65,6,39,255; 28,99; 3 | 38 / 35 |
| Small gold bottom, supplemental | root 49 | 47 / 18 | 100,12,51,253; 33,1249; 8 | 49 / 18 |

Clean control: `references/kit/parts/bar.boss.dread.band.webp` (689×188). Zero hits for both keys across all 16 lines. The first proposed control was too short for the fixture; the fixture now requires at least 36 px in both dimensions and zero baseline hits. No original file was modified.

Eight in-memory plants: for each of four sides and each key, one 1 px-wide strip planted away from the corners with 24 visible pixels (12 at A=255 and 12 at A=127) plus one matching RGB pixel at A=0. Dull plant RGB: magenta (132,54,98), green (49,109,43). PNG and lossless WebP were both read back for every plant: 16/16 matched alpha and all visible RGBA exactly; each returned 24/12 with an unbroken run of 24, median A=191, x=332–355 for top/bottom and y=82–105 for left/right, no hit on the A=0 pixel, and no other line/key hit. This verifies equivalent treatment, not that old lossy WebPs necessarily encode the same RGB as a pre-WebP source.

## Full scan and eye review

All staged paths, byte counts, SHA-256 and MD5 matched the manifest. 257 decoded pictures total 44,815,556 B. Every picture contributed four lines at each of depths 0, 1, 2 and 3 (4,112 TSV rows). The same physical line can yield two key tests or a separate loose check; totals below count physical lines once.

| Folder under references/kit | Pictures | Line positions scanned | Outer flagged | Inner flagged | Flagged total | Key line | Piece colour | Cannot tell |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| parts | 87 | 1392 | 36 | 19 | 55 | 30 | 0 | 25 |
| parts/redraw | 170 | 2720 | 26 | 29 | 55 | 46 | 2 | 7 |
| Total | 257 | 4112 | 62 | 48 | 110 | 76 | 2 | 32 |

113 review records for 110 flagged physical line positions, on 63 pictures. Key-colour lines on 42 pictures; uncertain lines on 23 pictures (a picture can be in both). I read each review record beside a full-piece thumbnail and whole-line hit map at up to four selected nearest-neighbour 8× windows (both ends, a dense window, and the median hit location where distinct). “Key line” means a visually distinct magenta or green strip/fringe at the outline, not necessarily unbroken. “Piece colour” means the tint is part of the depicted piece. “Cannot tell” means the few/faint candidates cannot be distinguished from the edge paint or antialiasing in the available render.

The two supplementary loose records (F050/F052) are not new lines beyond F049/F051: both show broken dark magenta outside their bevels. The original named lines are F047/F053.

## Exact results, including own-colour and unresolved lines

| ID | Path on main | Side + depth | Tint | Hits | Opaque | Median RGBA | Inclusive span | Longest | Eye sort and read |
|---|---|---|---|---:|---:|---|---|---:|---|
| F001 | `references/kit/parts/banner.danger.banner.webp` | top +0 | green | 816 | 804 | 77,169,0,255 | 9,1476 | 16 | key line: Broken green strip above the gold rim, across the red banner. |
| F002 | `references/kit/parts/bar.boss.notch.notch.webp` | left +1 | magenta | 7 | 4 | 131,19,76,255 | 83,111 | 5 | cannot tell: Small pink patches on the curved gold notch end; too short to separate from edge shading. |
| F003 | `references/kit/parts/bar.xp.track.track.webp` | top +1 | magenta | 14 | 12 | 76,35.5,70.5,255 | 66,750 | 3 | key line: Purple strip outside the gray upper bevel, including the shoulder. |
| F004 | `references/kit/parts/button.iconbox.normal.webp` | top +0 | magenta | 14 | 0 | 78,34,66,147 | 64,234 | 3 | key line: Dull magenta strip outside the bright icon-box bevel. |
| F005 | `references/kit/parts/button.iconbox.normal.webp` | top +1 | magenta | 11 | 10 | 77,34,66,255 | 64,233 | 2 | key line: Same outside magenta strip, still visible on the next row. |
| F006 | `references/kit/parts/button.iron.normal.webp` | top +0 | magenta | 38 | 37 | 54.5,6.5,38,255 | 50,1618 | 4 | key line: Short separated magenta runs above the old iron button's dark rim. |
| F007 | `references/kit/parts/button.iron.normal.webp` | left +0 | magenta | 20 | 20 | 63,12,46,255 | 52,118 | 11 | key line: Magenta fragments outside the old iron button's vertical rim. |
| F008 | `references/kit/parts/cap.bumper.cap.webp` | top +0 | magenta | 5 | 3 | 151,22,109,255 | 264,283 | 3 | cannot tell: Tiny pink flecks on the outer bumper-cap border, not a clear separate line. |
| F009 | `references/kit/parts/cap.bumper.cap.webp` | left +0 | magenta | 4 | 4 | 42.5,0.5,63,255 | 127,130 | 4 | cannot tell: Four violet pixels on the bumper's dark side rim. |
| F010 | `references/kit/parts/cap.bumper.cap.webp` | left +1 | magenta | 3 | 1 | 44,2,69,203 | 98,100 | 3 | cannot tell: Three violet pixels at the rounded bumper shoulder. |
| F011 | `references/kit/parts/cap.dpad.cap.webp` | left +0 | magenta | 69 | 61 | 52,6,77,255 | 121,207 | 22 | key line: Violet strip outside the left D-pad rim; multiple stretches. |
| F012 | `references/kit/parts/cap.round.cap.webp` | top +1 | magenta | 3 | 3 | 103,33,71,255 | 164,166 | 3 | cannot tell: Small burgundy fragments mixed into the round cap's top outline. |
| F013 | `references/kit/parts/cap.round.cap.webp` | left +0 | magenta | 3 | 2 | 78,10,110,255 | 149,151 | 3 | cannot tell: Three purple pixels at the end of the round cap's left bevel. |
| F014 | `references/kit/parts/cap.round.cap.webp` | right +2 | magenta | 3 | 2 | 53,5,93,255 | 123,125 | 3 | cannot tell: Three purple pixels at the outer right curve, no resolved strip. |
| F015 | `references/kit/parts/cap.small.cap.webp` | top +0 | magenta | 7 | 6 | 143,21,104,255 | 167,264 | 4 | cannot tell: Tiny bright pink fragments above the small cap; not a resolved separate strip. |
| F016 | `references/kit/parts/card.frame.cosmetic.frame_1.webp` | top +0 | magenta | 6 | 5 | 66,0,45,255 | 35,697 | 4 | cannot tell: Small burgundy pixels above the frame's top corners; no clear rail-length strip. |
| F017 | `references/kit/parts/card.frame.cosmetic.frame_2.webp` | right +3 | magenta | 4 | 4 | 44,2,64,255 | 94,97 | 4 | cannot tell: Tiny purple patch near the right upper ornament's bottom edge. |
| F018 | `references/kit/parts/card.frame.cosmetic.frame_5.webp` | top +0 | magenta | 4 | 2 | 127.5,27.5,94,210 | 666,669 | 4 | cannot tell: Four pinkish pixels near the old frame's gold corner shoulder. |
| F019 | `references/kit/parts/card.frame.cosmetic.frame_5.webp` | top +3 | magenta | 174 | 174 | 58,3,39,255 | 91,625 | 16 | key line: Broken purple-red seam outside the old cosmetic frame's top rail. |
| F020 | `references/kit/parts/card.frame.cosmetic.frame_5.webp` | right +0 | magenta | 55 | 51 | 82,6,55,255 | 26,674 | 21 | key line: Purple fringe outside the old cosmetic frame's right corner shoulders. |
| F021 | `references/kit/parts/card.frame.cosmetic.frame_6.webp` | top +0 | magenta | 20 | 15 | 84.5,11,58,255 | 76,647 | 6 | cannot tell: Purple-red patches touch the old frame's sloped corner tips; not clearly separate. |
| F022 | `references/kit/parts/card.frame.cosmetic.frame_6.webp` | left +3 | magenta | 14 | 14 | 44,3,65.5,255 | 252,520 | 6 | key line: Dark violet strip outside the pale gold left rail. |
| F023 | `references/kit/parts/card.frame.default.frame.webp` | bottom +0 | magenta | 10 | 10 | 59,7,41,255 | 3,106 | 5 | cannot tell: Small plum patches within the default frame's dark bottom outline. |
| F024 | `references/kit/parts/card.frame.default.frame.webp` | left +0 | magenta | 4 | 4 | 56.5,6,39,255 | 392,395 | 4 | cannot tell: Four plum pixels touching the default frame's dark outer left rail. |
| F025 | `references/kit/parts/chip.selected.webp` | top +0 | magenta | 20 | 0 | 67.5,18,48,132 | 259,1117 | 3 | key line: Broken dark pink strip above the bright selected-chip rim. |
| F026 | `references/kit/parts/chip.selected.webp` | top +1 | magenta | 97 | 96 | 65,12,45,255 | 35,1201 | 7 | key line: Selected chip's same dark pink fringe one row inside. |
| F027 | `references/kit/parts/chip.unselected.webp` | top +0 | magenta | 245 | 219 | 62,8,41,255 | 35,1210 | 11 | key line: Broken maroon-magenta strip outside the unselected chip's light rim. |
| F028 | `references/kit/parts/chip.unselected.webp` | top +1 | magenta | 5 | 3 | 121,78,112,255 | 34,1211 | 3 | key line: Same unselected-chip fringe at both shoulders one row inside. |
| F029 | `references/kit/parts/frame.ready.frame.webp` | left +0 | magenta | 3 | 2 | 44,0,71,255 | 51,53 | 3 | cannot tell: Three violet pixels at the ready frame's curved outer corner. |
| F030 | `references/kit/parts/key.square.cap.webp` | right +0 | magenta | 3 | 3 | 45,5,65,255 | 69,71 | 3 | cannot tell: Three dark violet pixels on the square key cap's outside rim. |
| F031 | `references/kit/parts/knob.round.knob.webp` | top +0 | magenta | 5 | 4 | 74,21,54,255 | 97,108 | 3 | cannot tell: Small pink/violet patches touch the top of the round gold knob. |
| F032 | `references/kit/parts/knob.round.knob.webp` | right +1 | magenta | 5 | 3 | 49,8,89,255 | 81,117 | 3 | cannot tell: Tiny violet flecks on the knob's right bevel; no resolved separate strip. |
| F033 | `references/kit/parts/node.badge.badge.webp` | left +2 | magenta | 3 | 1 | 112,12,77,224 | 102,104 | 3 | cannot tell: Three pink-purple pixels at the node badge's curved left rim. |
| F034 | `references/kit/parts/node.current.webp` | top +1 | green | 5 | 3 | 34,97,3,255 | 145,190 | 3 | key line: Green fringe outside the current node's upper gold lobes. |
| F035 | `references/kit/parts/panel.crest.crest.webp` | top +2 | green | 7 | 4 | 46,116,11,255 | 759,864 | 3 | key line: Green fringe outside the red wax crest, including its upper recess. |
| F036 | `references/kit/parts/panel.frame.frame.webp` | left +0 | magenta | 7 | 7 | 44,2,69,255 | 867,886 | 5 | key line: Purple strip outside the left frame rim near the bottom corner. |
| F037 | `references/kit/parts/panel.frame.frame.webp` | right +0 | magenta | 59 | 51 | 70,11,109,255 | 5,885 | 21 | key line: Purple strip outside the right frame's dark outline and corners. |
| F038 | `references/kit/parts/path.dash.travelled.webp` | top +0 | magenta | 50 | 36 | 71.5,0,36,255 | 108,309 | 7 | key line: Broken wine-magenta line outside the top of the gold dash. |
| F039 | `references/kit/parts/path.dash.travelled.webp` | left +0 | magenta | 12 | 8 | 46,0,74,255 | 106,119 | 8 | key line: Violet line outside the gold dash's left shoulder. |
| F040 | `references/kit/parts/pill.dark.pill.webp` | top +2 | magenta | 5 | 3 | 110,14,57,255 | 77,1263 | 3 | cannot tell: Tiny pink patches on the dark pill's upper gold shoulders. |
| F041 | `references/kit/parts/pill.dark.pill.webp` | right +3 | magenta | 3 | 1 | 67,2,99,244 | 125,127 | 3 | cannot tell: Three purple pixels at the pill's rounded right edge. |
| F042 | `references/kit/parts/plate.row.row.webp` | left +0 | magenta | 10 | 10 | 46,5,66.5,255 | 155,260 | 3 | key line: Broken violet line outside the left row-plate bevel. |
| F043 | `references/kit/parts/redraw/banner.red.banner.png` | top +2 | green | 123 | 0 | 0,85,0,3 | 152,553 | 14 | cannot tell: Green candidates at the red fabric boundary; median alpha 3 and no clearly separate visible line. |
| F044 | `references/kit/parts/redraw/bar.boss.track.track.png` | left +0 | magenta | 3 | 1 | 79,14,47,231 | 45,47 | 3 | cannot tell: Three reddish-purple pixels along the boss track's cropped gold tip. |
| F045 | `references/kit/parts/redraw/button.danger.plate_c_t1.webp` | right +0 | green | 34 | 27 | 31,92,0,255 | 71,221 | 12 | key line: Green residue outside the right danger-button rim, especially its cut corner. |
| F046 | `references/kit/parts/redraw/button.disabled.plate.png` | top +0 | magenta | 1833 | 1801 | 127,77,123,255 | 45,2034 | 122 | key line: Long broken magenta line above the disabled button's silver highlight. |
| F047 | `references/kit/parts/redraw/button.iron.normal.png` | top +0 | magenta | 1173 | 1151 | 130,53,96,255 | 26,1472 | 80 | key line: Long magenta hairline above the iron button's pale bevel; Planner's find. |
| F048 | `references/kit/parts/redraw/button.iron.normal.png` | top +3 | magenta | 4 | 0 | 86.5,10,85,8.5 | 24,1476 | 3 | key line: Small semi-transparent extensions of the same magenta fringe at both shoulders. |
| F049 | `references/kit/parts/redraw/button.iron.normal.png` | left +0 | magenta | 11 | 9 | 65,6,39,255 | 28,99 | 3 | key line: Dark broken plum on the outside of the iron left rim, separate from the brown plate. |
| F050 | `references/kit/parts/redraw/button.iron.normal.png` | left +0 | loose | 38 | 35 | 63,7,35,255 | 28,111 | 18 | key line: Same iron-left line as F049, measured with root's looser gate. |
| F051 | `references/kit/parts/redraw/button.small.gold.normal.png` | bottom +0 | magenta | 47 | 18 | 100,12,51,253 | 33,1249 | 8 | key line: Separated magenta dashes outside the lower orange-gold rim. |
| F052 | `references/kit/parts/redraw/button.small.gold.normal.png` | bottom +0 | loose | 49 | 18 | 100,12,51,252 | 33,1249 | 8 | key line: Same gold-bottom line as F051, measured with root's looser gate. |
| F053 | `references/kit/parts/redraw/button.small.gold.normal.png` | left +0 | magenta | 26 | 17 | 170.5,49,86,255 | 29,154 | 11 | key line: Pink-magenta strip and patches outside the small gold button's left bevel; Planner's find. |
| F054 | `references/kit/parts/redraw/card.frame.cosmetic.frame_3_t2.png` | left +0 | magenta | 9 | 4 | 168,31,124,159 | 19,42 | 3 | key line: Bright magenta fragments outside the upper-left gold corner. |
| F055 | `references/kit/parts/redraw/card.frame.cosmetic.frame_3_t2.png` | right +0 | magenta | 27 | 23 | 105,23,66,255 | 10,1065 | 16 | key line: Broken plum-magenta fringe outside the right gold corners. |
| F056 | `references/kit/parts/redraw/card.frame.cosmetic.frame_4_t2.png` | left +0 | magenta | 10 | 7 | 63.5,5.5,38,255 | 13,1056 | 6 | key line: Thin plum-magenta seam outside the silver left shoulders. |
| F057 | `references/kit/parts/redraw/card.frame.cosmetic.frame_5_t2.png` | top +0 | magenta | 41 | 40 | 129,12,66,255 | 15,1236 | 12 | key line: Pink-magenta edge strip at both gold top corners. |
| F058 | `references/kit/parts/redraw/card.frame.cosmetic.frame_5_t2.png` | top +1 | magenta | 14 | 3 | 124,41,87.5,175.5 | 1,1248 | 7 | key line: Pink-magenta repeats one pixel inside the top corners. |
| F059 | `references/kit/parts/redraw/card.frame.cosmetic.frame_5_t2.png` | top +2 | magenta | 588 | 529 | 129,6,43,255 | 1,1202 | 29 | key line: Broken dark pink border above the copper top rail, with magenta at corners. |
| F060 | `references/kit/parts/redraw/card.frame.cosmetic.frame_5_t2.png` | bottom +3 | magenta | 130 | 83 | 86,1,33,255 | 1,1245 | 13 | key line: Magenta strip outside the lower copper rail and at the corner wedges. |
| F061 | `references/kit/parts/redraw/card.frame.cosmetic.frame_5_t2.png` | left +1 | magenta | 23 | 14 | 102,11,43,255 | 1,1070 | 6 | key line: Magenta fringe at the left outer rail and corners. |
| F062 | `references/kit/parts/redraw/card.frame.cosmetic.frame_5_t2.png` | left +2 | magenta | 10 | 7 | 127,60,128.5,255 | 1,1070 | 6 | key line: Short fragments of the same left magenta fringe outside the gold shoulders. |
| F063 | `references/kit/parts/redraw/card.frame.cosmetic.frame_5_t2.png` | left +3 | magenta | 7 | 5 | 125,44,96,255 | 1,1070 | 5 | key line: Short magenta segments within the sampled margin at the left corner wedges. |
| F064 | `references/kit/parts/redraw/card.frame.cosmetic.frame_5_t2.png` | right +0 | magenta | 50 | 47 | 112,19,69,255 | 9,1059 | 26 | key line: Strong magenta strip at the right gold corners, beyond the bevel. |
| F065 | `references/kit/parts/redraw/card.frame.cosmetic.frame_5_t2.png` | right +1 | magenta | 7 | 4 | 69,14,51,255 | 1,518 | 3 | key line: Short magenta fragments on the next column beside the right bevel. |
| F066 | `references/kit/parts/redraw/card.frame.cosmetic.frame_5_t2.png` | right +3 | magenta | 4 | 3 | 96,36,75,255 | 1,1069 | 3 | key line: Small visible extensions of the same right magenta fringe at the corners. |
| F067 | `references/kit/parts/redraw/card.frame.evolved.frame_t6.webp` | top +0 | green | 7 | 6 | 49,115,0,255 | 135,1909 | 4 | key line: Green fringe outside the gold top points of evolved take 6. |
| F068 | `references/kit/parts/redraw/card.frame.evolved.frame_t6.webp` | left +3 | green | 3 | 1 | 38,116,6,226 | 477,479 | 3 | key line: Green fringe outside a gold point along the evolved left edge. |
| F069 | `references/kit/parts/redraw/card.frame.gold.frame.png` | top +0 | magenta | 906 | 904 | 53,1,33,255 | 13,1179 | 59 | key line: Long dark magenta strip above the gold frame's orange bevel. |
| F070 | `references/kit/parts/redraw/field.text.field_c2.png` | top +0 | magenta | 12 | 3 | 197,155.5,197.5,178 | 271,938 | 2 | key line: Pale magenta fringe distinct from the white-gray upper field rim. |
| F071 | `references/kit/parts/redraw/flourish.rule.png` | left +0 | green | 6 | 1 | 53,106.5,1,132 | 29,43 | 3 | key line: Small green fringe outside the gold flourish's end cap. |
| F072 | `references/kit/parts/redraw/frame.page.rails_t1.png` | left +0 | magenta | 7 | 7 | 50,2,34,255 | 27,33 | 7 | key line: Dark purple strip outside the page rail's left bevel. |
| F073 | `references/kit/parts/redraw/header.bar.bar.png` | top +0 | magenta | 103 | 88 | 125,81,117,255 | 107,1279 | 12 | key line: Dull purple-pink hairline above the silver/copper header bevel. |
| F074 | `references/kit/parts/redraw/icon.book.png` | bottom +2 | magenta | 9 | 0 | 127,25,102,10 | 5,83 | 7 | cannot tell: Low-alpha pixels along the book's dark lower cover outline; no separate magenta line resolved. |
| F075 | `references/kit/parts/redraw/icon.book.png` | bottom +3 | magenta | 13 | 0 | 102,0,63,15 | 31,109 | 7 | cannot tell: Low-alpha continuation along the book's lower cover and spine. |
| F076 | `references/kit/parts/redraw/icon.pause.png` | left +3 | magenta | 19 | 0 | 106,44,78,25 | 10,66 | 5 | cannot tell: Low-alpha tint along the dark outline of the first ivory Pause bar. |
| F077 | `references/kit/parts/redraw/icon.settings_tile.book.png` | right +2 | magenta | 10 | 0 | 114.5,0,229.5,4.5 | 85,117 | 4 | cannot tell: Low-alpha dark purple along the settings book's cover ornament, no separate line resolved. |
| F078 | `references/kit/parts/redraw/icon.settings_tile.book.png` | right +2 | green | 4 | 0 | 0,51,0,5 | 106,109 | 4 | cannot tell: Four faint green candidates at the dark settings book cover-to-gold boundary. |
| F079 | `references/kit/parts/redraw/icon.stat.leaf_drop.png` | top +2 | magenta | 4 | 0 | 58,0,99,17 | 25,28 | 4 | cannot tell: Low-alpha dark tint above the leaf tip; no separate magenta strip resolved. |
| F080 | `references/kit/parts/redraw/icon.stat.leaf_drop.png` | left +3 | green | 9 | 5 | 91,141,8,255 | 12,30 | 7 | piece colour: The leaf's painted green blade and contour near the upper left. |
| F081 | `references/kit/parts/redraw/icon.stat.leaf_drop.png` | right +3 | green | 4 | 0 | 92,135,10,251.5 | 3,6 | 4 | piece colour: The leaf's painted green tip on the right, not the blue drop or an outside line. |
| F082 | `references/kit/parts/redraw/pennant.victory.pennant.png` | top +0 | green | 231 | 0 | 20,68,0,63 | 160,616 | 41 | key line: Muted green fringe above the red pennant body, even though no hits are opaque. |
| F083 | `references/kit/parts/redraw/plaque.land.plaque.png` | top +0 | magenta | 183 | 183 | 68,7,40,255 | 48,1883 | 22 | key line: Broken dark magenta strip above the land plaque's light gold rail. |
| F084 | `references/kit/parts/redraw/plate.row.normal_t3.webp` | top +0 | magenta | 17 | 12 | 162,9,111,255 | 97,1950 | 4 | key line: Bright pink fragments outside the gold upper shoulder and top rim. |
| F085 | `references/kit/parts/redraw/plate.row.normal_t3.webp` | left +0 | magenta | 176 | 175 | 82,16,49,255 | 90,387 | 84 | key line: Long dark-magenta strip beyond the gold left bevel. |
| F086 | `references/kit/parts/redraw/plate.row.normal_t3.webp` | right +0 | magenta | 11 | 11 | 74,8,50,255 | 91,105 | 6 | key line: Short pink fringe outside the gold right shoulder. |
| F087 | `references/kit/parts/redraw/plinth.turning_t1.webp` | top +0 | magenta | 63 | 55 | 161,60,102,255 | 758,979 | 17 | key line: Broken pink-magenta fringe outside the plinth's rear gold lip. |
| F088 | `references/kit/parts/redraw/plinth.turning_t1.webp` | top +1 | magenta | 15 | 14 | 153,55,111,255 | 662,1030 | 10 | key line: Same fringe on the rear lip one pixel farther in. |
| F089 | `references/kit/parts/redraw/plinth.turning_t1.webp` | top +2 | magenta | 17 | 12 | 224,89,157,255 | 613,1073 | 6 | key line: Pink-magenta pixels beyond the curved rear lip, on the second inner row. |
| F090 | `references/kit/parts/redraw/plinth.turning_t1.webp` | top +3 | magenta | 16 | 13 | 176,68,122,255 | 589,1086 | 10 | key line: Same curved rear-rim fringe intersecting the third inner row. |
| F091 | `references/kit/parts/redraw/plinth.turning_t1.webp` | left +1 | magenta | 5 | 4 | 80,12,57,255 | 270,274 | 5 | key line: Short magenta stretch beyond the left sloping bronze shoulder. |
| F092 | `references/kit/parts/redraw/plinth.turning_t2.webp` | top +0 | magenta | 44 | 40 | 174,57,109,255 | 709,970 | 12 | key line: Take 2's broken pink-magenta strip on the rear gold lip. |
| F093 | `references/kit/parts/redraw/plinth.turning_t2.webp` | top +1 | magenta | 27 | 23 | 168,56,121,255 | 650,1047 | 10 | key line: Same take 2 rear-lip fringe on the first inner row. |
| F094 | `references/kit/parts/redraw/plinth.turning_t2.webp` | top +2 | magenta | 25 | 21 | 179,69,117,255 | 624,1072 | 11 | key line: Same take 2 rear-lip fringe on the second inner row. |
| F095 | `references/kit/parts/redraw/plinth.turning_t2.webp` | top +3 | magenta | 13 | 11 | 198,95,140,255 | 584,1088 | 7 | key line: Same take 2 rear-lip fringe on the third inner row. |
| F096 | `references/kit/parts/redraw/plinth.turning_t3.webp` | top +0 | magenta | 23 | 17 | 219,58,161,255 | 853,893 | 6 | key line: Bright pink patches beyond the gold rear lip of take 3. |
| F097 | `references/kit/parts/redraw/plinth.turning_t3.webp` | top +1 | magenta | 46 | 38 | 211,66,149.5,255 | 665,1046 | 11 | key line: Take 3's broad broken pink rear-lip line one row inside. |
| F098 | `references/kit/parts/redraw/plinth.turning_t3.webp` | top +2 | magenta | 21 | 19 | 214,86,159,255 | 634,1055 | 13 | key line: Take 3's pink fringe intersecting the second inner row. |
| F099 | `references/kit/parts/redraw/plinth.turning_t3.webp` | top +3 | magenta | 14 | 9 | 207.5,80,157.5,255 | 587,1083 | 7 | key line: Take 3's pink fringe intersecting the third inner row. |
| F100 | `references/kit/parts/redraw/tab.selected.png` | bottom +1 | magenta | 17 | 0 | 64,1,33,214 | 172,636 | 4 | key line: Dark purple broken fringe outside the selected tab's bottom bronze lip. |
| F101 | `references/kit/parts/ribbon.caption.ribbon.webp` | right +0 | magenta | 112 | 91 | 77,14,110,255 | 68,259 | 26 | key line: Purple strip outside the caption ribbon's dark right rim. |
| F102 | `references/kit/parts/ring.medallion.ring.webp` | right +1 | magenta | 3 | 2 | 87,11,127,255 | 453,455 | 3 | cannot tell: Three violet pixels on the medallion's dark outer curve. |
| F103 | `references/kit/parts/scroll.thumb.webp` | top +0 | magenta | 26 | 23 | 146,24,105,255 | 2,201 | 14 | key line: Bright magenta sliver outside the gold thumb's upper rim. |
| F104 | `references/kit/parts/scroll.track.webp` | top +0 | magenta | 11 | 0 | 100,57,92,160 | 2,203 | 5 | cannot tell: Diffuse low-alpha violet at the silver scroll-track border; no separate strip resolved. |
| F105 | `references/kit/parts/scroll.track.webp` | top +1 | magenta | 11 | 11 | 100,57,92,255 | 2,203 | 5 | cannot tell: Diffuse muted violet and gray in the scroll-track top rim one row inside. |
| F106 | `references/kit/parts/seal.seal.webp` | top +0 | green | 6 | 6 | 31,83.5,0,255 | 144,152 | 4 | key line: Green specks forming a short fringe outside the red seal's upper curve. |
| F107 | `references/kit/parts/seal.seal.webp` | left +0 | green | 3 | 3 | 34,92,3,255 | 143,145 | 3 | key line: Green specks along the same outside boundary of the seal at left. |
| F108 | `references/kit/parts/section.strip.gold.webp` | top +0 | magenta | 5 | 5 | 67,10,49,255 | 237,1591 | 3 | cannot tell: Five dark pink pixels mixed into the outer strip's dark edge at two points. |
| F109 | `references/kit/parts/slot.slot.webp` | top +0 | magenta | 9 | 5 | 145,19,102,255 | 119,133 | 7 | key line: Pink-magenta patch distinct from the dark metal slot's upper border. |
| F110 | `references/kit/parts/stepper.plate.plate.webp` | left +0 | magenta | 12 | 11 | 55,8,38.5,255 | 124,190 | 4 | key line: Dark magenta patches beyond the silver left stepper rim. |
| F111 | `references/kit/parts/tooltip.plate.webp` | left +0 | magenta | 7 | 7 | 58,1,39,255 | 14,20 | 7 | key line: Short wine-purple strip at the tooltip plate's outside left rim near the corner. |
| F112 | `references/kit/parts/tooltip.pointer.webp` | top +0 | magenta | 46 | 46 | 62,7,40.5,255 | 9,230 | 6 | key line: Dark pink-purple strips above the pointer's pale and gold rail. |
| F113 | `references/kit/parts/well.art.well.webp` | top +0 | magenta | 92 | 92 | 73.5,11.5,51,255 | 16,528 | 25 | key line: Broad broken magenta fringe above the pale well-art bevel. |

## Limits

UNKNOWN outside these four positions per edge: lines 4 px or farther in, key colour stored only with zero alpha, tint below the channel-difference gates, other hues, or very sparse matches below the eye-review threshold. A composited view only judges what is distinguishable at these samples and backgrounds; no check of on-screen size, loader behaviour, original cut process, or later repairs. A strongly tinted intentional detail can match the detector; the leaf result is an example.

The TSV includes every tested line, even zero-hit or below-flag lines. The accompanying JPEG shows one 8× crop beside the piece for each confirmed or unresolved physical line; the other eye sorts and duplicate loose counts remain in the table. Proof and scan can be rerun with scan_edges.py and the staged manifest; PCD32-READS.tsv is the separately recorded visual classification.
