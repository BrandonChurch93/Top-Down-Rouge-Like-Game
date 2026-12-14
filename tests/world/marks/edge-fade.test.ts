// THE FADE AT A CUT END OF A MARK'S EDGE LINES (the lead's order of Dec 7, 2026, 3:12 AM MT: "where a line of
// a mark is cut at a box (the knight, the maker) it ends square today, a stump. The cut ends in a fade over
// a short length, the length named where your other lengths are named (no bare number in the code), red
// first"). The lines are those of the edges' listing above the weapons (src/world/marks/paint.ts, edgesOf;
// tests/world/marks/edges.test.ts), left out of the knight's box and of the maker's as ruled on Dec 6, 2026,
// 10:03 PM MT. The length and the steps are the PICK EDGE_FADE of src/world/marks/numbers.ts.
//
// THE CURE OF Dec 7, 2026 (the lead's ruling of 5:20 AM MT: "THE CURE IS THE FADING BOX ... ONE new unit shape
// at the sinks door, a box that fades along its length ... one part an end in place of the three steps"; of
// 5:44 AM: "the dark box as broad as the dark line alone, the pale box beside it, one shared straight side",
// law 8): a fade is laid as the scene's shape `fade` (src/contracts/world.ts, WorldShape), which lies ALONG a
// line, so the fade is measured along the line (src/world/marks/edge-ends.ts; edge-ends.test.ts holds the
// geometry) and no longer straight out from a box's sides in steps.
//
// THE NEAREST BOX (the lead's ruling of Dec 7, 2026, 11:01 AM MT: "The strength of a place by the nearest BOX
// (the gap from the box to the line, then the way along the line, over the fades length), the going and the
// coming alike, on every mark"; his clause of 10:50 AM: "no step of the walk out moves the strength by more
// than the greatest step of the walk in; the bound read from the walk in itself, not a number of mine"). Till
// then a fade began at a COVERED place alone: a box that came off a line by a hair gave the whole line back in
// one step (a pop), and a box beside a line did nothing. Now a box that stands nearer a line than the fade's
// length fades it by its GAP, on the line or off it (laws 2, 3 and 7 below; the oracle, edge-walk.ts).
// EVERY place of a line wears its own gap, not the nearest place alone and the way along from it: that
// narrower law gives a line back in one step where a box's flat side leaves a rim (STATED, worked by hand;
// the oracle's head).
//
// THE LAW ASKED, of every shape a mark has:
//   (1) NOTHING in a box, as before (never over the rider, never over the maker's painted body);
//   (2) THE WAY of a place of a line: the gap from the nearest box to the line there (nothing where the box
//       covers it: the two lines' breadth across the place, a quarter of the pale line more a side, meets the
//       box); or, where that is less, the gap at another place of the line and the way along the line from
//       there (so at a join, law 10, which is one place with no length). A place whose way is longer than
//       the fade's length is WHOLE, at full strength;
//   (3) nearer, the strength of the place is that way over the length, evenly: so a line is never stronger
//       nearer a box than farther from it, a box near two sides of a corner fades both, and a box that goes
//       off a line gives it back as evenly as it took it;
//   (4) with two boxes a place wears the weaker of the two: its way is the lesser;
//   (5) both lines fade, and a hole's side line with them; the accent of a strike's first tick is worn by the
//       faded dark edge as by the whole one;
//   (6) a fade is the scene's `fade`: ONE part an end of a straight line; ON A RING, A PART A STEP OF THE
//       RING'S OWN CORNERS that the fade lies in (law 3 of edge-fade-ring-pixels.test.ts, the lead's word of
//       Dec 7, 2026, 4:09 PM MT: "sectors on the rings own corners and the straight runs on its own sides";
//       before it ONE part an end where the rim bends little, and single pixels beside the scene's own
//       outline). Where a part of a fade does not end in nothing (it runs on round a corner, or it is a
//       later step of a ring's fade) a flat part of one strength lies under it; parts of one colour lie over
//       one another nowhere else but beside their ends;
//   (7) a box that stands farther from every line than the fade's length changes nothing: the whole lines,
//       part for part; one that stands nearer and covers no place takes nothing whole, and fades the line
//       beside it to its gap over the length;
//   (8) a faded part of the dark edge never lies on the pale line. The whole dark edge runs under the pale
//       one to its middle (paint.ts, darkWide) and the pale one covers it at full strength; a FADED dark part
//       there is covered by a faded pale one alone and shows through it: laid on the mark's own lines, with
//       no weapon's look between, the listing then darkens the outer half of the mark's pale line along
//       every fade (found on the dev lay of the worst rim, MARKS 110: 809 pixels of the pale line darker by
//       a fifth to a quarter at 14 bodies, computer, STATED), and on a strike's first tick, when both lines
//       are pale, lays that half twice. So: where the whole pale line lies, a faded stretch holds ONE part,
//       the pale line's;
//   (9) beside the mark's own cut (a hole, a wall) the scene's `fade` cannot be laid (the cut lays it whole:
//       hole.ts, cut), and there the fade is the steps of before, each a flat part the cut cuts (on a ring
//       the steps of the whole fade are shared out among its runs, a flat part a run at least: law 3);
//  (10) A JOIN (the lead's word of Dec 7, 2026, 8:09 AM MT: "the fade on a closing wedge as ONE part, red
//       first"): where the two sides of a closing wedge meet, the lines hold a kite of two triangles, no
//       piece of a line (shapes.ts, stroke). The kite is ONE place of the line with no length: a fade runs
//       through it from the one side onto the other; a box that holds a place of it takes the whole of it,
//       and the two sides fade from it; else it wears ONE strength, the line's at that place (the join's own
//       gap to a box over the length, or what reaches it along the line, the lesser), in flat triangles, a
//       colour each its own (law 8). Such a mark fades by the scene's fading box as every other, and no
//       longer in the steps of MARKS 107.
// THE RED: laid BEFORE the painter (red first). No picture is read: the parts are asked place by place
// (raster.ts) and held against the oracle of a line's ways (edge-walk.ts). The sizes and places here are the
// test's own and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { LaidBox, WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingWord } from '../../../src/data/index';
import { cardOf, paintNumbers, widths } from '../../../src/world/marks/index';
import { ACCENT_TICKS, EDGE_FADE, RING_MADE, SPENT, STRIP } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { stroke, type Lay } from '../../../src/world/marks/shapes';
import { holeOf, sideLines } from '../../../src/world/marks/hole';
import { lengthOf as pieceLength, pieceOf, type EdgePiece } from '../../../src/world/marks/edge-ends';
import { grid, inPart, item, kindOf, reader, recorder, strengthAt, type Part } from './raster';
import { fromTriangle, placeOf, walk, type Triangle, type Walked } from './edge-walk';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L; the tick a strike went live and a moment well after it; how
// far inside a box's side a place is asked (L); the lattice's step and how far a place lies from a line's
// sides to be judged, in shares of the pale line's width; how near two strengths are one; how far past the
// grown mark and the fade's length the lattice reaches (L).
const POINT_L = 1 / 80;
const LIVE_AT = 500;
const LATER = LIVE_AT + ACCENT_TICKS + 7;
const BESIDE = 1e-6;
const STEP_SHARE = 1 / 3;
const DEEP_SHARE = 0.3;
const SAME = 1e-9;
const PAST = 0.3;
// How far beside a place the parts are asked again where the place itself lies on the very side two pieces
// share (none on it, or both), in L, and how much of that the second way moves.
const SIDE = 1e-7;
const SKEW = 0.37;
const MAKER = 31;
// How near the law's strength a place's strength is to be (a tenth of the whole: a step of before was a
// quarter); the oracle's walk (edge-walk.ts): its step along a line (L) and how many points it asks across;
// into how many equal shares of the fade the judged places are counted, so that every stretch of a fade is
// asked; how near an end of a faded part a place is not judged, in breadths of the two lines (where two
// straight parts meet on a bend they lie over one another or apart by a sliver), and of a faded part that
// lies on a round's own side (across the way from the mark's middle, or from a lane's end), in shares of its
// own length where that is less (a ring's fade is a run a step of its corners, law 3: the middle half of
// every run is judged).
const NEAR = 0.1;
const WALK_STEP = 0.004;
const WALK_ACROSS = 41;
const SHARES = 3;
const END_SHARE = 0.4;
const RUN_SHARE = 1 / 4;
// How far from a line's middle toward its side a place is asked that lies in the one line of the two alone, in shares of half the breadth.
const EDGE_SHARE = 0.85;
// The closing wedge's trials: the places asked on a join, so many to the pale line's breadth.
const JOIN_GRID = 5;
// The half side of the box beside a mark's own cut (L) and how many of the fade's steps lie between the two;
// the length of a point in a view so far that the lines are broad against a small ring (L: the test's own,
// no view of the game); the widest way round a straight part of a ring's line stands for (edge-fade.ts,
// BEND_MOST: a sixteenth of a turn).
const STEP_BOX = 0.05;
const STEPS_SEEN = 2.5;
const FAR_POINT_L = 1 / 10;
const STRAIGHT_MOST = Math.PI / 8;
const N = paintNumbers();
const W = widths(N, POINT_L, true);
const IVORY = parseInt(settingWord('edge_ivory_rgb').slice(1), 16);

const STEPS = EDGE_FADE.steps;
/** The fade's length for these widths, in L: so many breadths of the two lines together. */
const lengthOf = (w: { dark: number; pale: number }): number => EDGE_FADE.inLines * (w.dark + w.pale);
const LENGTH = lengthOf(W);
/** How far about a mark's card the lattice reaches: the grown outline, the fade's length and some more. */
const REACH = N.outsetL + LENGTH + PAST;

const AT = { x: 10.3, y: 8.1 } as const;
const LIVE: Partial<WorldItem> = { form: 'live', t: 1, liveAt: LIVE_AT };
const SHAPES: Record<string, WorldItem> = {
  'a ring': item('hazard', { look: 'ring.Heavy', ...AT, size: 1.5, size2: 0.6, ...LIVE }),
  'a ring with its gap': item('hazard', { look: 'sector.Heavy', ...AT, size: 2.4, size2: 1.3, angle: 2.2, arc: 2.75, ...LIVE }),
  'a disk': item('hazard', { look: 'circle.Hit', ...AT, size: 0.9, ...LIVE }),
  'a cone': item('hazard', { look: 'sector.Hit', ...AT, size: 1.5, angle: 0.5, arc: 0.6, ...LIVE }),
  'a lane with square ends': item('hazard', { look: 'capsule.Heavy', ...AT, x2: AT.x + 1.6, y2: AT.y + 0.6, size: 0.3, ...LIVE }),
  'a lane with round ends': { ...item('hazard', { look: 'capsule.Hit', ...AT, x2: AT.x + 1.6, y2: AT.y + 0.6, size: 0.3, ...LIVE }), mark: 'boltLine' } as WorldItem,
};

// A ring whose gap is so narrow that its two sides close behind the middle: its line holds a kite (law 10);
// and a disk with a notch, the same with no hole (the shape a lord lays: src/sim/boss/lords/baron.ts,
// `gapped(ring, 0, reach, dir, notch)`, STATED from the code).
const CLOSING = item('hazard', { look: 'sector.Heavy', ...AT, size: 1.5, size2: 0.6, angle: 2.2, arc: 2.75, ...LIVE });
const NOTCHED = item('hazard', { look: 'sector.Heavy', ...AT, size: 1.5, angle: 2.2, arc: 2.75, ...LIVE });
SHAPES['a ring whose gap closes behind its middle'] = CLOSING;
SHAPES['a disk with a notch'] = NOTCHED;
// Since row O2707: a cone wider than a half turn whose hole the paint shuts; the two round lines about the
// hole's corners meet in a kite, and each is longer than the fade. And a ring with a wide gap whose two
// sides stay apart: two joins, each of two round lines.
const WIDE = item('hazard', { look: 'sector.Heavy', ...AT, size: 1.5, size2: 0.38, angle: 2.2, arc: (95 * Math.PI) / 180, ...LIVE });
const APART = item('hazard', { look: 'sector.Heavy', ...AT, size: 2, size2: 0.5, angle: 2.2, arc: (135 * Math.PI) / 180, ...LIVE });
SHAPES['a wide cone with a small hole'] = WIDE;
SHAPES['a ring with a wide gap whose sides stay apart'] = APART;

type Sink = { -readonly [K in keyof WorldSink]: WorldSink[K] };

/** The parts of the edges' listing of a mark (every field of the first, `line` and `edges`: the contract) on a sink with these words more. */
function edges(mark: WorldItem, now: number, more: Partial<WorldSink>, with_: Partial<WorldItem> = {}): Part[] {
  const got = recorder(POINT_L, now);
  const sink = got.sink as Sink;
  sink.flashing = 'on';
  Object.assign(sink, more);
  hazard({ ...mark, ...with_, line: true, edges: true } as WorldItem, sink);
  return got.parts;
}

const boxAbout = (x: number, y: number, half: number, wide: number): LaidBox => ({ x0: x - half, y0: y - wide, x1: x + half, y1: y + wide });
const rider = (box: LaidBox | null): Partial<WorldSink> => ({ riderBox: () => box, coverBox: () => null }) as Partial<WorldSink>;
const both = (riderBox: LaidBox | null, makerBox: LaidBox | null): Partial<WorldSink> => ({ riderBox: () => riderBox, laidBox: () => makerBox, coverBox: () => null }) as Partial<WorldSink>;
const NO_RIDER = rider(null);

/** Three boxes about a mark as a body's that stands on it: across its middle, on its rim, over its top (edges.test.ts). */
function boxesOn(mark: WorldItem): LaidBox[] {
  const card = cardOf(mark);
  return [
    boxAbout(card.x, card.y, card.r * 0.35, card.r + 0.3),
    boxAbout(card.x + card.r * 0.8, card.y + 0.1, 0.45, 0.6),
    { x0: card.x - 0.21, y0: card.y - card.r - 1, x1: card.x + 0.37, y1: card.y + 0.05 },
  ];
}

/** The parts that lie on a place, asked of many places: each part's reach worked once. */
function lister(parts: readonly Part[]): (x: number, y: number) => Part[] {
  const far = parts.map((p) => {
    const r = Math.max(Math.abs(p.sx), Math.abs(p.sy));
    return { p, r2: r * r };
  });
  return (x, y) => {
    const on: Part[] = [];
    for (const { p, r2 } of far) {
      const dx = x - p.x;
      const dy = y - p.y;
      if (dx * dx + dy * dy > r2) continue;
      if (inPart(p, x, y)) on.push(p);
    }
    return on;
  };
}

