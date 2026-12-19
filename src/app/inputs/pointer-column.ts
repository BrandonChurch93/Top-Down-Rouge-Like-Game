// THE POINTER ON THE KNIGHT'S OWN COLUMN (row O4503, beside rows O4495 and O4502).
//
// kit/addenda/065: a pointer straight over or under the knight, beyond the dead zone, tells the side that
// stood, with the upright bearing (./face.ts). The page reckons the pointer's ground from its place in the
// window (./mouse.ts `groundOf`: view.x - view.w / 2 + (p.x / win.width) * view.w) and takes the knight's x
// from it. Each of those operations rounds. A pointer that lies on his column could so come out one rounding
// to the left or to the right of him: the side, which the raw sign decides (./face.ts `faceOfPointer`),
// turned, while the bearing on the steer's grid stayed upright.
//
// THE RULE. A place whose ground x lies within the rounding of that reckoning of the knight's x is on his
// column: it is handed on with the knight's x itself. Every other place goes on as it is.
//
// THE MEASURE is the arithmetic's own and no number of the game: `COLUMN_ROUNDINGS` times Number.EPSILON
// times the largest of the view's width, the view's x and the knight's x, in L.
// WHY SIXTEEN. Let u = Number.EPSILON / 2, the most one operation rounds by, M that largest measure, m the
// knight's x and v the view's; to the first order of u. A place p of the window whose true ground is m comes
// out of `groundOf` off by no more than u * (|v - view.w / 2| + 3 * |view.w / 2 + (m - v)| + |m|): the edge,
// the place with its share and the product, the sum. A place that was itself reckoned back from m by that
// formula turned round, and then put through `groundOf`, stays within
//   from the view's edge:   u * (5 * |view.w / 2 + (m - v)| + |m|),
//   from the view's middle: u * (2 * |m - v| + 4 * |view.w / 2 + (m - v)| + |v - view.w / 2| + |m|).
// Wherever the knight stands, in the view or far out of it, |m - v| <= 2 * M, so the most of these is
// 16.5 * u * M, which is 8.25 * Number.EPSILON * M. Sixteen is that nearly twice over. Four, which is enough
// for a knight inside the view, is not enough for one far out of it.
// It is far below anything a pointer can tell: in a view 32 L wide it is 1e-13 L, a few million-millionths
// of a pixel. IT IS NO DEAD BAND: a pointer a millionth of a pixel beside the column tells its own side.
//
// A measure that is no finite number (a view with no finite width or place) makes no column: the place goes
// on as it is.
//
// For the pointer's place alone, asked by the page before the reach is asked of the voice (`reachTold`, the
// one line src/app/game.ts `tellFace` asks the pointer's reach by). It reads no device, writes neither place,
// and touches no steer, thumb, stick or grid; the dead zone and its memory stay the voice's own.
import { groundOf } from './mouse';
import type { PointerVoice } from './pointer-voice';

/** How many roundings of the largest measure count as the knight's own column: the arithmetic's, see above. */
export const COLUMN_ROUNDINGS = 16;

/**
 * The pointer's place on the ground as the page hands it on: with the knight's x itself where it lies on
 * his column within the rounding of the reckoning, else as it is. `view`: the view's x and width, in L.
 */
export function overKnight(place: { x: number; y: number }, mount: { x: number; y: number }, view: { x: number; w: number }): { x: number; y: number } {
  const bound = COLUMN_ROUNDINGS * Number.EPSILON * Math.max(view.w, Math.abs(view.x), Math.abs(mount.x));
  return Number.isFinite(bound) && Math.abs(place.x - mount.x) <= bound ? { x: mount.x, y: place.y } : place;
}

/**
 * THE POINTER'S REACH AS THE PAGE ASKS IT (src/app/game.ts `tellFace`): the place in the window is reckoned
 * onto the ground (./mouse.ts `groundOf`), handed on with the knight's x where it lies on his column
 * (`overKnight`), and then asked of the voice (./pointer-voice.ts `PointerVoice.stands`), which judges its dead
 * zone and answers from its memory as before. No place: what the voice answers for none. One line for the
 * stepped place and the place where the pointer lies alike, so a test asks the very words the page rides by.
 */
export function reachTold(
  voice: Pick<PointerVoice, 'stands'>,
  place: { x: number; y: number } | null,
  win: Parameters<typeof groundOf>[1],
  view: Parameters<typeof groundOf>[2],
  mount: { x: number; y: number },
  deadL: number,
): { x: number; y: number } | null {
  return voice.stands(place === null ? null : overKnight(groundOf(place, win, view), mount, view), mount, deadL);
}
