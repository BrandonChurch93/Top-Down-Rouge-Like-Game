# LR458. What counts as a way out (Board D), ruled by the lead

Written 11:36 AM MT, Mon Nov 30, 2026. PROPOSAL of the lead, made for Brandon under his words of about 12:30 AM MT, Nov 30, 2026 ("any decisions that come up? Let's go with your best recommendation ... think what's going to give the user the funnest best experience and the highest quality"). His to overturn. It settles point 12 of LR333 (`RULING.md` in this folder).

## What was tested

Board D, built by code by `/root/g23_ladder_sheet_builder` (`honest_paint_2/boardD_reader/`, key and numbers in `boardD_lead/`). 20 pictures at 1:1, one scene each: the rider and two danger marks painted the honest way (LR333: each card grown by 0.47 L), as two disks or two lanes, the rider crossing or riding up, on the LA1 and LA8 floors. Gaps between the cards: 1.25, 1.5, 1.7 and 2.1 L, four scenes each; four catch scenes (two touching, two 3.0 L apart).

Five fresh readers (`/home/user/workspace/wayout_seats/seat_a` to `seat_e`), each alone, with no rule and no size given, answered: is there a way between the two areas that he can ride through without being hurt?

## What they said (MEASURED: scored by `boardD_lead/score.py`, 11:32 AM MT)

| Gap between cards | Unpainted floor between the marks | Yes | No | Unsure |
|---|---|---:|---:|---:|
| touching (catch) | 0 | 0 of 10 | 10 | 0 |
| 1.25 L (`EscapeGap` today) | 0.31 L (30 px) | 0 of 20 | 20 | 0 |
| 1.5 L (`boss_safe_gap_L` today) | 0.57 L (55 px) | 2 of 20 | 14 | 4 |
| 1.7 L | 0.77 L (74 px) | 6 of 20 | 0 | 14 |
| 2.1 L (the lords' corridor today) | 1.16 L (112 px) | 20 of 20 | 0 | 0 |
| 3.0 L (catch) | 2.06 L (199 px) | 10 of 10 | 0 | 0 |

- All five readers got all four catch scenes right (20 of 20).
- Disks and lanes read alike, and the two floors read alike, at every gap.
- Every reader used the same yardstick, in their own words: the strip of clear floor held against the whole picture of horse and rider. A strip a third of his height is "far too thin"; two thirds, "his hooves might fit"; nearly his height, unsure; taller than him, yes.
- A limit of the board, seen by me: in the ten scenes where he rides up, the rider is drawn side-on, which is wider than he is drawn when riding up. The answers for riding up at 1.5 and 1.7 L (0 yes of 10 each) are therefore harsher than play would be, and this ruling does not lean on them. The crossing scenes, where his picture is the right one, show the same thing alone: at 1.7 L, 6 yes and 4 unsure of 10; at 2.1 L, 10 of 10. At 2.1 L the riding-up scenes are also 10 of 10, side-on picture and all.
- UNKNOWN: any gap between 1.7 and 2.1 L. None was tested.

## The ruling

1. A way out is one the player can see. It counts only when the floor that is neither painted nor solid is at least `way_out_clear_L` = 1.16 L wide across its tightest point: wider than the rider's own picture.
2. In the plan's own measure (between the cards' shapes, as LR333 point 8 keeps it):
   - between two damage shapes: 2.1 L (1.16 plus twice the 0.47 L paint outset). `EscapeGap` rises from 1.25 L to 2.1 L. `boss_safe_gap_L` rises from 1.5 L to 2.1 L. The lords' corridors are 2.1 L already and stand. (Corrected 4:00 PM MT, Nov 30, by WD11 and WD14 of `RULING-WIDTHS.md`: MEASURED by the lords checker, only D7's corridor is 2.1 L today; D1's is 1.8 L and V3's 2.0 L, both raised to 2.1 L by WD11; R3's is 2.75 L and stands.)
   - between a damage shape and a solid (a wall, a pillar, a ring wall, a body that blocks): 1.63 L (1.16 plus one outset).
   - between two solids: 1.16 L (above the 1.02 L the body circle and its pads need).
3. The hit rule does not move (LR333 point 2). A gap narrower than this can still be ridden: the rider is hurt only when his hurt circle meets a card's shape. It is simply not counted as the way out, so no attack may rest on it.
4. Everything else in the way-out rules stands as written: the probe (`ENEMIES-behaviours.md` line 38), a boss's reach in the tell time less 0.3 s at 4.0 L/s (`ENEMIES-bosses.md` line 144), and what happens when there is no way out (the later attack is delayed, cancelled or swapped before any mark shows). Only the width changes.
5. A safe pocket the rider stands in (a hollow centre, a lee strip, a wedge) is a way out under the same widths, measured across the pocket at the place the card tells the rider to stand.

## Why

- Brandon's bar is the player's experience. A way out that none of five fresh readers can see (0 of 20 at 1.25 L, 2 of 20 at 1.5 L) is a hit that feels unfair, however true the numbers under it. LR333 painted the floor honestly so that what is shown clear is clear; this is the other half: what the game counts as clear must look clear.
- 2.1 L is the smallest tested gap every reader accepted, in both directions, for both shapes, on both floors. It is also the width the plan already gave the lords' corridors, so the game has one answer to "what is a way through".
- It takes no skill away. Tighter gaps still exist on the floor and can still be threaded by a player who has learned how small the rider's hurt circle is; they are never the only way.
- Practice read for G23 points the same way: [Celeste's forgiveness notes](https://maddymakesgames.com/articles/celeste_and_forgiveness/) and [GDKeys](https://gdkeys.com/game-design-dirty-little-secrets/) both describe erring on the player's side where the eye and the rule differ.

## What it costs

- UNKNOWN until the cards are read again: how many attacks state a way out narrower than the new widths (for example a boss's wedge "1.71 L clear, exceeding `boss_safe_gap_L` = 1.5 L", `boss-cards/LA4-scorched-wastes.md` line 42; an elite's hollow centre with "1.37 L clear radial width", `ENEMIES-elites.md` line 451). Each is re-checked by code and either passes at a place the card can name, gets the smallest change that restores a way out the player can see, or has its sentence corrected where the real way out lies elsewhere. Order below.
- UNKNOWN: how often, in a dense moment, a later attack is now delayed or cancelled where it was allowed before. The first build counts it (a counter per level in the debug overlay of LR333 point 11); if a boss loses an attack more than rarely, its placement is widened, not the gap narrowed.

## Orders

- Six re-checkers, today, one file group each (`/home/user/workspace/dk_decisions/round7/gap_recheck/BRIEF.md`). They change nothing in the plan; they report.
- Builder: add one pair to Brandon's picture, the same scene at 1.25 L and at 2.1 L, labelled by code.
- Integrator, after the reports are ruled on: the plan edits (this file's numbers in `ENEMIES-behaviours.md` line 38, `ENEMIES-bosses.md` line 144, `BALANCE-feel.md` lines 189 and 308, `ENEMIES-elites.md` line 23 and every card the reports name), together with LR333's edits.
