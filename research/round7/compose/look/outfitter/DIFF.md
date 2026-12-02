# Outfitter: composed against the references

Loadout layout writer, Tue Dec 1, 2026, 4:22 AM MT. Written again after P2C-45 (3:10 AM) and the library's fourth stamp (4:05 AM).
Labels: MEASURED (a number from the tool, or a sheet I opened), STATED (a named file), UNKNOWN.
Letters: R a ruling says so; F a floor cannot be held otherwise; C the plan corrects the painting's content; K the kit or the art lacks the piece; B to be rebuilt to the reference.

## Part B, first half (Loadout layout writer, Tue Dec 1, 2026, 1:48 PM MT; counted, not rendered)

Everything under this section is of 4:22 AM, before the kit switch (the pieces of 11:51 AM, the library's seventeenth stamp of 12:17 PM): its numbers and its pictures are old. The numbers that hold now are in `RULES.md`. The sheets are made again in the second half. The Outfitter is accepted as built to P2C-45 (a) to (g) (P2C-143 (s), sheet item 103).

- Ended at the switch (K no longer): row 5's plinth (kit 3.32 `plinth`); row 9, the thin line round the looks (drawn, `box.block`: item 103, item 58); row 12, the tabs (1.7 `tab`); the `Equipped` pill of row 7 (1.10 `pill.dark`); EQUIP's face (2.1 `button.gold`). Still K: the hall, the busts, the default banner and card frame, the tick badge, the code-drawn tiles, the `{goal}` words.
- Row 4 is no PROPOSAL now: the iPad's arrows at 36 pt are accepted (item 103). Row 2's `names of 56` are 69 (MEASURED 1:10 PM: 19, 24, 13, 7, 6); one asks two lines on the iPad's plate, the same one.
- New, R (item 103): the line takes 16 pt of the looks' width (22 px on the computer). On the upright phone Dyes takes one column at 100% for row 10's two (P2-49's fallback; `RULES.md`, Open 1). On the other three shapes the preview gave the width (`RULES.md`, Open 2), so the windows of rows 13 and 16 keep their widths and the computer's nineteen armours stand with no scroll.
- New, R (P2C-147 (j)): the window's foot is raised at rest inside the line (`rest_foot`); the amounts are in `RULES.md`.
- Row 13's five columns are four over 100% on the sideways phone: at 125% by the switch (so it stood before my edits), at 150% by the line's 16 pt. Changed by the switch, not by me: the upright title's plate is given up at 125% as at 150%.
- Count: 1:38 to 1:47 PM MT, 33 layouts a size, lint PASS at the three Text sizes, exit 0.

## Count and pictures (MEASURED)

- `make.py outfitter --no-render --no-board --text-scale all` at 4:08 AM: exit 0, 33 layouts a size, 0 stops, 0 warnings. `dk.measure --fit-layout --longest layouts/outfitter/*.json`: 0 misses in 33 files; in memory at 125% and 150%: 0 misses.
- Pictures made 3:56 to 4:05 AM through the slot wrapper, every run PASS, exit 0: 33 at Text size 100% (upright 9, sideways 8, iPad 8, computer 8); `owned_equip` on the four shapes at 125% and at 150% (8). 41 in all. The pictures of the old build are deleted.

## Sheets (made with `g2/look/sbs.py`; each opened whole by me, 3:58 to 4:07 AM)

| Moment | Shape | Reference |
| --- | --- | --- |
| owned_equip | upright | Round 6 `UI74-3_m1 take 2` |
| locked_look | upright | Round 6 `UI74-3_m2 take 2` |
| owned_equip | sideways, iPad, computer | Round 5 `UI39-4`, `UI39-2`, `UI39-1` |

5 sheets: `out/outfitter/look/<moment>_<shape>.jpg`. The other moments have no painting of their own. Also opened, small, side by side: `owned_equip` on the sideways phone and the iPad at 125% and 150%, on the upright phone at 125%; `locked_look` and `tab_dyes` on the two phones.

## Differences

Every shape:

1. R. Back is an arrow box; the wallet stands in the head (M48; the paintings have none).
2. R (P2C-45 (a)). The preview: the name plate across the frame's foot, one line of `name_l`; a turn arrow over each of its ends; the figure on its plinth in the room above. The upright painting has the plate between the arrows. MEASURED at 100%:

| Shape | Preview | Figure | Plate | Arrows | Names of 56 on two lines |
| --- | --- | --- | --- | --- | --- |
| Upright | 361 by 190 | 167 by 114.5, 123.5 high with the plinth | 339 by 47.5 | 52 | none (longest 308 of 317) |
| Sideways | 360 by 233 | 218 by 149.5 | 338 by 47.5 | 52 | none |
| iPad | 427.5 by 408 | 297.5 by 204 | 405.5 by 58 | 64 | one: `Black and white dye, quartered`, 439 of 383.5 |
| Computer | 801.5 by 565.5 | 599.5 by 410.5 | 773.5 by 78.5 | 76 | none |

3. B (library). The plate is 47.5 high on the phones where 36 is painted: one line of `name_l` inside the dark card's inset of 11. The upright figure with its plinth is 123.5 high where about 160 is painted (it was 120 by 82, figure alone, before the point).
4. F, PROPOSAL (iPad at 100%). The plate's second line would cover the arrows over its ends. Built: the arrows stand 36 pt over the plate at every name on this shape (fixed for the shape and the Text size, so nothing hops with the name), and the figure stands over them, 297.5 wide; with no two-line name it would be about 345. Seen on the sheet: a bare band between the plinth and the plate, with the arrows in it.
5. K. The hall and the plinth: plain ground and the `PLINTH` placeholder. Bust pictures: the art has body cut-outs only, so each tile's picture is the whole rider, small. The default banner and the default card frame have no art: the marked `ART` box.
6. R (P2C-8). The padlock stands on the picture, centred at its foot. Match.
7. R (P2C-29, P2C-11, P2C-45 (d), (e)). The foot bar: EQUIP at the trailing end, as wide as its word asks; `Buy this look in the Store.` centred, in `name`, cream; on the worn look the `Equipped` pill at the trailing end and no button. Under the looks on the two phones, under the preview on the iPad and the computer (under the looks on the iPad at 150%).
8. R (P2C-45 (f)). One title plate on four shapes, no seal, no laurels. Round 5 paints both on the three wide shapes.
9. K (STAND-IN). The thin line of the panel round the looks is not drawn; the kit has no thin frame.

Upright phone (`UI74-3_m1`, `_m2`):

10. F. Painted three columns of looks; built two wide tiles, 170.5 by 53.5 (P2-49). `EQUIPPED` and `ACHIEVEMENT` stand under the name on the tile.
11. MATCH in place. Head, preview, tabs in two rows, looks, foot bar.
12. B (library). The tabs: painted flat iron plates, the chosen one gold; built the kit's tab with its glow.

Sideways phone (`UI39-4`):

13. R (P2C-45 (b)). Picture tiles with no name, 64 by 61.5, five columns, two whole rows at rest in a window 364 by 150 (ten looks in view; painted twelve in six columns). Six columns would give tiles under 64 beside a preview as wide as its figure asks (MEASURED: the figure asks 366; 360 leaves five whole columns). Gold rim on the look in view, the tick badge on the worn one, the padlock at the picture's foot.
14. R (P2-23). The tabs in one row across the page; painted over the looks in the right column.
15. R (P2C-45 (b2)). Over 100% the plate stays at the preview's foot. MEASURED: at 125% one name asks two lines, the window is 138 high, two whole rows; at 150% four names ask two lines, the window is 99 high, one whole row and a cut second.

iPad (`UI39-2`) and computer (`UI39-1`):

16. R (P2-49, P2C-45 (c)). Wide tiles with the name: iPad 255 by 68, two columns (three on Banners, Card frames, Horse cloth); computer 326 by 73, three columns. Painted: four columns of busts with no name.
17. B. Painted, EQUIP stands inside the preview's panel under the plate; built in the foot bar under the preview.
18. Computer: the nineteen armours do not fill their room; bare ground under them. The caps `[` and `]` stand under the turn arrows.

Text size over 100%:

19. R (P2C-28, P2C-45 (g)). Upright, iPad, computer: the plate is the first line of the looks' scroll; the preview holds the figure and the arrows. MEASURED figure: upright 219 by 150 at both sizes; iPad 404 by 277 at 125%, 405.5 by 278 at 150%; computer 599.5 by 410.5 at both.
20. Columns by tab (Armour, Dyes, Banners, Card frames, Horse cloth), MEASURED: upright 125% 1, 1, 2, 2, 2 and 150% all one; iPad 125% 2, 1, 2, 2, 2 and 150% 1, 1, 2, 2, 2; computer 125% 2, 2, 3, 3, 3 and 150% all two; sideways five at every size.

## STAND-IN (search the module for the word)

- The `Equipped` pill: `pill.dark` with the word in gold, as the Stable's bar stands in (`screens/stable.py` line 244), until the kit paints the gold-rimmed pill (K).
- The tick badge on the worn look (the Loadout's: the library's badge plate with `icon.tick`).
- The thin panel line round the looks (K).
- `menu.store.achievement_task` with `{goal}`: the library's pending text until it lands in the text file.

## PROPOSAL (said by `scr.propose`)

- iPad at 100%: the turn arrows 36 pt over the plate at every name (line 4).

## After 4:22 AM

- 7:17 AM MT, Dec 1: the module takes the tick badge from the library (`w.tick_badge`, live 5:23 AM; STATED by the library builder: the same element as the Loadout's copy, which is gone). MEASURED: `make.py outfitter --no-render --no-board --text-scale all` exit 0, lint PASS at the three Text sizes. The pictures of 3:56 to 4:05 AM are not remade. UNKNOWN: what the library's stamps after the fourth changed in them.
- 9:02 AM MT, Dec 1 (P2C-114 (a), P2C-117; the text tools builder's names of 9:00 AM): the module built again, 33 layouts a size; MEASURED: `make.py outfitter --no-render --no-board --text-scale all` exit 0, lint PASS at the three Text sizes. `grid_scrolled_computer` rendered again at 9:00 AM through the slot wrapper, PASS, exit 0, and opened by me: the drawn line (`Beat each of the 8 lords without a revive. • 0 of 8`) stands on one line as before; the line that moves is the longest value's, in the lint (STATED by the builder). No picture of `grid_scrolled` exists at 125% or 150%, so none is remade there. The other 40 pictures stand from 3:56 to 4:05 AM. No sheet uses `grid_scrolled`.

## Round 4's snapshot (Loadout layout writer, Wed Dec 2, 2026, 6:04 AM MT, clock read)

The rows above compare the module of Dec 1 with the references; the 5 sheets in this folder were made on Dec 1 before the kit switch and are older than the module. No sheet is made again: a sheet for my own eye goes under `/tmp` and is deleted when read (the farm's rule). What moved since against the references, each said in `RULES.md` under the block `As round 4's snapshot took it`:

| # | Where | The reference shows | Composed at the snapshot | Letter |
| --- | --- | --- | --- | --- |
| R4-1 | the foot bar, upright phone | `EQUIP` as a gold plate on the right half of the bar | `EQUIP` spans the bar's inner width, 337 by 56, inside the plate's inset; on the other shapes it stands centred in the bar (P2C-183 (g), P2C-192 (d)) | R |
| R4-2 | the tabs, upright phone | two rows | two rows of three and two, 361 by 112: the second row's two tabs are equal, 176.5 each; the first row's stand by their words, 126, 89.5 and 129.5 (P2C-188 (a)) | R |
| R4-3 | the worn look's tile, sideways phone | no tick | a square tick badge on the iron face, the library's stand-in (P2C-168 (d), stamp 24 D) | R, K |
| R4-4 | the looks' window, four shapes | no reference shows the list at rest at 125% or 150% | the foot by the sliver rule and the label rule, then the third with whole rows filling the room; the end stop with its tail; a place brought to a look by the library's `place()` and the module's `brought_top()` (P2C-193 (e), (aa), (ab), (ac), (ad); the lead's mails of Dec 2, 5:00 and 5:17 AM MT) | R |
| R4-5 | `focus_tab_grid`, the legend | no reference | `cap.trigger.wide` under LT and RT, a stand-in (the lead's mail of Dec 2, 5:00 AM MT) | K |

Count: MEASURED by me, Dec 2, 5:54 to 5:58 AM MT, `make.py outfitter --no-render --no-board` at the three Text sizes on `screens/outfitter.py` 5add72f46454286400f0541126e07591 and stamp 24b: 33 layouts a size, lint PASS three times, no WARN, no MISS. Drawn: the farm's round 4, 33 pictures a size and 99 in all (STATED, the lead's mail of Dec 2, 6:27 AM MT; MEASURED by me in `out/outfitter/`, Dec 2, 6:26 AM MT). Read: all 99 (MEASURED by me, Dec 2, 6:06 to 6:44 AM MT); no fault, `RULES.md` holds `None.` under `## Known items`.
