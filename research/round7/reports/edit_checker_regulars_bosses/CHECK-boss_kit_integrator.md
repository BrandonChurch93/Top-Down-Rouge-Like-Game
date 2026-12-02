# CHECK of /root/boss_kit_integrator (24 edits)

By /root/edit_checker_regulars_bosses, for Project Planner. Written 10:05 PM MT, Mon Nov 30, 2026 (clock read with `TZ=America/Boise date`). I changed no plan file, no ruling and nothing in the integrator's folder. Labels: MEASURED (I ran it), STATED (I read it), UNKNOWN.

Counts: OK 24, WRONG 0, DOUBT 0, MISSED 0, ORPHAN 10 (the ten lines of FOR-OTHERS section 1; under LEAD-ANSWERS A2 point 6 no plan edit is meant for them, they are owed by the lead to the fixes file). Style breaks: 0.

Two things for the lead that are not counted above, both in section 7:

- FOR-OTHERS section 1 leaves out one place of the same kind: `references/ROUND6-ENTRIES.json` line 17253 (sheet AT164, `test`), "each gap >=1.6 L at rider distance" (MEASURED).
- I found no fixes file in `lead/integrate2/` that holds the places of section 1 yet (MEASURED by listing that folder; I did not search further).

## 1. The script (MEASURED, fresh copies of origin/main at f2bb0971)

To keep the integrator's folder untouched I ran a copy of its `apply.py` from `/tmp/edit_checker_regulars_bosses/bk_run/` (the script writes `edits.json` beside itself). The md5 of all 8 files in the integrator's folder is the same before and after my runs. The `edits.json` my copy wrote has the same md5 as the integrator's (`18910394dac93aa237cb25f78e23c160`).

| Run | Exit code | Printed |
|---|---|---|
| `--check-only` on a fresh `work` | 0 | "24 edits WOULD be applied ... lines 1277 before, 1277 after"; the work copy is unchanged after it |
| real run | 0 | "game-plan/ENEMIES-bosses.md: 24 edits applied; lines 1277 before, 1277 after", "Done: 24 edits in 1 file(s)." |
| second run | 0 | "0 edits applied, all 24 already in place"; the work copy is unchanged by it |

- My own `diff -ru base work` has the same body as the integrator's `changes.diff`.
- Every `old` stands exactly once in base, at the line the edit names. One file is touched: `game-plan/ENEMIES-bosses.md` ("B").

## 2. Every edit

| Edits | Verdict |
|---|---|
| BK01, BK02, BK03, BK04, BK05, BK06, BK07, BK08, BK09, BK10, BK11, BK12, BK13, BK14, BK15, BK16, BK17, BK18, BK19, BK20, BK21, BK22, BK23, BK24 | OK |
| none | WRONG |
| none | DOUBT |

Base lines: BK01, BK02 (B 144); BK03, BK04 (280); BK05 (320); BK06, BK07 (349); BK08 (353); BK09 (397); BK10 (401); BK11 (465); BK12 (470); BK13 (522); BK14 (557); BK15 (568); BK16 (572); BK17 (659); BK18 (693); BK19 (831); BK20 (733); BK21 (1205); BK22 (1228); BK23 (110); BK24 (128).

What each OK rests on:

- MEASURED by code, letter for letter with `g23/RULING-WIDTHS.md` once the added citation is taken out: BK02, BK03, BK04, BK05, BK06 (LR471 (4)), BK07, BK08, BK09, BK10, BK13 (LR471 (5)), BK16, BK17, BK21, BK22, and the first two sentences of BK01 (LR471 (10) point 1).
- STATED, read by eye as the ruling's own words: BK12 (LR471 (6) point 4, with the ruling's "about 2.8 L"), BK14 (LR471 (7) point 3, "a line 6.0 L long"), BK15 ("each 0.25 L wide", LR471 (3) point 2), BK18 and BK19 ("dash in past the fan", LR471 (3) point 5), BK20 ("with the gap fixed", LR471 (4)).
- BK01, third sentence: LR333 point 8's two sentences joined by a semicolon, nothing added (compared with `g23/RULING.md` point 8). Stands by A2 point 5.
- BK11: the integrator's sentence, built from LR471 (6) point 4 and LR471 (2) point 2's words; `mark_state` = `preview` is the ruling's name. Stands by A2 point 5.
- BK23: MEASURED equal to the sentence of A2 point 3, letter for letter. BK24: MEASURED equal to the old line plus the sentence of A2 point 2, letter for letter.
- Numbers: the integrator's `numbers_check.txt` says 59 numbers, none left over (STATED). By my reading every number in a `new` is in its `old` or in the ruling: 2.1 L, 1.63 L, 1.16 L, 4.17 L, 3.6 L, 1.83 L, 1.49 L, 2.2 L, 2.8 L, 6.0 L, 0.25 L, 2.5, 0.5 L. No number is a sum of the integrator's own, so no sum had to be checked.