/** A part of a fade: the scene's fading box, or a flat part under the whole strength. */
const fadedPart = (p: Part): boolean => kindOf(p.shape) === 'fading' || p.alpha < 1;

/** A line as shapes lay it: its pieces, the triangles of its joins (law 10), and those triangles join by join (the triangles that share a corner are one join, a kite). */
interface Line { readonly pieces: EdgePiece[]; readonly join: Triangle[]; readonly joins: Triangle[][] }

/** A line as shapes lay it; a shape that is no piece of a line and no triangle stops the test. */
function lineBy(lays: (lay: Lay) => void): Line {
  const pieces: EdgePiece[] = [];
  const join: Triangle[] = [];
  lays((shape, x, y, sx, sy, rot, p0 = 0, p1 = 0) => {
    const p = pieceOf(shape, x, y, sx, sy, rot, p0, p1);
    if (p) pieces.push(p);
    else if (shape === 'tri') {
      // A triangle as it is laid (raster.ts): its point the way it is turned, its base across behind it.
      const at = (u: number, v: number): [number, number] => [x + Math.cos(rot) * u * sx - Math.sin(rot) * v * sy, y + Math.sin(rot) * u * sx + Math.cos(rot) * v * sy];
      join.push([at(0.5, 0), at(-0.5, -0.5), at(-0.5, 0.5)]);
    } else throw new Error(`the mark lays a ${shape}, which is no piece of a line and no triangle of a join`);
  });
  const joins: Triangle[][] = [];
  for (const t of join) {
    const mine = joins.find((g) => g.some((u) => u.some((c) => t.some((d) => Math.hypot(c[0] - d[0], c[1] - d[1]) < SAME))));
    if (mine) mine.push(t);
    else joins.push([t]);
  }
  return { pieces, join, joins };
}

/** The ways of a line (law 2), asked of any place near it; whether a box covers a place of it at all; and the least way of any place of it. */
interface Ways { (x: number, y: number): number | null; covered: boolean; least: number }

/** Whether a place lies on a piece of a line: within its breadth and between its two ends. */
function onPiece(p: EdgePiece, x: number, y: number): boolean {
  if (p.kind === 'arc') {
    const off = Math.hypot(x - p.x, y - p.y);
    if (off < p.inner || off > p.outer) return false;
    const turn = Math.PI * 2;
    return (((Math.atan2(y - p.y, x - p.x) - p.from) % turn) + turn) % turn <= p.to - p.from;
  }
  const along = (x - p.x) * Math.cos(p.rot) + (y - p.y) * Math.sin(p.rot);
  const across = -(x - p.x) * Math.sin(p.rot) + (y - p.y) * Math.cos(p.rot);
  return Math.abs(along) <= p.len / 2 && Math.abs(across) <= p.wide / 2;
}

/**
 * The way of a place by the nearest box (law 2), asked of any place near the line: the oracle's walk
 * (edge-walk.ts), the nearest walked place. A PLACE THAT LIES ON A PIECE wears the way of that piece's
 * nearest walked place, and no join's (row O2707): a join is one place with no length (law 10), and beside
 * the corner of a kite a place on the edge of a broad line lies nearer the join's triangles than the middle
 * of its own piece, where the walk goes (MEASURED with the attacks highlighted, on a round line about a
 * hole's corner: a join's place 0.0359 L off, the piece's own 0.0369 L off, their ways 0.068 and 0.106 L).
 */
function waysOf(line: Line, boxes: readonly LaidBox[], pad: number, wide: number): Ways {
  const walked = walk(line.pieces, boxes, pad, { step: WALK_STEP, across: WALK_ACROSS, joint: wide / 4 }, line.joins);
  const cell = wide * 2;
  const cells = new Map<string, Walked[]>();
  for (const w of walked) {
    const key = `${Math.floor(w.x / cell)},${Math.floor(w.y / cell)}`;
    const list = cells.get(key);
    if (list) list.push(w);
    else cells.set(key, [w]);
  }
  const at = (x: number, y: number): number | null => {
    let best: Walked | null = null;
    let least = Infinity;
    let own: Walked | null = null;
    let leastOwn = Infinity;
    const mine = line.pieces.map((p) => onPiece(p, x, y));
    const cx = Math.floor(x / cell);
    const cy = Math.floor(y / cell);
    for (let i = cx - 1; i <= cx + 1; i++) {
      for (let j = cy - 1; j <= cy + 1; j++) {
        for (const w of cells.get(`${i},${j}`) ?? []) {
          const d = (w.x - x) * (w.x - x) + (w.y - y) * (w.y - y);
          if (d < least) { least = d; best = w; }
          if (w.piece >= 0 && mine[w.piece] && d < leastOwn) { leastOwn = d; own = w; }
        }
      }
    }
    return own ? own.way : best ? best.way : null;
  };
  return Object.assign(at, { covered: walked.some((w) => w.covered), least: walked.reduce((n, w) => Math.min(n, w.way), Infinity) });
}

interface Seen { inside: number; whole: number; faded: number[]; clear: number; colours: Set<number>; beside: number; covered: boolean; near: boolean }

/** What a mark's listing is held by: the mark, its numbers and widths, the fade's length, and how near the law a strength is to be. */
interface Held { readonly n: typeof N; readonly w: typeof W; readonly length: number; readonly near: number; readonly accent: boolean; readonly sets: Partial<WorldSink> }
const PLAIN: Held = { n: N, w: W, length: LENGTH, near: NEAR, accent: false, sets: {} };

/**
 * Hold lines cut by boxes against the same lines whole, place by place, by the law above: nothing in a
 * box; no line where the whole had none; and of every place deep in a whole line, the strength of that
 * line's colour there (the parts of the colour on it, laid over one another) against the oracle's: the way
 * of the place by the nearest box (law 2) over the length. Under a faded pale line no other colour
 * lies (law 8). Gives what it saw: the places in a box, the places of the whole line, the places of each
 * share of a fade, the clear places, the colours it met in a fade, the places beside an end of a faded
 * part that were not judged, whether a box covers a place of a line at all, and whether one stands nearer
 * a line than the length (`near`).
 */
function held(mark: WorldItem, whole: readonly Part[], cut: readonly Part[], boxes: readonly LaidBox[], by: Held = PLAIN): Seen {
  const { n, w, length, near: nearBy } = by;
  const card = cardOf(mark);
  const pad = w.pale * STRIP.rimOff;
  const breadth = w.dark + w.pale;
  // The lines and their oracles: the two edge lines as one band (the dark edge's colour and the pale one's),
  // and a hole's side line.
  const dark = by.accent ? n.palette.bright : n.edge;
  const bandLine = lineBy((lay) => stroke(lay, card, n.outsetL, breadth));
  const band = waysOf(bandLine, boxes, pad, breadth);
  const hole = holeOf(mark);
  const side = hole ? waysOf(lineBy((lay) => sideLines(lay, hole, card, n.outsetL, w.pale)), boxes, pad, w.pale) : null;
  // The whole pale line is the parts the listing lays second: on a strike's first tick both are pale, and
  // the pale line's are asked of the listing of a later moment.
  const later = by.accent ? edges(mark, LATER, { ...NO_RIDER, ...by.sets }) : whole;
  const paleAt = reader(later.filter((p) => p.colour === n.palette.bright));
  const darkAt = reader(later.filter((p) => p.colour === n.edge));
  const ivoryAt = reader(whole.filter((p) => p.colour === IVORY));
  const wholeAt = reader(whole);
  const listed = lister(cut);
  const d = w.pale * DEEP_SHARE;
  const about: readonly (readonly [number, number])[] = [[d, 0], [-d, 0], [0, d], [0, -d], [d, d], [d, -d], [-d, d], [-d, -d]];
  const deep = (at: (x: number, y: number) => number, x: number, y: number): boolean => at(x, y) > 0 && about.every(([dx, dy]) => at(x + dx, y + dy) > 0);
  const nearTo = (at: (x: number, y: number) => number, x: number, y: number): boolean => at(x, y) > 0 || about.some(([dx, dy]) => at(x + dx, y + dy) > 0);
  /** The strength of a colour on a place: its parts laid over one another. */
  const strong = (on: readonly Part[], colour: number, x: number, y: number): number => {
    let bare = 1;
    for (const p of on) if (p.colour === colour) bare *= 1 - strengthAt(p, x, y);
    return 1 - bare;
  };
  // The middles a round of the mark's lines may lie about: the card's, a lane's far end, and the middle of
  // every round piece of the band (a cone's corners, and the corners of its hole: row O2707).
  const rounds: readonly (readonly [number, number])[] = [
    ...(card.kind === 'lane' ? [[card.x, card.y], [card.x2, card.y2]] as const : [[card.x, card.y]] as const),
    ...bandLine.pieces.flatMap((p) => (p.kind === 'arc' ? [[p.x, p.y] as const] : [])),
  ];
  /** Whether a place lies beside an end of a faded part (law 6); a join's triangle has no end along a line, and every place of it is judged. */
  const besideEnd = (on: readonly Part[], x: number, y: number): boolean => {
    for (const p of on) {
      if (!fadedPart(p) || p.shape === 'tri') continue;
      const u = ((x - p.x) * Math.cos(-p.rot) - (y - p.y) * Math.sin(-p.rot)) / p.sx;
      const run = rounds.some(([cx, cy]) => Math.abs((p.x - cx) * Math.cos(p.rot) + (p.y - cy) * Math.sin(p.rot)) <= Math.hypot(p.x - cx, p.y - cy) * Math.sin(RING_MADE.stepRad));
      const share = (breadth * END_SHARE) / Math.abs(p.sx);
      if (0.5 - Math.abs(u) < (run ? Math.min(share, RUN_SHARE) : share)) return true;
    }
    return false;
  };
  const seen: Seen = { inside: 0, whole: 0, faded: Array.from({ length: SHARES }, () => 0), clear: 0, colours: new Set(), beside: 0, covered: band.covered || (side !== null && side.covered), near: band.least < length || (side !== null && side.least < length) };
  const faults: string[] = [];
  /** The faults of one place, asked as it lies. */
  const judge = (x: number, y: number, count: boolean): string[] => {
    const on = listed(x, y);
    const out: string[] = [];
    const ask = (colour: number, way: number | null, others: readonly number[]): void => {
      if (way === null) return;
      const want = Math.min(1, way / length);
      const got = strong(on, colour, x, y);
      if (Math.abs(got - want) > nearBy) out.push(`a strength of ${got.toFixed(3)}, not ${want.toFixed(3)}, of the colour ${colour.toString(16)} at (${x}, ${y})`);
      if (want < 1 - nearBy) for (const o of others) if (o !== colour && strong(on, o, x, y) > 0) out.push(`the colour ${o.toString(16)} under a faded line at (${x}, ${y})`);
      if (!count) return;
      if (want >= 1) seen.whole++;
      else if (want > 0) {
        seen.faded[Math.min(SHARES - 1, Math.floor(want * SHARES))]!++;
        for (const p of on) if (fadedPart(p)) seen.colours.add(p.colour);
      }
    };
    if (side && deep(ivoryAt, x, y)) ask(IVORY, side(x, y), []);
    else if (side && nearTo(ivoryAt, x, y)) return out;
    else if (deep(paleAt, x, y)) ask(n.palette.bright, band(x, y), by.accent ? [] : [dark]);
    else if (deep(darkAt, x, y) && !nearTo(paleAt, x, y)) ask(dark, band(x, y), by.accent ? [] : [n.palette.bright]);
    return out;
  };
  for (const [x, y] of grid(card, REACH, w.pale * STEP_SHARE)) {
    if (faults.length > 8) break;
    const on = listed(x, y);
    if (boxes.some((b) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1)) {
      if (boxes.some((b) => x > b.x0 + BESIDE && x < b.x1 - BESIDE && y > b.y0 + BESIDE && y < b.y1 - BESIDE)) {
        seen.inside++;
        if (on.length !== 0) faults.push(`a line inside a box at (${x}, ${y})`);
      }
      continue;
    }
    if (!nearTo(wholeAt, x, y)) {
      seen.clear++;
      if (on.length !== 0) faults.push(`a line off the whole lines at (${x}, ${y})`);
      continue;
    }
    if (besideEnd(on, x, y)) {
      seen.beside++;
      continue;
    }
    const first = judge(x, y, true);
    if (first.length === 0) continue;
    // On the very side two parts share a place holds both or neither: asked again a hair to either side.
    if (judge(x + SIDE, y + SIDE * SKEW, false).length > 0 || judge(x - SIDE, y - SIDE * SKEW, false).length > 0) faults.push(...first);
  }
  expect(faults).toEqual([]);
  return seen;
}

/** The first of a mark's three boxes that covers a place of its two lines (the oracle's word): a fade begins at a covered place alone. */
function coveringOf(mark: WorldItem, n: typeof N = N, w: typeof W = W): LaidBox {
  const card = cardOf(mark);
  const breadth = w.dark + w.pale;
  const line = lineBy((lay) => stroke(lay, card, n.outsetL, breadth));
  const box = boxesOn(mark).find((b) => waysOf(line, [b], w.pale * STRIP.rimOff, breadth).covered);
  if (!box) throw new Error('no box of the three covers a place of the mark\'s lines');
  return box;
}

/** The places of a fade that were asked, of every share of it. */
const fadedIn = (seen: Seen): number => seen.faded.reduce((a, b) => a + b, 0);

/** The band of a mark's two lines: the triangles of one of its joins (`which`, in the order the stroke lays them), the middle of their corners, and the two sides that end on it, each with the way of its end there. */
const joinIn = (mark: WorldItem, n: typeof N = N, w: typeof W = W, which = 0): { join: Triangle[]; mid: { x: number; y: number }; sides: { piece: EdgePiece; last: boolean }[] } => {
  const line = lineBy((lay) => stroke(lay, cardOf(mark), n.outsetL, w.dark + w.pale));
  const join = line.joins[which] ?? [];
  const corners = join.flat();
  const mid = { x: corners.reduce((n, c) => n + c[0], 0) / corners.length, y: corners.reduce((n, c) => n + c[1], 0) / corners.length };
  const sides: { piece: EdgePiece; last: boolean }[] = [];
  for (const piece of line.pieces) {
    for (const last of [false, true]) {
      const at = placeOf(piece, last ? pieceLength(piece) : 0);
      if (join.some((t) => fromTriangle(t, at.x, at.y) < (w.dark + w.pale) / 4)) sides.push({ piece, last });
    }
  }
  return { join, mid, sides };
};

