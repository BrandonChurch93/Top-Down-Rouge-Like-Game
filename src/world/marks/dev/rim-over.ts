// The cure's line laid over the bodies, on a dev page alone (dev/rim.ts; the lead's order of Dec 4, 2026,
// 3:55 PM MT). The game is not changed: the page names two painters over the register's own.
//
// The scene lays its list in order through one sink, and what is laid later lies above (src/scenes/level/
// view.ts: "the order of the children is the order the parts were laid in"). The list has the danger marks
// first, then the bodies, each with its status marks, then the health marks and the rings of a take, then
// the knight (src/scenes/level/model.ts). So:
//   the row `hazard` is painted as built, and its item is kept for this picture;
//   the first health mark of the picture, or the knight where the picture has none, first lays the kept
//   marks' rims again (rim.ts), and is then painted as built.
// The line therefore lies ABOVE every body and its status marks (the ice of a held body too), and UNDER the
// health marks, a take's rings, the knight and all that is listed after him (the striking parts, the
// shots, his weapons' shapes, the numbers).
// PICK (the order says "above the bodies" and names no place among the things over them): right above the
// last body, so that the line crosses no health mark and never the knight.
// Not on this sheet: the danger marks of the row `warning` (a level's event, the boss's ring) get no line,
// and a circle that is a shot is listed after the knight and gets none.
// The knight's painter and the health mark's stand only while their pack stands, so each is wrapped when a
// mark is painted.
//
// THE MAKER (the lead's ruling of 4:34 PM MT: "NEVER ACROSS THE MARK'S OWN MAKER"; its yes of 4:56 PM MT;
// the contract's names of 4:57 PM MT, R123): in the game the item will say `maker`, the id of the body that
// laid the mark, and the sink `laidBox(id)`, the box about the pictures the view has laid for that body in
// this picture. Until both stand, this page is their stand-in: the page says who made a mark (`MakerOf`,
// read from its own state), and the box is recorded here, by a painter put about the maker's own, which
// hands the maker's painter a sink that notes each picture's box and passes everything on untouched.
// The line is then laid less that box (rim.ts). The same rules as the game's will be: no maker, the line
// whole; a maker that laid no picture in this picture, the line whole.
// FOR A SHEET'S PROOF (the lead's ruling of Dec 3, 11:33 PM MT: a stand-in on a dev page is read back from
// the DRAWN picture, never from the state it was laid into) the page can show two things in the line's
// stead: `box`, the maker's box laid flat in one colour where the line would lie, so that a still says what
// box was cut by; and `bare`, the picture with the maker's pictures not laid, so that a still held against
// the picture as built says which pixels the maker drew.
// SINCE MARKS 23 (kit/addenda/029-the-pale-line-of-a-danger-mark.md) THE PALE LINE IS THE GAME'S OWN PAINTER:
// the page lists the kept mark a second time as the scene will (R123), the same item with `line` true and
// its maker's id, through the painter of the row hazard that stood before this page (paint.ts, lineOf), on
// a sink whose `laidBox` answers with the box recorded here. So a still of this page shows the code the
// game will run; the page stands in only for the scene's listing and for the view's box. The whole rim
// (`whole`, for a sheet that sets the two side by side) is still rim.ts. An item that already carries
// `line` (a scene that lists the second item itself) is painted as built, and the page then lays no line
// of its own for that mark.
// Not this page's: a maker the page's state no longer holds (a body that died) is nobody here, and the line
// crosses its dying picture; in the game the item's id and the view's box will hold for it too.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { RIDER_FORM } from '../../../scenes/level/kinds';
import { ANY, lookFor, register } from '../../index';
import { overOwnMark } from './own-mark';
import { rim, type Box, type RimLine } from './rim';

/** The body that made a mark, as the scene lists it: its id, and the look and the form its painter is named by. */
export interface Maker { readonly id: number; readonly look: string; readonly form: string }
/** The page's word: who made this mark; null where no body did, or none the page knows. */
export type MakerOf = (mark: WorldItem) => Maker | null;

