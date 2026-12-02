# Buy prompt: painting against composed, every difference

Store layout writer, Tue Dec 1, 2026, written 5:00 to 5:15 AM MT; counted again 6:36 AM (PASS at the three Text sizes) after the Store under the prompt was built to P2C-70 and P2C-74, and the four `found_weapon_over_store` sheets, `look` and `focus_trap` were made again 6:03 to 6:22 AM (exit 0). Counted again 7:28 AM under the library's eleventh stamp (PASS at the three Text sizes; longest 0 misses); the seven sideways phone pictures and the three sideways sheets made again 7:25 AM (exit 0), opened. After P2C-102 (the Store under the prompt): counted again 8:31 AM under the thirteenth stamp (PASS at the three Text sizes; longest 0 misses); the sideways phone pictures made again 7:58 AM and the computer pictures 8:27 AM (exit 0), their six sheets opened. This file replaces the one of Nov 30 whole.
Brought up to pass 2 at 8:16 PM MT, Dec 1, 2026: the kit's redrawn pieces ended rows 3, 4 and 6 (they stay below, marked ENDED, so the numbering holds); rows 14 and 15 and the section on what is on disk carry the measures of the library's twenty-second stamp. The sizes, the rulings and the counts are in `RULES.md` beside this file.
Rounds 3 and 4 (written 5:56 AM MT, Dec 2, 2026): the module is `screens/buy_confirm.py` 6742623284cc23d652b59dc8574a4727 since round 3 and unchanged in round 4 (the snapshot of 5:48:58 AM MT, STATED in the lead's mail of 5:53 AM MT). What moved after pass 2 is in `RULES.md`: the panel never lies under the wallet, with the step to two columns on `upgrade_rank` on the sideways phone (ruling 28); the head's word under the crest and the figures at the price pill's right rivet are the library's (ruling 29; the head stands clear of the crest by sight on round 3's pictures); the title no larger than the body at 150% (rulings 30 and 31, and `## Known items`). Row 15's measures of the wallet over the panel are of before ruling 28. The pictures of rounds 3 and 4 were drawn on the farm; what I saw is in `RULES.md`, section Moments and counts.

Round 4 read (6:53 AM MT, Dec 2, 2026): the 84 pictures of round 4 were opened by me, 6:31 to 6:50 AM MT; the module is not changed and nothing is drawn. Three known items stand in `RULES.md`: the title no larger than the body at 150% (the library's `prompt()`); the heading `MOUNT` cut by the top of the Loadout's list under the dim on `starter_weapon` on the computer at 150% (the lead's mail of 6:41 AM MT); the head's rule 2.7 pt under a title of 24 pt on the sideways phone (3 pictures, the library's head).
Labels: MEASURED (the layout file or a sheet I opened; a sheet is good to about 2 pt), STATED (a named file), PROPOSAL (mine).
Letters: R a ruling says so; F a floor cannot be held otherwise; C the plan corrects the painting's content; K the kit lacks the piece; B to be rebuilt to the painting.

## What is on disk

- Pictures: round 1 of the farm drew the 28 at 150% (`out/buy_confirm/<moment>_<shape>_t150.webp`); round 2 draws the three sizes and writes over them (`RULES.md`, section Moments and counts, has what came and when). The larger pictures of pass 1 were thinned by me at 7:25 PM MT (the line in `lead/DISK-NOTES.md`).
- Sheets beside the painting: 12 in this folder (`found_weapon_over_store`, `found_weapon_over_loadout`, `upgrade_rank` on the four shapes), made in Part A, before the kit switch: they show the old well, the plain pill and the old crest. The other four moments have no painting. Sheets of the pictures alone: `p2_t125_*`, `p2_t150_*` (pass 1), `r1_t150_*` (round 1).
- Boards: not made again (`--no-board`). The `*_board.webp` files in `out/buy_confirm/` are of an older build and are stale.
- MEASURED by me: `nice python3 make.py buy_confirm --text-scale <size> --no-render --no-board` on the twenty-second stamp, 150% ended 7:56:17 PM, 125% 8:01:56 PM, 100% 8:06:00 PM MT: 28 layouts each, lint PASS, exit 0.

## Sizes as built (MEASURED on the layouts, Text size 100%)

| Shape | Panel width (S7) | Found weapon | Upgrade rank | Look, starter |
|---|---|---|---|---|
| Upright phone | 361 (the page less its edges) | 357 high | 385.5 | 310.5 |
| Sideways phone | 470; 550 for `upgrade_rank` | 280.5 | 304 | 253 |
| iPad | 635 | 399 | 473 | 367 |
| Computer | 1,060 px | 546.5 | 570.5 | 499.5 |

## Differences

1. R (LR327, correction 12). The title sets the thing's name in capitals (`BUY PYRE NOVA?`). Painted on the Store and the Loadout: `BUY Pyre Nova?`; painted on Upgrades: capitals.
2. R (`store 7`, M58). On the upright phone the title stands across the top, then the picture at the left and the price pill at its right, then the rule (painted the same). On the sideways phone, the iPad and the computer the picture stands at the left of the title and the pill, as painted (`UI80-4`, `-2`, `-1`).
3. ENDED by the kit's 1.13 `well.art` (loaded Dec 1, 2026, 11:50 AM MT, STATED by its row in `parts/parts.json`). Was K: the thing's picture stood in the old well (dark, a thin grey rim) where the painting has a parchment tile with a gold rim.
4. ENDED by the kit's 1.10 `pill.dark`, the riveted state. Was K (P2C-41 (e)): the price pill, the library's `w.price_pill`, was plain where the painting has a stud at each end. What is left to look at: `6,000` and `1,600` stand against the right rivet (`RULES.md`, section Open).
5. R (P2C-42). The price carries no plus sign and no word; the figure is gold in `number_l`.
6. ENDED by the kit's 1.5 `panel.crest` and 1.6 `seal` with its star. Was K: the crest was the old seal with laurels, plain, where the painted seal carries a star. On the sideways phone it is still the small crest.
7. K, the one that remains (2.11 `divider` has not landed). The rule under the price is the code's hairline with a small gold diamond. Painted: a heavier rule with a red diamond (Store) or a gold star (Upgrades).
8. R (S8). CANCEL iron at the left, BUY gold at the right, side by side on every shape where their words hold. As painted.
9. R (P2C-64 (d)). `Adds to card choices on every level. Not a starter.` breaks at the sentence end where it does not hold one line (upright phone), as painted. Built before 4:45 AM it broke after `Not`.
10. C. `upgrade_rank`: the effect sentence (`Gems and gold come to you from farther away.`) stands over the refund line. The paintings carry the refund line alone.
11. R (`store 9`). Now and Next are the plain pair on every shape: label over figure, an upright gold rule with its diamond between, Next's figure in gold. Painted on the sideways phone and the iPad: two framed plates.
12. R (N2). The wallet stands above the dimmed page; Back stands under it.
13. The page under the prompt is the Store's, the Loadout's and the Upgrades' own module, drawn by the library's call. Its differences are in those screens' files.
14. CURE, sideways phone, `upgrade_rank`: the panel is 550 wide, not 470 (the prompt's give-way order; P2C-64 (c) width before scroll; ruling 19 of `RULES.md`). At 150% it is 590 wide, the found weapon's 510 and `single_purchase`'s 550.
15. For the lead's look (P2C-143 (s), sheet item 108), small. Sideways phone: the wallet, drawn above the dim, lies over the panel's upper right corner. MEASURED by me, 8:15 PM MT, on the layouts: 19 by 8 at 100% (`upgrade_rank` alone), 71 by 22.5 at 150% (`upgrade_rank`; six more moments there, and the iPad's `upgrade_rank` by 43 by 7). No word's box is covered; the lint passes it. The whole list is in `RULES.md`, section Open. Not cured by a rule of mine.
16. R (M56). The ring opens on CANCEL for a weapon or a look, which cannot be refunded, and on BUY for an upgrade. Painted: BUY lit on all three.

## STAND-INs

One: the code's hairline with its small gold diamond, for the kit's `divider` (row 7). The well, the plain pill and the old crest are ended (rows 3, 4, 6).

## PROPOSALS in the module (`scr.propose`)

- The prompt's give-way order at a larger Text size: the panel widens first (to the safe box less two pads), then the picture tile lowers toward the least picture. Why: the words and the two buttons keep their size.
- Next's figure is gold and Now's is cream. Why: the gold figure is what the gold buys.
- Upright phone, a thing with a picture: no rule under the title, one rule under the tile and the pill. Why: two rules 100 pt apart would cut the panel in three.
