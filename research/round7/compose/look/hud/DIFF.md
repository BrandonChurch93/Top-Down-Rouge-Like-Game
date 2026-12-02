# HUD (UI56): the look, reference against composed

HUD writer, Tue Dec 1, 2026, 3:05 AM MT, changed 3:34 AM for P2C-46, 4:21 AM for P2C-58 and the
count's style, 10:22 AM for the closing (the counts, the library's slot, the stand-ins' place), 1:17 PM for Part B's first half and 4:09 PM for its second half (the pictures made again, the K rows struck, the final counts). 7:48 PM and 8:57 PM for pass 2 (rounds 1 and 2). Written again for the build to P2C-23, P2C-39, P2C-46 and P2C-58. Labels: MEASURED,
STATED, UNKNOWN, PROPOSAL. Letters: R a ruling says so. F a floor cannot be held otherwise. C the plan corrects
the painting's content. K the kit lacks the piece. B to be rebuilt to the reference. S a STAND-IN.

The build: `dk/hud.py` to SHARED L2 as amended by P2-15, P2C-23, P2C-39, P2C-46 and P2C-58, with S5, N2, P2-1, P2-8, P2-30,
P2-38, P2-44, hud 9, correction 14 (a), on the library's second stamp (2:29 AM) and the compose tool's release 2 (3:35 AM). Pictures: Text size 100%, four
shapes, 16 moments, rendered 2:49 to 4:17 AM. Nothing in the HUD's own rows changes at 125% and 150%, so no
picture there.

## Pass 2 (added 7:48 PM MT; it governs where an older section below differs)

The build: `dk/hud.py` md5 c3d29f99b118908fa65e4a1278c2bc73 and `screens/hud.py` md5 cc4887c3663e7513f06a8ec58c1a854c on the library's twenty-second stamp (7:28 PM MT) and compose tool release 4, `compose.py` md5 49ac4d01ed32acf64c3f671e9a49bcfd (both STATED by their builders). Since pass 1: the slot is the kit's `slot.hud` (kit load 2), a final form's slot is `slot.hud.final` (kit load 3, the one line `final=rank is None`), the boss's name stands on `plate.boss_name` (the boss writer's). No box of the HUD's own pieces moved.

Round 1, the farm's 58 pictures at 150% from the tree of 7:06 PM MT (load 2, stamp 21), opened by me on 28 sheets at 7:35 to 7:38 PM MT (`sheet_whole_*`, `sheet_top_*`, `sheet_stick_*`, `sheet_marks_*`, each `_t150`; no longer here: round 2's sheets took their names, and the `_t125` and `_t150` sheets were deleted at 2:19 AM MT, Dec 2, each the same file as its `_t100` sheet):

- The slot is a dark square with a thin pale rim; the empty slots read as slots, the art and the rank marks sit as before, and the `READY` frame and star lie on it as before. T8 of the Trim table no longer stands in.
- The boss's name plate carries a gold stud at each end. `Castellan Vane` stands on one line and touches neither the clock nor the kills pill; `Dread Gold-Thief on a Sand Strider` takes two lines between the studs on the four shapes.
- The final form in weapon slot 3 of `hud_longest_values` is still in the ordinary slot in this round (the tree is older than kit load 3). Round 2 shows the gold rim first.
- No plate with a gap, no word on another's, no word cut by an edge. No fault seen, no cure.

Round 2, the farm's whole set at 100%, 125% and 150% from the snapshot of 8:10:00 PM MT (release 4, stamp 22, `dk/hud.py` md5 c3d29f99b118908fa65e4a1278c2bc73), opened by me at 8:38 to 8:54 PM MT on 29 sheets at 100% (each `_t100`); the pictures at 125% and 150% are the pictures at 100% pixel for pixel (MEASURED, `RULES.md` point 64):

