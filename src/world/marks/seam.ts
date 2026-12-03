// The words of the seam this part reads that src/contracts/world.ts of main does not carry yet: each is on
// the scene's branch with its request (kit/REQUESTS.md) and is read here, in one place, so that this part
// compiles and paints the same on a main with them and on one without. Where a word is absent the painters
// lay what they laid before it. To be taken away, with its casts, when the contract of main names them all.
import type { WorldItem, WorldKind, WorldShape, WorldSink } from '../../contracts/world';

/** R29 (the scene's SCENE 18): the rules' two ticks of a mark, on the items of the rows hazard, warning and shot. */
export interface MarkTicks {
  readonly liveAt?: number | undefined;
  readonly endAt?: number | undefined;
}

/**
 * R30 (SCENE 18): the player's `highlight_enemy_attacks` and the word of his `danger_mark_palette`.
 * R28 (SCENE 22): a part of a danger mark's wash, counted by the one who shows the scene, which lays a wash on
 * no pixel where `mark_overlap_wash_cap` washes of marks laid earlier lie.
 */
export interface MarkSink {
  readonly highlightAttacks?: boolean;
  readonly markPalette?: string;
  wash?(shape: WorldShape, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number): void;
}

export const ticksOf = (it: WorldItem): MarkTicks => it as WorldItem & MarkTicks;
export const sinkOf = (sink: WorldSink): WorldSink & MarkSink => sink as WorldSink & MarkSink;

/** R38 (SCENE 18): the row of a body's health mark. */
export const HEALTH = 'health' as WorldKind;
/** R27 (SCENE 18; src/contracts/world.ts, WorldItem.look): the look of an entry mark of a boss's call, on the row `warning`. */
export const WARNING_ENTRY = 'entry';
