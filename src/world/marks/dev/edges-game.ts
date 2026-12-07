// A dev page's views of the GAME'S OWN edges' listing (src/contracts/world.ts, WorldItem.edges: a danger
// mark's two edge lines, listed once more after the last weapon's shape), for the strip of a crowd walking
// across a rim (the lead's order of Dec 7, 2026, 4:25 AM MT: "one strip of 12 steps of the clock of the
// game ... of a crowd WALKING across a rim, with the count of the pixels of the edge that change from one
// step to the next"). The game is not changed: the page names a painter over the register's own
// (dev/own-mark.ts), as dev/line-game.ts does for the pale line.
//   the picture as built     the edges as the game lays them, less every box, each end with the fade;
//   `off`                    the item with `edges` is not laid: a still held against it says which pixels
//                            the edges' listing drew;
//   `whole`                  the item with `edges` laid into a sink whose three words of boxes say nobody
//                            (no knight, no maker's box, no body, no health mark): the lines uncut.
// The lead's ruling of Dec 3, 2026, 11:33 PM MT: a stand-in on a dev page is read back from the DRAWN
// picture. A throw of the page must never stop the picture: the game's own painter is called as it stands.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { overOwnMark } from './own-mark';

/** What the page shows of the game's edges: see the head of this file. */
export type EdgesShow = 'off' | 'whole';
export const EDGES_SHOWS: readonly EdgesShow[] = ['off', 'whole'];

let show: EdgesShow | null = null;
let built: WorldPainter | null = null;
/** How many items with `edges` reached the page so far: none means the scene lists none. */
let seen = 0;

const overMark: WorldPainter = (it: WorldItem, sink: WorldSink) => {
  if (!it.edges) { built!(it, sink); return; }
  seen++;
  if (show === null) { built!(it, sink); return; }
  if (show === 'off') return;
  const nobody = Object.create(sink) as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  nobody.riderBox = () => null;
  nobody.laidBox = () => null;
  nobody.coverBox = () => null;
  built!(it, nobody);
};

/** Show the game's edges in one of the page's ways from now on (`null`: the game as built). To be called once the door was. */
export function edgesGame(which: EdgesShow | null): void {
  show = which;
  // One view of a page stands on a mark's line at a time, the last put; under it the game's own (dev/own-mark.ts).
  const own = overOwnMark(overMark);
  if (own !== null) built = own;
}

/** How many items with `edges` reached the page so far. */
export function edgesSeen(): number {
  return seen;
}
