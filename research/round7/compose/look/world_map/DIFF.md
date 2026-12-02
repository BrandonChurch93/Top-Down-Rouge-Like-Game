# World Map: composed against the references

World map layout writer, Tue Dec 1, 2026, 5:26 AM MT. The Part 2 build with P2C-50 and P2C-66 (`part2/PART2-CORRECTIONS-2.md`: the computer as painted, the ring on the plaque, the phones' thin plaque, the plaque and its count tapped as one, the legend on the plate's line on the iPad, the flags' place), rendered at Text size 100% on the four shapes. Labels: MEASURED (seen by me on a sheet, read on a ruler crop, or counted with the font), STATED (a named file says it), UNKNOWN.

Letters: R a ruling says so; F a floor; C the plan corrects the painting's content; K the kit or the art lacks the piece; B to be rebuilt to the reference.

## What was made (MEASURED)

- Count, no render: `make.py world_map --text-scale all --no-render` exit 0, 26 layouts, lint PASS at 100%, 125%, 150% (5:20 AM MT).
- `dk.measure --fit-layout --longest` at 100%, counted 6:23 AM MT, Dec 1: exit 0, 0 misses on the 26 layouts, 48 `OWN:` lines (the computer's eight plaque names on its six layouts, each read with its own land's name). P2C-71: a plaque as wide as its own land's name (P2C-50 (b)) carries the mark `own_words` with a note naming the ruling; the library's keys and `compose.py` hold the key since 6:17 and 6:23 AM MT (STATED by their builders), and the module sets it (`OWN_WORDS_LIVE`). Before the mark: 42 lines on the six computer layouts. The computer's pictures were not drawn again: the mark draws nothing (STATED by the compose tool builder, 0 px differ).
- Render, 100%: 26 pictures stand, all PASS (upright 7, sideways 7, iPad 6, computer 6). Made in one run that ended 5:19 AM MT, tool exit 0: the upright phone's seven, the sideways phone's seven, the computer's six, `focus_land` on the iPad. The iPad's other five are the 2:56 AM pictures; the module builds them the same (MEASURED: old and new module built in memory, layouts equal).
- Larger sizes, rendered once to be seen, PASS, then deleted for room on the disk: `realm_save_a` on both phones and on the computer at 150%, `focus_land` on the iPad at 125%.
- 125% and 150% elsewhere: counted, not rendered.

## Sheets (this folder; all 17 made again at 5:20 AM MT; the 13 of the two phones and the computer opened by me again, 5:20 to 5:24 AM; the four iPad sheets are unchanged pictures, opened 2:51 to 2:54 AM)

| Moment | Reference | Sheets |
| --- | --- | --- |
| `realm_save_a` | Round 6 UI70-1, UI70-2 take 2, UI70-3 take 2, UI70-4 take 2 | `realm_save_a_<shape>.jpg`, four shapes |
| `locked_land_tooltip` | the same four (painted with the Weald picked) | `locked_land_tooltip_<shape>.jpg`, four shapes |
| `fog_lifting` | Round 6 UI81-1 to UI81-4 `_m2_c` | `fog_lifting_<shape>.jpg`, four shapes |
| `fully_open` | Round 6 UI81-1 to UI81-4 `_m6_c` | `fully_open_<shape>.jpg`, four shapes |
| the picture Brandon chose | Round 4 UI12-1 take 2 (idea A, six lands) | `idea_a_vs_realm_save_a_computer.jpg` |

No reference: `realm_save_b`, `scrolled`, `focus_land` (they carry UI70); the `focus_land` pictures of the upright phone and the iPad were opened by me as pictures. The UI70 files are the copies in `art/cache/`. STATED in `art/art_index.json`: UI70-3 take 2 has a wrong shape (ratio 0.5546 for 0.461), so widths read off the upright sheet are rough. Ruler crops: `rule_UI70-*.jpg`.

## The short of it (MEASURED by eye, all sheets)

The arrangement now follows UI70: the painting fills the screen, the header is three plates lying on it, each land has its plaque with the count, its flag on a pole and the road through it, the knight stands on the road by the Keep's flag, and the tip is one dark plate. On the computer the plaques stand as painted (one line, the padlock at the name's left, the count on its pill), four over four across the whole width. On the two phones the plaque is now the thin painted one, the name in `label` 20. What still reads far from the painting is the art that stands in (eight ground tiles with straight seams, a flat grey fog, a road and poles drawn by code, flags cut with their ground), the tall plaques on the iPad, and the foot plate where the painting hangs a small chained plate from the land.

