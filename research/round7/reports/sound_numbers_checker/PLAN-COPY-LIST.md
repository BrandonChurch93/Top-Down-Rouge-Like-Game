# PLAN-COPY-LIST.md: checker one, sound_numbers_checker

Written 1:15 PM MT, Dec 2, 2026, by `scripts/make_plancopy_list.py`. Asked by ruling SND-17 of Project Planner (STATED, its mail of 1:07 PM MT).

- The build read: `builds/snd14/`, sha256 of `SOUND.md` b1a4ab11d725613548ff3c6d363aa3ed0db376945d009870ed327ed87382639c. Not rebuilt since.
- The older copy: `/tmp/lead_cite/tree`. The plan as pushed: `/tmp/plan_5cf695e2`, commit 5cf695e2. MEASURED: sha256 of its `PLAN.md` starts c59aeadcabf79ea1; `PLAN.md` has 1,200 lines there and 834 in the older copy.
- Files of the older copy that the new copy does not hold (`references/` and one script) were read from the working tree `/tmp/dk_integrate`. MEASURED, read only: its HEAD is 5cf695e2 and `git status --short` gives 0 lines, so its files are the commit's.
- Labels: MEASURED = by my scripts on the two copies; STATED = words of a file, with the place.
- The rows of this file are also `plan_copy_list.tsv`; every line number tested is in `plan_lines.tsv`.

## 1. The plan's words in code marks (the passages of `plan_words.tsv`)

- Passages: 207. Verdicts on the older copy: a row of the list: stands in the plan copy 113; words of a page 27; stands in the file named 21; stands at the line named 16; heading stands in the file named 14; figure stands in the file named 11; figure stands at the lines named 4; words of a list of the build itself: stand in coverage.tsv 1. On the new copy: a row of the list: stands in the plan copy 113; words of a page 27; stands in the file named 20; stands at the line named 16; heading stands in the file named 14; figure stands in the file named 11; figure stands at the lines named 4; not found in the file named 1; words of a list of the build itself: stand in coverage.tsv 1.
- Passages whose verdict changes: 1.
- WORDS NO LONGER THERE. `SOUND.md` section 2 line 27; file named `PLAN.md`; older copy: PLAN.md line 826. The words: `The ElevenLabs credit budget as a number, after he has read the documented sound list, or none.`. In the new copy: not found in the file named. What stands there now, the line that holds the first four words: line 1191: - The ElevenLabs credit budget as a number. His words of 10:49 AM MT, Dec 2, 2026, say that there will be one and ask for the list and a proposal (the section of that time above). The list and the proposed budget are `game-plan/SOUND.md`. The number is his to state after he has read it; until then no credit is spent, not even for a test.
- Passages beside which `SOUND.md` names a line, and the line moves: 0.
- Passages beside which `SOUND.md` names the file and no line, and the place in the file moves (nothing to mend in `SOUND.md`; for the record): 3.
- `SOUND.md` line 124, `STORES.md`: `A ledger names every picture and every sound with its tool, account, plan and da`: game-plan/STORES.md line 169, now game-plan/STORES.md line 180.
- `SOUND.md` line 2170, `STORES.md`: `WATCH AN AD TO RISE`: game-plan/STORES.md line 634, now game-plan/STORES.md line 661.
- `SOUND.md` line 2170, `STORES.md`: `Getting an ad ready`: game-plan/STORES.md line 637, now game-plan/STORES.md line 664.
- Words in code marks inside rows of the lists (text of the game, names of keys), which name no file and no line: 95 of them are found at another place in the new copy; all of them still stand in it. No row is given here for each: `out-snd14-new/plan_words.tsv` against `out-snd14-old/plan_words.tsv`, column found_at.

## 2. Every line number of a plan file that `SOUND.md` names (wider than the passages: `plan_lines.tsv`)