- The gold rim of the final form is drawn: weapon slot 3 of `hud_longest_values`, the four shapes (`final_slot_t100.jpg`). It reads against the ordinary slots beside it.
- The Dread frame on the boss's bar (the boss writer's) reads; the two-line name stands clear of the clock and the kills pill on the four shapes.
- One fault, mine, on the `READY` slot of every picture (row A8): the kit's frame does not fill its canvas, so the frame stood left and low on the slot and its right rail cut the fifth rank mark (`ready_slot_t100.jpg`). It stood so since the kit switch and I did not see it before. Cured in `dk/hud.py` at 8:51 PM MT (md5 6d62a16fe6400e6eaff029d5aed5d534): the frame's body is centred on the slot. One look, `hud_ready_mark_upright_phone` at 100%, 8:52 PM MT: the five marks are whole, the frame even (`ready_cure_upright.jpg`, round 2 left, the cure right). The piece carries its own small four-pointed star. By the lead's word of 9:12 PM MT the five-pointed star stays at its size and is laid on the piece's star so that it hides it whole (`dk/hud.py` md5 0211f71bdfe2d38cfd1d6b8b16e68cbd, counted and looked at 9:17 PM MT: no tip shows; `ready_cure_upright.jpg` shows this build on the right). The star now sits on the frame's corner and its right point touches the next slot's corner rim (`RULES.md` point 64).
- No plate with a gap, no word on another's, no word cut by an edge. No other fault seen.

Round 3, the farm's whole set at 100%, 125% and 150% from the snapshot of 1:09:12 AM MT, Dec 2 (release 5, stamp 23B, `dk/hud.py` md5 0211f71bdfe2d38cfd1d6b8b16e68cbd), opened by me at 1:55 to 2:16 AM MT on sheets under `/tmp` (deleted when read); 58 PASS, 0 MISS at each size, and the pictures at 125% and 150% are the pictures at 100% pixel for pixel (MEASURED, `RULES.md` point 66):

