# CHECK: plan_record_integrator (39 edits, 4 files)

By /root/edit_checker_record_text, for Project Planner. Written 9:58 PM MT, Mon Nov 30, 2026 (clock read). Base and work copies made from origin/main at e5c94123 with COMMON.md's command. I changed nothing outside my folder and /tmp.

Counts: 39 OK, 0 WRONG, 0 DOUBT, 0 MISSED, 2 ORPHAN (both the lead's own, see the last part). Six notes for the lead's eye stand under the table; none is a fault of an edit.

## 1. Script (MEASURED)

- `python3 apply.py --root <work> --check-only`: exit 0. Prints 12, 10, 12 and 5 edits "would apply"; no file changed (`diff -rq` base work: no difference).
- First run: exit 0. `PLAN.md` 12 edits, 726 -> 829 lines; `game-plan/GAME-PLAN-systems.md` 10, 737 -> 765; `game-plan/README.md` 12, 174 -> 197; `README.md` 5, 39 -> 41.
- Second run: exit 0. 0 applied, 39 already in place, "No file was changed."
- READING.md names no script that must run first. None is needed.
- `edits.json` against the copies: every `old` stands exactly once in base; no two `old` strings of a file overlap; base with the 39 replacements made by me from `edits.json` is byte for byte the work copy the script wrote (all four files).
- `style_check.py` and `verify_quotes.py` on the four files: exit 0 on base and on work. Quoted strings in the systems file 15 -> 18, 0 not found.
- sha256 of the lead's `PLAN-sections-his-words.md` and of the integrator's `his_words_sections.md`: both 97cf28ce...d57f2, equal. The 8,293 bytes stand whole inside P01's `new`.

## 2. Every edit

| Edits | Verdict |
|---|---|
| P01, P02, P03, P04, P05, P06, P07, P08, P09, P10, P11, P12 | OK |
| S01, S02, S03, S04, S05, S06, S07, S08, S09, S10 | OK |
| G01, G02, G03, G04, G05, G06, G07, G08, G09, G10, G11, G12 | OK |
| R01, R02, R03, R04, R05 | OK |

What each was read against (STATED unless said):

- The lead's own words, compared by script, letter for letter (MEASURED): P02's heading, first paragraph (task lines 29 to 33 with A12 (5)'s sentence) and the line `What was written` with the marker untouched; P03 (task A3 with A12 (4)); P07's last two sentences on the three pictures; P11's block; P12 (A4 with A12 (4)); S09 and S10 (A12 (8)); R05 (A12 (9)).
- P02's eight bullets: LR333 and LR458 are the one-line forms of `RULINGS-6.md` lines 21 and 224, word for word. The eleven setting names are the table of `g23/RULING-WIDTHS.md` WD14 point 4 (lines 280 to 292), all eleven and no other; the three preview names are WD2a (line 321 on). "Eleven cards, M4 and W4 in shape and nine others in a number": WD14 point 2 (lines 273 to 277) lists M4, W4, then V3, D1, A5, W1 (4), the LA7 Standing Stone lee strip (1), Blizzard Caller, Countess, Huntsman, Troll (4): 2 + 9 = 11, the sum is right. LR464 (4), (1), (7): `RULING-BOARDS-4.md` lines 32 to 37, `-2.md` BD1, `-6.md` BD7. LR465, LR466: the heads of the two files and M5b's b, c and its one rule. LR473 to LR477: the five section heads of `RULING-PART8.md`. PN, DR, WL, BN, FX: `RULINGS-6.md` lines 29, 30, 107, 108, 109. The five that are his and the one he can cut: the last line of Part 3's Owed list. LR460 to LR463: `RULINGS-7.md` Parts A, B1, B2, B3. LR468 to LR470 and (42): `KIT-RULINGS-2.md` title and KP42 (lines 43 to 51). LR472: `g2/RULINGS-G2.md` G2R-1 and G2R-2 (nine points counted). 145 = 477 - 333 + 1.
- P04 (M66, line 194), P05 (TW4 line 14, M1 line 113), P06 (KG7, `KIT-RULINGS-2.md` line 63), P08 (M76, M78, M79, lines 207, 209, 210), P09 (M5 line 117, M53's last sentence line 178, M36 line 155 with base `SCREENS-menus.md` lines 479 and 603, M26a line 142): each is the ruling's own words.
- P07: LR333; BD4 points 1 and 2; BD1, BD7 and BD9 point 1 (0.50, and 0.65 on LA5: the later table, BD6's is withdrawn); LR458; WD14 point 2; MW4 (`RULING-MARKS-WHO.md` lines 37 to 40) with the lead's section for "5:38 PM MT" (A12 (2)); R36 line 78; M35 line 154; 44 + 80 = 124.
- S01: his two messages stand letter for letter (the first equals base `PLAN.md` lines 621 and 622, curly apostrophes kept; the second equals `his_words_nov30.json` m45). The two "So ..." sentences are built from the Settled lines of the two sections. "Rulings made under these words start at LR231": base `LEAD-RULINGS.md` line 284.
- S05 and S08: every line read against base `PLAN.md` lines 670 to 686 and against the rows LR230, LR231, LR232, LR233, LR225, LR323 of base `LEAD-RULINGS.md` (lines 308, 318, 319, 320, 303, 410), M48 (LR425, `RULINGS-6.md` line 170), and decision records D30 and D32 of the systems file. The hex colours and 0.0207 L, 0.0104 L are LR323's. All of the lead's ten working picks are there, none added.
- G01, R01, R03: the Round 6 numbers (842, 1,129, 932, 197, tenth landing 12:25 AM MT) are base `PLAN.md` line 606 and say no more than it. G03, R02: the two time spans are the headings of `PLAN.md`. G10, G11: `PLAN.md` line 683 and row LR231. G12: row LR331 (6) (line 418), its words; the folder `research/round7/compose/dk/tests/check_text_real.py` is on main (MEASURED, `git ls-tree`).
- R04: `research/round7/` on main holds `lead`, `reports`, `compose`, `compose/list` (MEASURED, `git ls-tree`). The three pictures named in P07 are on main under `research/round7/lead/g23/for_brandon/` (MEASURED).

Notes (no verdict changes):

1. P06, S03, G06 (LR468 (7)) and P08 (LR456) add a ruling the task's list did not name. Both are explained in READING (a), both are the ruling's words, and the lead read (b) in A12. OK.
2. R05: A12 (9) says "after the words on Nov 29, 2026 add", "as offered". The edit puts the lead's words after "after Round 5", which is where the integrator's offer in FOR-OTHERS had them. OK by "as offered"; the lead may want to see the line: "brought up to date on Nov 29, 2026, after Round 5 and on Nov 30, 2026, after rulings LR222 to LR477".
3. P08 and S04 add to the bullet and leave the older half-sentence standing ("the credits stay the title `CREDITS` over an empty panel with `BACK` and `WORLD MAP`", LR103) beside "Back as the arrow box" and "`WORLD MAP` shows only in the campaign's finale". The task said add to the end and do not rewrite, and the new sentence opens "Ruled again on Nov 30 for the composed screens", so it is as ordered; a reader sees both.
4. G06, the line on the mounts carries no LR number. None exists: section 14 cites D32 and D30 for the same two points.
5. `PLAN.md` line 658 (not the integrator's) still says the check of text fit "stands in the working folder only"; G04 and G12 place it in `research/round7/compose/`. Known to the lead (A12 (3)).
6. P02 keeps the marker `<the heading of the new section there; the lead fills this in>`, as ordered (A12 (10)).

## 3. READING.md (a)

- "Already true" and "left" lines. The seventeen bullets of What only he can decide: I ran the integrator's searches again over the 17 ruling files of the map (MEASURED). Nothing on the ground view (only "stilts" in the widths file), the White Hart, the repo's name, a fifth starting weapon, a playable character, shrines, the mounts or the mutation lines; "typeface" once, in TW2, not on the pick; "app icon" once, KG7. True as written. Every row marked BRANDON in `RULINGS-6.md` (M5, M36, M66, M76, M78) and M26a has its bullet.
- "Whose it is" (game-plan README line 9) left: read; no sentence is untrue after the edits.
- "Needed before the build kit is written" and the root README's last paragraph: unchanged in work (MEASURED in the diff).
- The 20 other rows of The files: left; the integrator says it did not read them against today's other edits. That stays open for the merged copy.
- MEASURED: the list What only he can decide holds 21 bullets in work `PLAN.md` and 21 in section 14.
- "Not applied": none claimed. MISSED: none found. I went through the task's A1 to A4, B, C and D point by point; each has an edit or a line.

## 4. READING.md (b)

Every sentence there was read against its ruling: all carry the ruling's sense (see part 2). One slip of the page, not of an edit: under P10 the opening of the code block and the first half of the sentence are missing; (b) shows only "is painted is ruled again in LR333 and LR464, each a PROPOSAL of Project Planner's that waits for his look." The whole sentence in `edits.json` is: "Which attacks carry a mark is settled by his words of about 2:15 PM MT, Nov 30 (LR467), and where and how a mark is painted is ruled again in LR333 and LR464, each a PROPOSAL of Project Planner's that waits for his look." It is the task's own sense and is the same as S07, which (b) shows whole.

## 5. Later governs

- LR458 and LR471 over LR333 point 12: P02, P07, S08, G09 all say 2.1 L. OK.
- LR464 (9) over BD6's table: P07 gives 0.50 and 0.65 on LA5. OK.
- LR473 over MW7, LR477 on the surround: P02 names them only by subject. OK.
- LR460 over RULINGS-6 key names: no key name of Part 3 is quoted in these four files but `menu.title.logo`, which LR460 does not touch. OK.

## 6. Style (MEASURED by script over every `new`, then read)

No em dash, no "scrape" or "crawl", every time in MT. A decision of the lead's reads "PROPOSAL of Project Planner's", the form `PLAN.md` already uses. His words: three quoted stretches, all in S01, each found letter for letter in `PLAN.md` after P01 and equal to the lead's file; no other `new` quotes him. Labels STATED and MEASURED in G01 and R03 are those of `PLAN.md` line 606. No break found.

## 7. The same file as systems_integrator

`game-plan/GAME-PLAN-systems.md` (MEASURED on base): systems_integrator's 17 edits (SY01 to SY17) have their `old` on lines 73 to 607; plan_record_integrator's 10 on lines 614 to 671, all inside section 14 (lines 610 to 674). No two edits touch the same line. Applied from the two `edits.json` files in either order, every `old` is found once and the two results are byte for byte the same.

## 8. FOR-OTHERS.md

| Line | Taken up by |
|---|---|
| `PLAN.md` line 658, the check "in the working folder only" | ORPHAN: no edit in any of the fifteen `edits.json`. A12 (3): the lead's, at assembly |
| `LEAD-RULINGS.md` line 284 against the task | Answered A12 (1); asks no edit |
| `game-plan/model/check_text_output.txt` is older than the text file (780 keys saved, 782 printed) | ORPHAN: no edit anywhere; it is a saved output, written again when the lead runs `check_text.py` on the merged copy |
| `check_feel.py`, `check_settings.py` exit 1 on a copy without pictures | A note, asks no edit |
| For systems_integrator: no overlap | True, see part 7 |
| Section 14, the two White Hart lines | S09 and S10 (its own, A12 (8)). Base lines 368 and 388: systems_integrator SY16 and SY17 (A13) |
| Root README, the row of `game-plan/` | R05 (its own, A12 (9)) |
| The marker after it is replaced | A12 (10); asks no edit |
