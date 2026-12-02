# Kit swatch: reference against composed

Ending layout writer, 3:10 AM MT, Tue Dec 1, 2026. Written again after the render of 2:50 AM.
Labels: MEASURED (read by me on the sheet or in `out/kit_swatch/swatch_computer_measures.json`), STATED (written in a named file), PROPOSAL (mine).
Letters: R ruling, F floor, C the plan corrects the painting's content, K the kit lacks the piece, B to be rebuilt to the reference.

STATED (the lead, 9:25 PM MT, Nov 30): `the kit swatch is a proof sheet and needs none.` I keep the sheet: UI47-1 is the one painting that shows every kit piece together, and block `kit_swatch 9` lays the swatch in its arrangement.

| Moment | Shape | Reference | Sheet |
| --- | --- | --- | --- |
| swatch | sheet (the computer's room) | Round 5 UI47-1 (1440 by 869) | `look/swatch_computer.jpg` (opened) |

Render: PASS at Text size 100%. Count: PASS at 100%, 125%, 150%; longest strings, 0 misses.

## Same as painted

- The plain near-black ground. No captions. Two blocks: the title panel, the land plate and three controls at the left; the seal and level, the two bars, two rows of six slots, the weapon card, the row card and the wallet at the right.
- LEVEL SELECT focused, CONFIRM disabled, CODEX locked with a padlock, its reason a plain line under it.
- The weapon card's share of the right block: 41% (MEASURED on UI47-1: 280 of 690 px).

## Differences

- S1 [R] Sizes are the tables' (Part 1 point 3), not the painted sheet's. The slots are 72 px; painted about 139. The bars are thin; painted thick with large numerals. The right block so leaves about a third of its width and the sheet's foot empty.
- S2 [R] Rank diamonds. Painted: inside each slot at its foot. Composed: the small ones under each slot, as the HUD sets them (three large ones need 110 px and a slot is 72).
- S3 [R] The three controls. Painted: 245, 203 and 218 wide. Composed: each as wide as its word asks at `second`, the spare shared evenly; CODEX counted with its padlock.
- S4 [R] Focused and disabled looks. Painted: a glowing gold rim, a grey plate. Composed: the code's focus ring and dimming (LR239; KIT-RULINGS LR-K2).
- S5 [R] The weapon card. Painted: a tall card, the name large in gold-brown with a diamond rule, the lines centred. Composed: the Level up's card face (Part 1 point 28), the picture in its well at the top, the lines between hairlines, the evolution line at the foot.
- S6 [R] The level readout. Painted: the seal and `Level 14` in one plate chained to the health bar. Composed: the HUD's seal, pill and bar (Part 1 names no joined part).
- S7 [R] The wallet. Painted: a plate with the coin stack, a vertical rule and the number. Composed: the library's wallet plate, no rule. Block `kit_swatch 9`: the swatch is built from Part 1's parts. (Was B until 10:20 AM MT.)
- S8 [R] The row card. Painted: a vertical rule between the picture and the words. Composed: the library's dark row card, no rule. As S7. (Was B until 10:20 AM MT.)
- S9 [B] The land plate. Painted: `Level 4` in white between two long rules. Composed: in gold between two short hairlines.
- S10 [K] The seal's star (KG7), the thin sprigs, the hammered amber gold face, the gold rim on the two bars, the iron frame with heavy rivets on the panels.

Counts: R 8, B 1, K 1, F 0, C 0. S9 is mine to rebuild at the next render (Part B).

## STAND-IN

- None. The ground is the library's plain sheet ground, `w.backdrop(S, plain=True)`, `#150f0f` as on UI47-1 (the fourth stamp; rendered again 4:19 AM MT, PASS, sheet opened).

## Fixed in the layout since the first render

- CODEX's padlock stood 11 px over each rivet (MISS at 2:16 AM). `w.button_w` does not count the padlock the tool draws on a locked plate; the library's fourth stamp counts it (`w.button_w(..., state='locked')`), and the module asks the width so.

## Part B, first half, 1:19 PM MT, Tue Dec 1, 2026 (the kit switch; no picture made yet, the sheets above are from before it)

- S9, rebuilt in the module: `Level 4` in the plain white between two rules of 197.5 px each, 0.21 of the plate as painted (MEASURED on UI47-1). The rules stay hairlines by code; painted: gold blades, for which the kit has no piece. To be seen in the second half's picture.
- S10, ended in the kit: 1.6 `seal` with `seal.star.wax` (the panel's head) and `seal.star.pale` (the level seal, P2C-67 (f)), 1.5 `panel.crest`, 2.1 `button.gold`, 3.21 `bar.xp.track`, T2 `bar.health.track`. `panel.frame` stands: the earlier piece, status `fault`, its slice 29 pt now.
- S7: the wallet is on 2.9 `plate.wallet` now, 254.5 by 78.
- New: the disabled control is on `button.disabled`, painted again, status `fault` (3.3).

## Part B, second half, closed in pass 2, 8:56 PM MT, Tue Dec 1, 2026 (read on round 2's pictures: drawn by the farm from the snapshot of 8:10:00 PM MT on the library's twenty-second stamp, at 100%, 125% and 150%; the sheet made again from the 100% pictures, 8:45 PM MT, and opened by me)

- S9, seen: `Level 4` in white between two hairlines. R now; the rules stay hairlines by code.
- S10, ended, seen: the wax star on the panel's seal, the pale star on the level seal, the sprigs, the amber face of `RIDE`, the gold rims of the two bars. `panel.frame` stands, status `fault`.
- S6, a fault the landed `pill.dark` brought, cured in the module: `Level 14` lay on the pill's two rivets (`w.pill` gives `S.pad`, 20 px, and the rivets reach 20.8 and 21.4 px in; at 150% 25.2 and 25.9). The level's plate is laid with `w.plate_pad` now: the word 32.5 px in from each end, the plate 195 by 52. Seen in round 2: clear of the rivets at the three sizes. `w.pill` is the library's: reported.
- S7: the wallet on `plate.wallet` is 243.5 by 78 in round 2's layouts (254.5 on the nineteenth stamp); 272.5 and 301 wide at 125% and 150%.
- S8, seen: the row card's `Relic` tag stands over the name inside the card (the library's row form), the weapon card's `Weapon` on its rim. A fault by sight, the library's: the `Weapon` tag grows with the Text size and covers the top of the card's picture, 3, 7.5 and 12 px of the well at the three sizes (MEASURED in round 2's layouts); the sword's tip is clear at 100%, touches the tag at 125% and is under it at 150% (`r2_card_tag_100_125_150.jpg`). No letters are cut. Mailed to the lead, 8:49 PM MT.
- The padlock on the locked plate and the coin on the wallet read (3.3 to 1 and 6.17 to 1, MEASURED on the kit's files). The disabled plate is `button.disabled`, status `fault`.
- At 150%: the weapon card's foot fills its room and its relic picture is small; no check misses.

Counts: R 9, B 0, K 1, F 0, C 0.

## Round 3 read, 2:04 AM MT, Wed Dec 2, 2026 (round 3's pictures: drawn by the farm from the snapshot of 1:09:12 AM MT on release 5 of the tool and stamp 23B, at 100%, 125% and 150%; all 3 opened by me on sheets under `/tmp`, deleted when read)

- The panel's head under its crest (stamp 23B; the panel 464.5, 466.5 and 468.5 px high): seen at the three sizes.
- S8, ended, seen: the weapon card's well starts at the tag's foot (the library's twenty-third stamp); on a crop at 3 times the `Weapon` tag is clear of the picture at the three sizes.
- The card's foot: the mark stands before the words and grows with them (29, 36 and 43 px). At 100% the line stands whole on one row, at 125% and 150% `Evolves` over `with Whetstone`.
- A sight note, no check's, the library's wrap: at 150% the second stat breaks as `Attack` over `speed +17%` and the two stats read as three rows; so in round 2. Mailed to the lead at 2:04 AM MT.
- No fault by sight in the module's lines. The 3 measures files say PASS, 0 misses. The counts above stand.

## Round 4 read, 6:33 AM MT, Wed Dec 2, 2026 (round 4's pictures, the last drawn: by the farm from the snapshot of 5:48:58 AM MT on release 6 of the tool and stamp 24b, at 100%, 125% and 150%; all 3 opened by me on sheets under `/tmp`, deleted when read)

- The fault of round 3 stands, the library's wrap: at 150% the second stat breaks as `Attack` over `speed +17%` and the two stats read as three rows. It is the known item of this sheet (RULES, Known items; the lead's list M, left out of stamp 24).
- The card's foot: one row at 100%, `Evolves` over `with Whetstone` at 125%, `Evolves with` over `Whetstone` at 150%. The line of round 3 above gave the 125% break for 150% as well: UNKNOWN whether round 3's picture showed it, since that picture is replaced. No word is cut; not a fault.
- The `Weapon` tag clear of the card's picture at the three sizes, seen at full size.
- The 3 measures files say PASS, 0 misses. The counts above stand.
