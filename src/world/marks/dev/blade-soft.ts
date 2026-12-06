// THE FACING BLADE WITH A SOFT EDGE, BY HAND, FOR A SHEET (the lead's row of Dec 5, 2026, 11:05 PM MT, on
// MARKS 38: "The stepped slanting sides at 300 percent: a row of yours for T51, your pick of the cure, a
// sheet first"). NOTHING OF THE GAME: the game's painter is ../facing.ts and stays as built until the lead
// has looked.
//
// WHY THE SIDES ARE STEPPED (READ: src/core/renderer.ts, `antialias: false`, `resolution: 1`): every shape
// laid by code is filled px by px, whole or not at all, so a slanting side is a stair of whole px; a danger
// mark's rim is the same. The blade is the one mark that is two slanting sides and little else, 5 to 17 px
// broad, lying still beside the knight.
//
// THE CURE TRIED HERE, the painter's own (no word of the renderer, the scene or the contract moves): each of
// the blade's two leaves, the hair and the core, is laid as `bands` leaves of the same shape, each grown or
// shrunk about the leaf's own middle (the point as far from all three sides) so that its three sides stand
// one after another across ONE device px about the true side (the sink's `pixelL`), and each at the strength
// that brings the leaves under it to an even share of the leaf's whole strength. Where the stair of one leaf
// steps, the next has not yet: the side passes through `bands` tones and no longer one. With `bands` 1, or a
// sink that names no px, this is the game's blade, part for part (paintBlade).
import type { WorldSink } from '../../../contracts/world';
import { FACING, bladeFoot, bladeNumbers, paintBlade, type Blade } from '../facing';

/** One leaf, foot at `foot` L from his place along `way`, `long` by `wide`, laid as `bands` leaves across one px. */
function leaf(sink: WorldSink, x: number, y: number, way: number, foot: number, long: number, wide: number, colour: number, strength: number, bands: number, px: number): void {
  // The leaf's middle: as far from its foot as from its two slanting sides.
  const inner = (long * wide) / (wide + 2 * Math.hypot(long, wide / 2));
  let under = 0;
  for (let k = 0; k < bands; k++) {
    // The sides of the k-th leaf stand this far outside the true side: from nearly half a px out to nearly half a px in.
    const out = px * (0.5 - (k + 0.5) / bands);
    const f = (inner + out) / inner;
    if (!(f > 0)) continue;
    // The strength over what lies under it, so the leaves so far come to (k + 1) shares of `bands` of the whole.
    const want = (strength * (k + 1)) / bands;
    const s = under < 1 ? 1 - (1 - want) / (1 - under) : 0;
    under = want;
    const mid = foot + inner + f * (long / 2 - inner);
    sink.add('tri', x + Math.cos(way) * mid, y + Math.sin(way) * mid, long * f, wide * f, way, colour, s);
  }
}

/** The blade at (x, y) along `way` with its sides across one px in `bands` tones. Gives the core's foot and point, in L. */
export function paintBladeSoft(sink: WorldSink, x: number, y: number, way: number, bands: number, n: Blade = bladeNumbers()): { near: number; far: number } {
  const px = sink.pixelL ?? 0;
  if (!(bands > 1) || !(px > 0)) return paintBlade(sink, x, y, way, n);
  if (!Number.isFinite(way) || !Number.isFinite(x) || !Number.isFinite(y)) return { near: 0, far: 0 };
  const near = bladeFoot(way, n);
  if (!Number.isFinite(near) || !(n.longL > 0) || !(n.wideL > 0)) return { near: 0, far: 0 };
  // The hair is the core's leaf grown about the core's own middle of length (../facing.ts, paintBlade: one middle for both).
  const hairLong = n.longL + n.hairL * FACING.hairLong;
  leaf(sink, x, y, way, near - (hairLong - n.longL) / 2, hairLong, n.wideL + n.hairL * FACING.hairWide, n.hair, n.hairStrength, bands, px);
  leaf(sink, x, y, way, near, n.longL, n.wideL, n.core, n.strength, bands, px);
  return { near, far: near + n.longL };
}
