# READING: text_file_integrator, for Project Planner

Written 6:06 PM MT, Mon Nov 30, 2026; brought up to date 6:14 PM MT after the lead's answers (`integrate2/LEAD-ANSWERS.md`, block A4 of 6:10 PM MT, and block A5 point 6; both clock reads are mine), and again 6:20 PM MT after the lead's small ruling N3 (`integrate2/NEW-SMALL-RULINGS.md`). 43 edits in 4 files: `game-plan/GAME-PLAN-text.md` (11 edits, 17 new rows, 4 cells of rows that stand), `game-plan/GAME-PLAN-exact-rules.md` (16), `references/ROUND6-screens-run.md` (8), `references/ROUND6-ENTRIES.json` (8). The whole strings are in `edits.json`, the checks in `CHECKS.txt`. Lines are lines of the base copy unless said. What the answers and N3 changed is in (e); the points of (c) and (d) they settled are marked there and here.

## (a) Every instruction and what became of it

Task A, the text file.

| Instruction | What became of it |
|---|---|
| The 16 rows of Part A, after the line named, letter for letter, status as `PROPOSAL (LR<n>)` | Applied, A01 to A10. LR356: `run.chest.war_gold` (A01). LR355: the two `redraw_dim` keys (A02). LR374: `run.victory.continue` (A03). LR390: five `menu.resume` keys (A04). LR409: `menu.save.play_unsaved` (A05). LR460 (5): `menu.map.enter` (A06). LR418: `menu.land.found_named` (A07). LR441: `menu.stable.equip` (A08). LR399: `menu.settings.needs_steer` (A09). LR396: `save_scope`, `not_in_run` (A10). Only the status cell differs from Part A, and in A06 the short name `(RULINGS-6 M37)`, now `(LR414)` (A4 point 2). New lines and cell counts (5 each): `CHECKS.txt`, point 8 |
| Parts B and C of that file | Not applied, as told (LR460 (6)): 28 keys wait for a room; the two retired keys (lines 606, 607) and the coverage row (line 1083) go in with them |
| A count of keys per section or a total in the file | The file keeps none; nothing to update. The only count is the script's own report, `game-plan/model/check_text_output.txt` (see FOR-OTHERS) |
| No caption change for the marks; check it | Checked, no edit. Read: `run.teach.first_boss` and `_alt` (lines 109, 110) name a boss's marks; `run.hud.land_rule_la7` (117) names no mark; `run.hud.land_rule_la8` (118), `Foes here march in files and shoot in straight lines. Look for the gaps.`, tells the shots' paths and names no ground mark; `menu.land.event_stampede` `Stampede lane` (407) is the Crow Sweep's lane, which stays (LR467 (1) point 2); `menu.land.event_ring_or_wall`; Settings `Danger Marks` (573), `Danger mark colour` (593) and the `offscreen_arrows` help; `menu.resume.boss_note`; the weapon cards' fan, cone, ring and line are the rider's own weapons; section 16 lore (955 to 1031) is 24 giants and 48 bosses only. One thing found outside the file: FOR-OTHERS, point 1 |
| Rulings that name text keys the file already has | Already true: LR335 line 102; LR340 lines 107, 108; LR346 line 181; LR349 lines 158, 159 and `Held` line 134; LR361 line 213; LR365 lines 359, 360; LR367 line 259; LR460 (1) `menu.settings.save_status` line 612 stays, `save_ok` line 618 |

Task B, the exact rules.

| Instruction | What became of it |
|---|---|
| Back table, Level-up cards row takes LR349 (4) | Applied, B06 (line 159) |
| Draft row 16, `X:37`, `Held for next hand` | Applied, B01 (C3, line 37): the badge `Held`, LR349 (5); the whole sentence is now the lead's (A4 point 3) |
| Draft row 17, `X:43` | Already true for the helper copy: C6 line 43, `Use visible helper copy`; LR350 follows it and strikes the other file's words. Its last sentence is edited since, B07 (A4 point 3) |
| Draft row 25, `X:59` | Applied, B03 (D7, line 59), LR358. D7's last sentence stays: the ruling says it is about platform Back |
| Draft row 33, `X:167` | Already true: line 167, `Leave or Pause respectively`, `Cancels without banking or restarting`; LR366 follows it |
| LR355 on D6 | Adds: the reason line. Applied, B02 (line 57) |
| LR374 on F6 | Leans on what the press does; changes the word on the button on a lord's level. Applied, B04 (line 89) |
| Rule BN (LR380, LR408) on H7, H6, I7 | Adds to H7: no X, outside a prompt, not over live play. Applied, B05 (line 131). Leans on H6 (line 129) and I7 (line 191) unchanged |
| LR349, LR350 on C6; LR360 on D3 (line 51); LR365 on G6 (103), H7, I7; LR370 on I5 (187); LR390 on H9 (135) | Lean unchanged, no edit for these rulings. C6 and H9 are edited since for LR349 (5) and LR409 (B07, B10) |
| LR441, the UNKNOWN on a saved run | See (d) |

