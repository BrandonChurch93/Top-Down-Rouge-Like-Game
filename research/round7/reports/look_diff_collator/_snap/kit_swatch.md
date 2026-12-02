# Kit swatch: reference against composed

Ending layout writer, 9:26 PM MT, Mon Nov 30, 2026. Not rebuilt yet: sizes come with G2R-13.
Labels: MEASURED (seen by me on the sheet, opened), STATED (written in a named file), PROPOSAL (mine).
Letters: R ruling, F floor, C plan corrects the painting's content, K kit lacks the piece, B to be rebuilt to the reference.

STATED (Project Planner, 9:25 PM MT): "the kit swatch is a proof sheet and needs none." The sheet below was made before that mail came. I keep it because the painted swatch (Round 5 UI47-1) is the one picture that shows every kit piece at its painted proportions, and the composed swatch is where a reader would look for them.

| Moment | Shape | Reference | Sheet |
| --- | --- | --- | --- |
| swatch | sheet (computer room) | Round 5 UI47-1 (1440 by 869 tile) | `look/swatch_computer.jpg` |

Painted sizes are STATED from `tdr_r6/research/round6/run-tools/sweep/boxes/UI47-1.json`, in px of the 1670 by 941 picture.

## Arrangement

- S1 [B] Captions. Painted: none; the pieces fill the sheet. Composed: a caption plate over every group (ten of them) and five state labels.
- S2 [B] Packing. Painted: two blocks that fill the sheet: at the left the title panel, the land plate and three controls; at the right level and health, the experience bar, the slots, then the card, the row card and the coin plate. Composed: three loose columns and a row of states at the foot, with about a third of the sheet empty.
- S3 [B] Level and health. Painted: the seal and `Level 14` in one plate, chained to the health bar. Composed: a seal, a pill and a bar, three loose pieces.
- S4 [B] Slots. Painted: two rows of six as one block, the rank pips inside each slot at its foot. Composed: two rows apart, each under its own caption, the pips under the slots.
- S5 [B] Controls. Painted: three controls with three words: LEVEL SELECT focused, CONFIRM disabled, CODEX locked with its reason as a plain line under it. Composed: CODEX five times (normal, pressed, focused, disabled, locked) and the reason in a tooltip plate (my PROPOSAL 10). The plan asks for "a focused, disabled and locked control each" (`SCREENS-menus.md:487`).
- S6 [B] Row card. Painted: the icon, a vertical rule, then the `Relic` pill, the name and one line. Composed: no rule, and a `Rank 1` line the painting does not have.
- S7 [B] Coin plate. Painted: a plate with the coin stack, a vertical rule and the number. Composed: a small pill.

## Size and weight

- S8 [B] Buttons. Painted RIDE 487 by 106 and UPGRADES 463 by 83, words with capitals about 0.41 of the plate. Composed: plates about two thirds as wide and under 0.6 as high against the sheet's size (MEASURED off the sheet), words 0.24 of the plate.
- S9 [B] Small controls. Painted 245 by 74, 203 by 74, 218 by 74 (each as wide as its word needs). Composed: five plates of one width, lower, the word small in the middle.
- S10 [B] Land plate. Painted: the land's name large in gold (about the size of a button word), `Level 4` between two rules. Composed: small name, a diamond rule, a small level line.
- S11 [B] Parchment card. Painted 342 by 398: the name large in gold-brown with a diamond rule under it, three bold dark lines. Composed: the name and lines all near one small size, no rule.
- S12 [B] Row card. Painted 459 by 186: the name gold, bold and clearly larger than its line. Composed: name and lines near one size.
- S13 [B] Bars and slots. Painted: thick bars, the health numerals large; slots about 1.6 times mine against the sheet's size (MEASURED off the sheet). Composed: thin bars, small numerals, small slots.

## Trim

- S14 [B] Card badge. Painted: the `Weapon` pill sits on the card's top edge, half over the frame, centred. Composed: inside the top left corner.
- S15 [R] Focus and disabled looks. Painted: a glowing gold rim (focused), a grey plate (disabled). Composed: the code's focus ring and dimming. KIT-RULINGS LR-K2 (lines 30 to 31): the states are made by code, not painted.
- S16 [K] The seal's star (KG7), the thin sprigs, the hammered amber face and thick rim of the gold button: the same gaps as the Ending.
- S17 [K] Gold rim on the two bars. Composed: a thin iron rim with points. UNKNOWN whether the track is a kit piece or drawn by the library; if the library draws it, this line is a B for the library.
- S18 [B] Ground. Painted: plain near-black. Composed: the textured menu floor, lighter, so the pieces stand out less.

