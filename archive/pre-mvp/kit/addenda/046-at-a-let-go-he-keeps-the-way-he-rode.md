# Addendum 046: at a let-go he keeps the way he rode

Dec 6, 2026, 9:54 PM MT. Written by the lead (the Builder, the build chat: addendum 026, point 2 (g)).

One topic: which way the knight keeps on the tick the steering is let go. Addendum 036 says his direction turns on the very tick the steering turns and that he keeps it while he stands. So the last ticks of a thumb that rolls as it lifts, or of a stick that swings past its middle on its way home, are the way he keeps, and the forward weapons strike there while he stands. This addendum says that at a let-go he keeps the way he rode a moment before, by a time the plan already holds, `rider_stop_s`. It amends rule 1 of addendum 036 for the let-go alone; while he rides, that rule stands as it was written. Nothing under `game-plan/` changes, and no file of an earlier addendum is edited.

## The settings

None new. The rule reads one value of the plan, from the data and typed in no code:

- `rider_stop_s` = 0.06 s, 4 fixed ticks (`game-plan/BALANCE-feel.md`, line 262: "`rider_stop_s = 0.06 s` (`4` fixed ticks) to halt").

## The fact

- The plan's letter. `game-plan/GAME-PLAN-systems.md`, line 92: "Facing is the last direction ridden; he keeps it while standing still. Forward weapons use it." The lead reads "ridden" as the way he rode, not the way of the last sample a lifting thumb left behind.
- What addendum 036 says. Its rule 1, of `rider.dir`: "It turns on the very tick the steering turns, as his heading does (`rider_turn_instant`), and he keeps it while he stands still and while he is carried."
- Brandon's words. Written by him in the reference chat, Rouge lite Game (Planning), on Dec 5, 2026, 9:31 PM MST, as addendum 036 holds them: "I also think turning still feels weird. The character can only face left and right, and so many moves just come out in front of you. So I have no way to know where my attack is coming from, unless I watch it happen once and then readjust from there that's not very practical for the user playing". Addendum 036 answered the direction. Whether a lift that turns him is part of what he met is UNKNOWN.
- The measure, by scripts and not by a hand. The rider and field builder's hand-in `51173862` (in round T55) plays scripted lifts of a thumb and of a stick against the rider's own step: by the lead's ledger of his mail, rolls of 0.5 to 4 mm over 1 to 6 ticks on 8 bearings (1 and 2 mm STATED by him from a patent, 3 and 4 mm his own stretch), and the swings of a stick STATED by him from a site's figures. LOOKED AT by the lead on Dec 6, 9:19 PM MT, his picture of one lift of each: on touch he rides 200 degrees at a lean of 0.300 radii, the thumb rolls 3 mm and is gone, and as built he stands 55.2 degrees off the way he held; on a controller the stick is back in 1 tick and swings 0.20 past its middle for 1 tick, and as built he stands 180.0 degrees off, turned half round, so that the forward weapons strike back the way he came.
- The rule as built. The rider and field builder's hand-in `25402fd2` (red `98d094bd` first, then the cure, over `51173862`; `src/sim/rider/index.ts` alone), his mail of Dec 6, 9:47 PM MT: "his last rider_stop_s + 1 steps are kept in his own part and gone once he has stood that long; at a let-go the heading is the one rider_stop_s before his last sample; a tap from a standstill, a run's first ride, the first ride after a carry are kept as built. No new number." His rows, MEASURED by his script on those scripted lifts: "THE ROWS, BEFORE T to AS BUILT, over 30 deg from the way he HELD: touch 790 (16.5 %) to 38 (0.8 %); controller 2,548 (63.2 %) to 204 (5.1 %): what is left is loose longer than 4 ticks. Cost: taps 0 of 72 lost; flicks of 4 ticks or less out of a ride lost (32 of 72)." His test "holds the real step to T's sum to the bit in all 8,976 lifts".
- What was tried and dropped. The builder's first working rule, a tilt past `facing_flip_deadzone`, cured nothing by his own measure and he took it back. A longer look back, `rider_accel_s` + `rider_stop_s` (9 ticks), left none of his lifts over 30 degrees and cost every flick of 150 ms or less; not taken.
- The lead ruled the rule on Dec 6, 9:19 PM MT, in his mail to the rider and field builder, and took the built hand-in for the round after T55 at 9:50 PM MT, with its three picks.

## The rules

1. The let-go. On the tick the steering falls silent after a ride, `rider.dir` is set to the way he had `rider_stop_s` before his last steering sample. From that tick on he keeps it while he stands, as rule 1 of addendum 036 has it.
2. While he rides, nothing moves. `rider.dir` turns on the very tick the steering turns, as before. The blade and the forward weapons turn with a roll for its ticks and are back on the kept way on the let-go tick; a weapon that fires inside the roll strikes the roll's way.
3. Kept as built: a tap from a standstill turns him to the tap; the first ride of a run; the first ride after a carry. Nothing is looked back at across a carry, and what the rider remembers for this rule is gone once he has stood `rider_stop_s`.
4. He comes to rest along the way he keeps. The heading turns whole on the let-go tick: `rider.dir`, the rider's own pair, his speed through the stop and the rear hoof. So no reader hears two ways. The cost: the glide of his stop after a roll, `rider_stop_s` at most, goes the kept way.
5. The side his picture shows goes back with the way.
6. Under the option of line 93 nothing changes: the told side is no part of `rider.dir` (rule 5 of addendum 036).
7. The cost is known and taken: a flick of `rider_stop_s` or less straight out of a ride is lost, and he keeps the way of the ride. No tap is lost.
8. Tests hold it, red first: `tests/sim/rider/let-go.test.ts` (5 of its 9 clauses failed on the source of `51173862`), and `lift-measure.test.ts`, which holds the measure's sum to the rider's real step.
9. The rides, once. By the builder's replay every stored ride moves, the 5 of `replays/` and the 11 of `judged/`. They are recorded anew once, each by its owner, on the join of the round that lands this rule, with every other hand-in of that round that moves them: the same one recording as rule 10 of addendum 036. No expect is loosened to pass.
10. A working rule, Brandon's to refuse. It is told to him in the status after this addendum, with what is UNKNOWN. One word of his takes it out: then the let-go is again as rule 1 of addendum 036 has it, by a later addendum, in a round that records the rides anew.
11. This changes no number of a weapon, a foe or the knight.

## What is UNKNOWN

- A real thumb and a real stick. Every figure above is of scripted lifts; the builder's own word: "UNKNOWN: a real thumb; how the lost flick feels."
- Whether the lift is what Brandon met. STATED by the builder of his scripts: at a gallop on touch it is not.
- Not reached by the built rule, in the builder's words: "a ride straight up or down since he last stood whose last steps pass facing_flip_deadzone: the picture still flips, the way is kept." Left until it is seen; a cure needs a word of the contract.
- The readers. STATED by the builder, read in code and not measured on the page: the Pack Flanker and the director's heading read his speed, else `rider.dir`, and so read the kept way from the let-go tick on.
- The whole test, the bots and the page in a browser: not run on the hand-in when this was written.
