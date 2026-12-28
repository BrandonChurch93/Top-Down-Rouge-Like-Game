# Addendum 005: a giant's loop does not wait

Dec 2, 2026, 7:28 PM MT. Written by the manager (the chat the kit calls Project Planner: addendum 001, The name).

One topic: what a giant's loop does at an inherited slot when the rider is out of the move's range. The plan's words carry two readings. The Builder built the first and measured it; this addendum rules the second. No setting of the game changes and none is made. Nothing under `game-plan/` changes.

## The fact

- The plan's words. `game-plan/ENEMIES-bosses.md`, line 614: `Loop for every giant: inherited move, rest, inherited move, rest, added attack, opening`. `game-plan/ENEMIES-behaviours.md`, line 103, the When of the Giant Hook: `One of two inherited slots per giant loop`, then `Try if rider is within 2.13 L in front, feet clear and route safe; otherwise continue regular giant approach.` Neither line says what the loop does when the try fails.
- The first reading, as built in `src/sim/boss/` on main e8571363: the slot waits until the rider comes into range. It is a fair reading of those words.
- MEASURED by the Builder's boss agent, STATED in the Builder's mail to the manager on its picks, Dec 2, 2026: a rider who only rides away inside the ring, 4.0 L/s against the giant's 2.4 L/s, gets 0 openings in 300 s, with no Hook, no Warcry Rally and no helpers. A rider in range gets one opening of 2.0 s every 8.6 s. The Breaker does not stall.
- Why the first reading is not kept. A boss's body hurts only in a strike (`ENEMIES-bosses.md`, line 128), so a giant that starts no move is no danger at all. Card G1 writes the Warcry Rally at any range, once per loop (line 627), and `game-plan/BALANCE.md`, line 688, counts the Giant Swarmer's helpers as `up to 6 a loop`: both count on a loop that comes round. The plan's other loops say what a place does when its range fails: the Breaker's (line 253) and the Warlord's (line 481).
- STATED, what games of this kind do. Survivor.io's first two bosses reach a player who keeps away, one with three shots and one with a charge ([Pro Game Guides](https://progameguides.com/survivor-io/how-to-clear-chapters-1-10-in-survivor-io/)). Of Halls of Torment: `A lot of bosses have telegraphed and patterned attacks` ([Prima Games](https://primagames.com/tips/halls-of-torment-tips-and-tricks-for-beginners)). Whether either game has a boss whose pattern waits for the player to come near is UNKNOWN.

## The rules

1. An inherited slot is a length of the loop and not a wait. It stays open for as long as its own move lasts: the tell, the strike and the recovery of the giant's inherited card, at their plain values. For the Giant Hook that is 0.90 + 0.10 + 0.50 = 1.50 s. Read the three from the data by name. No number is typed and no setting is added.
2. While the slot is open the giant goes on walking at the rider, as the card's `otherwise continue regular giant approach` has it, and tries on every tick. On the first tick the card's When holds, the move starts and plays whole, as built.
3. A slot that closes with no move started is passed. The loop goes on as it does after a move: the land's rest, then its next place.
4. The added attack and the opening stay as written. So the Giant Swarmer's Warcry Rally and its opening come in every loop. In land 1, the first loop's 0.2 s on each tell aside, a loop lasts 8.6 s when both slots are passed, and 8.6 s when both moves start on their slot's first tick. A move that starts later in its slot makes the loop longer by the time the slot had been open, at most 1.50 s a slot.
5. The same holds for the inherited slot of every giant. The four inherited cards write the same words (`ENEMIES-behaviours.md`, lines 103, 152, 190 and 227): Giant Hook, Giant Cut-in, Giant Shield Shove and Giant Ram.
6. Not ruled here: a giant's added attack whose When names a range. G2 has 2 to 6 L, G3 has 3 L or more, G4 has within 4 L (`ENEMIES-bosses.md`, lines 637, 648 and 658). Build each as its card writes it. When one is built, measure the rider who stays out of its range for 300 s, as the boss agent did here, and mail the manager the reading in one line.
7. The test that proves it: the rider who only rides away for 300 s meets the Warcry Rally and an opening in every loop. The rider in range reads as before.
8. Play review 1. Name this there in one line. It is the manager's ruling on two readings of the plan, and Brandon's word replaces it. The lever is how long an inherited slot stays open; the first reading is its far end.

## What is UNKNOWN

- How it plays. Whether six helpers a loop press a rider who keeps away hard enough is Brandon's to say at Play review 1.
