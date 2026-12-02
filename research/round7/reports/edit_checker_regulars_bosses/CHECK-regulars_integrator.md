# CHECK of /root/regulars_integrator (67 edits)

By /root/edit_checker_regulars_bosses, for Project Planner. Written 9:59 PM MT, Mon Nov 30, 2026 (clock read with `TZ=America/Boise date`). I changed no plan file and no ruling. Labels: MEASURED (I ran it), STATED (I read it), UNKNOWN.

Counts: OK 67, WRONG 0, DOUBT 0, MISSED 0, ORPHAN 4 (FOR-OTHERS lines 3 in part, 8, 9, 10; three of them ask no plan edit today). Style breaks by the letter of the rule: 2 (HK1, SS1, the word `scrape`, carried from the card).

## One thing I did that I should not have (MEASURED)

Running `apply.py` as the task file says (`python3 apply.py --root <work>`) rewrote `regulars_integrator/edits.json`: the script writes that file beside itself on every real run. Size is unchanged (44,613 bytes), 67 edits, new file time 9:52 PM MT; md5 now `2cf355ec345026b175655275449cb44e`. I had not taken the md5 before, so whether the bytes are the same is UNKNOWN; the list is built from the same script, and `changes.diff` in that folder equals my own `diff -ru base work`. For the next integrator I pass `--write-json` to a path under `/tmp`.

## 1. The script (MEASURED, fresh copies of origin/main at f2bb0971)

| Run | Exit code | Printed |
|---|---|---|
| `--check-only` | 0 | no file changed |
| real run | 0 | `game-plan/ENEMIES-behaviours.md: 65 edits applied; lines 821 -> 841`; `game-plan/ENEMIES-animation.md: 2 edits applied; lines 115 -> 117`; `edits.json written: 67 edits in 2 files.` |
| second run | 0 | 0 edits applied, all already in place; md5 of every file in the work copy the same before and after |

Every `old` stands exactly once in base. READING.md names no script that must run first.

## 2. Every edit

| Verdict | Edit ids |
|---|---|
| OK (67) | H1, A1, LK1, A2, K1, K3, K2, R1, R2, T1, T2, T3, T4, HK1, HK2, CI1, CI2, SS1, SS2, SB1, SB2, SB3, X3, FS1, FS2, AG1, AG2, AG3, SN1, SN2, BK1, X1, X2, L1, G1, B1, W3, SH1, SH2, G2, G3, GF1, GF2, GF3, GF4, GF5, F1, N1, C1, GL1, GL2, GL3, GL4, GL5, GL6, GL7, GL8, GL9, D5, HK3, BK2, GF6, GL10, D12, D14, AN1, AN2 |
| WRONG (0) | none |
| DOUBT (0) | none |

What the OK rests on:

- H1: his message of Nov 30 stands letter for letter (MEASURED: the whole string `m45` of `his_words_nov30.json` is inside `new`), with the date and `2:17 PM MT`, the form of `RULING-MARKS-WHO.md` line 7.
- A1: LR467 (1) points 1 to 5, (2), (3), LR333 points 2 and 3. The five HIS pieces in it are each a piece of `m45` (MEASURED). A14 item 1 is in it letter for letter.
- The thirteen strings of LEAD-ANSWERS A14 items 1 to 12 (item 9 has two) each stand letter for letter in one edit (MEASURED): A1, K1, K3, LK1, HK3, BK2, GF6, GL10, D12, D14, T4, F1, AN2.
- K1 is LR471 (10) point 3 letter for letter; W3 is LR471 (12) point 2; N1 is LR471 (12) point 3; GF1 is LR471 (9) point 2; FS2 and SH2 are the checker's sentences (`gap_recheck/behaviours/REPORT.md` lines 47 and 65); C1 is LR467 (9) point by point.
- C1 point 7 adds in brackets `(LR477 (1): bolt_lit_surround_L 0.025 L, 2 px at 80 px per L)`. Those figures are not in LR467 (9); they are in `RULING-PART8.md` lines 157 and 159 (P8-E1), and READING.md (b) says the bracket is the integrator's. OK.
- F1: the caption equals `run.teach.first_boss` in base `GAME-PLAN-text.md` line 109 letter for letter. The level 3 sentence is A14 item 11; it agrees with the First meetings table in base (Charger in lands 1, 4, 5, 6, 8; Splitter in 2, 3, 7; Flier in level 4 everywhere), STATED from the table.
- X1, X2, X3 are beyond the list of LR467 (8); A14 lets them stand.
- G3 cites LR467 (1) point 3 for "no ground lane". That is the ruling's own sentence for Screen 19 (P8-B1: "A regular carrier has no ground lane (MW1.3)"). "from this beat" became "from that tell's first frame"; READING.md (b) says so.

## 3. READING.md (a)

Already true or not applied, each checked in base:

