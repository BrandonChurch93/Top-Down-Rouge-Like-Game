// WHERE A MARK'S EDGE LINES END AT A BOX, ALONG THE LINE (the lead's ruling of Dec 7, 2026, 5:20 AM MT: "THE
// CURE IS THE FADING BOX ... one part an end in place of the three steps"; src/world/marks/edge-ends.ts).
// The steps of MARKS 107 measured a place's strength straight out from a box's sides and laid each step as
// its own cut of the lines. A box that fades along its length lies ALONG a line, so the fade is measured
// along the line: this file holds the geometry alone, with no shape of the scene and no paint.
//
// THE LAW ASKED of the pieces of a line (the unit shapes the stroke lays: a part of a ring, a straight bar):
//   (1) a place of a piece is COVERED where the line's breadth across it, grown by a pad, meets a box;
//   (2) along the line, across the joints of its pieces, the strength of a place is its way to the nearest
//       covered place over the fade's length, and whole beyond that length: so between two boxes nearer than
//       two lengths the line never comes whole, and a fade runs round a joint as along one piece;
//   (3) what is taken from a piece's whole laying is the covered places and the fades, and each fade is said
//       as straight runs with a strength at each end (a ramp), within what is taken;
//   (4) no box near: nothing taken, no ramp, of any piece.
// The oracle here is its own: every piece walked in small steps, the breadth asked point by point, the ways
// along the line found over the walked places as a net. The sizes and places are the test's own and reach
// no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { LaidBox, WorldShape } from '../../../src/contracts/world';
import { stroke, type Card } from '../../../src/world/marks/shapes';
import { covered, edgeEnds, lengthOf, pieceOf, type EdgePiece, type PieceEnds } from '../../../src/world/marks/edge-ends';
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

const AT = { x: 10.3, y: 8.1 } as const;
const CARDS: Record<string, Card> = {
  'a ring': { kind: 'round', ...AT, r: 1.5, hole: 0 },
  'a ring with a hole': { kind: 'round', ...AT, r: 1.5, hole: 1.4 },
  'a lane with round ends': { kind: 'lane', ...AT, x2: AT.x + 1.6, y2: AT.y + 0.6, r: 0.3 },
  'a lane with square ends': { kind: 'lane', ...AT, x2: AT.x + 1.6, y2: AT.y + 0.6, r: 0.3, square: true },
  'a band with its gap': { kind: 'wedge', ...AT, r: 2.4, hole: 1.2, dir: 2.2, half: 2.5 },
  'a cone': { kind: 'wedge', ...AT, r: 1.5, hole: 0, dir: 0.5, half: 0.6 },
};

/** The pieces of a card's line as the stroke lays them; a shape that is no piece of a line stops the test. */
function piecesOf(card: Card): EdgePiece[] {
  const out: EdgePiece[] = [];
  stroke((shape: WorldShape, x, y, sx, sy, rot, p0 = 0, p1 = 0) => {
    const p = pieceOf(shape, x, y, sx, sy, rot, p0, p1);
    if (!p) throw new Error(`the stroke laid a ${shape}, which is no piece of a line`);
    out.push(p);
  }, card, OUT, WIDE);
  return out;
}

interface Walked { piece: number; s: number; x: number; y: number; covered: boolean; way: number }

/** A place of a piece's middle line at the way `s` along it, and the unit across it. */
function placeOf(p: EdgePiece, s: number): { x: number; y: number; nx: number; ny: number; half: number } {
  if (p.kind === 'arc') {
    const mid = (p.outer + p.inner) / 2;
    const a = p.from + s / mid;
    return { x: p.x + Math.cos(a) * mid, y: p.y + Math.sin(a) * mid, nx: Math.cos(a), ny: Math.sin(a), half: (p.outer - p.inner) / 2 };
  }
  const ux = Math.cos(p.rot);
  const uy = Math.sin(p.rot);
  return { x: p.x + ux * (s - p.len / 2), y: p.y + uy * (s - p.len / 2), nx: -uy, ny: ux, half: p.wide / 2 };
}

const inBox = (b: LaidBox, x: number, y: number): boolean => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1;

