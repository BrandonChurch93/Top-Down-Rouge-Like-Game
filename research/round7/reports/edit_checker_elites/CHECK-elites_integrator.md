# CHECK: elites_integrator (123 edits)

By edit_checker_elites, for Project Planner. Written Nov 30, 2026, 9:59 PM MT (clock read with `TZ=America/Boise date`). Labels: MEASURED is what I ran, STATED is what I read, UNKNOWN is what I could not tell. I changed nothing in the plan and wrote no edit.

Files checked: `game-plan/ENEMIES-elites.md` (E01 to E68) and `game-plan/ENEMIES-rosters.md` (R01 to R55). "E 300" means line 300 of the elites file in base; "R 36" means line 36 of the rosters file in base.

Counts: OK 123, WRONG 0, DOUBT 0, MISSED 0, ORPHAN 5 (all five ruled by A16 point 8 and held in `lead/FIXES-FILE-NOTES.md`).

## One thing I did by mistake (told first)

- MEASURED: the plain run of `apply.py` writes `edits.json` and `EDITS.md` beside the script. My run, started from the integrator's folder, wrote those two files there again (their file time is now 9:51 PM MT, Nov 30).
- MEASURED: the content did not change. A copy of the script run from `/tmp` makes both files again, and the checksums match the files in the integrator's folder (`edits.json` 7637437a..., `EDITS.md` f2482a8c...); sizes are as before my run (90047 and 36888 bytes).
- I wrote nothing else outside my own folder and `/tmp/edit_checker_elites/`.

## 1. The script (MEASURED)

| Run | Exit code | What it printed last |
|---|---|---|
| `--check-only` on a fresh copy | 0 | "check only: no file was changed; 123 of 123 edits would be applied" (both files byte for byte as base afterwards) |
| Plain run | 0 | "123 of 123 edits applied in 2 files." Elites 640 lines to 641; rosters 989 to 989 |
| Second run | 0 | "Second run: nothing changed. All 123 edits are in place." (checksums unchanged) |

