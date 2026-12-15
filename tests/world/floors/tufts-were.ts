// THE GAME'S ROW OF DECALS WITH THE TUFTS AS THEY WERE until the cut of Dec 7, 2026 (the tufts not all alike: look.ts,
// TUFT; the lead's ruling of 2:33 AM MT): the small stones and the flowers as painted and upright, the yellow named
// twice of three (look.ts at 2d26d2ec). Built from the game's own row, kind for kind, so that every other word of a
// kind is today's (the pictures of both rows are named here as they were, since the second cut of Dec 7, 2026
// gave each row one more). Two tests read it: tufts.test.ts (the cut moved the tufts alone) and reading.test.ts (the records
// of the three blind readings are of the tufts as they then were). It types no number of the game.
import { DECALS, type DecalKind } from '../../../src/world/floors/look';

/** The kinds that are tufts, by the row's own name. */
export const TUFT_KINDS: readonly string[] = ['stones', 'flowers'];
const FLOWERS_WERE: readonly string[] = ['flowers_yellow', 'flowers_violet', 'flowers_yellow'];
// THE SIX PICTURES until the second cut of Dec 7, 2026 (two pictures more: the lead's ruling of 5:44 AM MT on the
// sheet of more pictures of tufts, "the two violet tufts (4) and the six cobbles (6) are cut in, the yellow crescent
// stays out"): each row's pictures as look.ts named them at 1f68412c, and the two that were ruled in, by name.
const STONES_SIX: readonly string[] = ['stones_a', 'stones_b', 'stones_c', 'stones_d'];
const FLOWERS_SIX: readonly string[] = ['flowers_yellow', 'flowers_violet'];
/** The two pictures ruled in, each under its row's name. */
export const RULED_IN: Readonly<Record<string, readonly string[]>> = { stones: ['stones_e'], flowers: ['flowers_violet_b'] };
/** The take the two were cut from, as frames.json names a frame's original. */
export const RULED_IN_TAKE = 'assets-src/floor-la1/original/floor_tufts_t2.png';

/** The row until the first cut: the tufts as painted and upright, the yellow named twice of three, six pictures. */
export const DECALS_WERE: readonly DecalKind[] = DECALS.map((kind) => {
  if (!TUFT_KINDS.includes(kind.name)) return kind;
  const { sizes: _sizes, lean: _lean, offLots: _offLots, ...plain } = kind;
  return { ...plain, frames: kind.name === 'flowers' ? FLOWERS_WERE : STONES_SIX };
});

/** The row between the two cuts (look.ts at 1f68412c): today's sizes and lean, the six pictures. */
export const DECALS_SIX: readonly DecalKind[] = DECALS.map((kind) => {
  if (!TUFT_KINDS.includes(kind.name)) return kind;
  const { offLots: _offLots, ...on } = kind;
  return { ...on, frames: kind.name === 'flowers' ? FLOWERS_SIX : STONES_SIX };
});

/**
 * Today's row with the small stones and the flowers lying on the paving still, as they lay until the cure of row
 * O3352 (look.ts, `offLots`; the lead's rulings of Dec 12, 2026, 6:11 and 7:38 AM MT): every other word of every kind is today's. The two rows
 * above are without that word too, so that a row as it was is held against this one tuft for tuft; that the cure
 * only takes tufts away is held on its own (stones-off-paving.test.ts, flowers-off-paving.test.ts,
 * off-paving-laid.test.ts, tufts.test.ts).
 */
export const DECALS_ON_LOTS: readonly DecalKind[] = DECALS.map((kind) => {
  if (kind.offLots === undefined) return kind;
  const { offLots: _offLots, ...on } = kind;
  return on;
});
