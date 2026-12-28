# Addendum 013: the rear hoof point

Dec 3, 2026, 11:23 AM MT. Written by the manager (the chat the kit calls Project Planner: addendum 001, The name).

One topic: the mend that rule 8 of addendum 012 promised. The knight's painter has measured where the rear hooves touch, and this addendum makes the setting. Everything else in addendum 012 stands. One setting is made. No value of the plan changes and nothing under `game-plan/` changes. The lines quoted here were read on main 34a176cf.

## The setting

It is new and is written in the form of the plan's own cards. How the data takes a setting of an addendum is the Builder's to lay. The number is not typed in the code.

- `rider_rear_hoof_back_L` = 0.36 L

## The fact

- Rule 8 of addendum 012: `No number is made. The pick stands as built until the knight's painter has measured, on the mount's play picture, how far behind the ground pivot the rear hooves touch. That measure comes to the manager as one line, and the setting is then made by a mend of this addendum.`
- The plan's line. `game-plan/BALANCE-build.md`, line 149, the mutation Ember Hooves: `Lay a trail under the rear hoof point while travel speed meets the threshold below.` So the point is used while the mount travels, and not at a halt.
- As built (`src/sim/rider/index.ts`, where the rider writes the point after his place is final): `the rear edge of his body's circle, rider_body_radius_L behind his place`. That setting is 0.36 L (`game-plan/BALANCE-feel.md`, line 191). The contract's own word on the point (`src/sim/contract/types.ts`, at `rearHoof`): `The offset behind his place is a named setting of the data, never typed.`
- The measure. STATED by the Builder in its mail to the manager of Dec 3, 2026, 10:01 AM MT, as the knight's painter's words, MEASURED by the painter's script on the mount's keys with the hooves told by eye at 400 percent: `the Destrier's rear hooves touch 0.138 and 0.289 L (gallop key 2), 0.636 L (key 3) behind the ground pivot, mean 0.354 L against 0.36 L as built (rider_body_radius_L); at a halt 0.213 to 0.433 L, mean 0.302 L.` The Builder's reading in the same mail: `the pick as built sits on the gallop's mean; a setting of 0.36 L would change nothing drawn.`
- One mount's stats are every mount's. `game-plan/GAME-PLAN-systems.md`, line 378: `All mounts are cosmetic with the same stats (spine, D32).`

## The rules

1. Rule 8 of addendum 012 is closed by this addendum. The rear hoof point lies `rider_rear_hoof_back_L` behind the knight's place, along his heading, which he keeps while he stands. The code reads that name where it reads `rider_body_radius_L` for the point today. Nothing else that reads `rider_body_radius_L` changes.
2. Why 0.36 L. The trail is laid in travel, so the gallop's measure is the one that counts, and the halt's is not used. The gallop's mean lies 0.006 L from the build's number (the manager's sums). A setting equal to the build keeps every picture and every recorded ride as it is, and the hooves were told by eye. So the number is the build's, and it now stands under its own name: a change to the body's circle no longer moves the trail, and a change to the trail no longer moves the body.
3. One setting serves every mount, by line 378. When a further mount's play picture exists, its painter gives the manager the same one line: where the rear hooves touch behind the ground pivot in the gallop, and the mean. No tolerance is made here. Where the trail then reads as laid beside a mount's hooves, the painter says so in that line, and the manager rules then.
4. Brandon. The number is the manager's, made in his place, and his word replaces it. It goes into the manager's list for him as one line with its lever, which is the number itself.

## What is UNKNOWN

- The measure on any mount but the Destrier. None has come to the manager.
- How the trail reads under the hooves at play size. Brandon's to judge at a play review.
