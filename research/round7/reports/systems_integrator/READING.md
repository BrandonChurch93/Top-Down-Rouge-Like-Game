# READING of /root/systems_integrator

Files: `game-plan/GAME-PLAN-systems.md` (737 lines; sections 1 to 13 and Decision records; section 14, lines 610 to 674, not read, not mine) and `game-plan/GAME-PLAN-catalogue.md` (470 lines). Both copies equal `origin/main` (checked with `cmp`). Line numbers below are the base copy's. Written Nov 30, 2026, about 6:05 PM Mountain Time; brought up to date at 6:14 PM Mountain Time after the lead's answers (`integrate2/LEAD-ANSWERS.md`, block A5, 6:11 PM MT).

Result: 17 edits, all in the systems file (11 of the first pass, SY09 reworded, SY12 to SY15 added on the lead's answers A5, SY16 and SY17 added on the lead's answer A13). No edit in the catalogue; `apply.py` holds no edit for it and still prints its line.

## (a) What became of each instruction

**No ruling names a line of my files.** Searched RULINGS-6, RULINGS-7 and the five g23 rulings for both file names and for `Systems D`: two hits. LR422 quotes `GAME-PLAN-catalogue.md:136` as its reason (agrees, stands). LR450 leans on "the nine tasks of Systems D43" (unchanged). The "decision record D5" of LR467 (8) is `ENEMIES-behaviours.md`'s; Systems D5 is "One health pool".

**A. Sweep of the systems file, by section** (read, held against, verdict):

| Section | Held against | Verdict |
|---|---|---|
| The game on one page, 1 | LR378, LR459 (1), LR374 | Stands. Says nothing the rulings change. |
| 2. One run | LR371, LR344, LR345, LR374 | Line 73 untrue on a lord's level: SY01. Line 66 (found banner), 69 (boss warning), 71 stand. |
| 3. The knight | LR338, LR337, LR368, LR369 | Stands. Line 87 floating stick agrees with LR338. |
| 4. Weapons | LR418 | Stands. Lines 188 to 189: dark shape "until it is revealed"; LR418 adds what shows after, not untrue. |
| 5. Cards | LR335, LR349 to LR354, LR359 | Line 249 untrue inside the pick step: SY02. Line 236 (count on the HUD bar), 247, 248, 257 to 259 stand. |
| 6. Chests | LR355 to LR361 | Stands. Line 300, "Back does nothing on the chest screens; Skip and Collect are buttons": LR358 adds a tap anywhere on a reveal and says Back still does nothing; read as LR358 reads exact rules D7, a sentence about Back. Line 287 agrees with LR360, 304 with LR355, 309 with LR361. |
| 7. Mutations | LR443; LR225, LR233 (A13) | Names stand (they wait for Brandon). Line 368, "once its second take passes": SY16 (A13; old work, LR225 and LR233 are older than my span). Lines 337 to 350 already hold LR225's measure, sizes and result, and stand. |
| 8. Mounts, Stable | LR374, LR440 to LR442, LR451 | Line 393: SY03. Line 397 (tooltip): SY04. Line 388, White Hart row, third cell: SY17 (A13). Lines 398 and 399 agree with LR441. |
| 9. Lands, map, win and defeat | LR411 to LR418, LR460 (5), LR458, LR471, LR365 to LR367, LR375 | Line 428: SY05. Line 450, "No attack's only gap is ever behind a pillar", agrees with LR458 and LR471; the file holds no width, no `EscapeGap`, no `boss_safe_gap_L`. Rest stands. |
| 10. Gold, Store, Codex, achievements | LR425 to LR435, LR444 to LR450, LR372 | Stands. Line 505 already puts a locked item's reason in the detail area. Line 515 says nothing of the wallet (LR425). |
| 11. Every screen | all of Parts 2 and 3 | Lines 538, 547, 562, 564, 575: SY06 to SY10; line 562's "Player can" cell: SY13 (A5 point 4). Other rows stand, among them line 551 (below), 543 (no Credits on Main, LR457), 563 (LR451), 573 and 574 (LR405, LR407). |
| 12. Settings, saving | LR349 (4), LR467, LR460 (1), LR398 | Line 592: SY11. Lines 583 and 588, the count of colour sets: SY14, SY15 (A5 point 5). No marks clause (B). Lines 585, 598 to 601 stand. |
| 13. Sound | rule BN, LR408 | Line 607: SY12, the lead's sentence added at the bullet's end (A5 point 1). |
| Decision records D1 to D57 | every ruling above | No "Dusk Knight does" cell is changed by a ruling (looked hardest at D10, D16, D17, D24, D26, D42, D43, D44, D47, D51, D55). No closing sentence added. The file has no "Superseded" or "Read with" line today. |