Counts: B 15, K 2, R 1, F 0, C 0.

## How I would rebuild each B, and what I need

- S1, S2, S18: drop the captions, pack the pieces in the painted two blocks on a plain dark ground. One small line at the foot may say which states are made by code. Need: nothing.
- S3: use the shared level-and-health part. Need: G2R-13's strip or HUD part (seal and level in one plate, chained to the bar); if the HUD writer has it, it should be the library's.
- S4, S13: slots as one block of two rows of six at the painted size, pips inside. Need: the shared build-strip part from G2R-13 with pips inside the slot.
- S5, S9: three controls as painted (LEVEL SELECT focused, CONFIRM disabled, CODEX locked), each as wide as its word, the reason as a plain line under the locked one. Normal is already shown by RIDE and UPGRADES; pressed cannot be told from normal in a still and goes. Need: G2R-13's small button kind.
- S6, S12: row card with the vertical rule, the name large, one line; the `Rank 1` line goes (the slot's pip says the rank). Need: the shared row-card part.
- S7: coin plate on `plate.stat` with icon, rule, number. Need: the shared stat-plate part.
- S8: buttons at G2R-13's sizes. Need: the button kinds.
- S10: land plate with the large gold name and `Level 4` between rules. Need: the shared land-plate or header part (the Land view writer has the same piece).
- S11, S14: card face from the shared card part: pill on the top edge, large name, rule, bold lines. Need: G2R-13's card face.

This sheet uses only parts other screens share. When G2R-13's parts land, the swatch should be the first place they are all seen together.

## After G2R-13 Part 1 (10:20 PM MT): each B, its part and its size

The sheet is laid in the computer's room, so every size is the computer's column, in px. I type none of them into the module.

- S1, S2, S18: no captions; the painted two blocks; a plain dark ground. OPEN 9 (rebuild to UI47-1, or keep a labelled proof sheet).
- S3: the level-and-health readout as one part. Part 1 names no such part (point 35 names the readouts only); I use the HUD writer's if the library takes it, and the loose pieces stand until then.
- S4, S13: the build strip, form (e): two rows of six, slots 60, the ranks as pips inside each slot at its foot (point 32); pips 26 at a pitch of 36 (point 31).
- S5, S9: three controls as painted, kind `small` 80 / 36, each as wide as its word asks (points 13, 16); the locked one's reason as a line in `small` 26 under it.
- S6, S12: the row card with the name in `name` 42 and one line in `small` 26, Bold (points 6, 7); the `Rank 1` line goes.
- S7: the stat plate with the coin stack, a rule and the figure in `number` 38 (the digest's row 12; the wallet's plate of point 23 is 64 high).
- S8: RIDE as the Title's own `hero` 162 / 80 and UPGRADES as `second` 96 / 45 (point 13). The painted sheet's 487 by 106 and 463 by 83 are not a screen's sizes; the table rules (point 3).
- S10: the land plate: the name in `head` 55, `Level 4` in `label` 32 between two short pointed rules (the `rules` form of point 33).
- S11, S14: the choice card, form (d) (point 28): the picture in its well at the left, the name in `name_l` 46 in the painted near-black, the kind on a pill, large pips, stat lines in `small` 26 Bold at 1.1 times their size (point 10), a foot line in `fine` 22, the badge riding the top edge. This is the Level up's card, not the tall card UI47-1 shows; the table's form rules (point 3).
- The title panel: a head of the first form: seal 97, the word in `display` 77 by fit, the diamond rule (points 20, 21).
- S15 (R) stands. K lines: `STAND-IN` (point 1); the card frames, the crest and the small plates are first on the reference chat's list (point 44).

My PROPOSALS in the module (point 2):
- 1, the sheet laid once in the computer's room: stands (the list gives the sheet no shape; the library builder's answer of 12:36 PM).
- 2, the numbers are Save A's: stands (`SCREENS-menus.md:487`); the painting shows the same ones.
- 3, five states of one control, the reason in a tooltip: falls. Three controls, as painted and as the plan asks.
- 4, the land plate without a flavour line, slots of 64: the plate stands (the painting has no flavour line); the slot size falls to point 32's.
- Captions on every group (never logged as a proposal; it was one): fall.

What remains open is in `out/campaign_ending/look/OPEN.md`, line 9.