Task C, the Fae Glamour moment (LR474 (1)).

| Instruction | What became of it |
|---|---|
| How the page and the list belong together | No tool in the repo writes the page. The page says it was `Made by code ... from the Round 6 list`, but `research/round6/tools/` holds only readers (`entry.py` prints, `count11.py` counts) and `research/round6/run-tools/page6.py` builds the review site, not this page. So both are changed alike, by hand. By code: on BASE and on WORK each entry's Pass in line equals `- Pass in: ` + the list's items numbered `(1)`, `(2)`, `(3)`, joined by `; `, with a full stop; each Test line equals `- Test: ` + the list's `test` |
| `lane` in Pass in becomes `wind-up`, four entries, both files | Applied: C01, C03, C05, C07 (page lines 1373, 1449, 1525, 1601); C09, C11, C13, C15 (list) |
| `complete warning` in Test becomes `full wind-up at new feet, shadow under the real body, no lane` | Applied with a difference, see (c) 1: C02, C04, C06, C08 (page lines 1376, 1452, 1528, 1604); C10, C12, C14, C16 (list) |
| Nothing else changes; `count11.py` before and after | Number, way and picture count untouched (by code). Outputs the same before and after: `CHECKS.txt`, points 5 and 6 |

## (b) Sentences I worded myself, in full

1. B01, C3: no longer mine. The lead's sentence stands in its place (A4 point 3): `Picking it spends one use, puts the badge `Held` (`run.card.badge_held`) on it and ends the pick step with no confirm (LR349 (5)), and keeps it available as a pick now.`
2. B02, D6, added after `hide it if not owned.`: `A dimmed Redraw keeps its count and carries one reason line under it: `Used this run` (`run.chest.redraw_dim_used`) with no charge left, `Nothing to redraw in this chest` (`run.chest.redraw_dim_none`) with a charge left and no other way to give the ranks (LR355).`
3. B03, D7, added after `It never picks a transformation, redraws, or collects.`: `The plated Skip button is drawn on every reveal and holds focus; a tap anywhere on the reveal also skips, as do `Space`, `Enter`, a click and controller `A`. On a choice and on the summary only the buttons act; a tap elsewhere does nothing. The press that skips is used up (LR358).`
4. B04, F6, added after its first sentence: `The main button reads `NEXT LEVEL` (`run.victory.next`) on levels 1 to 9 and `CONTINUE` (`run.victory.continue`) on every lord's level, where it never opens a level; Next in this rule names that button under either word (LR374).` The last clause is mine: F6 goes on calling the button Next.
5. B05, H7, added after `avoid a saved check mark.`: `The banner has no X: it stays while the condition holds and goes when a save succeeds. Over a prompt it stands outside the prompt, and it is not drawn over live play (LR408).`
6. B06, Back table cell: `Does nothing; use explicit pick/tool and Cancel on tool selector. Inside the pick step of Hold or Banish, Back does what the step's `Cancel` does and nothing else; it never closes the hand (LR349 (4))`
7. C, the end of each Test, page and list: `then copy absent and full wind-up at new feet, shadow under the real body, no lane (LR474 (1)). Step 0.22 s; full 0.72 s wind-up.` (was `then copy absent and lane starts at real feet. Step 0.22 s; 1.50×0.52 L lane and full 0.72 s warning.`)

Sentences 2 to 6 were read by the lead against LR355, LR358, LR374, rule BN and LR349 (4) and stand (A4 point 7); sentence 7 stands (A4 point 1). No sentence of the second pass is mine: A11 and B07 to B16 are the lead's words letter for letter.

## (c) What does not fit

