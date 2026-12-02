# CHECK: text_file_integrator (43 edits, 4 files)

By /root/edit_checker_record_text, for Project Planner. Written 10:03 PM MT, Mon Nov 30, 2026 (clock read). Base and a fresh work copy from origin/main at e5c94123 with COMMON.md's command.

Counts: 43 OK, 0 WRONG, 0 DOUBT, 0 MISSED, 2 ORPHAN. Four things for the lead's eye are under "For the lead" at the end; the first is about my own run.

## 1. Script (MEASURED)

- `python3 apply.py --root <work> --check-only`: exit 0. "43 edits in 4 files would be applied"; no file of the copy changed.
- First run: exit 0. `game-plan/GAME-PLAN-text.md` 11 edits, 1116 -> 1133 lines; `game-plan/GAME-PLAN-exact-rules.md` 16, 270 -> 274; `references/ROUND6-screens-run.md` 8, 1624 -> 1624; `references/ROUND6-ENTRIES.json` 8, 20112 -> 20112.
- Second run: exit 0. 0 applied, 43 already in place, "Nothing was changed"; the copy is the same before and after.
- READING.md names no script that must run first; none is needed.
- Every `old` stands once in base; base with the 43 replacements made by me from `edits.json` is byte for byte the work copy (all four files). Two lines carry two edits each of this integrator (exact rules line 59: B03 and B08; line 185: B15 and B16); their `old` strings do not overlap.
- `check_text.py` on spare copies: base exit 1, work exit 1, the same one refusal (`menu.codex.tab_bestiary`, line 528 -> 542). Keys with text 710 -> 727, total 782 -> 799. That is 17 more, not the task's 16: the seventeenth is `menu.save.unreadable` (N3), as READING (e) says.
- `count11.py`: exit 1 on base and on work, output the same (842 entries; it says DISAGREE on both because the copy holds four of the detail files only).
- `ROUND6-ENTRIES.json` still loads as JSON in work; it holds 842 entries before and after. By code, in base and in work alike, each of the four UI86 entries' Pass in line on the page equals the list's three items numbered and joined, and each Test line equals the list's `test`: the page and the list say the same after the edits.
- `style_check.py` and `verify_quotes.py` on the two plan files: exit 0 on base and work.
- Not run: `numbers_check.py` (it stands in the integrator's folder), `balance_model.py`, `check_text_real.py`.

## 2. Every edit

| Edits | Verdict |
|---|---|
| A01, A02, A03, A04, A05, A06, A07, A08, A09, A10, A11 | OK |
| B01, B02, B03, B04, B05, B06, B07, B08, B09, B10, B11, B12, B13, B14, B15, B16 | OK |
| C01, C02, C03, C04, C05, C06, C07, C08 (the page) | OK |
| C09, C10, C11, C12, C13, C14, C15, C16 (the list) | OK, see "For the lead" 3 |

What each was read against:

- A01 to A10, the 16 rows. MEASURED by script against Part A of `dk_compose/list/text_file_edits_r6.md`: all 16 rows are there, each with five cells; key, words, room and fills are letter for letter Part A's; only the status cell differs (`PROPOSAL (LR<n>)`, and `PROPOSAL (LR460 (5))` for `menu.map.enter`, as the task orders), and in A06 the fills cell's `(RULINGS-6 M37)` is `(LR414)` (A4 point 2). Each row stands straight after the row Part A names. STATED, read by me in `RULINGS-6.md`: the keys, words and rooms are those of R23 (line 62), R22 (61), R41 (86), M13 (125), M32 (148), M41 (160), M64 (192), M22 (137), M19 (134), and of TX5 (`RULINGS-7.md` line 11). M37 is LR414.
- A01, A03, A11, the three cells of rows that stood: the lead's words of A4 point 5, letter for letter (MEASURED: each string once in `LEAD-ANSWERS.md`, once in the edit, once in work).
- A05, the row `menu.save.unreadable`: key, sentence and room 312/16/4 are N3's, letter for letter (MEASURED). The status `PROPOSAL of Project Planner, Nov 30, 2026 (read with LR409)` is the form the head of `NEW-SMALL-RULINGS.md` orders. The fills cell and the half sentence added to `menu.save.incompatible` (`Shown when the save is from a newer version (LR409)`) are said to be the words of the lead's mail; that mail is in no file I can read, so letter for letter is STATED by the integrator. Their sense is N3's (two cases, a newer version and a broken save) and they bring in no number, name or source.
- B01, B07, B08, B09, B10, B15 (A4 point 3), B11, B12, B13, B14 (A4 point 4), B16 (A5 point 6): the lead's words, letter for letter (MEASURED, as above). B12 to B14 give the order Import preview, Import entry view, Remap keys, Delete save confirm, Save cannot be read, Progress cannot be saved, as A4 point 4 asks. Every row of the Back table has three cells in work.
- B02 (D6) against R22, B03 (D7) against R25, B04 (F6) against R41, B05 (H7) against rule BN (line 108; M31 is LR408), B06 (the Level-up cards row) against R16 point (4): each uses the ruling's own words and adds no number. The lead read all five (A4 point 7). In B05 "goes when a save succeeds" leaves out rule BN's "or the tab is taken over", rightly: that half belongs to H6's banner.
- C01 to C16 against P8-B1 (`g23/RULING-PART8.md` lines 44 to 46): "lane" in Pass in becomes "wind-up" in all four entries, in both files. The Test's end is the ruling's phrase put on the line that is really there, with the lane's size taken out; 0.22 s and 0.72 s are the ruling's (line 44). A4 point 1 lets the wording stand. Number, way, device and picture count of the four entries are untouched (MEASURED).

## 3. READING.md (a)

- "Already true", each looked up in base `GAME-PLAN-text.md`: line 102 `run.hud.levelups_waiting` (LR335); 107 and 108 the two first-chest lines (LR340); 181 `run.boss.escaped` (LR346); 158 and 159 the two pick prompts and 134 `Held` (LR349); 213 `run.evolve.continue` (LR361); 359 and 360 the banner and `Retry save` (LR365); 259 `run.pause.restart_kept` (LR367); 612 `Save status` and 618 `Saved on this device` (LR460 (1)). All true.
- "Already true" in the exact rules: line 43 C6 "Use visible helper copy" (draft row 17, LR350) and line 167 "Leave or Pause respectively" (draft row 33, LR366). Both true.
- "Leans on, unchanged": D3 line 51 (LR360), G6 line 103 and I7 line 191 (LR365), I5 line 187 (LR370), H6 line 129 (rule BN), H9 line 135 for the old run (LR390). Read; each ruling follows the rule as it stands. My own search of Parts 2 and 3 for "exact rules" gives R16, R17, R22, R25, R27, R32, R33, R37, R41, rule BN, M13 and M64, and the Owed line; every one has its line in (a).
- "Not applied", Parts B and C of the builder's file (28 keys, the two retired keys, the coverage row): sound. TX6 says the rows stay out until the layout passes, and TX4 retires the two keys "in the same edit".
- "The file keeps no count of keys": true; the only count is the script's saved output.
- "No caption change for the marks": I read the lines it lists (109, 110, 117, 118, 407, 573, 593). None names a regular's mark. Sound.
- The rooms of the `run.result.*` rows (LR371, LR372) stay owed: A4 point 6.
- MISSED: none. The task's A, B and C were gone through point by point, and the two Owed lists of `RULINGS-6.md`.

One remark, not a MISSED: D7 (line 59) still says the summary "shows each rank step or transformation, overflow count and gold and a total". R23 (LR356) makes the gold one number with a war chest's line under it. R23 does not cite the exact rules and the two can be read together, so no edit was owed; the lead may want to look at the line once.

## 4. READING.md (b)

Sentences 1 to 7 read against LR349 (5), LR355, LR358, LR374, rule BN, LR349 (4) and LR474 (1). All carry the ruling's sense. In sentence 4 the clause "Next in this rule names that button under either word" is the integrator's own and is needed, since F6 goes on saying Next for a lord's level.

## 5. Later governs

- LR460 over RULINGS-6 key names: A10 does not add `menu.settings.save_status` with the words `Saved in this browser` (M19's slip, TX1); line 612 stays the label. OK.
- LR474 (1) over MW7 for the UI86 moment: C01 to C16. OK.
- A4 over the first wording: B01 is the lead's sentence, not the integrator's first one. OK.

## 6. Style (MEASURED by script over every `new`, then read)

No em dash, no "scrape" or "crawl", no clock time or zone in any `new`, no short name of a ruling file, no pointer of the form file and line number. MEASURED stays in A03's status cell as the lead worded it. The lead's own decision reads `PROPOSAL of Project Planner, Nov 30, 2026` in A05 and B14. No words of Brandon's are quoted. No break found.

## 7. FOR-OTHERS.md

| Line | Taken up by |
|---|---|
| 1. `ENEMIES-rosters.md` line 520, Rime Javelineer | elites_integrator R28 (its own words: "off their sightline"; A16 point 4 lets them stand) |
| 1. line 632, Cinder Acolyte | elites_integrator R35 ("off their aim line") |
| 1. line 746, Will-o'-Wisp | elites_integrator R42 ("as the aim locks") |
| 1. line 860, Choir Cantor | elites_integrator R53 ("their chime-line") |
| 1. line 408, Sun-Cult Archer, "before three lines cross your saddle at once" | ORPHAN: no edit in any of the fifteen `edits.json`. elites_integrator R22 edits line 405 of the same body, not 408. A16 point 4 names four Bestiary entries, not this one |
| 2. `game-plan/model/check_text_output.txt` is stale | ORPHAN: no edit anywhere; written when `check_text.py` runs on the merged copy |
| 3. `SCREENS-run.md` Screen 19, LA7 | run_screens_integrator A30 and A31 (base line 976) |
| 4. The Round 6 review site | A note; asks no edit |
| 5. Lines no ruling names | Its own A01, A03, A06, A11, B01, B07 to B16. `GAME-PLAN-settings.md` line 69: menu_screens_integrator ST15, which writes "while `WORLD MAP` opens the World Map (LR456; Exact Rules I4)" |

## For the lead

1. My run wrote in the integrator's folder. Its `apply.py` writes `edits.json` beside itself on every run, the check-only run too. So my three runs wrote `text_file_integrator/edits.json` again (its time is now 9:58 PM MT). MEASURED: the file equals the list inside `apply.py`, 43 edits, 41,099 bytes as before, and `apply.py` is unchanged since 6:19 PM MT. Nothing else in the folder changed. Anyone who runs this script does the same.
2. A18 (7:04 PM MT, to the sheets plan integrator) says the Change 6 lines of UI86 in `ROUND6-screens-run.md` and `ROUND6-ENTRIES.json` "go into my own sweep". They are already done here, by C01 to C16, in the wording A4 point 1 passed. The sweep file of 9 edits holds none at those places, so nothing collides today. If one is added, its `old` will no longer stand once this script has run.
3. C09 to C16 edit `ROUND6-ENTRIES.json`. A2 point 6 and A16 point 8 say that file "is not edited" (said to two other integrators, of their places). READING (c) 7 asks the lead whether C09 to C16 should come out; I found no answer to it in `LEAD-ANSWERS.md`. I give OK because P8-B1 names "the UI86 entries' Change 6 lines", the task file orders both files changed alike, and A18, the latest word, names both. If the list is to stay whole, the script must be run on 35 edits and the page and the list will then differ in those four entries.
4. N17's sweep edit for this file (LS13: `{charges}`, `{xp}`, the three tool keys) is not in the sweep file of 9. None of A01 to A11 touches those rows, so it can come after.
