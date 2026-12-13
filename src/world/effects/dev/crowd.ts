// WHO STANDS ABOUT THE KNIGHT ON ONE STEP: the search of a ride for a still of him in a crowd (the knight painter's row kp131, Dec 13, 2026,
// by floor reader 2, 7:52:56 AM MT: "in a crowd of Land 1 with foes on every side within about three of his lengths and none over him").
// A measure's helper of the dev page and of the stills tool; nothing of the game reads it and it changes nothing. It holds no number of
// the game: the reach is the caller's (the tool's word `--crowd`, in L), the rounds are the rules' own (the state's places and radii).
//
// THE READING, the knight painter's yes of Dec 13, 2026, 8:09:38 AM MT: "no foe whose own round reaches his round on that step, and at least
// one foe's middle in each of the four quarters about him within the reach". PICK (the plan names no such search; it is a measure's):
// the four quarters are cut by the two diagonals through his middle, RIGHT, DOWN, LEFT, UP as a picture lays them (y grows down); a middle
// on a diagonal goes to RIGHT or LEFT; "reaches" is the two rounds overlapping, and two that only touch do not. To undo: this file alone.

/** A round on the ground as the rules hold it: its middle and its radius, in L. */
export interface Round { x: number; y: number; r: number }

/** What a step says of the crowd about the knight. */
export interface Crowd {
  /** The reach asked, in L, from his middle to a foe's middle. */
  reachL: number;
  /** The foes whose middle lies within the reach (the rim counts). */
  within: number;
  /** Of those, how many in each quarter about him: right, down, left, up. One whose middle is his own is in none. */
  quarters: [number, number, number, number];
  /** True where no quarter is empty. */
  everySide: boolean;
  /** The foes whose round overlaps his, near or far. */
  over: number;
}

/** The crowd about `knight` among `foes`, by middles within `reachL`. Reads; changes nothing. */
export function crowdAbout(knight: Round, foes: readonly Round[], reachL: number): Crowd {
  const quarters: [number, number, number, number] = [0, 0, 0, 0];
  let within = 0, over = 0;
  for (const f of foes) {
    const dx = f.x - knight.x, dy = f.y - knight.y;
    const d = Math.hypot(dx, dy);
    if (d < knight.r + f.r) over++;
    if (d > reachL) continue;
    within++;
    if (dx === 0 && dy === 0) continue;
    if (Math.abs(dx) >= Math.abs(dy)) quarters[dx > 0 ? 0 : 2]++;
    else quarters[dy > 0 ? 1 : 3]++;
  }
  return { reachL, within, quarters, everySide: quarters.every((n) => n > 0), over };
}

/**
 * The dev page's answer on a step (dev.ts, crowdNow): the crowd, and what the state and the scene's own list say there.
 */
export interface CrowdNow extends Crowd {
  /** The step of the rules the answer is of. */
  tick: number;
  /** The view's zoom as the state holds it on that step (State.view.zoom). */
  viewZoom: number;
  /** The enemy danger marks the scene lists on the picture last shown, each said once. */
  marksListed: number;
  /** The looks of those marks whose shape holds the knight's ground point (src/scenes/level/in-mark.ts, inHazardItem). */
  marksUnder: string[];
  /** The scene's own answer at his ground point (in-mark.ts, inMark: inside a drawn enemy danger mark, or near a drawn enemy missile). */
  inMark: boolean;
}