## Differences

1. K (art). The realm is eight ground tiles cut from the lands' Round 3 paintings. Their seams are straight lines, no landmark stands in the middle of a land, and there is no far country or sky. Painted: one country with a landmark in each land. Painter order in the layout notes.
2. K (art). The fog is one grey wash at .74 over each locked tile, with a soft run only where it meets an open land. Painted: banks of cloud with the landmark as a grey shape. STAND-IN by code; the Land view's fog is .86 (same colour), as built until the lead rules.
3. K (art). The road is a pale line by code, `S.pad` wide. Painted: a sand road with edges, winding.
4. K (art). The flags are squares cut from UI70-1 and carry their ground (a yellow or grey patch round the cloth); the poles are by code. Painted: cut-out flags.
5. R (N9, rule WL, RULINGS-3 line 70). Header: Back is an arrow in a box, the wallet plate stands at the right. UI70 paints the word `BACK` and no wallet; UI81 paints the arrow alone.
6. R (named size `S.title_plate_w`). The title plate is narrower than painted. MEASURED on the sheets, rough: computer about 1,140 px painted for 800 built; iPad about 680 pt for 500; sideways phone about 465 pt for 305.
7. Struck in part (the kit switch; P2C-130): the seal on the three wide shapes carries its star (`seal.star.wax`), and on the upright phone the seal stands between the kit's two sprigs (`panel.crest` and its mirror) above the plate; seen by me on the composed pictures of Part B. What stays, R (Part 1 point 23; 13a point 19): on the three wide shapes the seal stands at the word's left with no sprigs. Painted: the seal between two laurel sprays.
8. R (N9). Sideways phone: UI70-4 paints a dark bar across the whole top with the two plates in it. Built: the plates lie on the painting, no bar.
9. R (P2C-50 (b)), F (LR312). Computer plaques: one line, the name in `label` 32 Bold, 73 px high, each as wide as its own name: 331 to 415 px while locked (MEASURED in the layout), 55 px less when open. Painted: about 59 px high. Near match on `locked_land_tooltip_computer.jpg`.
10. Struck (P2C-50 (b)): the computer's padlock now stands at the name's left, as painted.
11. R (P2C-50 (a), (c); KIT-RULINGS LR-K6 point 4). Computer: no side panel. The tip is one plate at the foot's right end, 1,226 by 158 px at 100%, the same in every state: the name at the left in `head`, then the lock lines or the count and ENTER. The key legend stands at the foot's left. Painted: a small chained plate hangs from the picked plaque, nothing at the foot.
12. R (`world_map 3`). iPad: every locked plaque carries the gold padlock at the left of the name's first line. UI70-2 paints no padlock on the iPad.
13. Struck (the kit switch; P2C-96 (c); P2C-140 (g); P2C-160 (d)): the iPad's plaques are `plaque.land`, a gold rim with shaped corners and a stud in each corner, 232 by 113 pt; the phones' and the computer's are `plaque.land` with a stud at each end, and the count plate is the redrawn `pill.dark`. Seen by me on the composed pictures of Part B.
14. R (P2-46), with my PROPOSAL. iPad: the tip is one plate across the map's foot, 976 by 120 pt, the name at the left in `head`, the lock lines or the count and ENTER at the right. Painted: the chained plate under the plaque, nothing at the foot. Sheet: `locked_land_tooltip_ipad.jpg`.
15. R (M37, P2-3, TX5). Upright tip: the land's name in `head`, then the two lock lines in `lock` 16, or the count and ENTER; 161 pt high. Painted: the two lines alone, larger (about 22 and 18 pt), on a plate about 95 pt high.
16. R (P2C-66 (a), (c); P2-3). Phones: the thin plaque, the name in `label` 20 Bold on one line, 249 by 32 pt, one width for the eight (MEASURED in the layout: the longest name 212, the padlock's room 27, the two ends 10). Painted (STATED, P2C-66 (a), the lead's measure): about 253 by 29 pt upright, 198 by 35 sideways. P2C-66 (a) names 267 pt by the sum as it stood; the padlock follows `world_map 3` (0.6 of the plaque's height: 19 pt, room 27, where the sum had 31 and 39) and the shaped ends follow the height (5 pt each, where the sum had 8). At 125% 295 by 37; at 150% 342 by 42 sideways, and upright 333 by 75.5 with the long names on two lines. Sideways (P2C-78 (b), built 5:32 AM MT, Dec 1): the first plaque starts at the window's left edge (x 59, where Back starts), the plaques stand 10 pt apart, the lands' pitch is 259 pt on the whole row (MEASURED in the layout; it was 269 with an inset of 10 and a gap of 20), so at rest at 100% two plaques stand whole in the 508 pt window and the second ends 10 pt clear of the panel; the eighth plaque ends at the row's end. Painted (`UI70-4`): three lands in view, the plaques about 13 pt apart (STATED, P2C-78 (b)). The picked plaque's halo lies in a layer of its own under the lands, cut 8 pt outside the window, so it is whole at the window's edge (seen on the picture). At 125% and 150% the second plaque is cut (295 and 342 pt): F, P2C-78 (c); the pan bar shows the map goes on. The panel's name stands on two lines in `head` 24 with a rule and diamond; painted on one line, smaller.
16a. R (P2C-66 (b)), F (touch floor). Phones: what is tapped is one box, the plaque and its count: 249 by 56 pt at 100% (32 and the pill's hang of 24: the pill is 28 high and laps the rim 4, as built; P2C-66 (b) says 52 with a hang of 20). The glow and the focus ring lie round the plaque alone. The flag, a control of its own, now starts 8 pt under the count's foot; before it started under the plaque, beside the count.
16b. R (`world_map 3`). Phones: the padlock is 19 pt in a 32 pt plaque. Painted larger, nearly the plaque's height (seen on `realm_save_a_upright_phone.jpg`).
17. Struck (P2C-50 (f), built): the sideways panel's place line ends its first line at the dot and the dot is not drawn (`Borderland Keep`, then `Level 10`). Seen on `locked_land_tooltip_sideways_phone.jpg`.
18. R (M25, LR402; P2C-50 (c); P2C-66 (f)). The key legend on a dark plate. Computer: at the foot's left, beside the tip plate. iPad with a controller at 100%: on the plate's line at the left; the plate runs from the fullest legend's right edge (207 pt, ENTER and BACK, so its edge does not move with the picked land) to the right margin: 755 by 136 pt, the name on two lines. P2C-66 (f) says 120 pt; two lines of `head` are 96 and the plate's two insides 40 (MEASURED). The lands have 435 pt and need 434: the whole map is in view. At 125% and 150% the plate beside the legend cannot hold a name's longest word, so the legend keeps its own row over a full-width plate (PROPOSAL in the layout). Phones: the legend's own row over the tip. No reference has a legend.
19. R (M36), C. Lord flags: each land flies its lord's emblem. UI81 paints the player's red sunburst on all eight.
20. C (`world_map 3`). UI81-3 paints the padlock at the plaque's right end; UI81-1 at its left. Built at the left.
21. Row order, Brandon's to confirm (P2-46). Built to UI70-1: the second row runs right to left (Highdawn Terrace, Gloaming Glade, Ashen Citadel, Frostpeak Pass). UI81-1 paints the second row left to right (Frostpeak Pass first); UI81-2 paints three, three and two. One list in the module, `GRID`. Sheet: `fog_lifting_computer.jpg`.
22. K (art), R (`world_map 9`). `fog_lifting`: the lifting fog is a fade by code over the Weald, still dull. Painted: the cloud curls back and sun rays fall on the great tree. The knight stands on the Keep; UI81 paints no knight.
23. Rule FX. `fully_open`: the wallet is a dash and every count reads 10/10 (layout fixture). UI81 m6 paints no wallet.
24. R (P2C-50 (d)). With keys or a controller the focus ring lies round the plaque, the part that glows; the flag takes no ring. STATED in `list/screens_menus.json`, `focus_land`: `Controller focus ring on a land flag`. Built to P2C-50 (d).
25. R (P2C-66 (h)). Computer: every flag stands at one place in its column, whatever is open. MEASURED in the layout at 100%: 11 px (`S.gap`) clear of the widest count pill (`10/10`, 128 px), which puts it 10 px left of the end of the narrowest open plaque (Ashen Citadel, 276 px) and 8 px left of Blighted Mire's (280 px); flush or inside on every other plaque and on every locked one. Flush with the narrowest plaque's end, as the ruling's words say, would leave 1 px to the `10/10` pill. Seen on `fully_open_computer.jpg`.
26. Mine, mended. At a larger Text size where the map keeps room for a scroll bar (iPad at 125%) or a cell's foot rounds half a point short (computer at 150%), the painting's last column or row did not reach the screen's edge: a dark strip, seen on the iPad's 125% picture. Mended in the module; seen gone on two pictures made at 5:25 AM MT (`focus_land` on the iPad at 125%, `realm_save_a` on the computer at 150%, both PASS, then deleted). No layout at 100% changes (MEASURED: built both ways in memory).
27. F (P2C-83). Sideways phone, with a controller: the land's focus ring is drawn in the picked plaque's halo layer, under the lands and cut 8 pt outside the map's window (the ring reaches 7 pt), so it is whole on land 1 at rest and on land 8 at the row's end, where it passes the design box by its own width; it is not pressed. Built 5:47 AM MT, Dec 1, with no new render: no moment shows the ring at an end (`focus_land` has land 5 in the middle; the page was built without a picture and holds one ring at the plaque's place, MEASURED). The painting shows no ring.

## Near match (MEASURED by eye)

- The map under the header and the tip, edge to edge, on all four shapes.
- The order on the upright phone: plaque, count under it, flag under the plaque's left end, the knight on the road, the bar at the right, the tip at the foot.
- The sideways phone: one row that pans, the pan bar on the map's foot, the side panel 216 pt (MEASURED on `rule_UI70-4_right.jpg`).
- The iPad: four over four, each plaque with its name on two lines, a rule with a diamond and the count.
- The computer: four over four across the whole width, one-line plaques with the padlock at the name's left and the count on a pill under the middle.
- The picked plaque's gold glow; the gold count on the knight's land.

## Named values and where each was read

| Value | Figure | Read from | Name |
| --- | --- | --- | --- |
| Side panel width | 216 pt, the sideways phone alone | MEASURED on UI70-4 take 2 (`rule_UI70-4_right.jpg`, x 630 to 846); STATED P2C-50 (a) | live: `S.map_panel_w` |
| Computer plaque | name `label` 32 Bold, 73 px high | STATED, P2C-50 (b) | role `label`, `S.row_h` |
| Computer tip plate | 1,226 by 158 px at 100% (1,245 at 125%, 1,264 by 169.5 at 150%) | MEASURED in the layout: the longest name on one line in `head`, the count, ENTER at `S.main_max_w` | `tip_row_w` in the module |
| Air between the header's plates | about 4 pt, plus or minus 2 | MEASURED on UI70-3 take 2 (`rule_UI70-3_top.jpg`) | `S.pad_s / 2` (the library builder, 2:32 AM: fine) |
| Knight's height | 68, 68, 100 pt, 116 px | STATED, SHARED S4 | live: `S.knight_marker_h` |
| Lock lines | 16, 16, 20, 30 Bold | STATED, P2-3, P2C-16 | live: role `lock` |
| Padlock on a plaque | 0.6 of a one-line plaque's height: 19 pt on the phones, 37 pt on the iPad, 44 px on the computer | STATED, `world_map 3` | `LOCK_SHARE`, `line_plaque_h` in the module |
| Phones' plaque | `label` 20 Bold; 32 pt high (37, 42) | STATED, P2C-66 (a) | role `label`; `S.line_h('label') + S.pad_s` |
| Phones' tapped box | 56 pt high at 100% (61; 71 sideways and 104.5 upright at 150%) | MEASURED in the layout | plaque and `S.pill_h`, less the lap `S.pad_s / 2` |

## STAND-IN (search the module for the word)

- Kit: the tall kind of `plaque.land` (`plate.row`, the iPad alone); the gold-rimmed plaque and count plate (`plaque.land` and `pill.dark` stand in on the phones and the computer).
- Art: the realm painting, the road, the fog, the flag poles, the eight flags (one flag per lord serves this screen and the Land view's seal 10; agreed with its writer).
- Library: none left. The header of three plates stays in this module by the library builder's word (2:32 AM MT).

## Where a figure of Part 2 does not hold in the count (MEASURED with the font)

- `world_map 3`, iPad at 125% and 150%: the padlock does not hold beside the name's first line in a cell with the whole map in view; it stands at the count's left. The computer's line fell with P2C-50 (b).
- Upright phone, 125% and 150%: the wallet grows to 109 and 123.5 pt, the title plate is 196 and 181.5 pt wide (MEASURED in the layouts again, 10:13 AM MT, Dec 1; this line read 188 and 173.5 before), and `WORLD MAP` is set at 24 in place of 28.

## What moves at a larger Text size (MEASURED in the layouts, not rendered)

| Shape | 100% | 125% | 150% |
| --- | --- | --- | --- |
| Upright phone | scrolls | scrolls | scrolls; long names on two lines, every plaque 75.5 pt high |
| Sideways phone | pans | pans | pans |
| iPad | whole in view, also with a controller | scrolls 23 pt (67 pt with a controller) | pans 40 pt, scrolls 71 pt (120 pt with a controller) |
| Computer | whole in view | whole in view; names on two lines where one does not hold, every plaque 117 px high | whole in view; plaques 135 px high |

## Proposals in the layouts

What gives way at a larger Text size (the plaque grows, the pole gives way, then the map scrolls or pans); the knight at the flag's right; a tap does not move the map; the padlock by the count on the iPad at 125% and 150%; the legend's own row on the iPad with a controller at 125% and 150%; the fully open fixture. Ruled and no longer proposed: the iPad's foot plate as one row (P2C-50 (g)); the flag's cloth as the tapped part (P2C-50 (d)).

At a larger Text size on the computer every plaque takes the height of the tallest (one height for the eight, as on the phones), also one whose name still holds one line. My choice; P2C-50 (b) says `its plaque grows`.

The file as it stood before the render (the Nov 30 build's list) is not kept here: every line of it described pictures that are deleted.

Closing, Tue Dec 1, 2026, 10:16 AM MT: what holds today, rule by rule, with the stand-ins and what is Brandon's, is in `RULES.md` beside this file. Count at 10:11 AM MT on the library's fifteenth stamp: PASS at 100%, 125%, 150%, 0 misses; `--longest` exit 0, 0 misses, 48 `OWN:` lines. Nothing rendered.

## Part B, after the kit switch

World map layout writer, Wed Dec 2, 2026, 8:11 AM MT (clock read); first written Tue Dec 1, 2026, 4:51 PM MT. The pictures after the switch are the 26 `.webp` at 100% in `research/round7/compose/gallery/world_map/` and the 52 at 125% and 150%, which stand beside them on the planning machine and go to the repo only where a known item names one (`research/round7/compose/known/world_map/`). All 78 pictures now are round 4's, the last drawing round: drawn on other machines from the snapshot of 5:48:58 AM MT, Dec 2 (STATED by the lead, his mail of 6:27 AM MT), the files' times 6:00, 6:13 and 6:24 AM MT, each PASS, each drawn from a layout that is byte for byte that of my count, opened by me 6:28 to 6:37 AM MT. They lie over round 3's (1:21 to 1:42 AM MT, Dec 2). No picture is older than its layout. The gallery of the repo holds the 26 at 100%. No fault seen on them. Round 3's two are gone: the picked plaque's top rim reads clean on the four shapes (the first row of the kit piece `plaque.land` is cleared), and on the computer at 125% every name stands on two lines. Known items: none (`RULES.md`, its last head). The twelve sheets `sheet_<shape>.jpg`, `sheet_<shape>_t125.jpg` and `sheet_<shape>_t150.jpg` in this folder are round 4's since 6:38 AM MT. The cures that came after the first pictures: 4:39 PM MT, a dark line between two lands' grounds on the sideways phone's `scrolled`, `focus_land` and `fully_open`; 5:22 PM MT, the window's top on the iPad at 125% and 150% (P2C-186 (b); `RULES.md` section 2); 7:09 PM MT, a hairline of shadow along that window's top on `focus_land` on the iPad at 150% (`RULES.md` section 4). The 17 `.jpg` sheets in this folder were made before the switch (5:20 AM MT) and show the stand-in plates; no sheet was made again. Rows 7 and 13 above are struck as said in them. What else the switch and the rulings since changed, MEASURED by me in the layouts at 4:41 PM MT:

- Row 9: the computer's plaques are 360 to 444 px wide while locked (with the band and the studs), 73 px high.
- Row 16: the phones' plaque is 261 by 32 pt on the upright phone, one width for the eight. On the sideways phone each plaque is as wide as its own name, 209 to 261 pt (P2C-160 (a)); the painting's three are near one width (STATED, P2C-160 (b): about 190, 195 and 193 pt).
- Row 16a: the tapped box is 261 by 56 pt on the upright phone.
- Row 25: the computer's flags stand 15.5 px clear of the `10/10` pill.
- Row 27: the halo's layer is cut at its two sides only, 10 pt outside the window, the gold glow's reach (P2C-172 (b), (d)).
- The table of what moves: the iPad scrolls 33 pt at 125% (77 pt with a controller); at 150% it pans 102 pt and scrolls 78.5 pt (163 pt with a controller since pass 2, 130 before). Where the game moves the map to a land of the second row, the window's top cuts no plaque through its letters (P2C-186 (b)): the map does not move at 125%, moves 12 pt at 150% by touch with the knight in the second row and 163 pt at 150% with a controller. Since Dec 2, 3:11 AM MT the map has a tail at its end wherever the end stop's top would cut the first row's names (P2C-193 (e), (ac)): it scrolls 147 pt at 125% and 160.5 pt at 150% by touch.
- The upright phone's header: the wallet is 103, 118.5 and 135 pt wide at the three Text sizes, the title plate 202, 186.5 and 170 pt, and `WORLD MAP` is set at 24, 24 and 20. Before the switch it was 28 at 100%.

New differences:

28. K (the kit's piece as drawn). The padlock is the kit's `icon.padlock`: steel with gold studs. `world_map 3` says gold, and UI70 paints a gold padlock. Seen by me on the composed plaques of the four shapes: it reads on the dark plate.
29. R (P2C-96 (c); P2C-160 (d)). The studs are drawn by code from `plate.lesson.stud`, 0.85 of the band across. The painting's rivets are part of the painted plaque.
30. Made worse by a new piece. On the upright phone `WORLD MAP` stands at 24 at 100% where it stood at 28: the kit's wallet plate is 103 pt wide where the stand-in was 94 (`RULES.md`, Open).

STAND-IN after the switch. Kit: none left. Art: six (the realm painting, the fog, the fog as it lifts, the road, the flag poles, the eight lord flags). Library: none.
