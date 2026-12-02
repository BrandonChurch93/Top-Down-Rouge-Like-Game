# honest_paint_6: Board C6 (seventh order, part B)

Written Nov 30, 2026, 4:57 PM MST. By code only; no picture generator; nothing pushed; no repo tool edited.
Labels: MEASURED = I ran it or looked; STATED = a file says so; UNKNOWN = not found out.

## What was asked (STATED, lead/g23/ORDER-7-builder.md, part B; RULING-BOARDS-6.md)
Ladders of the Bolt track's faint stretch at the first frame (nothing lit) and at half way with W1 (2 px dark
surround round the lit stretch), at one to one and at half size, on all eight lands.

## Files
| File | What |
|---|---|
| boardC6.py | builds everything; imports boardC5, boards3, hp4 and edits none of them |
| boardC6_run.log | the run's output: proofs, table, board facts |
| boardC6_first_frame.png (2688 x 2722) | first frame, cells 660 x 300 at one to one |
| boardC6_first_frame_half_size.png (1344 x 1361) | the same board, exact 2 x 2 average |
| boardC6_half_way.png, boardC6_half_way_half_size.png | tip at half way, W1 |
| boardC6_table.csv, numbers.json (key boardC6) | every measure |

Run from the builder folder: `nice python3 honest_paint_6/boardC6.py > honest_paint_6/boardC6_run.log` (about 1.5 min).
Rows: LA1, LA2, LA3, LA6, LA7, LA4, LA5, LA8. Columns: the ladder, lowest at the left; (BD6) marks the strength in force.
Cell origins x = 12 + j * 668, y = 84 + i * 332; label strip 24 px.

## Proofs (MEASURED, run log)
- Contrast ratio: white on black 21.0; #FF9EB5 on #240812 9.66; must-fail without linearising 7.04.
- Flat floor dummy, read by hand: faint less wash 9.73; surround to faint 5.53; lit less faint 17.52 against the
  measure's 17.51. Must-fails with the masks slid: 1.47 and 1.0.
- First frame cell: 0 px from boards3.bolt_cell's cell. Board C3's track proof and Board C5's W1 step proof run again.
- Cells at matching strengths: 0 px from Board C4's files and from Board C5's W1 column (14 cells).
  Must-fail, LA1 0.42 against 0.34: 10,795 and 5,242 px differ.
- Half-size boards equal the 2 x 2 average of the full boards (asserted).

## Measures (MEASURED; one to one, half size in brackets)
Columns: faint less wash L* at the first frame, with its ratio to the wash's own spread | lit colour less unlit
track | half way, lit less faint | contrast surround to faint | step surround to faint.

| Land, strength | faint less wash, ratio | lit less unlit | lit less faint | contrast | step |
|---|---|---|---|---|---|
| LA1 0.34 BD6 | +7.96, 1.47 | 14.47 | 14.95 | 5.91 (2.47) | 54.53 (25.89) |
| LA1 0.42 | +9.71, 1.79 | 12.72 | 13.14 | 6.29 (2.57) | 56.40 |
| LA1 0.50 | +11.49, 2.12 | 10.94 | 11.31 | 6.70 (2.68) | 58.32 (28.53) |
| LA2 0.24 BD6 | +10.46, 1.76 | 27.48 | 26.37 | 3.86 (1.78) | 42.24 (16.59) |
| LA2 0.36 | +14.96, 2.52 | 22.97 | 22.05 | 4.54 (2.01) | 46.82 |
| LA2 0.43 | +17.56, 2.96 | 20.38 | 19.56 | 4.97 (2.15) | 49.45 |
| LA2 0.50 | +20.14, 3.40 | 17.80 | 17.09 | 5.44 (2.30) | 52.08 (23.78) |
| LA3 0.30 BD6 | +11.08, 1.70 | 25.40 | 25.49 | 4.34 (1.95) | 45.61 |
| LA3 0.36 | +13.35, 2.05 | 23.14 | 23.21 | 4.69 (2.07) | 47.80 |
| LA3 0.43 | +15.96, 2.46 | 20.52 | 20.59 | 5.12 (2.21) | 50.31 |
| LA3 0.50 | +18.56, 2.86 | 17.92 | 17.98 | 5.57 (2.35) | 52.83 (24.48) |
| LA6 0.22 BD6 | +7.97, 1.87 | 27.94 | 28.52 | 3.64 (1.73) | 40.67 (16.01) |
| LA6 0.36 | +13.19, 3.09 | 22.72 | 23.19 | 4.43 (2.01) | 46.19 |
| LA6 0.43 | +15.75, 3.69 | 20.16 | 20.57 | 4.87 (2.15) | 48.89 |
| LA6 0.50 | +18.30, 4.29 | 17.60 | 17.97 | 5.34 (2.30) | 51.57 (23.78) |
| LA7 0.28 BD6 | +10.78, 1.95 | 24.75 | 24.75 | 4.46 (1.98) | 46.34 |
| LA7 0.36 | +13.58, 2.45 | 21.95 | 21.94 | 4.90 (2.13) | 49.04 |
| LA7 0.43 | +16.04, 2.90 | 19.49 | 19.49 | 5.31 (2.26) | 51.39 |
| LA7 0.50 | +18.47, 3.33 | 17.06 | 17.06 | 5.75 (2.39) | 53.72 (24.94) |
| LA4 0.50 BD6 | +6.23, 1.90 | 6.58 | 6.63 | 8.29 (3.08) | 65.07 (33.38) |
| LA4 0.65 | +8.19, 2.50 | 4.62 | 4.66 | 8.68 (3.18) | 66.58 |
| LA5 0.50 BD6 | +6.74, 1.07 | 8.11 | 8.58 | 7.46 (2.87) | 61.69 (30.85) |
| LA5 0.65 | +9.17, 1.46 | 5.68 | 6.00 | 8.08 (3.02) | 64.22 |
| LA8 0.50 BD6 | +7.08, 2.05 | 7.35 | 7.83 | 7.39 (2.84) | 61.40 (30.53) |
| LA8 0.65 | +9.27, 2.69 | 5.16 | 5.49 | 8.02 (3.00) | 64.02 |

