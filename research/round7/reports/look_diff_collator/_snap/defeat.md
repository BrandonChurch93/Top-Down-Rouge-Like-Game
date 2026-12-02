# Defeat: reference against composed (look review)

Results layout writer, Mon Nov 30, 2026, 9:45 PM MT. Labels: MEASURED, STATED, UNKNOWN, PROPOSAL.

Sheets: 9 in this folder, all opened (MEASURED).

| Sheet | Reference |
| --- | --- |
| `defeat_standard_upright_phone.jpg` | Round 5 UI28-3 m1 (`/tmp/ref/d_up_m1.webp`) |
| `defeat_standard_computer.jpg` | Round 5 UI28-1 m1 |
| `defeat_boss_ring_computer.jpg` | Round 5 UI28-1 m2 |
| `defeat_lord_ring_computer.jpg`, `_ipad.jpg` | Round 6 UI63-1, -2 m3 |
| `defeat_lord_ring_sideways_phone.jpg` | Round 5 UI28-4 m3 |
| `defeat_focus_retry_computer.jpg`, `_ipad.jpg`, `_sideways_phone.jpg` | Round 6 UI66-1, -2, -3 m5 |

The composed side is the 9:03 PM MT picture. One edit since then is not in it (the ring name now stands on its bar). I make the sheets again when the run that waits in the queue has written the new pictures.

Sizes are MEASURED by eye on the sheets, good to about one part in ten, in pt of the shape. The Round 5 crops are small (590 px wide), so their sizes are rougher.

Letters: R a ruling; F a floor; C the plan corrects the painting; K the kit lacks the piece; B to be rebuilt. Under each B: `->` how, and what the library must give.

No reference (design carried over): `defeat_later` and `defeat_weapon_revealed` carry UI28-3 m1 on the upright phone and UI66 m5 on the wide shapes. The ring moments on the upright phone carry UI28-3 m1 with the ring block of UI63 between the title and the stat plates. `defeat_standard` on the iPad and the sideways phone carries UI66-2 and -3 m5 (the same sample).

## 1. Arrangement

- A1 [B] Panel height on wide shapes. Painted, at the right: computer 1137 by 948 (59% by 88%); iPad 634 by 661 (62% by 86%). Composed: computer 1125 by 815; iPad 600 by 606. The width is close; mine is short.
  -> The painted share of the height. Library: nothing. Sizes from G2R-13.
- A2 [F] Sideways phone width. Painted 512 by 358 (60%); composed 599. Painted buttons are 41 pt high (touch floor 48, `dk/shapes.py` line 51) and row words about 11 pt (floor 12, line 99). Three buttons and two columns at the floors need the wider panel; the scene keeps a strip of 121 pt.
- A3 [K] The scene (fallen knight, horse, banner, ruin) at the left on wide shapes and at the top on the upright phone. Composed: a marked box. Art owed, not a kit piece: one clean plate per shape.
- A4 [B] Upright phone, room for the scene. Painted 187 pt (22% of the height). Composed 121.
  -> 22% with sample B; the tighter rows of A9 and S2 give the room back. Less only where the buttons at floor height need it (A14).
- A5 [B] Stat plates. Painted: three plates, one under the other on the upright phone and the computer; three in a row on the iPad and the sideways phone. Each has a large icon, a rule, the label and the value. Composed: one plate with three cells on every shape.
  -> Three `plate.stat` pieces, stacked or in a row as painted. Library: a shared stat plate (icon, rule, label, value; two arrangements).
- A6 [B] Computer columns. Painted: left column the three stat plates over the gold block; right column the damage block at full height. Composed: the stat plate across the whole width, two bare columns under it.
  -> As painted.
- A7 [B] Block frames on wide shapes, and on the upright phone for the damage rows. Painted: a thin frame round each block, the heading seated on the frame's top edge. Composed: none.
  -> Framed blocks. Library: a block frame with a heading seat. Kit: a thin inner frame (K if `card.frame.dark` does not serve).
- A8 [B] Coins. Painted: a coin stack before every gold line; grey coins on `Gold lost`. Composed: one small coin by the total.
  -> A coin on every line. Library: `icon=` on the results row and a dim state for the coin.
- A9 [B] Damage rows. Painted: one line (icon, rule, name, amount); plates on the upright phone, rules on wide shapes; the top row lit with a gold frame. Composed: a square tile, the name, the amount with a second line under it, no plate.
  -> `plate.row` per row, the top one in a lit frame. Library: the results row with a plate and `lit=`.
- A10 [C] `{dps} DPS` is not painted; the plan adds it (`GAME-PLAN-text.md` line 280). The painting's look stands: PROPOSAL, DPS in `small` on the same line after the amount where the row holds it at the longest values, else under the amount inside the same plate.
- A11 [B] Total gold. Painted: a divider with a star; `Total gold` large and gold, the number large; `Already in your purse` centred under both. Composed: small, the note at the left.
  -> As painted. Library: the total row at a `total` size; the divider part.
