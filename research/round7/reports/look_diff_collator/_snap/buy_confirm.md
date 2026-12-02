# Buy prompt: reference against composed, every difference

Store layout writer, Mon Nov 30, 2026, written 9:41 to 9:43 PM MT.
Labels: MEASURED (read off a sheet I opened, good to about 2 pt on the phones, 4 pt on the wide shapes), STATED (a named file), PROPOSAL (mine).
Letters: R a ruling says so; F a floor; C the plan corrects the painting's content; K the kit lacks the piece; B to be rebuilt to the reference.

## Sheets (MEASURED: 12 made, 12 opened)

`out/buy_confirm/look/<moment>_<shape>.jpg`. The lines below were read on sheets of run 4's Text size 100% pictures (about 8:05 PM MT). MEASURED 9:55 PM MT: the 12 sheets were made again on run 5's pictures (exit 0 at three sizes, 9:55 PM MT); I opened two of the new ones and saw no change.

| Moment | computer | iPad | upright phone | sideways phone |
| --- | --- | --- | --- | --- |
| found_weapon_over_store | UI80-1_m2 | UI80-2_m2 | UI80-3_m2 take 2 | UI80-4_m2 |
| found_weapon_over_loadout | Round 5 UI38-1, second panel of the strip | Round 5 UI38-2, second panel | UI73-3_m2 take 2 | Round 5 UI38-4, second panel |
| upgrade_rank | Round 5 UI37-1, second panel | Round 5 UI37-2, second panel | Round 5 UI37-3_m2 (the two cut bands taken off) | Round 5 UI37-4, second panel |

The Round 6 clean folder holds no UI72 picture and no UI73-1, -2, -4 (MEASURED by listing it). The Round 5 strips are small (about 575 px a panel); I use them for arrangement only, not for sizes. The crops are in `out/buy_confirm/look/refs_r5/`.

No sheet is a MATCH. The design I carry to every moment is UI80's (the shared prompt, STATED plan line 545).

## A. Arrangement

A1. [B] The item's picture and the price. Painted (UI80, all shapes): a parchment picture tile about 94 pt across at the left with the price in a riveted pill at its right; on the wide shapes the title stands at the tile's right, over the pill. Composed: the price as a loose centred line under the title, and a 46 pt dark tile at the left of the body lines, which pushes the lines off centre. Rebuild: tile and price pill in one row (phones: under the title; wide shapes: tile left, title and pill right). Need: `chrome.prompt(art=, price=)` laying the tile beside a price pill.

A2. [B] Body lines. Painted: centred, each sentence on its own line where it fits, a thin rule between the pool note and the refund line on the upright phone. Composed: left-set beside the tile, wrapped in a narrow column (two lines each on every shape, where the painted wide shapes hold each on one). Rebuild: centred under the tile row, full panel width. Need: with A1.

A3. [B] Panel width on the wide shapes. Painted: about 1060 pt wide on the computer, 635 pt on the iPad, 470 pt on the sideways phone; composed about 500, 360 and 356 pt. The composed panel is a phone panel dropped on a large screen. Rebuild at the painted share of the screen. Need: `chrome.prompt` width per shape.

A4. [R] Place on the screen. Painted: upper middle on the iPad and computer. Composed: centred. STATED M58: one layout; the library centres every prompt. Not rebuilt unless G2R-13 moves prompts.

A5. [B] Upgrade prompt, Now and Next (upgrade_rank). Painted: two framed plates side by side, label over a large value, an arrow between them on the iPad; then the price pill; then the refund line. Composed: price first, then `Now +10%  Next +20%` as one small line, then two body sentences. Rebuild: the two plates. The price stays after the title (R, M58). Need: `chrome.prompt(facts=)` drawn as plates (kit `plate.stat`).

A6. [C] Upgrade prompt's effect sentence (`Gems and gold come to you from farther away.`). Painted: none. STATED plan line 532: the prompt carries the item's effect. Composed keeps it.

A7. [C] Title's case. Painted `BUY Pyre Nova?`; composed `BUY PYRE NOVA?` by `menu.upgrades.buy_title` (`BUY {item_caps}?`, STATED text file line 461, LR327 and LR331).

A8. [R] The parent behind the prompt. Painted Loadout proofs (UI73-3, UI38) show the parent sharp and barely dimmed; UI80 shows it dimmed. Composed: black at 60% with a 3 pt blur (STATED KIT-RULINGS line 32, LR235).

A9. [R] Focus. Painted: BUY glows on every prompt. Composed: CANCEL holds the focus ring for a weapon or look, BUY for an upgrade (STATED M56).

## B. Size and weight

S1. [B] Title. Painted about 33 pt, gold (upright phone, MEASURED); composed about 20 pt, cream. Need: the ruled prompt title size and colour.

S2. [B] Price. Painted digits about 33 pt with a coin about 40 pt, in a pill about 164 by 51 pt; composed 16 pt with a 14 pt coin. Need: the price pill part.

S3. [B] Body lines. Painted about 22 pt, heavy, white; composed 15 pt regular. The refund warning is the line a player must not miss and it is the smallest thing on the composed panel. Need: ruled prompt body size.

S4. [B] Buttons. Painted about 145 by 61 pt each with words about 30 pt; composed about 152 by 50 with 17 pt words. Need: ruled button size.

