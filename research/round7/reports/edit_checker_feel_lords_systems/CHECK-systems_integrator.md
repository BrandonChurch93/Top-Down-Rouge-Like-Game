# CHECK of systems_integrator (17 edits)

By `/root/edit_checker_feel_lords_systems`, Nov 30, 2026, 10:07 PM Mountain Time. I changed nothing. MEASURED = I ran it; STATED = I read it.

Counts: OK 17, WRONG 0, DOUBT 0, MISSED 0, ORPHAN 0.

## 1. Script (MEASURED, on a fresh `work` copy of `base`, from my own copy of `apply.py`)

| Run | Exit code | What it printed |
|---|---|---|
| `apply.py --root <work> --check-only` | 0 | 17 edits would be applied, lines 737 before, 737 after; catalogue 0. The copy was unchanged after it. |
| `apply.py --root <work>` | 0 | 17 edits applied; only `game-plan/GAME-PLAN-systems.md` changed; catalogue `0 edits applied`; `edits.json written: 17 edits.` |
| second run | 0 | `0 edits applied (17 already in place)`, nothing changed. |

The `edits.json` my run wrote is byte for byte the integrator's. READING.md names no script that must run first. plan_record_integrator's script works on the same file (section 14, lines 610 to 674): MEASURED, each of its ten `old` strings (S01 to S10) is found once in `base` and once still in my `work` after the 17 edits, so the two do not cross.

## 2. Every edit (all in `game-plan/GAME-PLAN-systems.md`; line numbers are `base`'s)

| Edit ids | Verdict | Held against |
|---|---|---|
| SY01 (l.73), SY03 (l.393), SY08 (l.562) | OK | `RULINGS-6.md` line 86, R41 (LR374): `CONTINUE` on every lord's level; the first defeat plays the mount reveal; the four buttons stay. |
| SY02 (l.249), SY06 (l.538), SY11 (l.592) | OK | `RULINGS-6.md` line 52, R16 (4) (LR349): inside the pick step Back "does what the step's `Cancel` does and nothing else". |
| SY04 (l.397) | OK | line 192, M64 (LR441): "a locked one its lock line" in the detail area. |
| SY05 (l.428) | OK | `RULINGS-7.md` line 11, TX5 (LR460 (5)): `ENTER` in the land tip "opens the Land view"; line 156, M37 (LR414): the land tip is the detail area. "opens its land tip" is `SCREENS-menus.md:497`'s ("tap opens a large attached land tip"), as READING (b) says. |
| SY07 (l.547) | OK | `LEAD-RULINGS.md` line 330, LR243 (2) "Where the screen has a detail area ..." and (3) "Where the screen has none (a locked row of the Main menu, and any later case)". |
| SY09 (l.564), SY13 (l.562, Player can) | OK | `LEAD-ANSWERS.md` A5 point 4, the lead's cells letter for letter (MEASURED: each string is found once in that file); `RULINGS-6.md` lines 207 and 210 (LR453, LR456). |
| SY10 (l.575) | OK | line 108, rule BN: "It is not drawn over live play."; line 147, M31 (LR408) is rule BN. |
| SY12 (l.607) | OK | A5 point 1, the lead's sentence letter for letter (MEASURED); `NEW-SMALL-RULINGS.md` N2. |
| SY14 (l.583), SY15 (l.588) | OK | A5 point 5, letter for letter (MEASURED). The heading "Three danger-mark colour sets" stands in `base` `GAME-PLAN-settings.md` line 136 (MEASURED). |
| SY16 (l.368), SY17 (l.388) | OK | A13, letter for letter (MEASURED); `LEAD-RULINGS.md` line 303 (LR225 (1) to (3)) and line 320 (LR233 (1)). |

WRONG: none. DOUBT: none.

Numbers, names and sources: no `new` holds a number, name or source that is in neither its `old` nor its ruling or answer. The only numbers are citations (LR numbers and points, C6, I4, F6, H7, D49, D51, UI12-2) and `MO16-1`, which LR225 names.

Notes, none of them a fault of the edit:

