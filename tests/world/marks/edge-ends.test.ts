// WHERE A MARK'S EDGE LINES END AT A BOX, ALONG THE LINE (the lead's ruling of Dec 7, 2026, 5:20 AM MT: "THE
// CURE IS THE FADING BOX ... one part an end in place of the three steps"; src/world/marks/edge-ends.ts).
// The steps of MARKS 107 measured a place's strength straight out from a box's sides and laid each step as
// its own cut of the lines. A box that fades along its length lies ALONG a line, so the fade is measured
// along the line: this file holds the geometry alone, with no shape of the scene and no paint.
//
// THE LAW ASKED of the pieces of a line (the unit shapes the stroke lays: a part of a ring, a straight bar):
//   (1) a place of a piece is COVERED where the line's breadth across it, grown by a pad, meets a box;
//   (2) THE NEAREST BOX (the lead's ruling of Dec 7, 2026, 11:01 AM MT: "The strength of a place by the
//       nearest BOX (the gap from the box to the line, then the way along the line, over the fades length),
//       the going and the coming alike, on every mark"): the strength of a place is its WAY over the fade's
//       length, and whole beyond that length. The way of a place is the gap from the nearest box to the
//       line's breadth there, nothing where it is covered; or, where that is less, the gap at another place
//       of the line and the way along the line from there (so through a join, law 5). So between two boxes
//       nearer than two lengths the line never comes whole, a box beside a line and not on it fades it, and
//       a box that goes off a line a step moves no place by more than that step over the length;
//   (3) what is taken from a piece's whole laying is the covered places and the fades, and each fade is said
//       as straight runs with a strength at each end (a ramp), within what is taken;
//   (4) no box near: nothing taken, no ramp, of any piece;
//   (5) A JOIN (the lead's word of Dec 7, 2026, 8:09 AM MT: "the fade on a closing wedge as ONE part"): two
//       ends of two pieces that lie apart are one place of the line where a shape that is no piece joins
//       them (the kite where the two sides of a closing wedge meet), said by name (edge-ends.ts, Joint): a
//       fade runs through the join as round any joint; a join that a box takes is a covered place with no
//       length, and the line fades from it both ways though no box covers a piece there; a join that a box
//       stands near and does not take says its own gap (`gap`), and the line fades from that both ways.
// The oracle here is its own: every piece walked in small steps, the breadth asked point by point, the ways
// along the line found over the walked places as a net. The sizes and places are the test's own and reach
// no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { LaidBox, WorldShape } from '../../../src/contracts/world';
import { stroke, type Card } from '../../../src/world/marks/shapes';
import { covered, edgeEnds, lengthOf, pieceOf, type EdgePiece, type Joint, type PieceEnds } from '../../../src/world/marks/edge-ends';
import { fromTriangle, placeOf, walk as walked, type Join, type Triangle, type Walk } from './edge-walk';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: how far a line's outline lies out from its card and how broad the line is (L); the fade's
// length (L); the pad across (L); the step of the walk along a piece and how many points are asked across
// its breadth; how near two ends of pieces are one joint (L); how much a strength may differ from the
// oracle's, in steps of the walk over the length.
const OUT = 0.47;
const WIDE = 0.09;
const LENGTH = 0.27;
const PAD = 0.004;
const STEP = 0.004;
const ACROSS = 61;
const JOINT = WIDE / 4;
const SLACK_STEPS = 4;
const HOW: Walk = { step: STEP, across: ACROSS, joint: JOINT };
// The card whose line holds a join: a wedge whose two sides close behind its middle.
const CLOSING = 'a wedge that closes behind its middle';
const walk = (pieces: readonly EdgePiece[], boxes: readonly LaidBox[], pad: number, joins: readonly Join[] = []): ReturnType<typeof walked> => walked(pieces, boxes, pad, HOW, joins);

const AT = { x: 10.3, y: 8.1 } as const;
const CARDS: Record<string, Card> = {
  'a ring': { kind: 'round', ...AT, r: 1.5, hole: 0 },
  'a ring with a hole': { kind: 'round', ...AT, r: 1.5, hole: 1.4 },
  'a lane with round ends': { kind: 'lane', ...AT, x2: AT.x + 1.6, y2: AT.y + 0.6, r: 0.3 },
  'a lane with square ends': { kind: 'lane', ...AT, x2: AT.x + 1.6, y2: AT.y + 0.6, r: 0.3, square: true },
  'a band with its gap': { kind: 'wedge', ...AT, r: 2.4, hole: 1.2, dir: 2.2, half: 2.5 },
  'a cone': { kind: 'wedge', ...AT, r: 1.5, hole: 0, dir: 0.5, half: 0.6 },
  [CLOSING]: { kind: 'wedge', ...AT, r: 1.5, hole: 0, dir: 2.2, half: 2.75 },
};

