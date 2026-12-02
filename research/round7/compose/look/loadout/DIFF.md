# Loadout: composed against the references

Loadout layout writer, Tue Dec 1, 2026, 8:59 AM MT. Accepted by P2C-119 (8:56 AM). Written again after P2C-113 (8:44 AM): found weapons two side by side on the sideways phone at 100% (rows 12, 16a; the lists at the foot). Before that: P2C-95 (6:59 AM), the sideways phone's one row of mounts, tiles as wide as their row, heads in the tiles; P2C-45 (3:10 AM) and the library's fourth stamp (4:05 AM: the two head forms).
Labels: MEASURED (a number from the tool, or a sheet I opened), STATED (a named file), UNKNOWN.
Letters: R a ruling says so; F a floor cannot be held otherwise; C the plan corrects the painting's content; K the kit or the art lacks the piece; B to be rebuilt to the reference.

## Part B, first half (Loadout layout writer, Tue Dec 1, 2026, 1:48 PM MT; counted, not rendered)

Everything under this section is of 8:59 AM, before the kit switch (the pieces of 11:51 AM, the library's seventeenth stamp of 12:17 PM): its numbers and its pictures are old. The numbers that hold now are in `RULES.md`. The sheets are made again in the second half.

- Ended at the switch (K no longer): row 2's plinth (kit 3.32 `plinth`); row 6's `plate.row` (the groups stand in `box.block`: P2C-143 (c), sheet item 58); row 8, RIDE OUT's face (2.1 `button.gold`); in the list at the foot, `plinth` and `RIDE OUT's amber face`. Still K: the hall, the Greatsword, the ten heads, the tick badge, the code-drawn tiles.
- New, R (P2C-147 (j)): the window's foot is raised at rest so that what it cuts shows a third or more, or nothing (`rest_foot`); the amounts are in `RULES.md`. The sideways phone at 100% is left as P2C-95 (a) built it (`RULES.md`, Open 1).
- Changed by the switch, not by me: on the iPad at 100% the starters are four low tiles in a row, 120.5 by 123, where P2C-95 (d) and the sheet of 7:15 AM show wide tiles two by two (`RULES.md`, Open 2). The sideways column is 528 wide for 529; the pair of found weapons 244 by 69.5 for 74.5.
- MEASURED 1:40 PM from the kit's files: the tick badge is a gold tick on a gold face, about 1.03 to 1 (P2C-147 (i)); seen in the second half.
- Count: 1:38 to 1:47 PM MT, 19 layouts a size, lint PASS at the three Text sizes, exit 0.

## Count and pictures (MEASURED)

- `make.py loadout --no-render --no-board --text-scale all` at 8:53 AM: exit 0, 19 layouts a size, lint PASS at the three Text sizes. `save_b_found` on the sideways phone, the lint by hand with `--longest` at 100%, 125% and 150%: 27 texts, 0 misses each.
- Pictures: 27 in all, every run PASS, exit 0, through the slot wrapper. 26 made 7:08 to 7:14 AM: 19 at Text size 100% (upright 6, sideways 5, iPad 4, computer 4) and `save_a` on the four shapes at 125% and at 150% (8), less the one below. `save_b_found` on the sideways phone made again at 8:54 AM after P2C-113 (a). The other three shapes of `save_b_found` are not remade. MEASURED: the pair holds on none of them (row 12) and `found_pair()` gives nothing there, so they take the old branch, whose lines I did not change. Not measured: a picture of them after the change. No picture is drawn above its own pixels.

## Sheets (made with `g2/look/sbs.py`; 11 remade 7:15 AM and opened by me then; `save_b_found_sideways_phone` remade 8:54 AM and opened whole, with the found weapons' box at the picture's full size)

| Moment | Shapes | Reference |
| --- | --- | --- |
| save_a | upright | Round 6 `UI73-3_m1 take 2` |
| save_a | sideways, iPad, computer | Round 5 `UI38-4`, `UI38-2`, `UI38-1`, moment 1 (cut from two-moment sheets) |
| locked_mount_focus | four shapes | the same pictures as save_a |
| save_b_found | upright | Round 6 `UI73-3_m2 take 2` (the Buy prompt lies over it) |
| save_b_found | sideways, iPad, computer | Round 5 `UI38-4`, `-2`, `-1`, moment 2 (the Buy prompt lies over each) |

12 sheets: `out/loadout/look/<moment>_<shape>.jpg`. And `out/loadout/look/heads_ten.jpg` (P2C-95 (c)): the ten head boxes, each on its picture and as the tile shows it on each shape. No reference: `upright_second_picker`, `picker_scrolled`, `focus_ride_out`.

## Differences

Every shape:

1. R. Back is an arrow box, not a worded plate (G2R-13 Part 1 head).
2. K. No hall behind the figure and no plinth art: page ground and a `PLINTH` placeholder. The rider holds a lance where the painting has a sword (the art's cut-out).
3. K, R (P2C-95 (c)). Mount tiles and the rider's tile are painted as head portraits; the art has body cut-outs only (`art_index.json`, `portrait_rule`). Built: each tile shows a box cut from the thing's own picture, a mount's head and neck, the rider's helm and shoulders (`HEAD_AT` in the module, ten boxes, STAND-IN; sheet `heads_ten.jpg`). The box is shown whole; round it the tile takes in what its room's shape asks. Seen: on the iPad's wide tiles the rider's leg or his cloth stands at the left of five heads, and the White Hart's tile takes in the rider.
4. R (P2C-28), K for the badge. The worn mount: painted with its name and `Equipped` on the tile; built with the gold rim and a gold tick badge at the upper right (the library's `w.tick_badge` since 5:23 AM), and `Equipped` on the focus line. The badge is a STAND-IN. Seen on the sideways phone: the badge is 20 pt on a picture 36 wide and lies over the worn mount's brow and ear, since every head looks right.
5. R (P2C-16, P2C-43 (a)). Focus line: name, bullet, state, in `lock`, one line; no padlock, no place line. MEASURED at 100%: one line on the four shapes. On the upright phone the group's inside is now 325 pt and the longest asks 317.5 (it was 349 of 311 inside the riveted panel, the count P2C-43 (a) stands on). Over 100% it is name over state on the two phones and the iPad, one line on the computer.
6. R (P2C-45 (j)). Each group stands on `plate.row`; its head is the library's `section_head`: form `lead` at the frame's top left with one rule and diamond, form `side` at the row's left side. Found weapons keeps the pill astride its rail (point 33); the upright painting has that head at the top left too: PROPOSAL, to be ruled.
7. C. Starters not owned: coin and price 200, no padlock (the painting has both).
8. K. RIDE OUT's hammered amber face; the gold plate of the kit stands.

Upright phone (`UI73-3_m1`, `_m2`):

9. F (P2-47, P2C-45 (l)). Painted: all on one page. Built: preview 150 over a column that scrolls. MEASURED: the column asks 533 pt (rider 78.5, mounts 191, starters 149, found weapons 78.5, three gaps of 8, 12 for the pill over the rail); with the preview at 120 that is 661 of 598. At rest the rider, the mounts and the starters are whole in view (the starters' foot at 434.5 of 440); the found weapons are under the window's foot.
10. MATCH. OUTFITTER at the row's trailing end (the words keep 108; the longest armour word asks 102.5). Mounts five over four, tiles 58 by 55.5. Four tall starters in a row, 81 by 125.5.
11. F. The four tall starters ask 348 pt and the frame's inside is 325: they stand across the column under their head with no frame round them.
12. F (P2C-45 (m), P2C-113 (a)). `save_b_found`: the found weapons stand one under the other. MEASURED with the form as built on the sideways phone (row 16a): the pair asks 227 pt and half the box is 158. The same count on the iPad: 274 of 195.5; on the computer: 465.5 of 375.
13. B. The figure: painted about 190 pt high with its plinth; built 191 by 131.

Sideways phone (`UI38-4`):

14. R (P2C-95 (a)). Nine mounts in one row, as painted; each tile 48 by 52, 8 between (496). The pickers' column is 529 wide (the row, the frame's two insets of 10.5, 12 for the scroll bar); the figure's room is 195 and the figure 189.5 by 130 (it was 218 by 149.5). MEASURED at rest: window 233; the rider's row 73, a gap of 8, the mount group with its focus line 124: 205, and the top 20 pt of the starters. The column scrolls, RIDE OUT fixed under it. At 125%: 214 of 229, the starters' top in view. At 150%: 224 of 224.5, the group whole, the starters under the window's foot.
15. R (P2C-95 (a)). RIDER at the row's side, in the column the three heads share (73): the words keep 196 beside OUTFITTER and the longest armour word asks 102.5. STARTER at the row's side too (four tall tiles, 97 by 141). MOUNT at the top left.
16. F. The figure's column is 195 of 734 (27%); painted about 31%. The painted tiles stand at a 50 pt pitch and ours at 56 (the touch floor).
16a. R (P2C-113 (a)). `save_b_found` at 100%: the found weapons stand two side by side, as painted. Each tile is 244 by 74.5: the picture at the left, 67.5 square (as high as the tile inside its rim of 3.5); at its right the name in cream, centred, over coin, price and BUY (64 by 40 in a touch space of 48). MEASURED: the pair asks 227 of 244 (rim 7, picture 67.5, 8, then the wider of the longest name of the eight weapons that can be found, 126, and the longest price, 8 and BUY, 144.5). The box is 101 high; one under the other it was 148.5, so the column asks 496 where it asked 543.5 (counted, window 233). The tile's rim and ground are the library's wide tile with no words; name, price and BUY are laid by the module (`found_pair`, `found_box`). An odd last weapon stands alone at the left at the same width: a named case for the build, counted and not rendered, since no save of the list shows it (P2C-119 (c)). MEASURED at 8:58 AM by a build in memory with one, three and all eight weapons found, at the three Text sizes: no stop, no warning, and the lint with `--longest` gives 0 misses in each of the nine; with three at 100% the third tile is 244 by 74.5 at the left under the first, the box 183 high. At 125% and 150%: one under the other in the library's wide tile, as before; the lint passes at both.

iPad (`UI38-2`):

17. R (P2C-45 (h), P2C-95 (b), (d)), F. Nothing scrolls: the column is 489.5 of 489.5. MEASURED: the rider's row 89; the mount group 276.5 with tiles at the well's shape (90 high), 200.5 at their floor; the starters 234.5 tall, 187.5 low at their least (tile 131), 168.5 wide two by two. With whole mount tiles no form holds (98.5 left). With the mount tiles at their floor the low form is 3.5 over, so: wide two by two, and the mount tiles take back what is left: five over four, each as wide as its row gives, 94.8 by 59.5 (set on the half point: 94.5 and 94), across the whole 506. Painted about 95 by 65.
18. R (P2C-45 (j), P2C-95 (e)). RIDER at the row's side in a column as wide as its own word (84). MOUNT and STARTER stand at the top left (two rows each).
19. R (P2C-45 (i)). The figure takes the left column down to the found weapons' box: 396 by 271.5, as wide as the column; bare ground under it, with the turn arrows at the column's foot (K: the cut-out is as wide as its lance).

Computer (`UI38-1`):

20. R (P2C-45 (h)). Nothing scrolls: 649.5 of 680 (rider 113, mounts 215, starters 299.5 tall, two gaps of 11). RIDER and STARTER at the row's side; four tall starters, 183.5 by 276.5.
21. F. MOUNT at the top left: with the head at the side the nine tiles in a row are 72 high, under the floor 73. Tiles 96.5 by 92.5, the kit's well at its own shape, each as wide as its row gives.
22. R (P2C-45 (i)). The figure 659.5 by 452; bare ground under it, as on the iPad.

Text size over 100% (pictures: `save_a` on the four shapes at both sizes):

23. R (fourth list 25 (c2)). Starters as wide tiles: two columns at 125% on the upright phone, the iPad and the computer; at 150% one column on the upright phone, two on the iPad and the computer. The sideways phone keeps four tall tiles in a row at both sizes (its column is 529 now).
24. MEASURED. Computer at 125%: nothing scrolls (wide starters), 665 of 665. Computer at 150%: the column asks 721.5 of 649. iPad: 624 of 484.5 at 125%, 687 of 479 at 150%. Upright: 668.5 of 423 and 813.5 of 418.5. Sideways: 545 of 229 and 576.5 of 224.5.
25. F. OUTFITTER stands under the words on the upright phone at 125% and 150%. On the sideways phone it stands beside them at every Text size now.

## Counts that do not hold or stand open (MEASURED)

- Nothing stands open. Ruled by P2C-113: (a) the pair is built (row 16a); (b) 150% on the sideways phone stands, the starters under the window's foot (224 of 224.5); (c) the tick badge on the 48 pt tile stands, and the art list takes the note for the ten portraits; (d) the iPad's wide tiles with the rider's leg beside a head stand as STAND-IN.

## STAND-IN (search the module for the word)

- The ten head boxes (`HEAD_AT`; P2C-95 (c)). Art owed: ten head portraits.
- The mount tile where it is not the well's shape (sideways phone 48 by 52; iPad 94.8 by 59.5): the library's code-drawn tile, its low form with no words, rim and ground by code in the colours of `well.art` (K: `well.art` is a fixed piece).
- The tick badge (K; the library's part).
- The pair's tile of found weapons (sideways phone, 100%): the library's wide tile, its rim and ground by code (K, as every wide tile).
- K: plinth, hall, the Greatsword in the hand, RIDE OUT's amber face (P2C-113 (e)).

## PROPOSAL (said by `scr.propose`)

- The ten boxes of `HEAD_AT`, each read by me from the thing's picture. A box is shown whole, with what of the picture round it the tile's room takes in.
- P2C-113 (a), the pair of found weapons: the picture as high as the tile inside its rim; the name centred over coin, price and BUY; those three one group under the name's middle.

Ruled since the last writing (P2C-95 (d), (e)) and no longer said as PROPOSALS: RIDER's place and its column on the iPad; the pill head of Found weapons; the give-way order of P2C-45 (h) as built.

## Round 4's snapshot (Loadout layout writer, Wed Dec 2, 2026, 6:04 AM MT, clock read)

The rows above compare the module of Dec 1 with the references; the 13 sheets in this folder were made on Dec 1 before the kit switch and are older than the module. No sheet is made again: a sheet for my own eye goes under `/tmp` and is deleted when read (the farm's rule). What moved since against the references, each said in `RULES.md` under the block `As round 4's snapshot took it`:

| # | Where | The reference shows | Composed at the snapshot | Letter |
| --- | --- | --- | --- | --- |
| R4-1 | the worn mount's tile, four shapes | `Destrier` and `Equipped` on the tile | a square tick badge on the iron face, the library's stand-in (P2C-168 (d), stamp 24 D) | R, K |
| R4-2 | upright phone, the preview | one height | 150 pt less 10 at 125% and less 13.5 at 100% in `focus_ride_out`, so no row and no line is cut short over `RIDE OUT` (P2C-193 (au); the lead's mail of Dec 2, 2:57 AM MT) | R, F |
| R4-3 | iPad at 150%, two found weapons | no reference at 150% | the wide form in one column, the figure 292.5 by 200.5 (the lead's mail of Dec 2, 5:00 AM MT: it stands as built) | R |
| R4-4 | every window that scrolls | no reference shows a scrolled list at rest but the upright `m2` | the foot by the sliver rule and the label rule, then the third; the end stop with its tail; a place brought to a row by the library's `place()` (P2C-193 (e), (aa), (ab), (ac), (ad)) | R |
| R4-5 | `focus_ride_out`, the legend | no reference | `cap.trigger.wide` under LT and RT, a stand-in (the lead's mail of Dec 2, 5:00 AM MT) | K |

Count: MEASURED by me, Dec 2, 5:54 to 5:58 AM MT, `make.py loadout --no-render --no-board` at the three Text sizes on `screens/loadout.py` d20678ddc0025af3729b8cb9f5d1927c and stamp 24b: 19 layouts a size, lint PASS three times, no WARN, no MISS. Drawn: the farm's round 4, 19 pictures a size and 57 in all (STATED, the lead's mail of Dec 2, 6:27 AM MT; MEASURED by me in `out/loadout/`, Dec 2, 6:26 AM MT). Read: all 57 (MEASURED by me, Dec 2, 6:06 to 6:44 AM MT); two faults stand in `RULES.md` under `## Known items`.
