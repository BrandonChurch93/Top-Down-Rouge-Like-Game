// A colour between two: the one mix the bodies' painters and the ice share. The layout of a colour 0xRRGGBB,
// no number of the game.

/** A channel of a colour 0xRRGGBB: its mask and where red and green stand. */
const BYTE = 0xff, RED_SHIFT = 16, GREEN_SHIFT = 8;

/** A colour between two, channel by channel: `share` 0 the first, 1 the second. */
export function mixRgb(a: number, b: number, share: number): number {
  const ch = (shift: number): number => Math.round(((a >> shift) & BYTE) + (((b >> shift) & BYTE) - ((a >> shift) & BYTE)) * share) << shift;
  return ch(RED_SHIFT) | ch(GREEN_SHIFT) | ch(0);
}