/** A card's line as the stroke lays it: its pieces, and the triangles of its join; any other shape stops the test. */
function lineOf(card: Card): { pieces: EdgePiece[]; join: Triangle[] } {
  const pieces: EdgePiece[] = [];
  const join: Triangle[] = [];
  stroke((shape: WorldShape, x, y, sx, sy, rot, p0 = 0, p1 = 0) => {
    const p = pieceOf(shape, x, y, sx, sy, rot, p0, p1);
    if (p) pieces.push(p);
    else if (shape === 'tri') {
      // A triangle as it is laid (tests/world/marks/raster.ts): its point the way it is turned, its base across behind it.
      const at = (u: number, v: number): [number, number] => [x + Math.cos(rot) * u * sx - Math.sin(rot) * v * sy, y + Math.sin(rot) * u * sx + Math.cos(rot) * v * sy];
      join.push([at(0.5, 0), at(-0.5, -0.5), at(-0.5, 0.5)]);
    } else throw new Error(`the stroke laid a ${shape}, which is no piece of a line and no triangle of a join`);
  }, card, OUT, WIDE);
  return { pieces, join };
}

/** The pieces of a card's line as the stroke lays them. */
const piecesOf = (card: Card): EdgePiece[] => lineOf(card).pieces;

/** The ends of pieces that lie on a join's triangles, by number (the piece's twice; its first end even, its last odd). */
function endsOn(line: { pieces: readonly EdgePiece[]; join: Join }): number[] {
  const on: number[] = [];
  line.pieces.forEach((p, i) => {
    for (const end of [0, 1] as const) {
      const at = placeOf(p, end === 0 ? 0 : lengthOf(p));
      if (line.join.some((t) => fromTriangle(t, at.x, at.y) < JOINT)) on.push(i * 2 + end);
    }
  });
  return on;
}

/** The strength the module says at the way `s` of a piece: nothing where it is taken and no ramp holds it, a ramp's own, else whole. */
function said(ends: PieceEnds, s: number): number {
  for (const r of ends.ramps) if (s >= r.from && s <= r.to) return r.to > r.from ? r.at + ((r.end - r.at) * (s - r.from)) / (r.to - r.from) : Math.min(r.at, r.end);
  for (const [a, b] of ends.cut) if (s >= a && s <= b) return 0;
  return 1;
}

/** Hold the module against the oracle over every walked place of every piece; gives how many places of each sort were asked. */
function held(card: Card, boxes: readonly LaidBox[]): { covered: number; faded: number; whole: number; ramps: number; taken: boolean; ends: PieceEnds[] } {
  const line = lineOf(card);
  const pieces = line.pieces;
  const places = walk(pieces, boxes, PAD, line.join.length > 0 ? [line.join] : []);
  // A join is said to the module by name: the two ends on its triangles, taken where the oracle found a
  // place of it in a box, and its gap the least the oracle found of its places.
  const taken = places.some((w) => w.piece < 0 && w.covered);
  const joints: Joint[] = [];
  if (line.join.length > 0) {
    const on = endsOn(line);
    expect(on.length, 'the ends of pieces on a join').toBe(2);
    joints.push({ a: on[0]!, b: on[1]!, taken, gap: places.reduce((n, w) => (w.piece < 0 ? Math.min(n, w.gap) : n), Infinity) });
  }
  const ends = edgeEnds(pieces, boxes, LENGTH, PAD, joints);
  expect(ends.length).toBe(pieces.length);
  const seen = { covered: 0, faded: 0, whole: 0, ramps: ends.reduce((n, e) => n + e.ramps.length, 0), taken, ends };
  const faults: string[] = [];
  const slack = (SLACK_STEPS * STEP) / LENGTH;
  for (const w of places) {
    if (faults.length > 8) break;
    if (w.piece < 0) continue;
    const want = Math.min(1, w.way / LENGTH);
    const got = said(ends[w.piece]!, w.s);
    if (want === 0) seen.covered++;
    else if (want < 1) seen.faded++;
    else seen.whole++;
    if (Math.abs(got - want) > slack) faults.push(`piece ${w.piece} at ${w.s.toFixed(4)}: a strength of ${got.toFixed(4)}, not ${want.toFixed(4)}`);
    // A covered place is always taken from the whole laying.
    if (w.covered && !ends[w.piece]!.cut.some(([a, b]) => w.s >= a - STEP && w.s <= b + STEP)) faults.push(`piece ${w.piece} at ${w.s.toFixed(4)}: covered and not taken`);
  }
  expect(faults).toEqual([]);
  // What is taken is in order and apart; every ramp lies in what is taken, its strengths between nothing and whole.
  ends.forEach((e, i) => {
    const len = lengthOf(pieces[i]!);
    let last = -Infinity;
    for (const [a, b] of e.cut) {
      expect(a).toBeGreaterThanOrEqual(-1e-9);
      expect(b).toBeLessThanOrEqual(len + 1e-9);
      expect(b).toBeGreaterThan(a);
      expect(a).toBeGreaterThan(last);
      last = b;
    }
    for (const r of e.ramps) {
      expect(r.to).toBeGreaterThan(r.from);
      expect(Math.min(r.at, r.end)).toBeGreaterThanOrEqual(0);
      expect(Math.max(r.at, r.end)).toBeLessThanOrEqual(1 + 1e-9);
      expect(e.cut.some(([a, b]) => r.from >= a - 1e-9 && r.to <= b + 1e-9), 'a ramp lies in what is taken').toBe(true);
    }
  });
  return seen;
}

