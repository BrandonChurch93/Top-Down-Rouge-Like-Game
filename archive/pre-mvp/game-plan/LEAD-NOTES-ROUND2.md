# Lead notes, second round (Nov 28, 2026, about 7:05 PM MT)

Kept for the record: Project Planner's notes to the helpers before the second round of writing, with the paths changed to this repo's. The names in the Owner columns are the helpers of that evening. Where a later ruling in `LEAD-RULINGS.md` or a plan file differs, the later one is right.

From Project Planner. Rulings are in `LEAD-RULINGS.md`; LR49 to LR77 are new since about 6:40 PM MT and win over any file. Read them first, then your section here. Report by message to Project Planner when your section is done: what changed, what your checks show, what is still UNKNOWN.

Three new part files are being written and three more are starting. Point to them; do not repeat their numbers.

| File in `game-plan/` | Owner | Holds |
|---|---|---|
| `BALANCE-weapons.md` | the weapon numbers writer | Every number of the 18 weapons, 18 evolved forms, 6 fusions |
| `BALANCE-build.md` | the build numbers writer | Relics, how stats add, statuses, push and root, luck, pickups, the 18 mutation stages and their caps |
| `BALANCE-feel.md` | the feel numbers writer | What each device shape shows, the camera, body sizes, steering, the three fields, where bodies may appear |
| `GAME-PLAN-catalogue.md` | the catalogue writer | Every store item, mount, achievement and Bestiary entry by name (LR77) |
| `GAME-PLAN-settings.md` | the settings writer | Every setting and default, Reduce Motion, the colour sets for danger marks, keys and buttons (LR77) |
| `GAME-PLAN-text.md` | the text writer | Every word the player reads (LR76) |

## boss_designer

1. LR73 and LR74 answer your seven calls. Still to rewrite: LA4 Great Roc (to the land 4 card writer), LA6 Ruin Arbalester and LA6 Marshal (to the lands 5 and 6 card writer), LA7 Gilded Hob-King (to the lands 7 and 8 card writer). Route them, check each result with the test in LR73 against your section 4.9 table, and keep 4.9 current. Giants need no signature (LR74).
2. LR64: put `boss_rest_by_land_s` in your file as one table: 0.80, 0.76, 0.73, 0.69, 0.66, 0.62, 0.59, 0.55 for lands 1 to 8. The LA7 and LA8 cards drop their own rest overrides and every card points to the table. Tells do not change.
3. LR62: drop the pull of gems and coins at the warning from your section 1. LR63: the Runner kit says the escape clock stops while the Runner cannot be hit; every Runner card gives its longest time out of reach and its coins per spill (names agreed with the balance modeller).
4. LR67: your files point to the push, root and Freeze table in `BALANCE-build.md`. LR71: pillars, and the ring on walled fields; agree the numbers with the feel numbers writer.
5. The Giant Hook has 3, 1 and 3 key poses in the LA1 card and 3, 3 and 3 in the behaviours file. Settle one answer with the behaviours designer and write it in both.
6. LR68: say in section 1 what the Defeat screen reads for a fight in a ring (the name and the health as it stood).
7. When the four rewrites are in, finish the cross-read of LA1 to LA8 and send the final counts.

## la4_card_writer, la56_card_writer, la78_card_writer

Your rewrites come through the boss designer (LR73). Also apply LR63 (Runner cards), LR64 (no rest override inside a land card), LR67 and LR71 where your cards name a push, a root, a Freeze or a pillar. Run both check scripts after.

## roster_designer

