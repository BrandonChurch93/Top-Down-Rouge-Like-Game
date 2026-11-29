# Consistency review: the rule files, BALANCE and the screens files

Written Nov 28, 2026, about 6:50 PM MT, by the rules consistency reviewer. Files read as they stood at about 6:46 PM MT (file times 6:30 to 6:44 PM MT): `GAME-PLAN-systems.md` (6:39), `GAME-PLAN-exact-rules.md` (6:32), `BALANCE.md` (6:42, model 6:44, model output 6:16), `SCREENS-run.md` (6:44), `SCREENS-menus.md` (6:30). BALANCE and both screens files were still being changed while I read them. Line numbers are MEASURED against those copies.

How the checks were made:

- Settings: a script pulled every backticked name shaped like a setting (lower case, with a dot or underscore) from systems, exact rules and the two screens files and looked each one up in the first column of BALANCE section 11 (205 names, from `## 11.` to `## Decision records`) and then anywhere in BALANCE. Settings written in plain words (bridge width, stick dead zone) and names with a space (`slot counts`) were found by search. Values were compared by hand.
- Quotes: `research/round5/audit-scripts/verify_quotes.py` and `research/round5/audit-scripts/style_check.py` were run on all five files; every quoted line was then read against `PLAN.md` and the msg 37 and msg 38 text.
- Rulings: each of LR1 to LR48 was searched for in each file and read where found. LR49, added since the brief, is also given a row because two files break it.

## Findings, worst first

