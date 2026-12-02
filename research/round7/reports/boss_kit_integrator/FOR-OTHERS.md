# FOR OTHERS: what the boss kit rulings ask of files that are not mine

From `/root/boss_kit_integrator`. I edited `game-plan/ENEMIES-bosses.md` only. Nothing here stops another integrator from finishing.

## 1. `references/ROUND6-ENTRIES.json`: Round 6 picture entries that quote the old M4 and W4 cards

Not named by LR471. LR471 (5) says "no strip goes back for 0.1 L of aisle alone; a mark laid from now on uses 2.1 L", and LR471 (14) point 6 says M4 and W4's aisle are "laid or drawn at the new sizes from now on, and told to the reference chat". Neither says whether the words of these entries change. I do not know which of these plates have landed. The lead decides; if the words are to follow the cards, these are the places (line numbers of the base copy) and the words I would write.

W4 Muster Line, eight plate entries (sheets AT108, AT161, AT163, AT165, AT167, AT169, AT171, AT173):

- `change`, lines 12194, 16824, 17123, 17352, 17557, 17824, 18176, 18458: "one clear aisle 2 L wide on the knight's line" would be "one clear aisle 2.1 L wide, its centre 2.5 L along the row from the knight's ground point (LR471 (5))".
- `test`, lines 12196, 16826, 17125, 17354, 17559, 17826, 18178, 18460: "the aisle 2 L wide (193 px)" would be "the aisle 2.1 L wide (202 px) (LR471 (5))". The 202 px is my sum, not the ruling's: 2.1 x 96.4 px per L = 202.4 px.

M4 Bolt Wall (LR471 (4): "two neighbouring slots left empty as the one gap", `marksman.wall.gap_L` 1.6 -> 2.1):

- line 12032 (AT108, `change`): "12 slots with two empty" and "both gaps marked" would be "12 slots with two neighbouring slots empty as the one gap" and "the gap marked".
- line 16977 (AT162, `test`): "two empty over 120 degrees ... at least 1.6 L clear gaps at rider distance" would be "two neighbouring slots empty over 120 degrees ... the one gap at least 2.1 L clear at rider distance".
- line 17003 (AT162, `test`): "The same two empty slots stay clear for both volleys." stands if "two" is read as the two neighbouring slots.
- line 17251 (AT164, `change`): "preserve the two legal empty slots" would be "preserve the one gap of two neighbouring empty slots".
- lines 17665 and 17961 (AT168, AT170, `test`): "2 empty slots with 0 #CD2449 pixels (>= 1.6 L gap at rider range)" would be "one gap of 2 neighbouring empty slots with 0 #CD2449 pixels (>= 2.1 L gap at rider range)"; line 17961 has no width and takes the first half only.
- line 16677 (AT160, `test`): "both escape gaps at least 1.6 L at rider distance" would be "the one gap of two neighbouring empty slots at least 2.1 L clear at rider distance".
- line 17458 (AT166, `test`): "both playable gaps at least 1.6 L" would be "the one playable gap of two neighbouring empty slots at least 2.1 L clear".
- lines 12034, 17964 and 18354 (`test`, `evidence`, `keep`): "10 lines and 2 empty slots" stays true as a count; the two slots are now neighbours.

## 2. `game-plan/BALANCE.md`: nothing beyond the table of LR471 (14) point 4

For the feel integrator's cross-check only. Line 1079 says of the Marksman's wall "the owner is `ENEMIES-bosses.md`, and the value matches it". B now writes these names and values, each as the ruling gives it: `boss_safe_gap_L` = 2.1 L, `way_out_solid_L` = 1.63 L, `way_out_clear_L` = 1.16 L (B 144); `marksman.wall.gap_L` = 2.1, `marksman.wall.gap_lines_over` = 2, `marksman.wall.gap_fit_min_range_L` = 2.5 (B 349); `warlord.muster.gap_offset_L` = 2.5 (B 522); `runner.caltrop.spacing_L` = 1.2 (B 557); `mark_state` = `preview` (B 465).

## 3. Pointers into B from other files

No line of B is added or removed (1277 before and after). "B 128" in the new sentence for LA7 166 (LR471 (9) point 3) and every other line number of B still holds.