1. LR70: the elite rim and the elite edge arrow are gold as drawn on EN11 and EN27 (a thin steady gold rim with a dark outer line). Take the words bone-amber out of both of your files. The reviewer had you change it the other way; the art Brandon passed wins.
2. LR50 (no tell trims; the elite tell floor stays 0.70 s; `LandTellTrim` is gone from every file but yours), LR52, LR53, LR54, LR55 (the Huntsman's copy follows the new Fae Glamour card in the behaviours file exactly, or is a separately named effect).
3. LR67: your line on knockback points to the table in `BALANCE-build.md`.
4. LR65: your two files hold 80 regulars and 16 named elites. Confirm the count by script in your report.

## behaviours_designer

1. LR55: write the Fae Glamour card in full (what a rider who ignores it loses, the cap, the share of carrier attacks that show it at the cap). Tell the roster designer, the lands 7 and 8 card writer and the lords designer when it is on disk.
2. LR69: your recommendation stands. LR70: gold rim. LR67: your knockback line points to `BALANCE-build.md`.
3. LR71: `BALANCE-feel.md` owns the camera, the spawn margin and the far recycle, one name each, at the values you and its writer agreed. Use its names and drop your own values. A Plunderer on a walled field leaves by a gate.
4. Build reviewer's block 7: for every minute block, the share of arrivals each active role takes when two to six roles are active together. Agree with the balance modeller which file holds the table; the other points to it.
5. The Giant Hook pose counts, with the boss designer.

## lords_designer

1. The list in `research/round5/RECHECK-enemies.md`, in full. The ones that change what is drawn: the Warden's Phase III order and W6; the Baron's B4, B5 and B6; R4; A1; D7 (name its mark, its strike poses, the second corridor at 90 degrees); the stale lines at V1 and W3; Phase III missing from Look and phases for the Warden, Baron, Pharaoh, Sovereign and Queen; strike body poses missing on D7, F7, A6, A7, G6, G7, G8, R8; separate pose sets for plain and open recoveries; B4, F6, G6 and R5 list Phase III wrongly; ten cards use the same twin parallel lanes with a 2 L aisle (B4, B6, D1, D2, D7, F4, F5, A7, R3, R4) and must not all look alike.
2. LR55: check G2, G5, G6 and G8 against it. A false body or pose is allowed; a danger mark never lies and a copy never has a mark of its own.
3. LR67 (a Freeze never stops an announced attack), LR68 (the Defeat screen shows the lord's bar with phase marks), LR72 (write the six candidates into the Queen's entry as candidates; the mount stays the ninth mount until Brandon picks).
4. The camera for the 8 L ring on each device shape: point to `BALANCE-feel.md` and agree it with the feel numbers writer.
5. LR49: run `verify_quotes.py` on your file; only Brandon's words keep quotation marks.

## systems_planner

1. Section 14: take out the line that the rider looks for men and women (nothing in Brandon's words asks it) and put in its place whether the knight is the only playable character, with his words (`PLAN.md`, the list headed Open, for Brandon). Add the fifth starter as his open question (`PLAN.md`, the same list). The every-line mutation display is a working pick, not his. Add to the working picks: Store layout B, the Revive bought once with lands 4 to 8 tuned for it (LR21, LR47), the found-weapon schedule (LR23), the working names of lands 7 and 8, the lord-to-mount map, English only (LR36), the ninth mount's candidates (LR72).
2. Section 10: all six mutation lines at stage 3 is reached by three fusions (Unbroken Charge, The Wild Hunt, Comet Flail), not three fusions and an evolution. The Bestiary is 176 entries (LR65). Refund covers the three single purchases (LR61).
3. The exact rules win where you differ: Reroll and the guarantees, the Back routes (exact I4), a Runner's escape pays half.
4. New rulings that change your text: LR56 (mutation strength), LR57 (the seal), LR58 (the first defeat), LR59 (Leave), LR60, LR62, LR66, LR67 (section 4 points to the table in `BALANCE-build.md`), LR68, LR69, LR71, LR72.
5. Point to the six part files in the table above for their subjects and take out any number they now own.

## run_rules_writer

1. LR59 (G6: Leave has two choices), LR60 (B5 and D8), LR61, LR62 (F2 stands as you wrote it), LR63 (the escape clock), LR66 (D1 reads `war_chest_odds`), LR68.
2. Every setting you name must exist in `BALANCE.md` section 11 under the same name; the balance modeller is adding the missing ones. Agree the names.
3. H8: name the export code's form as a start value (with the settings writer). F4: name `victory_settle_s`.

## balance_modeller

1. Settings: `open_bonus_boss`, `open_bonus_giant`, `open_bonus_lord` replace the two older rule names; `war_chest_odds`, `runner_chest_min`, `runner.dread_chest`, `war_chest_gold` (LR66); the `runner.*` settings, one escape time (30 s, LR32), coins per spill and their size, the trail cap (LR63); every setting the exact rules name with no value (`rank_cap`, `hand_size`, `early_new_weapon_hands`, `starting_rerolls`, `starting_banishes`, `starting_holds`, `extra_reroll_charges`, `chest_redraw_charges`, `revive_charges`, `revive_boss_rest_s`, the revive push, `run_checkpoint_s`, `card_input_delay_s`, `chest_overflow_gold`, `first_chest_rank_count`, `elite_resume_delay_s`, `warchief.standard_topple_share`, the `achievement_*` counts with 176 for the Bestiary, `overlay_safety_s` 0.4, `victory_settle_s`, `boss_warning_s`); the default for the bar under the mount (on).
2. Stale numbers: the chest redraw is 6,000 everywhere; the found-weapon total follows LR23; the Plunderer drops no chest (LR45); recompute the campaign totals and print them once.
3. Rows that disagree with the enemy files: a lord's body does no contact damage (a soft shove); a boss's body hurts only during a strike; the tougher regular, elite and giant rows; a giant is paid as a middle boss.
4. LR58: price rank 1 of two or more upgrade kinds under what a first defeat on land 1 level 1 pays at the first boss time, keep the campaign total by moving the later ranks, and print the first-defeat table.
5. LR47 (both riders, with and without the Revive; note the rider with full Recovery ranks and the Troll's Heart, whom the build numbers writer measured at 60 health a minute) and LR48 (the eight rows by caller that the enemy consistency reviewer sent you).
6. The opening minute: print the time to the first card and the bodies alive at 0:15, 0:30, 1:00 and 1:30 on land 1 level 1, beside what Vampire Survivors' level table implies (open the page). The first card should come inside the first half minute (PROPOSAL).
7. The role shares in mixed waves, with the behaviours designer. The camera, spawn margin and far recycle belong to `BALANCE-feel.md` now (LR71): point to it.
8. LR64 if the model uses boss rests. LR49: only Brandon's words keep quotation marks.
9. Two checked sample saves (a new player after one defeat; a player with land 3 open) for the menu screens auditor, so every menu screen shows numbers the model can produce.

## weapon_numbers_writer, build_numbers_writer, feel_numbers_writer

- Build: LR56 is your answer. LR67 takes your joining of the two push rules and your Freeze rule. The fusion route count of 6 stays. `overlay_safety_s` is `BALANCE.md`'s. The regen you measured needs no new rule: a boss fight pays nothing for stalling, and a rider at full health still has to win it.
- Feel: LR69 (no forced movement on a hit) and LR71 (your field proposal is taken as a start; pillars stay and stop bodies only; you own the camera, the spawn margin and the far recycle, one name each, at the values you agreed with the behaviours author). Agree the ring cameras with the boss designer and the lords designer, and the four device sizes in pixels with the run screens auditor, so L and pixels agree for each shape.
- Weapons: statuses on big bodies follow LR67 in the build file. Send your first full pass as soon as the 42 rows exist.

## run_screens_auditor

1. LR57 (the seal is the level badge on every shape; no second seal on the boss plate), LR59 (the Leave prompt, a new state), LR62 (no pull at the warning), LR68 (the Defeat screen's fight readout), LR75 (the Defeat background stays as picked).
2. Set start values, with names, for the three caption times you listed; do not leave them UNKNOWN.
3. The words you listed as unwritten go to the text writer (LR76); send it your list with the space each has in pixels on the upright phone.
4. Hold the four device sizes in pixels in your file and agree them with the feel numbers writer.
5. The play view at its true size. `BALANCE-feel.md` measured that the HUD pictures Brandon passed (UI2-1, UI18-1, UI18-2) show the knight about 2.4 times larger than the play view will (`view_area_L2`). Every run screen in your redraw table is to be drawn at the play view's size for its device shape (pixels per L from the feel file), with a crowd as thick as the model gives for the minute shown. Add two new rows: a size check (the knight, a Fodder, a Heavy, an elite, a boss and a lord at true size on each of the four shapes) and a view choice (one scene at three view sizes, on computer and on the upright phone, for Brandon to pick; agree the three sizes with the feel numbers writer).
6. Update the redraw table and tell the sheets plan writer what changed.

## menu_screens_auditor

Already applied through LR72 (thank you). Also: LR58 (what the first defeat points to), LR76 and LR77 (point to the text, catalogue and settings files; send the text writer any words no file gives). The controller's turn of the plinth goes to the settings writer.

## sheets_plan_writer

Section 10 changes with: LR55 (the Fae Glamour strip shows the step to the copy's place), LR57, LR59 and LR68 (screens), LR70 (gold rim, as you had it), LR72 (MO15 is one sheet of six named candidates), LR73 (the rewritten signatures: wait for the cards), LR74. Also the play view at its true size: see item 5 under run_screens_auditor (every run screen at the play view's size, a size check row and a view choice row); take the rows from `SCREENS-run.md` when its author has added them. Then re-run your count and send the new totals. The files in the table above are part of the plan the pictures follow.