| # | How bad | File and line | What is wrong | Fix | Source |
|---|---|---|---|---|---|
| 1 | BLOCKS | exact rules C1 (line 33), B (23, 25), A (11 to 17), G2 (95), H2 (118), F3 (83); systems 554, 242 | 17 named settings in exact rules and 27 in systems have no entry in BALANCE: `rank_cap`, `hand_size`, `early_new_weapon_hands`, `starting_rerolls`, `starting_banishes`, `starting_holds`, `extra_reroll_charges`, `revive_charges`, `revive_boss_rest_s`, `run_checkpoint_s`, `card_input_delay_s`, `chest_overflow_gold`, `first_chest_rank_count`, `runner.escape_s`, `runner.escape_payout_levels`, `runner.trail_gold_cap`, plus the revive push radius and distance (G2). A builder cannot read a start value for any of them. Full list below. | BALANCE section 11 adds a row with a start value for each, using the rulings where they give one (10 s checkpoint, LR27; 30 s escape and half a payment, LR32; 3 for the first chest, systems 248). | MEASURED |
| 2 | BLOCKS | systems 242; BALANCE 340, 675; exact D1 (47) | The caught Runner's war chest has three answers. Systems: 3 or 5 items plus gold, never 1. BALANCE: the middle boss's chest as usual plus 300 gold (so 1 is possible). Exact D1: read a Runner count table in BALANCE, which does not exist. | Lead picks one; BALANCE adds the count table D1 names. Judgment call, sent to the lead. | MEASURED |
| 3 | BLOCKS | BALANCE 358, 367, 379, 504, 507 against 116, 682 and model line 141 | Chest redraw price is 6,000 in the price table, the settings table and the model, but 8,000 in the totals table, the reach table and the printed model output. The singles total (29,000) and the store total (233,100) follow the stale 8,000. | Rerun the model output and redo the totals from 6,000. | MEASURED |
| 4 | MISLEADS | BALANCE 360, 367, 371, 380, 510, 726 | Found-weapon totals still speak of one reveal per land (7,400) or two per land in lands 1 to 4 (5,000). LR23's schedule (two in LA1, one each in LA2 to LA7, none in LA8) costs 400 x 8 + 150 x 21 = 6,350 by the D32 price rule. The model itself already has REVEAL_LANDS = [1,1,2,3,4,5,6,7]. | State the one LR23 total and drop both old cases. | LR23; MEASURED |
| 5 | MISLEADS | BALANCE 403 to 406, section 9 | LR47 not yet carried in the 6:42 PM MT text: lords in lands 4 to 8 still read 60 to 80% with the Revive (target 25 to 50%), and there is no figure for a rider who skips the Revive. | Retune lands 4 to 8 and report both riders. (The modeller was still on this.) | LR47; MEASURED |
| 6 | MISLEADS | systems 303, 304; BALANCE 143, 658 | Names spelled two ways: systems has three caps, `mutation_damage_cap`, `mutation_heal_cap_per_s`, `mutation_cc_cap`, and `kill_heal_cap_per_s`; BALANCE has one `mutation_strength_cap` = 0.25 and no kill-heal cap. LR48's two caps therefore have no value. | One set of names in both files, each with a start value. | LR48; MEASURED |
| 7 | MISLEADS | systems 363; BALANCE 691 | LR44 asks for a named opening bonus for an open boss, giant and lord. Systems and the enemy files use `open_bonus_boss`, `open_bonus_giant`, `open_bonus_lord`; BALANCE has `boss_open_damage_rule` and `lord_open_damage_rule` (x1.5) and nothing for a giant. | BALANCE adopts the three `open_bonus_*` names with values. | LR44; MEASURED |
| 8 | MISLEADS | exact F2 (79); ENEMIES-bosses 70, 86, 1130; SCREENS-run 7, 94, 264, 764 | At a boss warning, exact rules leave the cleared enemies' gems and coins on the field; the bosses file pulls every gem and coin in the level to the knight over 1.0 s, and SCREENS-run asks the painter for vacuumed gems. LR33 says only that they leave their gems and coins. Systems 34 is silent on the pull. | Lead decides whether the pull is kept; then exact F2 and systems 34 say it, or the bosses file and SCREENS-run drop it. Sent to the lead. | LR33; MEASURED |
| 9 | MISLEADS | systems 219; exact C2 (35) | Reroll: systems redraws `places not held or guaranteed` (plain words in the file); exact C2 refills a guarantee position with a different qualifying item. Opposite results for the guaranteed card. | Make systems 219 match C2, or C2 keep guarantees fixed. | MEASURED |
| 10 | MISLEADS | systems 256, 513; exact D1 (47) | Chest: systems lists Open as a step and a control; exact D1 says touch opens it with no separate Open press. | Drop Open from systems 256 and 513. | MEASURED |
| 11 | MISLEADS | systems 497 to 533; exact I4 table (142 to 176) | Systems says Back goes to the first named screen in each row. That sends Back from Victory to `Last boss`, from Defeat to `Death`, from Title to `App open`, from Resume run to `App open`, from Store and Stable to Main only. Exact I4 sends Victory and Defeat to Main, Title nowhere, Resume to Title or Main, Store and Stable to Main or the calling preview. Campaign end and Mount won also differ. | Systems column says Back follows exact rules I4. | LR28; MEASURED |
| 12 | MISLEADS | systems 29, 500, 527; exact I4 (Resume run row), I7 (182); SCREENS-menus 450 | Systems puts Resume on the Main menu only; exact rules and SCREENS-menus put it on the Title or Main. | Systems 29 and 500 say Title or Main. | LR28; MEASURED |
| 13 | MISLEADS | systems 242; LR32 | Runner escape pays `part of a middle boss's payment`; LR32 says half. | Say half, with the setting name. | LR32; MEASURED |
| 14 | MISLEADS | SCREENS-run 652 to 656, 663, 816 | Victory is drawn `after the separate Mount won screen plays first`. LR26 and exact F6 play Victory first and the mount reveal on Next. | Victory first; the mount reveal follows Next. | LR26; MEASURED |
| 15 | MISLEADS | SCREENS-run 740 | Device table: level-up cards on the sideways phone in 3 columns. The redraw table (row 12) and systems say wide rows on the sideways phone. | Wide rows. | LR9, LR18; MEASURED |
| 16 | MISLEADS | SCREENS-run 37 | Scope says Screens 15 to 24, the ten undrawn in-run screens, are covered; the file has Screens 1 to 14 only. The undrawn screens (Boss warning, Revive prompt, Leave or Restart confirm, Controller lost, First-run teaching, Found-weapon banner, Evolve or Fuse choice) have one redraw row each and no inventory of words, controls, Back or shape layouts. | Write the ten sections or correct the scope line. | MEASURED |
| 17 | MISLEADS | SCREENS-menus 241 to 251, 497 | Achievements: every row is called NOT IN ANY PLAN and the rewards are asked as an open question, but systems section 10 (lines 480 to 490) already lists nine achievements with goals and rewards (prestige sets and special dyes). Card frames and banners as achievement rewards, and the 12/40 count, conflict with it. | Redraw brief uses the systems list. | MEASURED |
| 18 | MISLEADS | SCREENS-menus 413 to 488 (whole file); SCREENS-run 731 to 749 | How each screen differs on a computer, an iPad, an upright phone and a sideways phone is not said for most screens: menus rows say `separate compositions`, `adapt`, `different layouts`. Only Level-up, Pause, Victory, Defeat and the HUD say what changes. | One line per shape per screen. See the screens section. | LR18; MEASURED |
| 19 | MISLEADS | BALANCE 118, 176, 242, 714, 720, 734; SCREENS-run 82, 102, 297, 496, 747, 848 | Quotation marks around words that are not Brandon's (source text, painter notes, plan copy). BALANCE 118 also puts `about 40 to 50% more damage and health` in quotes as what Brandon agreed to; `PLAN.md` has the planner's `roughly 40 to 50 percent`. | Plain words with STATED and the link; backticks for words off a picture. | LR49; MEASURED |
| 20 | MISLEADS | systems 233; BALANCE | `slot counts` (with a space) in systems; BALANCE uses `slot_counts`. Plain-word settings with no home in BALANCE: bridge width (systems 393), stick dead zone (54), every comfort default in section 12 (550). | One spelling; add the rows. | LR29; MEASURED |
| 21 | MISLEADS | systems 136 to 143 | Twelve `status_*` names and `snare_root_s` have no values in BALANCE; systems says so itself. Five of the twelve relics (Gambler's Bones, Quiver, Fletching, Reliquary, Gilded Spurs) have no number; BALANCE has eight `relic_*` settings. | BALANCE adds them. | MEASURED |
| 22 | SMALL | SCREENS-run 192 | Misquote: `it isn't centered in that open space ...`. His words (msg 37, Nov 28, 2026, about 5:20 PM MT): "the bosses health bar isn't centered in that open space it's kind of just pushed all the way to the left touching the weapons." The opening word `it` is not his. | Quote from `the bosses health bar`. | MEASURED |
| 23 | SMALL | SCREENS-run 7 to 29, 33, 747 | The device table lists Mount won and Resume run as run overlays, but line 33 says SCREENS-menus owns them; SCREENS-menus 488 says results and mount-won sit on the in-run handoff. Each file points at the other. | SCREENS-menus owns Mount won and Resume run (its redraw table already has them); fix both lines. | MEASURED |
| 24 | SMALL | SCREENS-run 640 to 700 | Line pointers into systems are stale (line 439, 441, 362, 349, 22, 72); systems Victory is now 518, Defeat 521. | Point to section and row names. | MEASURED |
| 25 | SMALL | systems 3 | Says revised for LR21 to LR47; LR48 is carried at 304. Line 11 says D1 to D57 (the brief said D56). | Say LR48. | MEASURED |
| 26 | SMALL | exact E1 (67) | Reads the reveal schedule `from BALANCE.md`; systems owns it and BALANCE has only the model's REVEAL_LANDS. | Read it from systems. | MEASURED |
| 27 | SMALL | exact F6 (89), I2 (138); I4 names | Exact adds a View victory entry and a boss and danger marks teaching moment that the systems Main menu and First-run teaching rows lack; exact calls two screens Weapon revealed and Import preview where systems has Found-weapon banner and Import confirm. | Same names and contents in both. | MEASURED |
| 28 | SMALL | SCREENS-menus 431, 435 | Lock wording two ways: `Beat Castellan Vane` on the map, `Unlock by defeating Castellan Vane at Borderland Keep Level 10` on the Stable. | One wording. | MEASURED |

## Rulings LR1 to LR48 (and LR49)

Carried out = said and nothing stale says otherwise. Partly = said but a value, a screen or a file is missing. Contradicted = some line still says the old or another thing.

| Ruling | State | Where (file and line) |
|---|---|---|
| LR1 helpers give nothing | Carried out | systems 34, 304, 400; exact F2, G4; BALANCE 299 |
| LR2 `The` in names | Carried out in my files (enemy names are the other reviewer's) | systems lists |
| LR3 Scorched Wastes giants | Not in my files (enemy files) | none |
| LR4 elite alive at a boss | Carried out | systems 33; exact D1, F2 |
| LR5 Store BUY | Carried out | systems 425 to 456; exact I8, E5; SCREENS-menus 434, 437 |
| LR6 three singles in Upgrades | Carried out | systems 425 to 456; exact I8; SCREENS-menus 430 |
| LR7 Store tabs | Carried out | systems 425 to 456; exact I8; SCREENS-menus 437 |
| LR8 card borders | Carried out | systems 204 to 213; SCREENS-run 297 |
| LR9 cards on offer | Contradicted | systems 204 to 213 and SCREENS-run row 12 say wide rows sideways; SCREENS-run 740 says 3 columns (finding 15) |
| LR10 HUD | Carried out | systems 507; SCREENS-run 7 |
| LR11 boss bar on upright phone | Carried out | systems 512; SCREENS-run 15 |
| LR12 no SEALS | Carried out | SCREENS-run 25, 649 |
| LR13 evolution pictures | Carried out | systems 273, 274; SCREENS-run 19 |
| LR14 record on the map | Carried out | systems 29, 404, 503; SCREENS-menus 432 |
| LR15 Main menu B | Carried out | systems 327, 660; SCREENS-menus 429 |
| LR16 War Wolf | Carried out | systems 327; SCREENS-menus 434, 435 |
| LR17 danger marks A and B | Carried out | systems 543 |
| LR18 four devices | Partly | rows exist in both screens files, but how each shape differs is not said for most screens (finding 18) |
| LR19 gold in hundreds | Carried out | BALANCE; SCREENS-run 648 |
| LR20 land order | Carried out | systems 361 |
| LR21 singles kept for good | Contradicted | BALANCE 358, 379, 507 keep the old 8,000 redraw (finding 3); systems 76, 268, 402, 425 carried |
| LR22 gold lost on defeat | Carried out | systems 402; exact G3; BALANCE `gold_kept_on_death` 0.75 |
| LR23 found weapons | Contradicted | carried in systems 146 to 155 and exact E1 to E5; BALANCE 360 to 380, 510, 726 still one or two per land (finding 4) |
| LR24 short hands | Carried out | systems 250; exact D3, D4; SCREENS-run 13 |
| LR25 evolve and fuse at once, Not now | Carried out | systems 250; exact D3 to D5; SCREENS-run 18 |
| LR26 end of a level | Contradicted | carried in systems 36, 337, 518 to 520 and exact F4 to F6; SCREENS-run 652, 816 put the mount reveal before Victory (finding 14) |
| LR27 saving | Partly | systems 554, exact H2 say it; `run_checkpoint_s` (10 s) has no value in BALANCE |
| LR28 first launch and Back | Contradicted | systems 497 Back rule and 29 Resume place against exact I1, I4, I7 (findings 11, 12) |
| LR29 arena | Partly | systems 393; bridge width setting missing in BALANCE |
| LR30, LR31 | Not in my files | enemy files |
| LR32 Runner escape | Partly | systems 242 says `part of` not half; `runner.escape_s` and `runner.escape_payout_levels` have no values (findings 1, 13) |
| LR33 field clearing | Partly | systems 34, exact F2 carry it; bosses file and SCREENS-run add a gem pull (finding 8) |
| LR34 revive in a fight | Partly | systems 78; exact G2; SCREENS-run 24; `revive_boss_rest_s` and the push settings have no values |
| LR35 kill count upright | Carried out | systems 507; SCREENS-run 7 |
| LR36 languages | Carried out | systems 546; SCREENS-menus 427, 450 |
| LR37 section 14 | Partly | see section 14 below |
| LR38 Banish | Carried out | systems 220; exact C4; SCREENS-run 12 |
| LR39 to LR41 | Not in my files, except the lord bar | SCREENS-run 15 carries LR41's three-phase bar |
| LR42 regular enemies | Carried out as a pointer | systems 362 |
| LR43 class words | Carried out as a pointer | systems 362; SCREENS-menus 436 |
| LR44 opening bonus | Contradicted | names differ, no giant value (finding 7) |
| LR45 Plunderer | Carried out | BALANCE 176 |
| LR46 land rules | Carried out | systems 363; SCREENS-run 9 |
| LR47 wall with Revive | Not yet carried | BALANCE 403 to 406 (finding 5); systems 76 carries it |
| LR48 helper-kill healing caps | Partly | systems 304; BALANCE 299; cap names and values do not match (finding 6) |
| LR49 quotation marks | Contradicted | BALANCE and SCREENS-run (finding 19); systems, exact, SCREENS-menus clean |

## Settings

Counts (MEASURED by the script): systems 39 setting names, 27 with no home; exact rules 25, 17 with no home and 1 only in BALANCE prose; SCREENS-run 19 setting names (4 more are file names), 3 with no home and 1 only in prose; SCREENS-menus none.

Names with no home in BALANCE:

- Exact rules: `rank_cap`, `hand_size`, `early_new_weapon_hands`, `starting_rerolls`, `starting_banishes`, `starting_holds`, `extra_reroll_charges`, `revive_charges`, `revive_boss_rest_s`, `run_checkpoint_s`, `card_input_delay_s`, `chest_overflow_gold`, `first_chest_rank_count`, `runner.escape_s`, `runner.escape_payout_levels`, `runner.trail_gold_cap`, and the revive push radius and distance (G2, unnamed).
- Exact rules and SCREENS-run, prose only (BALANCE 116, not in section 11): `chest_redraw_charges` = 1.
- Systems: `card_input_delay_s`, `chest_overflow_gold`, `first_chest_rank_count`, `run_checkpoint_s`, `runner.escape_payout_levels`, `kill_heal_cap_per_s`, `mutation_damage_cap`, `mutation_heal_cap_per_s`, `mutation_cc_cap`, `open_bonus_boss`, `open_bonus_giant`, `open_bonus_lord`, `snare_root_s`, `achievement_all_lines_count`, `achievement_kill_total`, and 12 `status_*` names (bleed seconds and stacks, burn, chill seconds and stacks to freeze, freeze seconds and immunity, rot seconds and damage taken, shock seconds and bonus, smite bonus).
- Systems in plain words: bridge width (393), stick dead zone (54), the section 12 comfort defaults (550).
- SCREENS-run: `boss_warning_s` (14, given as 3.0; defined only in ENEMIES-bosses), `revive_boss_rest_s` (24, given as 2.0 s), `runner.escape_s` (16, given as 30 s).

Names spelled two ways:

- `mutation_damage_cap`, `mutation_heal_cap_per_s`, `mutation_cc_cap` (systems) against `mutation_strength_cap` (BALANCE).
- `open_bonus_boss`, `open_bonus_giant`, `open_bonus_lord` (systems, enemy files) against `boss_open_damage_rule`, `lord_open_damage_rule` (BALANCE).
- `slot counts` (systems 233) against `slot_counts` (BALANCE).

Numbers that differ:

- Chest redraw 6,000 (BALANCE 116, 682, model) against 8,000 (BALANCE 358, 379, 507).
- War chest count: 3 or 5 (systems 242) against the ordinary middle boss roll (BALANCE 340).
- Runner escape payout: half (LR32) against `part of` (systems 242), with no value in BALANCE.
- Found-weapon total: 6,350 under LR23 against 7,400 or 5,000 (BALANCE 360).
- Everything else checked agrees: `gold_kept_on_death` 0.75, `defeat_floor` 10, quarter bonus 25, chest gold 60, 150, 250, full-build heal 0.10 and gold 25 (exact J1, J2), `revive_health` 0.50, `revive_safety_s` 2.0, `skip_xp_share` 0.10, starter weapon 200, found weapon 400 + 150 x (land - 1), Revive 15,000, Extra Reroll 6,000, boss times and elite times as the spine has them.

## Screens

Every row of systems section 11 (lines 499 to 533, 35 rows) has an owner. SCREENS-run covers Run HUD, First-run teaching, Found-weapon banner, Level-up cards, Boss warning, Boss bar, Chest, Evolution and fusion, Pause, Leave or Restart confirm, Revive prompt, Victory, Defeat and Controller lost. SCREENS-menus covers the other 21; Locked tooltip, Import confirm, Delete save confirm, Progress cannot be saved and Open in another tab sit inside its Settings and save controls and its prompts rows.

Screens in a screens file but not in systems section 11: the land-rule HUD captions, the boss bar variants (Dread, Giant, Runner, Twin divider) and the Evolve or Fuse choice (SCREENS-run); Armoury, Bestiary and Achievements as their own screens, the Kit swatch, and the unlock prompts (SCREENS-menus). Systems has one Codex row; it should list the three tabs or the screens files should fold them.

What is absent, by screen (MEASURED):

| Screen | Missing |
|---|---|
| Boss warning, Revive prompt, Leave or Restart confirm, Controller lost, First-run teaching, Found-weapon banner, Evolve or Fuse choice | No section of their own in SCREENS-run: no full word list, no control list, no layout per shape. Controller lost has no words at all. |
| Chest, Evolution and fusion | Layout per shape says only `device-adapted`. |
| Boss warning | Words beyond the boss name and kind not given. |
| Locked tooltip | No shape layouts; words given only as examples. |
| Import confirm, Delete save confirm | No exact words; Delete's two steps not worded. |
| Mount won, Campaign end and credits | No words on screen; no layout per shape. |
| Resume run | Words other than `RESUME` not given. |
| Settings | Group names only; no row words. |
| Every menus screen except Title | How the iPad, upright phone and sideways phone differ is not said. |
| Drawn state | All present: each row says drawn with code, redraw, or new. |

Back routes: SCREENS-menus `Parent and Back` (441 to 459) matches exact I4. SCREENS-run gives Back for the Leave confirm and the Revive prompt only.

## The two rule files against each other

| Topic | Agree? |
|---|---|
| Hands | Yes, except the Reroll guarantee (finding 9) |
| Reroll, Banish, Hold, Skip | Banish, Hold, Skip agree; Reroll differs |
| Chests and the redraw | Open press differs (finding 10); war chest differs (finding 2); redraw agrees, one charge a run |
| Evolve and fuse with Not now | Yes |
| Found weapons on loan | Yes (E1 source pointer, finding 26) |
| End of a level | Yes; View victory extra in exact (finding 27) |
| Runner's escape | Pay is half in exact F3 by setting, `part of` in systems |
| Death and revive | Yes; settings missing |
| Gold kept on a defeat | Yes, 75 percent kept, floor 10 |
| Saving and resuming | Resume place differs (finding 12); otherwise yes |
| First launch | Yes; the teaching moment list differs slightly (finding 27) |

## Quotes and style

- Scripts: systems 11 of 11 quoted strings found in his words; exact rules 2 of 2; SCREENS-menus 8 of 8; BALANCE 4 not his, SCREENS-run 4 not his (and more by reading, finding 19). Style check printed no issue on any file.
- Nothing he said is contradicted on the msg 37 picks: kit UI17-1, drake MO14-2, LA7 and LA8, world map UI12-1 idea A with fog, Store layout B as a leaning, the boss bar on the upright phone, the mutation renames, the four starting weapons, gold lost on a death, mounts earned from lords.
- One misquote, SCREENS-run 192 (finding 22).

## Systems section 14 (LR37)

Judgment calls, sent to the lead only:

- `PLAN.md` line 413 (is the knight the only playable character) is on neither the open list nor the working picks.
- PLAN 407, a fifth starter (`It is not a spell` is the planner's note): the working pick `four starters` does not say the fifth is still his open question.
- PLAN 412 (every mutation line or at most three) is to be asked him; systems 306 marks the answer HIS.
- Decided for him but not on the working picks list: Store layout B (his "I might prefer a layout B", msg 37, Nov 28, 2026, about 5:20 PM MT, is a leaning); the Revive bought once with lands 4 to 8 tuned for it (LR21, LR47); the found-weapon schedule and loan (LR23); the LA7 and LA8 working names; the lord-to-mount mapping (the spine marks it PP); English only for the browser build (LR36).
- `The rider looks for men and women` (systems 575) has no source in the repo or the round files: UNKNOWN.
- Mounts earned from lords is his (PLAN 111, 127); `not sold` is a fair working pick, since whether a lord's mount can also be bought has been open since Nov 27 (PLAN 152, 408).

## What I could not check

- BALANCE and both screens files changed while I read; findings 3 to 5 and 14 to 18 may already be fixed. I did not rerun the model.
- Whether each enemy-file value behind a pointer is right (the other reviewer's job), apart from the gem pull.
- The pictures themselves; I took the screens files' MEASURED readings as given.