/** A mark's first join. */
const joinOf = (mark: WorldItem): ReturnType<typeof joinIn> => joinIn(mark);

/**
 * The flat parts under the whole strength (laws 6 and 10): a box under a fading box of its colour; on a
 * join, a triangle, or a box that lies on the join; the triangles of a join all at one strength, which the
 * boxes on it wear too. No step of before (MARKS 107) is any of these.
 */
function flatHeld(mark: WorldItem, cut: readonly Part[], n: typeof N = N, w: typeof W = W): void {
  const { joins } = lineBy((lay) => stroke(lay, cardOf(mark), n.outsetL, w.dark + w.pale));
  const fades = cut.filter((p) => kindOf(p.shape) === 'fading');
  /** The join a place lies on, by its number; -1: none. */
  const joinAt = (x: number, y: number): number => joins.findIndex((j) => j.some((t) => fromTriangle(t, x, y) < SAME));
  // Of each join the strength of its triangles under the whole: one a join.
  const faint = new Map<number, number>();
  for (const p of cut) {
    if (p.shape !== 'tri' || !(p.alpha < 1)) continue;
    const j = joinAt(p.x, p.y);
    expect(j, 'a flat triangle under the whole strength lies on a join').toBeGreaterThanOrEqual(0);
    expect(p.alpha, 'the triangles of a join wear one strength').toBeCloseTo(faint.get(j) ?? p.alpha, 9);
    faint.set(j, faint.get(j) ?? p.alpha);
  }
  for (const p of cut) {
    expect(p.alpha, 'a strength').toBeGreaterThan(0);
    expect(p.alpha, 'a strength').toBeLessThanOrEqual(1);
    if (kindOf(p.shape) === 'fading' || p.alpha === 1) continue;
    if (p.shape === 'tri') continue;
    // What a round side's line reaches into a join is a sector at the join's strength (edge-fade.ts, the file's head).
    // A sector is asked at the middle of its arc and of its breadth, a box at its own middle.
    const mid = p.shape === 'sector' ? (p.sx * (1 + p.p1)) / 2 : 0;
    const strength = faint.get(joinAt(p.x + Math.cos(p.rot) * mid, p.y + Math.sin(p.rot) * mid));
    const onJoin = strength !== undefined && Math.abs(p.alpha - strength) <= SAME;
    if (p.shape === 'sector' && onJoin) continue;
    expect(kindOf(p.shape), 'a flat part under the whole strength is a box').toBe('flat');
    expect(onJoin || fades.some((f) => f.colour === p.colour && inPart(f, p.x, p.y)), 'a flat box lies under a fading box, or on the join at its strength').toBe(true);
  }
}

describe('the fade is named and short (numbers.ts, EDGE_FADE)', () => {
  it('a length in breadths of the two lines and a count of steps, each a number above 0; the length no longer than the mark\'s own outset is deep', () => {
    expect(EDGE_FADE.inLines).toBeGreaterThan(0);
    expect(Number.isInteger(EDGE_FADE.steps)).toBe(true);
    expect(EDGE_FADE.steps).toBeGreaterThan(0);
    // Short: a mark is grown by its outset about its card, and the fade is no longer than that.
    expect(LENGTH).toBeLessThanOrEqual(N.outsetL);
    // Each step of a fade beside the mark's own cut (law 9) is at least as long as the two lines are broad:
    // narrower, a step would be a sliver of some pixels.
    expect(LENGTH / STEPS).toBeGreaterThanOrEqual(W.dark + W.pale - SAME);
  });
});

describe('a line cut at the knight\'s box ends in a fade (the lead\'s order of Dec 7, 2026, 3:12 AM MT; the fading box, 5:20 AM)', () => {
  for (const [shape, mark] of Object.entries(SHAPES)) {
    it(`${shape}: nothing in his box, the whole lines beyond the fade's length along the line, and between them the strength the way along the line says, weaker toward the box`, () => {
      const whole = edges(mark, LATER, NO_RIDER);
      expect(whole.length).toBeGreaterThan(0);
      const faded = Array.from({ length: SHARES }, () => 0);
      const colours = new Set<number>();
      let wholeSeen = 0;
      let coveredBy = 0;
      for (const box of boxesOn(mark)) {
        const cut = edges(mark, LATER, rider(box));
        const seen = held(mark, whole, cut, [box]);
        expect(seen.clear).toBeGreaterThan(0);
        wholeSeen += seen.whole;
        seen.faded.forEach((n, k) => { faded[k]! += n; });
        for (const c of seen.colours) colours.add(c);
        // A box farther from every line than the length changes nothing (law 7); a nearer one fades the
        // lines in the scene's fading box. Every part laid is whole, or the fading box, or a flat part
        // under one (law 6).
        const fades = cut.filter((p) => kindOf(p.shape) === 'fading');
        if (!seen.near) {
          expect(cut).toEqual(whole);
          continue;
        }
        coveredBy++;
        expect(fades.length, 'the fade is laid as the scene\'s fading box').toBeGreaterThan(0);
        flatHeld(mark, cut);
      }
      expect(coveredBy, 'boxes nearer a line than the length').toBeGreaterThan(0);
      expect(wholeSeen, 'places of the whole lines beyond the length were asked').toBeGreaterThan(0);
      for (let k = 0; k < SHARES; k++) expect(faded[k], `places of the share ${k} of a fade were asked`).toBeGreaterThan(0);
      // Both lines fade: the dark edge and the pale one.
      expect(colours).toEqual(new Set([N.edge, N.palette.bright]));
    });

    it(`${shape}: a box farther from the lines than the fade's length changes nothing; one nearer that covers no place of a line takes nothing whole and fades the line beside it by its gap (law 7)`, () => {
      const whole = edges(mark, LATER, NO_RIDER);
      const card = cardOf(mark);
      const span = (card.kind === 'lane' ? Math.hypot(card.x2 - card.x, card.y2 - card.y) : 0) + card.r + N.outsetL;
      const far = boxAbout(card.x - span - LENGTH - 0.5, card.y, 0.5 - BESIDE, 0.6);
      expect(edges(mark, LATER, rider(far))).toEqual(whole);
      // A box whose side stands half the length left of the leftmost place of the mark's lines (asked of
      // the lines themselves: a cone reaches less far left than its card's radius), as high as the mark and
      // more: it covers no place of a line and stands nearer the lines than the length.
      let side = Infinity;
      for (const piece of lineBy((lay) => stroke(lay, card, N.outsetL, W.dark + W.pale)).pieces) {
        const len = pieceLength(piece);
        const n = Math.max(1, Math.ceil(len / WALK_STEP));
        for (let k = 0; k <= n; k++) {
          const at = placeOf(piece, (len * k) / n);
          side = Math.min(side, at.x - Math.abs(at.nx) * (at.half + W.pale * STRIP.rimOff));
        }
      }
      const nearBox: LaidBox = { x0: side - LENGTH / 2 - PAST / 2, y0: card.y - span - 1, x1: side - LENGTH / 2, y1: card.y + span + 1 };
      const cut = edges(mark, LATER, rider(nearBox));
      const seen = held(mark, whole, cut, [nearBox]);
      expect(seen.covered, 'the box covers no place of a line').toBe(false);
      expect(seen.near, 'the box stands nearer a line than the length').toBe(true);
      expect(fadedIn(seen), 'places of the fade beside the box were asked').toBeGreaterThan(0);
      expect(seen.whole).toBeGreaterThan(0);
      expect(cut.some((p) => kindOf(p.shape) === 'fading'), 'the fade is laid as the scene\'s fading box').toBe(true);
      flatHeld(mark, cut);
    });
  }

  it('a ring and one box across its rim: at each end and line a fading part a step of the ring\'s own corners, none twice on a step, and a flat part under the whole strength only under a fading part (law 6)', () => {
    const mark = SHAPES['a ring']!;
    const card = cardOf(mark);
    // A box across the rim's rightmost place, narrow: the two lines end at it twice, above it and under it.
    const box = boxAbout(card.x + card.r + N.outsetL - (W.dark + W.pale) / 2, card.y, 0.2, 0.15);
    const cut = edges(mark, LATER, rider(box));
    const fades = cut.filter((p) => kindOf(p.shape) === 'fading');
    // The steps of the ring's corners a fade may lie in: its length along the rim over a step's, and the
    // two it may begin and end in the midst of.
    const rim = card.r + N.outsetL;
    const most = Math.ceil(LENGTH / ((rim - (W.dark + W.pale)) * RING_MADE.stepRad)) + 2;
    for (const colour of [N.edge, N.palette.bright]) {
      const mine = fades.filter((p) => p.colour === colour);
      // Two ends, a part at least each; the two ends alike in their count by no more than a step.
      const over = mine.filter((p) => p.y > card.y);
      const under = mine.filter((p) => p.y < card.y);
      expect(over.length + under.length).toBe(mine.length);
      for (const end of [over, under]) {
        expect(end.length).toBeGreaterThanOrEqual(1);
        expect(end.length).toBeLessThanOrEqual(most);
        // Each on a step of the ring's own corners (its turn is the middle way of a step, a quarter turn
        // on), no two on one step, and the steps side by side.
        const steps = end.map((p) => (p.rot - Math.PI / 2) / RING_MADE.stepRad - 0.5).sort((a, b) => a - b);
        for (const k of steps) expect(Math.abs(k - Math.round(k))).toBeLessThan(1e-6);
        for (let i = 1; i < steps.length; i++) expect(Math.round(steps[i]!) - Math.round(steps[i - 1]!)).toBe(1);
      }
    }
    expect(fades.filter((p) => p.colour === N.edge).length).toBe(fades.filter((p) => p.colour === N.palette.bright).length);
    // A flat part under the whole strength lies under a fading part of its colour alone: about the same
    // middle, turned alike, as long and as broad.
    const flat = cut.filter((p) => kindOf(p.shape) !== 'fading' && p.alpha < 1);
    for (const f of flat) {
      const on = fades.filter((p) => p.colour === f.colour && Math.hypot(p.x - f.x, p.y - f.y) <= SAME && Math.abs(p.rot - f.rot) <= SAME && Math.abs(Math.abs(p.sx) - Math.abs(f.sx)) <= SAME && Math.abs(p.sy - f.sy) <= SAME);
      expect(on.length).toBe(1);
    }
    expect(flat.length).toBeLessThan(fades.length);
    // The dark box and the pale one of an end share one straight side: turned alike, the one's side on the
    // other's, and as long but for where each meets the way of a corner on its OWN breadth (so that the
    // sliver two runs share at a corner is no broader than the line): the two lines' breadth by the
    // tangent of half a step at an end, at most (geometry's own).
    const ENDS = (W.dark + W.pale) * Math.tan(RING_MADE.stepRad / 2);
    for (const d of fades.filter((p) => p.colour === N.edge)) {
      const pale = fades.filter((p) => p.colour === N.palette.bright && Math.abs(p.rot - d.rot) <= SAME && Math.abs(p.sx - d.sx) <= ENDS * 2 + SAME && Math.sign(p.y - card.y) === Math.sign(d.y - card.y));
      expect(pale.length).toBe(1);
      const q = pale[0]!;
      // Across: the two middles lie apart by half the one's breadth and half the other's; along: by no
      // more than the ends may differ.
      const dx = q.x - d.x;
      const dy = q.y - d.y;
      const along = dx * Math.cos(d.rot) + dy * Math.sin(d.rot);
      const across = Math.abs(-dx * Math.sin(d.rot) + dy * Math.cos(d.rot));
      expect(Math.abs(along)).toBeLessThanOrEqual(ENDS + SAME);
      expect(across).toBeCloseTo((Math.abs(d.sy) + Math.abs(q.sy)) / 2, 9);
    }
    held(mark, edges(mark, LATER, NO_RIDER), cut, [box]);
  });
});