Wash spread (sd of L*): LA1 5.43, LA2 5.93, LA3 6.50, LA6 4.27, LA7 5.54, LA4 3.28, LA5 6.30, LA8 3.45.
Lit to surround contrast 9.66 everywhere at one to one, 3.5 to 4.6 at half size. At half size the surround is a
blend (0.56 of a reduced pixel on average). The full table, with every half-size figure, is boardC6_table.csv.

## What I saw (MEASURED by looking: both half-size boards in two crops each, every cell at 1:1)
Ugly first.
- LA5 at 0.50 is doubtful at half size: the track is found, but the snow's mottling crosses it. Found at once at 0.65.
- Pale lands (LA4, LA5, LA8): the unlit track is close to the lit colour in lightness. At the first frame, with no
  lit stretch in view, LA4 at 0.65 could be taken for a lit one; only the missing dark surround and the weaker
  colour say unlit.
- LA3: pale grass streaks inside the lane compete with the track below 0.43.
- Half size blends the 2 px surround to a thin grey line.
- The board title's second line runs the whole width of the board; not clipped.

Lowest strength at which I find the track at once, half size, first frame:
LA1 0.42, LA2 0.36, LA3 0.43, LA6 0.36, LA7 0.43, LA4 0.50, LA5 0.65, LA8 0.50.
At 0.50 on the dark lands the unlit track is a translucent paler band with no dark edge: not taken for lit.
At half way the lit stretch reads as the lit one in every cell, 0.50 and 0.65 included; the dark surround closes the tip.
At 1:1 the track is clear at 0.43 and 0.50 on every land; nothing clipped; the cross sits on the track's start.

Limit: "looked" means crops opened in this session's picture viewer, not a phone in a hand.

## Ruled (STATED, lead/g23/RULING-BOARDS-7.md, BD9)
`bolt_track_ghost_strength` 0.50 on LA1, LA2, LA3, LA4, LA6, LA7, LA8 and 0.65 on LA5. The board is not rebuilt for its
title line.

## Order 8, part A: Brandon's third picture, "the warning line of a shot" (added Nov 30, 2026, 5:15 PM MST)

| File | What |
|---|---|
| brandon_bolt_line.py | builds the page; imports boardC6, boardC5, brandon_overlap and edits none |
| brandon_bolt_line_run.log | the run's output |
| brandon_bolt_line.jpg (1318 x 1350, JPEG quality 93, 4:4:4) | the picture |
| numbers.json, key brandon_bolt_line | foot check, cells, window, page layout |

Run from the builder folder: `nice python3 honest_paint_6/brandon_bolt_line.py > honest_paint_6/brandon_bolt_line_run.log`
(22 s, no browser). It also writes a lossless twin to /tmp for looking. Note: boardC6.py rewrites numbers.json with its
own key only; run this script after it.

