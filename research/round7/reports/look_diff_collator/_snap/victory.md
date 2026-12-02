# Victory: reference against composed (look review)

Results layout writer, Mon Nov 30, 2026, 9:45 PM MT. Labels: MEASURED, STATED, UNKNOWN, PROPOSAL.

Sheets: 7 in this folder, all opened (MEASURED).

| Sheet | Reference |
| --- | --- |
| `victory_first_clear_upright_phone.jpg` | Round 6 UI62-1 (`/tmp/ref/v_up.webp`) |
| `victory_first_clear_computer.jpg`, `_ipad.jpg`, `_sideways_phone.jpg` | Round 5 UI27-1, -2, -4 |
| `victory_focus_next_level_computer.jpg`, `_ipad.jpg`, `_sideways_phone.jpg` | Round 6 UI66-1, -2, -3 m4 |

The composed side is the 9:03 PM MT picture. One edit since then is not in it: on the upright phone the panel now takes the whole height of the design box. I make the sheets again when the run that waits in the queue has written the new pictures.

Sizes are MEASURED by eye on the sheets, good to about one part in ten. All are in pt of the shape.

Letters: R a ruling; F a floor; C the plan corrects the painting; K the kit lacks the piece; B to be rebuilt. Under each B: `->` how, and what the library must give.

No reference (design carried over): `victory_lord_unlocks`, `victory_weapon_revealed`, `victory_unopened_chests`, `victory_achievement_lines` carry UI62-1 on the upright phone and UI66 m4 on the wide shapes; their extra rows (things-won strip, achievement lines, unopened chests) go under the gold block in the same frames. `victory_upright_scrolled` carries UI62-1.

## 1. Arrangement

- A1 [B] Panel size. Painted: upright 360 by 815 (the whole screen); computer 1220 by 950 (64% by 88%); iPad 795 by 650 (78% by 85%). Composed: upright 323 by about 640, under the HUD; computer 1175 by 738; iPad 837 by 548.
  -> The painted share per shape, never smaller; taller where the longest content needs it. Library: nothing (my own panel box). Sizes from G2R-13.
- A2 [B] Scrolling. Painted: nothing scrolls, six damage rows in view on every shape. Composed: the upright phone shows one and a half damage rows, the sideways phone four and a third.
  -> One-line row plates (A8), the painted row pitch and the taller panel put six rows in view with samples A and C at Text size 100%. Scrolling stays only for the long moments (achievement lines by R39, unopened chests, the things-won strip) and the larger text sizes.