describe('a closing wedge: its line holds a join, the kite where its two sides meet, and it fades as ONE part an end all the same (law 10; the lead\'s word of Dec 7, 2026, 8:09 AM MT)', () => {
  type Side = { piece: EdgePiece; last: boolean };
  /**
   * The place of a line so far along it from a side's end on the join: on the side, or, where the side is
   * shorter, on past its other end onto the piece that begins there (a round line about a hole's corner is
   * short, and the line runs on round the hole).
   */
  const placeAlong = (mark: WorldItem, side: Side, off: number): ReturnType<typeof placeOf> => {
    const len = pieceLength(side.piece);
    if (off <= len) return placeOf(side.piece, side.last ? len - off : off);
    const end = placeOf(side.piece, side.last ? 0 : len);
    const line = lineBy((lay) => stroke(lay, cardOf(mark), N.outsetL, W.dark + W.pale));
    for (const piece of line.pieces) {
      if (piece === side.piece || JSON.stringify(piece) === JSON.stringify(side.piece)) continue;
      for (const last of [false, true]) {
        const at = placeOf(piece, last ? pieceLength(piece) : 0);
        if (Math.hypot(at.x - end.x, at.y - end.y) < (W.dark + W.pale) / 4) return placeAlong(mark, { piece, last }, off - len);
      }
    }
    throw new Error('the line ends before the place asked');
  };
  /** A small box about the place of the line so far along it from a side's end on the join. */
  const boxOnSide = (mark: WorldItem, side: Side, off: number): LaidBox => {
    const at = placeAlong(mark, side, off);
    return boxAbout(at.x, at.y, W.pale / 2, W.pale / 2);
  };
  const tris = (parts: readonly Part[]): Part[] => parts.filter((p) => p.shape === 'tri');
  /** The triangles among the parts that lie on a join. */
  const on = (parts: readonly Part[], join: readonly Triangle[]): Part[] => tris(parts).filter((p) => join.some((t) => fromTriangle(t, p.x, p.y) < SAME));
  /** How many joins a mark's line holds. */
  const joinsOf = (mark: WorldItem): number => lineBy((lay) => stroke(lay, cardOf(mark), N.outsetL, W.dark + W.pale)).joins.length;
  // THE JOINS ASKED: of each its mark, which of the mark's joins it is (in the order the stroke lays them),
  // and what its two sides are. Since row O2707 a ring whose gap closes behind its middle lays two closed
  // lines, each with a join: the outer one where its two straight sides meet, and one about its hole, where
  // the two round lines about the hole's corners meet. A wide cone whose hole the paint shuts lays one line,
  // whose join is of two round lines longer than the fade.
  // The fine walk (below): its steps along a side, its steps on each of eight ways, how far out in lengths
  // of the fade, and the turn of the eight ways off the mark's own (so that none runs along a side).
  const FINE_SIDE = 200;
  const FINE_WAYS = 60;
  const FINE_OUT = 1.4;
  const FINE_TURN = 0.2;
  const JOINS: readonly (readonly [string, WorldItem, number, 'bar' | 'arc'])[] = [
    ['a ring whose gap closes behind its middle, where its two straight sides meet', CLOSING, 1, 'bar'],
    ['a ring whose gap closes behind its middle, where the two round lines about its hole meet', CLOSING, 0, 'arc'],
    ['a disk with a notch', NOTCHED, 0, 'bar'],
    ['a wide cone with a small hole, where the two round lines about its hole\'s corners meet', WIDE, 0, 'arc'],
  ];

  for (const [shape, mark, which, kind] of JOINS) {
    const joinOf = (m: WorldItem): ReturnType<typeof joinIn> => joinIn(m, N, W, which);
    it(`${shape}: the whole lines hold a kite of two triangles a line and a join, on which two sides of one kind end`, () => {
      const whole = edges(mark, LATER, NO_RIDER);
      expect(tris(whole).length).toBe(4 * joinsOf(mark));
      const { join, sides } = joinOf(mark);
      expect(on(whole, join).length).toBe(4);
      expect(join.length).toBe(2);
      expect(sides.length).toBe(2);
      for (const side of sides) expect(side.piece.kind).toBe(kind);
    });

    it(`${shape}: a body on one side nearer the join than the fade's length: the fade runs through the join onto the other side, the join in triangles at ONE strength under the whole, no step of before`, () => {
      const whole = edges(mark, LATER, NO_RIDER);
      const { join: kite, sides } = joinOf(mark);
      const box = boxOnSide(mark, sides[0]!, LENGTH / 3);
      const cut = edges(mark, LATER, rider(box));
      const seen = held(mark, whole, cut, [box]);
      expect(seen.covered).toBe(true);
      expect(fadedIn(seen)).toBeGreaterThan(0);
      expect(seen.colours).toEqual(new Set([N.edge, N.palette.bright]));
      // The join: two triangles a colour, all at one strength between nothing and whole.
      const join = on(cut, kite);
      expect(join.filter((p) => p.colour === N.edge).length).toBe(2);
      expect(join.filter((p) => p.colour === N.palette.bright).length).toBe(2);
      const strength = join[0]!.alpha;
      expect(strength).toBeGreaterThan(NEAR);
      expect(strength).toBeLessThan(1 - NEAR);
      for (const p of join) expect(p.alpha).toBeCloseTo(strength, 9);
      // The fades are the scene's fading box, on the far side of the join too: one that begins at the join's strength.
      const fades = cut.filter((p) => kindOf(p.shape) === 'fading');
      expect(fades.length).toBeGreaterThan(0);
      const other = placeAlong(mark, sides[1]!, LENGTH / 6);
      expect(fades.some((f) => inPart(f, other.x, other.y)), 'a fading box on the other side of the join').toBe(true);
      // No step of before: a flat part under the whole strength is a triangle of the join, a box that lies
      // on the join, or a box under a fading box (law 6).
      flatHeld(mark, cut);
    });

    it(`${shape}: a body on the join alone takes the whole of it: no triangle, and both sides fade from it`, () => {
      const whole = edges(mark, LATER, NO_RIDER);
      const { join, mid, sides } = joinOf(mark);
      const box = boxAbout(mid.x, mid.y, W.pale / 4, W.pale / 4);
      const cut = edges(mark, LATER, rider(box));
      expect(on(cut, join)).toEqual([]);
      const seen = held(mark, whole, cut, [box]);
      expect(seen.inside).toBeGreaterThan(0);
      expect(fadedIn(seen)).toBeGreaterThan(0);
      const fades = cut.filter((p) => kindOf(p.shape) === 'fading');
      for (const side of sides) {
        const at = placeAlong(mark, side, LENGTH / 2);
        // Across the side near its two edges: the fading box of the dark edge on the one, of the pale line on the other (law 8: never both on one place).
        const near = at.half * EDGE_SHARE;
        const worn = [-near, near].map((t) => fades.filter((f) => inPart(f, at.x + at.nx * t, at.y + at.ny * t)).map((f) => f.colour));
        for (const colours of worn) expect(colours.length, 'one fading box on a place of a side').toBe(1);
        expect(new Set(worn.flat()), 'a fading box of each colour on each side').toEqual(new Set([N.edge, N.palette.bright]));
      }
    });

    it(`${shape}: a body on a line and farther from the join than the fade's length: the join whole, triangle for triangle as the whole lines lay it`, () => {
      const whole = edges(mark, LATER, NO_RIDER);
      // A small box about the middle of the line's longest piece: it covers a place of the lines and leaves
      // every place of the join a whole way (the oracle's word: by the nearest box, a box near the join
      // fades it though it stands far from it along the line, as each of the mark's three boxes does).
      const line = lineBy((lay) => stroke(lay, cardOf(mark), N.outsetL, W.dark + W.pale));
      const longest = line.pieces.reduce((a, b) => (pieceLength(b) > pieceLength(a) ? b : a));
      const about = placeOf(longest, pieceLength(longest) / 2);
      const box = boxAbout(about.x, about.y, W.dark + W.pale, W.dark + W.pale);
      const places = walk(line.pieces, [box], W.pale * STRIP.rimOff, { step: WALK_STEP, across: WALK_ACROSS, joint: (W.dark + W.pale) / 4 }, line.joins);
      expect(places.some((w) => w.covered), 'the box covers a place of the lines').toBe(true);
      expect(places.every((w) => w.piece >= 0 || w.way >= LENGTH), 'every place of the join a whole way').toBe(true);
      const cut = edges(mark, LATER, rider(box));
      expect(cut.some((p) => kindOf(p.shape) === 'fading')).toBe(true);
      expect(tris(cut)).toEqual(tris(whole));
    });

    it(`${shape}: a body at the far end of a side, farther from the join than the fade's length: on the join every place wears what the whole lines lay there, what a line reaches from its side into the join too`, () => {
      const whole = edges(mark, LATER, NO_RIDER);
      const { join, mid, sides } = joinOf(mark);
      // About the join: as far from its middle as its farthest corner.
      const about = Math.max(...join.flat().map((c) => Math.hypot(c[0] - mid.x, c[1] - mid.y)));
      const top = (on: Part[], x: number, y: number): { colour: number; strength: number } | null => {
        const last = on[on.length - 1];
        return last ? { colour: last.colour, strength: strengthAt(last, x, y) } : null;
      };
      for (const side of sides) {
        // At the far end of a long side. From a side shorter than the fade: on along the line, at the place
        // of it that lies farthest from the join's middle (a line about a hole is short all round).
        let off = pieceLength(side.piece) - W.pale;
        if (off < LENGTH + W.pale) {
          let most = 0;
          for (let way = LENGTH + W.pale; ; way += W.pale) {
            let at: ReturnType<typeof placeOf>;
            try {
              at = placeAlong(mark, side, way);
            } catch {
              break;
            }
            const far = Math.hypot(at.x - mid.x, at.y - mid.y);
            if (far > most) { most = far; off = way; }
          }
        }
        const box = boxOnSide(mark, side, off);
        // The oracle's word that the join is whole: every place of it a whole way from this box.
        const line = lineBy((lay) => stroke(lay, cardOf(mark), N.outsetL, W.dark + W.pale));
        const places = walk(line.pieces, [box], W.pale * STRIP.rimOff, { step: WALK_STEP, across: WALK_ACROSS, joint: (W.dark + W.pale) / 4 }, line.joins);
        expect(places.every((p) => p.piece !== -1 - which || p.way >= LENGTH), 'every place of this join a whole way').toBe(true);
        const cut = edges(mark, LATER, rider(box));
        expect(cut.some((p) => kindOf(p.shape) === 'fading')).toBe(true);
        expect(on(cut, join)).toEqual(on(whole, join));
        const onWhole = lister(whole);
        const onCut = lister(cut);
        const step = W.pale / JOIN_GRID;
        let lit = 0;
        for (let x = mid.x - about + step * SKEW; x < mid.x + about; x += step) {
          for (let y = mid.y - about + step * SKEW; y < mid.y + about; y += step) {
            if (!join.some((t) => fromTriangle(t, x, y) < SAME)) continue;
            const was = top(onWhole(x, y), x, y);
            if (was) lit++;
            expect(top(onCut(x, y), x, y), `the place ${x.toFixed(4)}, ${y.toFixed(4)} about the join`).toEqual(was);
          }
        }
        expect(lit).toBeGreaterThan(0);
      }
    });

    it(`${shape}: a body in a corner of the bounds of a triangle of the join, beside the triangle and not on it, does not take the join`, () => {
      const { join } = joinOf(mark);
      // Of every triangle the corners of its upright bounds, drawn in a little: the one farthest from the whole join.
      const half = W.pale / JOIN_GRID;
      let best: { x: number; y: number; off: number } | null = null;
      for (const t of join) {
        const xs = t.map((c) => c[0]);
        const ys = t.map((c) => c[1]);
        for (const x of [Math.min(...xs) + half * 2, Math.max(...xs) - half * 2]) {
          for (const y of [Math.min(...ys) + half * 2, Math.max(...ys) - half * 2]) {
            const off = Math.min(...join.map((u) => fromTriangle(u, x, y)));
            if (!best || off > best.off) best = { x, y, off };
          }
        }
      }
      expect(best!.off, 'a corner of the bounds clear of the join').toBeGreaterThan(half * 2);
      const box = boxAbout(best!.x, best!.y, half, half);
      const cut = edges(mark, LATER, rider(box));
      expect(on(cut, join).length, 'the join is laid, whole or at its one strength').toBe(4);
    });

    // A body walked in fine steps (MARKS 237): out along each side from the join and away from the join's
    // middle on eight ways, to 1.4 lengths of the fade: 880 places a mark, 3,520 over the four marks. Before
    // the cure of that block, at 11 of them, the fading box of each of the line's two colours was laid a hair
    // OVER the whole strength (1 + 3e-15 to 1 + 2e-14: a ramp's end reckoned along a round side's steps).
    // Of every part laid: a strength above nothing and never over the whole. (MARKS 238 mends the count.)
    it(`${shape}: WALKED FINE along each side and away from the join's middle: no part is laid over the whole strength, none at nothing`, () => {
      const { sides, mid } = joinOf(mark);
      const boxes: LaidBox[] = [];
      for (const side of sides) {
        for (let i = 0; i < FINE_SIDE; i++) {
          try { boxes.push(boxOnSide(mark, side, (LENGTH * FINE_OUT * (i + 0.5)) / FINE_SIDE)); } catch { break; }
        }
      }
      expect(boxes.length, 'places along the sides').toBeGreaterThan(FINE_SIDE);
      for (let a = 0; a < 8; a++) {
        for (let i = 0; i < FINE_WAYS; i++) {
          const d = (LENGTH * FINE_OUT * (i + 0.5)) / FINE_WAYS;
          boxes.push(boxAbout(mid.x + Math.cos((a * Math.PI) / 4 + FINE_TURN) * d, mid.y + Math.sin((a * Math.PI) / 4 + FINE_TURN) * d, W.pale / 2, W.pale / 2));
        }
      }
      let fades = 0;
      for (const box of boxes) {
        for (const q of edges(mark, LATER, rider(box))) {
          expect(q.alpha, `a strength (${q.shape})`).toBeGreaterThan(0);
          expect(q.alpha, `a strength (${q.shape})`).toBeLessThanOrEqual(1);
          if (kindOf(q.shape) === 'fading') fades++;
        }
      }
      expect(fades, 'fading boxes met on the walk').toBeGreaterThan(boxes.length);
    });

    it(`${shape}: the first tick of a strike and the attacks highlighted: the join at its one strength, the law held`, () => {
      const { join, sides } = joinOf(mark);
      const box = boxOnSide(mark, sides[0]!, LENGTH / 3);
      const first = edges(mark, LIVE_AT, rider(box));
      expect(new Set(first.map((p) => p.colour))).toEqual(new Set([N.palette.bright]));
      expect(on(first, join).length).toBe(4);
      expect(fadedIn(held(mark, edges(mark, LIVE_AT, NO_RIDER), first, [box], { ...PLAIN, accent: true }))).toBeGreaterThan(0);
      const sets = { highlightAttacks: true };
      const n = paintNumbers(true);
      const w = widths(n, POINT_L, true);
      const wide = edges(mark, LATER, { ...rider(box), ...sets });
      expect(wide.some((p) => kindOf(p.shape) === 'fading')).toBe(true);
      held(mark, edges(mark, LATER, { ...NO_RIDER, ...sets }), wide, [box], { n, w, length: lengthOf(w), near: NEAR, accent: false, sets });
    });
  }

  // THE MARK TURNED (the keeper's row O3825; the sweep of edge-fade.ts of Dec 13, 2026). A round line about a
  // hole's corner is laid as a middle way and half its run (shapes.ts, stroke), and its run is another for
  // the pale line than for the dark one, so the end the two share is summed twice: at some ways the mark
  // faces, the two sums come one float apart. That is no reach beyond the band's end (edge-fade.ts,
  // acrossOf): the fade is laid as at any other way. Every clause above asks the one way 2.2, where the two
  // sums are one (RECKONED by the test writer's own sums, Dec 13). The sixteen ways are the test's own: a
  // sixteenth of a turn apart, from nought.
  const WAYS = 16;
  for (const [shape, mark] of [['a ring whose gap closes behind its middle', CLOSING], ['a wide cone with a small hole', WIDE]] as const) {
    it(`${shape}, turned ${WAYS} ways: a body on a round line about its hole nearer the join than the fade's length: the fade is laid at every way, no step of before`, () => {
      for (let i = 0; i < WAYS; i++) {
        const turned: WorldItem = { ...mark, angle: (i * 2 * Math.PI) / WAYS };
        const { sides } = joinIn(turned, N, W, 0);
        const box = boxOnSide(turned, sides[0]!, LENGTH / 3);
        const cut = edges(turned, LATER, rider(box));
        expect(cut.some((p) => kindOf(p.shape) === 'fading'), `the way ${i}`).toBe(true);
        flatHeld(turned, cut);
      }
    });
  }
});

