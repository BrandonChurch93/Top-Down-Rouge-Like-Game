# CHECK: run_screens_integrator (73 edits, all in `game-plan/SCREENS-run.md`)

Checker: edit_checker_run_screens. Written 9:59 PM MT, Mon Nov 30, 2026 (clock read with `TZ=America/Boise date`). I changed nothing in the plan and nothing in the integrator's reasoning; see the one honest note under step 1.

Labels: MEASURED = I ran it or grepped it in my own copies (`/tmp/edit_checker_run_screens/base` and `work`, cut from `origin/main` with COMMON's command). STATED = I read it in a file. UNKNOWN = not found out.

Counts: 73 edits. OK 72, WRONG 0, DOUBT 1 (C01). MISSED 1 (a missing line in READING (a); no edit owed that I can find). Style breaks 0. FOR-OTHERS: 9 lines taken up or answered, 2 ORPHAN.

## 1. The script (MEASURED)

| Run | Command | Exit code | What it printed |
|---|---|---|---|
| 1 | `python3 apply.py --root <work> --check-only` on a fresh copy | 0 | 73 edits fit; 1360 lines before, 1416 after if applied. The copy was unchanged after it. |
| 2 | `python3 apply.py --root <work>` | 0 | 73 edits applied; lines 1360 before, 1416 after. |
| 3 | the same again | 0 | nothing to do, all 73 edits are already in place. The file's md5 is the same before and after (7dd912849f28dbdce665e5d6fe5536b0). |

- `diff -ru base work` gives the integrator's `changes.diff` line for line, apart from the header.
- READING.md does not say another integrator's script has to run first. None was run.
- Honest note, my slip: the task's command runs `apply.py` where it lies, and this script writes `edits.json` and `EDITS.md` beside itself on the check-only run and on the first run. So my run rewrote those two files in the integrator's folder at 9:51 PM MT. MEASURED: both have the same size to the byte as before (43960 and 22631), `apply.py` itself is untouched, and the script builds them from its own fixed list. I take the content to be unchanged; I did not keep a hash from before, so that is STATED by reasoning, not MEASURED. The second integrator's script was run from a copy.

## 2. Every edit

Ids in the order of the base line they change.

| Verdict | Ids |
|---|---|
| OK (72) | A01 A02 A62 A64 A03 A04 A05 D01 B01 A06 A07 A08 A09 A10 A11 A12 A13 A14 A15 A16 A63 A17 A18 A19 A20 A21 A22 A23 A61 A66 A24 A25 A55 A26 A27 A28 A29 A30 A31 D02 A32 A33 A58 A34 A35 A36 A37 A56 A38 A57 A39 A40 A41 A42 A43 A59 A60 A44 D03 A45 D04 A46 A47 A48 A49 A50 A51 A65 D05 A52 A53 A54 |
| WRONG (0) | none |
| DOUBT (1) | C01 |

What the OK rests on (STATED by reading each `old` and `new` beside the ruling; the numbers MEASURED by the integrator's `numbers_check.txt`, which I read whole: 153 numbers, 10 left over, each explained below):

- Letter for letter with the lead's answer A17 (`lead/integrate2/LEAD-ANSWERS.md` line 220 on): A62 (point 8), A63 (point 9), A64 and A65 (point 10), A66 and the mouse part of A24 (point 2), A55 (point 3), A56 and A57 (point 4), A58 (point 5 and N5), A59 and A60 (point 6), A61 (point 7), the two named places in B01 (point 1). An edit that follows an answer is right even where the ruling's first wording differs.
- A30 and A31 carry P8-B1's replacement words (`lead/g23/RULING-PART8.md` line 45) for Screen 19, LA7, with `LR467 (1) point 3` in place of MW1.3.
- A06 and A07 write LR302 for LR-U5, and A34 writes LR321 (3) for RULINGS-3 T1 point 3; both are confirmed by answer A8 point 2.
- D01's middle sentence is LR333 (10) whole (`lead/g23/RULING.md` line 36). D03, D04 and D05 carry `mark_paint_outset_L`, 0.47 L, from LR333 (3) and (8).
- A18's sum 1,250 + 60 = 1,310 is right and is the ruling's own (LR373).
- B01's screen numbers hold against the file's headings: Screen 16 `How long it stays` holds 4.0 s and 0.4 s; LR346 is Screen 18; LR367 is Screen 22; LR350 is Screens 4 and 20; LR355 is Screen 5.
- A29's five places with no extra tile are there (base lines 19, 941, 958, 1215, 1315).
- A53's quote "Pick the Recommended view size for the Round 5 run screens" is letter for letter the words in `PLAN.md` line 517 of the copy, under the head "Brandon's words of about 12:24 PM MT, Nov 29, 2026" (MEASURED by grep).
- The ten left-over numbers of `numbers_check.txt` are all sound: A04 `21` (part of the citation LR321), B01 `18, 22, 4, 20, 5` (screen numbers, checked above), A29 `30` and `2026` (the date), A45 `324 L^2` (already in the file, lines 12 and 1312), A53 `2026` (the date).

Notes beside OK verdicts (none makes an edit wrong):

- A13 speaks of the upright phone only; LR363 covers Build and Stats on any shape. The lead took this in answer A17 point 12.
- A10 leaves out LR358's sentence that the press that skips is used up and the next screen arms as exact rules D7 says. The line already cites D7.
- A32 leaves out LR350's sentence that a miss of fit is reported by the writer and not hidden.
- A45's clause "the sheet stands as the record of what he chose from" is the integrator's own, not in LR339. It adds no number, name or source.
- A55 holds no LR number, because the lead's words in answer A17 point 3 hold none.
- B01 names the run rows that use rule DR. Menu rows M13 (LR390) and M19 (LR396) use it too; they are not this file's.
- A21 (base line 794, the four action buttons): the edit keeps the line's old citation `(`LR26`, `DR-14`)`. Answer A17 points 8 and 9 changed that citation to LR151 at lines 28 and 781 only, because LR26 names no four buttons. Line 794 is the same case and was not named, so the edit is not wrong. For the lead: say whether line 794 follows.

### DOUBT in full

**C01** (the new section `## Rulings of Nov 30, 2026 on these screens (LR334 to LR377)`, 44 rows, put before `## Decision records`).

- MEASURED by script: 44 rows, in order LR334 to LR377; every row number is the draft's number plus 333; every screen name is a real `## Screen` heading of the file; the third column is the draft's Question column letter for letter in 42 rows. The two that differ are scripted and answered: row LR334 writes `LR302` for `LR-U5`, row LR339 drops `(line 1330)` (answer A17 point 13: the table stands as built).
- The doubt is the Screen column in two rows. Task C asks that a ruling on several screens names each.
  - Row LR371 names `Screen 13: Victory` only. Edit A61 (answer A17 point 7) puts LR371 on Screen 14, Defeat, as well.
  - Row LR356 names Screen 5 only. Edit A11 writes LR356 into Screen 8 (base line 571) too.
- What would settle it: the lead saying whether the Screen column follows the draft's screen (then C01 is OK as built) or every screen an edit of that ruling touches (then two cells gain a screen).

## 3. MISSED, and READING (a)

### MISSED (1)

- LR333 points 5, 6 and 11. The task file names them in the reading list (`TASK-run_screens_integrator.md` line 13: "points 3, 5, 6, 8, 10 and 11"). READING (a) has one line for LR333 (line 57) and it speaks of points 3, 8 and 10 only. So the three points have neither an edit nor a line.
- Is an edit owed? MEASURED by my greps on the base file: no line gives a Bolt line's painted width, no line draws a moving front inside a mark, and no line names the build's overlay of pivot and circles. The nearest are line 63 (a `5.0 L` Bolt lane as a reason for the view size), lines 1154 and 1157 (the `0.22 L` bolt disk in flight, not a mark) and line 974 (LA5, "three narrow Bolt warning lines", no width given). So I find no edit owed; what is missing is the line in READING (a) that says so. For the lead: line 974's word "narrow" stands beside LR333 (6), which paints each line as a band 1.16 L across with the narrow beam inside. It gives no size, so the task's rule leaves it; say if it should gain a word.

### "already true in the plan" claims (MEASURED by grep on base)

| Ruling | Where the reading says | Verdict |
|---|---|---|
| LR340 | 861, 867, 1312 | TRUE |
| LR341 | 12, 1312 (active-device icon) | TRUE |
| LR352 | 860 (`+1 XP`, LR234) | TRUE |
| LR353 | 83 | TRUE |
| LR365 | 84, 1052 | TRUE for frozen and banner. No line dims `Save and leave`. The banner's place and focus are not stated in this file; the menus file owns them. |
| LR368 | 1081, 1316 (`75 / 150`) | TRUE |
| LR375 | 840 | TRUE |
| LR376 | 825, 1336 | TRUE |
| LR343 | 984 | HALF. The LR102 label is on the line; the words "Borderland Keep sample" are not. The claim follows from LR102, not from the line itself. |
| LR472 (1), (2) | "nothing in the file says otherwise" | TRUE by my greps (`widest`, `padlock`, `locked` give nothing contrary). |

### "not applied" reasons

All sound. Each says the file has no line on the matter, and my greps on base agree: no hit for `levelups_waiting`, `run.card.queue`, `key cap`, `glyph`, `floating`, `touch stick`, `103 pt`, `five kinds`, `longest`, `pick_hold`, `pick_banish`, `Held`, `Quick Chests`, `run.evolve.continue`, `rotation`, `scroll frame`, `six damage`, `padlock`, `widest`, `family`. `125%` stands only at line 83, `05:00` only at 922, `hover` only at 1006 (A32 changes it).

### Marks (task D)

- MEASURED by grep on base: only lines 976 and 977 put a ground mark under a regular's close strike or shot. A30, A31 and D02 change them. Lines 11, 972 to 974 and 1246 name land effects only (LA5 keeps its three lines, LR467 (4)).
- After the edits, every `NEXT LEVEL` left in the file is true (levels 1 to 9, or beside `CONTINUE` for a lord's level).

## 4. READING (b): the integrator's own sentences

Every sentence the integrator worded was read against its ruling. All OK. The only ones that go past the ruling's words are A13 and A45, noted in step 2; D01's head and last sentence are the integrator's and are built from LR333 (3) with the right number (0.47 L).

## 5. Later governs

- R41's correction of 6:14 PM MT (the four buttons are LR151's, not LR26's): carried by A62 and A63. See the note on A21 for line 794.
- N5 and N6 of `NEW-SMALL-RULINGS.md` over the first wording of LR354 and LR341: carried by A58, A24 and A55.
- LR467, LR473 and LR474 over the older mark lines: carried by A30, A31 and D02.
- I found no edit that follows an earlier ruling where a later one speaks.

## 6. Style in every `new` (MEASURED by script over all 73, then read)

- Em dash or en dash: 0. The words scrape or crawl: 0. A time zone other than Mountain Time: 0. Two times appear, `12:24 PM MT` (A53) and `12:30 AM MT` (C01), both in MT.
- `PROPOSAL of Project Planner` is used in D01, B01 (twice), A24, A58, A54 and C01. No lead's decision reads otherwise. `STATED` appears once (A53) and is kept from the file.
- Brandon's words: one quote, A53, letter for letter as `PLAN.md` holds it, with its date. D02 says `LR467 follows Brandon's words of Nov 30, 2026` and quotes nothing; answer A17 point 14 lets it stand. No edit quotes m43, m44 or m45 of `his_words_nov30.json`, so there is nothing to compare there.
- Style breaks: 0.

## 7. FOR-OTHERS.md, line by line

Searched: the `edits.json` of all fourteen integrators and `lead/integrate2/lead_sweep/edits.json` (MEASURED).

| FOR-OTHERS line | Who took it up |
|---|---|
| 1. Pointers `SCREENS-run.md:892`, `:936`, `1080`, `1095` in `lead/RULINGS-6.md` (rule PN, LR346, LR369) | ORPHAN by the search: no edit holds them. The file is the lead's, outside every integrator's list. Answer A17 points 1 and 16 say the lead makes a line map and the rows keep the old line numbers, so nothing is owed by an integrator. |
| 2. `run.victory.continue` | text_file_integrator A03 (text file) and B04 (exact rules) |
| 2. `run.chest.redraw_dim_used`, `run.chest.redraw_dim_none` | text_file_integrator A02 and B02 |
| 2. `run.chest.war_gold` | text_file_integrator A01 |
| 2. Back table, the pick step (LR349 (4)) | text_file_integrator B06; also systems_integrator SY02, SY06, SY11 |
| 2. D7 (LR358) | text_file_integrator B03 |
| 2. Rule DR's two keys `run.card.tool_dim_reroll`, `run.card.tool_dim_used` | Nothing asked. Both keys are in the base text file (lines 156, 157) and no edit of anyone renames them. |
| 2. Rooms of the `run.result.*` rows | Nothing asked of an integrator; owed to the layout (answer A4 point 6). No edit holds them. |
| 3. His words of 2:17 PM MT in `PLAN.md` | plan_record_integrator P01 (it holds the message whole under "Brandon's words of about 2:15 PM MT, Nov 30, 2026"). |
| 4. `game-plan/model/check_text_output.txt` (50 placeholders, 710 keys, 1 error after a run) | ORPHAN: no edit touches that file. plan_record_integrator G12 writes into `game-plan/README.md` that `check_text.py` ends with exit code 1 on the one refusal taken, `menu.codex.tab_bestiary` (LR331 (6)); the saved output itself is left as it is. |
| 5. Screen 19, LA7 (asked by regulars and text file) | Done by run_screens_integrator's own A30 and A31. |
| 6. `mouse_control_mode` and `steer` | No one renames them. menu_screens_integrator ST02 edits the row beside it and keeps both names. |
| 6. LR151 at lines 28 and 781; N5 and N6 without LR numbers | Nothing asked of an integrator; the lead's call. |

Also asked by the ruling and not in this FOR-OTHERS: P8-B1's "Change 6 lines" of the UI entries (`lead/g23/RULING-PART8.md`, "For the integrator"). They are not in `SCREENS-run.md`. Taken up by text_file_integrator C01 to C08 in `references/ROUND6-screens-run.md` and C09 to C16 in `references/ROUND6-ENTRIES.json`.

## For the lead, in short

1. C01: Screen column for LR371 (Defeat) and LR356 (Screen 8). DOUBT.
2. LR333 (5), (6), (11): no line in READING (a). MISSED as a line, no edit owed that I can find.
3. Line 794 still cites LR26 for the four buttons (A21 keeps it).
4. My run rewrote the integrator's `edits.json` and `EDITS.md` (same sizes).