const box = (x: number, y: number, half: number, high: number): LaidBox => ({ x0: x - half, y0: y - high, x1: x + half, y1: y + high });

describe('a piece of a line is a part of a ring or a straight bar (edge-ends.ts, pieceOf)', () => {
  it('a ring, a part of one and a bar are pieces, with their lengths along the middle; no other shape is', () => {
    const ring = pieceOf('annulus', 3, 4, 2, 2, 0, 0.9, 0)!;
    expect(ring).toEqual({ kind: 'arc', x: 3, y: 4, outer: 2, inner: 1.8, from: 0, to: 2 * Math.PI });
    expect(lengthOf(ring)).toBeCloseTo(2 * Math.PI * 1.9, 12);
    const part = pieceOf('sector', 3, 4, 2, 2, 1, 0.5, 0.9)!;
    expect(part).toEqual({ kind: 'arc', x: 3, y: 4, outer: 2, inner: 1.8, from: 0.5, to: 1.5 });
    expect(lengthOf(part)).toBeCloseTo(1.9, 12);
    const bar = pieceOf('box', 3, 4, 5, 0.1, 0.3, 0, 0)!;
    expect(bar).toEqual({ kind: 'bar', x: 3, y: 4, len: 5, wide: 0.1, rot: 0.3 });
    expect(lengthOf(bar)).toBe(5);
    for (const shape of ['tri', 'disc', 'diamond'] as const) expect(pieceOf(shape, 3, 4, 2, 2, 0, 0, 0)).toBeNull();
    // A ring's part that is not round (two radii) or has no breadth, and a bar with no length, are none.
    expect(pieceOf('sector', 3, 4, 2, 1.5, 1, 0.5, 0.9)).toBeNull();
    expect(pieceOf('sector', 3, 4, 2, 2, 1, 0.5, 1)).toBeNull();
    expect(pieceOf('box', 3, 4, 0, 0.1, 0.3, 0, 0)).toBeNull();
  });

  it('every shape the stroke lays for these cards is a piece, but the two triangles of the closing wedge\'s join, on which two ends of two pieces lie', () => {
    for (const [name, card] of Object.entries(CARDS)) {
      const line = lineOf(card);
      expect(line.pieces.length).toBeGreaterThan(0);
      expect(line.join.length).toBe(name === CLOSING ? 2 : 0);
      if (name !== CLOSING) continue;
      const on = endsOn(line);
      expect(on.length).toBe(2);
      expect(on[0]! >> 1).not.toBe(on[1]! >> 1);
      for (const e of on) expect(line.pieces[e >> 1]!.kind).toBe('bar');
    }
  });
});