describe('the maker\'s box fades as the knight\'s; with both, a place wears the weaker of the two', () => {
  for (const [shape, mark] of Object.entries(SHAPES)) {
    it(`${shape}: the same box said by either word, the same parts; two boxes, the law of both`, () => {
      const boxes = boxesOn(mark);
      for (const box of boxes) expect(edges(mark, LATER, both(null, box), { maker: MAKER })).toEqual(edges(mark, LATER, rider(box)));
      const two = [boxes[1]!, boxes[2]!];
      const whole = edges(mark, LATER, NO_RIDER);
      const cut = edges(mark, LATER, both(two[0]!, two[1]!), { maker: MAKER });
      const seen = held(mark, whole, cut, two);
      expect(seen.inside).toBeGreaterThan(0);
      expect(seen.whole).toBeGreaterThan(0);
      expect(fadedIn(seen)).toBeGreaterThan(0);
    });
  }
});

describe('all that the edges\' listing lays fades alike', () => {
  const holeAt = (it: WorldItem): NonNullable<WorldItem['hole']> => {
    const c = cardOf(it);
    const along = c.r + 1.5;
    return { x: c.x - along * Math.cos(0.3), y: c.y - along * Math.sin(0.3), x2: c.x + along * Math.cos(0.3), y2: c.y + along * Math.sin(0.3), size: 0.22, size2: along, angle: 0.3 };
  };

  it('a mark with a hole: the hole\'s side line in the strip\'s ivory fades with the two', () => {
    for (const bare of [SHAPES['a disk']!, SHAPES['a lane with square ends']!]) {
      const mark = { ...bare, hole: holeAt(bare) } as WorldItem;
      const c = cardOf(bare);
      const whole = edges(mark, LATER, NO_RIDER);
      const box = boxAbout(c.x + 0.2, c.y - 0.1, c.r * 0.5, c.r * 0.6);
      const cut = edges(mark, LATER, rider(box));
      // Beside the mark's own cut a fade is in steps (law 9): a place may differ from the even fall by half a step more.
      const seen = held(mark, whole, cut, [box], { ...PLAIN, near: NEAR + 1 / (2 * STEPS) });
      expect(seen.inside).toBeGreaterThan(0);
      expect(seen.colours.has(IVORY), 'the hole\'s line was met in a fade').toBe(true);
    }
  });

  it('a fade that runs into the mark\'s own cut: flat parts where the cut is near, each at the strength of its middle and the nearer the box the weaker, and no fading box reaches the cut (law 9)', () => {
    const bare = SHAPES['a disk']!;
    const hole = holeAt(bare);
    const mark = { ...bare, hole } as WorldItem;
    const c = cardOf(bare);
    const rim = c.r + N.outsetL;
    // A small box on the rim, beyond where the strip's side crosses it: between the two lie two steps and
    // a half of the fade toward the strip (a square box reaches along a rim as its side stands to it).
    const at = [0, 1, 2].reduce((turn) => hole.angle! + Math.asin(hole.size / rim) + (STEP_BOX / Math.max(Math.abs(Math.cos(turn)), Math.abs(Math.sin(turn))) + (LENGTH * STEPS_SEEN) / STEPS) / rim, hole.angle!);
    const box = boxAbout(c.x + (rim - (W.dark + W.pale) / 2) * Math.cos(at), c.y + (rim - (W.dark + W.pale) / 2) * Math.sin(at), STEP_BOX, STEP_BOX);
    const whole = edges(mark, LATER, NO_RIDER);
    const cut = edges(mark, LATER, rider(box));
    expect(fadedIn(held(mark, whole, cut, [box], { ...PLAIN, near: NEAR + 1 / (2 * STEPS) }))).toBeGreaterThan(0);
    const turnOf = (p: Part): number => Math.atan2(p.y - c.y, p.x - c.x);
    for (const colour of [N.edge, N.palette.bright]) {
      // The flat parts the strip leaves (a flat part UNDER a fading box is that box's own: law 6): on a ring
      // a run a step of its corners is one flat part where the cut is near (law 3), cut by the strip. Each
      // wears the strength of its middle (`held` above, by the oracle); the nearer the box the weaker.
      const fades = cut.filter((p) => p.colour === colour && kindOf(p.shape) === 'fading');
      const under = (f: Part): boolean => fades.some((p) => Math.hypot(p.x - f.x, p.y - f.y) <= SAME && Math.abs(p.rot - f.rot) <= SAME && Math.abs(Math.abs(p.sx) - Math.abs(f.sx)) <= SAME);
      const flat = cut.filter((p) => p.colour === colour && kindOf(p.shape) !== 'fading' && p.alpha < 1 - SAME && !under(p));
      expect(flat.length).toBeGreaterThanOrEqual(1);
      for (const p of flat) expect(turnOf(p)).toBeLessThan(at);
      const fall = [...flat].sort((x, y) => turnOf(y) - turnOf(x));
      for (let i = 1; i < fall.length; i++) {
        // The pieces the strip cuts of one flat part wear one strength; a part farther from the box is no weaker.
        expect(fall[i]!.alpha).toBeGreaterThan(fall[i - 1]!.alpha - SAME);
      }
      // Fading boxes lie on the box's other side, away from the strip, and on this side only where the cut
      // is not near: none reaches the strip's side.
      expect(fades.some((p) => turnOf(p) > at)).toBe(true);
      const side = hole.angle! + Math.asin(hole.size / rim);
      for (const p of fades) expect(turnOf(p) - Math.atan(Math.abs(p.sx) / 2 / Math.hypot(p.x - c.x, p.y - c.y))).toBeGreaterThan(side);
      for (const p of flat) expect(turnOf(p)).toBeLessThan(at);
    }
  });

  it('the first tick of a strike: the faded dark edge wears the accent as the whole one', () => {
    for (const mark of Object.values(SHAPES)) {
      const whole = edges(mark, LIVE_AT, NO_RIDER);
      expect(new Set(whole.map((p) => p.colour))).toEqual(new Set([N.palette.bright]));
      const box = coveringOf(mark);
      const cut = edges(mark, LIVE_AT, rider(box));
      const faded = cut.filter(fadedPart);
      expect(faded.length).toBeGreaterThan(0);
      expect(new Set(cut.map((p) => p.colour))).toEqual(new Set([N.palette.bright]));
      // The law of the strengths holds of the one colour both lines then wear.
      expect(fadedIn(held(mark, whole, cut, [box], { ...PLAIN, accent: true }))).toBeGreaterThan(0);
    }
  });

  it('a spent strike: its shell\'s two lines fade the same', () => {
    for (const bare of [SHAPES['a disk']!, SHAPES['a cone']!]) {
      const mark = { ...bare, seen: SPENT.word } as WorldItem;
      const whole = edges(mark, LATER, NO_RIDER);
      const box = boxesOn(mark)[1]!;
      const seen = held(mark, whole, edges(mark, LATER, rider(box)), [box]);
      expect(fadedIn(seen)).toBeGreaterThan(0);
      expect(seen.colours).toEqual(new Set([N.edge, N.palette.bright]));
    }
  });

  it('the attacks highlighted: the lines are broader and the fade as much longer', () => {
    const mark = SHAPES['a ring']!;
    const sets = { highlightAttacks: true };
    const n = paintNumbers(true);
    const w = widths(n, POINT_L, true);
    expect(lengthOf(w)).toBeGreaterThan(LENGTH);
    const whole = edges(mark, LATER, { ...NO_RIDER, ...sets });
    const box = coveringOf(mark, n, w);
    const seen = held(mark, whole, edges(mark, LATER, { ...rider(box), ...sets }), [box], { n, w, length: lengthOf(w), near: NEAR, accent: false, sets });
    for (let k = 0; k < SHARES; k++) expect(seen.faded[k]).toBeGreaterThan(0);
    expect(seen.whole).toBeGreaterThan(0);
  });
});

// THE LIST OF BOXES (the lead's order of Dec 7, 2026, 3:12 AM MT, row (2): "both lines are to be left out of
// the box of EVERY body laid in the picture and of every health mark (addendum 029 rules 3 and 5: today the
// rim crosses the foes and their bars) ... your cut then reads a list of boxes where it reads two today,
// each end with the fade"; src/contracts/world.ts, WorldSink.coverBox: "A painter walks i from 0 until
// null"; "Absent: the one who lays cannot say, and the marks' painter then lays NOTHING of an item with
// `edges`"; "The box is the sink's own, used again at the next asking: read it, do not keep it").
describe('a faded part of the dark edge never lies on the pale line (law 8)', () => {
  for (const [shape, mark] of Object.entries(SHAPES)) {
    it(`${shape}: where the whole pale line lies, a faded stretch holds one part, the pale line's; on a strike's first tick too`, () => {
      const d = W.pale * DEEP_SHARE;
      const about: readonly (readonly [number, number])[] = [[0, 0], [d, 0], [-d, 0], [0, d], [0, -d]];
      for (const now of [LATER, LIVE_AT]) {
        // The whole pale line: the parts the listing lays second, in the pale colour, with nobody's box.
        const whole = edges(mark, LATER, NO_RIDER);
        const paleAt = reader(whole.filter((p) => p.colour === N.palette.bright));
        let asked = 0;
        const faults: string[] = [];
        for (const box of boxesOn(mark)) {
          const all = edges(mark, now, rider(box));
          const listed = lister(all.filter(fadedPart));
          const flat = all.filter((p) => kindOf(p.shape) !== 'fading' && p.alpha < 1);
          for (const [x, y] of grid(cardOf(mark), REACH, W.pale * STEP_SHARE)) {
            if (faults.length > 8) break;
            // Deep in the pale line's breadth alone: a place beside its sides is not judged.
            if (!about.every(([dx, dy]) => paleAt(x + dx, y + dy) > 0)) continue;
            const on = listed(x, y);
            if (on.length === 0) continue;
            asked++;
            // A flat part under a fading box of its own colour is one part of the fade with it (law 6); beside an end of a part two may meet.
            const under = on.filter((p) => flat.includes(p)).length;
            const ends = on.some((p) => 0.5 - Math.abs(((x - p.x) * Math.cos(-p.rot) - (y - p.y) * Math.sin(-p.rot)) / p.sx) < ((W.dark + W.pale) * END_SHARE) / Math.abs(p.sx));
            if (ends) continue;
            if (on.length - Math.min(under, on.length - 1) !== 1) faults.push(`${on.length} faded parts on the pale line at (${x}, ${y})`);
            else if (now === LATER && on.some((p) => p.colour !== N.palette.bright)) faults.push(`a faded part of another colour on the pale line at (${x}, ${y})`);
          }
        }
        expect(asked, 'places of a faded stretch of the pale line were asked').toBeGreaterThan(0);
        expect(faults).toEqual([]);
      }
    });
  }
});

describe('the list of boxes: every body laid in the picture and every health mark (WorldSink.coverBox)', () => {
  /** A sink's words: no knight, and these boxes by the door, each answer an object of its own. */
  const cover = (boxes: readonly LaidBox[]): Partial<WorldSink> => ({ riderBox: () => null, coverBox: (i: number) => boxes[i] ?? null }) as Partial<WorldSink>;
  // A health mark's box over a body's: as broad as the body's box and a little more, thin, a little above it (L).
  const BAR_OVER = { more: 0.05, high: 0.08, gap: 0.06 } as const;
  const barOver = (b: LaidBox): LaidBox => ({ x0: b.x0 - BAR_OVER.more, y0: b.y0 - BAR_OVER.gap - BAR_OVER.high, x1: b.x1 + BAR_OVER.more, y1: b.y0 - BAR_OVER.gap });

  it('a sink with no coverBox cannot say the boxes: NOTHING of an item with edges, whatever else it says', () => {
    for (const mark of Object.values(SHAPES)) {
      expect(edges(mark, LATER, { riderBox: () => null } as Partial<WorldSink>)).toEqual([]);
      expect(edges(mark, LATER, { riderBox: () => boxesOn(mark)[1]!, laidBox: () => null } as Partial<WorldSink>, { maker: MAKER })).toEqual([]);
      // With the door and no box behind it: the lines whole.
      expect(edges(mark, LATER, cover([])).length).toBeGreaterThan(0);
    }
  });

  for (const [shape, mark] of Object.entries(SHAPES)) {
    it(`${shape}: bodies and their health marks across the lines, nothing of either line in any box, the fade at each`, () => {
      const whole = edges(mark, LATER, cover([]));
      const bodies = boxesOn(mark);
      const boxes = [...bodies, ...bodies.map(barOver)];
      const cut = edges(mark, LATER, cover(boxes));
      const seen = held(mark, whole, cut, boxes);
      expect(seen.inside).toBeGreaterThan(0);
      expect(seen.whole).toBeGreaterThan(0);
      expect(fadedIn(seen)).toBeGreaterThan(0);
      // One box by the door is one box by the knight's word: the same parts.
      for (const box of bodies) expect(edges(mark, LATER, cover([box]))).toEqual(edges(mark, LATER, { riderBox: () => box, coverBox: () => null } as Partial<WorldSink>));
    });
  }

  it('the walk: from 0, each number once, to the first null and no further; an answer is read at once and not kept', () => {
    const mark = SHAPES['a ring']!;
    const boxes = boxesOn(mark);
    const asked: number[] = [];
    // The sink's ONE object, written again at every asking, as the view answers.
    const one: { x0: number; y0: number; x1: number; y1: number } = { x0: 0, y0: 0, x1: 0, y1: 0 };
    const sink: Partial<WorldSink> = {
      riderBox: () => null,
      coverBox: (i: number) => {
        asked.push(i);
        const b = boxes[i];
        if (!b) return null;
        one.x0 = b.x0; one.y0 = b.y0; one.x1 = b.x1; one.y1 = b.y1;
        return one;
      },
    } as Partial<WorldSink>;
    const cut = edges(mark, LATER, sink);
    expect(asked).toEqual(boxes.map((_, i) => i).concat(boxes.length));
    expect(cut).toEqual(edges(mark, LATER, cover(boxes)));
  });

  it('a door that never says null: the walk stops at the named most (numbers.ts, EDGE_FADE.mostBoxes) and NOTHING is laid', () => {
    const mark = SHAPES['a ring']!;
    const box = boxesOn(mark)[1]!;
    let asked = 0;
    const sink = { riderBox: () => null, coverBox: () => { asked += 1; return box; } } as Partial<WorldSink>;
    expect(edges(mark, LATER, sink)).toEqual([]);
    expect(asked).toBeGreaterThan(0);
    expect(asked).toBeLessThanOrEqual(EDGE_FADE.mostBoxes + 1);
  });

  it('with the knight\'s box and the maker\'s grown box too: the law of them all', () => {
    const mark = SHAPES['a disk']!;
    const [a, b, c] = boxesOn(mark) as [LaidBox, LaidBox, LaidBox];
    const whole = edges(mark, LATER, cover([]));
    const sink = { riderBox: () => a, laidBox: () => b, coverBox: (i: number) => (i === 0 ? c : i === 1 ? barOver(c) : null) } as Partial<WorldSink>;
    const boxes = [a, b, c, barOver(c)];
    const seen = held(mark, whole, edges(mark, LATER, sink, { maker: MAKER }), boxes);
    expect(seen.inside).toBeGreaterThan(0);
    expect(fadedIn(seen)).toBeGreaterThan(0);
  });

  it('a box of the door whose numbers are no numbers: NOTHING; one with no width or no height cuts nothing; boxes far from the lines change nothing', () => {
    const mark = SHAPES['a ring']!;
    const whole = edges(mark, LATER, cover([]));
    const box = boxesOn(mark)[1]!;
    for (const bad of [{ ...box, x0: NaN }, { ...box, y1: Infinity }]) expect(edges(mark, LATER, cover([box, bad]))).toEqual([]);
    expect(edges(mark, LATER, cover([{ ...box, x1: box.x0 }, { ...box, y1: box.y0 }]))).toEqual(whole);
    const card = cardOf(mark);
    const far = Array.from({ length: 24 }, (_, i) => boxAbout(card.x + card.r + N.outsetL + LENGTH + 1 + i, card.y, 0.3, 0.4));
    expect(edges(mark, LATER, cover(far))).toEqual(whole);
  });
});

