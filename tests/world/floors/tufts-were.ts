// THE GAME'S ROW OF DECALS WITH THE TUFTS AS THEY WERE until the cut of Dec 7, 2026 (the tufts not all alike: look.ts,
// TUFT; the lead's ruling of 2:33 AM MT): the small stones and the flowers as painted and upright, the yellow named
// twice of three (look.ts at 2d26d2ec). Built from the game's own row, kind for kind, so that every other word of a
// kind is today's. Two tests read it: tufts.test.ts (the cut moved the tufts alone) and reading.test.ts (the records
// of the three blind readings are of the tufts as they then were). It types no number of the game.
import { DECALS, type DecalKind } from '../../../src/world/floors/look';

/** The kinds that are tufts, by the row's own name. */
export const TUFT_KINDS: readonly string[] = ['stones', 'flowers'];
const FLOWERS_WERE: readonly string[] = ['flowers_yellow', 'flowers_violet', 'flowers_yellow'];

export const DECALS_WERE: readonly DecalKind[] = DECALS.map((kind) => {
  if (!TUFT_KINDS.includes(kind.name)) return kind;
  const { sizes: _sizes, lean: _lean, ...plain } = kind;
  return kind.name === 'flowers' ? { ...plain, frames: FLOWERS_WERE } : plain;
});