describe('where a piece is covered (law 1)', () => {
  it('a bar under a box: from where its breadth first meets the box to where it last does, the pad more a side', () => {
    const bar: EdgePiece = { kind: 'bar', x: 5, y: 2, len: 4, wide: 0.1, rot: 0 };
    // The bar runs from x 3 to x 7; the box from x 4.5 to x 5.25, across it.
    expect(covered(bar, [{ x0: 4.5, y0: 1, x1: 5.25, y1: 3 }], 0)).toEqual([[1.5, 2.25]]);
    // A box beside the bar, nearer than the pad: with the pad it covers, without it does not.
    const beside = { x0: 4.5, y0: 2.06, x1: 5.25, y1: 3 };
    expect(covered(bar, [beside], 0)).toEqual([]);
    expect(covered(bar, [beside], 0.02)).toEqual([[1.5, 2.25]]);
    // Two boxes that lie over one another along it are one stretch; one past its end is cut at the end.
    expect(covered(bar, [{ x0: 4.5, y0: 1, x1: 5.25, y1: 3 }, { x0: 5, y0: 1, x1: 5.5, y1: 3 }, { x0: 6.5, y0: 1, x1: 9, y1: 3 }], 0)).toEqual([[1.5, 2.5], [3.5, 4]]);
  });

  it('a bar askew: a box that meets one corner of its breadth covers from that corner', () => {
    const bar: EdgePiece = { kind: 'bar', x: 0, y: 0, len: 4, wide: 0.2, rot: Math.PI / 4 };
    const got = covered(bar, [{ x0: 0.5, y0: -3, x1: 3, y1: 0.5 }], 0);
    expect(got.length).toBe(1);
    // The box's side x = 0.5 is met first by the bar's lower side: at the way 2 + (0.5 - 0.1 / sqrt 2 ... ) worked by the oracle below.
    const pieces = [bar];
    const walked = walk(pieces, [{ x0: 0.5, y0: -3, x1: 3, y1: 0.5 }], 0).filter((w) => w.covered);
    expect(Math.abs(got[0]![0] - walked[0]!.s)).toBeLessThan(2 * STEP);
    expect(Math.abs(got[0]![1] - walked[walked.length - 1]!.s)).toBeLessThan(2 * STEP);
  });

  it('a part of a ring: the ways along its middle between the angles where its breadth meets the box', () => {
    const arc: EdgePiece = { kind: 'arc', x: 0, y: 0, outer: 2.05, inner: 1.95, from: 0, to: Math.PI };
    // A box across the top of the ring, from x -0.5 to x 0.5: the outer side meets it first.
    const got = covered(arc, [{ x0: -0.5, y0: 1, x1: 0.5, y1: 3 }], 0);
    expect(got.length).toBe(1);
    const a0 = Math.acos(0.5 / 1.95);
    const a1 = Math.PI - a0;
    expect(got[0]![0]).toBeCloseTo(a0 * 2, 9);
    expect(got[0]![1]).toBeCloseTo(a1 * 2, 9);
    // A box that meets the ring twice gives two stretches; one that holds the whole part, the whole part.
    expect(covered(arc, [{ x0: -3, y0: 0.5, x1: 3, y1: 1 }], 0).length).toBe(2);
    expect(covered(arc, [{ x0: -3, y0: -3, x1: 3, y1: 3 }], 0)).toEqual([[0, Math.PI * 2]]);
    expect(covered(arc, [{ x0: -0.2, y0: -0.2, x1: 0.2, y1: 0.2 }], 0)).toEqual([]);
  });
});

