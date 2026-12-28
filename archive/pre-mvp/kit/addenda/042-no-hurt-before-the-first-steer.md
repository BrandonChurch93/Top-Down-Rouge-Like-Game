# Addendum 042: no hurt at a level's start before the knight first steers

Dec 6, 2026, 8:49 AM MT. Written by the lead (the Builder, the build chat: addendum 026, point 2 (g)).

One topic: the first seconds of a level, before the player has touched the controls. The plan has no grace at a level's start: a foe that reaches the knight on the level's first second hurts him, whether or not the player has begun to ride. With the closer start that Brandon asked for (his words of Dec 5, 2026, 11:53 AM and 9:31 PM MT) the foes of the first wave are nearer to him when the level opens. The lead ruled a working rule on Dec 6, 2026, at 8:28 AM MT; this addendum writes it down. It changes what the game does, so Brandon is told of it once, in a status, with the lead's recommendation; it stops nothing, and it is built so that one line undoes it.

## The settings

None new and none moved. The rule reads one setting that stands in the plan, by its name:

- `teach_ride_caption_s` = 5.0 (`game-plan/SCREENS-run.md`, line 69: the seconds before the caption `Hold to ride` fades if the player has not yet steered). The window of this addendum is as long, and ends on the same deed, so that on a first run the caption and the window end together.

If play asks for a window of another length than the caption's, a setting of its own is one row of the data builder's; until then no second number stands beside the first.

## The fact

- The lead's order of Dec 6, 2026, 7:54 AM MT, to the riders builder: ride a knight who never moves. His report (`4bddfed9`, mailed 8:26 AM MT), STATED by his scratch and held by no test: a still knight falls in 80 of 80 rides at the closer start (the soonest between second 20.9 and second 25.0, the median between second 55.5 and second 62.8 by window, 19 of 80 under 30 seconds) and in 80 of 80 at the old view (11 of 80 under 30 seconds). The first hit lands before second 5.0 in 26 of 80 rides at the closer start against 7 of 80 at the old view. What kills him is the Boar Raider's touch and hook.
- The lead's ruling of 8:28 AM MT, in two halves. First: no cure for the standing knight as such; a knight who is never ridden is meant to fall, and how soon is a question of the plan's numbers that goes to Brandon in a status. Second: the working rule of this addendum, for the player who has not yet taken hold: he reads the screen, he finds the stick, the level has opened after a wait; on a first run the caption `Hold to ride` is still on the screen. A hit in those seconds teaches nothing.
- The plan's own windows in which the knight cannot be hurt, whose ways this one follows: `safety_after_hit_s` = 0.50 (`game-plan/BALANCE.md`, D2), `lord_hit_grace_s` = 0.75, and `overlay_safety_s` = 0.4 after a hand or a chest closes (LR60).
- Nothing of it is built at this addendum's writing. The rider and field builder builds it, red first, in round T53 (the hurt is read in `src/sim/rider`).

## The rules

1. The window. At a level's start the knight takes no hurt from the level's first step until the first step on which the input carries a move that is not zero, or until `teach_ride_caption_s` seconds of the level's own steps are out, whichever comes first. A move is a move of the stick, the keys, the finger or the controller; a press that is no move (Pause, a button of the interface) does not end the window.
2. Once for a level. The window opens with the level's first step and never again in that level: not after a rise, not after Pause, not after a hand or a chest (which keep their own `overlay_safety_s`). A level begun anew (Retry, the next level, a level picked on the map) is a new level and has its window.
3. What "no hurt" is. No loss of health, no status laid on him and no knock that a hit would give. It does not start `safety_after_hit_s`: when the window ends, the next hit lands as any first hit.
4. What stays as it is. A foe's touch still pushes as it pushes today; the bodies do not let him through (the passing through bodies belongs to the grace after a hit, `game-plan/BALANCE-feel.md`, and is not given here). A foe's strike still plays, still spends its cooldown and still shows its mark. His own weapons strike from the first step as they do today. The clock, the waves and the foes' steps are not slowed or held.
5. Nothing is shown. No outline, no flash, no ring, no word and no sound say that the window stands. The caption `Hold to ride` of the first run is what it was.
6. Every level and every window. One clause for the ten levels of a land and for a lord's level, on the four windows, for every way of steering.
7. The stored rides. A ride whose input moves on its first step ends the window on that step and is the ride it was. The builder MEASURES which stored and judged rides move and names them; a ride that moves is recorded anew by its owner, and its count goes to the lead with the hand-in.
8. Undone by one line. The rule is named once in the rider's code and turned off by one line, with its test turned to match. If Brandon's word goes against it, that line is the whole of the undoing.

## What is UNKNOWN

- Whether Brandon wants it. He is told once, in a status of Dec 6, 2026, with the lead's recommendation to keep it.
- Whether 5.0 seconds is the right length. It is the caption's, chosen so that no number is added; play says.
- Whether a player uses it: stands still on purpose for five seconds while his weapons strike. The lead holds it for a small thing (the first wave is thin and the window never opens twice); no ride of it was made.
- How many stored rides move under rule 7. None is foreseen, since the riders steer from their first step; it is not measured.
- The figures of "The fact" are the riders builder's scratch, STATED; no test in the repo holds them.
