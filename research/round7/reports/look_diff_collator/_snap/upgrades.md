# Upgrades: the composed screen against its painted references

Layout writer for Upgrades, Mon Nov 30, 2026, written 9:19 to 9:33 PM MT. Asked by the Project Planner's mail of 9:13 PM MT (`g2/LOOK.md`).
Labels: MEASURED (seen by me on a sheet I opened), STATED (written in a named file), UNKNOWN, PROPOSAL (mine).
Letters: R a ruling says so; F a floor; C the plan corrects the painting's content; K the kit lacks the piece; B to be rebuilt to the reference.

## The references, and where they are

- MEASURED: the Round 6 Upgrades pictures (UI72) are not in the checked-out folder `/home/user/workspace/r6_drafts/references/drafts/round-6/clean/` (it holds UI55 to UI69 and UI73 to UI84). They are in the git tree of the read-only clone `/home/user/workspace/tdr_r6` (HEAD), under `references/drafts/round-6/clean/`. I read them out with `git show` into `/tmp/upg_ref/` (scratch, 4.6 MB; nothing in the clone was changed).
- Picked by the size in the file name, highest take:

| Shape | Forge, a row selected (m1) | Refund prompt (m3) | Maxed and Owned (m4) |
| --- | --- | --- | --- |
| Upright phone | `Round 6 UI72-3_m1 take 2 - Clean - 852x1846` | `UI72-3_m3` | `UI72-3_m4 take 2` |
| Sideways phone | `Round 6 UI72-4_m1 take 2 - Clean - 1846x852` | `UI72-4_m3 take 2` | `UI72-4_m4 take 2` |
| iPad | `Round 6 UI72-2_m1 - Clean - 1448x1086` | `UI72-2_m3` | `UI72-2_m4` |
| Computer | Round 6 has none. Latest: `references/drafts/round-5/clean/Rouge lite Game - Round 5 UI37-1_m1 - Clean - 1672x941.webp` | Round 5 `UI37-1_m3` (same folder) | `Round 6 UI72-1_m1 - Clean - 1672x941` |