1. Settled, A4 point 1: the wording stands. The old string was not there. No UI86 entry says `complete warning`; those words stand in `SCREENS-run.md`, Screen 19. Each Test ends `lane starts at real feet. Step 0.22 s; 1.50×0.52 L lane and full 0.72 s warning.` I put the ruling's words in the place of `lane starts at real feet`, and in the last sentence took out the lane's size and wrote `full 0.72 s wind-up` (the ruling's own phrase), since a test of `no lane` cannot ask for a 1.50×0.52 L lane two words later. The citation stands once in each Test and not in Pass in, which is a list of pictures handed to the generator.
2. Settled, A4 point 1: the Change and Cause lines stand. Left in the same four entries, not asked: the Change line, `draw its full Cut-in tell from its new feet`, and the Cause line, `the true tell`. A tell can be read as the wind-up. Pass in now says `wind-up crops` of AT23-4 m1 to m3; whether that strip's third crop shows a lane is a question of the picture (LR467 (7)).
3. Settled, A4 point 2: A06's fills cell now says `(LR414)`. Part A had `(RULINGS-6 M37)`; no short name is left in my added lines (by code: no `RULINGS-` in any added row).
4. Settled, A4 points 3 and 4: all six lines are edited and the Back table has its four rows (B01, B07 to B15). As first written: rulings against exact-rules lines they do not name; not edited:
   - LR457 (Credits from Settings only) against line 185, `| Credits | Campaign ending, otherwise Settings or Main caller |`. Would be: `Settings caller`.
   - LR359 against D7, `Ignore held input and arm fresh presses only after `card_input_delay_s` on opening or advancing a chest decision`: on the evolve or fuse choice a press inside the delay is ignored and starts the delay again.
   - LR418 against E1 (line 67), `The map marks the appropriate dark silhouette with a find hint`: once revealed it is the weapon's own icon.
   - LR409 against H9 (line 135), `an explicit reset after exporting what can be read`: `DELETE SAVE` there does not wait for an export.
   - LR349 (5) against C3 `Confirming spends one use` and C6 `Tool targets and their confirm use explicit buttons`: Hold has no confirm, the pick ends the step.
   - The Back table has no row for the Discard prompt (LR390), the unreadable-save view (LR409), the Remap view (LR400) or the Import view.
5. Settled, A4 point 5: the three cells are edited (A11; inside A01 and A03). As first written: text file lines a ruling makes narrow; not edited: line 134 `run.card.badge_held`, fills `Card kept by Hold from the last hand` (LR349 (5) puts the badge on the picked card in this hand too); line 190 `run.chest.gold`, fills ``chest_gold` plus `chest_overflow_gold`` (LR356: the sum of every source, so a war chest's gold too); line 297 `run.victory.next`, status `drawn `CONTINUE` is MEASURED, retired` (LR374 brings the word back on a lord's level).
6. Owed and not mine to fill: the rooms of the `run.result.*` rows (LR371, LR372) measured again from the layout. A4 point 6: they stay owed.
7. New, for the lead to see: block A2 point 6 of the same answers says `references/ROUND6-ENTRIES.json` is not edited, being the record of what Round 6 ordered. That was said to the boss kit integrator of its own places. My task file orders the four UI86 entries changed in the page and the list alike, and A4 point 1 lets the wording stand, so C09 to C16 stay in. If the list is to stay whole as the record, take C09 to C16 out of the list of edits; `apply.py` then runs on 35.

## (d) UNKNOWNs and numbers an edit leans on

1. Settled: `numbers_check.py` now leaves none and exits 0. The `6` went with `(RULINGS-6 M37)`. The `12` stands by A4 point 6, and the script reads block A4 as ruling text for the edits whose words it gave (and for A02, for that point alone). As first written: `numbers_check.py` leaves three numbers. `12` in A01 and A02 (`300/12/1`, `300/12/2`): the rulings say `300 pt`, `fine`, 1 and 2 lines; the 12 is Part A's size for `fine`. I did not check it against the layout library, which is not in my copy. `6` in A06 is the 6 of `RULINGS-6` in the fills cell, see (c) 3.
2. LR441's UNKNOWN (what a saved run keeps when a look is changed), read today in the exact rules: H1 (line 119) stores the run's `loadout including the mount ridden`; G4 (line 99) and H5 (line 127) settle from the ride's own snapshot, `mount_used_id`, never from the profile's current equipment. That agrees with `A change applies from the next ride started`. No edit leans on it.
3. A05 `menu.save.play_unsaved` and A09 `menu.settings.needs_steer` take one line more than their room at Text size 150% (Part A's own table; allowed by RULINGS-3 T1 (2), the layout must give the height).

## (e) The lead's answers and what became of each

Block A4 of `integrate2/LEAD-ANSWERS.md` (6:10 PM MT), and block A5 point 6 with the lead's mail after it. Every string is the lead's, letter for letter; by code each one stands once in the work copy.

| Answer | What became of it |
|---|---|
| A4 1. UI86 Test wording, Change and Cause lines stand | No change: C01 to C16 as they were |
| A4 2. `(RULINGS-6 M37)` becomes `(LR414)` | In A06, the fills cell of `menu.map.enter` |
| A4 3. C3 (line 37) | B01, old and new changed: the whole sentence |
| A4 3. C6 (line 43) | B07, LR349 (5) |
| A4 3. D7 (line 59) | B08, LR359, added after `on opening or advancing a chest decision.` The line now carries two edits, B03 and B08; their olds do not overlap |
| A4 3. E1 (line 67) | B09, LR418 |
| A4 3. H9 (line 135) | B10, LR409 |
| A4 3. Credits row (line 185), second cell | B15, LR457 |
| A4 4. Row `Discard run confirm` after the Abandon row (line 178) | B11, LR390 |
| A4 4. Rows `Import entry view` and `Remap keys` after `Import preview` (line 179) | B12 (LR404) after the row of Import preview; B13 (LR400) anchored before the row of Delete save confirm (line 180), since each edit has one ruling and the row it follows is not in the base. In the work copy the order is Import preview, Import entry view, Remap keys, Delete save confirm |
| A4 4. Row `Save cannot be read` before `Progress cannot be saved` (line 181) | B14, ruling LR409; the cell cites `(LR409; PROPOSAL of Project Planner, Nov 30, 2026)` as given. The reason and the UNKNOWN about Vampire Survivors and Survivor.io are in the answer, not in the plan line |
| A4 5. Line 134 `run.card.badge_held`, fills | A11, LR349 (5) |
| A4 5. Line 190 `run.chest.gold`, fills | Inside A01 (LR356): that row is A01's anchor, so one edit changes the cell and adds the row under it; two edits there would overlap |
| A4 5. Line 297 `run.victory.next`, status | Inside A03 (LR374), for the same reason |
| A4 6. Rooms of `run.result.*` stay owed; the 12 stands | No edit |
| A4 7. Sentences (b) 2 to 6 stand | No change: B02 to B06 as they were |
| A5 6 and the mail: Credits row (line 185), third cell, `WORLD MAP` button (LR456) | B16. The mail's form is used, which puts `(LR456)` after `World Map`; block A5 gives the same words without saying where the citation stands. The row carries B15 and B16; their olds do not overlap |
| N3 and the lead's mail: new key `menu.save.unreadable` after the row of `menu.save.incompatible` (line 364), in the table's own column order | Inside A05 (LR409), straight under its sibling and above `menu.save.play_unsaved`. The table's head (line 307) is Key, Text, Status, Room, Fills; the lead's row is in that order, letter for letter. Its status says `PROPOSAL of Project Planner, Nov 30, 2026 (read with LR409)` as given; N3 has no LR number yet |
| The same mail: the fills cell of `menu.save.incompatible` gains `Shown when the save is from a newer version (LR409)` | Inside A05: the cell now reads `Recovery for data the build cannot read. Shown when the save is from a newer version (LR409)`. The full stop between the two is mine |
| Key count and the prefix table | The file keeps no count of keys, and the table of section 17 lists prefixes without counting; its row `menu.save.` covers the new key. Nothing to change |

Did not go in: nothing. N3's other plan line, `game-plan/SCREENS-menus.md`, is not mine. Ids: those of the first pass are kept, so B07 to B16 do not run in the order of the file.

Checks after the third pass (`CHECKS.txt`, point 10): `apply.py` twice on a fresh work copy, exit 0 and 0; `check_text.py` 710 to 727 keys with text, 782 to 799 in all, the same one refusal (line 542 now); it prints no fit for the new sentence, and by its own model the sentence takes 3 lines of 4 at 35 letters a line; `numbers_check.py`, `style_check.py`, `verify_quotes.py` exit 0. The new key lines from `menu.save.play_unsaved` on stand one line lower than in (a): `CHECKS.txt`, point 10.

Checks after the second pass (`CHECKS.txt`, point 9): `apply.py` twice on a fresh work copy, exit 0 and 0; `check_text.py` 710 to 726 keys with text, 782 to 798 in all, the same one refusal; `numbers_check.py` exit 0; `style_check.py` exit 0; `verify_quotes.py` exit 0 on both plan files. The base copy is now origin/main d72b5aec; my four files are the same there as on eeffdd0a (git says so).
