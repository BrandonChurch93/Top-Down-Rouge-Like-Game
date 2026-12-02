# The kit switch, dry: what loads, what moves, what it looks like, and the recipe

Written by `kit_switch_runner`, Tue Dec 1, 2026, 10:52 AM MT (clock read). Kit on main ed9c6027 (landing 8, parts data revision 10; the revision is STATED by the lead's mail of 10:15 AM MT). Everything here was done in a scratch copy, `/tmp/kit_switch/dk_compose`, copied from the live tool at 10:15 AM MT. Nothing of the live tool, the live parts or a live picture was changed.

Labels: MEASURED is by me unless another name stands with it. STATED names its file. A PROPOSAL is mine, for the lead.

Three things to know before reading the rest:

- This run is the loader as it stands today. The loader with P2C-130 (a) to (h) was not ready when this was written (no mail had come; the tool builder's copy `/tmp/compose_tool_builder` was still being worked on at 10:49 AM MT). So `plate.row` here is still `plate.row/row`, not `normal_t3`, and Upgrades on the computer has not been drawn again.
- "Better" and "worse" are read from my sheets, which set the live picture left and mine right. I did not open the paintings. Where I say "the painting asks for it", the words are those of the screen's `look/DIFF.md`. Added later: the paintings are opened in section 6.
- The machine was busy all the while (load average 8.7 to 11.1, read with `uptime` between 10:25 and 10:36 AM MT; 5.8 at 10:49 AM MT). Every second below is on that machine, and from Store on I ran two modules at once.

## 1. The load

Command, run in `/tmp/kit_switch/dk_compose`:

`nice python3 load_kit.py /home/user/workspace/tdr_r6/references/kit/parts --table redraw_parts --to parts --report <file>`

| load | when | exit | pieces | loaded | passed / fault / not judged | pieces with no part | tool parts with no piece | report |
|---|---|---|---|---|---|---|---|---|
| plain | 10:15 AM MT, 5 s | 1 | 138 | 48 | 0 / 2 / 46 | 90 | 57 of 105 | `research/round7/reports/kit_switch_runner/LOAD.md` |
| with four `--map` lines | 10:18 AM MT (not timed apart) | 1 | 138 | 52 | 0 / 5 / 47 | 86 | 53 of 105 | `research/round7/reports/kit_switch_runner/LOAD-MAP4.md` |

The plain load gives the same counts as the lead's dry load (`lead/integrate3/LOAD-DRY-landing8.md`: 138 / 48 / 90 / 57). Every picture of this run was drawn on the second load. Its four maps:

`--map seal/star_wax=icon.emblem --map card.frame.cosmetic/frame_3_t2=card.frame.cosmetic.3 --map card.frame.cosmetic/frame_4_t2=card.frame.cosmetic.4 --map card.frame.cosmetic/frame_5_t2=card.frame.cosmetic.5`

No `--caps`, no `--slice`, no edit of the scratch `parts.json`.

### `PIECES.tsv` by what each piece needs

`research/round7/reports/kit_switch_runner/PIECES.tsv`, 138 pieces and 57 tool parts with no piece.

| the 138 pieces | count |
|---|---|
| load by name today | 48 |
| a `--map` line | 4 |
| a map or a template row and a module (pennant.victory/pennant, icon/coin_stack) | 2 |
| a template row | 19 |
| a template row and the library | 22 |
| a template row and a module | 22 |
| a template row and the tool | 5 |
| the lead's choice first (ruled since by P2C-130 (a) to (h)) | 16 |

My mail of 10:18 AM MT gave these without the line of 2, so its figures summed to 88 of the 90. The file was right; the mail was short.

| the 57 tool parts with no piece | count |
|---|---|
| never ordered | 25 |
| landed under another name | 10 |
| UNKNOWN | 9 |
| drawn by code | 5 |
| by code, not painted | 1 |
| ordered, on main, in the first kit's table only (bar.boss.dread, plate.pointed, toggle.track.off) | 3 |
| ordered, not landed (card.frame.evolved, divider, slot) | 3 |
| replaced | 1 |

### Every refusal, with its line

1. Exit 1 on both loads. `load_kit.py:537`: `return 1 if (no_part or no_pic or unknown) else 0`. The cause is pieces with no part only (90, then 86); 0 with no picture, 0 with no known status. The list is `LOAD.md` from line 122 ("Pieces with no part (90)") and `LOAD-MAP4.md` from line 122 ("Pieces with no part (86)").
2. A map onto a name that another piece has taken is dropped and nothing is said. `--map plate.row/normal_t3=plate.row`, dry, 10:33 AM MT (`research/round7/reports/kit_switch_runner/LOAD-DRY-T3.md`): exit 1, nothing on stderr, line 18 shows `plate.row/row | plate.row`, line 129 keeps `plate.row/normal_t3` under "Pieces with no part". The line is `load_kit.py:339`: `part = next((c for c in cands if c and c in mine and c not in taken), None)`.
3. A map onto `button.warn` or `button.danger` cannot land: `load_kit.py:298` leaves every `copy_of` and every `states` row of the template out of `mine`.
4. Five frame sides whose run was "not taken" (`LOAD-MAP4.md` lines 395 to 403): card.frame.dark right (corner 44, run begins 507 in), card.frame.gold right (44, 548), field.text left (33, 442), top (33, 52), right (33, 479).
5. One part changed its kind without being asked: toggle.track.on, plate to fixed piece (`LOAD-MAP4.md`, "Parts whose kind changed").

## 2. Per screen

How the "moved" figures were got. Live layouts do not all stand at Text size 100% (Store's stood at 125% and 150%, Loadout's at 150%, most of Level up's at 150%), and Store's live layouts differed from its module for reasons other than the kit. So from Store on, the old side is not the live layouts but the same scratch tool counted at 100% with `parts.json` as it was before the load (a second light copy, removed after use; the old `parts.json` is kept as `/tmp/kit_switch/work/parts.before.json`). For Upgrades both ways give the same 3,700. Figures are in the layout's own units.

Each screen: counts by `nice python3 make.py <module> --no-render --text-scale all`; pictures by `bash .../slot.sh python3 make.py <module> --shape <shape>` at 100%. Sheets are `/tmp/kit_switch/sheets/<screen>_<shape>.jpg`, live left, mine right. "Whose" is one of tool, library, writer, kit.

Seconds, all MEASURED:

| screen | counts, three sizes | exit | MISS lines in the counts | layouts | computer | iPad | sideways | upright | pictures | render exit |
|---|---|---|---|---|---|---|---|---|---|---|
| upgrades | 24 s | 0 | 0 | 36 | 45 s | 61 s | 61 s | 55 s | 36 | 0 |
| store | 155 s | 0 | 0 | 62 | 46 s | 68 s | 80 s | 105 s | 62 | 0 |
| loadout | 42 s | 0 | 0 | 19 | 20 s | 32 s | 34 s | 32 s | 19 | 0 |
| pause | 10 s | 0 | 0 | 17 | 25 s | 35 s | 31 s | 46 s | 17 | 0 |
| level_up | 46 s | 0 | 0 | 64 | 95 s | 145 s | 187 s (135 s tool, the rest a wait for a slot) | 128 s | 60 | 1 on all four |
| title | 1 s | 0 | 0 | 28 | 21 s | 28 s | 26 s | 30 s | 28 | 0 |
| main_menu | 9 s | 0 | 0 | 46 | 38 s | 90 s (43 s tool) | 91 s (46 s tool) | 41 s | 46 | 0 |

### upgrades (10:18 to 10:25 AM MT). Sheet moment: the first.

- Moved: 3,700 figures in 36 layouts (computer 2,262, sideways 656, upright 482, iPad 300).
  - Computer: TEN plates of `plate.row` stand in view, 55 high each, y 252 to 901, and there is no scrolling list any more, in all nine computer layouts (live: rows 73 high in a list 614 high, content 1,166). REFUND 276 to 224 wide. The card 487 x 721.5 to 556 x 448.5. BUY's word 47.5 to 56. A bank of three singles under the card.
  - iPad: content 1,064.5 to 1,049.5 high; name and price boxes 41 to 46 high.
  - Sideways: list 364 to 377.5 wide; REFUND 124.5 to 143; BUY 175.5 to 143.
  - Upright: REFUND and BUY no longer stack. REFUND 299 x 52 to 114 x 56 beside BUY 177 x 56. REFUND's word 28 to 21.5; BUY's word and price 32 to 23. Card 299.5 to 237 high; list 332.5 to 395.
- Stretched, scratch: button.iconbox 2.50 (a band of 30 px drawn from 12; 27 layouts), floor.parchment 1.51, floor.iron 1.50, button.iron 1.08. Live: floor.parchment 1.51, floor.iron 1.50, header.plate 1.01.
- Better: ten rows in view on the computer ("ten in view" is P2C-121 (f), as the lead's mail of 10:33 AM MT has it); thin-rimmed row plates; `header.bar` with a gold rim and studs (iPad, sideways).
- Worse, and whose:
  - REFUND's word stands on the iron plate's rivets (computer: on all four; upright phone: it touches them). Tool (fault B).
  - A dark block about 40 px wide at the left end of every row plate, under the first letters of the names. Kit and tool (fault C); P2C-130 (a) takes this piece out.
  - The crest is one sprig, off centre, with no seal. Library (fault D).
  - Back's box is a grey block with a thick lit edge. Tool (fault E).
  - The upright pair's words are made smaller. Library or writer (fault G).
  - On the iPad and the sideways phone the selected plate shows an inner rectangle. Library (P2C-130 (a): the selected row's rim and glow are by code, a STAND-IN).
- Not a fault: no line over REFUND with ten in view (the lead's mail of 10:33 AM MT: P2C-121 (f)).

### store (10:25 to 10:33 AM MT). Sheet moment: `tab_card_frames` (painted; the three mapped frames stand in its stock).

- Moved: 3,880 figures in 50 of 62 layouts (iPad 1,922, sideways 1,706, upright 249, computer 3).
  - Computer: only the head `Found weapons`, 278 to 299 wide.
  - iPad: stock 510 x 483 to 514 x 487; tiles 206 to 208 high; BUY 403.5 to 407.5 wide; content 2,146 to 2,166 in eight layouts.
  - Sideways: stock 401 x 213 to 409 x 221; BUY 269 to 277 wide; tiles 184.5 to 188.5 wide.
  - Upright: the selected thing's card 134 to 126 high; BUY 337 to 345 wide; the PLINTH placeholder 155 x 25 to 163.5 x 26.
- Stretched, scratch: button.iconbox 2.50 (47 layouts), floor.iron 1.50, ring.medallion 1.24 (511 px drawn of 411, `tab_weapons_ipad`, 3 layouts). Live: floor.iron 1.50, header.plate 1.01.
- Better: `header.bar` with a thin gold rim and studs; BUY's new gold plate with corner studs; tabs with bronze rims; the panes in a thin line (card.frame.dark).
- Worse, and whose:
  - Back's box is a grey block, all shapes. Tool (fault E).
  - On the upright phone the words WEAPONS, BANNERS, CARD FRAMES and HORSE CLOTH stand where their tabs' end studs are; ARMOUR and DYES clear them. On the sideways phone only DYES clears its studs; the other five words stand on them. Cause not traced: library or tool (fault I).
  - The upright head's crest is the sprig alone. Library (fault D).
- Unchanged though loaded: the three cosmetic frames in the tiles and the preview look the same as live at this size; the star of `icon.emblem` does not show on the header's red seal at this size.

### loadout (10:30 to 10:33 AM MT). Sheet moment: `save_a` (the first).

- Moved: 956 figures in 19 layouts (iPad 389, upright 220, sideways 199, computer 148).
  - All shapes: OUTFITTER narrower (computer 244 to 192, iPad 170 to 131, phones 151 to 121); the rider row 1 to 5 lower in height (113 to 112, 89 to 84, 73 to 68, 78.5 to 73.5).
  - iPad: the starter weapons change form: four upright tiles in one row where two rows of two wide plates stood (12 elements gone, 12 new).
- Stretched, scratch: button.iconbox 2.50 (15), floor.iron 1.50. Live: floor.iron 1.50.
- Better: RIDE OUT's gold face; the `Found weapons` pill with a gold rim and studs; mount tiles in a thin bronze rim with cut corners (upright).
- Worse, and whose:
  - OUTFITTER's word stands on its plate's four rivets, all shapes. Tool (faults A and B: button.small.iron).
  - The dark block at the left end of every `plate.row` group (RIDER, MOUNT, STARTER, Found weapons). Kit and tool (fault C).
  - Back and the two turn boxes are grey blocks. Tool (fault E).
  - Upright: the head of `Found weapons` shows cut at the fold over RIDE OUT, where live shows nothing. Writer or library; not traced.
- Unchanged: the PLINTH placeholder (the plinth has no part yet).

### pause (10:34 to 10:37 AM MT). Sheet moment: `pause_build` (painted).

- Moved: 646 figures in 15 of 17 layouts (sideways 255, upright 205, computer 93, iPad 93).
  - Computer: build rows 146 to 145 high. iPad: rows 96 to 91; content 429.5 to 409.5.
  - Sideways: the `run so far` plate 372 to 347 wide; RESUME's word 21.5 to 25.5.
  - Upright: the four buttons' words GROW: RESUME 19.5 to 27, SETTINGS 18 to 25.5, RESTART 17 to 23.5, LEAVE 17 to 23.5.
- Stretched, scratch: button.iconbox 2.50 (9), panel.crest 1.51 (615.9 px drawn of 407; 13 layouts), floor.iron 1.50, button.iron 1.08, plate.stat 1.06. Live: floor.iron 1.50, plate.stat 1.06.
- Better: HUD plates (level, health, gold, kills) with gold rims and studs; the XP track with a gold line and a pointed end; tabs with studs; rank marks as solid gold diamonds.
- Worse, and whose:
  - The crest is one bare sprig, off centre to the left, stretched 1.51 times, the seal gone. Library (fault D).
  - The words of SETTINGS, RESTART and LEAVE stand on or between the iron plate's rivets; on the upright phone the S of SETTINGS and the E of LEAVE touch rivets and RESUME's word reaches its plate's rim. Tool (fault B). The words grew because the plate now says its ends are clear.
  - The dark block at each build row's left end. Kit and tool (fault C).
  - The Pause button, top right, is a black block with stepped corners. Tool (fault E).
- Unchanged: the panel frame and its corners, the stat plate, slot wells, key caps.

### level_up (10:35 to 10:46 AM MT). Sheet moment: `hand_standard` (checked since: the `m23` sheets carry the label `level_up hand_standard`, section 6).

- Moved: 262 figures in 64 layouts (computer 97, iPad 73, sideways 47, upright 45). Nearly all one figure: the card frame's `slice_pt` (computer 15.429 to 25.588, iPad 10.286 to 17.059, phones 7.714 to 12.794), and the title banner plate 352 to 361 wide (computer), 272 to 279 (iPad). No card's box moved.
- THE RENDER FAILS: exit 1 on all four shapes. 16 pictures of 60 MISS (`hand_fallback_only`, `hand_pick_hold`, `hand_pick_banish`, `hand_reroll_dim_with_items`, each on four shapes), 48 MISS lines, whole in `research/round7/reports/kit_switch_runner/level_up_MISS.txt`. The line: `contrast of text: tool reroll: 2.94 to 1 (letters #b9b1a1 on #666051) (asked >= 3.0 to 1 (disabled label))`, the same for `tool hold` and `tool banish` (2.9 to 1 on #676151 on the computer). Live measures of `hand_fallback_only_computer`: 3.51 to 1, ok. Fault H.
- Stretched, scratch: button.iconbox 2.50 (30), floor.parchment 1.51, floor.iron 1.50, card.frame.default 1.27 (a band of 38 px drawn from 30; 45 layouts), badge.iron 1.25 (4 layouts, at 150%), panel.crest 1.09. Live: floor.parchment 1.51, floor.iron 1.50.
- Better: the cards stand in a gold bevel with cut corners, which the painting asks for (DIFF.md U5); the counter `1 of 3` is a cut-corner plate with a gold rim (U13); the four tools' faces are brighter with a clean rim; card wells with a bronze rim; HUD plates with gold rims.
- Worse, and whose:
  - A used-up tool's label fails contrast (above). Library or kit (fault H).
  - Every small pill (Weapon, Mutation, Evolve Ready, Relic, New, Steel, Holy, `1 of 3`) has a stud hard against each end of its word. Tool (faults A and B: badge.iron, pill.dark).
  - The crest is one sprig, off centre, lying across the head plate's top rim (computer, iPad), no seal. Library (fault D).
  - The Pause box is a black block. Tool (fault E).
- Unchanged: the parchment faces, the strip of slots, the panel frame, the helper lines.

### title (10:37 to 10:39 AM MT). Sheet moment: `returning_resume` (painted).

- Moved: 72 figures in 11 of 28 layouts (sideways 38, iPad 12, upright 12, computer 10). The cannot_save banner 95 to 94, 69 to 64, 61 to 56 high. MAIN MENU's word grows: iPad 54 to 64, sideways 37 to 44, upright 38.5 to 45.5.
- Stretched, scratch: button.iconbox 2.50 (21), fill.goldleaf 1.51, panel.crest 1.51 (17 layouts), floor.iron 1.50. Live: fill.goldleaf 1.51, floor.iron 1.50, button.gold 1.28. The new gold plate is no longer stretched.
- Better: the Resume card's rim is a thin bevel with corner studs; the map thumb's well has a bronze rim; MAIN MENU's plate has four rivets and its short word clears them.
- Worse, and whose:
  - Over DUSK KNIGHT the crest is one bare sprig, off centre, the seal gone (computer, iPad, upright); on the upright phone its leaves cross the tops of K and N. Library (fault D).
  - Settings' box is a grey block with a lit top edge, worst on the phones. Tool (fault E).
  - The empty rank places under the saved run's tiles read as dark teeth on a black band where open diamonds stood. Kit (pips.diamond/empty at that size); for the reference chat.
- Unchanged: the lettering, the divider, the rider, the gold leaf face.

### main_menu (10:39 to 10:44 AM MT). Sheet moment: `saved` (painted).

- Moved: 216 figures in 46 layouts (sideways 152, computer 23, iPad 22, upright 19). LEVEL SELECT's helper line gets more room on every shape (computer 687.5 to 761.5 wide, iPad 378.5 to 431, sideways 248.5 to 286, upright 275.5 to 320.5). Sideways: the Resume card 195 to 191 high.
- Stretched, scratch: button.iconbox 2.50 (34), fill.goldleaf 1.51, panel.crest 1.51 (21), floor.iron 1.50, button.iron 1.39 (343 x 72: 216 px drawn of 156; 16 layouts). Live: fill.goldleaf 1.51, floor.iron 1.50, button.gold 1.28, button.iron 1.21.
- Better: this is the screen the load helps most. The iron plates of LEVEL SELECT and UPGRADES with four rivets and their words clear; the three small buttons with a pale bevel rim; the Resume card's thin rim with corner studs; the NEW badge with a stud each side.
- Worse, and whose:
  - Settings' box (and Back's on the computer) is a grey block. Tool (fault E).
  - The empty rank places are dark teeth. Kit, as on Title.
  - The new iron plate is stretched 1.39 times on the upright phone (was 1.21); its rivets look large and soft. Kit: the piece is 156 px high for a 72 high button.
- Unchanged: lettering, rider, gold leaf face, key discs.

## 3. The faults

### Of the loader (for `compose_tool_builder`)

- A. The redraw measures are never read. `load_kit.py:361` reads `kit_parts_measured.json` `.get('parts', {})` whatever `--table` says; line 370 looks a piece up there by kit id; line 373 lays that where `given_fit` (371) read nothing. The file's `redraw_parts` block is never opened. 18 of the 52 loaded rows carry `slices_b1` in wordings the loader does not read (`rail T caps 110/110 paint px ...`, `L 30 T 30 R 31 B 30 paint px`, `native slices 36 px each side`, `none: laid whole`, and others). Ten got the FIRST kit's measure: button.small.gold 112/112 (the row says 110/110), button.small.iron 54/54 (96/96), badge.iron 36/36 (50/50), badge.gold 51/50 (44/86), card.frame.dark 49/45/44/50 (30/30/31/30), card.frame.gold 43/46/44/52 (39/38/39/37), field.text 33/33/33/32 (caps 83/83), bar.escape.track 151/151 (60/60), scroll.thumb 22/19, plaque.land 31/31 (36 each side). Others got the loader's own fit: button.iconbox 12 (36), cosmetic.3, .4, .5 at 50 (88, 72, 54), banner.danger 41/42 (77/77), section.strip.gold 68/83 (108/108), bar.boss.track 69/69 (79/79), well.art sliced 30 though the row says "laid whole". Proof: `LOAD-MAP4.md` from line 303.
- B. `clear_from` is wrong on the new plates (`load_kit.py:57-71` reads the middle rows only). The new button.iron (1500 x 156) has two rivets at each end, at about a quarter and three quarters of its height, x about 25 to 58 px; its `clear_from` came out 20/22 (was 76/75). button.gold 30/30 (was 84/83). Proof: `/tmp/kit_switch/sheets/upgrades_computer.jpg`, REFUND; `pause_upright_phone.jpg`, SETTINGS and LEAVE. The lead's mail of 10:33 AM MT has this as "clear_from must be the rivets' inner edge".
- E. button.iconbox loads as a frame with a 12 px slice and `slice_pt` 10, so its band is drawn 2.50 times its pixels (30 px from 12) in every layout that has an icon box: a grey or black block. Proof: `python3 compose.py out/pause --stretched` on scratch, first row; any sheet's Back, Settings or Pause box. It follows from A (the row says 36).
- F. Refusals 2 and 3 of section 1: a map dropped without a word (`load_kit.py:339`), and `copy_of` rows that no map can reach (`load_kit.py:298`).
- I (loader or library, not traced). Store's tab words stand on the new tabs' end studs on the phones. The new tabs' `clear_from` is 60/64 and 63/60 (was 30/29). Proof: `/tmp/kit_switch/sheets/store_upright_phone.jpg`.
- Also: a painted icon cannot take a colour by code (`compose.py:639-640`).

### Of the library (for `layout_library_builder`)

- D. `panel.crest` is now one sprig, 407 x 113 (was 1628 x 429 with the seal in it). Every head that lays it alone loses the seal, sits off centre and is stretched up to 1.51 times (Pause, Title, Main menu 615.9 px of 407). Proof: `/tmp/kit_switch/sheets/pause_computer.jpg`. The lead's mail says the library builder has it.
- G (library or writer). Upgrades, upright: once the buttons' ends read as clear, REFUND and BUY go side by side and their words shrink (REFUND 28 to 21.5, BUY 32 to 23). P2C-126 (a) says "the words of BUY and REFUND keep one size". Proof: `/tmp/kit_switch/sheets/upgrades_upright_phone.jpg`.
- H (library or kit). Level up: a used-up tool's label on the new button.small.gold: 2.94 to 1, asked 3.0. Proof: `bash .../slot.sh python3 make.py level_up --shape computer --moment hand_fallback_only`, exit 1; the lines are in `level_up_MISS.txt`. My recommendation: the library's, since P2C-130 (g) gives the disabled plate its own part and the library the pick.

### Of a screen module (for its writer)

- Loadout, upright: the head of `Found weapons` is cut at the fold over RIDE OUT. Proof: `/tmp/kit_switch/sheets/loadout_upright_phone.jpg`, bottom. Not traced further.
- Loadout, iPad: the starter weapons change from two rows of wide plates to one row of four tiles when the plates' measures change. Whether that is wanted is the writer's to say.

### Of a piece (for the reference chat)

- C. plate.row/row (1152 x 194): its `slices_b1` 507/64/99/61 are taken as given; the black face of the picture lies inside the 507 px left slice and shows as a dark block about 40 px wide at the left end of every plate, drawn 55 high on the computer. The kit row's own note: "Order point 3: fault to cure before landing, not a note." P2C-130 (a) takes `normal_t3` in its place.
- button.iron (1500 x 156): drawn 343 x 72 on the upright Main menu it is stretched 1.39 times.
- pips.diamond/empty: at the size of the Resume card's rank places it reads as a dark tooth on a black band (Title, Main menu).
- card.frame.default (1075 x 374): band drawn 1.27 times its pixels on the sideways phone (38 px from 30), 45 layouts.
- ring.medallion (411 x 375): drawn 511 px in `tab_weapons_ipad`, 1.24 times.

## 4. The recipe for the real switch

Times are MEASURED on the busy machine above. The totals are ARITHMETIC on them, not a measure.

1. Keep the way back: copy `parts/parts.json` aside (mine is `/tmp/kit_switch/work/parts.before.json`). The load points at the pictures where they lie and does not copy them (STATED `LOAD.md` line 3), so the kit folder given to the loader must be the one that stays.
2. Load, 5 s: `nice python3 load_kit.py <kit folder> --table redraw_parts --to parts --report <file>` with the four `--map` lines of section 1 and whatever the builders' loader asks for P2C-130 (a) to (h). Expect exit 1 for as long as a piece has no part: that is not a failure of the load.
3. Read the report before anything is drawn: the counts, "Parts whose kind changed", and the measures table. 1 minute by hand.
4. Per module, in this order: upgrades (computer first), store, loadout, pause, level_up, title, main_menu. For each:
   - a. `nice python3 make.py <module> --no-render --text-scale all`, no slot. 1 s to 155 s; 287 s for the seven.
   - b. The four shapes through `slot.sh`, 100%. This also leaves the layouts at 100%; step a leaves them at the last size it wrote.
   - c. `python3 compose.py out/<module> --stretched`. Under 1 s.
5. Slots: `slot.sh` has four. I held one or two; other helpers held the rest, and three of my calls waited 44 to 46 s for one.
6. How long. Renders of the seven modules: 1,552 s of tool time for 268 pictures, 5.8 s a picture. With the counts, 1,839 s, about 31 minutes one after another. By the clock my run took 10:18 to 10:46 AM MT, 28 minutes, two modules at a time, with the sheets read in between. For all 47 modules of the tool (1,152 layouts, counted in `layouts/`), at the same 5.8 s and 1.06 s a layout: about 111 minutes of renders and 20 of counts one after another. Whether four slots at once cut that to a quarter is UNKNOWN: the seconds above were taken with the machine already full.
7. Read one sheet per shape per screen before saying a screen is switched. The checks pass on every fault of section 3 but H.

Must be fixed before the hour is announced:

- A and B together (the loader reads the redraw rows; `clear_from` at the rivets' inner edge). They put words on rivets or studs on four of the seven screens (Upgrades, Loadout, Pause, Level up).
- P2C-130 (a) loadable (fault F), so `plate.row/row` and its dark block go.
- D, the crest: it is on every head.
- E, the icon box: Back, Settings and Pause are on every screen.
- H, Level up's exit 1: with it the switch stops on a red module.
- G, the upright pair on Upgrades, against P2C-126 (a).

Can wait:

- The pieces with no part that need a module (22) or are drawn by nothing.
- The stretched plates and frames of section 3 (button.iron 1.39, card.frame.default 1.27, ring.medallion 1.24).
- The tab studs on Store's phones (I), pips.diamond/empty, the five frame sides not taken, a colour by code on a painted icon.
- The pictures at 125% and 150%.

## 5. What I did not get to

- Upgrades on the computer with the loader of P2C-130 (a) to (h): not drawn, the loader was not ready.
- The paintings were not opened beside my sheets when this was written. Done since: section 6.
- One moment per shape was looked at for each screen (28 sheets). The other 240 pictures were drawn and checked by the tool only; I did not look at them, and they are deleted.
- No picture at 125% or 150%: counts only.
- The other 40 modules: not counted, not drawn.
- The three dry maps the lead ruled against (pennant, coin stack, large skull) were never drawn.
- The second load was not timed apart from the first.
- Three causes not traced: Store's tab studs (I), Loadout's cut head on the upright phone, and why `hand_standard` is or is not the painted moment.

Kept in `/tmp/kit_switch` (150M, MEASURED 10:52 AM MT): the 28 sheets, the scratch tool with its layouts and measures files, the load reports, the moved-figures tables `work/<screen>_moved.tsv`, the stretched tables `work/<screen>_stretched_scratch.md` and `_live.md`, and my working notes `work/notes.md`. It stays for the redraw of Upgrades; it goes when the lead says.

## 6. Beside the paintings (added 11:04 AM MT, clock read, after the lead's mail of 10:59 AM MT)

How it was read. For each of the seven screens and each of the four shapes I set the painting over (or beside) my picture of the same moment: 28 scratch composites, all opened by me. The painting is the painting's half of the screen's own look sheet in `out/<screen>/look/` (the sheet DIFF.md lists), not the original file; mine is the right half of my sheet in `/tmp/kit_switch/sheets/`. Each composite was read at 875 to 1,114 px wide, so the painting stood at about 500 to 1,100 px: a detail under about 2 px is not judged. Everything below is SEEN by me unless a file is named. My pictures are of the loader as it stood at 10:15 AM MT on ed9c6027 with the four maps; nothing of P2C-130, P2C-135 or P2C-138 is in them.

Three things seen on every screen, said once:

- The iron button. Every painted iron plate here carries one rivet at each end. Mine carries two at each end, four in all, on every shape. That is the piece: `redraw/button.iron.normal.png` (1500 by 156 px), opened by me, has two rivets at each end. Whose: the kit (or the order). Not a fault of the tool.
- The crest. Every painting that has a crest shows a red seal with a star between two sprigs. Mine shows one sprig and no seal (fault D; the piece `redraw/panel.crest.crest.png` is one sprig, opened by me).
- The icon box. Painted: a dark cut-corner plate with a thin gold rim (gear, pause) or a worded `BACK` plate with an arrow. Mine: the arrow or gear in a grey block on the iPad and the phones (fault E); on the computer a small dark box.

By P2C-135 (a) a word on a rivet is a MISS once it is built. That makes fault I (the Store's tab words) a MISS, and it will also catch the words named under Store, Loadout and Pause below.

By P2C-138 (11:03 AM MT, STATED by the lead's mail) six more stat icons landed on c521c4be. The lettered discs named under Upgrades below should leave with the next load; I have not drawn that.

### upgrades

Paintings (DIFF.md lines 23 to 26): computer Round 5 `UI37-1_m1`; iPad `UI72-2_m1`; sideways `UI72-4_m1 take 2`; upright `UI72-3_m1 take 2`. The look sheet is `forge_save_a_<shape>.jpg`. My picture is the list's first moment (rank 0, wallet 461), so the numbers and the selected row differ and only the pieces are compared.

- Computer. Now as painted: ten rows in view; row plates with a thin rim; the head pills `MIGHT` and `SINGLE PURCHASES` with a gold rim and end studs; the panel's frame with corner studs. Still differs: a painted picture for each stat where mine has lettered discs (P2C-130 (f) and P2C-138, not loaded here); painted gold diamonds for the ranks where mine shows empty squares (the piece pips.diamond/empty); `BACK` (above); `REFUND` painted with one rivet each end and its word clear, mine four rivets with the word on them; the single purchases painted with pictures and helper lines, mine with lettered discs; the forge scene behind (art owed).
- iPad. Now as painted: rows as thin-line plates; the parchment card. Still differs: the painted header has a flourish each side of the title and no seal, mine a gold-rimmed bar with a red seal left of the title; the painted selected row is filled gold, mine an inner rectangle; the dark block at each row's left end (fault C); the painted pair stand side by side at the card's foot, mine `BUY` over `REFUND` (P2C-118 (b), STATED in DIFF.md D5).
- Sideways. Now as painted: `REFUND` and `BUY` side by side at the card's foot; thin-line rows. Still differs: the painted pair are plain large plates without rivets; the red seal in my header (painted: a flourish under the title); the dark block on the rows.
- Upright. Now as painted: `REFUND` and `BUY` side by side at the card's foot. Still differs: the painted pair are equal in width with large equal words, mine 114 and 177 wide with smaller words (fault G); painted a small crest over the title inside the header, mine a sprig above the header; the dark block on the rows.

### store

Paintings (the sheet's own label; `look/RULES.md` line 7 names UI75-1 to UI75-4): computer `UI75-1_m5`; iPad `UI75-2_m5`; sideways `UI75-4_m5` take 2 (the label reads `UI75-4_m5_t2`); upright `UI75-3_m5`. Moment `tab_card_frames`.

- Now as painted, on the four shapes: `BUY` as a gold plate with cut corners and a rivet each end, dark word and coin stack; the tabs as cut-corner plates with a stud each end, the selected one gold; the wallet pill; Riveted Iron, Carved Oak and Gold Filigree are the painted frames in the stock and over the plinth's place; on the sideways phone the preview left and the stock right; on the upright phone the tabs three by two and the name over `BUY` at the foot.
- Still differs, the kit's or the load's: the plinth is the purple `PLINTH` block where the painting has a round stone plinth (P2C-130 (h), not loaded here); `Standard Frame` is the purple `ART` block where the painting shows a gold-lined frame; the star does not show on my red seal (the mapped `seal/star_wax` is a red star, 115 by 120 px, opened by me; red on red at this size); the stock's cards have a flat grey rim, the painted ones a thin double line with corner studs and a glow on the selected; the painted panels stand in a heavy iron frame with rivets, mine in a thin gold line.
- Still differs, the tab words: on the sideways phone and the upright phone the words reach the studs (`WEAPONS`, `BANNERS`, `CARD FRAMES`, `HORSE CLOTH`; `ARMOUR` on the sideways phone). On the iPad too, which my fault I did not name: the six words fill their plates from end to end and I see no stud beside them. The painted iPad and sideways phone set `CARD FRAMES` and `HORSE CLOTH` on two lines in tabs of equal width.
- Still differs, not the kit's: laurels and a rule each side of the seal in the painted header, mine one line (R, DIFF.md row 21); the painted frame in the preview holds a sword card, mine is empty; the key hints at the computer's foot.

### loadout

Paintings (DIFF.md lines 16 to 17): computer, iPad and sideways Round 5 `UI38-1`, `UI38-2`, `UI38-4`, moment 1; upright Round 6 `UI73-3_m1 take 2`. Moment `save_a`.

- Now as painted: `RIDE OUT` as a gold plate with a rivet each end; `OUTFITTER` as a dark iron plate; the wallet pill; the `Found weapons` label as a pill with end studs; the selected starter and the selected mount with a gold rim; padlocks on the locked heads.
- Still differs, the kit's or the load's: the purple `PLINTH` block where the painting has a round stone plinth with curved gold arrows; `OUTFITTER` with four rivets where the painting has a plain rim, its word against the rivets on the iPad and the sideways phone; the dark block at the left end of the `RIDER`, `STARTER` and found-weapons plates (fault C); the turn arrows and Back as grey blocks on the iPad and the phones (fault E); the painted rows stand in iron-rimmed panels with corner studs, mine in thin-line plates.
- Still differs, not the kit's: the painted header is a framed plate with seal and laurels, mine the word with a thin rule each side; the painted rider holds a raised sword, mine a couched lance; the hall behind the rider on the upright painting (art); on the upright phone my `Found weapons` label is cut by `RIDE OUT` (the module's, named in section 3).

### pause

Paintings (DIFF.md line 14): computer `UI61-1_m1b`; iPad `UI61-2_m1b`; sideways Round 5 `UI26-4 m1`; upright Round 5 `UI26-3 m1`. Moment `pause_build`.

- Now as painted: the panel's iron frame with corner rivets and a gold inner line; `RESUME` as a gold plate with the play disc; `SETTINGS`, `RESTART` and `LEAVE` as riveted iron plates; `BUILD` gold and `STATS` dark; the numbers plate with cut corners; the build rows with a picture tile, a gold name, rank marks and the partner's line; the HUD's pills.
- Still differs, the kit's or the load's: the crest (above), which on mine is one large sprig that laps the frame's top; four rivets on the iron buttons (above); the pause button is a black block (fault E); `Hits taken` carries a lettered disc; the painted tabs are one joined pair, mine two plates with studs.
- Still differs on the upright phone: my four buttons carry no icon and the words `SETTINGS` and `RESTART` reach the rivets; the painted ones have an icon and a smaller word.
- Still differs, not the kit's: five places of rank marks where the painting shows only the held (R, DIFF.md row 2); the HUD at full strength with no slot rows (R, DIFF.md row 10); on the sideways phone `RESTART` and `LEAVE` side by side where the painting stacks four; the key caps and hints on the computer.

### level_up

Paintings (DIFF.md lines 6 to 7): computer `UI58-1`; iPad `UI58-2`; sideways `UI58-4`; upright `UI58-3`. The look sheet `m23_<shape>_100.jpg` carries the label `level_up hand_standard`, so my moment `hand_standard` is the painted one (section 2 left that unchecked).

- Now as painted: parchment cards with a gold rim; the kind pills dark with a gold rim; five rank diamonds, the unheld dark; `Reroll`, `Hold` and `Banish` gold with an icon, `Skip` dark with a pale rim; the `1 of 3` pill; on the computer and the iPad the title in an iron plate.
- Still differs, the kit's or the load's: the crest (above); the painted tool buttons are cut-corner plates with a rim line and a large icon, mine plain gold plates with a small glyph (a pin for `Hold` where the painting has a bookmark); the painted `Steel` and `Holy` are a silver and a gold plate, mine dark pills with studs; a lettered disc for the Mutation's horseshoe; the pause button a black block (fault E).
- Still differs, not the kit's: the slots are painted as two rows of six framed tiles in an iron panel, mine one row of twelve small tiles; on the sideways phone the painting has the title at the top and the four tools in a row at the foot, mine the title and the tools down the right side; on the upright phone the painting has a note under each tool, mine none; the key caps on the computer.
- Fault H (the disabled tool's label) is not seen here: no tool is disabled in this moment.

### title

Paintings: UI67, and UI68 for the Resume card (`look/RULES.md` line 7). The look sheet `returning_resume_<shape>.jpg` carries no label. For the lead: DIFF.md line 65 names `UI67-1 and UI67-2 m3 (returning_resume)` for the computer and the iPad, and RULES.md line 7 says of UI67 `no painting of the iPad or the computer`. The two files pull apart. The sheets show a painting on all four shapes. My recommendation: DIFF.md's line stands and the Title writer corrects the clause in RULES.md; I did not open the folder of originals to settle it.

- Now as painted: the gold Resume card with two rows of six slot tiles and rank marks; `MAIN MENU` as an iron plate; the gold lettering; the gear at the top right.
- Still differs, the kit's or the load's: the crest (above; none on my sideways phone, where the word stands alone, STATED DIFF.md line 119); the painted card has cut corners, a rivet at each side and a glow, mine square corners, a thin rim and no rivet; the painted card's picture is a painted ruin in a cut-corner frame, mine a patch of ground in a dark square; the empty slots are painted dark, mine pale gold; `MAIN MENU` with four rivets (above); the gear a grey block on the iPad and the phones (fault E).
- Still differs, not the kit's: the painted scene, mine the purple ground with `ART OWED: Title painting`; the rider painted large with a sword, mine smaller with a lance.

### main_menu

Paintings (`look/RULES.md` line 7): computer `UI68-1`; iPad `UI68-2`; upright `UI68-3`; sideways `UI68-4`; moment 1 (DIFF.md line 75). Moment `saved`.

- Now as painted: `LEVEL SELECT` with its second line and `UPGRADES` as iron plates; `STORE`, `STABLE` and `CODEX` as cut-corner plates with a thin rim; the `NEW` pill over `STORE`; the coin stack on `STORE`; the wallet pill; on the upright phone no icon on the two iron plates.
- Still differs, the kit's or the load's: lettered discs (`CA`, `CR`, `HO`, `BO`) where the painting has a keep, crossed swords, a horse's head and an open book; four rivets on the iron plates (above), large on the two phones; the Resume card as on the Title; the gear a grey block on the iPad and the phones (fault E); on the upright phone the painted slots stand on the card with no tile, mine in tiles.
- Still differs, not the kit's: no crest on mine (the word alone, STATED DIFF.md lines 130, 131 and 165); the painted scene; on the sideways phone the painted doors stand under the stack at the left, mine at the right under the rider; the worded `BACK` on the painted computer.

### What this adds to section 3

- New, for the lead: the iron button's four rivets against the paintings' two (the piece's). It is on every screen of the seven.
- New, for the tool builder: the Store's tab words fill the plate on the iPad as well as on the phones.
- New, for the lead: the two Title files that pull apart (above).
- Nothing here changes the split of faults A to I.

### Also changed with this section

- `PIECES.tsv`, three lines, by P2C-135 (changed 11:03 AM MT): `button.warn/normal` (loads as `button.warn.painted`, drawn by nothing; `button.warn` stays the tinted copy of button.iron, `#5D2B28`), `button.danger/plate` and `button.danger/plate_c_t1` (the painted plate, both takes, face set by code to `#CC2C16`). The `need` cells and the counts of section 1 are as they were.
- The kit folder stood at c521c4be at 11:03 AM MT (MEASURED, `git rev-parse`; I did not move it). My scratch load is still the one of ed9c6027; the next load takes landings 9 and 10.
- The 28 composites were scratch and are deleted. The 28 sheets and the scratch tool are kept, as the lead asked.

Note, 12:57 PM MT, Dec 1: the dry run's notes under `/tmp/kit_switch/work/` were deleted for the disk, except `parts.before.json`. What followed the switch is in `SWITCH-RUN.md`.

Note, 1:04 PM MT, Dec 1: the dry run's tool copy `/tmp/kit_switch/dk_compose` named in this file was deleted for the disk by the lead's word of 1:04 PM MT.