/** What the page lays where the line would lie: the line; the maker's box, flat; nothing, and no picture of the maker. */
export type RimShow = 'line' | 'box' | 'bare';
/** The flat colour of a shown box (0xRRGGBB): the page's own, a green no mark, body or floor of the game wears. */
export const BOX_COLOUR = 0x00ff00;

let line: RimLine | null = null;
let show: RimShow = 'line';
let makerOf: MakerOf | null = null;
let built: WorldPainter | null = null;
let knight: WorldPainter | null = null;
let health: WorldPainter | null = null;
const kept: { it: WorldItem; now: number | undefined; maker: number | undefined }[] = [];
/** The makers of this picture's marks, by the body's id: the picture they are of, and the box about their pictures so far. */
const makers = new Map<number, { now: number | undefined; box: { x0: number; y0: number; x1: number; y1: number } | null }>();
/** A body's painter to the painter put about it, and every painter that was put. */
const about = new Map<WorldPainter, WorldPainter>();
const put = new Set<WorldPainter>();
/** How many rims were laid over the bodies since the page began: a page's stills are held against it. */
let laid = 0;
// The middle of a picture: where its anchor lies when the one who lays names none (WorldSink.picture).
const HALF = 0.5;

/**
 * The pale line of a kept mark by the game's own painter: the item a second time with `line` and its maker's
 * id, on a sink that counts what reaches the picture and answers `laidBox` with the box recorded here (for
 * a body this page knows nothing of, with the sink's own word where it has one). Answers whether any part
 * was laid.
 */
function gamesLine(k: { it: WorldItem; maker: number | undefined }, sink: WorldSink): boolean {
  let any = false;
  const over = Object.create(sink) as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  over.add = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => { any = true; sink.add(shape, x, y, sx, sy, rot, colour, alpha, p0, p1); };
  over.laidBox = (id) => {
    const made = makers.get(id);
    if (made !== undefined) return made.now === sink.now ? made.box : null;
    return sink.laidBox ? sink.laidBox(id) : null;
  };
  const again = { ...k.it, line: true as const, ...(k.maker === undefined ? {} : { maker: k.maker }) };
  built!(again as WorldItem, over);
  return any;
}