## 3. READING.md (a)

"Already true in the plan", each checked (MEASURED on base and on the work copy):

- LR458 point 4, the reach rule of B 144: true; BK01 and BK02 change only the width words, the reach words (tell less 0.3 s at 4.0 L/s) stand.
- LR471 (10) point 2, B 165 stands: true, B 165 names `boss_safe_gap_L` with no value.
- LR467 (1) point 1 and (5), bosses keep every mark: true; no edit takes a mark off a card.
- LR474 (8) point 8, a boss's shot keeps its line: true (B 315 five Bolt lines, B 349 ten Bolt lines).
- LR473, "Nothing to change. B has no such list": true; I searched B for "elite, a giant" and "giant or a boss" and found none.
- LR471 (14) point 5, the list of what remains: complete. `boss_safe_gap_L` stands three times (B 144 with 2.1 L, B 144 in the list of tests, B 165), none beside 1.5. "1.25" stands nowhere. The 1.5 lengths left are B 235 (a body size), B 397 (a ring radius) and B 513 (a step back); every other 1.5 is a time or "1.5 times".

"Not mine" lines (Beh 255, Beh 571, LA3 60, LA1 67 and 240, `BALANCE.md` 1079, the land cards, the note on LR105): right, none is in B.

Lines the ruling names only to point at them (165, 284, 304, 306, 308, 333, 364, 436, 444, 477, 479): read, none is asked to change. One small slip: B 315 is also named ("B 315 to 320", LR471 (3)) and is not in that list; it is a pointer too and needs no edit.

The count of "B <number>" per part of LR471 is right (MEASURED: (1) 1, (3) 13, (4) 13, (5) 8, (6) 9, (7) 2, (8) 1, (9) 2, (10) 2, (13) 1).

MISSED: none. Hunted for (MEASURED on the work copy): "two gaps", "both gaps", "two empty", "line of march", "dash through", "weave", "near edge", "2 L wide"; none is left in B. "1.6 L" is left four times (B 153, 235, 260, 1250), each a body or lane size, none the wall's gap. Every "safe" left (B 145, 470, 659, 1206, 1220, 1225, 1277) names something other than the strip against a boss; B 1206 stands by A2 point 1; B 470 is the ruling's own word. B 822 "four 40 degree gaps" is the Titan's land override, which LR471 (9) point 5 passes. B 17 stands by A2 point 4.

## 4. READING.md (b), the integrator's own sentences

1. BK01, "Which shape a test uses (LR333 point 8): ...": OK. The two sentences of point 8 joined, nothing added. A2 point 5.
2. BK11, "The second lane is a preview until its own fill starts ...": OK. Each part is in LR471 (6) point 4 or (2) point 2. A2 point 5.
3. BK15, the place of "each 0.25 L wide": OK. The words are the ruling's; the place matches card M1 (B 315). A2 point 5.
4. BK18, BK19: OK. "(PROPOSAL, card sets it; ...)" is kept from the old line with the citation added inside the bracket; "Keeps (reworded under LR471 (3) point 5)" follows the form of its neighbours. B 831 has eight words (counted). A2 point 5.
5. Citations: OK. BK02 and BK07 carry none of their own; their bullets cite LR471 (10) and LR471 (4) already (MEASURED on the work copy).

(b2), the lead's sentences: BK23 and BK24 match A2 points 3 and 2 letter for letter (MEASURED).

(c) point 6: the new B 522 leaves out "If that fails too ... swapped as B 144 says" and "at lock". The ruling's own New words for B 522 and B 349 leave them out too. OK.