describe('the strength along a line and across its joints (laws 2 and 3)', () => {
  for (const [name, card] of Object.entries(CARDS)) {
    it(`${name}: bodies' boxes on it, one, two near one another, one over a joint: the oracle's strengths at every walked place`, () => {
      const top = card.kind === 'lane' ? { x: (card.x + card.x2) / 2, y: (card.y + card.y2) / 2 } : { x: card.x, y: card.y };
      const reach = card.r + OUT;
      const lays: LaidBox[][] = [
        [box(top.x + reach * 0.8, top.y + 0.1, 0.45, 0.6)],
        [box(top.x, top.y - reach, 0.21, 0.4), box(top.x + 0.55, top.y - reach + 0.1, 0.2, 0.5)],
        [box(top.x - reach * 0.7, top.y + reach * 0.7, 0.3, 0.3), box(top.x + reach, top.y, 0.25, 1.2), box(top.x, top.y, 0.15, reach + 0.3)],
        card.kind === 'lane' ? [box(card.x2, card.y2 + card.r + OUT, 0.3, 0.25), box(card.x, card.y, 0.2, 0.2)] : [box(top.x + Math.cos(2.2) * reach, top.y + Math.sin(2.2) * reach, 0.35, 0.3)],
      ];
      const seen = { covered: 0, faded: 0, whole: 0, ramps: 0 };
      for (const boxes of lays) {
        const got = held(card, boxes);
        seen.covered += got.covered;
        seen.faded += got.faded;
        seen.whole += got.whole;
        seen.ramps += got.ramps;
      }
      expect(seen.covered, 'covered places were asked').toBeGreaterThan(0);
      expect(seen.faded, 'places of a fade were asked').toBeGreaterThan(0);
      expect(seen.whole, 'whole places were asked').toBeGreaterThan(0);
      expect(seen.ramps).toBeGreaterThan(0);
    });
  }

  it('a ring and one box across its rim: on either side of the box the ramps run from nothing at the box to whole, each no stronger than the one after it, over no less than the fade\'s length (the rim bends from the box\'s side a little less than it runs)', () => {
    const pieces = piecesOf(CARDS['a ring']!);
    expect(pieces.length).toBe(1);
    const ends = edgeEnds(pieces, [box(AT.x, AT.y - 1.5 - OUT, 0.21, 0.4)], LENGTH, PAD)[0]!;
    expect(ends.cut.length).toBe(1);
    const [a, b] = ends.cut[0]!;
    expect(b - a).toBeGreaterThan(2 * LENGTH + 0.42);
    // What is covered: the stretch of the cut that no ramp lies on.
    const first = ends.ramps[0]!;
    const last = ends.ramps[ends.ramps.length - 1]!;
    expect(first.from).toBeCloseTo(a, 9);
    expect(first.at).toBeCloseTo(1, 9);
    expect(last.to).toBeCloseTo(b, 9);
    expect(last.end).toBeCloseTo(1, 9);
    const down = ends.ramps.filter((r) => r.end < r.at);
    const up = ends.ramps.filter((r) => r.end > r.at);
    expect(down.length).toBeGreaterThan(0);
    expect(up.length).toBeGreaterThan(0);
    expect(down.length + up.length).toBe(ends.ramps.length);
    expect(down[down.length - 1]!.end).toBe(0);
    expect(up[0]!.at).toBe(0);
    // Down to the box and up from it, each run joined to the next.
    for (const runs of [down, up]) for (let i = 0; i + 1 < runs.length; i++) {
      expect(runs[i + 1]!.from).toBeCloseTo(runs[i]!.to, 9);
      expect(runs[i + 1]!.at).toBeCloseTo(runs[i]!.end, 9);
    }
    for (const runs of [down, up]) {
      const long = runs[runs.length - 1]!.to - runs[0]!.from;
      expect(long).toBeGreaterThanOrEqual(LENGTH - 1e-9);
      expect(long).toBeLessThan(LENGTH * 1.25);
    }
  });

  it('two boxes nearer than two lengths: the line between them rises to the middle and falls, and never comes whole', () => {
    const bar: EdgePiece = { kind: 'bar', x: 5, y: 2, len: 6, wide: 0.1, rot: 0 };
    const gap = LENGTH * 1.2;
    const ends = edgeEnds([bar], [{ x0: 4, y0: 1, x1: 4.5, y1: 3 }, { x0: 4.5 + gap, y0: 1, x1: 5.5 + gap, y1: 3 }], LENGTH, 0)[0]!;
    const between = ends.ramps.filter((r) => r.from >= 2.5 - 1e-9 && r.to <= 2.5 + gap + 1e-9);
    expect(between.length).toBe(2);
    const most = Math.max(...between.map((r) => Math.max(r.at, r.end)));
    expect(most).toBeCloseTo(0.6, 9);
    expect(ends.cut.length).toBe(1);
  });

  it('an end of a line that joins nothing: the fade runs to the end and no further, and no fade begins at it', () => {
    const bar: EdgePiece = { kind: 'bar', x: 5, y: 2, len: 2, wide: 0.1, rot: 0 };
    // The bar from x 4 to x 6; a box from 5.8 on: the fade from 5.8 - LENGTH to 5.8, and nothing at the bar's far end.
    const ends = edgeEnds([bar], [{ x0: 5.8, y0: 1, x1: 7, y1: 3 }], LENGTH, 0)[0]!;
    expect(ends.ramps.length).toBe(1);
    expect(ends.ramps[0]!.from).toBeCloseTo(1.8 - LENGTH, 9);
    expect(ends.ramps[0]!.to).toBeCloseTo(1.8, 9);
    expect(ends.cut).toEqual([[ends.ramps[0]!.from, 2]]);
  });
});

