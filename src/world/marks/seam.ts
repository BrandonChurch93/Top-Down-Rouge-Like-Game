// The words of the seam this part reads that src/contracts/world.ts of main does not carry yet. Each is read
// here, in one place, so that this part compiles and paints the same on a main with it and on one without.
// Where a word is absent the painter paints as it painted before. Each is to be taken away, with its cast,
// when the contract names it.
//  - `mark` (asked with MARKS 6, the lead's mail of Dec 3, 2026, 7:55 AM MT; SCENE 27, for t31): the kind of
//    a hazard's printed footprint, by which a swept shot's line is told from a charge's lane.
// Taken away since: `wash` (R28) and `flashing` are the contract's own on main d2f4fe5b (T30).
import type { WorldItem } from '../../contracts/world';
import type { HazardMark } from '../../sim/contract/index';

/** The kinds of a printed footprint, as the rules' contract names them (src/sim/contract/types.ts, HazardMark). */
export type MarkKind = HazardMark['kind'];

/**
 * The kind of the printed footprint of the hazard an item of the rows `hazard` and `warning` shows, where the
 * scene writes it on the item as `mark` (the rules' `Hazard.mark.kind`); undefined where it does not.
 */
export const markOf = (it: WorldItem): string | undefined => (it as WorldItem & { mark?: string }).mark;
