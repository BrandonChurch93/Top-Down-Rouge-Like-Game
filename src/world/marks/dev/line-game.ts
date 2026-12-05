// A dev page's views of the GAME'S OWN pale line, for the strip owed once the scene lists a danger mark's
// second item (R123; kit/addenda/029-the-pale-line-of-a-danger-mark.md, rule 10: "one strip of the worst
// tell tick by tick"). The game is not changed: the page names painters over the register's own.
//
// Before R123 the line was laid by a page's stand-in (dev/rim-over.ts) and a strip's five stills were the
// picture as built and four pictures WITH something added. With the scene's listing the line is in the
// picture as built, the item a second time with `line` true and its `maker` (src/contracts/world.ts), and
// the view answers `laidBox`. So the same five are asked the other way about (dev/line-strip.py --game):
//   the picture as built            the line as the game lays it, cut by its maker's box;
//   `off`                           no second item is laid: the picture with no line;
//   `whole`                         the second item laid as if nobody made the mark: the line uncut;
//   `box`                           in the line's place the maker's box AS THE VIEW SAYS IT (`laidBox` of
//                                   the sink the game hands the painter), flat in the page's green, once
//                                   a maker a picture; so a still says what box the game cut by;
//   `bare`                          no line, and none of the maker's pictures: a still held against `off`
//                                   says which pixels the maker drew.
// The lead's ruling of Dec 3, 2026, 11:33 PM MT: a stand-in on a dev page is read back from the DRAWN
// picture, never from the state it was laid into; hence `box` and `bare`.
// WHO MADE A MARK is the item's own word where the scene gives it (`maker` on the item); the body's look and
// form, which name its painter in the register, are the page's (`MakerOf`, dev/maker.ts, read from the
// game's state), asked at the mark's FIRST item, which is listed before every body.
// Not this page's: a maker the state no longer holds (a body that died) is nobody for `bare`, and its dying
// picture stays in that still.
// A throw of the page must never stop the picture: what the page adds is tried, the game's own is not.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { lookFor, register } from '../../index';
import { overOwnMark } from './own-mark';
import { BOX_COLOUR, type MakerOf } from './rim-over';

/** What the page shows of the game's line: see the head of this file. */
export type LineShow = 'off' | 'whole' | 'box' | 'bare';
export const LINE_SHOWS: readonly LineShow[] = ['off', 'whole', 'box', 'bare'];

let show: LineShow | null = null;
let makerOf: MakerOf | null = null;
let built: WorldPainter | null = null;
/** The moment of the picture the notes below are of (the sink's `now`). */
let now: number | undefined;
/** Whether a second item of this picture was seen: the next FIRST item then begins a new picture. */
let closing = false;
/** The makers of this picture's marks, by the body's id. */
const makers = new Set<number>();
/** The makers whose box was shown in this picture. */
const shown = new Set<number>();
/** A body's painter to the painter put about it, and every painter that was put. */
const about = new Map<WorldPainter, WorldPainter>();
const put = new Set<WorldPainter>();
/** How many second items the page saw since it began: a page's stills are held against it. */
let seen = 0;

/**
 * The notes are of one picture: a new picture begins them again. A picture's first items are all listed
 * before its bodies and its second items after the last body (the scene's order, src/scenes/level/model.ts),
 * so a first item after a second one begins a picture; and so does another moment. A world that stands is
 * drawn again and again with one `now` (a still of a held page): the moment alone does not say it.
 */
function ofPicture(sink: WorldSink, firstItem: boolean): void {
  if (sink.now === now && !(firstItem && closing)) return;
  now = sink.now;
  closing = false;
  makers.clear();
  shown.clear();
}

/** The painter put about a body's own: `bare` lays none of a maker's pictures; everything else as built. */
function aboutBody(painter: WorldPainter): WorldPainter {
  const stands = about.get(painter);
  if (stands) return stands;
  const without = (it: WorldItem, sink: WorldSink): void => {
    if (show !== 'bare' || !makers.has(it.id)) { painter(it, sink); return; }
    const less = Object.create(sink) as { -readonly [K in keyof WorldSink]: WorldSink[K] };
    less.picture = () => { /* the maker's pictures are not laid */ };
    painter(it, less);
  };
  // The seam's own word of a painter (src/contracts/world.ts, WorldPainter.dimInMark) is kept.
  const over: WorldPainter = painter.dimInMark ? Object.assign(without, { dimInMark: true as const }) : without;
  about.set(painter, over);
  put.add(over);
  return over;
}

/** The mark's first item, listed before every body: `bare` notes its maker and puts a painter about that body's. */
function first(it: WorldItem, sink: WorldSink): void {
  ofPicture(sink, true);
  if (show !== 'bare' || makerOf === null) return;
  const maker = makerOf(it);
  if (maker === null) return;
  makers.add(maker.id);
  const body = lookFor('enemy', maker.look, maker.form);
  if (body !== null && !put.has(body)) register('enemy', maker.look, maker.form, aboutBody(body));
}

/** The maker's box as the sink says it, flat, once a maker a picture. */
function box(it: WorldItem, sink: WorldSink): void {
  if (it.maker === undefined || !sink.laidBox) return;
  if (shown.has(it.maker)) return;
  shown.add(it.maker);
  const b = sink.laidBox(it.maker);
  if (b === null) return;
  sink.add('box', (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.x1 - b.x0, b.y1 - b.y0, 0, BOX_COLOUR, 1);
}

const overMark: WorldPainter = (it, sink) => {
  if (show === null) { built!(it, sink); return; }
  if (!it.line) {
    built!(it, sink);
    try { first(it, sink); } catch { /* a page that cannot say says nobody */ }
    return;
  }
  seen++;
  ofPicture(sink, false);
  closing = true;
  if (show === 'whole') {
    const { maker: _maker, ...nobody } = it;
    built!(nobody as WorldItem, sink);
    return;
  }
  if (show === 'box') {
    try { box(it, sink); } catch { /* a throw must never stop the picture */ }
  }
  // `off`, `box`, `bare`: the line itself is not laid.
};

/**
 * Show the game's line in one of the page's ways from now on (`null`: the game as built). To be called once
 * the door was. `maker`: the page's word of who made a mark, asked for `bare` alone.
 */
export function lineGame(which: LineShow | null, maker: MakerOf | null = null): void {
  show = which;
  makerOf = maker;
  now = undefined;
  closing = false;
  makers.clear();
  shown.clear();
  // One view of a page stands on a mark's line at a time, the last put; under it the game's own (dev/own-mark.ts).
  const own = overOwnMark(overMark);
  if (own !== null) built = own;
}

/** How many second items (items with `line`) reached the page so far: none means the scene lists none. */
export function linesSeen(): number {
  return seen;
}