**B. Marks (LR467).** Lines 583, 585, 588 name no regular's Hook, Cut-in, Shield Shove, Shell Snap, Back Kick, Single Bolt, Acid Glob or Cantor's bolt, and none says every attack shows a mark. Line 551 ("the first boss warning with its danger marks") is the caption LR467 (10) found true: a boss keeps its marks. Verdict for all four as to marks: stands. Line 588, the clause you asked me to weigh: not needed by your own test, since "the shape says where and the motion inside it says when" speaks of marks that exist, and the bullet is about the colour setting. The lead agreed (A5 point 2): no marks clause.

**C. Decision records:** none changed, see the table.

**D. Catalogue, by section:** Store and Outfitter (lines 5 to 132) against LR425 to LR435: stands; Tourney Champion is 700 as LR431 uses it; land armour "opens, then costs gold" agrees with LR427. Stable (134 to 152) against LR422, LR440 to LR443: stands. Achievements (154 to 170) against LR372, LR449, LR450: stands ("grant each prize once", settlement, count capped at the target). Armoury IDs (172 to 204) against LR443 and the draft's row 27 (`CAT:187`): stands. Bestiary (206 to 432) against LR444 to LR448: stands; "Bestiary header" for the met count is LR135's word and LR448 keeps the count with the grid. How to verify, Competitor checks, Review notes: nothing ruled.

## (b) Sentences I worded myself (the ruling's own letters in quotes)

- SY01: "Victory offers Next Level, which reads `CONTINUE` on a lord's level (LR374), Upgrades, Retry and Main Menu." Mine: "which reads ... on a lord's level". LR374: "`CONTINUE` ... on every lord's level".
- SY02: "controller B is Back and does nothing on the card screen, except inside the pick step of Hold and Banish, where Back does what the step's `Cancel` does and nothing else; Escape does not close a hand (LR28; LR349 (4); exact rules C6)." LR349's letters: "The pick step of Hold and Banish", "does what the step's `Cancel` does and nothing else". Mine: "except inside ..., where".
- SY03: "Victory, then `CONTINUE` (LR374) plays the mount reveal (to be drawn)".
- SY04: "locked ones as dark shapes with a lock line in the detail area naming the lord who gives it (LR441)." LR441: "in the detail area's action place ... a locked one its lock line".
- SY05: "Tapping a land opens its land tip, whose `ENTER` opens its ten levels (LR460 (5); UI12-2 is the phone view)." "opens its land tip" follows `SCREENS-menus.md:497` ("tap opens a large attached land tip"), not a ruling. LR460 (5): "`ENTER` ... opens the Land view".
- SY06 and SY11: "..., except inside the pick step of Hold and Banish, where it does what the step's `Cancel` does and nothing else (LR28; LR349 (4))." and the same with "(D51; LR349 (4); exact rules C6 and I4)".
- SY07: "A locked thing on a screen with no detail area (a locked row of the Main menu); where the screen has a detail area the lock line stands there (LR243 (2) and (3))". Built from LR243 (2) "Where the screen has a detail area" and (3) "Where the screen has none (a locked row of the Main menu, and any later case)".
- SY08: "Next Level opens the next level's Loadout; on a lord's level the button reads `CONTINUE` and plays the mount reveal on the first defeat (LR374; exact rules F6)".
- SY09, SY12, SY13, SY14, SY15: not mine. Each `new` is the lead's string from `LEAD-ANSWERS.md` A5 points 4, 1, 4, 5 and 5, taken letter for letter (checked by script: each string stands in that file). SY12's sentence is a PROPOSAL of Project Planner that takes a row of its own in the next pass of LEAD-RULINGS; the plan line cites LR408 as the lead wrote it.
- SY16, SY17: not mine. Each `new` is the lead's string from `LEAD-ANSWERS.md` A13 (lines 156 and 157), taken letter for letter (checked by script). Held against LR225 and LR233 (`LEAD-RULINGS.md` lines 303 and 320 on origin/main): neither says more than the rows do, see (c) 8.
- SY10: "Any screen, but it is not drawn over live play (LR408; exact rules H7)". Rule BN: "It is not drawn over live play."