- LR471 (12) points 4, 5, 6 "no change": right, the ruling says so for each (STATED, `RULING-WIDTHS.md` WD12).
- LR471 (5) and (13) point 1 "quote only": right; (13) point 10 is carried in K2.
- "Back Kick's answer names no mark": right (work line 499).
- "No `EscapeGap` beside 1.25": right. MEASURED on the work copy: `EscapeGap` stands on lines 39 (twice), 519 and 605 only, never beside 1.25.
- The list of 1.25 and 1.5 values that remain: complete. MEASURED: the 26 lines of the work copy that hold 1.25, 1.5 or 1.50 are the 26 lines READING.md lists, and none is a way-out width.
- The 25 rows: every line number READING.md gives holds the card or row it names (MEASURED, all 42 lines read).
- `WarningBudget` table and the LA5 pale-snow line untouched: right. MEASURED: base lines 713 to 726 equal work lines 721 to 734.
- The eight regular Tell lines, their rider answers and glance rows all read "no ground mark for a regular"; the cards that keep "fan", "lane" or "box" in a rider answer (work lines 98, 109, 147, 158, 185, 196, 222, 233, 260, 335) are elite or giant cards, which keep their marks.

MISSED: none found. One place I looked at and do not count: `ENEMIES-animation.md` section 8 (base line 93), "The part of the lane behind the leading body is cleared as it passes". A regular's Cut-in travels with no lane now, so there is nothing to clear; the sentence is not made false, and AN2 already says the lane of preview line 6 does not apply to such a clip.

## 4. READING.md (b), the integrator's own sentences

All OK. Each carries its ruling and adds no number:

- H1's closing sentence; A1 (short form, the bracketed reaches of LR467 (1) point 3 left out; `2.0 L` where the ruling writes `2.0`); K2's two joined sentences (LR458 point 2, LR471 (13) point 10); R1; R2; T1 to T3 first cells.
- The Tell form and GF2; the label "an elite, a giant, a boss or a lord" is LR473's widening of LR467 (8), later governs.
- Rider answers HK2, CI2, SS2, SB2, AG3, SN2, GF4, GF5: each names a wind-up key the card already has (W1 halts, W3 crouch, W2 rocks back, W3 aiming pose, W3 pale sac, W3 halves drawn back, the Cantor squaring up). AG3's "marked patch" is the puddle's ring, which stays.
- The pointer sentence (SB3, FS1, AG2, SH1, GF3): no size given, as the task asks.
- G3 (see above), B1 (LR333 point 9), F1's label and place, C1's heading and place, GL4, GL5, GL9, X1 to X3, AN1, AN2.

## 5. Later governs

Held. 1.25 L and 0.31 L (LR333 point 12) are written nowhere as today's values; LR458 and LR471 widths are used. LR473's wider label is used in all eight Mark lines, R1, T1 to T3, X3, GL4. Where LEAD-ANSWERS A14 differs from the first wording (the Splitter in level 3, the 1 L rule, the clear disk) the edit follows A14.

## 6. Style in every `new`

- Em dash: none (MEASURED). `crawl`: none.
- `scrape`: in HK1 ("metal scrape") and SS1 ("plate scrape"). Both are the card's own sound words, the same in `old`; the ruling says keep the sound. By the letter of the rule these are two breaks; the integrator did not bring the word in.
- Times: one, `2:17 PM MT` (H1). Labels: PROPOSAL appears twice new (A1, C1), both as `PROPOSAL of Project Planner`. HIS is used only on his words or on the lead's own wording (D5, D12, D14).
- His words: letter for letter with their date (MEASURED, section 2).

## 7. FOR-OTHERS.md, line by line (MEASURED: searched the `edits.json` of the thirteen other integrators and `lead_sweep/edits.json`)

| Line | Place | Who took it |
|---|---|---|
| 1 | `PLAN.md`, his words of Nov 30 | plan_record_integrator P01 (holds `m45` whole; also S01). The line writes `game-plan/PLAN.md`; the file is `PLAN.md` at the top. |
| 2 | `BALANCE-feel.md`, `mark_paint_outset_L` and the shot settings | feel_integrator F04, F12 (the setting), F06, F12 (the shot settings) |
| 3 | `GAME-PLAN-settings.md` | mark_settings_integrator E04 (both names, points to Show the area first) |
| 3 | `BALANCE.md` | ORPHAN. No edit in `BALANCE.md` names `regular_mark_min_travel_L` or `ground_mark_for_regular`. The line asks it only of a mirror; `BALANCE.md` mirrors other settings of this round (feel_integrator B05, B07), not this one. |
| 4 | `SCREENS-run.md`, Screen 19, LA7 | run_screens_integrator A30, A31 |
| 5 | `boss-cards/LA8-dawnreach-terrace.md` line 246 | land_cards_integrator_b LB39 |
| 6 | `ENEMIES-elites.md` E 111, E 143, E 243, E 254 | elites_integrator E06, E08, E14, E15 |
| 7 | `ENEMIES-bosses.md` B 144 | boss_kit_integrator BK01 |
| 8 | `GAME-PLAN-text.md` line 109 | ORPHAN, and nothing is owed today: no edit changes the caption, and no plan file in base and no edit repeats "Sapper, then Charger or Splitter" (MEASURED). |
| 9 | `LEAD-RULINGS.md` and the rulings' line numbers | ORPHAN: no `edits.json` touches `LEAD-RULINGS.md`. It is a note to the lead, not a plan edit. |
| 10 | The reference chat's pictures | ORPHAN: not a plan file. |