- Round 2's cure holds on the four shapes: the `READY` frame stands even on its slot, the five rank marks are whole, the five-pointed star sits on the frame's corner.
- `Guarded` and the phase tag stand in one row on the upright phone (`hud_ready_mark`); round 2 had two rows. The boss writer's.
- One fault, mine, on the upright phone's `READY` slot (all 16 upright pictures): a dark tick about 1 px by 6 px left of the star's top point, the rim of the piece's own star; on the computer a pale 1 px line there. The cause is the tool's: the browser draws a picture's box on whole points, so a frame laid on a half point is drawn up to 0.6 pt aside. Cured in `dk/hud.py` at 2:14 AM MT (md5 604c09234ec3ac2d18e8500fecb0b9d9): frame and star lie on whole points, reckoned from the slot as drawn. One look, `hud_ready_mark` on the four shapes, 2:16 AM MT: no rim shows.
- One fault more, of the same cause, seen on the sideways phone: the gaps between the slots are drawn 3, 2, 3, 2, 3 pt where 2.5 is laid (the iPad's 3 and 4 where 3.5 is laid, reckoned). By the lead's word of 2:57 AM MT the plan lays what a browser draws: the slot gaps are whole points since 2:59 AM MT (2 pt on the sideways phone, 4 pt on the iPad; `dk/hud.py` md5 07dd23a6a263f718ff87218ea592490c; `RULES.md` point 67). Not looked at before round 4: the farm's picture is the look.
- No plate with a gap, no word on another's, no word cut by an edge. No other fault seen.

Round 4 (the last drawing round: release 6, stamp 24b, the text tools' round 4 pair; snapshot 5:48:58 AM MT, Dec 2). Against round 3: the `READY` frame and star stand on whole points reckoned from the slot as drawn, and the dark tick by the star's top point on the upright phone is gone (seen on the four shapes); the gaps between slots are whole on the sideways phone (2 pt) and the iPad (4 pt); the rank marks and the slot's art stand on whole points (the library's stamp 24), the art in the 44 pt slot 36 pt; `slot.hud.final` is the draft take of 440 by 440 px. Drawn by the farm: 58 PASS, 0 MISS at 100%, 125% and 150% (MEASURED 6:28 AM MT); the pictures at 125% and 150% are those at 100% pixel for pixel. Read 7:03 AM MT: three known items, in `RULES.md` under `## Known items` and its point 69 (the health numerals on the end stud on the upright phone; the rank marks lapping on the sideways phone and the iPad; the rank marks on the slot's rim on the computer). None is cured: nothing is built after the snapshot.

## Part B, second half (added 4:09 PM MT; it governs where an older line below differs)

The build: `dk/hud.py` (md5 8345044d3155345352366d85a1d12ef6) and `screens/hud.py` (md5
9677d7072584d19c5f85b641edbd073f) on the library's nineteenth stamp (Dec 1, 3:13 PM MT) and `compose.py` md5
65ad40b9c014647fb16023cd5e74392a. Since the first half: a pin on every top-level piece but the field's group,
`over_field` on every layout, one final form in weapon slot 3 of `hud_longest_values` (P2C-166 (b), (e)).
After the pictures, at 4:33 PM MT, the experience bar's fill lost its `box` key (the tool gives it the same
box; see `RULES.md`, Moments and counts); `dk/hud.py` is md5 2c78ac345e71cb0dc8efc3b3e6fbe8c4 since then.

Counts, MEASURED, one run through the slot, ended 3:55 PM MT (`PASS at the three text sizes: exit 0`):

| Text size | Layouts | PASS | MISS | Stops | Tool |
| --- | --- | --- | --- | --- | --- |
| 100% | 58 | 58 | 0 | 0 | exit 0 |
| 125% | 58 | 58 | 0 | 0 | exit 0 |
| 150% | 58 | 58 | 0 | 0 | exit 0 |

Pictures: all 58 at 100% are made again, 3:18 to 3:29 PM MT, from this one build; no older picture is left.
Each of the 116 pictures at 125% and 150% is the picture at 100%, pixel for pixel (MEASURED 4:00 PM MT), so no
sheet is made at a larger size.

Opened by me, 3:36 to 3:46 PM MT: four sheets of every moment whole (one a shape), seventeen sheets of the top
of every picture at about full size, nine crops at full size and five of the fifteen sheets below. What I saw:

- T1: the pale star reads on the seal where no count shows; `+9` and `+2` read on the blank wax.
- T2: the level plate is the kit's angled plate; it joins the health bar with no gap on the four shapes.
- T3, T4: the two tracks carry their gold rim and pointed tips.
- T6: the sparks stand each side of the clock on the three wide shapes, gold, four-pointed, with a tail.
- T7: gold and kills stand in the plain pill; the coin and the skull read at 0.75 of the pill's height.
- T10: the Pause box is the kit's eight-sided gold frame with cream bars. The painting's box is squarer and its
  rim heavier: the kit's piece, no letter of mine.
- T11: the chest marker is the pointed gold-rimmed plate with the chest, its point to the edge, inside the box.
- T8: the slots are still flat iron (`slot` stands in for `slot.hud`).
- The final form in weapon slot 3 of `hud_longest_values`: its own icon, no rank marks, no frame. The icon is
  dark green on the dark slot and is the weakest thing in the pictures, most on the upright phone's 24 pt slot.
- None of these: a plate with a gap, a word on another's, a tag on a tag, an ornament behind a letter, a darker
  square under an icon, a word cut by an edge, a piece pushed out of view.
- The window views (36 pictures, 4:47 to 4:51 PM MT, all opened by me): every pinned piece stands where its pin
  says, inside the safe box, on no other piece; the experience bar's fill lengthens with the bar. On the
  upright shape's 750 by 832 window the stand-in field is scaled 1.908 and its hit number `164` touches the
  clock in the two stick moments: the field's, no pin's. `RULES.md`, Arrangement, has the numbers.
- The tool's NOTE, not mine to cure: `icon.gate` on the boss writer's gate tile in `hud_boss_deepest` reads 2.21
  to 2.91 to 1 against the field (LR496).

## Part B, first half (added 1:17 PM MT; no picture is made in it)

The module is rebuilt on the kit as loaded at 11:50 AM MT: `plate.level` under the level line, the plain pill
(`pill.dark.plain`) under gold and kills with the icons as high as its inside (0.75: 16, 27, 39), the blank wax
seal with the pale star where no count shows, the health track's left point under the plate's body, the sparks
at the piece's own proportion (24 by 12, 40.5 by 20, 55.5 by 27.5), the chest's marker as `marker.chest`.
MEASURED 1:17 PM MT: tool exit 0, fit check PASS, `--longest` 0 misses in 58 files at 100, 125 and 150%.
Every picture and sheet on disk, and every line below on what a picture shows, is of the builds before the
switch. The K rows the new pieces end are struck in the second half, when the pictures are made and seen;
`RULES.md`, Stand-ins, already says which pieces have landed.

## Counts

MEASURED 10:16 AM (the library as last stamped 10:08 AM, with the slot and its rank marks drawn by
`w.slot(..., rank=, hud=True)`; the 3,994 drawn pieces of the 58 layouts did not change by it, MEASURED
10:11 AM; the same result as at 4:19 AM after P2C-58), `make.py hud --text-scale <size> --no-render`, then `dk.measure --fit-layout --longest` on the
58 layout files:

| Text size | Tool | Fit check | Fit check with `--longest` |
| --- | --- | --- | --- |
| 100% | exit 0 | PASS, 0 | 0 misses in 58 files |
| 125% | exit 0 | PASS, 0 | 0 misses in 58 files |
| 150% | exit 0 | PASS, 0 | 0 misses in 58 files |

Pictures, MEASURED: 58 of 58 are on disk, each with the tool's PASS on its own line. Every run ended with tool
exit 0 but the iPad's first at 2:59 AM (exit 2: 13 pictures passed, then the browser crashed under load,
`Target crashed`; the lost picture passed at 3:33 AM). They come from three builds:
- 11, the build as it stands, rendered 4:13 to 4:17 AM: `hud_longest_values` and `hud_levelups_waiting` on the
  four shapes, `hud_lord_fight` on the three wide shapes. They show the painted fills of the two bars, the
  outlined health numerals (P2C-58) and the outlined count on the seal.