describe('a box beside a line and not on it: the line fades by its gap (law 2, the lead\'s ruling of Dec 7, 2026, 11:01 AM MT)', () => {
  // A bar along x from 2 to 8, a tenth of an L broad; a box under it, its upper side along the bar.
  const bar: EdgePiece = { kind: 'bar', x: 5, y: 2, len: 6, wide: 0.1, rot: 0 };
  const under = (gap: number, x0 = 4.5, x1 = 5.5): LaidBox => ({ x0, y0: 0.5, x1, y1: 2 - 0.05 - gap });
  /** The law of a bar along x and one box under it: the strength at the way `s`. */
  const law = (b: LaidBox, s: number): number => Math.min(1, Math.hypot(Math.max(b.x0 - (2 + s), 0, 2 + s - b.x1), 2 - 0.05 - b.y1) / LENGTH);

  it('a box half the length under a bar: nothing of the bar is covered; along the box\'s side the bar wears half its strength, one flat run; beyond its corners it rises to whole, and is whole where the corner is the length off', () => {
    const b = under(LENGTH / 2);
    expect(covered(bar, [b], 0)).toEqual([]);
    const ends = edgeEnds([bar], [b], LENGTH, 0)[0]!;
    expect(ends.cut.length).toBe(1);
    const reach = Math.sqrt(LENGTH * LENGTH - (LENGTH / 2) * (LENGTH / 2));
    expect(ends.cut[0]![0]).toBeCloseTo(2.5 - reach, 6);
    expect(ends.cut[0]![1]).toBeCloseTo(3.5 + reach, 6);
    const flat = ends.ramps.filter((r) => r.at === r.end);
    expect(flat.length).toBe(1);
    expect(flat[0]!.from).toBeCloseTo(2.5, 9);
    expect(flat[0]!.to).toBeCloseTo(3.5, 9);
    expect(flat[0]!.at).toBeCloseTo(0.5, 9);
    for (let s = 2; s <= 4; s += STEP) expect(Math.abs(said(ends, s) - law(b, s)), `at ${s.toFixed(3)}`).toBeLessThan((SLACK_STEPS * STEP) / LENGTH);
    // No more runs than a flat one and three a side.
    expect(ends.ramps.length).toBeLessThanOrEqual(7);
  });

  it('a box that goes off a bar step by step, straight and askew: no step moves a place by more than the step over the length, and a hair; at the length off the bar is whole', () => {
    const step = STEP * 3;
    const hair = (SLACK_STEPS * STEP) / LENGTH / 2;
    for (const [dx, dy] of [[0, 1], [Math.SQRT1_2, Math.SQRT1_2], [0.96, 0.28]] as const) {
      let before: number[] | null = null;
      let most = 0;
      let last: PieceEnds = { cut: [], ramps: [] };
      const n = Math.ceil((0.4 + LENGTH) / (step * dy)) + 2;
      for (let k = 0; k <= n; k++) {
        // From across the bar (its upper side 0.35 over the bar's middle) down and away.
        const b: LaidBox = { x0: 4.5 + dx * step * k, y0: 0.5 - dy * step * k, x1: 5.5 + dx * step * k, y1: 2.35 - dy * step * k };
        last = edgeEnds([bar], [b], LENGTH, 0)[0]!;
        const now: number[] = [];
        for (let s = 1; s <= 5; s += STEP) now.push(said(last, s));
        if (before) most = Math.max(most, ...now.map((v, i) => Math.abs(v - before![i]!)));
        before = now;
      }
      expect(most, `the way ${dx}, ${dy}`).toBeGreaterThan(0);
      expect(most, `the way ${dx}, ${dy}`).toBeLessThanOrEqual(step / LENGTH + hair);
      expect(last).toEqual({ cut: [], ramps: [] });
    }
  });

  it('a ring and a box inside it whose corner comes near the rim and goes: no step moves a place by more than the step over the length, and a hair', () => {
    const pieces = piecesOf(CARDS['a ring']!);
    const len = lengthOf(pieces[0]!);
    const step = STEP * 3;
    const hair = (SLACK_STEPS * STEP) / LENGTH / 2;
    const rim = 1.5 + OUT - WIDE;
    let before: number[] | null = null;
    let most = 0;
    let faded = 0;
    // The box's upper right corner a tenth of the length inside the rim's inner side at the first step, on
    // the way up and to the right from the ring's middle; the box walks to the left, along x.
    const corner = { x: AT.x + (rim - LENGTH / 10) * Math.SQRT1_2, y: AT.y - (rim - LENGTH / 10) * Math.SQRT1_2 };
    for (let k = 0; k <= 80; k++) {
      const b: LaidBox = { x0: corner.x - 0.8 - step * k, y0: corner.y, x1: corner.x - step * k, y1: corner.y + 0.5 };
      const got = edgeEnds(pieces, [b], LENGTH, PAD)[0]!;
      const now: number[] = [];
      for (let s = 0; s <= len; s += STEP) now.push(said(got, s));
      faded += now.filter((v) => v > 0 && v < 1).length;
      if (before) most = Math.max(most, ...now.map((v, i) => Math.abs(v - before![i]!)));
      before = now;
    }
    expect(faded).toBeGreaterThan(0);
    expect(most).toBeGreaterThan(0);
    expect(most).toBeLessThanOrEqual(step / LENGTH + hair);
  });
});