/** The kept rims of this picture, laid now: above all that was laid before, each less its maker's box. */
function layKept(sink: WorldSink): void {
  if (line !== null && show === 'line') {
    for (const k of kept) {
      if (k.now !== sink.now) continue;
      try {
        if (line === 'pale') {
          if (gamesLine(k, sink)) laid++;
          continue;
        }
        const made = k.maker === undefined ? undefined : makers.get(k.maker);
        const box: Box | null = made !== undefined && made.now === sink.now ? made.box : null;
        if (rim(k.it, sink, line, box)) laid++;
      } catch { /* a throw must never stop the picture */ }
    }
  }
  if (line !== null && show === 'box') {
    // Each maker's box once, however many marks it made.
    for (const made of makers.values()) {
      const b = made.box;
      if (made.now !== sink.now || b === null) continue;
      try { sink.add('box', (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.x1 - b.x0, b.y1 - b.y0, 0, BOX_COLOUR, 1); } catch { /* a throw must never stop the picture */ }
    }
  }
  kept.length = 0;
  makers.clear();
}

/** The box about one picture as the seam says it (WorldSink.picture): its anchor on (x, y), its size, its turn. */
function grow(made: { box: { x0: number; y0: number; x1: number; y1: number } | null }, x: number, y: number, sx: number, sy: number, rot: number, ax: number, ay: number): void {
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  for (const u of [0, 1]) {
    for (const v of [0, 1]) {
      const lx = (u - ax) * sx;
      const ly = (v - ay) * sy;
      const px = x + lx * c - ly * s;
      const py = y + lx * s + ly * c;
      if (!Number.isFinite(px) || !Number.isFinite(py)) continue;
      if (made.box === null) made.box = { x0: px, y0: py, x1: px, y1: py };
      else {
        made.box.x0 = Math.min(made.box.x0, px);
        made.box.y0 = Math.min(made.box.y0, py);
        made.box.x1 = Math.max(made.box.x1, px);
        made.box.y1 = Math.max(made.box.y1, py);
      }
    }
  }
}

/** The painter put about a body's own: for a maker of this picture it notes the box of each picture laid. */
function aboutBody(painter: WorldPainter): WorldPainter {
  const stands = about.get(painter);
  if (stands) return stands;
  const noting = (it: WorldItem, sink: WorldSink): void => {
    const made = makers.get(it.id);
    if (made === undefined || made.now !== sink.now) { painter(it, sink); return; }
    const tee = Object.create(sink) as { -readonly [K in keyof WorldSink]: WorldSink[K] };
    tee.picture = (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => {
      try { grow(made, x, y, sx, sy, rot, ax ?? HALF, ay ?? HALF); } catch { /* the box is this page's alone */ }
      if (show !== 'bare') sink.picture(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add);
    };
    painter(it, tee);
  };
  // The seam's own word of a painter (src/contracts/world.ts, WorldPainter.dimInMark) is kept.
  const over: WorldPainter = painter.dimInMark ? Object.assign(noting, { dimInMark: true as const }) : noting;
  about.set(painter, over);
  put.add(over);
  return over;
}

const overKnight: WorldPainter = (it, sink) => {
  if (it.form !== RIDER_FORM.safetyRing) layKept(sink);
  knight!(it, sink);
};

const overHealth: WorldPainter = (it, sink) => {
  layKept(sink);
  health!(it, sink);
};

const overMark: WorldPainter = (it, sink) => {
  built!(it, sink);
  if (line === null) return;
  if (it.line) {
    // A scene that lists the second item itself: it was painted as the line just now, so the page lays
    // none for that mark: its first listing is kept no longer.
    for (let i = kept.length - 1; i >= 0; i--) if (kept[i]!.it.id === it.id && kept[i]!.now === sink.now) kept.splice(i, 1);
    return;
  }
  let maker: Maker | null = null;
  try { maker = makerOf === null ? null : makerOf(it); } catch { /* a page that cannot say says nobody */ }
  kept.push({ it: { ...it }, now: sink.now, maker: maker?.id });
  if (maker !== null) {
    makers.set(maker.id, { now: sink.now, box: null });
    const body = lookFor('enemy', maker.look, maker.form);
    if (body !== null && !put.has(body)) register('enemy', maker.look, maker.form, aboutBody(body));
  }
  const rider = lookFor('rider', ANY, ANY);
  if (rider !== null && rider !== overKnight) {
    knight = rider;
    register('rider', ANY, ANY, overKnight);
  }
  const bar = lookFor('health', ANY, ANY);
  if (bar !== null && bar !== overHealth) {
    health = bar;
    register('health', ANY, ANY, overHealth);
  }
};

/**
 * Lay the line over the bodies from now on (`null`: the game as built). To be called once the door was.
 * `maker`: the page's word of who made a mark; left out, nobody made any and every line is whole.
 * `shown`: what is laid in the line's place, for a sheet's proof (RimShow); left out, the line.
 */
export function rimOver(which: RimLine | null, maker: MakerOf | null = null, shown: RimShow = 'line'): void {
  line = which;
  show = shown;
  makerOf = maker;
  kept.length = 0;
  makers.clear();
  // One view of a page stands on a mark's line at a time, the last put; under it the game's own (dev/own-mark.ts).
  const own = overOwnMark(overMark);
  if (own !== null) built = own;
}

/** How many rims were laid over the bodies so far. */
export function rimsLaid(): number {
  return laid;
}