- m2 of each UI72 tile is the Buy prompt (the Store writer's `buy_confirm`).
- MEASURED: every painted m1 shows MIGHT selected with the wallet 803 short. That is my moment `short_gold`, which the list marks as never drawn. The list's `forge_save_a` selects Pickup range with BUY live (C4 below). I made both pairs.

## Sheets (all opened by me, 9:21 to 9:30 PM MT)

In `out/upgrades/look/`: `forge_save_a_<shape>.jpg`, `short_gold_<shape>.jpg` (same state as the painting), `maxed_and_owned_<shape>.jpg`, for `upright_phone`, `sideways_phone`, `ipad`, `computer`. Twelve sheets.
Sizes below are read by eye on the sheets (upright and sideways 1.282 px per pt, iPad 0.836, computer 0.515 px per px of 1920), good to about 2 px on the sheet: 1.5 pt on the phones, 2.5 pt on the iPad, 4 px on the computer; a capital's height may be 3 pt out. One check with `look/ruler.py` on the upright card (9:30 PM MT): REFUND 157 by 77 pt at its gold rim, capitals about 15 pt; the card's outer frame 200 pt high. The composed type sizes are STATED in my `*_measures.json` files (title 28 pt, 39 px on the computer; row name 18 and 25; BUY 19 and 27; REFUND 15 and 21; card name 18 and 25; wallet 16 and 22); a capital is 0.675 of the type size (LOOK.md: 19 pt gives 12.8). They show the direction; the measurers' numbers stand over mine.

## What already matches (MEASURED)

- Upright: frame width (painted 360 pt, composed 358), row pitch (60 and 61 pt), row name and price size (capitals about 10 to 12 pt both), title size (painted capitals about 17 pt, composed 19); the wallet's number (capitals about 11 pt both).
- Sideways: list at the left, card and buttons at the right; row pitch (58.5 and 60 pt); row words.
- Computer: panel width (1,379 and 1,375 px); ten ranks in the left column; singles with their lines and the note in the right column; kit iron frame and riveted buttons, as Round 5 painted them.
- All shapes: the words, the numbers of Save A and of the 13,021 wallet, `Owned` in the price's place, a disabled BUY where all ranks are bought.

## Differences: arrangement

- U-A1 [R] Header, all shapes. Painted: the header is the top row inside the panel's frame, title centred, wallet in a framed box as high as BACK (computer: title in the panel's raised head, BACK and wallet at the screen's top corners). Composed: a bar across the screen above the panel, title at the left after Back. Ruling: RULINGS-5 L4 (LR332 (6)). LOOK.md names it as a cause; if G2R-13 replaces it, this turns B.
- U-A2 [R] BACK, all shapes. Painted: arrow and the word BACK on a plate (upright 73 by 50 pt). Composed: arrow in a 48 pt box, no word. Ruling: LR242 (1), "No word".
- U-A3 [K] Forge painting. Painted: the forge fills the screen behind the panel and shows at its sides (16 pt each side on the upright phone, about 270 px each side on the computer). Composed: a flat stand-in colour. The painting per shape is owed art.
- U-A4 [B] iPad, forge art's place. Painted: behind the panel only. Composed: a window of 614 by 427 px inside the panel's right pane, over the card.
- U-A5 [B] iPad, panel. Painted: the frame fills the screen (933 by 732 pt of 1024 by 768). Composed: 970 by 511 pt, with about 63 pt bare above it and 98 pt bare below.
- U-A6 [B] iPad, list. Painted: one column of rows 465 pt wide that scrolls (7 of 13 in view), beside a card pane 401 pt wide and as high as the frame (626 pt). Composed: kinds two abreast in rows 300 pt wide, singles under, nothing scrolls, card 305 by 179 pt. My two abreast was a PROPOSAL, never ruled.
- U-A7 [B] Computer, right column and REFUND. Painted: the card at the top right, the SINGLE PURCHASES bank under it with its note inside the bank, REFUND under the ten ranks (408 by 62 px). Composed: bank at the top, note loose under it, card at the foot, REFUND small beside BUY. The plan agrees with the painting (`SCREENS-menus.md:499`, "Refund below ranks").
- U-A8 [B] Phones and iPad, REFUND and BUY. Painted: two equal buttons side by side inside the parchment card's frame, at its foot (upright 151 by 69 pt each, sideways 152 by 62, iPad 170 by 54). Composed: under the card on the iron panel, REFUND a small plate (84 by 37 pt) and BUY wide. The small REFUND was my PROPOSAL, never ruled.
- U-A9 [B] Rows, all shapes. Painted: name, then pips, then price, on one line (computer: thin upright rules between the three, a coin before the price). Composed: small pips set over the price, two lines at the right.
- U-A10 [B] Phones and iPad, row icons. Painted (Round 6): no icon on a row. Composed: a lettered disc on every row.
- U-A11 [K] Computer, row icons. Painted (Round 5): a painted icon for each kind and each single (sword, heart, shield, horseshoe, winged heart, chest). Composed: lettered discs. `icon.stat.*` and the three single icons are not in the kit.
- U-A12 [B] Card, phones and iPad. Painted: centred: name over a hairline, the description, one bold line `Rank 1 of 5 · Now +8% · Next +16%`, on the sideways phone and iPad a line `2,800 · Need 803 more gold.`, then buttons. Composed: set left: name with large pips and `Rank 1 of 5` at the top right, description, `Now` and `Next` in two columns, price with a coin at the foot.
- U-A13 [B] Card, computer. Painted: name on a pill on the card's top edge, description, a diamond rule, `Rank 1 of 5`, Now and Next either side of an upright rule, the price in a dark pill, BUY inside the card. Composed: the phones' card, flatter, with BUY outside it.
- U-A14 [R] Short of gold. Painted: a disabled BUY stays and `Need 803 more gold.` is added (upright: inside the button under the word; computer: under BUY). Composed: the line stands in BUY's place. Ruling: M62 (LR439).
- U-A15 [B] Upright, purchase pane height. Painted: card with its buttons about 190 pt (200 at its outer frame); the list has about 560 pt. Composed: card 187 pt and buttons 67 pt, 254 pt in all; the list has 406 pt.
- U-A16 [B] Singles on phones and iPad. Painted: a two-line row: name and price (or `Owned`) over the description. Composed: one-line rows; the description shows only in the card when the single is selected.
- U-A17 [B] `SINGLE PURCHASES` heading. Painted: plain gold capitals over the singles (phones, iPad); a pill centred on the bank's top edge (computer). Composed: a riveted strip as wide as the list.
- U-A18 [B] Maxed card. Painted: `+50% · All ranks bought` on one centred bold line (computer: `+50%` large, `All ranks bought` in a dark pill). Composed: `Now` over `+50%` at the left, `All ranks bought` at the foot right.
- U-A19 [B] Price and BUY. Painted (computer): the price stands directly over BUY. STATED `GAME-PLAN-text.md:445`: `BUY`, "Coin and `{price}` beside it". Composed: the price is at the card's foot, away from the button on the wide shapes.
- U-A20 [B] Coin on row prices, phones and iPad. Painted (Round 6): the number alone. Composed: a coin before every price. Painted on the computer (Round 5): coin, as composed. One rule for every price in the game would settle it; I ask for it.
- U-C1 [C] Maxed row. Painted: `5/5` in the price's place (phones, iPad); the computer keeps `1,600` on a maxed row. Composed: five filled pips, no price, no `5/5`. No key holds `5/5` (words by key only); a maxed rank has no price (`SCREENS-menus.md:478`).
- U-C2 [C] Rank 0 prices, computer m4. Painted: `2,800` and the like beside empty pips. Composed: `280` and the like, the first rank's prices (BALANCE; LR58).
- U-C3 [C] Wallet mark. Painted (Round 6): a diamond. Composed: the gold coin (`SCREENS-menus.md:139`, "Gold is correct"; Round 5 computer painted coins).
- U-C4 [C] Selected row in `forge_save_a`. Painted: MIGHT, short of gold. Composed: Pickup range at 1,600 with BUY live (the list's numbers, `SCREENS-menus.md:464`). The painted state is my `short_gold`.

## Differences: size and weight

- U-S1 [B] Title. Painted capitals: sideways about 26 pt, iPad 36 pt, computer 58 px. Composed: 19 pt, 19 pt, 26 px. Upright matches.
- U-S2 [B] Row words, iPad and computer. Painted: iPad name capitals 14 pt, price 17 pt; computer 21 and 22 px. Composed: 12 and about 11 pt; 17 and about 14 px.
- U-S3 [B] Computer rows. Painted: 680 by 64 px at a pitch of 69. Composed: 654 by 70 at a pitch of 84, with smaller words: more plate, less word.
- U-S4 [B] Buttons. Painted height and capitals: upright 69 pt and 15; sideways 62 and 15; iPad 54 and 17; computer 60 px and 25. Composed BUY: 56 pt and 13 on the upright phone and iPad, 52 and 13 sideways, 78 px and 18 on the computer (LR223, LR241; the sheets agree within 3 pt). REFUND is a small plate with capitals of 10 pt (14 px).
- U-S5 [B] Card name and rank line. Painted: iPad name capitals 24 pt; the rank line is the heaviest line of the card. Composed: name capitals 12 pt on the iPad; `Now` and `Next` small and light.
- U-S6 [R] Pip shape. Painted: diamonds. Composed: squares. Ruling: G10 of `KIT-GAP-RULINGS.md` (squares stay), M60.
- U-S7 [B] Pip size on a row. Painted: about 8 pt across in line with the price (17 px on the computer). Composed: about 7 pt, over the price.
- U-S8 [B] Wallet. Painted: a framed box 83 by 50 pt with the number in capitals of 11 pt (upright). Composed: a thin pill 85 by 26 pt; the number is the same size.

## Differences: trim

- U-T1 [R] Crest and flourishes on the title, and the diamond rule under it (computer: crimson seal and leaves). Composed: none. Ruling: LR332 (6) L4, as LOOK.md reads it (no crest). Turns B with the title banner of G2R-13.
- U-T2 [K] Frame and rows on the phones and iPad. Painted (Round 6): a thin bright gold rim with small corner ornaments, flat dark rows with a gold line. Composed: the kit's iron frame with corner rivets and `plate.row`. The Round 6 brief itself says keep the UI17-1 iron frame, which is the kit's, and Round 5's computer shows it. I propose no rebuild.
- U-T3 [B] Selected row. Painted: the whole row turns bright gold. Composed: a gold line and glow round an unchanged dark row.
- U-T4 [B] Card rules. Painted: a hairline under the name and a diamond rule over the buttons. Composed: none.
- U-T5 [K] Card ornaments. Painted: corner flourishes on the parchment and a pale sketch in its spare room (a castle, an anvil with sword; a different one in each take). Neither is in the kit.
- U-T6 [R] Button plates, phones and iPad. Painted (Round 6): flat plates with a gold rim, no rivets. Composed: the kit's riveted plates. Ruling: G2R-5 (1).
- U-T7 [B] Pills on a top edge, computer. Painted: the card's name and `SINGLE PURCHASES` each on a dark pill on its frame's top edge; the price in a pill. Composed: plain words.
- U-T8 [B] Singles bank, computer. Painted: one framed bank, rows parted by hairlines, an upright rule before each price, the note centred inside. Composed: three separate plates.

## How I would rebuild each B, and what I need

- U-A4, U-A5: iPad panel to the design box, forge behind it; the art window goes. Needs: nothing.
- U-A6: one scrolling column at the left, card pane at the right, the frame's full height. Needs: a ruling. Keeping two abreast (all 13 in view, no scroll) would need an R; I think the reference reads better at these sizes and would rebuild to it.
- U-A7: computer: card top right, bank under it with the note inside, REFUND under the ranks at the second button's size. Needs: nothing.
- U-A8, U-A15: REFUND and BUY as two equal buttons at the card's foot, inside its frame. Needs: the button kinds and heights of G2R-13; the library's word on whether a button may stand on parchment (contrast of the iron plate's edge).
- U-A9, U-S7: one line: name, pips, price. Needs: pips at the painted size in `w.pips`; G2R-13's row sizes.
- U-A10: drop the discs on the phones and iPad, or keep icons on every shape if the lead rules the computer's icons onto all four. Needs: that ruling.
- U-A12, U-A13, U-A18, U-S5, U-T4: the card set centred with one bold rank line (computer: Now and Next either side of a rule). Needs: a centred card part with a name rule and a foot divider, or leave to build it from `w.divider`.
- U-A16: two-line single rows on every shape. Needs: nothing (my computer row already does it).
- U-A17, U-T7, U-T8: the section head as a pill on a rule or on a frame's top edge. Needs: that shared part (LOOK.md lists it).
- U-A19: coin and price on or over BUY. Needs: the button with a price, as the Store's.
- U-A20: as ruled.
- U-S1, U-S2, U-S3, U-S4, U-S8: sizes from G2R-13; the wallet box from the shared header.
- U-T3: a selected row with a gold face. Needs: the piece or a state of `w.row`.

Text sizes 125% and 150%: the reference's design is the target at 100%. At 150% on the sideways phone the card already gives up its price (my PROPOSAL 1 of 8:43 PM MT); with equal buttons inside the card that ladder is measured again after the rebuild. Any step taken then is an F with its measure.

## Moments and shapes with no reference

- `short_gold`: it has one after all (every painted m1). The list's `never_drawn` is wrong for it.
- `refund_none`, `first_defeat_buy`: carry the painted m1 (ranks at 0, the reason line in the dead button's place by M62's pattern).
- `single_selected`, `list_scrolled`: carry the painted m4 (two-line single rows, the card for the single).
- `focus_row_buy`: carry m1 with the ring on BUY.
- Computer `forge_save_a`: Round 5 `UI37-1_m1`; computer `maxed_and_owned`: Round 6 `UI72-1_m1`.

## Counts

B 26, R 6, K 4, C 4, F 0. Forty differences. Two of the R (U-A1, U-T1) turn B if G2R-13 replaces L4.

## After G2R-13 Part 1 (added 10:25 PM MT, Mon Nov 30, 2026; asked by the lead's mail of 10:19 PM MT)

STATED throughout: the parts and sizes are Part 1's (`g2/RULINGS-G2.md`, from "## G2R-13, Part 1"), read by its point number; sizes are for the upright phone, sideways phone, iPad (pt) and computer (px); `w` marks a working number that may move in G2R-13a. I build with the library's named values and type no size into my module. Nothing below is rendered yet.

### Letters that change

- U-A1 and U-T1 turn from R to B: point 23 replaces LR332 (6) L4. U-S8 (the wallet) goes with them. B is now 28, R 4.
- U-A2 stays R, now by point 23 itself ("LR-K5 stands: the arrow alone").
- U-S6 stays R (G10, M60: squares); Part 1 does not name them, and point 31 speaks of the painted diamonds. Asked as UQ2.
- U-A14 stays R (M62), asked as UQ5.
- U-C1 (the maxed row's `5/5`) is weaker than I wrote: the plan forbids a price on a maxed rank, not a count; what is missing is a key. Asked as UQ7.
- U-T5: on the iPad the picture in the card's spare room is in colour and large (about 370 by 300 pt), not a pale sketch; pale on the sideways phone. MEASURED on the painting again at 10:24 PM MT. Asked as UQ6.

### Each B line: the part and the size it will be built with

| Line | Part | Size and point |
| --- | --- | --- |
| U-A1, U-T1, U-S8 | the library's header, form (c) of `LOOK-FORMS.md`: iron plate with corner rivets, Back box, title centred with the seal astride the top edge and a diamond rule under it, wallet as a riveted plate with the coin stack | plate 72, 52, 96 w, 128 w high; seal 30, 30, 40 w, 56 w; wallet plate 34, 34, 46 w, 64 w with its figure in `number` (18, 18, 24, 38); Back box 48, 48, 64 w, 72 (points 23, 13). Sideways phone: the short form, seal at the word's left, no rule, 52 pt (point 24) |
| U-S1 | the header's title | `title` 28, 28, 48 w, 72 w; steps 1.0, 0.86, 0.72, then a row of its own (points 7, 8, 25) |
| U-A4, U-A5 | the panel to the design box, the forge behind it; my art window goes | panel frame slice about 29 pt (point 43); inset by G2R-7 |
| U-A6 | iPad: one scrolling column of rows at the left, the card pane at the right as high as the frame | rows on `plate.row` with `max(S.pad, row_in(S))` at the sides (point 39); the scroll bar is the kit's |
| U-A7, U-T8 | computer: card at the top right; the singles bank under it as one box with its note inside; REFUND under the ranks | REFUND `second` 96 / 45 (point 13; kind asked as UQ1) |
| U-A8, U-A15, U-S4 | REFUND and BUY as one pair at the card's foot, inside its frame | `main` 56 / 32, 52 / 28, 80 / 38, 102 / 56 and `second` 52 / 28, 48 / 24, 68 / 30, 96 / 45; both plates at `main`'s height, equal widths, one step for the group (points 13, 14, 16); the word's room from rivet to rivet (point 15) |
| U-A9, U-S7 | a row on one line: name, pips, price | name `name` 18, 18, 26, 42; price `number` 18, 18, 24, 38 (point 7); pips: point 31's 14, 14, 21, 26 at a pitch of 19, 19, 28, 36 is the only named size; MEASURED with `dk.measure.width`, the longest upright row then holds by about 2 pt at 100% and misses at 125% (the painting's pips are about 8 pt; UQ2) |
| U-S2, U-S3 | row words and the computer's rows | as U-A9; the row's height is the kit's `plate.row` at the library's row height; the computer's pitch comes down toward the painted 69 px with the rebuild |
| U-A10, U-A20 | no icon and no coin on a row (phones, iPad) | none; UQ3 asks one rule for the four shapes |
| U-A12, U-S5, U-T4 | the card, phones and iPad, set centred: name over a hairline, the description, one bold line of rank, now and next, a diamond rule over the pair | name `head` 24, 24, 40, 55; description `body` 16, 16, 20, 28 in Vollkorn Medium, judged at 600 on parchment (point 6); the rank line is "a line of facts": `body` in Bold; ink near-black (point 6); built on the library's parchment panel (`w.panel(..., parchment=True)`) with `w.divider`; the choice card of point 28, form (d), is another thing and is not used here |
| U-A13, U-T7 | computer card: the name on a pill on the card's top edge, Now and Next either side of an upright rule, the price over BUY | pill 47 px high with its word in `section` 39 (point 33); Now and Next in `label` 32 with their figures in `number` 38; BUY `main` 102 / 56 |
| U-A16 | singles as two-line rows: name and price over the description | name `name`, price `number`, description `small` 14, 14, 18, 26 |
| U-A17 | `SINGLE PURCHASES` | `section` 16, 16, 26, 39. Phones and iPad: form `rules`, the head is in the list's flow. Computer: form `pill` on the top rail of the bank's own box, 47 px high (point 33; `w.section_head`, form (f)) |
| U-A18 | the maxed card: `+50% · All ranks bought` on one centred bold line | `body` in Bold, as the rank line |
| U-A19 | the price by BUY | `number` with the coin; its place is UQ4 |
| U-T3 | the selected row with a gold face | no piece and no state of `w.row` holds it: K, `STAND-IN` (gold rim and glow), on the list for the reference chat (point 44) |

### My own PROPOSALS that depart from the painting and fall (point 2)

- The small REFUND beside a wide BUY, under the card on the iron panel.
- The iPad's kinds two abreast with nothing scrolling, and the art window inside the panel.
- The card set left with large pips and `Rank 1 of 5` at its top right, `Now` and `Next` in two columns, the price at its foot; and a card only as tall as its longest content.
- One-line single rows on the phones and iPad, with the description only in the card.
- The computer's REFUND moved into the pane beside BUY, the bank over the card, the note loose under the bank.
- The riveted strip as wide as the list for `SINGLE PURCHASES`.
- The lettered discs on the rows of the phones and iPad, and the coin before every row price there (unless UQ3 is answered the other way).
- The title at the left after Back (it was L4's, not mine; it goes with point 23).

### PROPOSALS that do not depart from the painting, and stand until measured again

- PROPOSAL 1 of 8:43 PM MT, the sideways card's ladder at Text size 125% and 150%: withdrawn as written, because the card it was measured on is gone. After the rebuild a miss takes G2R-5's cures, then scrolls (point 11); any step is lettered F with its measure.
- The focus on BUY in `focus_row_buy` and the moment ids and state keys the Store writer's `buy_confirm` uses (`forge_save_a`, `single_selected`; `wallet`, `ranks`, `owned`, `selected`) stay as they are.

### Questions struck, because Part 1 answers them

- The header's form on every shape (point 23; sideways, point 24); the wallet's coin (point 23, "the coin stack").
- Every type size (point 7) and button size (point 13); the typeface and the ink (point 6).
- The section head's forms (point 33).
- The frame (point 43, "the frame itself is the painting's"): U-T2 stays K, no rebuild.
- What remains is in `out/upgrades/look/OPEN.md`: UQ1 to UQ8.

Counts after Part 1: B 28, R 4, K 4, C 4, F 0. Forty differences.