1. A5 point 3 says "SY04 and SY07 stand, with their LR243 citation". SY04 cites LR441 only. LR441 itself carries the lock line, so the edit is right; the lead may want LR243 added, or may not.
2. SY12 is a PROPOSAL of Project Planner (A5 point 1, N2), but the plan line carries no such label and cites LR408 for a rule LR408 does not hold whole (the cue's timing is new). It is the lead's own string, so it is right by the task's rule. For the lead: the row N2 is to get in `LEAD-RULINGS.md` should be cited there once it has a number.
3. SY14 carries no LR number (the lead's string has none; the sentence already ends "(LR77)").
4. SY08 names only the first defeat on a lord's level. R41 adds that a replay "goes straight to the World Map". The old cell did not say it either, and the cell points to exact rules F6.

## 3. READING.md (a)

The task gave four instructions (A sweep of the systems file, B marks, C decision records, D catalogue). Each has its lines in READING (a). MISSED: none.

"Stands" lines I read in `base` and found true (STATED, read by me against the ruling lines):

- Section 2: lines 64, 66, 69, 71 (line 71's "opens the next level" speaks of unlocking, so LR374 does not touch it).
- Section 3: line 87 (floating stick, LR338).
- Section 4: line 188 (dark shape on the level; LR418 adds what shows after the reveal).
- Section 5: lines 236, 247, 257 to 259 (LR335, LR349 to LR354).
- Section 6: lines 287, 300, 304, 309 (LR358: Back still does nothing on the chest; LR355, LR360, LR361).
- Section 8: lines 398 and 399 ("Pick the mount for the next run" agrees with LR441, "The Stable equips ... A change applies from the next ride started").
- Section 9: lines 429, 450, 461.
- Section 10: lines 505, 515, 519 to 521.
- Section 11: every row not edited. Among them line 543 (no Credits on Main, LR457), 551 (LR467 (10)), 563 (LR451), 573 and 574 (LR405, LR407), 576 (the other-tab banner: its cell says "Browser, second tab", not "any screen", so rule BN leaves it true), 577 (LR370).
- Section 12: lines 584 (six groups, LR393), 585, 590, 595, 598 to 601.
- Decision records: the "Dusk Knight does" cells of D10, D16, D17, D24, D26, D42, D43, D44, D47, D49, D51, D55 read; none is made untrue by a ruling of Parts 2 and 3. MEASURED: the file holds no "Superseded" or "Read with" line.
- Catalogue: line 45 (Tourney Champion 700, LR431), line 32 ("its offer opens, then costs gold", LR427), line 136 ("No mount is sold or changes stats", the words LR422 quotes), lines 154 to 170 (LR372, LR449, LR450; "Bestiary header" against LR448, which keeps the met count with the grid).

"Not applied" reasons: the marks clause at line 588 (A5 point 2 agrees) is sound. No edit in the catalogue: sound for the rulings of its span.

One thing READING (c) 9 leaves open, now closed by others (MEASURED in their `edits.json`): the old White Hart phrase at catalogue lines 149, 152 and 466 is taken by `lead_sweep` LS02, LS03, LS04; systems section 14 lines 634 and 670 by plan_record_integrator S09 and S10.

Not found untrue and not edited, said so the lead knows I looked: `RULINGS-6.md` line 148, M32 (LR409) lays a full view before the Title for a save the build cannot read; section 11's table has no row for it and had none before the ruling (exact rules H9 held it already). No ruling asks for a row.

## 4. READING.md (b)

- SY01, SY02, SY03, SY04, SY05, SY06, SY07, SY08, SY10, SY11 (the integrator's own words): each OK against the ruling's sense, as in the table above.
- SY09, SY12, SY13, SY14, SY15, SY16, SY17: the lead's strings; READING says so truly (MEASURED above).
- READING (d): no UNKNOWN is leaned on. True: SY04 uses only LR441's lock line, not its UNKNOWN.

## 5. Later governs

- SY09 and SY13 follow A5 point 4 (6:11 PM MT), later than the first pass.
- SY12 follows A5 point 1 and N2 (6:11 PM MT), later than rule BN (11:48 AM MT).
- SY16 and SY17 carry LR233 (the later row) read with LR225 (3), as LR233 itself says.
- R41 was corrected at 6:14 PM MT (LR151, not LR26, names the four buttons). No edit cites LR26 for the buttons; SY01 cites LR374 only.

No edit follows an earlier wording where a later one governs.

## 6. Style in every `new`

MEASURED by scan: no em dash; the two forbidden words do not occur; no time of day in any `new`; none of Brandon's words is quoted in any `new` (SY16 and SY17 name him, they do not quote him). Labels: no `new` holds MEASURED, STATED, UNKNOWN or PROPOSAL. The one thing to weigh is note 2 above (SY12, a PROPOSAL of Project Planner without the label; the lead's own string). Breaks by the integrator: none.

## 7. FOR-OTHERS.md

| Line | Who took it up |
|---|---|
| Row 1: `GAME-PLAN-exact-rules.md` line 185, second cell (LR457) | text_file_integrator B15: "Campaign ending, otherwise Settings (LR457)" |
| Row 2: `GAME-PLAN-exact-rules.md` line 185, third cell (LR456) | text_file_integrator B16: "the credits' `WORLD MAP` button opens the fully open World Map (LR456)" |
| Row 2: `GAME-PLAN-settings.md:69` (LR456) | menu_screens_integrator ST15: "while `WORLD MAP` opens the World Map (LR456; Exact Rules I4)."; the same line's "Settings or Main" is ST09 (LR457) |
| Row 3: systems section 14 | Nothing asked; it is plan_record_integrator's (S01 to S10 there). |

ORPHAN: none.