// THE WHOLE STRETCHES BESIDE A FADE (the clauses the mutation run of MARKS 111 asked for; the lead's YES of
// Dec 7, 2026, 9:35 AM MT: "a clause for each standing mutant of MARKS 111, each red against its mutant").
// What a box leaves of a piece is laid whole: on a ring a `sector` between the ways of a ladder and straight
// parts from there to the fades (edge-fade.ts, fadedLine). Of these: across a closed ring's seam the stretch
// is ONE (two parts that end on the seam are a seam for the eye to find); where the sink says the length of
// a device pixel, each straight part lies over the part beside it by a share of that pixel (numbers.ts,
// STRIP.lap: two parts that end on one way are each half strong along it, a hairline); and no straight part
// stands for more of the way round than a sixteenth of a turn.
describe('the whole stretches beside a fade: one across a ring\'s seam, laid over their neighbours by the lap, never straight for more than a sixteenth of a turn', () => {
  const LAP = POINT_L * STRIP.lap;
  const lapped = (mark: WorldItem, box: LaidBox): Part[] => edges(mark, LATER, { ...rider(box), pixelL: POINT_L } as Partial<WorldSink>);
  const wholeBox = (p: Part): boolean => kindOf(p.shape) === 'flat' && p.alpha === 1;
  /** A part is another's, all but its place and its length. */
  const butPlace = (p: Part, b: Part): void => expect({ ...p, x: 0, y: 0, sx: 0 }).toEqual({ ...b, x: 0, y: 0, sx: 0 });

  it('a closed ring cut at one place far from its seam: what is left is ONE stretch, one `sector` a colour', () => {
    const mark = SHAPES['a ring']!;
    const card = cardOf(mark);
    // The leftmost place of the outer rim: the ring's seam lies at its rightmost, the way 0 (shapes.ts).
    const box = boxAbout(card.x - (card.r + N.outsetL - (W.dark + W.pale) / 2), card.y, 0.2, 0.15);
    const cut = edges(mark, LATER, rider(box));
    expect(fadedIn(held(mark, edges(mark, LATER, NO_RIDER), cut, [box]))).toBeGreaterThan(0);
    for (const colour of [N.edge, N.palette.bright]) expect(cut.filter((p) => p.shape === 'sector' && p.colour === colour).length).toBe(1);
  });

  it('a lane, the sink saying a device pixel\'s length: each whole stretch reaches under the fade beside it by the lap and is as broad as its piece, a fade lies inside the line by the lap on either side, and nothing else moves', () => {
    // The lines are as broad with the pixel said as without: the two listings differ by the lap alone
    // (along: a whole stretch out under the fade; across: a FADE inside the line as it came,
    // edge-fade-pixels.test.ts, law 2; a WHOLE STRETCH as broad as its piece, law 1 as it stands since the
    // lead's ruling of Dec 9, 2026, 12:32 AM MT: until then it lay inside the line by the lap as a fade does).
    expect(widths(N, POINT_L, true, POINT_L)).toEqual(W);
    const mark = SHAPES['a lane with square ends']!;
    const card = cardOf(mark);
    if (card.kind !== 'lane') throw new Error('a lane');
    const turn = Math.atan2(card.y2 - card.y, card.x2 - card.x);
    const off = card.r + N.outsetL - (W.dark + W.pale) / 2;
    const box = boxAbout((card.x + card.x2) / 2 + off * Math.sin(turn), (card.y + card.y2) / 2 - off * Math.cos(turn), 0.2, 0.2);
    const bare = edges(mark, LATER, rider(box));
    const over = lapped(mark, box);
    expect(over.length).toBe(bare.length);
    let grown = 0;
    let narrowed = 0;
    over.forEach((p, i) => {
      const b = bare[i]!;
      if (Math.abs(p.sx - b.sx) <= SAME) {
        // A fade, or a flat step of one: as it was but for its breadth, drawn in by the lap on either side
        // about the same middle (edge-fade-pixels.test.ts, law 2). Every other part as it was.
        if (wholeBox(p) || (kindOf(p.shape) !== 'fading' && kindOf(p.shape) !== 'flat')) expect(p).toEqual(b);
        else {
          expect({ ...p, sy: 0 }).toEqual({ ...b, sy: 0 });
          expect(Math.abs(b.sy) - Math.abs(p.sy)).toBeCloseTo(LAP * 2, 9);
          narrowed++;
        }
        return;
      }
      grown++;
      expect(wholeBox(p)).toBe(true);
      butPlace({ ...p, sy: 0 }, { ...b, sy: 0 });
      expect(p.sx - b.sx).toBeCloseTo(LAP, 9);
      // Across: the stretch is as broad as its piece, on either side (the dark one under the pale one as
      // the whole lines lie): nothing is drawn in.
      const ux = Math.cos(b.rot);
      const uy = Math.sin(b.rot);
      const along = (p.x - b.x) * ux + (p.y - b.y) * uy;
      const across = -(p.x - b.x) * uy + (p.y - b.y) * ux;
      const less = (Math.abs(b.sy) - Math.abs(p.sy)) / 2;
      expect(less + across).toBeCloseTo(0, 9);
      expect(less - across).toBeCloseTo(0, 9);
      // The end that moved: the place half the lap beyond the stretch's end lies in a fading box of its colour.
      expect(Math.abs(along)).toBeCloseTo(LAP / 2, 9);
      const far = Math.sign(along) * (b.sx / 2 + LAP / 2);
      const x = b.x + ux * far - uy * across;
      const y = b.y + uy * far + ux * across;
      expect(inPart(p, x, y)).toBe(true);
      expect(inPart(b, x, y)).toBe(false);
      expect(over.some((f) => kindOf(f.shape) === 'fading' && f.colour === p.colour && inPart(f, x, y))).toBe(true);
    });
    // Two stretches a line, two lines; and their fades.
    expect(grown).toBe(4);
    expect(narrowed).toBeGreaterThanOrEqual(4);
  });

  it('a closed ring, the same: every straight part of its whole stretch is longer by the lap at each end and inside the bare part of its line by the lap on either side; a fade is drawn in alike (law 3)', () => {
    const mark = SHAPES['a disk']!;
    const box = boxesOn(mark)[1]!;
    const bare = edges(mark, LATER, rider(box));
    const over = lapped(mark, box);
    expect(over.length).toBe(bare.length);
    // The lap across a box on a ring's own side: the box is as broad as the ring between two corners is
    // across the side, the ring's breadth by the cosine of half a step (geometry's own).
    const ACROSS = LAP * Math.cos(RING_MADE.stepRad / 2);
    let grown = 0;
    let narrowed = 0;
    over.forEach((p, i) => {
      const b = bare[i]!;
      if (!wholeBox(b)) {
        // A sector of whole steps as it was; a fade, and the flat part under one, as it was but for its
        // breadth, drawn in by the lap on either side about the same middle, and for its ends, each where
        // the way of a corner meets the breadth so drawn in: the lap by the tangent of half a step, at most.
        if (kindOf(p.shape) !== 'fading' && kindOf(p.shape) !== 'flat') {
          expect(p).toEqual(b);
          return;
        }
        const ENDS = LAP * Math.tan(RING_MADE.stepRad / 2);
        // THE SLANT OF AN END (the lead's pr323): the end's cut number by the size of the part's length over the
        // size of its breadth. The lap turns a part's length and its breadth, and with them its two cut numbers
        // (`p0`, `p1`); MEASURED on this ring as built: of 30 such pairs read, the first cut number differs in 26
        // and the second in 24, and the slants in none. So the cut numbers are set to nought on both sides here,
        // beside the place and the sizes, and each end's slant is asked, the lapped part's against the bare
        // part's; a part whose cut number is nought has the slant nought on both sides.
        const slant = (q: Part, cut: number): number => (cut * Math.abs(q.sx)) / Math.abs(q.sy);
        expect({ ...p, sx: 0, sy: 0, x: 0, y: 0, p0: 0, p1: 0 }).toEqual({ ...b, sx: 0, sy: 0, x: 0, y: 0, p0: 0, p1: 0 });
        expect(slant(p, p.p0)).toBeCloseTo(slant(b, b.p0), 9);
        expect(slant(p, p.p1)).toBeCloseTo(slant(b, b.p1), 9);
        expect(Math.abs(Math.abs(p.sx) - Math.abs(b.sx))).toBeLessThanOrEqual(ENDS * 2 + SAME);
        expect(Math.hypot(p.x - b.x, p.y - b.y)).toBeLessThanOrEqual(ENDS + SAME);
        expect(Math.abs(b.sy) - Math.abs(p.sy)).toBeCloseTo(ACROSS * 2, 9);
        narrowed++;
        return;
      }
      grown++;
      butPlace({ ...p, sy: 0 }, { ...b, sy: 0 });
      expect(p.sx - b.sx).toBeCloseTo(2 * LAP, 9);
      // Along: about the same middle. Across: each side drawn in by the lap, or by what a later line covers
      // of it and the lap (the dark line's side under the pale one).
      const ux = Math.cos(b.rot);
      const uy = Math.sin(b.rot);
      const along = (p.x - b.x) * ux + (p.y - b.y) * uy;
      const across = -(p.x - b.x) * uy + (p.y - b.y) * ux;
      expect(Math.abs(along)).toBeLessThan(SAME);
      const less = (Math.abs(b.sy) - Math.abs(p.sy)) / 2;
      expect(Math.min(less + across, less - across)).toBeCloseTo(ACROSS, 9);
      if (p.colour === N.palette.bright) expect(Math.max(less + across, less - across)).toBeCloseTo(ACROSS, 9);
      else expect(Math.max(less + across, less - across)).toBeGreaterThan(ACROSS);
    });
    expect(grown).toBeGreaterThan(0);
    expect(narrowed).toBeGreaterThan(0);
  });

  it('a small ring in a far view, where the lines are broad against it: no straight part stands for more than a sixteenth of a turn', () => {
    const mark = item('hazard', { look: 'circle.Hit', ...AT, size: 0.3, ...LIVE });
    const card = cardOf(mark);
    const rim = card.r + N.outsetL;
    const far = { pointL: FAR_POINT_L } as Partial<WorldSink>;
    let straight = 0;
    for (const turn of [0, 0.7, 2.9, 4.4]) {
      const box = boxAbout(card.x + rim * Math.cos(turn), card.y + rim * Math.sin(turn), 0.05, 0.05);
      const cut = edges(mark, LATER, { ...rider(box), ...far });
      expect(cut.some((p) => kindOf(p.shape) === 'fading')).toBe(true);
      for (const p of cut) {
        if (p.colour !== N.edge || (kindOf(p.shape) !== 'flat' && kindOf(p.shape) !== 'fading')) continue;
        straight++;
        // The outer corner at each end, seen from the ring's middle: the way round the part stands for.
        const ways = [-1, 1].map((end) => {
          const corners = [-1, 1].map((side) => [p.x + (end * p.sx * Math.cos(p.rot) - side * p.sy * Math.sin(p.rot)) / 2 - card.x, p.y + (end * p.sx * Math.sin(p.rot) + side * p.sy * Math.cos(p.rot)) / 2 - card.y] as const);
          const outer = corners.reduce((a, b) => (Math.hypot(b[0], b[1]) > Math.hypot(a[0], a[1]) ? b : a));
          return Math.atan2(outer[1], outer[0]);
        });
        let round = Math.abs(ways[1]! - ways[0]!);
        if (round > Math.PI) round = 2 * Math.PI - round;
        expect(round).toBeLessThanOrEqual(STRAIGHT_MOST + BESIDE);
      }
    }
    expect(straight).toBeGreaterThan(0);
  });
});

