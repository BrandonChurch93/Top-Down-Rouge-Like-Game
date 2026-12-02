# READING: land cards of lands 1 to 4

By /root/land_cards_integrator_a for Project Planner, Nov 30, 2026, 6:02 PM MT, brought up to date at 6:06 PM MT after the lead's answers of 6:05 PM MT (`LEAD-ANSWERS.md`, block A1; clock read). Files: `game-plan/boss-cards/LA1-borderland-keep.md`, `LA2-blackwood-weald.md`, `LA3-blighted-mire.md`, `LA4-scorched-wastes.md`. 37 edits (LA1 4, LA2 11, LA3 9, LA4 13). No line added or removed. Edit ids are those of `EDITS.md`. Line numbers are the base copy's.

## (a) Every instruction and what became of it

| Ruling | Instruction | What became of it |
|---|---|---|
| LR458 | LA4 42, the stated way out under the new width | Applied, D2, with LR471 (8) point 1's words |
| LR471 (3) point 4 | LA3 60 "Ride wide of the M1 fan, approach" | Applied, C2 |
| LR471 (3) point 5 | LA1 67 and LA1 240 (two places), Crank Wind goes past the fan | Applied, A1, A3, A4 |
| LR471 (3) point 5 | `quarrel.crank_wind_s` = 1.0 is not changed | Not touched: LA1 65 keeps 1.0 s |
| LR471 (4) | LA2 56, LA3 55 and 62, LA4 67: one gap of two neighbouring slots | Applied, B1, C1, C3, D6, D7 |
| LR471 (4) | LA1 62 has no words to change | Already true: the cell reads "Ten Bolt lines from the bow's mouth, as the kit's M4" |
| LR471 (5) | Aisle 2.1 L at LA1 145, LA2 137, LA3 137, LA4 154 | Applied, A2, B5, C6, D12 |
| LR471 (5) | LA4 154 "with one 2.1 L reachable gap" | Applied, D11 |
| LR471 (6) points 1, 2 | The strip against the Ogre and the giant is never "safe" | Already true: no card of mine calls it safe. LA1 33 names only "its gap"; LA4 37 "70-degree safe gap" and LA4 257 and 259 "90-degree safe gap behind the giant" name the gap itself, which counts (from 1.83 L and from 1.49 L) |
| LR471 (6) point 3 | Floor words at LA3 81 and LA4 95 | Applied, C4, D10 |
| LR471 (6) point 3, answer A1 point 2 | LA2 82 "no harmful centre" changed like LA3 81 | Applied, B10 |
| LR471 (6) point 3 | Words on the boss's pose stay | Already true, left: LA1 89 "it cowers in the safe middle", LA4 95 "curled tight in the safe centre" |
| LR471 (7) point 1 | LA2 113, LA2 115 (two places): the Owl's quills | Applied, B2, B3, B4, with `owl.feather.bank_step_deg` = 23 |
| LR471 (7) point 1 | The Owl's place (1 L inside the wall), line width 0.25 L | Already true: LA2 114 gives 0.25 L each, to the wall; LA2 113 sets it "at the second S1 perch", whose place is the kit's (B 436). The ruling's Words add neither to the card and I added neither |
| LR471 (7) point 2 | LA2 168, the `EscapeGap` bracket | Applied, B6, with `way_out_clear_L` and `way_out_solid_L` named (answer A1 point 3) |
| LR471 (7) point 2, answer A1 point 3 | LA2 168: the wall is R1's five rings, 6.0 L long; the reach and the 0.58 L in a new sentence | Applied, B7, B8 |
| LR471 (7) point 2, answer A1 point 3 | LA2 170, the Never line takes the 0.58 L (the ruling said it stands; the lead's answer is later and governs) | Applied, B9 |
| LR471 (8) point 1 | LA4 41, 42, 43 (two places), 44, 294 | Applied, D1, D2, D3, D4, D5, D13 |
| LR471 (8) point 2 | LA4 70 and 73, the mirrors | Applied, D8, D9 |
| LR471 (8) point 3 | LA3 85, the three spots, `ferryman.pocket_ring_L` = 2.9 L | Applied, C5 |
| LR471 (8) point 6 | The other 1.5 values are not swapped | Not touched; listed below |
| LR471 (14) point 1 | M1 and R2 fans on the land cards: no card words change | Nothing changed |
| LR467 (1), (6) | A helper on its own plain card gets no ground mark | Applied, C7, C8 (LA3 141 and 145); all other lines stand, listed below |
| LR467 (6), answer A1 point 4 | LA2 7 and LA3 7: the sentence stands, a clause on helpers follows it | Applied, B11, C9 |
| LR467 (5) | Mark shapes stay defined for giants | Already true: every Giant Hook, Giant Cut-in and Giant Shield Shove keeps its mark |
| LR473 | "an elite, a giant, a boss or a lord" | Not applied: no card of mine holds the list "an elite, a giant or a boss" (searched, 0 found) |

My count of ruling lines against the lead's: the same in every section the lead names (LA1: WD3 3, WD4 1, WD5 1; LA2: WD4 1, WD5 1, WD7 8; LA3: WD4 1, WD5 1, WD6 1, WD8 2; LA4: WD4 1, WD5 2, WD6 1, WD8 10). One more than the lead's: WD3 point 4 names "LA3 line 60" (edit C2).

After the edits no `boss_safe_gap_L` or `EscapeGap` stands beside 1.5, 1.50 or 1.25. The two that remain: LA4 42 `boss_safe_gap_L` = 2.1 L, LA2 168 `EscapeGap` with `way_out_clear_L` = 1.16 L and `way_out_solid_L` = 1.63 L (the ruling's bracket with the lead's two names). No "1.25 L" in the four files. Every "1.5 L" and "1.50 L" that remains:

| Place | What it is | Why it stays |
|---|---|---|
| LA1 39 | Wrong Foot, "Passing at 1.5 L at riding speed" | A riding distance in a worked sum, not a way out |
| LA1 176 | `fox.headoff_range_L` = 1.5 L | A catch range (bosses_a row 36), not a way out |
| LA2 32 | `sentinel.graft.reach_L` = 1.5 L | A reach for placing a seam (bosses_a row 46) |
| LA2 141 | Cut-in lane 1.50 L by 0.52 L | A hit shape's length (bosses_a row 54) |
| LA3 34 | `colossus.sinkhole.lip_width_L` = 1.5 L | LR471 (8) point 6 |
| LA3 140 | Bell stands 1.5 L inside the ring (`bellcaptain.bank.inset_L`) | LR471 (8) point 6 |
| LA3 170 | `smuggler.hop.catch_range_L` = 1.5 L | LR471 (8) point 6 |
| LA4 95 | Landing rings radius 1.5 L | A blast size |
| LA4 111 | Body core 1.50 L to 1.70 L | A body size, LR471 (8) point 6 |
| LA4 153 | "steps back 1.5 L" | A step back, LR471 (8) point 6 |
| LA4 186, 187, 188, 299 | `goldthief.burrow_ring_L` = 1.5 L swirl | LR471 (8) point 6 |

Marks, the lines that name a regular move beside a cone, a lane, a line or a mark. My count matches the lead's (2, 6, 5, 4). Fixed: LA3 141 and 145. Stands:

- LA1 194 Giant Hook cone; LA1 207 Giant Cut-in lane (with 208 Pounce Chain): giants.
- LA2 136 W3 cone (the boss's own); LA2 140 to 143 Broken Hunt Count lanes (named on the boss's own card, LR467 (6) second sentence); LA2 151 "ordinary Cut-in only" (gives no mark); LA2 189 Giant Hook; LA2 190 Briar Snags (harmless cue, LR467 (1) point 5); LA2 199 Giant Cut-in; LA2 208 Giant Shield Shove. Also read: LA2 97 Night Owlkin (Dive keeps its ring).
- LA3 136 W3 cone; LA3 124 "plain attacks" (gives no mark); LA3 190 Giant Hook; LA3 199 Giant Cut-in; LA3 200 Lingering Bile (a land's own ground effect); LA3 209 Giant Shield Shove. Also read: LA3 96 and 116 Plague Mosquitoes (Dive keeps its ring).
- LA4 5 Sand Ridges bracket (harmless cue); LA4 99 to 102 Chain Blast (the boss's own card, a blast); LA4 153 W3 Khopesh Hook (the boss's own); LA4 212 Giant Hook; LA4 233 Giant Cut-in; LA4 254 Giant Shield Shove.

## (b) Sentences I worded myself

The ruling gave the sense; these are in full as they now stand.

1. C7, LA3 141, LR467 (6). Old: "their marked normal attacks resume only when the signature ends". New: "Already risen guards walk to the indicated bank, harmless while moving; their normal attacks follow the regular rule on their own plain cards, with no ground mark for a close strike (LR467 (6)), and resume only when the signature ends." The guards are Bog Drowned (Hook), Mire Trolls (Shield Shove) and Marsh Leeches (Cut-in), all close strikes.
2. C8, LA3 145, LR467 (6). Old: "Marked guard attacks and boss tells do not overlap the transfer." New: "Guard attacks, which follow the regular rule (LR467 (6)), and boss tells do not overlap the transfer."
3. B1, LA2 56, LR471 (4). Old: "with two kit slots empty". New: "with two neighbouring kit slots left empty as the one gap (LR471 (4))". The line's own "kit" kept.
4. C3, LA3 62, LR471 (4). Old: "with a gap reachable and open for both". New: "with the one gap reachable and open for both (LR471 (4))".
5. D6, LA4 67 strike cell, LR471 (4). Old: "(two slots left empty as reachable gaps)". New: "(two neighbouring slots left empty as the one reachable gap, LR471 (4))".
6. D7, LA4 67 mark cell, LR471 (4). Old: "(12 even slots over 120 degrees centred on the rider, two left empty as gaps)". New: "(12 even slots over 120 degrees, two neighbouring slots left empty as the one gap, LR471 (4))". See (c) 1.
7. C4, LA3 81. The ruling's words, but the comma before them is now a semicolon: "Four Landing rings FX6-7; the centre is the boss's own, not the rider's way out (LR471 (6) point 3)".
8. D8, LA4 70. The ruling's words, but set after the end of the sentence, not straight after the bracket the ruling names, which sits in the middle of a sentence: "... so each keeps at least 2.0 L clear of the ring wall. The mirrors are solid to the knight and to helpers on the ground; the way-out check counts them as solids (LR471 (8) point 2)."

The lead read sentences 1, 2, 7 and 8 and they stand as worded (answer A1 point 6). Every other edit uses the ruling's words, or the words of the lead's answer A1 (B6 to B11, C9), letter for letter, with only the citation added where the words did not carry one.

## (c) What does not fit

Nothing is open. Every old string was found once at the line the ruling or the answer names. Nothing was missing and nothing was left out.

Answered by the lead, A1 (6:05 PM MT, `LEAD-ANSWERS.md`):

1. LA4 67, "centred on the rider" struck in D7 though LR471 (4) does not name the words for land cards. Answer A1 point 1: stands.
2. LA2 82, Sporemother, Bo3 mark cell "no harmful centre", not in LR471 (6) point 3's list. Answer A1 point 2: changed like LA3 81. Edit B10.
3. LA2 168, three conditions ruled and words for one. Answer A1 point 3 gives the rest. Edits B6 (setting names), B7, B8 and B9 (LA2 170).
4. LA2 7 and LA3 7, "Each damaging beat gets its own full mark" could be read to cover helpers. Answer A1 point 4: the sentence stands and a clause follows it. Edits B11 and C9.
5. `EscapeGap` beside 1.16 L and 1.63 L at LA2 168. Answer A1 point 5: no conflict; LR471 (10) point 3 words `EscapeGap` as one check with three widths, and the card now names the two settings.

## (d) UNKNOWNs the edits lean on

- `quarrel.crank_wind_s` = 1.0 may now be too generous (LR471 (3) point 5); A1, A3, A4. First-build list.
- `marksman.wall.gap_lines_over` = 2 and `warlord.muster.gap_offset_L` = 2.5, the right ask or one step easier (LR471 (14) point 7); the M4 and W4 rows (B1, C1, C3, D6, D7, A2, B5, C6, D11, D12) point at the kit's cards.
- How often an attack is delayed, cancelled or swapped for want of a counted way out (LR471 (14) point 7); D5, D9, B6, B8.

## Checks

On the work copy, with `nice`: `check_build.py`, `check_catalogue.py`, `check_weapons.py` exit 0. `check_feel.py` exit 1 (5 art files missing from the copy), `check_settings.py` exit 1 (a `git show` of a picture fails in a copy with no git), `check_text.py` exit 1 (1 error, line 528 of the text file, `menu.codex.tab_bestiary`): all three fail the same way on the base copy, with the same output but for the path. `style_check.py` on the four files exit 0. `verify_quotes.py` on the four files exit 0 (0 quoted strings). `numbers_check.py`: 0 numbers left over. `apply.py` second run: nothing to do, exit 0.

After the lead's answers, on a fresh work copy: `apply.py` first run 37 edits applied (LA1 4, LA2 11, LA3 9, LA4 13), second run nothing to do, both exit 0. `numbers_check.py`: 37 edits, 0 numbers left over (new edits against `RULING-WIDTHS.md` lines 147 to 153 and 132 to 136, and `RULING-MARKS-WHO.md` line 44). `style_check.py` and `verify_quotes.py` on the four files exit 0. The six `check_*.py` were not run again; the new edits change no setting value and no line count.