## (c) What does not fit

1. **Rule BN against Sound, line 607.** Answered (A5 point 1) and applied as SY12. The answer is new ruling text without an LR number of its own yet; SY12 cites LR408, as the lead's sentence does.
2. **Line 588, marks clause.** Not added; the lead agreed (A5 point 2).
3. **SY07 and SY04 rest on LR243, older than my span.** The lead: both stand, with the citation (A5 point 3).
4. **The finale's button, line 564.** Answered (A5 point 4): SY09 now names `CONTINUE` on the Ending (LR453) and `WORLD MAP` on the Credits (LR456).
5. **"Two colour sets", lines 583 and 588.** An old slip, not from today's rulings; corrected to three on the lead's word (A5 point 5): SY14, SY15. SY14 carries no LR number in the line, because the lead's string for line 583 has none; the sentence already ends "(LR77)".
6. **Victory's "Player can" cell (line 562).** Answered (A5 point 4): SY13. The row now has two edits, SY13 and SY08, in neighbouring cells; their `old` strings do not overlap.
7. No `old` string was missing; none reaches section 14 (the script refuses it). SY12 is an insertion: its `old` is repeated at the head of its `new`, and the second run counts it so.
8. **A13, the White Hart's two lines (SY16, SY17), held against LR225 and LR233.** Neither sentence says more than the rows. SY16: "The second take is drawn (`MO16-1`)" is LR225 (1) ("MO16-1 reads 0.3995 ... No further take is drawn"); "both takes meet the six places as now worded" is LR225 (2) ("Under these words MO15-1 and MO16-1 both meet the six places"), and it says less than the row, which adds "(each with results that are one-pixel ties)"; "as now worded" is true of the file, because section 7 (lines 337, 343, 344, 346, 350) already holds LR225's measure and sizes; "the first take is the working picture" is LR233 (1); the pick is LR225 (3). SY17: "replaces it only if Brandon picks it" is not a sentence of LR225 (3), which says "Which take is the White Hart's picture is Brandon's" and "Until he picks, MO15-1 stays the picture in the plan"; it follows from those two and adds nothing.
9. **The same old phrase still stands elsewhere, not edited (no word from the lead).** In my catalogue file: line 149 "MO15-1 (until second take passes)", line 152 "MO15-1 is the picture until its second take passes the six-place mutation clearance check", line 466 "passing art for its `MO15-1` second take; `MO15-1` stands until that second take passes (LR111)". In section 14 of the systems file, not mine: lines 634 and 670. In section 7, line 348's heading and line 350's "The second take must be" still speak of the take as to come, but line 350 ends with LR225's measured result and the pick, so it is not untrue.

## (d) UNKNOWN an edit leans on

None. LR441 carries an UNKNOWN (what a saved run keeps when a look is changed); SY04 uses only its lock line.

## Numbers and checks

`numbers_check.txt`: 17 edits, 0 numbers left over; the only numbers in any `new` are those of citations and names (LR numbers and points, `C6`, `I4`, `F6`, `H7`, `D51`, `UI12-2`). "460" is found in COMMON.md's map line 52, since RULINGS-7 does not print its own LR number. The lead's strings are checked against `LEAD-ANSWERS.md` lines 66, 69, 70, 156 and 157. Checks with exit codes: `checks.txt` (first pass, then the second and third passes at its end).