// THE NEAREST BOX, STEP BY STEP (the lead's ruling of Dec 7, 2026, 10:50 AM MT, on the walk of a hound down a
// closing wedge's notch and out under its tip, seen on a film strip of the dev lay: "the going is eased over
// about nine steps and the coming back is one step; that is a fault of the kind flicker or pop ... a clause
// that no step of the walk out moves the strength by more than the greatest step of the walk in; the bound
// read from the walk in itself, not a number of mine"; of 11:01 AM: "The strength of a place by the nearest
// BOX ..., the going and the coming alike, on every mark"). A body's box is walked in even steps and the
// lines are laid at every step; of every asked place of the lines (two across each line's breadth, one in
// the dark edge and one in the pale line, and the middle of the join) the strength is read from the parts,
// and a step in which the place lies in the body's box or beside it is not asked (the body is over it).
describe('a body that walks onto a line and off it: the line comes back as evenly as it went (the lead\'s clause of Dec 7, 2026, 10:50 AM MT)', () => {
  // The test's own: half the breadth and the height of a body's box and the length of a step of its walk (L);
  // how many steps it walks down the notch to the join and how many on under it; how far apart the asked
  // places lie along a line, in breadths of the two lines; how near two strengths are one.
  const BODY = { halfWide: 0.39, halfHigh: 0.26 } as const;
  const STEP = 0.04;
  const STEPS_IN = 52;
  const STEPS_OUT = 20;
  const APART = 0.5;
  const ONE = 1e-6;
  // The share of the asked places that must lie on the whole lines.
  const KEPT = 0.9;
  // How much more than the walk in's greatest step a step of the walk out may move a place: the paint lays a
  // fade in straight runs, so near the law as NEAR says, and a step may differ by a share of that.
  const HAIR = NEAR / 4;
  // How far from a place its two sides lie, along its line and against it, where a place is asked by its sides
  // (the walk down the notch, below): 0.0004 in the picture's own measure, a hundredth of one step of the body.
  const FLANK = 0.0004;
  // How far from a place its two sides are read, along its line and against it, where at a step the place lies
  // on the line on which two cut parts meet (`walked`, below): 1e-9 in the picture's own measure, a
  // forty-millionth of one step of the body; it is not to be made larger.
  const SEAM = 1e-9;
  // The shapes of a cut part, by their names.
  const CUTS: readonly string[] = ['boxCut', 'fadeCut'];
  // How far over the law's own step (the step over the length) one step may move a place: a fade is laid
  // in straight runs fitted to the law, so a place may read a fit's breadth under the law before a step
  // and as much over it after; and on a tight bend a run is a straight box, whose strength off the middle
  // of the line's breadth is that of a place a little along it. MEASURED on this walk as built: 0.198
  // against the law's 0.148.
  const FIT = (3 * NEAR) / 4;
  // The greatest share of the asked steps in which a place may lie in a sliver between two runs of a fade.
  const SLIVERS = 0.02;
  // The disk with a notch, turned so that its notch opens straight up the picture: the walk runs down the
  // middle of the notch, and the box meets the two sides alike.
  const UP = item('hazard', { look: 'sector.Heavy', ...AT, size: 1.5, angle: Math.PI / 2, arc: 2.75, ...LIVE });

  /** The strength of the lines on a place: every part on it, laid over one another. */
  const strong = (parts: readonly Part[], x: number, y: number): number => {
    let bare = 1;
    for (const p of parts) if (inPart(p, x, y)) bare *= 1 - strengthAt(p, x, y);
    return 1 - bare;
  };

  /**
   * Whether a place lies in THE SLIVER where two straight runs of a fade meet on a bend (edge-fade.ts, the
   * file's head: two straight boxes that meet on a bend lie over one another by a sliver beside their ends,
   * KNOWN): faded parts of two runs of one colour on it (a run's flat box and its fade lie on one place;
   * another run's lie about another middle or another way).
   */
  const lap = (parts: readonly Part[], x: number, y: number): boolean => {
    const runs = new Set<string>();
    const colours = new Set<number>();
    for (const p of parts) {
      if (p.shape === 'tri' || !fadedPart(p) || !inPart(p, x, y)) continue;
      const run = `${p.colour} ${p.x} ${p.y} ${p.rot}`;
      if (!runs.has(run) && colours.has(p.colour)) return true;
      runs.add(run);
      colours.add(p.colour);
    }
    return false;
  };

  /**
   * The asked places of a mark's lines: along every piece of the band, two across it; and the middle of its
   * join. Of them, those on which the whole lines lie at full strength (where two pieces meet at a corner,
   * the breadth across the end of the one reaches beyond the other, and no line lies there).
   * A place on a piece carries the way across its line there (`nx`, `ny`); a join's middle carries none.
   */
  function placesOf(mark: WorldItem): { x: number; y: number; nx?: number; ny?: number }[] {
    const line = lineBy((lay) => stroke(lay, cardOf(mark), N.outsetL, W.dark + W.pale));
    const whole = edges(mark, LATER, NO_RIDER);
    const all: { x: number; y: number; nx?: number; ny?: number }[] = [];
    const out = { push: (p: { x: number; y: number; nx?: number; ny?: number }): void => { all.push(p); } };
    for (const piece of line.pieces) {
      const len = pieceLength(piece);
      const n = Math.max(1, Math.round(len / ((W.dark + W.pale) * APART)));
      // In the middle of each of `n` stretches: never on an end of the piece, where the last bit of a number
      // says whether a place lies in a part that ends there.
      for (let k = 0; k < n; k++) {
        const at = placeOf(piece, (len * (k + 0.5)) / n);
        for (const t of [-at.half * EDGE_SHARE, at.half * EDGE_SHARE]) out.push({ x: at.x + at.nx * t, y: at.y + at.ny * t, nx: at.nx, ny: at.ny });
      }
    }
    const kept = all.filter((p) => strong(whole, p.x, p.y) > 1 - ONE);
    expect(kept.length, 'asked places on the whole lines').toBeGreaterThan(all.length * KEPT);
    line.joins.forEach((_, which) => {
      const { mid } = joinIn(mark, N, W, which);
      expect(strong(whole, mid.x, mid.y), 'the whole join').toBeGreaterThan(1 - ONE);
      kept.push(mid);
    });
    return kept;
  }

  /**
   * A body walked from place to place: of every asked place, the greatest move of its strength from a step
   * to the next, over the steps `from` to `to` of the walk; and the strengths at the first and the last.
   */
  function walked(mark: WorldItem, places: readonly { x: number; y: number; nx?: number; ny?: number }[], at: (k: number) => { x: number; y: number }, from: number, to: number): { most: number[]; single: number[]; first: number[]; last: number[]; asked: number; lapped: number } {
    const most = places.map(() => 0);
    const single = places.map(() => 0);
    let asked = 0;
    let lapped = 0;
    let before: { box: LaidBox; strengths: number[]; laps: boolean[] } | null = null;
    let first: number[] = [];
    let seamsWas: ({ v: number; lap: boolean }[] | null)[] = [];
    const under = (b: LaidBox, p: { x: number; y: number }): boolean => p.x > b.x0 - W.pale && p.x < b.x1 + W.pale && p.y > b.y0 - W.pale && p.y < b.y1 + W.pale;
    for (let k = from; k <= to; k++) {
      const c = at(k);
      const box = boxAbout(c.x, c.y, BODY.halfWide, BODY.halfHigh);
      const parts = edges(mark, LATER, rider(box));
      const strengths = places.map((p) => strong(parts, p.x, p.y));
      const laps = places.map((p) => lap(parts, p.x, p.y));
      // A PLACE ON THE LINE ON WHICH TWO CUT PARTS MEET (the lead's mp244 (1), road C; row O1978 (c)): a clause
      // turned. BEFORE, the walk read every place at the place itself, at every step; a place that at a step
      // lies on the very line on which two cut parts meet is held by neither there and read 0. NOW a place
      // that at a step is held by no part, while the two points `SEAM` from it along its line and against it
      // are EACH held by a cut part, is read at that step at each side: two reads for one. Each side is judged
      // by itself against the read of the step before and of the step after (below), so both sides must hold
      // the bound the place held. Where such a step is the walk's first or last, the weaker of the two reads
      // stands for it: it is laid into the step's own read here. A place that carries no way of a line (a
      // join's middle) and every place not on such a line are read as before, number for number.
      const seams = places.map((p, i) => {
        const n = p.nx === undefined || p.ny === undefined ? 0 : Math.hypot(p.nx, p.ny);
        if (!(n > 0) || strengths[i] !== 0 || parts.some((q) => inPart(q, p.x, p.y))) return null;
        const pair = [1, -1].map((s) => ({ x: p.x - (s * SEAM * p.ny!) / n, y: p.y + (s * SEAM * p.nx!) / n }));
        if (!pair.every((s) => parts.some((q) => CUTS.includes(q.shape) && inPart(q, s.x, s.y)))) return null;
        const reads = pair.map((s) => ({ v: strong(parts, s.x, s.y), lap: lap(parts, s.x, s.y) }));
        strengths[i] = Math.min(reads[0]!.v, reads[1]!.v);
        return reads;
      });
      if (before) {
        const was = before;
        const wasSeams = seamsWas;
        places.forEach((p, i) => {
          if (under(box, p) || under(was.box, p)) return;
          // Where this step or the step before is read at two sides: each side by itself. The greater move of
          // the two feeds the figure of every step; a side outside a sliver feeds the figure outside a sliver;
          // the step is counted asked once, and in a sliver if either side is.
          const now = seams[i] ?? null;
          const then = wasSeams[i] ?? null;
          if (now || then) {
            const a = now ?? [{ v: strengths[i]!, lap: laps[i]! }, { v: strengths[i]!, lap: laps[i]! }];
            const b = then ?? [{ v: was.strengths[i]!, lap: was.laps[i]! }, { v: was.strengths[i]!, lap: was.laps[i]! }];
            let sliver = false;
            for (const s of [0, 1]) {
              const moved = Math.abs(a[s]!.v - b[s]!.v);
              most[i] = Math.max(most[i]!, moved);
              if (a[s]!.lap || b[s]!.lap) sliver = true;
              else single[i] = Math.max(single[i]!, moved);
            }
            asked++;
            if (sliver) lapped++;
            return;
          }
          const moved = Math.abs(strengths[i]! - was.strengths[i]!);
          most[i] = Math.max(most[i]!, moved);
          asked++;
          if (laps[i]! || was.laps[i]!) lapped++;
          else single[i] = Math.max(single[i]!, moved);
        });
      } else first = strengths;
      before = { box, strengths, laps };
      seamsWas = seams;
    }
    return { most, single, first, last: before ? before.strengths : [], asked, lapped };
  }

  it('a disk with a notch, a body down the notch onto the join and on out under it: no step of the walk out moves the strength of a place by more than the greatest step of the walk in moves it, nor any step by more than the step over the length', () => {
    const { mid, sides } = joinOf(UP);
    // The way out of the notch: from the join along the two sides, evenly; straight up the picture here.
    const ways = sides.map((side) => {
      const near = placeOf(side.piece, side.last ? pieceLength(side.piece) : 0);
      const far = placeOf(side.piece, side.last ? 0 : pieceLength(side.piece));
      const l = Math.hypot(far.x - near.x, far.y - near.y);
      return { x: (far.x - near.x) / l, y: (far.y - near.y) / l };
    });
    const sum = { x: ways[0]!.x + ways[1]!.x, y: ways[0]!.y + ways[1]!.y };
    const up = { x: sum.x / Math.hypot(sum.x, sum.y), y: sum.y / Math.hypot(sum.x, sum.y) };
    expect(Math.abs(up.x), 'the notch opens straight along the picture\'s height').toBeLessThan(1e-9);
    const places = placesOf(UP);
    // Step 0: the body's middle on the join's. Before it the walk in, from far up the notch; after it the walk out.
    const at = (k: number): { x: number; y: number } => ({ x: mid.x - up.x * STEP * k, y: mid.y - up.y * STEP * k });
    const walkIn = walked(UP, places, at, -STEPS_IN, 0);
    const walkOut = walked(UP, places, at, 0, STEPS_OUT);
    // The walk begins and ends with the whole lines, and at the join the body has taken it.
    for (const v of walkIn.first) expect(v).toBeGreaterThan(1 - ONE);
    for (const v of walkOut.last) expect(v).toBeGreaterThan(1 - ONE);
    expect(walkIn.last[places.length - 1], 'the join under the body').toBe(0);
    expect(Math.max(...walkIn.single), 'the walk in moves a place').toBeGreaterThan(0);
    expect(walkOut.single[places.length - 1], 'the walk out moves the join').toBeGreaterThan(0);
    // The bound of a place, read from the walk in itself: the greatest move of that place in any step of
    // it (the join's first: the place the lead saw come back in one step).
    const faults: string[] = [];
    const last = places.length - 1;
    for (const i of [last, ...places.keys()]) {
      // Of every step, as the order says it; and again of the steps outside a sliver alone (below).
      if (walkOut.most[i]! > walkIn.most[i]! + HAIR) faults.push(`${i === last ? 'the join' : 'the place'} (${places[i]!.x.toFixed(3)}, ${places[i]!.y.toFixed(3)}): of every step, a step of the walk out moves it by ${walkOut.most[i]!.toFixed(3)}, the greatest step of the walk in by ${walkIn.most[i]!.toFixed(3)}`);
      // A PLACE ASKED BY ITS SIDES (the lead's mp246 and mp247, row O1978 (c)): a clause turned, for one kind of
      // place alone. The kind: a place that moves in the walk in, but in slivers alone, so that its own figure
      // outside a sliver is nothing. BEFORE, such a place was asked like every other: its steps of the walk out
      // outside a sliver against its own figure, nothing, plus HAIR. NOW it takes its figure from its two sides,
      // the points `FLANK` from it along its line and against it, each walked through the walk in as a place
      // is: the SMALLER of the two sides' figures, plus HAIR. Where a side has no figure of its own either, the
      // smaller is nothing and the bound is the one the place had. Every other place is asked in the line below,
      // word for word as before; a join's middle carries no way of a line and is never of the kind. The line of
      // every step, above, asks such a place too. The sides' walks are not counted into the share of slivers.
      const spot = places[i]!;
      const across = spot.nx === undefined || spot.ny === undefined ? 0 : Math.hypot(spot.nx, spot.ny);
      if (walkIn.single[i]! === 0 && walkIn.most[i]! > 0 && across > 0) {
        const flanks = [1, -1].map((s) => ({ x: spot.x - (s * FLANK * spot.ny!) / across, y: spot.y + (s * FLANK * spot.nx!) / across }));
        const bySides = Math.min(...walked(UP, flanks, at, -STEPS_IN, 0).single);
        if (walkOut.single[i]! > bySides + HAIR) faults.push(`the place (${spot.x.toFixed(3)}, ${spot.y.toFixed(3)}), asked by its sides (${FLANK} along its line and against it): a step of the walk out moves it by ${walkOut.single[i]!.toFixed(3)}, the smaller of its two sides' greatest steps of the walk in by ${bySides.toFixed(3)}`);
        continue;
      }
      if (walkOut.single[i]! > walkIn.single[i]! + HAIR) faults.push(`${i === last ? 'the join' : 'the place'} (${places[i]!.x.toFixed(3)}, ${places[i]!.y.toFixed(3)}): a step of the walk out moves it by ${walkOut.single[i]!.toFixed(3)}, the greatest step of the walk in by ${walkIn.single[i]!.toFixed(3)}`);
    }
    expect(faults.slice(0, 8)).toEqual([]);
    // And the law's own bound, the going and the coming alike: a step of the body moves no place by more
    // than the step over the length, and `FIT`. Not asked of a step in which the place lies in the sliver
    // where two straight runs of a fade meet on a bend (`lap`): there two runs lie over one another and
    // the place wears more than the law says, KNOWN and named in edge-fade.ts; such steps are few.
    expect(Math.max(...walkIn.single, ...walkOut.single)).toBeLessThanOrEqual(STEP / LENGTH + FIT);
    expect((walkIn.lapped + walkOut.lapped) / (walkIn.asked + walkOut.asked), 'the share of the steps in a sliver').toBeLessThan(SLIVERS);
  });

  it('a ring, a body that passes beside its rim nearer than the fade\'s length and never on it: the rim fades beside the body by its gap, by the oracle; nothing of it is taken whole; and no step moves a place by more than the step over the length', () => {
    const mark = SHAPES['a ring']!;
    const card = cardOf(mark);
    const whole = edges(mark, LATER, NO_RIDER);
    const places = placesOf(mark);
    // The body's near side a third of the length off the outer side of the two lines, the pad with it, at the rim's rightmost place.
    const gap = LENGTH / 3;
    const outer = Math.max(...lineBy((lay) => stroke(lay, card, N.outsetL, W.dark + W.pale)).pieces.map((p) => (p.kind === 'arc' ? p.outer : 0)));
    expect(outer).toBeGreaterThan(card.r);
    const x = card.x + outer + W.pale * STRIP.rimOff + gap + BODY.halfWide;
    const at = (k: number): { x: number; y: number } => ({ x, y: card.y + STEP * k });
    // From where the body stands the length under the whole ring to where it stands as far over it.
    const steps = Math.ceil((outer + LENGTH + BODY.halfHigh) / STEP);
    for (const k of [-steps, -Math.round(steps / 3), 0, Math.round(steps / 2)]) {
      const c = at(k);
      const box = boxAbout(c.x, c.y, BODY.halfWide, BODY.halfHigh);
      const cut = edges(mark, LATER, rider(box));
      const seen = held(mark, whole, cut, [box]);
      expect(seen.covered, 'the body covers no place of a line').toBe(false);
      if (k === 0) {
        expect(seen.near).toBe(true);
        expect(fadedIn(seen)).toBeGreaterThan(0);
        expect(cut.some((p) => kindOf(p.shape) === 'fading')).toBe(true);
        // Beside the body's middle the rim wears about its gap over the length, and never nothing.
        const here = places.filter((p) => Math.abs(p.y - card.y) < W.pale && p.x > card.x + card.r - (W.dark + W.pale)).map((p) => strong(cut, p.x, p.y));
        expect(here.length).toBeGreaterThan(0);
        for (const v of here) {
          expect(v).toBeGreaterThan(gap / LENGTH - NEAR);
          expect(v).toBeLessThan(gap / LENGTH + 2 * NEAR);
        }
      }
    }
    const pass = walked(mark, places, at, -steps, steps);
    for (const v of [...pass.first, ...pass.last]) expect(v).toBeGreaterThan(1 - ONE);
    expect(Math.max(...pass.most), 'the pass moves a place').toBeGreaterThan(0);
    expect(Math.max(...pass.single)).toBeLessThanOrEqual(STEP / LENGTH + FIT);
    expect(pass.lapped / pass.asked, 'the share of the steps in a sliver').toBeLessThan(SLIVERS);
  });
});