Page (MEASURED): head y 0-143; rows 144-346, 363-715, 732-934, 951-1176; rules at 347, 716, 935, 1177; foot 1193-1349.
17 text lines, none cut, none under a picture, none on each other or on a rule; least spare 33 px (the foot's first line).
Phone-size cells 330 x 150 at x 169 and 819; row 2's windows 640 x 300 at x 14 and 664.
Left: the lit stretch with its 2 px dark surround (W1). Right: the same painter with the surround off (W0).
Rows 1 and 2: LA5 at 0.65. Row 3: LA2 at 0.50. Row 4: the first frame, LA5 at 0.65 and LA2 at 0.50. Tip at half way.

### Proofs (MEASURED, run log)
- `cell()` in the script is boardC5.cell5 / boardC6.first_cell step for step with the cross and the rider on separate
  switches. With both on: 0 px from those painters (six cells); 0 px from Board C6's files at one to one and at half size
  (W1 and first frame, both lands); W0 and W1 at Board C5's strengths 0 px from boardC5_half_way.png (four cells).
  Must-fails: 1,116, 5,242, 10,795 and 5,302 px.
- The page's cells leave out the boards' cross (arm 9, drawn before reduction): 185 px at one to one, 57 at half size,
  all inside the cross's own box, 0 on the rider. The page draws one small cross (arm 5, 13 x 13) after any reduction.
  At half size the small cross would cover the board's cross wholly; at one to one it would leave 80 px of it showing.
- Each of the eight pictures on the page: 0 px from its cell before the crosses; must-fail against another cell 546 to
  1,832 px.
- Left against right, rows 1 to 3: they differ in the surround's own 1,116 px and nowhere else (0 px outside it). Of
  those, 60 lie on the track (round the tip) and 1,056 on the wash beside the lit stretch, inside the band; 0 outside
  the band, 0 under the rider. Half size: 546 px differ, each holding surround px. So "only inside the track" is not
  literally true; "only the edge's own pixels" is. Must-fail (W1 against the first frame): 5,678 px outside the surround.
- Row 2's window: columns 10 to 649 of the cell's 660. Cut: 10 columns of floor at each side; 0 px of the band, the
  track or the rider. Holds the cross (x 79 in the window), the tip (330) and the track's far end (571).
- Words: none of the way names, land codes, board names or setting names.

### The foot's second line, checked against Board C5's table (MEASURED)
Ratios of the zones' mean L*, the lead's way (STATED, RULING-BOARDS-6.md, BD7: core 2.05 to 2.30, surround 7.39 to 8.28,
white 1.34).
- W2's core against the faint stretch, pale lands: 2.05, 2.28, 2.30 with the core's own L* 96.04; 2.04, 2.27, 2.28 with
  the middle-third zone's 95.78.
- W1's surround against the faint stretch: 8.29, 7.45, 7.39 (the lead's 8.28, 7.46, 7.39).
- White over #A6E9FF and #FFD6C2: 1.34 and 1.34; over #FF9EB5 1.94. Must-fail, white over black: 21.0.
- At the strength the page shows on snow (0.65): core 2.09, surround 8.07.
Agreement within 0.01 (0.02 with the zone's L*). The line prints no number and is true.

### What I saw (the lossless twin in four crops at 1:1, and the JPEG's first row)
Ugly first.
- Row 3: on dark ground the tip is found in both cells; the row shows little difference between chosen and not chosen.
- Row 4: the unlit path on snow looks nearly bright.
- The phone-size cells are small in their 640 px columns.
- The foot's second line: its break is set after "does," (the plain wrap broke after "cannot").
- Row 1, right: the tip is hard to find, which is the point. Row 1 and 2, left: found at once.
- Nothing clipped; all 17 lines legible; the small cross sits at the track's start in every cell.

### Runs
First run through the lead's slot script (waited 315 s; it then ran about 10 s by the clock, not timed). The rerun for the foot's break (22 s, no browser)
ran with `nice` outside the slot; the slot script's own line 7 says light jobs need no slot (STATED, lead/g2/slot.sh).
The rerun changed 0 px above the foot.

### Order 9: the head's two lines (Nov 30, 2026, 5:19 PM MST)
The two lines under the title are now the lead's, exactly (STATED, lead/g23/ORDER-9-builder.md): "A regular enemy's shot
gets no line. An elite's, a giant's, a boss's or a lord's shot gets this one." and "It shows the whole path at once. The
bright part runs out from the shooter; when it reaches the far end, the shot flies."
MEASURED: against the earlier file (decoded JPEG) 0 px differ from y 144 down; rows 48 to 95 differ (34,304 px, the
must-fail). Size 1318 x 1350 and every row's y range unchanged. The two lines are 807 and 1,007 px wide of 1,290; 17 lines,
none cut or under a picture; least spare 33 px. Head opened at 1:1 from the JPEG: both lines legible, nothing clipped.
