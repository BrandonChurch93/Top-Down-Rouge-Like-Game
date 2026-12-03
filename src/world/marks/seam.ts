// The one word of the seam this part reads that src/contracts/world.ts of main does not carry yet: it is on
// the scene's branch with its request (kit/REQUESTS.md R28, SCENE 22) and is read here, in one place, so
// that this part compiles and paints the same on a main with it and on one without. Where it is absent the
// painter lays its wash as it laid it before. To be taken away, with its cast, when the contract names it.
import type { WorldShape, WorldSink } from '../../contracts/world';

/**
 * R28 (SCENE 22): a part of a danger mark's wash, counted by the one who shows the scene, which lays a wash on
 * no pixel where `mark_overlap_wash_cap` washes of marks laid earlier lie.
 */
export interface MarkSink {
  wash?(shape: WorldShape, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number): void;
}

export const sinkOf = (sink: WorldSink): WorldSink & MarkSink => sink as WorldSink & MarkSink;