// A MARK AIMED STRAIGHT UP (row O2140 of work/OWED.md, the scene builder's UNKNOWN of his row O1693: "UNKNOWN
// whether a painter that reads `edges` cuts his box right for a danger mark aimed straight up (a sector's dir
// of -PI/2)"; the scene lists a sector's `dir` as the item's `angle`: src/scenes/level/model.ts). Up the
// picture is the way a body is painted from its feet: a mark laid from its maker's feet and aimed up runs
// through his own painted box, its middle line up the box, and a lane aimed up has its two sides as the
// box has its own. No mark of this folder's tests was aimed so before this row (the ways 0.3, 0.4, 0.5 and
// 2.2, and lanes askew). ASKED of five marks aimed up, each with a maker's box painted up from the mark's
// place and with the knight's box on its sides, on its far end and low beside its place:
//   (a) the law of this file's head, place by place (held): nothing in a box, the whole lines beyond the
//       fade's length, the strength by the way between;
//   (b) THE QUARTER TURN: the same mark aimed along the picture (the way 0), with the same box turned a
//       quarter about the mark's place, is laid the same, each place turned with it: the cut knows no way
//       of the picture. Held to a millionth of a strength;
//   (c) THE MIRROR: with a box whose middle stands on the mark's middle line, the one half of the picture
//       is the other, turned over that line. NOT TO A MILLIONTH, AND SAID: a fade that lies on a round (a
//       ring's inner rim beside the maker's box, a lane's round end and a square lane's round corners under
//       the knight's) is laid in the steps of the round's own corners (law 6), and where a step is parted
//       the two halves are parted at other places, so a place of the one half and its fellow in the other
//       wear strengths apart by a little. COUNTED on Dec 9, 2026 by a scratch line of this test (the worst
//       place of each of the ten lays, to a millionth): a ring with its gap and the maker's box 0.0254, a
//       lane with square ends and the knight on its far end 0.0274, a lane with round ends and the same
//       0.0095; the other seven 0 (of them three fade nothing: the maker's box on a fan broader than half a
//       turn and on the two lanes stands farther from every line than the fade's length). Both halves
//       stand within the law (a) of the oracle. The ceiling MIRROR_NEAR is this test's own, set over that
//       count: a difference that grows past it is a red to look at, not a law of the game.
// The sizes and the places are the test's own and reach no picture of the game.
describe('a mark aimed straight up the picture is cut at a box as on every other way (row O2140)', () => {
  // The test's own: the two ways, each with its unit step; a lane's length; a body painted up from its feet
  // (how far its box stands over them, how high and half how broad it is, and how far aside of the mark's
  // middle line the one stands); where the knight stands on a side (aside of the middle line and up it) and
  // low beside the mark's place (a share of the mark's reach out, and under the place); how near two
  // strengths of one place are one under the quarter turn, and under the mirror (the head, (c)).
  const UP = { angle: -Math.PI / 2, ux: 0, uy: -1 } as const;
  const ALONG = { angle: 0, ux: 1, uy: 0 } as const;
  type Way = typeof UP | typeof ALONG;
  const LANE_LONG = 1.7;
  const MAKER_BODY = { over: 0.1, high: 1.1, half: 0.39, aside: 0.07 } as const;
  const KNIGHT = { aside: 0.45, up: 0.8, half: 0.39, high: 0.26, low: { out: 0.6, under: 0.15 } } as const;
  const ONE_STRENGTH = 1e-6;
  const MIRROR_NEAR = 0.05;
  const AIMED: Record<string, (way: Way) => WorldItem> = {
    'a cone': (way) => item('hazard', { look: 'sector.Hit', ...AT, size: 1.5, angle: way.angle, arc: 0.6, ...LIVE }),
    'a fan broader than half a turn': (way) => item('hazard', { look: 'sector.Heavy', ...AT, size: 1.5, angle: way.angle, arc: 1.9, ...LIVE }),
    'a ring with its gap': (way) => item('hazard', { look: 'sector.Heavy', ...AT, size: 2.4, size2: 1.3, angle: way.angle, arc: 2.75, ...LIVE }),
    'a lane with square ends': (way) => item('hazard', { look: 'capsule.Heavy', ...AT, x2: AT.x + way.ux * LANE_LONG, y2: AT.y + way.uy * LANE_LONG, size: 0.3, ...LIVE }),
    'a lane with round ends': (way) => ({ ...item('hazard', { look: 'capsule.Hit', ...AT, x2: AT.x + way.ux * LANE_LONG, y2: AT.y + way.uy * LANE_LONG, size: 0.3, ...LIVE }), mark: 'boltLine' }) as WorldItem,
  };
  /** How far up its middle line a mark aimed up reaches from its place. */
  const reachOf = (mark: WorldItem): number => (cardOf(mark).kind === 'lane' ? LANE_LONG : cardOf(mark).r);
  /**
   * The boxes about a mark aimed up: its maker's, painted up from the mark's place, aside of the middle line
   * and on it; the knight's on either side, on the far end (on the grown rim there) and low beside the
   * mark's place (where the side of a fan broader than half a turn runs).
   */
  const boxesUp = (mark: WorldItem): Record<'maker' | 'makerMid' | 'left' | 'right' | 'end' | 'low', LaidBox> => {
    const body = (aside: number): LaidBox => ({ x0: AT.x + aside - MAKER_BODY.half, y0: AT.y - MAKER_BODY.over - MAKER_BODY.high, x1: AT.x + aside + MAKER_BODY.half, y1: AT.y - MAKER_BODY.over });
    return {
      maker: body(MAKER_BODY.aside),
      makerMid: body(0),
      left: boxAbout(AT.x - KNIGHT.aside, AT.y - KNIGHT.up, KNIGHT.half, KNIGHT.high),
      right: boxAbout(AT.x + KNIGHT.aside, AT.y - KNIGHT.up, KNIGHT.half, KNIGHT.high),
      end: boxAbout(AT.x, AT.y - reachOf(mark) - N.outsetL, KNIGHT.half, KNIGHT.high),
      low: boxAbout(AT.x + reachOf(mark) * KNIGHT.low.out, AT.y + KNIGHT.low.under, KNIGHT.half, KNIGHT.high),
    };
  };
  /** A place turned a quarter about the mark's place, up onto along; and a box so turned. */
  const turned = (x: number, y: number): [number, number] => [AT.x - (y - AT.y), AT.y + (x - AT.x)];
  const turnedBox = (b: LaidBox): LaidBox => {
    const [xa, ya] = turned(b.x0, b.y0);
    const [xb, yb] = turned(b.x1, b.y1);
    return { x0: Math.min(xa, xb), y0: Math.min(ya, yb), x1: Math.max(xa, xb), y1: Math.max(ya, yb) };
  };
  /** The strength of a colour on a place: its parts laid over one another. */
  const strongAt = (on: readonly Part[], colour: number, x: number, y: number): number => {
    let bare = 1;
    for (const p of on) if (p.colour === colour) bare *= 1 - strengthAt(p, x, y);
    return 1 - bare;
  };
  /**
   * Two lays held place for place, the second read where `to` sends a place of the first: how many places
   * wear a line in either, the places where a colour's strength differs by more than `near` (asked again a
   * hair to either side: on the very side of a part a place holds it or not), and the greatest such
   * difference.
   */
  const alike = (mark: WorldItem, one: readonly Part[], other: readonly Part[], to: (x: number, y: number) => [number, number], near: number): { lined: number; differ: string[]; worst: number } => {
    const a = lister(one);
    const b = lister(other);
    const off = (x: number, y: number): number => {
      const [u, v] = to(x, y);
      const pa = a(x, y);
      const pb = b(u, v);
      let most = 0;
      for (const colour of [N.edge, N.palette.bright, IVORY]) most = Math.max(most, Math.abs(strongAt(pa, colour, x, y) - strongAt(pb, colour, u, v)));
      return most;
    };
    let lined = 0;
    let worst = 0;
    const differ: string[] = [];
    for (const [x, y] of grid(cardOf(mark), REACH, W.pale * STEP_SHARE)) {
      const [u, v] = to(x, y);
      if (a(x, y).length > 0 || b(u, v).length > 0) lined++;
      const by = off(x, y);
      if (by <= near) continue;
      const beside = Math.min(by, off(x + SIDE, y + SIDE * SKEW), off(x - SIDE, y - SIDE * SKEW));
      if (beside <= near) continue;
      worst = Math.max(worst, beside);
      if (differ.length < 8) differ.push(`(${x.toFixed(4)}, ${y.toFixed(4)}) by ${by.toFixed(4)}`);
    }
    return { lined, differ, worst };
  };

  for (const [shape, make] of Object.entries(AIMED)) {
    const mark = make(UP);
    it(`${shape}: with its maker's box up from its place and the knight's on its sides, its far end and low beside it, nothing in a box, the whole lines beyond the fade's length, the strength by the way between (a)`, () => {
      const whole = edges(mark, LATER, NO_RIDER);
      expect(whole.length).toBeGreaterThan(0);
      const boxes = boxesUp(mark);
      let inside = 0;
      let wholeSeen = 0;
      let faded = 0;
      let covered = 0;
      for (const box of Object.values(boxes)) {
        const seen = held(mark, whole, edges(mark, LATER, rider(box)), [box]);
        inside += seen.inside;
        wholeSeen += seen.whole;
        faded += fadedIn(seen);
        if (seen.covered) covered++;
      }
      expect(inside, 'places inside a box were asked').toBeGreaterThan(0);
      expect(wholeSeen, 'places of the whole lines were asked').toBeGreaterThan(0);
      expect(faded, 'places of a fade were asked').toBeGreaterThan(0);
      expect(covered, 'boxes that cover a place of a line').toBeGreaterThan(0);
      // The maker's box said by the maker's word, the knight on the far end: the law of both.
      const two = [boxes.end, boxes.maker];
      const seen = held(mark, whole, edges(mark, LATER, both(two[0]!, two[1]!), { maker: MAKER }), two);
      expect(seen.inside).toBeGreaterThan(0);
      expect(seen.whole).toBeGreaterThan(0);
      expect(fadedIn(seen)).toBeGreaterThan(0);
    });

    it(`${shape}: aimed along the picture with the same boxes turned a quarter, it is laid the same, each place turned with it (b)`, () => {
      const along = make(ALONG);
      let cuts = 0;
      for (const [name, box] of Object.entries(boxesUp(mark))) {
        const cut = edges(mark, LATER, rider(box));
        if (cut.some((p) => fadedPart(p))) cuts++;
        const got = alike(mark, cut, edges(along, LATER, rider(turnedBox(box))), turned, ONE_STRENGTH);
        expect(got.lined, `${name}: places of a line were asked`).toBeGreaterThan(0);
        expect(got.differ, `${name}: places where the two lays differ`).toEqual([]);
      }
      expect(cuts, 'boxes that fade a line of the mark').toBeGreaterThan(0);
    });

    it(`${shape}: with a box whose middle stands on its middle line, the one half of the picture is the other turned over, to the test's own nearness on a round (c)`, () => {
      const boxes = boxesUp(mark);
      for (const [name, box] of [['the maker', boxes.makerMid], ['the knight on the far end', boxes.end]] as const) {
        const cut = edges(mark, LATER, rider(box));
        const got = alike(mark, cut, cut, (x, y) => [AT.x - (x - AT.x), y], MIRROR_NEAR);
        expect(got.lined, `${name}: places of a line were asked`).toBeGreaterThan(0);
        expect(got.differ, `${name}: places where the two halves differ by more than the test's nearness`).toEqual([]);
      }
    });
  }
});