- A12 [B] Scrolling on the upright phone (the lead's note). Painted: nothing scrolls, six damage rows in view. Composed: half a damage row in view, cut by the frame's edge with no fade, over the fixed buttons.
  -> At the painted pitches (gold lines 15, damage rows 22.5) sample B fits with no scroll; R44 keeps the scroll only for sample D with the ring block if it misses. Library: a fade on the scroll frame's edge for that case.
- A13 [C] The first-buy hint on the upright phone. Painted: a second line inside the UPGRADES plate. LR318: "on its own line beside the UPGRADES button, outside the button's plate". The plan stands.
- A14 [B] The hint's place and colour. Painted (computer, iPad, sideways; UI28-1 m1, UI66 m5): a cream line under UPGRADES, inside the height of the taller RETRY. Composed: a gold line over the buttons.
  -> Under UPGRADES, cream. On wide shapes UPGRADES and MAIN MENU stand at RETRY's top edge and the hint takes the rest of RETRY's height, so it costs no row. On the upright phone it stands under the UPGRADES plate.
- A15 [B] Buttons. Painted: RETRY taller and wider than the other two (computer 356 by 113 against 320 by 64; upright 48 high against 39 and 30). Composed: equal heights.
  -> A taller main button. Library: the button kinds of G2R-13.
- A16 [F] Upright phone, painted UPGRADES 39 and MAIN MENU 30 pt high: under the touch floor of 48. Composed 54 each. The order and the weight stand; the heights do not.
- A17 [B] Ring block (`defeat_lord_ring`, `defeat_boss_ring`). Painted: the name large under the title's divider, the bar across the panel's whole inner width (iPad 518 of 634) and about 22 pt high, with pointed ends. Composed: the name at 16, the bar 419 wide and 14 high.
  -> The bar at the panel's inner width and the HUD bar's own height; the name at `head` size. PROPOSAL: the plain name of Round 6 UI63, not the riveted name plate of Round 5 UI28-1 m2 (the newer picture governs). Library: nothing new (I read `screens/boss_bar.py`); the pointed ends are K if `bar.boss.track` has none.

## 2. Size and weight

- S1 [B] Title. Painted word width: computer 417, iPad 361 (320 with a ring block). Composed: computer 215, iPad 155. Half. On the upright phone the two are close.
  -> LR232 size per shape from G2R-13.
- S2 [B] Row words. Painted: computer about 24 to 30 (gold pitch 39, damage pitch 70); iPad about 18 (pitch 35). Composed: computer 17 at 32; iPad 14 at 24. On the upright phone the painting is tighter than mine (gold lines about 12 at a 15 pitch against 17 at 24).
  -> Sizes from G2R-13; tighter pitch on the upright phone, never under the floor.
- S3 [B] Button words. Painted: computer RETRY about 55 on 113 and the others about 32 on 64; upright RETRY about 30 on 48. Composed: computer 22 on 82; upright 19 on 54.
- S4 [B] Total gold is the largest line of its block in the painting. Composed: the size of a row.
- S5 [B] Stat plates. Painted: icon as tall as the plate's inside, value bold. Composed: a 12 pt disc, value 17.
- S6 [B] Headings. Painted: `GOLD` in dark capitals on a gold pill; `Damage by weapon` in serif on a dark pill. Composed: no `GOLD`; `Damage by weapon` in grey sans at the left.
- S7 [B] `Gold lost`. Painted: label and amount both dim. Composed: dim label, bright amount.
  -> Library: a named dim style for the amount (the library builder listed this for the lead at 7:20 PM MT).
- S8 [B] Row labels are serif in the painting, sans in mine. -> The style, with G2R-13.
- S9 [B] Empty room. Composed computer and iPad panels leave about a third of the body empty under the gold lines; the painting has none. -> Gone with S2, A6 and A7.

## 3. Trim

- T1 [B] Divider with a centre star under the title. Composed: none. -> The kit's `divider`, in the title banner. Library: `title_banner` with the divider.
- T2 [K] Crest. Painted: thin dark-gold sprigs, a seal with an eight-point star. Kit: fat pale leaves, a blank seal (KG7).
- T3 [B] Divider with a star over Total gold. Composed: a hairline. -> The kit's `divider`.
- T4 [B] `GOLD` pill (gold, rivets; on the upright phone with a coin stack in it). -> `w.section_strip(gold=True)` with `run.result.gold`, seated on the frame's top edge.
- T5 [B] `Damage by weapon` pill, centred on the frame's top edge. -> `pill.dark`.
- T6 [K] Stat icons: hourglass and four-point star are not in the kit; composed discs marked `HO` and `LE`. The skull's size is B.
- T7 [B] Weapon pictures. Painted: free on the row, no tile. Composed: in a dark square tile. -> No tile inside a row plate.
- T8 [B] Focus (UI66 m5). Painted: a thick bright double gold rim on RETRY's plate. Composed: a thin pale ring outside the plate. -> The focus style of G2R-13. Library.
- T9 [K] Panel frame. Painted: heavy iron, large corner rivets, an inner line. Kit `panel.frame`: thinner.
- T10 [K] Button faces. Painted: hammered amber gold with a darker edge. Kit: flat yellow.

## Counts

R 0, F 2, C 2, K 5, B 27.

## After G2R-13 Part 1 (added 10:23 PM MT)

The composed side of the sheets is now the 10:19 PM MT picture (the run passed: exit 0 at the three text sizes, 0 misses at the longest values, MEASURED). The ring name there stands on its bar; the rest is as described above.

What each B is built with (pt; upright phone, sideways phone, iPad, computer). `Q` numbers are in `out/victory/look/OPEN.md`.

| B | Part and size | Point |
| --- | --- | --- |
| A1 | The panel is as tall as its content at the table's sizes asks, at the right, inside the design box; frame slice 29 | 7, 43 |
| A4 | The scene keeps what the panel leaves; 22% where sample B fits (Q8 says what gives first) | 10 |
| A5 | Three `plate.stat`; label `section` 16, 16, 26, 39; value `number` 18, 18, 24, 38 (Q6); stacked on the upright phone and the computer, in a row on the iPad and the sideways phone | 7 |
| A6 | Computer: left column the stat plates over the gold box, right column the damage box | 1 |
| A7 | Each block in its own box, the head on the box's top rail; box piece is a STAND-IN (`card.frame.dark`), K | 33 |
| A8 | A coin before the label on every line, as tall as the line; the dim coin is a STAND-IN (the gold coin at low strength), K | 3 |
| A9 | Row on `plate.row` with `row_in`, or the low row of Q8; name `name` 18, 18, 26, 42; amount `value` 16, 16, 22, 34; top row lit; form per shape Q12 | 7, 39 |
| A11 | `Total gold` in `head` 24, 24, 40, 55; figure `number_l` 28, 28, 38, 56 (Q5); note `small`; kit `divider` | 7 |
| A12 | Lines at 1.1 pitch; scroll only on a miss (R44), then Q8's order and a fade I draw myself | 10, 11 |
| A14 | The hint in `small` 14, 14, 18, 26 under the UPGRADES plate, in `second2`'s room 72, 64, 92, 128 (Q4) | 13 |
| A15 | RETRY `main` 56/32, 52/28, 80/38, 102/56; the others `second` 52/28, 48/24, 68/30, 96/45; one step for the group; equal widths first (Q3, Q4 for the heights) | 13, 14, 16 |
| A17 | The ring name in `head` 24, 24, 40, 55 (two lines kept for the longest name); the bar at the panel's inner width and the HUD bar's height | 7 |
| S1 | `display` 46, 34, 64, 77 by fit; crest as wide as the word; seal 57, 43, 80, 97 lapping 0.35 | 7, 8, 21 |
| S2 | Lines of gold `body` 16, 16, 20, 28 Bold with `value` (Q5), pitch 1.1 | 7, 10 |
| S3 | Button words by kind and ladder, room from rivet to rivet | 13, 14, 15 |
| S4 | `head` and `number_l` | 7 |
| S5 | As A5 | 7 |
| S6 | `section` 16, 16, 26, 39; pill 24, 22, 40, 47 high; the gold strip for `GOLD` | 33 |
| S7 | No part or style named in Part 1. Still the library's: a dim style for the amount. Not built until it exists; stays in my report | none |
| S8 | Every word Vollkorn Bold | 6 |
| S9 | Gone with the iPad's and the computer's own scale | 12 |
| T1 | The rule with a diamond under the word, in the head on the panel | 20 |
| T3 | Kit `divider` (a diamond; the painted star goes on the kit list) | 20 |
| T4 | The gold strip with dark ink for `GOLD`, on the box's top rail | 33 |
| T5 | `pill` form on the box's top rail | 33 |
| T7 | The picture free on the row at the row's inner height; no part named, built as painted | 1 |
| T8 | The library's focus ring stands (point 29 names "the ring"); the painted double rim goes on the kit list. This B becomes K | 29 |

My proposals that fall (point 2): the first-buy hint as a gold line over UPGRADES (under it, cream; Q4); DPS on a second line (Q7). Standing because the painting has the same: the panel at the right at about 60% of the width; the scene at 22% on the upright phone; one panel size per shape; the ring block as the boss bar with the name over it; the boss-ring bar half full (UI28-1 m2 shows about half). Standing as F: the wider panel on the sideways phone (A2).

Counts after Part 1: R 0, F 2, C 2, K 6, B 26.