- A3 [B] The scroll edge (the lead's note). Composed: the foot row is cut by the frame's edge with no fade (upright `Greatsword`, sideways `20 DPS`), over the fixed buttons.
  -> Where rows still scroll: a fade at the cut edge and a stop on a whole row. Library: a fade on the scroll frame's edge (MEASURED: no `fade` in `dk/` today).
- A4 [B] Under the panel. Painted: the settled field, no HUD. Composed: the HUD dimmed and blurred behind the panel. UNKNOWN: I found no plan line that keeps the HUD under Victory.
  -> The field with no HUD under the panel. Need: one word from the lead, and `chrome.parent` or `chrome.hud` with the HUD off.
- A5 [B] Stat plates. Painted: three plates in a row, each with a large icon, a rule, the label and the value (upright: label over value; wide: `TIME 10:00` on one line). Composed: one plate with three cells and a small disc by the value.
  -> Three `plate.stat` pieces. Library: a shared stat plate (icon, rule, label, value; two arrangements).
- A6 [B] Block frames on wide shapes. Painted: the gold lines in one thin frame, the damage rows in another, the heading seated on each frame's top edge. Composed: two bare columns, no frames.
  -> Two framed blocks side by side. Library: a block frame with a heading seat. Kit: a thin inner frame (K if `card.frame.dark` does not serve).
- A7 [B] Coins. Painted: a coin stack on every gold line (before the label on the upright phone and the computer; before the amount on the iPad and the sideways phone). Composed: one small coin by the total.
  -> A coin on every line, in one place on all shapes. PROPOSAL: before the label, as Round 6 UI62-1 (the newest picture) has it. Library: `icon=` on the results row.
- A8 [B] Damage rows. Painted: one line (icon, rule, name, amount); in plates on the upright phone, between rules on the wide shapes; the top row lit with a gold frame. Composed: a square tile, the name, the amount with a second line under it, no plate; the top row is marked only by a gold amount.
  -> `plate.row` per row, the top one in a lit frame. Library: the results row with a plate and `lit=`.
- A9 [C] `{dps} DPS` is not painted. The plan adds it (`GAME-PLAN-text.md` line 280: "Optional value in the existing results row when known"). The painting's look stands: PROPOSAL, DPS in `small` on the same line after the amount where the row holds it at the longest values, else under the amount inside the same plate.
- A10 [B] Total gold. Painted: a divider with a star; `Total gold` large and gold at the left, the number large at the right; `Already in your purse` centred under both. Composed: small, the note at the left, a coin by the number.
  -> As painted. Library: the total row at a `total` size; the divider part.
- A11 [B] Sideways phone, title. Painted: crest, centred title and banner at the top (117 of 355 pt). Composed: the title at the left in one row with the stat plate, no crest, no banner (my PROPOSAL of this afternoon, which I withdraw).
  -> Centred title with the short banner, the stat plates under it. Library: `title_banner(short=True)` with the pennant.
- A12 [F] Sideways phone, painted sizes (UI27-4 and UI66-3 m4). Buttons 32 to 37 pt high (touch floor 48, `dk/shapes.py` line 51); row words 10 to 11 pt (floor 12, line 99). Composed holds the floors, so the panel is wider than painted (728 against 547 pt) and lies over the Pause box.
- A13 [F] Sideways phone, Round 5 UI27-4 shows the rider through a gap between the two blocks. At floor sizes the blocks need that width. Not carried.
- A14 [B] Buttons on wide shapes. Painted: NEXT LEVEL wider and taller than the other three (computer 322 by 93 against 64 high; iPad 207 by 66 against 55). Composed: wider, the same height.
  -> A taller main button beside three lower ones, centred on one line. Library: the button kinds of G2R-13; `w.button_w` for the widths.

## 2. Size and weight

- S1 [B] Title. Painted capitals: computer 68 (word 510 wide), iPad 48 (377), upright 32 (240). Composed: computer 36 (247), iPad 25 (173), upright 35 (212). Half on the wide shapes, close on the upright phone.
  -> LR232 size per shape from G2R-13.
- S2 [B] Row words. Painted: computer about 30 at a 56 pitch; iPad 19 to 20 at 31. Composed: computer 17 to 18 at 32; iPad 14 to 15 at 23. On the upright phone the painting is tighter than mine (about 14 at an 18 pitch against 17 at 24).
  -> Sizes from G2R-13; tighter pitch on the upright phone, never under the floor.
- S3 [B] Button words. Painted: upright 31 to 33 on plates 47 high; computer about 48 on 93; iPad 28 on 66. Composed: upright 19 and 17 on 54; computer 22 on 82; iPad 19 on 54.
  -> Sizes from G2R-13.
- S4 [B] Total gold is the largest line of its block in the painting (upright label 22, number 24; computer about 40). Composed: 19, the same as a row.
- S5 [B] Stat plates. Painted: icon 35 high, value about 18 bold (upright). Composed: disc 12, value 17.
- S6 [B] Headings. Painted: `GOLD` in dark capitals about 24 on a gold strip; `Damage by weapon` in gold serif 16 to 17. Composed: no `GOLD` heading; `Damage by weapon` in grey sans 14 at the left.
  -> Section strip and pill (T4, T5).
- S7 [B] Row labels are serif in the painting, sans in mine. -> The style, with G2R-13.
- S8 [B] Empty room. Composed computer and iPad panels leave about a third of the body empty under the gold lines. The painting has none. -> Gone with S2, A6 and A10.

## 3. Trim

- T1 [B] Red pennant with a star on a rod under the title. Composed: none.
  -> The title banner with the pennant. Library: `title_banner` with `ribbon.red`; K if that piece is not the pennant.
- T2 [K] Crest. Painted: thin dark-gold sprigs, a seal with an eight-point star. Kit: fat pale leaves, a blank seal (KG7). On the wide shapes mine is also small beside the painted one (computer 412 against 612 wide): that part is B, the crest sized to the title.
- T3 [B] Divider with a centre star over Total gold. Composed: a hairline. -> The kit's `divider`.
- T4 [B] `GOLD` strip. Painted: a gold plate with rivets (upright), a gold pill on the frame's edge (iPad, sideways), the word between rules (computer). Composed: none.
  -> One design: PROPOSAL the Round 6 strip, seated on the frame's top edge on wide shapes. Library: `w.section_strip(gold=True)` with `run.result.gold` (text file line 277).
- T5 [B] `Damage by weapon` as a centred pill with rivets. -> `pill.dark`, seated on the frame's edge on wide shapes.
- T6 [K] Stat icons. Painted: hourglass, skull, four-point star, each about 35 high. Kit: the skull only (`icon.boss_skull`). Composed: discs marked `HO` and `LE`. The skull's size is B.
- T7 [B] Weapon pictures. Painted: free on the row, as tall as the row, no tile. Composed: in a dark square tile. -> No tile inside a row plate.
- T8 [B] Focus (UI66 m4). Painted: a bright double gold rim on the plate itself. Composed: a thin pale ring outside the plate. -> The focus style of G2R-13. Library.
- T9 [K] Panel frame. Painted: heavy iron with large corner rivets and an inner line. Kit `panel.frame`: thinner rim, small corners.
- T10 [K] Button faces. Painted: hammered amber gold with a darker edge. Kit: flat yellow.

## Counts

R 0, F 2, C 1, K 4, B 25.

## After G2R-13 Part 1 (added 10:23 PM MT)

The composed side of the sheets is now the 10:14 PM MT picture (the run passed: exit 0 at the three text sizes, 0 misses at the longest values, MEASURED). The upright panel there takes the whole design box; the rest is as described above.

What each B is built with (pt; upright phone, sideways phone, iPad, computer). `Q` numbers are in `OPEN.md` in this folder.

| B | Part and size | Point |
| --- | --- | --- |
| A1 | The panel is as large as its content at the table's sizes asks, inside the design box; frame slice 29 | 7, 43 |
| A2 | Lines at 1.1 pitch; six rows in view where the box holds them, else Q8 and Q9 | 10, 11 |
| A3 | A fade at the cut edge; no part named, I draw it myself until the library has one | none (Q8) |
| A4 | No blur; over-play dim (working 45%). HUD readouts over the dim, or none: Q1 | 34, 35 |
| A5 | Three `plate.stat`; label `section` 16, 16, 26, 39; value `number` 18, 18, 24, 38 (Q6) | 7 |
| A6 | Each block in its own box, the head on the box's top rail; box piece is a STAND-IN (`card.frame.dark`), K | 33 |
| A7 | A coin before the label on every line (Round 6: UI62-1, UI63-2, UI66 m5), as tall as the line | 3 |
| A8 | Row on `plate.row` with `row_in` over and under, or the low row of Q8; name `name` 18, 18, 26, 42; amount `value` 16, 16, 22, 34; top row lit | 7, 39 |
| A10 | `Total gold` in `head` 24, 24, 40, 55; figure `number_l` 28, 28, 38, 56 (Q5); note `small`; kit `divider` | 7 |
| A11 | Head on the panel: seal over the word, `display` 34 by fit, seal 43 or the small 36 (Q9) | 8, 20, 21 |
| A14 | NEXT LEVEL `main` 56/32, 52/28, 80/38, 102/56; the others `second` 52/28, 48/24, 68/30, 96/45; one step for the group; equal widths first (Q3 for the heights) | 13, 14, 16 |
| S1 | `display` 46, 34, 64, 77 by fit; crest as wide as the word; seal 57, 43, 80, 97 lapping 0.35 | 7, 8, 21 |
| S2 | Lines of gold `body` 16, 16, 20, 28 Bold with `value` (Q5), pitch 1.1 | 7, 10 |
| S3 | Button words by kind and ladder, room from rivet to rivet | 13, 14, 15 |
| S4 | `head` and `number_l` | 7 |
| S5 | As A5 | 7 |
| S6 | `section` 16, 16, 26, 39; pill 24, 22, 40, 47 high | 33 |
| S7 | Every word Vollkorn Bold | 6 |
| S8 | Gone with the iPad's and the computer's own scale | 12 |
| T1 | The rule with a diamond, or the pennant: Q2 | 20 |
| T3 | Kit `divider` (a diamond; the painted star goes on the kit list) | 20 |
| T4 | The gold strip with dark ink, kept for `GOLD` | 33 |
| T5 | `pill` form on the box's top rail | 33 |
| T7 | The picture free on the row at the row's inner height; no part named, built as painted | 1 |
| T8 | The library's focus ring stands (point 29 names "the ring"); the painted double rim goes on the kit list. This B becomes K | 29 |

My proposals that fall (point 2): the sideways title at the left without a crest (withdrawn); widths by `w.button_w` with a double share for the main button (equal widths first, point 16); Total gold fixed at the foot of the panel (it stands in the gold block, as painted); one column on the sideways phone (two blocks as painted; Q9); the damage column at up to 65% (about half, as painted); DPS on a second line (Q7). Held until Q1 is answered: the upright panel over the HUD. Standing because the painting has the same: no X on the panel. Standing as STAND-IN for a K: the marked discs for the hourglass and the level star. No reference, so standing as content: the achievement fixture and the scrolled picture.

Counts after Part 1: R 0, F 2, C 1, K 5, B 24.