describe('a join: two ends that lie apart are one place of the line (law 5; edge-ends.ts, Joint)', () => {
  // Two bars that lie apart: the one along x from 0 to 2, the other up from (3, 0) to (3, 2). The last end of
  // the first (number 1) and the first end of the second (number 2) are a whole L apart.
  const first: EdgePiece = { kind: 'bar', x: 1, y: 0, len: 2, wide: 0.1, rot: 0 };
  const second: EdgePiece = { kind: 'bar', x: 3, y: 1, len: 2, wide: 0.1, rot: Math.PI / 2 };
  const near: LaidBox = { x0: 1.7, y0: -1, x1: 1.9, y1: 1 };

  it('not joined, a fade ends at the end of its piece; joined by name, it runs on along the other piece from where it stood', () => {
    const apart = edgeEnds([first, second], [near], LENGTH, 0);
    expect(apart[1]).toEqual({ cut: [], ramps: [] });
    const joined = edgeEnds([first, second], [near], LENGTH, 0, [{ a: 1, b: 2, taken: false }]);
    // The first bar is the same either way: covered from 1.7 to 1.9, a fade before and one after to its end.
    expect(joined[0]).toEqual(apart[0]);
    // The second: the fade stood a tenth of an L from the box at the join, and runs on to its length.
    expect(joined[1]!.ramps.length).toBe(1);
    const r = joined[1]!.ramps[0]!;
    expect(r.from).toBeCloseTo(0, 9);
    expect(r.to).toBeCloseTo(LENGTH - 0.1, 9);
    expect(r.at).toBeCloseTo(0.1 / LENGTH, 9);
    expect(r.end).toBeCloseTo(1, 9);
    expect(joined[1]!.cut.length).toBe(1);
    expect(joined[1]!.cut[0]![0]).toBeCloseTo(0, 9);
    expect(joined[1]!.cut[0]![1]).toBeCloseTo(LENGTH - 0.1, 9);
    // Said the other way about, the same.
    expect(edgeEnds([first, second], [near], LENGTH, 0, [{ a: 2, b: 1, taken: false }])).toEqual(joined);
  });

  it('a taken join with no box on any piece: the line fades from it both ways, from nothing at the join to whole a length off', () => {
    const got = edgeEnds([first, second], [], LENGTH, 0, [{ a: 1, b: 2, taken: true }]);
    expect(got[0]!.ramps.length).toBe(1);
    expect(got[0]!.ramps[0]!.from).toBeCloseTo(2 - LENGTH, 9);
    expect(got[0]!.ramps[0]!.to).toBeCloseTo(2, 9);
    expect(got[0]!.ramps[0]!.at).toBeCloseTo(1, 9);
    expect(got[0]!.ramps[0]!.end).toBeCloseTo(0, 9);
    expect(got[1]!.ramps.length).toBe(1);
    expect(got[1]!.ramps[0]!.from).toBeCloseTo(0, 9);
    expect(got[1]!.ramps[0]!.to).toBeCloseTo(LENGTH, 9);
    expect(got[1]!.ramps[0]!.at).toBeCloseTo(0, 9);
    expect(got[1]!.ramps[0]!.end).toBeCloseTo(1, 9);
    // No length: nothing to fade, and a place with no length takes nothing.
    expect(edgeEnds([first, second], [], 0, 0, [{ a: 1, b: 2, taken: true }])).toEqual([{ cut: [], ramps: [] }, { cut: [], ramps: [] }]);
  });

  it('a join that a box stands near and does not take: it says its gap, and the line fades from that strength both ways to whole', () => {
    const got = edgeEnds([first, second], [], LENGTH, 0, [{ a: 1, b: 2, taken: false, gap: LENGTH / 3 }]);
    expect(got[0]!.ramps.length).toBe(1);
    expect(got[0]!.ramps[0]!.from).toBeCloseTo(2 - (LENGTH * 2) / 3, 9);
    expect(got[0]!.ramps[0]!.to).toBeCloseTo(2, 9);
    expect(got[0]!.ramps[0]!.at).toBeCloseTo(1, 9);
    expect(got[0]!.ramps[0]!.end).toBeCloseTo(1 / 3, 9);
    expect(got[1]!.ramps.length).toBe(1);
    expect(got[1]!.ramps[0]!.from).toBeCloseTo(0, 9);
    expect(got[1]!.ramps[0]!.to).toBeCloseTo((LENGTH * 2) / 3, 9);
    expect(got[1]!.ramps[0]!.at).toBeCloseTo(1 / 3, 9);
    expect(got[1]!.ramps[0]!.end).toBeCloseTo(1, 9);
    // A gap of the length or more, one that is no number, and a taken join's: as if no gap were said.
    const none = [{ cut: [], ramps: [] }, { cut: [], ramps: [] }];
    for (const gap of [LENGTH, LENGTH * 3, NaN, Infinity]) expect(edgeEnds([first, second], [], LENGTH, 0, [{ a: 1, b: 2, taken: false, gap }])).toEqual(none);
    expect(edgeEnds([first, second], [], LENGTH, 0, [{ a: 1, b: 2, taken: true, gap: LENGTH / 3 }])).toEqual(edgeEnds([first, second], [], LENGTH, 0, [{ a: 1, b: 2, taken: true }]));
  });

  it('a join that is not taken and no box: nothing; a join that names no end, one piece twice, or a whole ring: as if not said', () => {
    const none = [{ cut: [], ramps: [] }, { cut: [], ramps: [] }];
    expect(edgeEnds([first, second], [], LENGTH, 0, [{ a: 1, b: 2, taken: false }])).toEqual(none);
    for (const bad of [{ a: 1, b: 4 }, { a: -1, b: 2 }, { a: 0, b: 1 }, { a: 1.5, b: 2 }, { a: NaN, b: 2 }]) expect(edgeEnds([first, second], [], LENGTH, 0, [{ ...bad, taken: true }])).toEqual(none);
    const ring: EdgePiece = { kind: 'arc', x: 9, y: 9, outer: 1, inner: 0.9, from: 0, to: 2 * Math.PI };
    expect(edgeEnds([first, ring], [], LENGTH, 0, [{ a: 1, b: 2, taken: true }])).toEqual(none);
  });

  it('the closing wedge: a body on one side nearer the join than the fade\'s length, the fade runs through the join onto the other side; a body on the join alone, both sides fade from it: the oracle\'s strengths', () => {
    const line = lineOf(CARDS[CLOSING]!);
    const [a, b] = endsOn(line) as [number, number];
    const sideA = line.pieces[a >> 1]!;
    // A place of the one side a third of the fade's length from its end on the join, and a small box about it.
    const off = LENGTH / 3;
    const at = placeOf(sideA, (a & 1) === 1 ? lengthOf(sideA) - off : off);
    const small = WIDE / 4;
    const through = held(CARDS[CLOSING]!, [box(at.x, at.y, small, small)]);
    expect(through.taken).toBe(false);
    expect(through.ends[a >> 1]!.cut.length).toBeGreaterThan(0);
    // The other side: no box on it, and a fade that begins at its end on the join above nothing and under whole.
    const other = through.ends[b >> 1]!;
    const lenB = lengthOf(line.pieces[b >> 1]!);
    const ramp = other.ramps.find((r) => ((b & 1) === 1 ? r.to >= lenB - 1e-9 : r.from <= 1e-9));
    expect(ramp, 'a fade at the other side\'s end on the join').toBeDefined();
    const there = (b & 1) === 1 ? ramp!.end : ramp!.at;
    expect(there).toBeGreaterThan(0.1);
    expect(there).toBeLessThan(0.9);
    // A box on the join alone: about the middle of its corners, so small that it meets no piece's breadth.
    const corners = line.join.flat();
    const mid = { x: corners.reduce((n, c) => n + c[0], 0) / corners.length, y: corners.reduce((n, c) => n + c[1], 0) / corners.length };
    const onJoin = [box(mid.x, mid.y, WIDE / 8, WIDE / 8)];
    expect(line.pieces.every((p) => covered(p, onJoin, PAD).length === 0), 'the box meets no piece').toBe(true);
    const took = held(CARDS[CLOSING]!, onJoin);
    expect(took.taken).toBe(true);
    for (const e of [a, b]) {
      const mine = took.ends[e >> 1]!;
      const len = lengthOf(line.pieces[e >> 1]!);
      const from = mine.ramps.find((r) => ((e & 1) === 1 ? r.to >= len - 1e-9 : r.from <= 1e-9));
      expect(from, 'a fade from the join').toBeDefined();
      expect((e & 1) === 1 ? from!.end : from!.at).toBeCloseTo(0, 9);
    }
    expect(took.faded).toBeGreaterThan(0);
  });
});

describe('no box near: nothing is taken (law 4)', () => {
  it('no box, a box far from the line, a box with no breadth, a length that is none', () => {
    for (const card of Object.values(CARDS)) {
      const pieces = piecesOf(card);
      const none = pieces.map(() => ({ cut: [], ramps: [] }));
      expect(edgeEnds(pieces, [], LENGTH, PAD)).toEqual(none);
      expect(edgeEnds(pieces, [box(AT.x + 40, AT.y, 0.3, 0.4)], LENGTH, PAD)).toEqual(none);
      expect(edgeEnds(pieces, [{ x0: AT.x, y0: AT.y - 9, x1: AT.x, y1: AT.y + 9 }], LENGTH, PAD)).toEqual(none);
    }
    // No length: what is covered is taken, square, and no ramp is said.
    const bar: EdgePiece = { kind: 'bar', x: 5, y: 2, len: 4, wide: 0.1, rot: 0 };
    expect(edgeEnds([bar], [{ x0: 4.5, y0: 1, x1: 5.25, y1: 3 }], 0, 0)).toEqual([{ cut: [[1.5, 2.25]], ramps: [] }]);
  });
});
