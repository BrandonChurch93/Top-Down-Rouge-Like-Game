# The contract builder's record

The record of this part is the journal `work/INTEGRATION.md` (every section: the plan, the test, the pick or the reading, what was measured, what is not held). This sheet points there and lists what was decided inside the part under rule 24 (the lead, Dec 9, 2026, 1:08 PM MT), each with its reason.

## Decided under rule 24

- `WorldItem.flinchAt` stands behind `sweepAt`, not right behind `hitAt` (Dec 9, 2026, 1:42 PM MT). Reason: `tests/sim/contract/world-sweep-at.test.ts` holds `sweepAt` as the line right after `hitAt`; the order of an interface's fields says nothing to a reader. To undo: move the line.
- The words on `BossFight.openIds` go in the sha that holds the three rides of row O2307, for the rules round (Dec 9, 2026, 12:31 PM MT; the lead's yes of 12:33 PM MT). Reason: they must land with or after the boss builder's `29f34c81`, which is held for that round.
- In a test, a Small Child is a body with a parent, no part of a boss, whose parent stood before with the same body word and is gone (`tests/sim/integration/children-cleared-ride.test.ts`). Reason: no public word of the contract names a child. To undo: read the roster's own word where a later rev lays one.
- Row O1991 stays open after the kiter's sweep of 126 rides with 0 faults. Reason: the sweep is a probe's and ends 40 s past the first fight.
- This journal stays the record; this sheet is its door. Reason: one place for the measures, as before.
- The bed's named ride that ends by a Clear is seed 20261216 (Dec 9, 2026, 3:23 PM MT; it was 20261204). Reason: over the three cures of `d4f13ee6` the old seed ends in the second fight; of the same twenty seeds one clears, and the lead's order of Dec 6 says to find the ride by seed with the rules and the data untouched. To undo: the seed's line of `tests/sim/integration/run-clear.test.ts`.