## 5. Later governs

No edit carries an earlier ruling against a later one. B 144 takes LR471 (10) point 1's words, which overtake LR333 point 12 and carry LR458's widths; LR333 point 8 is kept and nothing later changes it. BK23 and BK24 follow the lead's answers, which are later than the rulings.

## 6. Style in every `new` (MEASURED by code, then read)

No break. No em dash or en dash, no "scrape", no "crawl", no clock time, no quoted words of Brandon's. The count of each label (MEASURED, STATED, UNKNOWN, PROPOSAL) is the same in `new` as in `old` for all 24. The one PROPOSAL (BK18) is the card's own bracket, kept as it stood; it is not a new decision of the lead's.

## 7. FOR-OTHERS.md, line by line (MEASURED: searched the `edits.json` of the thirteen other integrators and `lead_sweep/edits.json`)

Section 1, `references/ROUND6-ENTRIES.json`. The only edits in that file are text_file_integrator C09 to C16, at base lines 5861 to 6437 (the UI54 entries); none is at a place below. A2 point 6 says the file is not edited and these places go into the fixes file, owed by the lead. Every line number below holds the quoted words in base (MEASURED), with one small difference noted.

| Line of FOR-OTHERS | Places (base lines) | Who took it |
|---|---|---|
| W4 `change` | 12194, 16824, 17123, 17352, 17557, 17824, 18176, 18458 | ORPHAN (A2 point 6: no edit; lead's fixes file) |
| W4 `test` | 12196, 16826, 17125, 17354, 17559, 17826, 18178, 18460 | ORPHAN (same) |
| M4 line 12032 | 12032 | ORPHAN (same) |
| M4 line 16977 | 16977 | ORPHAN (same) |
| M4 line 17003 (stands) | 17003 | ORPHAN (same; asks no change) |
| M4 line 17251 | 17251 | ORPHAN (same) |
| M4 lines 17665, 17961 | 17665, 17961 | ORPHAN (same) |
| M4 line 16677 | 16677 | ORPHAN (same) |
| M4 line 17458 | 17458 | ORPHAN (same) |
| M4 lines 12034, 17964, 18354 (stand) | 12034, 17964, 18354 | ORPHAN (same; asks no change) |

- That is 27 places in 15 picture entries. Line 18354 reads "10 Bolt lines and 2 empty slots", not "10 lines and 2 empty slots" as quoted; the place is right.
- Left out of the list: line 17253 (AT164, `test`): "Count 10 occupied, 2 empty of 12 evenly spaced slots over 120 degrees; each line is 0.25 L and each gap >=1.6 L at rider distance." It is the same M4 card with the old 1.6 L and "each gap". It belongs in the fixes file with the others.
- The integrator's sum "202 px" (2.1 x 96.4 px per L = 202.4): right; 96.4 px per L is the phone's figure in `BALANCE-feel.md` lines 59, 60.

Section 2, `game-plan/BALANCE.md` (for the feel integrator's cross-check). Each name and value B now writes has its row in feel_integrator's edits:

| Name in B | Value in B | Taken by |
|---|---|---|
| `boss_safe_gap_L`, `way_out_solid_L`, `way_out_clear_L` | 2.1, 1.63, 1.16 | feel_integrator B07, same values |
| `marksman.wall.gap_L`, `marksman.wall.gap_lines_over`, `marksman.wall.gap_fit_min_range_L` | 2.1, 2, 2.5 | feel_integrator B08 (120, 12, 2.1, 2, 2.5) |
| `warlord.muster.gap_offset_L` | 2.5 | feel_integrator B04 (and named in B10) |
| `runner.caltrop.spacing_L` | 1.2 | feel_integrator B06 |
| `mark_state` | `preview` | feel_integrator B05 (`live` or `preview`) |

Section 3, pointers into B. No line of B is added or removed, so every line number holds (MEASURED, 1277 before and after). The LA7 166 sentence is land_cards_integrator_b LB29; it does not write "B 128" but "the soft shove of the bosses file's section 1, No instant kills", which is where B 128 stands (MEASURED: B 128 is under "### No instant kills" in section 1). A9 point 3 of LEAD-ANSWERS lets LB29 stand as worded. Nothing is orphaned here.
