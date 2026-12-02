# Outfitter: composed against the references

Loadout layout writer, Mon Nov 30, 2026, 9:30 PM MT. Labels: MEASURED (sheet opened, or a number from the tool), STATED (a named file), UNKNOWN.
Letters: R a ruling says so; F a floor cannot be held otherwise; C the plan corrects the painting's content; K the kit or the art lacks the piece; B to be rebuilt to the reference.

## Sheets (MEASURED: made with `g2/look/sbs.py`, each opened whole)

Composed pictures: Text size 100%, made 9:10 to 9:14 PM MT on the library of 8:25 PM. `compose.py` changed at 9:16 PM, after them. Sheets made and opened 9:19 to 9:22 PM MT.

| Moment | Shape | Reference | Sheet |
| --- | --- | --- | --- |
| owned_equip | upright phone | Round 6 `UI74-3_m1 take 2` | `owned_equip_upright_phone.jpg` |
| owned_equip | sideways phone | Round 5 `UI39-4` | `owned_equip_sideways_phone.jpg` |
| owned_equip | iPad | Round 5 `UI39-2` | `owned_equip_ipad.jpg` |
| owned_equip | computer | Round 5 `UI39-1` | `owned_equip_computer.jpg` |
| locked_look | upright phone | Round 6 `UI74-3_m2 take 2` | `locked_look_upright_phone.jpg` |