- 4, the P2C-46 build, rendered 3:31 to 3:33 AM: `hud_wave` on the three wide shapes and
  `hud_touch_stick_fixed_ipad`. Boxes as they stand; the older fills, bare health numerals.
- 43, the P2C-39 build, rendered 2:49 to 3:01 AM: the other 14 of the upright phone (boxes as they stand) and
  the other 29 of the wide shapes (the smaller coin and skull, the shorter gap after them, and on the iPad and
  the computer the level line in `small`). The older fills, bare health numerals.
The 47 older pictures are made again in the last pass (the lead's line of 3:38 AM). All 58 layout files are
the build as it stands.

Contrast, MEASURED in the renders of 4:13 to 4:17 AM (the tool reads an outlined letter against its outline,
#0c0906):
- Health numerals, `hud_clock_outline`: phones 16.16 to 1 at `200 / 200` and 16.31 at `79 / 100` (asked 4.5);
  iPad 15.99 and 16.15, computer 15.77 and 16.03 (asked 3.0). Bare on the new red they read 4.22 on the phones
  (MEASURED by the evolve, lessons and chest writers), which is why P2C-58 outlines them.
- The count on the seal, `hud_count_outline`: 12.69 to 1 on the four shapes.

## Sheets (reference left or top, composed right or bottom, one scale)

All in `out/hud/look/`. All fifteen were made again at 3:43 to 3:44 PM MT from the pictures of 3:18 to 3:29 PM MT, under the same names (`hud_lord_row_upright_phone.jpg`: the painted band, `hud_lord_fight`, `hud_longest_values`); I opened five of them then. The lines after this one are of the sheets before. Made 4:17 AM from the build as it stood, and opened by me then: the four
`hud_longest_values`, the three wide `hud_lord_fight`, and `hud_lord_row_upright_phone` (its middle band, the
typical values, is the 2:53 AM picture: older fill, bare numerals; its lowest band is new). Made 3:33 AM: the
three wide `hud_wave`. Made 2:53 AM: the other four upright sheets. I opened all fifteen.

| Sheet | Reference (Round 6 clean) | Why this reference |
| --- | --- | --- |
| `hud_lord_row_upright_phone.jpg` | `UI56-1 take 2` | the level row at 2.4 px per pt: painted, typical values, longest values |
| `hud_lord_fight_upright_phone.jpg` | `UI56-1 take 2` | the moment's own reference |
| `hud_longest_values_upright_phone.jpg` | `UI56-1 take 2` | the lord fight with `Level 99`, `200 / 200`, `99,999`, `99,999`, `+9` |
| `hud_ready_mark_upright_phone.jpg` | `UI57-3_m1 take 2` | the moment's own reference (the lord Guarded, Phase 2 of 3) |
| `hud_wave_upright_phone.jpg` | `UI57-3_m2` | no waves reference; nearest upright HUD |
| `hud_boss_deepest_upright_phone.jpg` | `UI57-3_m3` | no Runner reference opened; the Dread's bar stands in. The P2-2 fixture |
| `hud_wave_sideways_phone.jpg` | `UI57-4_m2` | same values as fixture A |
| `hud_wave_ipad.jpg` | `UI57-2_m2` | same values as fixture A |
| `hud_wave_computer.jpg` | `UI57-1_m2` | same values as fixture A |
| `hud_lord_fight_sideways_phone.jpg` | `UI57-4_m2` | no lord reference on this shape; the Giant's bar stands in |
| `hud_lord_fight_ipad.jpg` | `UI57-2_m2` | the same |
| `hud_lord_fight_computer.jpg` | `UI57-1_m2` | the same |
| `hud_longest_values_sideways_phone.jpg` | `UI57-4_m2` | the longest values on this shape |
| `hud_longest_values_ipad.jpg` | `UI57-2_m2` | the same |
| `hud_longest_values_computer.jpg` | `UI57-1_m2` | the same |

## What stands in (S)

Two K rows of the Trim table stand since Part B's second half: T8 (`slot` for `slot.hud`) and T12 (the field). They, the boss's and the elite's edge markers and the final form's gold rim (P2C-179) are listed with what ends each in `RULES.md`, section Stand-ins. Since kit load 2 (5:30 PM MT) T8 is ended, and since kit load 3 (7:26 PM MT) the gold rim: T12 and the edge markers stand.

No S row stands. Cured 3:42 AM: S6, the count of level-ups waiting on the seal is in the tool's style
`hud_count_outline` (flat gold, dark outline; live 3:35 AM), `fine` Bold as before.

Closed by P2C-46 (a) at 3:15 AM: S3 (the level line is one line in one size on every shape; `body` Bold on the
iPad and the computer). Cured since the 1:45 AM version: S4, the longest values typed in the module (now read from `strings.longest`,
held in `strings.KEY_LONGEST`, P2C-24). Cured before it: the clock's dark plate, the typed slot, my own boss
block. The seal under the count is the kit's plain wax on every moment: see T1.

## The upright level row (P2C-23 (d), P2C-39)

MEASURED from the layout at 100% (x from, x to): seal 16 to 45; level plate 30.5 to 108.5 (`Level 99` ends 8
from its end); health seen 108.5 to 182 (73.5; `200 / 200` with 8 on each side); clock 190 to 242.5 (`name_l`
21, 8 of air on each side); gold and kills pills 250.5 to 325 (74.5: 6, icon 14.5, 3, number 43, 8). These are
the lead's own figures in P2C-39 (b).

The gap after the icon is ruled (P2C-46 (c)): 3 on the upright phone, a quarter of the pill's height on the
three wide shapes (5.5, 9, 13).

## Sizes: painted, then built

Painted: MEASURED by eye on Nov 30 on crops at a known scale, error about 1.5 pt (computer 2 px); type sizes are
the weakest. Built: STATED from the layout files. Order: upright, sideways, iPad, computer.

| Part | Painted | Built | Letter |
| --- | --- | --- | --- |
| Level line, word and numeral one size | 14, 15.5, 21, 31 (by eye, Nov 30); the lead's measure of the capitals at 3:18 AM gives about 19 pt and 27 px on the iPad and the computer | 14, 14, 20, 30 | R: L2, P2C-46 (a), (b) |
| Health numerals | 14, 17, 24, 34; outlined | 14, 14, 22, 34; outlined | R: L2, P2C-58 |
| Clock numerals | 22, 28, 37, 60 | 21, 24, 40, 55 | R: P2C-23 (c) |
| Gold and kills numerals | 14.5, 16, 21, 36 | 14, 14, 22, 34 | R: L2 |
| Level row height | 21, 26, 37, 59 | 21, 21, 36, 52 | R on the phones (L2); iPad and computer PROPOSAL 4 (the library's pill) |
| Coin and skull icons | 17, 22, 29, 47 | 14.5, 18.5, 31.5, 45 | upright F: P2C-39 (b), P2C-46 (e); wide R: P2C-46 (e), the pill's inside (PROPOSAL 7: 0.87 of the pill) |
| Icon to number | upright 7.4 and 8.9; wide 6.3 to 14.4 (the kit comparer's table, STATED in P2C-46 (c)) | 3, 5.5, 9, 13 | upright F; wide R: P2C-46 (c) |
| Seal across | 25, 31, 45, 71 | 29, 29, 50, 72 | PROPOSAL 3 |
| Level plate, from the seal's centre | UNKNOWN (not measured) | 78, 78.5, 119, 176 | R: P2C-23 (b): it ends after `Level 99` |
| Health bar seen | 90, 108, 170, 260 | 73.5, 108, 170, 260 | upright R: P2C-39 (b); wide R: P2C-23 (f) |
| Gold pill width | upright about 67 (MEASURED by the lead, P2C-39); the others UNKNOWN | 74.5, 84, 136.5, 203.5 | R: P2C-23 (f), P2C-39 (c): the longest value's width |
| Experience bar height | 12, 9.5, 17, 27 | 10, 10, 17, 27 | R: L2 on the upright phone; P2C-23 (f) |
| Slot | 24, 30, 44, 69 | 24, 28, 44, 72 | R: P2-8 |
| Pause box | 55, 55, 80, 73 | 48, 48, 64, 76 | R: P2-44 |
| Clock's outline outside the letter | 1.4 pt, 2.1 pt, 3.4 px on the three wide paintings (MEASURED 1:43 AM, error 1 picture pixel) | 0.06 of the type size: 1.3, 1.4, 2.4, 3.3 | R: P2C-23 (e) |

The boss's name, bar and tags are the boss writer's (`screens/boss_bar.py`, S5): see that screen's `DIFF.md`.

## Arrangement

| No. | Shape | Reference | Composed | Letter |
| --- | --- | --- | --- | --- |
| A1 | touch shapes | HUD runs to the screen's edge | inside the design box (upright from y 60, x 16 to 377) | R: L2, LR302, P2C-39 (d) |
| A2 | touch shapes | experience bar across the full width, Pause box under it | Pause box in the box's top right corner, the bar ends before it | R: L2 on the upright phone; PROPOSAL 1 on the other two |
| A3 | upright | health bar about 90, air of about 15 pt each side of the clock | health bar 73.5, air of 8 each side | R: P2C-39 (b): the row is 24 pt shorter than painted |
| A4 | upright | chest plate under the Phase tag | chest and arrow on the screen's right edge | C: LR-K10 (4) |
| A5 | all | gold and kills plates as wide as their numbers | each pill as wide as its longest value; the number starts after its icon and the air stands at the pill's end (seen on `hud_wave_*`: `624` with a stretch of empty pill after it) | R: LR35, P2C-39 (c); PROPOSAL 2 |
| A6 | all | no count of level-ups painted | `+9` on the seal's face; nothing in the level plate | R: P2C-23 (b) |
| A7 | iPad, computer | second slot row flattened or cut off | two full rows of six | C: P2-8, LR10 |
| A8 | wide shapes | the word READY on a tag over the slot | gold double frame and a corner star, no word | R: P2-30 |
| A9 | all | the boss's block | laid by the boss writer inside `rooms()['boss_zone']`; its foot from `hud.rooms(S, st)['boss']` and `hud.deepest_boss(S)` | the boss writer's |

No longer differences since the 1:45 AM version: the clock touching its neighbours on the upright phone; the
long empty stretch of level plate before the health bar on the wide shapes; the health bar longer than painted
on the wide shapes; the thin experience bar on the iPad and the computer; the heavy outline on the clock.

## Trim

| No. | Shape | Difference (reference, then composed) | Letter |
| --- | --- | --- | --- |
| T1 | all | seal carries a pale star; plain red wax on every moment (ruled plain only while the count shows) | Struck in Part B's second half: ended by `seal` blank with `seal.star.pale` where no count shows (was K: `seal`) |
| T2 | all | level plate is angled iron with a gold rim; a rounded `pill.dark` | Struck in Part B's second half: ended by `plate.level` (was K) |
| T3 | all | health bar has a gold rim, a rivet at its tip; iron track. The fill is the painted red in two flat bands (P2C-47 (f)) | Struck in Part B's second half: ended by `bar.health.track` as loaded (was K: `bar.health.track`) |
| T4 | all | experience bar has a gold rim with arrow tips; iron track. The fill is the painted cyan with its gloss band (P2C-47 (f)) | Struck in Part B's second half: ended by `bar.xp.track` as loaded (was K: `bar.xp.track`) |
| T6 | wide shapes | a gold four-point spark with a tail each side of the clock; a faint thin spark on the iPad, none I can see on the sideways phone and the computer | Struck in Part B's second half: ended by `timer.flourish` at its own proportion (was K: `timer.flourish` draws thin. The boxes are laid) |
| T7 | all | gold and kills in angled gold-rimmed plates; rounded `pill.dark` | Struck in Part B's second half: ended by `pill.dark.plain` (was K) |
| T8 | all | slots have a bevelled bronze rim; flat thin iron squares | K: `slot` |
| T9 | all | rank as gold stars, earned only; five diamonds, filled and empty, drawn by the library in the slot | R: P2C-57 (the empty places are drawn, no star) |
| T10 | all | Pause box has a heavy gold rim and large cream bars; iron rim, smaller bars | Struck in Part B's second half: ended by `button.iconbox.pause` with `icon.pause` (was K: `button.iconbox`, `icon.pause`) |
| T11 | upright | chest marker is a gold-rimmed pointed plate; a dark rounded square | Struck in Part B's second half: ended by `marker.chest` (was K) |
| T12 | all | painted ring, ruins, a brook; a stand-in field and a line for the ring | K: art not painted (PROPOSAL 6) |

T5 (the count on the seal had no outline) is gone with S6; the numbers of the other rows stand. Eight rows are struck in Part B's second half (T1, T2, T3, T4, T6, T7, T10, T11): each piece is loaded, laid by the module and seen by me in the pictures of 3:18 to 3:29 PM MT.

MEASURED by counting the rows of the three tables that carry a letter and are not struck: 27. R 19, K 2, F 2, C 2, S 0, PROPOSAL
only 1, the boss writer's 1 (a row with two letters is counted by its first). Before the strike: 35, K 10.

## What the run panels stand on (not a difference; for the reviewer)

- `run_panel: 'level_up'`: sideways phone, nothing of the HUD is drawn at any Text size, `.over` is empty
  (P2-38); upright phone, kills, slots and the boss's block give way (14 (a)). P2C-40 asks the same of the
  Evolve or Fuse choice.
- `run_panel: 'head'`: sideways phone, the clock and the boss's block are not drawn (P2-1). The upright phone
  keeps all.
- `hide=('all',)`: on any shape nothing of the HUD is drawn, the Pause box included (asked by the Level up
  writer for P2C-56 (e), live 4:19 AM). No picture of mine shows it.
- `hud.health_plate(S, st, x, y)`: the health bar with its numerals at the HUD's size (73.5, 108, 170, 260
  wide), the numerals outlined (P2C-58).

## Shapes and moments with no reference

- Waves (`hud_wave`, the three damage number moments, `hud_mount_health_bar_off`, `hud_levelups_waiting`, the
  four stick moments): no painted waves HUD. They carry the top rows of UI57 m2 on each shape.
- The lord and the longest values on the wide shapes, and `hud_boss_deepest` on all four: no reference of their
  own.
- The stick: no reference on any shape; it stays as R5 and LR-K8 give it.

## Open

1. Done in Part B's second half: all 58 pictures and all fifteen sheets are made again from one build.
2. Replaced in Part B's first half by 0.75 of the plain pill's height (16, 27, 39 on the wide shapes). Before it: PROPOSAL 7, accepted in the lead's mail of 3:38 AM: the pill's inside is 0.87 of the pill's height (the rim
   of the kit's `pill.dark` is 13 px of its 200 at the most, MEASURED on the piece). The painted icons stand
   at 0.78 to 0.85 of their plates.
3. A sixth digit steps to `fine` Bold in the game (P2C-23 (a), P2C-46 (g)); nothing in a layout shows it.
4. The final form's own icon reads weakly in its slot (`out/hud/hud_longest_values_<shape>.webp`, weapon slot 3). What marks a slot as final is the gold rim of P2C-179 (a), a kit piece asked of the reference chat; until it lands the ordinary slot stands in. Ruled, P2C-186 (d): the slot is drawn again when `slot.hud.final` is loaded.
5. The stick's knob at full push leaves the design box at the large size on both phones: `RULES.md`, Open point 6. Ruled, P2C-186 (d): nothing moves.
6. Kit load 2 brings `slot.hud`, and every one of the 58 layouts draws a slot (MEASURED 5:13 PM MT): by P2C-186 (a) all pictures are drawn again in pass 2, after the lead's mail.
