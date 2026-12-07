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
//   `square`                 the lines less every box the page reads of the sink, each cut end SQUARE (no
//                            step of the fade), as they were before the fade (paint.ts, edgesLess);
//   `faded`                  the same read of the boxes, each end with the fade's steps: THE PROOF OF THE
//                            PAGE'S READ, for a still of it must be the picture as built, pixel for pixel.
// The page reads the boxes as the painter does (paint.ts, edgesOf: the knight's, the maker's where the
// mark has one, then the sink's list from 0 to the first null); `faded` says whether it read them alike.
// The lead's ruling of Dec 3, 2026, 11:33 PM MT: a stand-in on a dev page is read back from the DRAWN
// picture. A throw of the page must never stop the picture: the game's own painter is called as it stands.
import type { LaidBox, WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { EDGE_FADE } from '../numbers';
import { edgesLess } from '../paint';
import { overOwnMark } from './own-mark';

/** What the page shows of the game's edges: see the head of this file. */
export type EdgesShow = 'off' | 'whole' | 'square' | 'faded';
export const EDGES_SHOWS: readonly EdgesShow[] = ['off', 'whole', 'square', 'faded'];

/** The boxes a mark's edges are laid less, read of the sink as paint.ts reads them (edgesOf). Null: nothing is to be laid. */
function boxesOf(it: WorldItem, sink: WorldSink): LaidBox[] | null {
  if (!sink.riderBox || !sink.coverBox) return null;
  const read: LaidBox[] = [];
  const into = (b: LaidBox): boolean => {
    if (!Number.isFinite(b.x0) || !Number.isFinite(b.y0) || !Number.isFinite(b.x1) || !Number.isFinite(b.y1)) return false;
    if (b.x1 > b.x0 && b.y1 > b.y0) read.push({ x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 });
    return true;
  };
  const rider = sink.riderBox();
  if (rider && !into(rider)) return null;
  if (it.maker !== undefined) {
    if (!sink.laidBox) return null;
    const made = sink.laidBox(it.maker);
    if (made && !into(made)) return null;
  }
  let i = 0;
  for (let b = sink.coverBox(i); b; b = sink.coverBox(i)) {
    if (!into(b)) return null;
    i += 1;
    if (i > EDGE_FADE.mostBoxes) return null;
  }
  return read;
}

let show: EdgesShow | null = null;
let built: WorldPainter | null = null;
/** How many items with `edges` reached the page so far: none means the scene lists none. */
let seen = 0;

const overMark: WorldPainter = (it: WorldItem, sink: WorldSink) => {
  if (!it.edges) { built!(it, sink); return; }
  seen++;
  if (show === null) { built!(it, sink); return; }
  if (show === 'off') return;
  if (show === 'square' || show === 'faded') {
    const read = boxesOf(it, sink);
    if (read !== null) edgesLess(it, sink, read, show === 'square' ? 0 : EDGE_FADE.steps);
    return;
  }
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
