// The arithmetic of the dev page's MEASURE of the ground effects (dev.ts, groundSum; the manager's
// BUILD-33 11 (b); game-plan/BALANCE-weapons.md l.1211). No picture, no state, no number of the game:
// four readings of one channel of one pixel.

/** A channel at its whole: the canvas's own range. */
export const CHANNEL_FULL = 255;

/**
 * What the ground effects lay on one place, by one channel: `whiteWith` and `blackWith` are the picture on a
 * flat white floor and on a flat black floor with the effects, `whiteWithout` and `blackWithout` the same
 * two without them. The place counts only where the floor is BARE without the effects: the white floor at
 * its whole and the black floor at none. Then the share of the floor the effects take away is their opacity
 * there, 1 - (white less black, with them) / the whole; light laid added counts by what it adds over black.
 * Anything else on the place (a body, a shadow, another light) gives null: there the white floor may stand
 * at its whole with the effects and without, and their share cannot be told from it. The first rule of this
 * tool (the place counts where white less black without the effects is over half the whole) divided by a
 * floor that was not bare, and read 0.574 on a place where the effects laid 0.345.
 */
export function laidOnBareFloor(whiteWith: number, blackWith: number, whiteWithout: number, blackWithout: number): number | null {
  if (whiteWithout !== CHANNEL_FULL || blackWithout !== 0) return null;
  return 1 - (whiteWith - blackWith) / CHANNEL_FULL;
}