- Line numbers named after a file name on the same line of `SOUND.md`: 47. file unchanged 22; moved 5; not a file of the older copy 13; same line 5; words gone 2.
- `not a file of the older copy` are lines of files outside the plan (the Nov 27 list, a checker's file, a script).
- LINE MOVES. `SOUND.md` line 2517: `game-plan/rulings/LR513.md` line 93 is now line 103. The words of the line (first of them): One doorway for the phone: Back, pause and resume, haptics, keep awake, orientation, open a link, the extra tr
- LINE MOVES. `SOUND.md` line 2517: `game-plan/STORES.md` line 348 is now line 359. The words of the line (first of them): - Haptics (STATED, [Capacitor](https://capacitorjs.com/docs/apis/haptics)), keep awake (a community plugin, ST
- LINE MOVES. `SOUND.md` line 2517: `game-plan/GAME-PLAN-systems.md` line 758 is now line 777. The words of the line (first of them): | D49 | Comfort settings | Damage numbers, flashing effects, screen shake options ([VS wiki, Options](https://
- LINE MOVES. `SOUND.md` line 2518: `game-plan/GAME-PLAN-text.md` line 612 is now line 642. The words of the line (first of them): | `menu.settings.audio_music_pct.label` | `Music volume` | PROPOSAL (settings writer) | 200/16/1 | |
- LINE MOVES. `SOUND.md` line 2518: `game-plan/GAME-PLAN-text.md` line 613 is now line 643. The words of the line (first of them): | `menu.settings.audio_sfx_pct.label` | `Effects volume` | PROPOSAL (settings writer) | 200/16/1 | |
- WORDS OF THE LINE CHANGED. `SOUND.md` line 2517: `game-plan/STORES.md` line 161 is now line 171 and its words differ. Older copy, the part that differs: `n, open a link, the extra try, purchases`. New copy: `n, open a link, the extra try, purchases (for purchases the doorway is `PurchaseService`, `PACKS.md` section 10)`.
- WORDS OF THE LINE CHANGED. `SOUND.md` line 2528: `game-plan/GAME-PLAN-systems.md` line 57 is now line 57 and its words differ. Older copy, the part that differs: `e `STORES.md` sections 11 and 13 (LR513)`. New copy: `e `STORES.md` sections 11 and 13 (LR513) and `PACKS.md` (LR516)`.
- NOT TESTED: 73 line numbers of `SOUND.md` that have no file name before them on their line: 68 in table rows, 5 in text. Read by hand on a sample, not each: the table rows give lines of the boss and elite cards; the text ones are `line 1` of the budget and lines of `ENEMIES-bosses.md`. MEASURED: of the files that both copies hold, the ENEMIES files and the boss cards are byte for byte the same (14 files), so a line of a card cannot have moved. UNKNOWN for any of these numbers that points to another file.

## 3. Line numbers in `coverage.tsv`, column plan_ref (the map is checker two's; the lines are given here because they are lines)

- Different (file, line) pairs named: 791. file unchanged 607; moved 19; same line 164; words gone 1.
- Pairs that move or whose words changed: 20, all in: `game-plan/GAME-PLAN-text.md`. They are named 231 times in rows of `coverage.tsv` (a row that names two of them is counted twice).
- Old line -> new line: 320 -> 328; 352 -> 361; 353 -> 362; 374 -> 383; 384 -> 393 (words of the line changed); 390 -> 399; 392 -> 401; 393 -> 402; 394 -> 403; 395 -> 404; 399 -> 408; 439 -> 448; 497 -> 506; 551 -> 581; 605 -> 635; 688 -> 719; 691 -> 722; 992 -> 1023; 1009 -> 1040; 1156 -> 1187.

## 4. His words (the passages in quotation marks)

- Passages: 7. On the new copy: his, word for word 7. On the older copy: his, word for word 7.
- No passage is lost and no letter differs. `SOUND.md` names no line of `PLAN.md` beside them (MEASURED: lines of `SOUND.md` that hold `PLAN.md` and a line number: 0), so nothing is to mend; for the record, where each stands:
- `SOUND.md` line 17 (Yes, there will be an 11 labs budget on ): older copy `BRANDON-WORDS-DEC2-CLOCK-KIT-SOUND.md` line 13; new copy `PLAN.md` line 1052, under the heading `Brandon's words of 10:48 AM and 10:49 AM MT, Dec 2, 2026`. Day: day agrees; time agrees.
- `SOUND.md` line 19 (You're 11 lab credits is very generous. ): older copy `PLAN.md` line 152; new copy `PLAN.md` line 158, under the heading `Brandon's words of about 4:43 PM MT, Nov 27, 2026`. Day: day agrees.
- `SOUND.md` line 21 (I can use royalty, free music): older copy `PLAN.md` line 119; new copy `PLAN.md` line 125, under the heading `Brandon's words of about 4:07 PM MT, Nov 27, 2026`. Day: day agrees.
- `SOUND.md` line 23 (Remember the easiest fastest option isn'): older copy `PLAN.md` line 624; new copy `PLAN.md` line 630, under the heading `Brandon's words of about 12:30 AM MT, Nov 30, 2026`. Day: day agrees.
- `SOUND.md` line 37 (put together a list of all the different): older copy `BRANDON-WORDS-DEC2-CLOCK-KIT-SOUND.md` line 13; new copy `PLAN.md` line 1052, under the heading `Brandon's words of 10:48 AM and 10:49 AM MT, Dec 2, 2026`. Day: day agrees.
- `SOUND.md` line 42 (I can use royalty, free music): older copy `PLAN.md` line 119; new copy `PLAN.md` line 125, under the heading `Brandon's words of about 4:07 PM MT, Nov 27, 2026`. Day: day agrees.
- `SOUND.md` line 1637 (I can use royalty, free music): older copy `PLAN.md` line 119; new copy `PLAN.md` line 125, under the heading `Brandon's words of about 4:07 PM MT, Nov 27, 2026`. Day: day agrees.

## 5. Numbers

- `numbers.tsv` on the older copy and on the new copy, row by row (1,230 rows): rows whose number or verdict changes: 1.
- NUMBER. SOUND.md, section 11.2, line 2519: files of the plan that point to LA8-dawnreach-terrace.md: stands 10; older copy 10 (agree); new copy 5 (differ). counted by this script on the plan copy: files other than the file itself that hold the name
- Numbers held as `no source` because they are a count, a time or a fact of the plan: 24 of the 113 `no source` rows. The figures among them that `SOUND.md` gives in code marks beside a file were tested again as passages (section 1 above: all stand). The others are counts on `ENEMIES-lords.md`, `ENEMIES-behaviours.md`, `ENEMIES-bosses.md`, the boss cards and the mounts; those files are byte for byte the same in both copies. I made none of these counts myself: UNKNOWN beyond that.

