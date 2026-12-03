// The words of the seam this part names for itself. Nothing of the seam is read by a cast any more: `mark`
// (asked with MARKS 6, the lead's mail of Dec 3, 2026, 7:55 AM MT), `wash` (R28) and `flashing` are the
// contract's own (src/contracts/world.ts, WorldItem.mark; main 2b954df4, T31).
import type { HazardMark } from '../../sim/contract/index';

/** The kinds of a printed footprint, as the rules' contract names them (src/sim/contract/types.ts, HazardMark). */
export type MarkKind = HazardMark['kind'];
