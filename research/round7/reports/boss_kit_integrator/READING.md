# READING: the boss kit file (`game-plan/ENEMIES-bosses.md`, "B")

From `/root/boss_kit_integrator` to Project Planner. 24 edits (BK01 to BK24) on 21 lines of one file. BK23 and BK24 were added at 6:07 PM MT on Nov 30 (this machine's clock) from the lead's answers (`lead/integrate2/LEAD-ANSWERS.md`, block A2). No line is added or removed (1277 before and after), so every "B <number>" in the rulings and in other files still points at the same line. Every old string stood exactly once at the line the ruling or the lead's answer names; none was missing.

## (a) Every instruction and what became of it

| Ruling | Instruction | Result |
|---|---|---|
| LR333, plan edits | B 144: point 8 and point 12's figures beside `boss_safe_gap_L` | Applied, BK01. Point 12's figures are overtaken by LR458; the widths are those of LR471 (10) point 1. Point 8 is the one sentence shown under (b) |
| LR458 point 2 and orders | its numbers at B 144 | Applied, BK01, in the words of LR471 (10) point 1 |
| LR458 point 4 | the reach rule of B 144 stands | Already true; the rest of B 144 is not touched |
| LR471 (1) point 3 | B 280, what "the gap's near edge" means | Applied, BK03 (the new words of (6) point 1 carry it) |
| LR471 (1) point 4 | no sentence calls a gap that does not count the way out or safe | Applied, BK04, BK05, BK09, BK10, BK16, BK17. What I left standing is under (c) |
| LR471 (2), (2a) | what a preview is; its dashes | Only S4's second lane is in B: BK11. The dash sizes are the painter's settings and are not in B |
| LR471 (3) point 1 | B 320 | Applied, BK05 |
| LR471 (3) point 2 | B 568 line width, B 572 | Applied, BK15, BK16 |
| LR471 (3) points 3, 4 | Beh 255, Beh 571, LA3 60 | Not mine |
| LR471 (3) point 5 | B 693, B 831 | Applied, BK18, BK19. LA1 67 and 240 are not mine |
| LR471 (4) | B 349 new words; B 349, 353, 733, 1205, 1228 | Applied, BK06, BK07, BK08, BK20, BK21, BK22. `BALANCE.md` 1079 and the land cards are named by the ruling and are not mine |
| LR471 (5) | B 522 new words | Applied, BK13. The note on LR105, the land cards and the `BALANCE.md` row are named by the ruling and are not mine |
| LR471 (6) points 1 to 3 | B 280 (twice), B 659, B 397, B 401 | Applied, BK03, BK04, BK17, BK09, BK10 |
| LR471 (6) point 4 | B 470; B 465's second lane is a preview | Applied, BK12, BK11 |
| LR471 (7) point 3 | B 557 | Applied, BK14 |
| LR471 (10) point 1 | B 144, two changes | Applied, BK01, BK02 |
| LR471 (10) point 2 | B 165 stands | Already true, not touched |
| LR471 (14) point 5 | after the edits no `boss_safe_gap_L` beside 1.5; list what remains | Done, list below |
| LR467 (1) point 1, (5) | giants, bosses and lords keep every mark | Already true. No mark is taken off any card |
| LR467 (6) | a helper on its own plain card follows the regular rule | Applied, BK23, at B 110, in the lead's words (answer A2 point 3). M4 and W4 are attacks of the boss's own card and keep their marks |
| LR471 (9) point 3 | B 128 is off while the Herald's stilts are planted wide | Applied, BK24, at B 128, in the lead's words (answer A2 point 2) |
| LR473 | "an elite, a giant or a boss" becomes "an elite, a giant, a boss or a lord" | Nothing to change. B has no such list (searched) |
| LR474 (8) point 8 | a boss's shot keeps its line | Already true (B 315, B 349) |

Lines of B the ruling names only to point at them, not changed: 165, 284, 304, 306, 308, 333, 364, 436, 444, 477, 479.

My count of "B <number>" in LR471 is the lead's: (1) 1, (3) 13, (4) 13, (5) 8, (6) 9, (7) 2, (8) 1, (9) 2, (10) 2, (13) 1. Two of (3)'s 13, "B 249 to 255" and "B 565 to 571" in point 3, are rows of the behaviours checker for lines of the behaviours file, not lines of B.

What remains after the edits (work copy). `boss_safe_gap_L` stands three times: B 144 with 2.1 L, B 144 in LR333 point 8's list of tests, B 165 with no value. "1.25 L": none. "1.5 L" or "1.50 L", three, none a way-out width: B 235, the Skylords' body size (`1.50 L` to `1.70 L`); B 397, the radius of Bo3's four Landing rings; B 513, the Warlord's step back toward its banner (LR471 (8) point 6, step backs). Every other 1.5 in B is a time (B 362, 427, 435, 469, 552, 581, 759, 854) or "1.5 times" (B 206).

## (b) Sentences I worded myself, in full

1. BK01, B 144, added after the two sentences of LR471 (10) point 1, which do not say which shape a test uses. It is LR333 point 8's two sentences joined by a semicolon, nothing added: "Which shape a test uses (LR333 point 8): tests of what the game does (hits, the way-out check, `EscapeGap`, `boss_safe_gap_L`, triggers, ranges) use the card's shape and the circles, as written; tests of what the player must be able to see (the whole shape on screen and clear of the HUD before a tell starts, marks that may not overlap or hide one another, the 12 px between marks that must read apart) use the painted footprint."
2. BK11, B 465 (card S4, Tell), added after "Both are outlined from the first moment and locked there." LR471 (6) point 4 says what the second lane is and gives no words for the card; the look is LR471 (2) point 2's words: "The second lane is a preview until its own fill starts (`mark_state` = `preview`): its outline alone, drawn in separate dashes, with no wash, no solid edge and no front (LR471 (6) point 4; LR471 (2) point 2)."
3. BK15, B 568: the words are the ruling's ("each 0.25 L wide"); the place is mine, after the fan's angle, as card M1 has it: "three Bolt lines in a fan of 30 degrees backward at the rider, each 0.25 L wide (LR471 (3) point 2), 0.9 s."
4. BK18 and BK19, where the ruling says to keep the two lines' form: B 693 "Crank Wind: a dash in past the fan as the bolts pass jams the crank (PROPOSAL, card sets it; LR471 (3) point 5)"; B 831 "dash in past the fan, jam the crank", Status "Keeps (reworded under LR471 (3) point 5)" after its neighbours' "Keeps (rewritten under LR51)".
5. Citations. Each changed sentence carries one, before its full stop or inside a bracket that was already there. Two swaps of two or three words carry none of their own because their bullet already cites the same point: BK02 (B 144) and BK07 (B 349).

## (c) What does not fit

The lead answered points 1, 3 and 7 (A2, 6:06 PM MT, Nov 30); the answers are marked at each point. The sentences under (b) stand as worded (A2 point 5). `references/ROUND6-ENTRIES.json` is not edited; the places of FOR-OTHERS.md section 1 go into the lead's fixes file (A2 point 6).

1. B 1206 (attack sheets, Bombardier) still reads "the cower in the safe middle". I left it: it names the boss's pose, and LR471 (6) point 3 keeps pose words on the land cards because "the boss is safe there". The ruling does not name the line. If it should go, "the cower in the middle" is enough. ANSWERED (A2 point 1): it stands.
2. Other "safe" left standing, none of them the strip against a boss: B 145 ("its safe ground is a sideways step"), B 470 ("the safe floor", the ruling's own words), B 659 ("the safe side is its back", the gap behind the giant, which counts from 1.49 L), B 1220 and B 1277 (review and decision rows on gaps in reach), B 1225 ("G4 states ... its safe ground").
3. LR471 (9) point 3 has LA7 166 say "B 128 is off for that time". B 128 itself is not asked to change, so a reader of B 128 alone does not learn of the exception. ANSWERED (A2 point 2): B 128 gains the exception, BK24.
4. B 831 is now eight words under the heading "Every signature in six words". The table already runs from five to eight words (counted by code: 32 rows of six, 10 of five, 5 of seven, 1 of eight), so I took the ruling's words whole.
5. B 144 now uses `EscapeGap`, `way_out_solid_L`, `way_out_clear_L` and "the painted footprint". B defines none of them; they are defined in the behaviours, feel and settings files by the other integrators' edits (LR333's edit list, LR471 (10), LR471 (14) point 4).
6. LR471 (5) point 2 ends "If that fails too (a solid in the aisle), the attack is swapped as B 144 says". The new words for B 522 leave it out and I added nothing: B 144's rule covers every card. The same holds for "at lock" after "the rider's ground point".
7. B 17 says "Tell is how long a danger mark shows before the hit lands", and B 110 gives helpers "their regular moves and tells". Under LR467 a regular helper's close strike or shot has a tell and no mark. No sentence gives a helper a mark, so nothing is changed; B 17 is the boss kit's own word list. ANSWERED (A2 points 3 and 4): B 110 gains the helper rule, BK23; B 17 stands.
8. The plan's scripts: `check_feel.py`, `check_settings.py` and `check_text.py` end with 1 on the work copy and, with the same output, on the base copy (missing pictures in the copy, no git in the copy, one text error at line 528 of the text file). Not from these edits. `check_text.py` rewrites its own output file in the copy it runs on; I put the base's file back.

## (b2) Sentences that are the lead's, in full

- BK23, B 110: "- Helpers use their regular moves and tells, never shorter; a helper acting on its own plain card gets a ground mark only where the regular rule gives one (LR467 (6))."
- BK24, B 128, added after "Walking into a resting boss gives a soft shove, no damage.": "One case gives no shove: the Herald of LA7 while its stilts are planted wide (its card; LR471 (9) point 3)."

## (d) UNKNOWNs the edits lean on

- BK01: how often an attack is now delayed, cancelled or swapped for want of a counted way out (LR458, "What it costs"; LR471 (14) point 7).
- BK06: whether `marksman.wall.gap_lines_over` = 2 is the right ask or one step easier (LR471 (14) point 7).
- BK13: whether `warlord.muster.gap_offset_L` = 2.5 is the right ride with six hasted guards on the floor (LR471 (5)).
- BK18, BK19: whether `quarrel.crank_wind_s` = 1.0 is too generous now that the dash goes past the fan (LR471 (3) point 5).
- BK11: whether the dashed preview reads at the phone's size; judged on R6's sheet and on S4's second lane before the build (LR471 (2), (2a)).
- BK12: "about 2.8 L" is by hand (2.76 L in the ruling; the checkers measured 2.8 L).

Numbers: `numbers_check.py` finds all 59 numbers of the new strings in the old string or in the ruling lines given; none is left over. BK23 and BK24 hold no number.