/** The oracle: every piece walked, the covered places asked point by point, the ways along the line over the net of the walked places. */
function walk(pieces: readonly EdgePiece[], boxes: readonly LaidBox[], pad: number): Walked[] {
  const all: Walked[] = [];
  const firstOf: number[] = [];
  const lastOf: number[] = [];
  pieces.forEach((p, i) => {
    const len = lengthOf(p);
    const n = Math.max(2, Math.ceil(len / STEP));
    firstOf.push(all.length);
    for (let k = 0; k <= n; k++) {
      // The last walked place is the piece's end itself (len * n / n may fall a hair beyond it).
      const s = k === n ? len : (len * k) / n;
      const at = placeOf(p, s);
      let hit = false;
      for (let j = 0; j < ACROSS && !hit; j++) {
        const t = (at.half + pad) * ((2 * j) / (ACROSS - 1) - 1);
        hit = boxes.some((b) => inBox(b, at.x + at.nx * t, at.y + at.ny * t));
      }
      all.push({ piece: i, s, x: at.x, y: at.y, covered: hit, way: hit ? 0 : Infinity });
    }
    lastOf.push(all.length - 1);
  });
  // The net: a walked place and the next of its piece; an end of a piece and the end of another that lies on it.
  const links: [number, number, number][] = [];
  pieces.forEach((p, i) => {
    for (let k = firstOf[i]!; k < lastOf[i]!; k++) links.push([k, k + 1, all[k + 1]!.s - all[k]!.s]);
    const closed = p.kind === 'arc' && p.to - p.from >= 2 * Math.PI - 1e-9;
    if (closed) links.push([firstOf[i]!, lastOf[i]!, 0]);
  });
  const ends = pieces.flatMap((_, i) => [firstOf[i]!, lastOf[i]!]);
  for (let a = 0; a < ends.length; a++) {
    for (let b = a + 1; b < ends.length; b++) {
      const p = all[ends[a]!]!;
      const q = all[ends[b]!]!;
      if (p.piece !== q.piece && Math.hypot(p.x - q.x, p.y - q.y) < JOINT) links.push([ends[a]!, ends[b]!, 0]);
    }
  }
  // The ways settle in passes over the links: the net is small.
  for (let moved = true; moved; ) {
    moved = false;
    for (const [a, b, d] of links) {
      const p = all[a]!;
      const q = all[b]!;
      if (p.way + d < q.way - 1e-12) { q.way = p.way + d; moved = true; }
      if (q.way + d < p.way - 1e-12) { p.way = q.way + d; moved = true; }
    }
  }
  return all;
}

/** The strength the module says at the way `s` of a piece: nothing where it is taken and no ramp holds it, a ramp's own, else whole. */
function said(ends: PieceEnds, s: number): number {
  for (const r of ends.ramps) if (s >= r.from && s <= r.to) return r.to > r.from ? r.at + ((r.end - r.at) * (s - r.from)) / (r.to - r.from) : Math.min(r.at, r.end);
  for (const [a, b] of ends.cut) if (s >= a && s <= b) return 0;
  return 1;
}

/** Hold the module against the oracle over every walked place of every piece; gives how many places of each sort were asked. */
function held(card: Card, boxes: readonly LaidBox[]): { covered: number; faded: number; whole: number; ramps: number } {
  const pieces = piecesOf(card);
  const ends = edgeEnds(pieces, boxes, LENGTH, PAD);
  expect(ends.length).toBe(pieces.length);
  const seen = { covered: 0, faded: 0, whole: 0, ramps: ends.reduce((n, e) => n + e.ramps.length, 0) };
  const faults: string[] = [];
  const slack = (SLACK_STEPS * STEP) / LENGTH;
  for (const w of walk(pieces, boxes, PAD)) {
    if (faults.length > 8) break;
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

  it('every shape the stroke lays for these cards is a piece', () => {
    for (const card of Object.values(CARDS)) expect(piecesOf(card).length).toBeGreaterThan(0);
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

  it('a ring and one box across its rim: two ramps, each the fade\'s length, from nothing at the box to whole', () => {
    const pieces = piecesOf(CARDS['a ring']!);
    expect(pieces.length).toBe(1);
    const ends = edgeEnds(pieces, [box(AT.x, AT.y - 1.5 - OUT, 0.21, 0.4)], LENGTH, PAD)[0]!;
    expect(ends.cut.length).toBe(1);
    expect(ends.ramps.length).toBe(2);
    for (const r of ends.ramps) {
      expect(r.to - r.from).toBeCloseTo(LENGTH, 9);
      expect([Math.min(r.at, r.end), Math.max(r.at, r.end)]).toEqual([0, 1]);
    }
    const [a, b] = ends.cut[0]!;
    expect(b - a).toBeGreaterThan(2 * LENGTH + 0.42);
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