- Run twice in this session, the second time from a copy of the script on a copy of the two files only; same three codes and the same two result files.
- READING.md names no other script that must run first.
- My own `diff -ru base work` has the same added and removed lines as the integrator's `changes.diff`.
- Every `old` is found exactly once in base, at the line the edit states.
- Every number in a `new` stands in its `old` or in the rulings read (LR471 (13), the checker's report lines 89 to 203, LR467, LR458, P8-A6, A16): 0 left over.

## 2. Every edit

| Edits | Verdict | Carried from |
|---|---|---|
| E01 | OK | LR471 (13) point 13, the sentence of meaning at E 17, letter for letter |
| E02 to E05, E07, E10, E16, E17, E19, E20, E22, E32 to E34, E37, E43, E45, E49, E51, E52, E63 to E65 | OK | LR471 (13) point 13, the plain swaps of the report's list 2 (`EscapeGap` 1.25 L to 2.1 L) |
| E06, E08 | OK | point 10 (slow patches, E 111 and E 143), letter for letter |
| E09 | OK | point 9 (trail spot 1.80 L to 1.50 L, E 177) |
| E11 | OK | point 8 ("90 degrees left and right of rider bearing") with the plain swap in the same clause |
| E12 to E15 | OK | point 11 (E 218, 224, 243, 254), the report's words |
| E18 | OK | point 12 ("(0.20 L disks, as the side pair)") |
| E21 | OK | point 5, the report's P5 words (E 312) |
| E23, E25 to E30, E53, E54, E57, E60 | OK | point 1 (fan at 45 degrees, 180 in all), letter for letter |
| E24 | OK | not named by the ruling; stands by A16 ("All 119 edits stand, E24 among them"); its bearings are point 1's |
| E31 | OK | point 6 (E 384), letter for letter |
| E35, E36, E38 to E42, E55, E58, E61, E62 | OK | point 3, the report's P3 words (hollow 2.10 L, band 2.10 to 3.10 L) |
| E44 | OK | point 7 (E 472), letter for letter |
| E46 to E48, E56, E59 | OK | point 2 (archway 44 degrees, rays at 22 and 34, trigger from 3.20 L) |
| E50 | OK | point 4, P4 (E 524), letter for letter |
| E66, E67 | OK | A16 point 1, letter for letter (E 300 and E 599) |
| E68 | OK | A16 point 2, letter for letter (new bullet after E 623) |
| R01 | OK | LR467 (1) points 1 to 4, (2), (3); the list names the lord (P8-A6); his two pieces of words stand by A16 point 7 |
| R02, R07, R13, R19, R24, R31, R38, R48 | OK | LR467 (1) point 3, Hook 0.75 L: "crimson" out, "no ground mark for a regular, the wind-up is the warning" in |
| R03, R08, R14, R20, R25, R32, R39, R49 | OK | point 3, Cut-in 1.50 L; the pointer `FX6-2` goes out (A16 point 6) |
| R04, R09, R15, R21, R26, R33, R40, R50 | OK | point 3, Shield Shove 0.90 L |
| R11, R17, R23, R29, R36, R43, R54 | OK | point 3, Shell Snap 0.80 L; the old mark words sit behind the elite's numbers (LR467 (8); A16 point 6) |
| R06, R12, R18, R44 | OK | point 3, Back Kick |
| R05, R10, R16, R22, R27, R34, R41, R51 | OK | LR467 (1) point 4, the eight shooters: the Bolt line leaves the Wind-up; "seen in flight with its dark edge and ground shadow" is the ruling's wording |
| R28, R35, R42, R53 | OK | point 4, the four Bestiary entries; no citation by A16 point 4 |
| R30 | OK | LR471 (13) point 1, R 585, letter for letter |
| R37 | OK | LR467 (8), Fae Glamour ("authored attack"; "the parent's full wind-up after the step, with a mark only where LR467 (1) gives one") |
| R45 | OK | LR471 (13) point 3, R 803 |
| R46 | OK | LR471 (13) point 2, R 811, letter for letter |
| R47, R52 | OK | LR467 (1) point 4 and the table row LA8 ("no line for the Cantor's bolt") |
| R55 | OK | A16 point 3, letter for letter (R 36) |

MEASURED by script for E01 to E68: every run of words an edit puts in, with the citation set aside, stands word for word in LR471 (13), the checker's report (lines 89 to 203) or A16. The R edits were read one by one against LR467 and A16.

WRONG: none. DOUBT: none.

## 3. READING.md (a)

MISSED: none found.

`already true in the plan` lines:

- P8-A6, "No line of E or R lists 'an elite, a giant or a boss'": TRUE (MEASURED: searched both base files for that list and its near forms; no hit). R01 carries the four-part list with the lord.

`not applied` and "stands" lines, each opened in base:

- R 30; R 85, 317, 549, 669, 775, 897 (Banner, "no red ground mark"); R 77, 189, 301, 413, 525, 637, 751, 865 (Lit Fuse ring); R 93, 421, 533, 645, 873, 874, 876 (Ram lane); R 101, 213, 325, 445, 557, 677, 783, 905 (Dive ring); R 221, 333, 453, 565 (Erupt strip); R 109, 110 (Crow Sweep); R 767, 768, 770 (Fairy-ring Raise); R 146, 158, 182, 198 (Briar Snags); R 258, 278, 294, 302 (bile and acid puddle); R 370, 390, 398, 422 (Sand Ridges); R 482, 502, 518, 526 (Shatter Shards); R 594, 614, 622, 646 (Cinder Fall); R 822: each line says what READING.md says it does (MEASURED), and LR467 (1) points 2 and 5 and MW4 keep each of them. Reasons sound.
- R 115, 227, 339, 789, "warned rear Back Kick": sound. LR467 (2) makes the wind-up the warning, so "warned" stays true; the word names no ground mark.
- R 728, 744, 760 (Glamour twists): sound. They say "full Cut-in tell", "full Bolt tell", "full Shell Snap tell" and "zero mark"; none says "marked attack".
- R 408: stands by A16 point 5.
- Elites file, E 17, E 77, E 636: sound. MEASURED: the only regular card named in the elites file is at E 77 (Kennel Call hounds, Cut-in), with no mark words. Small slip in READING.md: it also names E 14, which is an empty line in base; nothing rests on it.
- E 389 stands by LR471 (13) point 6. Point 14 asks for no change.
- E 439, "before his first marked attack" (Huntsman's Glamour): the reason is sound in fact (he is an elite, every attack of his is marked). One word for the lead: LR467 (8) names this very phrase for the Fae Glamour wording, and the card at `ENEMIES-behaviours.md` 587 now reads "first authored attack" (regulars_integrator G2), so the two files use different words for the same trigger. A16 read READING.md whole and left it. I do not count it MISSED; the lead's word would settle whether the elites file should match.

Search of the work copy for leftovers (MEASURED):

- Rosters: all 43 Attack lines of Swarmer, Pack Flanker, Heavy Shieldbearer, Skirmisher, Splitter and Plunderer are changed; none keeps a ground mark for a regular. No "Bolt line" is left. "crimson" on those cards is left only on painted things (arrow tips, tunics) and in the elite clause of Shell Snap.
- Rosters: no old elite value left (the only "120-degree" is R 925, the Chime Caller notch, which stands).
- Elites: no `EscapeGap` beside 1.25; "1.25" only as "1.25 s" (E 218, 220, 573); the other old values left are the ones READING.md (c) lists, each with a sound reason.
- LR458's two named lines: E 23 now reads `EscapeGap` 2.1 L with its citation; E 451 gives the 2.10 L hollow.

Not ruled, for the lead (not MISSED): the Judicator's lesson lines E 501 and E 605 and his rider answer E 513 still say to sidestep into a diagonal quadrant and give no 1.95 L, while E 524 now does. Point 4 says "Nothing else moves", so they were rightly left. It is the same kind of gap A16 point 1 closed for the Jarl's lesson.

## 4. READING.md (b), the integrator's own sentences

All OK against the ruling's sense:

- R01: OK. Points 1 and 2 in short form, points 3 and 4, the wind-up as the warning, the floors kept. "shows the reserved FX6 enemy danger mark" is the old line's own verb.
- Hook, Cut-in, Shield Shove (8 each): OK. Reach, tell and damage class as before (LR467 (3): only the paint changes).
- Shell Snap (7): OK. The elite keeps its mark; the clause names the elite only, which is what the old line named.
- Back Kick (4): OK.
- Shots (8): OK. "along the locked aim" follows LR467 (2) ("the aim stays locked from its first frame"). R51's "locked cardinal ray" adds the word "ray" for the Cantor's cardinal bearing; no number or name is new.
- R37, R47, R52: OK.
- Bestiary R28, R35, R42, R53: OK (A16 point 4).
- E24: OK (A16).
- E66, E67, E68, R55: the lead's words, compared letter for letter with `LEAD-ANSWERS.md` lines 207 to 209: same.

## 5. Later governs

- LR458 and LR471 over the older 1.25 L: every `EscapeGap` in the elites file reads 2.1 L or names the widths (MEASURED).
- P8-A6 (LR473) over LR467's shorter lists: R01 writes "an elite (scheduled or named), a giant, a boss or a lord".
- A16 over the ruling's first wording: E24, E66, E67, E68, R55, the Bestiary entries, the Cut-in pointer and the Shell Snap clause all follow A16 and are cited above.
- No edit carries an earlier ruling where a later one governs.

## 6. Style in every `new` (MEASURED by script over `edits.json`, then read)

- Em dash: none. The words scrape and crawl: none in any `new`.
- Times: one, "2:15 PM MT, Nov 30, 2026" (R01), in Mountain Time.
- Labels: unchanged in every edit but E68, which adds UNKNOWN in the lead's own words (A16 point 2).
- Brandon's words: R01 quotes "just a swing in front of them" and "aren't projectiles either" with their date. Both are letter for letter in `his_words_nov30.json` (m45) and in the ruling. The date form "his words of about 2:15 PM MT, Nov 30, 2026" is the heading the plan record gives that message (plan_record_integrator P01).
- Citations: every changed line carries its LR number and point, except the four Bestiary entries (A16 point 4). Nine edits have no citation inside their own `new` (E18, E25, E26, E29, E42, E53, E59, E64, E65); each sits on a line that carries one through a neighbouring edit (MEASURED on the work copy).
- "PROPOSAL of Project Planner": no `new` adds or drops the word PROPOSAL, and each changed sentence cites its ruling. Both files say at line 3 of base that what is not Brandon's own words is Project Planner's PROPOSAL.
- STATED by the integrator, not run by me: `verify_quotes.py` ends 1 on the work copy until `PLAN.md` holds his message (A16 point 7 gives that check to the lead on the merged copy).

## 7. FOR-OTHERS.md

Searched: the `edits.json` of the thirteen other integrators and `lead/integrate2/lead_sweep/edits.json` (MEASURED).

| Line in FOR-OTHERS.md | Who took it up |
|---|---|
| `references/ROUND6-ENTRIES.json` 13210 (Crystal Hail Fan plate) | ORPHAN. No edit anywhere. Ruled by A16 point 8 (the file is not edited); held in `lead/FIXES-FILE-NOTES.md` line 7 |
| same file, 19280 (Staggered Twin-Wave plate) | ORPHAN, same ruling; fixes notes line 8 |
| same file, 13342 (Armillary Ring-Volley overlay) | ORPHAN, same ruling; fixes notes line 9 |
| same file, 19390 (Closing Rim Echo plate) | ORPHAN, same ruling; fixes notes line 10 |
| Any Huntsman Chain-Snare strip at the 1.80 L hollow | ORPHAN, same ruling; fixes notes line 11 |
| `PLAN.md`, his words of about 2:15 PM MT | plan_record_integrator P01 (both quoted pieces are in its `new`) |
| `ENEMIES-behaviours.md` 38, "Keep a way out" | regulars_integrator K1 (2.1 L, 1.63 L, 1.16 L) with K2 |
| `ENEMIES-behaviours.md` 554, Sand Ridges | regulars_integrator W3 (1.63 L and 1.16 L) |
| `ENEMIES-behaviours.md` 598 | regulars_integrator GF1 |
| `ENEMIES-behaviours.md` 667 | Asks no change ("stands"); no edit, none needed |
| Briar Snags card, slow patch as a solid | regulars_integrator K2 (at line 38, LR471 (13) point 10) |
| `ENEMIES-behaviours.md` 587, Fae Glamour | regulars_integrator G2 ("first authored attack (LR467 (8))") |
| `BALANCE-feel.md` 189 | feel_integrator F05 |
| `BALANCE-feel.md` 308 | feel_integrator F08 |
| `references/SHEETS-PLAN.md` rows | Asks no words; no edit, none needed |

Note: text_file_integrator edits `references/ROUND6-ENTRIES.json` at other entries (C09 to C16), none of them at the five places above.
