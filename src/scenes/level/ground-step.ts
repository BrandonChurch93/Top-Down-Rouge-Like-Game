// The step of the sides of the ground looks' one texture and the names of its nodes (ground-cap.ts), in a
// file with nothing of the engine in it: a script of node and a test read them as the scene does
// (dev/ground-textures.mjs; tests/scenes/level/run.ts).

/** The name of each of the two turns of the picture about the ground looks' layer (a test and a dev page find them by it). */
export const CAP_TURN = 'ground cap turn';
/** The name of the sprite that shows the ground looks' one texture. */
export const CAP_SHOWN = 'ground cap shown';

/**
 * The same of the Censer's smoke outside a mark, which has a second texture of its own (kit/addenda/022 and
 * 049; view.ts, SMOKE_LAYER): the name of each of the two turns about the smoke's layer, and of the sprite
 * that shows the smoke's texture.
 */
export const SMOKE_TURN = 'smoke cap turn';
export const SMOKE_SHOWN = 'smoke cap shown';

/**
 * The step of the texture's sides, in pixels of the screen. PICK (the lead's order of Dec 5, 2026, 8:18 PM MT:
 * "sized to the rectangle in steps (not powers of two), grown when needed", names no step): 128, so that a
 * look that breathes by a few pixels makes no new texture at every picture, and the texture is never more
 * than one step over the rectangle on a side. A fact of the card's memory, no number of the game. To undo:
 * this one number.
 */
export const CAP_STEP_PX = 128;

/** The side of the texture for a side of the rectangle, both in whole pixels: the next whole step at or over it. */
export function capSide(px: number): number {
  if (!(px > 0)) throw new Error(`A side of the ground looks' rectangle is above 0, got ${px}`);
  return Math.ceil(px / CAP_STEP_PX) * CAP_STEP_PX;
}
