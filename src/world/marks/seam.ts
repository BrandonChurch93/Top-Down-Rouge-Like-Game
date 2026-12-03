// The words of the seam this part reads that src/contracts/world.ts of main does not carry yet. Each is read
// here, in one place, so that this part compiles and paints the same on a main with it and on one without.
// Where a word is absent the painter paints as it painted before. Each is to be taken away, with its cast,
// when the contract names it.
//  - `wash` (kit/REQUESTS.md R28, SCENE 22, on the scene's branch).
//  - `mark` (asked with MARKS 6, the lead's mail of Dec 3, 2026, 7:55 AM MT): the kind of a hazard's printed
//    footprint, by which a swept shot's line is told from a charge's lane.
import type { WorldItem, WorldShape, WorldSink } from '../../contracts/world';
import type { HazardMark } from '../../sim/contract/index';

/**
 * R28 (SCENE 22): a part of a danger mark's wash, counted by the one who shows the scene, which lays a wash on
 * no pixel where `mark_overlap_wash_cap` washes of marks laid earlier lie.
 */
export interface MarkSink {
  wash?(shape: WorldShape, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number): void;
}

export const sinkOf = (sink: WorldSink): WorldSink & MarkSink => sink as WorldSink & MarkSink;

/** The kinds of a printed footprint, as the rules' contract names them (src/sim/contract/types.ts, HazardMark). */
export type MarkKind = HazardMark['kind'];

/**
 * The kind of the printed footprint of the hazard an item of the rows `hazard` and `warning` shows, where the
 * scene writes it on the item as `mark` (the rules' `Hazard.mark.kind`); undefined where it does not.
 */
export const markOf = (it: WorldItem): string | undefined => (it as WorldItem & { mark?: string }).mark;