S5. [B] Panel. Painted about 339 by 421 pt on the upright phone, filling the middle of the screen; composed 356 by 286. Follows from S1 to S4.

S6. [B] Picture tile. Painted about 94 pt; composed 46 pt. With A1.

## C. Trim

T1. [B] Crest (seal and laurels) on the panel's top edge. Composed: none. Need: `chrome.prompt(crest=True)`; kit has `panel.crest` and `seal`.

T2. [B] Divider with a diamond under the title or under the price row. Composed: none. Need: with T1.

T3. [B] Price pill: riveted dark plate with a gold rim. Composed: none. Kit has `pill.dark`.

T4. [B] Picture tile: parchment face in a gold frame. Composed: dark tile with a thin line. Kit has `well.art`, `floor.parchment`.

T5. [K] Button faces. Painted BUY hammered amber, CANCEL dark iron with a pale rim and gold word on UI80-1 and -2. Kit `button.gold` is flat yellow (STATED LOOK.md).

T6. [B] Now and Next plates' frames (upgrade_rank). With A5.

## Moments with no reference

- look (a look bought from the Store), starter_weapon, single_purchase, focus_trap: UI80 m2's design; single_purchase takes UI37's Now and Next plates where it has a charge to show.
- upgrade_rank on the computer names Round 5 only; UI80's panel with UI37's plates.

## Counts

B 15, R 3, C 2, K 1, F 0. Total 21 (counted from the lines above).

## G2R-13 Part 1: what each line is built with

Written 10:26 PM MT, Mon Nov 30, 2026, from `g2/RULINGS-G2.md` "G2R-13, Part 1" and its corrections of 10:27 PM MT. STATED: sizes are the ruling's, in the order upright phone, sideways phone, iPad, computer (pt; computer px). Built with named values. Nothing here is built yet. Open questions are in `out/store/look/OPEN.md`, lines 7 to 9.

Letters that change: A8 goes from R to B (point 34 re-rules the 3 pt blur). Counts after Part 1: B 16, R 2, C 2, K 1, F 0. Total 21.

| Line | Letter | Part and size | Point |
| --- | --- | --- | --- |
| A1 | B | Picture tile on `well.art` with the price on a pill at its right. Sizes of the tile, the pill and the figure: OPEN 7. | 1 |
| A2 | B | Lines centred in `label` 20, 20, 26, 32, Vollkorn Bold, each sentence on its own line where it fits, no last word alone; a thin rule over the refund line. | 6, 7, 41, correction 2 |
| A3 | B | Panel width on the wide shapes: OPEN 8. | 1 |
| A4 | R | Stays R (M58, the library centres a prompt) unless Part 2 moves it: OPEN 8. | none |
| A5 | B | Now and Next as two `plate.stat` plates: OPEN 9. No Round 6 reference: `no reference` for sizes. | 5 |
| A6 | C | Stays C (plan line 532). | 1 |
| A7 | C | Stays (C by my first letter; the lead names it R) by the key (`BUY {item_caps}?`, LR331 (5) TT5). Point 8's last sentence is struck (correction 12, 10:36 PM MT): capitals stand; the painting differs under R. | 8 |
| A8 | B (was R) | The parent under black 60%, no blur. | 34 |
| A9 | R | Stays R (M56). | none |
| S1 | B | Title in `display2` 32, 26, 44, 56, gold capitals, steps 1.0, 0.87, 0.75 on one line, then two lines at the largest step that holds; the seven moments share one size, the smallest any needs. | 8, correction 8 |
| S2 | B | With A1: OPEN 7. | 7 |
| S3 | B | `label` 20, 20, 26, 32 Bold. | 6, 7 |
| S4 | B | CANCEL as `second` (word 28, 28, 30, 45) and BUY as `main` (word 32, 30, 38, 56), both on the taller plate: 56, 52, 80, 102 high. One group, one step. | 13, 16, correction 1 |
| S5 | B | Follows from the sizes above; the panel is as high as its content. | 1 |
| S6 | B | With A1. | 1 |
| T1 | B | The head's first form: no plate; seal 57, 43, 80, 97 lapping the panel's top edge by 0.35 of its height; on the sideways phone the small head, seal 36. | 20, 21 |
| T2 | B | Rule with a diamond under the title only where lines follow at once; here the picture tile follows, so none under the title; one under the price row. | 20 |
| T3 | B | `pill.dark`, STAND-IN for the riveted pill with a gold rim (on the repaint list). | 44 |
| T4 | B | `well.art` on `floor.parchment`. | 29 |
| T5 | K | Stays K. | 44 |
| T6 | B | `plate.stat`: OPEN 9. | 1 |

Moments with no reference (point 5): look, starter_weapon, single_purchase, focus_trap; upgrade_rank has Round 5 strips only. Laid by the tables in UI80 m2's arrangement; sheets say `no reference`.

### My PROPOSALS after Part 1 (point 2)

Fall: the lines set left beside a small tile; the price as a plain line; the phone-width panel on the wide shapes (once OPEN 8 is answered).
Kept, no departure from the painting: the item's picture on every moment; the effect sentence on the upgrade prompt (C, plan line 532); focus by M56.