- MEASURED: the Round 6 clean folder holds the upright phone only for UI74 (two pictures). The other three shapes use the Round 5 pictures the Round 6 entries follow (`tdr/references/drafts/round-5/`, UI39-1, -2, -4; one moment each, 1440 px wide).
- No reference: `locked_look` on sideways, iPad and computer (it carries over `owned_equip`'s design on that shape with the action bar of `UI74-3_m2 take 2`); `tab_dyes`, `tab_banners`, `tab_card_frames`, `tab_horse_cloth`, `grid_scrolled`, `focus_tab_grid` (never drawn; they carry over `owned_equip` on their shape).
- Scale: the upright reference is 902 by 1744 px (0.517 against the phone's 0.461), so on the sheet it is 441 pt wide beside a 393 pt screen; widths read from it are about 12% large. Sizes below are read on the sheets and are rough.

## Arrangement (what stands where)

Upright phone, `UI74-3_m1 take 2` and `m2 take 2`:

1. B (R today). Header: a worded BACK plate and the title centred in its own plate. Composed: arrow box, title at the left. STATED: LR332 (6) L4; goes to G2R-13.
2. R. No wallet is painted. Composed: the wallet at the header's right. STATED: M48 (LR425), rule WL.
3. B. Order: preview, then the tabs three over two, then the looks, then the action. Composed: tabs first, then the preview. STATED `SCREENS-menus.md:500`: "Preview above one picker at a time". My order has no ruling behind it.
4. B. The name of the look in focus stands in a plate at the foot of the preview, between the two turn arrows. Composed: a plate across the top of the preview (my proposal 4, not ruled).
5. B. Preview about 215 pt high, figure and plinth about 165 pt. Composed 183 pt high, figure and plinth about 100 pt.
6. R for the columns, B for the card. Looks: three columns of row cards (bust at the left, name at the right on two lines), 125 by 56 pt, twelve seen. Composed: two columns of tall cards 156 by 101 pt, about five seen. STATED `SCREENS-menus.md:486` (LR316): name at 16 pt on up to two lines, "the cell is as wide as the longest name of its tab needs and the number of columns follows". My sum from the named sizes: three columns in the 345 pt room give a cell of about 108 pt; with the 12 pt inset and a 48 pt picture at the left about 28 pt is left for words. MEASURED with the library: the longest words are `Dragonslayer` 115 pt and `Gravewarden` 114 pt at 16 pt. Two columns of row cards leave about 88 pt: still short for those two.
7. B. Action: an iron bar across the foot with EQUIP as a gold plate on its right half (about 155 by 59 pt). Composed: one gold button across the page, 56 pt.
8. B. `locked_look`: `Buy this look in the Store.` centred in the same iron bar with ornaments, in the bold serif at about 19 pt. Composed: a 14 pt line with a padlock at the left on the bare ground, no bar.
9. R for the cell, and a fault of mine in the picture. Painted: the achievement card holds its name, `ACHIEVEMENT` and `Rider of Every Beast: 0 of 9` (four lines). Composed: the card reads the name and `ACHIEVEMENT`; the task stands in the lower area only while that look is in focus. STATED LR316: where the task does not fit the cell on two lines it goes to the lower area. MEASURED (layouts built in memory at 7:51 PM; the upright and computer pictures opened): at 100% the task fits no cell on any of the four shapes, and `locked_look` focuses a Store look, so the words `Rider of Every Beast: 0 of 9` are on none of the four 100% pictures of that moment. The list's entry names them. UNKNOWN whether they showed before the 12 pt card inset.
10. C. The reference focuses Lion Knight; composed focuses Old Legion. STATED: the plan's Store line names Old Legion as an available look; the moment asks only for a locked Store look.

Sideways phone, Round 5 `UI39-4`:

11. B. Left panel: figure on the plinth about 215 pt high with the nameplate at the panel's foot. Composed: preview about 175 pt high, figure about 62 pt, nameplate at the top.
12. F for the size, B for the place. Tabs: one row over the looks, in the right column only, each about 101 by 28 pt. Composed: one row across the whole page, 48 pt high. STATED `SCREENS-menus.md:486`: "each tab control meeting the touch floor". The right-column place is B; it costs width: five tabs in today's 456 pt column are 85 pt each, under the tab's least width of 88 pt (`rules.json`), so the left pane would narrow from 269 to about 246 pt; `CARD FRAMES` and `HORSE CLOTH` take two lines either way (as composed does now).
13. C for names, B for the tile. Looks: six columns by two rows of bust tiles about 84 by 92 pt, no names. Composed: three columns of 135 pt cards with names, 1.5 rows seen. STATED line 486: every card carries its name at 16 pt.
14. B. EQUIP at the bottom right under the looks, about 204 by 47 pt. Composed: at the foot of the left pane. STATED line 500: "Ride Out or Equip outside its scroll" (either place holds it). Cost: under the looks it takes 60 pt from a list that is 181 pt high.

iPad, Round 5 `UI39-2`:

15. B. Tabs in one bar across the page under the header. Composed: over the looks in the right pane, where `CARD FRAMES` and `HORSE CLOTH` take two lines.
16. B. Left panel holds figure, nameplate and EQUIP inside one frame, nameplate over EQUIP at the foot. Composed: nameplate at the top of the panel; EQUIP under the panel, outside it.
17. C for names, B for the tile. Looks: four columns of square bust tiles about 138 pt, three rows seen. Composed: three columns of cards 161 by 115 pt with names.

Computer, Round 5 `UI39-1`:

18. MATCH in arrangement: figure left; tabs and four columns of looks right.
19. B. Nameplate and EQUIP inside the left panel at its foot. Composed: nameplate at the top, EQUIP under the panel across the pane.

## Size and weight

20. B (sizes with G2R-13). Title: painted capitals about 27 pt high on the upright phone, composed about 20; on the iPad and computer the painted title is about twice the composed.
21. B. Tabs, upright: painted about 130 by 58 pt, word about 24 pt. Composed 109 by 48 pt, word 15 pt.
22. B. EQUIP: painted word about 32 pt on 59 pt. Composed 19 pt on 56. iPad painted about 295 by 66 pt, computer about 500 by 100 px.
23. B. Nameplate: painted word about 22 pt in a plate 39 pt high. Composed 16 pt.
24. B. Turn arrows: painted boxes about 57 pt with gold arrows. Composed 48 pt, cream arrows.
25. MATCH, near. Look names on cards: painted about 15 pt bold serif cream; composed 16 pt (line 486).
26. B. The picture on a card: painted bust about 50 pt high filling the card's left half; composed a whole rider about 35 pt high in the card's top.

## Trim

27. K. Looks are painted as helmet busts. STATED `art/art_index.json` `portrait_rule`: no portrait was drawn; the body cut-out stands in. Composed: the whole rider on each card.
28. K. The courtyard behind the preview and the plinth: no such art. Composed: plain panel, `PLINTH` placeholder.
29. R. Locked looks: Round 6 paints them in full colour with no padlock; Round 5 with a padlock at the foot. Composed: darkened, padlock at the top right. STATED LR243 (1): "drawn darkened with the padlock". On the sheet the darkened cards read as nearly black and all alike: to show the lead.
30. C. Round 5 paints the nameplate gold on the sideways phone. STATED line 486: "a dark-iron nameplate, never styled like a gold primary button".
31. B (library). Crest, laurels and divider at the title; studs on tab plates and cards; gold rim on the preview frame.
32. K. EQUIP's hammered amber face (LOOK.md, kit row).
33. B. `EQUIPPED`: Round 5 sets it on a small plate over the tile's foot; Round 6 as gold words under the name. Composed: gold words under the name, as Round 6. MATCH with Round 6.

## How I would rebuild each B, and what I need

- Header (1, 20, 31): the library's title banner when G2R-13 gives it; the wallet stays (M48).
- Upright order (3): preview, tabs, looks, action.
- Preview (4, 5, 11, 16, 19, 23, 24): the nameplate at the foot, between the turn arrows on the phones and over EQUIP inside the panel on iPad and computer; the figure takes the height that leaves. Need: a nameplate part at the size G2R-13 gives; plinth and backdrop art (K).
- Look cards (6, 13, 17, 26): a row card with a square picture tile at the left and the name at the right; two columns on the upright phone, the number of columns from the names on the others. Need: a card whose inset is thinner than 12 pt, or leave to break `Dragonslayer` and `Gravewarden` nowhere and give them a wider cell; bust art (K) or a head crop of the body cut-out.
- Achievement task (9): the task on the card where the row card's words column holds it on two lines; else the picture of `locked_look` scrolls so an achievement card is in view and the lead rules whether the lower area may show the task under the focused look's line.
- Action bar (7, 8, 14, 22): one iron bar at the foot that holds either EQUIP at its right or the lock line centred, so nothing moves between the two moments. Need: a dock bar part.
- Tabs (12, 15, 21): iPad across the page; sideways in the right column where five fit on one line each.

## Counts

33 lines. B 22 (1, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16, 17, 19 to 24, 26, 31), R 5 (1 today, 2, 6, 9, 29), F 1 (12), C 4 (10, 13, 17, 30), K 3 (27, 28, 32), MATCH 3 (18, 25, 33). Lines 1, 6, 12, 13 and 17 carry more than one letter.

## After G2R-13 Part 1 (added 10:22 PM MT): each B line, its part and its size

Sizes are Part 1's named values (upright, sideways, iPad, computer); nothing here is built yet. Widths are MEASURED with `dk.measure.width`, styles `item_name` and `tab_selected`, on the styles of 10:20 PM (before the stamp).

| Line | Built with | Size (point) |
| --- | --- | --- |
| 1, 20, 31 | Head over the painting: Back box, title, wallet plate (M48 stands). Part 2 gives the form (point 27) | Back box 48, 48, 64, 72 (13); `title` 28, 28, 48, 72 (7); wallet plate 34, 34, 46, 64 (23) |
| 3 | Upright order: preview, tabs, looks, foot bar | |
| 4, 16, 19, 23 | Name of the look in focus on an iron plate at the preview's foot, between the turn arrows | `head` 24, 24, 40, 55 (7) |
| 5, 11 | Figure takes the height the rest leaves; no fixed 110 | `STAND-IN` for plinth and courtyard (1, K) |
| 24 | Turn arrows as arrow boxes, gold arrow | Back box 48, 48, 64, 72 (13); question in OPEN.md |
| 6, 13, 17, 26 | Look card: thin-rim picture tile at the left, name at the right. Columns: question in OPEN.md | point 29; 18 where the cell holds the longest word, else 16 Bold for the whole grid on up to two lines (correction 10); upright two columns: 16 |
| 29 (was R) | Now B: locked looks in full colour, padlock at the foot | point 30 |
| 7, 14, 22 | Foot bar, iron; EQUIP as `main` on its right half | 56/32, 52/30, 80/38, 102/56 (13, correction 1) |
| 8 | Lock line centred in the same foot bar | `label` 20, 20, 26, 32 (7, correction 2: "a prompt's lines"); `Buy this look in the Store.` is 240.5 pt at 20, fits 345 |
| 12, 15, 21 | Tabs as `tab`; a word on one line (17). Upright three over two: the lower two are halves, since `CARD FRAMES` is 132.4 pt at 18 and a third of the row is 109.7 | 52/18, 52/18, 60/26, 72/35 (13, corrections 1 and 5: 18, then 15) |

My proposals against Part 1 point 2:
- 4, nameplate at the top of the preview: falls. `EQUIPPED` as gold words: stands, as Round 6 paints it.
- 5, locked darkened: falls (point 30).
- 6, card names 16 pt cream: the size is LR316's; ruled at 10:24 PM (correction 10): 18 where the cell holds, else 16 for the grid. The cream falls to the painted ink of the card.
- 7, the lock line in EQUIP's place: stands, as painted (`UI74-3_m2 take 2`).
- 8, sideways tabs across the page at 100%: falls unless Part 2 names it; question in OPEN.md.
- Tab words on two lines (`CARD FRAMES`, `HORSE CLOTH`): fall (point 17).
- The 150% give-ups (`FIGURE_LEAST = 32`, the unplated name): cures at Text size 150% only (point 11), measured again after the stamp.
