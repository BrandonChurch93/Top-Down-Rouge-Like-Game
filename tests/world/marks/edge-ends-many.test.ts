// MANY BOXES ON MANY LINES: edge-ends.ts held against the oracle of edge-walk.ts over a family of plain lines
// (a bar level, upright, askew, laid backward; parts of a ring across every seam of the turn's count; whole
// rings; bars joined end to end, open and closed, some laid backward) with boxes set on them, beside them
// and at their joints by a counted rule, and the small answers of edge-ends.ts asked by themselves.
// Written Dec 11, 2026 (MARKS 247, 248) in a sweep of edge-ends.ts with changed copies (the keeper's row O2699).
//
// WHY: 375 changed copies of edge-ends.ts pass every quick test; the cards of edge-ends.test.ts are seven and
// their boxes few. The figures of what these rows catch are in the record (work/reports/marks_painter.md).
//
// THE LAW ASKED is that of edge-ends.test.ts's head (laws 1 to 4), in the words of edge-ends.ts:
//   "the WAY of a place is how far the line's breadth across it lies from the nearest box, nothing where a
//   box covers it; at a joint of two pieces ... the least of the ways of the ends on it ... and it runs on
//   along the line both ways, a way longer by as much as a place lies off it. The strength is the way over
//   the fade's length, whole from that length on."
//   edgeEnds: "No length: the covered stretches alone, square."
//   pieceOf: "Null: no piece of a line (... any other shape, a shape with no size)."
//
// THE TEST'S OWN FIGURES, none of them a number of the game or of numbers.ts (the first six as in
// edge-ends.test.ts): WIDE, the line's breadth; LENGTH, the fade's length; PAD; STEP and ACROSS, the oracle's
// walk; SLACK_STEPS, how far a strength may differ from the oracle's, in steps of the walk over the length.
//   LAYOUTS: how many settings of boxes each line is asked with. OFF_MOST: how far from the line a box's
//   middle is set at most. HALF_LEAST, HALF_MOST: a box's half breadth and half height.
//   SEEN_LEAST: more walked places than this are covered, more are in a fade and more are whole, on every line.
//   HAIR, DIP and ASKED are told where they stand, before the exact rows.
//
// THE ROWS, in the file's order:
//   1. every line with LAYOUTS settings of boxes, each walked place against the oracle, within the slack;
//   2. pieceOf, and covered and a fade of no length, asked by themselves;
//   3. exact places on a level bar 2 L long at each quarter turn, to HAIR digits and with no slack: a ramp's
//      ends are places edge-ends.ts asked, and the gap there is reckoned in this file by another road;
//   4. both ends of every ramp of a piece that joins nothing, by that same road, and the stretches not taken;
//   5. covered of a bar under one box, by cutting the bar's outline with the box;
//   6. joints: said by name (taken, with a gap, with none), said wrongly, said twice, and ends that lie near.
// What these rows do NOT ask: three ends in one place; how few the ramps are; a strength between a ramp's
// ends nearer than the slack on a piece that joins another; a ring so tight that its outer rim runs much
// farther round than its middle. On a whole ring 0.3 L out with this breadth, a box 0.074 high across its
// top (MEASURED Dec 11, 2026): edge-ends.ts says a strength of 0.981 at the ring's start where the oracle
// says 0.912, more than the slack; on a ring 0.6 L out they agree within it. The rim's share over the
// middle's is 19 in 100 on the first, 9 on the second.
import { describe, expect, it, vi } from 'vitest';
import type { LaidBox } from '../../../src/contracts/world';
import { covered, edgeEnds, lengthOf, pieceOf, type EdgePiece, type Joint, type PieceEnds } from '../../../src/world/marks/edge-ends';
import { placeOf, walk, type Walk } from './edge-walk';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const WIDE = 0.09;
const LENGTH = 0.27;
const PAD = 0.004;
const STEP = 0.004;
const ACROSS = 61;
const SLACK_STEPS = 4;
const HOW: Walk = { step: STEP, across: ACROSS, joint: WIDE / 4 };
const LAYOUTS = 14;
const OFF_MOST = 0.45;
const HALF_LEAST = 0.03;
const HALF_MOST = 0.35;
const SEEN_LEAST = 40;

const bar = (x: number, y: number, len: number, rot: number): EdgePiece => ({ kind: 'bar', x, y, len, wide: WIDE, rot });
/** A bar from one place to another: its first end at the first. */
const run = (ax: number, ay: number, bx: number, by: number): EdgePiece => bar((ax + bx) / 2, (ay + by) / 2, Math.hypot(bx - ax, by - ay), Math.atan2(by - ay, bx - ax));
const arc = (x: number, y: number, r: number, from: number, to: number): EdgePiece => ({ kind: 'arc', x, y, outer: r, inner: r - WIDE, from, to });

const LINES: readonly (readonly [string, readonly EdgePiece[]])[] = [
  ['a level bar', [bar(1, 2, 2, 0)]],
  ['an upright bar', [bar(1, 2, 2, Math.PI / 2)]],
  ['an upright bar laid from its top', [bar(-3, 1, 1.4, -Math.PI / 2)]],
  ['a level bar laid backward', [bar(4, -1, 1.7, Math.PI)]],
  ['a bar askew', [bar(-1, -2, 2.2, 0.5)]],
  ['a short bar askew the other way', [bar(2, 3, 0.5, 2.3)]],
  ['a part of a ring from 0.4 to 2.9 round', [arc(1, 1, 1.5, 0.4, 2.9)]],
  ['a part of a ring across the half turn, 2.5 to 4.6 round', [arc(-2, 0.5, 1.2, 2.5, 4.6)]],
  ['a part of a ring from 1.2 back of the start to 0.7 round', [arc(0.5, -1.5, 1.3, -1.2, 0.7)]],
  ['a part of a ring counted beyond a whole turn, 5.9 to 8.3 round', [arc(3, 2, 1.1, 5.9, 8.3)]],
  ['a whole ring 1.5 L out', [arc(1, 1, 1.5, 0, Math.PI * 2)]],
  ['a whole ring 0.6 L out', [arc(-1.5, 2.5, 0.6, 0, Math.PI * 2)]],
  ['three bars end to end, the second laid backward, said out of order', [run(1.5, 1.2, 1.5, 0), run(1.5, 1.2, 0.3, 1.8), run(0, 0, 1.5, 0)]],
  ['three bars in a triangle, one laid backward', [run(0, 0, 2, 0), run(1, 1.6, 2, 0), run(1, 1.6, 0, 0)]],
  ['two bars and two half rings round: a lane\'s outline', [run(0, 0.5, 1.6, 0.5), arc(1.6, 0, 0.5 + WIDE / 2, -Math.PI / 2, Math.PI / 2), run(1.6, -0.5, 0, -0.5), arc(0, 0, 0.5 + WIDE / 2, Math.PI / 2, (Math.PI * 3) / 2)]],
];

/** The strength the module says at the way `s` of a piece: nothing where it is taken and no ramp holds it, a ramp's own, else whole. */
function said(ends: PieceEnds, s: number): number {
  for (const r of ends.ramps) if (s >= r.from && s <= r.to) return r.to > r.from ? r.at + ((r.end - r.at) * (s - r.from)) / (r.to - r.from) : Math.min(r.at, r.end);
  for (const [a, b] of ends.cut) if (s >= a && s <= b) return 0;
  return 1;
}

/** A counted rule for the settings: the same numbers at every run. */
function counter(seed: number): () => number {
  let n = seed >>> 0;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

/** The boxes of one setting: one to three, each about a place of the line, off it by up to OFF_MOST. */
function setting(pieces: readonly EdgePiece[], next: () => number, k: number): LaidBox[] {
  const boxes: LaidBox[] = [];
  const many = 1 + (k % 3);
  for (let i = 0; i < many; i++) {
    const p = pieces[Math.floor(next() * pieces.length)]!;
    // Every fourth box at an end of a piece: at a joint, or at an end that joins nothing.
    const s = (k + i) % 4 === 3 ? (next() < 0.5 ? 0 : lengthOf(p)) : next() * lengthOf(p);
    const at = placeOf(p, s);
    const off = next() * OFF_MOST;
    const way = next() * Math.PI * 2;
    const x = at.x + Math.cos(way) * off;
    const y = at.y + Math.sin(way) * off;
    const half = HALF_LEAST + next() * (HALF_MOST - HALF_LEAST);
    const high = HALF_LEAST + next() * (HALF_MOST - HALF_LEAST);
    boxes.push({ x0: x - half, y0: y - high, x1: x + half, y1: y + high });
  }
  return boxes;
}

/** The module against the oracle at every walked place; the faults, and how many places of each sort. */
function held(pieces: readonly EdgePiece[], boxes: readonly LaidBox[], seen: { covered: number; faded: number; whole: number }): string[] {
  const places = walk(pieces, boxes, PAD, HOW);
  const ends = edgeEnds(pieces, boxes, LENGTH, PAD);
  const faults: string[] = [];
  if (ends.length !== pieces.length) return [`${ends.length} answers for ${pieces.length} pieces`];
  const slack = (SLACK_STEPS * STEP) / LENGTH;
  for (const w of places) {
    if (faults.length > 4) break;
    const want = Math.min(1, w.way / LENGTH);
    const got = said(ends[w.piece]!, w.s);
    if (want === 0) seen.covered++;
    else if (want < 1) seen.faded++;
    else seen.whole++;
    if (Math.abs(got - want) > slack) faults.push(`piece ${w.piece} at ${w.s.toFixed(4)}: a strength of ${got.toFixed(4)}, not ${want.toFixed(4)}`);
    if (w.covered && !ends[w.piece]!.cut.some(([a, b]) => w.s >= a - STEP && w.s <= b + STEP)) faults.push(`piece ${w.piece} at ${w.s.toFixed(4)}: covered and not taken`);
  }
  // What is taken is in order and apart, within the piece; every ramp lies in what is taken, its strengths between nothing and whole.
  ends.forEach((e, i) => {
    const len = lengthOf(pieces[i]!);
    let last = -Infinity;
    for (const [a, b] of e.cut) {
      if (!(a >= 0) || !(b <= len) || !(b > a) || !(a > last)) faults.push(`piece ${i}: taken from ${a} to ${b} after ${last}, of ${len}`);
      last = b;
    }
    for (const r of e.ramps) {
      if (!(r.to > r.from) || !(Math.min(r.at, r.end) >= 0) || !(Math.max(r.at, r.end) <= 1)) faults.push(`piece ${i}: a ramp from ${r.from} to ${r.to}, ${r.at} to ${r.end}`);
      if (!e.cut.some(([a, b]) => r.from >= a - 1e-9 && r.to <= b + 1e-9)) faults.push(`piece ${i}: a ramp from ${r.from} to ${r.to} outside what is taken`);
    }
  });
  return faults;
}

describe('boxes on, beside and at the ends of plain lines: the strengths at every walked place are the oracle\'s', () => {
  LINES.forEach(([name, pieces], n) => {
    it(`${name}: ${LAYOUTS} settings of one to three boxes`, () => {
      const next = counter(1000 + n * 77);
      const seen = { covered: 0, faded: 0, whole: 0 };
      for (let k = 0; k < LAYOUTS; k++) {
        const boxes = setting(pieces, next, k);
        expect(held(pieces, boxes, seen), `setting ${k}: ${JSON.stringify(boxes)}`).toEqual([]);
      }
      expect(seen.covered).toBeGreaterThan(SEEN_LEAST);
      expect(seen.faded).toBeGreaterThan(SEEN_LEAST);
      expect(seen.whole).toBeGreaterThan(SEEN_LEAST);
    });
  });
});

describe('pieceOf: which shape is a piece of a line', () => {
  it('a ring said with no share is a disc\'s rim from the middle; a part of one said with no share likewise', () => {
    expect(pieceOf('annulus', 1, 2, 3, 3, 0)).toEqual({ kind: 'arc', x: 1, y: 2, outer: 3, inner: 0, from: 0, to: Math.PI * 2 });
    expect(pieceOf('sector', 1, 2, 3, 3, 0.5, 0.25)).toEqual({ kind: 'arc', x: 1, y: 2, outer: 3, inner: 0, from: 0.25, to: 0.75 });
    expect(pieceOf('sector', 1, 2, 3, 3, 0.5, 0.25, 0.5)).toEqual({ kind: 'arc', x: 1, y: 2, outer: 3, inner: 1.5, from: 0.25, to: 0.75 });
  });

  it('a shape with no size, a part of a ring of no angle, a number that is none: no piece', () => {
    expect(pieceOf('annulus', 1, 2, 0, 0, 0, 0.5)).toBeNull();
    expect(pieceOf('sector', 1, 2, 0, 0, 0.5, 0.25, 0.5)).toBeNull();
    expect(pieceOf('sector', 1, 2, 3, 3, 0.5, 0, 0.5)).toBeNull();
    expect(pieceOf('box', 1, 2, 3, 0, 0)).toBeNull();
    expect(pieceOf('box', 1, 2, 0, 3, 0)).toBeNull();
    for (const bad of [NaN, Infinity]) {
      expect(pieceOf('box', bad, 2, 3, 1, 0)).toBeNull();
      expect(pieceOf('box', 1, 2, 3, 1, bad)).toBeNull();
      expect(pieceOf('annulus', 1, 2, 3, 3, 0, bad)).toBeNull();
      expect(pieceOf('sector', 1, 2, 3, 3, 0.5, 0.25, bad)).toBeNull();
    }
  });

  // edge-ends.ts, pieceOf: "a `box` (its length is its longer side)". Which end of an upright bar is its first
  // is edge-ends.ts's own choice (a quarter turn ON from the box's turn); a joint names an end by its number
  // (Joint: "its first end even, its last odd"), so the choice is held here as it stands.
  it('a box broader than tall is a bar along its own turn, a square one too; a taller one is a bar a quarter turn on', () => {
    expect(pieceOf('box', 1, 2, 3, 0.5, 0.25)).toEqual({ kind: 'bar', x: 1, y: 2, len: 3, wide: 0.5, rot: 0.25 });
    expect(pieceOf('box', 1, 2, 3, 3, 0.25)).toEqual({ kind: 'bar', x: 1, y: 2, len: 3, wide: 3, rot: 0.25 });
    expect(pieceOf('box', 1, 2, 0.5, 3, 0.25)).toEqual({ kind: 'bar', x: 1, y: 2, len: 3, wide: 0.5, rot: 0.25 + Math.PI / 2 });
  });
});

describe('covered, and a fade of no length', () => {
  const upright = bar(1, 2, 2, Math.PI / 2);
  const over: LaidBox = { x0: 0.5, y0: 1.75, x1: 1.5, y1: 2.5 };

  it('an upright bar under a box: from where its breadth first meets the box to where it last does', () => {
    const got = covered(upright, [over], 0);
    expect(got.length).toBe(1);
    expect(got[0]![0]).toBeCloseTo(0.75, 9);
    expect(got[0]![1]).toBeCloseTo(1.5, 9);
  });

  it('a pad that is no number, or under nothing: none', () => {
    const want = covered(upright, [over], 0);
    for (const pad of [NaN, -0.5, Infinity]) expect(covered(upright, [over], pad), `${pad}`).toEqual(want);
  });

  it('a box with no height, with no breadth, turned inside out, or with a number that is none: it covers nothing and fades nothing', () => {
    const none: readonly LaidBox[] = [
      { x0: 0.5, y0: 2, x1: 1.5, y1: 2 },
      { x0: 1, y0: 1.75, x1: 1, y1: 2.5 },
      { x0: 1.5, y0: 1.75, x1: 0.5, y1: 2.5 },
      { x0: 0.5, y0: 2.5, x1: 1.5, y1: 1.75 },
      { x0: 0.5, y0: NaN, x1: 1.5, y1: 2.5 },
      { x0: 0.5, y0: 1.75, x1: Infinity, y1: 2.5 },
    ];
    for (const b of none) {
      expect(covered(upright, [b], PAD), JSON.stringify(b)).toEqual([]);
      expect(edgeEnds([upright], [b], LENGTH, PAD), JSON.stringify(b)).toEqual([{ cut: [], ramps: [] }]);
    }
  });

  it('a length of nothing, under nothing, or no number: the covered stretches alone, and no ramp', () => {
    const line = [upright, bar(1, 3, 1, 0)];
    const boxes = [over, { x0: 1.2, y0: 2.9, x1: 1.4, y1: 3.4 }];
    const want = line.map((p) => ({ cut: covered(p, boxes, PAD), ramps: [] }));
    expect(want[0]!.cut.length).toBe(1);
    expect(want[1]!.cut.length).toBe(1);
    for (const length of [0, -0.27, NaN, Infinity]) expect(edgeEnds(line, boxes, length, PAD), `${length}`).toEqual(want);
  });

  it('a covered stretch that ends a hair from a piece\'s end, with no length: it ends at the end itself', () => {
    const b: LaidBox = { x0: 0.5, y0: 1 + 1e-12, x1: 1.5, y1: 2 };
    const got = edgeEnds([upright], [b], 0, 0);
    expect(got[0]!.cut).toEqual([[0, 1]]);
  });
});

// EXACT PLACES. A ramp's ends are places the file asked, so the strength it says there is the law's own to a
// hair, and no slack of a walk is owed. The gap is reckoned here by another road than the file's: the line's
// breadth across a place is a straight way; where it passes through a box's inside the gap is nothing, else it
// is the least of its two ends' distances to the box and of the box's four corners' distances to it.
const HAIR = 6;
// DIP: how far under whole a place may lie that the file takes for whole (edge-ends.ts, NEAR_LAW: "How far a
// ramp may lie from the law at an asked place, as a share of the whole strength"; rampsOf: "the line is whole
// there (a dip nearer than the law asks)"). ASKED: how many places of a stretch that is not taken are asked.
const DIP = 1 / 32;
const ASKED = 24;

/** How far the point lies from the straight way a to b. */
function fromWay(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}

/** How far the straight way a to b lies from a box: nothing where it passes through the box's inside. */
function wayFromBox(b: LaidBox, ax: number, ay: number, bx: number, by: number): number {
  // The share of the way that lies inside, side by side.
  let t0 = 0;
  let t1 = 1;
  let out = false;
  const cut = (step: number, room: number): void => {
    if (step === 0) { if (room <= 0) out = true; return; }
    const t = room / step;
    if (step < 0) t0 = Math.max(t0, t);
    else t1 = Math.min(t1, t);
  };
  cut(ax - bx, ax - b.x0);
  cut(bx - ax, b.x1 - ax);
  cut(ay - by, ay - b.y0);
  cut(by - ay, b.y1 - ay);
  if (!out && t0 < t1) return 0;
  const ofPoint = (x: number, y: number): number => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1));
  let least = Math.min(ofPoint(ax, ay), ofPoint(bx, by));
  for (const [x, y] of [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]] as const) least = Math.min(least, fromWay(x, y, ax, ay, bx, by));
  return least;
}

/** The strength the law gives a place of a piece that joins nothing: its own gap to the nearest box over the length. */
function lawAt(p: EdgePiece, s: number, boxes: readonly LaidBox[]): number {
  const at = placeOf(p, s);
  const h = at.half + PAD;
  let gap = Infinity;
  for (const b of boxes) gap = Math.min(gap, wayFromBox(b, at.x - at.nx * h, at.y - at.ny * h, at.x + at.nx * h, at.y + at.ny * h));
  return Math.min(1, gap / LENGTH);
}

/** A point turned `k` quarter turns about the start of the world; a bar and a box so turned (a box stays a box). */
function turned(x: number, y: number, k: number): [number, number] {
  let a = x;
  let b = y;
  for (let i = 0; i < k; i++) [a, b] = [-b, a];
  return [a, b];
}
function turnBar(p: EdgePiece, k: number): EdgePiece {
  if (p.kind !== 'bar') throw new Error('a bar is turned');
  const [x, y] = turned(p.x, p.y, k);
  return { ...p, x, y, rot: p.rot + (k * Math.PI) / 2 };
}
function turnBox(b: LaidBox, k: number): LaidBox {
  const [ax, ay] = turned(b.x0, b.y0, k);
  const [bx, by] = turned(b.x1, b.y1, k);
  return { x0: Math.min(ax, bx), y0: Math.min(ay, by), x1: Math.max(ax, bx), y1: Math.max(ay, by) };
}

/** The ramps as rows of four numbers, and held against such rows to a hair. */
const rowsOf = (e: PieceEnds): number[][] => e.ramps.map((r) => [r.from, r.to, r.at, r.end]);
function same(got: readonly (readonly number[])[], want: readonly (readonly number[])[], what: string): void {
  expect(got.length, `${what}: ${JSON.stringify(got)}`).toBe(want.length);
  got.forEach((row, i) => row.forEach((n, j) => expect(n, `${what}: row ${i}, number ${j} of ${JSON.stringify(got)}`).toBeCloseTo(want[i]![j]!, HAIR)));
}

describe('exact places on a straight bar 2 L long, level and at each quarter turn', () => {
  // The bar from the world's start along x: the way along it is x. H: half its breadth with the pad.
  const level = bar(1, 0, 2, 0);
  const H = WIDE / 2 + PAD;
  const ask = (boxes: readonly LaidBox[], k: number): PieceEnds => edgeEnds([turnBar(level, k)], boxes.map((b) => turnBox(b, k)), LENGTH, PAD)[0]!;
  const TURNS = [0, 1, 2, 3];

  it('a box across it: taken from a length before the box to a length after it; one ramp falls to the box, one rises from it', () => {
    const boxes = [{ x0: 0.8, y0: -0.3, x1: 1.1, y1: 0.3 }];
    for (const k of TURNS) {
      const e = ask(boxes, k);
      same(e.cut, [[0.8 - LENGTH, 1.1 + LENGTH]], `turn ${k}, taken`);
      same(rowsOf(e), [[0.8 - LENGTH, 0.8, 1, 0], [1.1, 1.1 + LENGTH, 0, 1]], `turn ${k}, ramps`);
    }
  });

  it('a box 0.1 L beside it: one flat run along the box at 0.1 over the length; whole where the box\'s corner is the length off, and every ramp begins where the last ended', () => {
    const gap = 0.1;
    const boxes = [{ x0: 0.8, y0: H + gap, x1: 1.1, y1: 0.5 }];
    const reach = Math.sqrt(LENGTH * LENGTH - gap * gap);
    for (const k of TURNS) {
      const e = ask(boxes, k);
      const rows = rowsOf(e);
      same(e.cut, [[0.8 - reach, 1.1 + reach]], `turn ${k}, taken`);
      same([rows[0]!.slice(0, 1), rows[rows.length - 1]!.slice(1, 2)], [[0.8 - reach], [1.1 + reach]], `turn ${k}, the ends`);
      expect(rows[0]![2], `turn ${k}`).toBeCloseTo(1, HAIR);
      expect(rows[rows.length - 1]![3], `turn ${k}`).toBeCloseTo(1, HAIR);
      same(rows.filter((r) => Math.abs(r[2]! - r[3]!) < 1e-9), [[0.8, 1.1, gap / LENGTH, gap / LENGTH]], `turn ${k}, the flat run`);
      for (let i = 1; i < rows.length; i++) expect(rows[i]![0], `turn ${k}, ramp ${i}`).toBeCloseTo(rows[i - 1]![1]!, HAIR);
    }
  });

  it('between two boxes beside it, one 0.05 L off and one 0.02 L off: a ramp ends, and the next begins, where the two are equally near, with that strength', () => {
    const boxes = [{ x0: 0.5, y0: H + 0.05, x1: 0.9, y1: 0.4 }, { x0: 1.08, y0: -0.4, x1: 1.5, y1: -H - 0.02 }];
    // hypot(s - 0.9, 0.05) = hypot(1.08 - s, 0.02)
    const s = (1.08 * 1.08 - 0.9 * 0.9 + 0.02 * 0.02 - 0.05 * 0.05) / (2 * (1.08 - 0.9));
    const strength = Math.hypot(s - 0.9, 0.05) / LENGTH;
    for (const k of TURNS) {
      const rows = rowsOf(ask(boxes, k));
      const before = rows.filter((r) => Math.abs(r[1]! - s) < 1e-6);
      const after = rows.filter((r) => Math.abs(r[0]! - s) < 1e-6);
      expect([before.length, after.length], `turn ${k}: ${JSON.stringify(rows)}`).toEqual([1, 1]);
      expect(before[0]![3], `turn ${k}`).toBeCloseTo(strength, HAIR);
      expect(after[0]![2], `turn ${k}`).toBeCloseTo(strength, HAIR);
      expect(before[0]![2], `turn ${k}`).toBeLessThan(strength);
      expect(after[0]![3], `turn ${k}`).toBeLessThan(strength);
    }
  });

  it('three boxes, the nearest of them changing twice within 0.028 L: one flat run between the two places, at the third box\'s gap', () => {
    const near = 0.004;
    const far = 0.012;
    const boxes = [{ x0: 0.5, y0: H + near, x1: 0.982, y1: 0.4 }, { x0: 1.01, y0: H + near, x1: 1.5, y1: 0.4 }, { x0: 0.3, y0: -0.4, x1: 1.7, y1: -H - far }];
    const off = Math.sqrt(far * far - near * near);
    for (const k of TURNS) {
      const rows = rowsOf(ask(boxes, k));
      same(rows.filter((r) => r[0]! > 0.983 && r[1]! < 1.009), [[0.982 + off, 1.01 - off, far / LENGTH, far / LENGTH]], `turn ${k}: ${JSON.stringify(rows)}`);
    }
  });
});

describe('at both ends of every ramp of a piece that joins nothing, the strength is the gap there over the length', () => {
  const ALONE: readonly (readonly [string, EdgePiece])[] = [
    ...LINES.filter(([, pieces]) => pieces.length === 1).map(([name, pieces]): [string, EdgePiece] => [name, pieces[0]!]),
    ['a whole ring 0.3 L out', arc(-1.5, 2.5, 0.3, 0, Math.PI * 2)],
  ];
  ALONE.forEach(([name, p], n) => {
    it(`${name}: ${LAYOUTS} settings of one to three boxes`, () => {
      const next = counter(5000 + n * 131);
      let ends = 0;
      for (let k = 0; k < LAYOUTS; k++) {
        const boxes = setting([p], next, k);
        const e = edgeEnds([p], boxes, LENGTH, PAD)[0]!;
        for (const r of e.ramps) {
          const what = `setting ${k}: ${JSON.stringify(boxes)}: the ramp ${JSON.stringify(r)}`;
          expect(r.at, what).toBeCloseTo(lawAt(p, r.from, boxes), HAIR);
          expect(r.end, what).toBeCloseTo(lawAt(p, r.to, boxes), HAIR);
          // A run that is whole at both its ends is no fade (edge-ends.ts, rampsOf).
          expect(r.at >= 1 && r.end >= 1, what).toBe(false);
          ends += 2;
        }
        // Where nothing is taken the line is whole, but for a dip the file's law lets pass: asked at ASKED places of each such stretch.
        const len = lengthOf(p);
        const edges = [0, ...e.cut.flat(), len];
        for (let i = 0; i + 1 < edges.length; i += 2) {
          for (let j = 1; j < ASKED && edges[i + 1]! - edges[i]! > 1e-6; j++) {
            const at = edges[i]! + ((edges[i + 1]! - edges[i]!) * j) / ASKED;
            expect(lawAt(p, at, boxes), `setting ${k}: ${JSON.stringify(boxes)}: whole at ${at}`).toBeGreaterThanOrEqual(1 - DIP - 1e-6);
          }
        }
      }
      expect(ends).toBeGreaterThan(SEEN_LEAST);
    });
  });
});

describe('covered: a bar under a box, by another road', () => {
  /** The stretch of a bar whose breadth (the pad with it) meets a box: the bar's four corners cut by the box's four sides, then laid along the bar. */
  function clipped(p: EdgePiece, b: LaidBox): [number, number] | null {
    if (p.kind !== 'bar') throw new Error('a bar is cut');
    const ux = Math.cos(p.rot);
    const uy = Math.sin(p.rot);
    const h = p.wide / 2 + PAD;
    let poly: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => [p.x + (ux * a! * p.len) / 2 - uy * c! * h, p.y + (uy * a! * p.len) / 2 + ux * c! * h]);
    const sides: [number, number, number][] = [[1, 0, b.x0], [-1, 0, -b.x1], [0, 1, b.y0], [0, -1, -b.y1]];
    for (const [nx, ny, d] of sides) {
      const next: [number, number][] = [];
      poly.forEach((q, i) => {
        const r = poly[(i + 1) % poly.length]!;
        const qin = q[0] * nx + q[1] * ny - d;
        const rin = r[0] * nx + r[1] * ny - d;
        if (qin >= 0) next.push(q);
        if (qin >= 0 !== rin >= 0) next.push([q[0] + ((r[0] - q[0]) * qin) / (qin - rin), q[1] + ((r[1] - q[1]) * qin) / (qin - rin)]);
      });
      poly = next;
    }
    if (poly.length < 3) return null;
    const along = poly.map(([x, y]) => (x - p.x) * ux + (y - p.y) * uy + p.len / 2);
    return [Math.min(...along), Math.max(...along)];
  }

  const BARS = LINES.filter(([, pieces]) => pieces.length === 1 && pieces[0]!.kind === 'bar');
  BARS.forEach(([name, pieces], n) => {
    it(`${name}: ${LAYOUTS * 4} boxes, one at a time`, () => {
      const p = pieces[0]!;
      const next = counter(9000 + n * 53);
      let under = 0;
      let clear = 0;
      for (let k = 0; k < LAYOUTS * 4; k++) {
        const b = setting(pieces, next, k * 3 + (k % 2) * 3)[0]!;
        const want = clipped(p, b);
        const got = covered(p, [b], PAD);
        // A box that only grazes the bar is not asked: neither road is the law's there.
        if (want !== null && want[1] - want[0] < 1e-6) continue;
        if (want === null) { expect(got, JSON.stringify(b)).toEqual([]); clear++; continue; }
        same(got, [want], JSON.stringify(b));
        under++;
      }
      expect(under).toBeGreaterThan(LAYOUTS);
      expect(clear).toBeGreaterThan(LAYOUTS / 2);
    });
  });
});

describe('joints (edge-ends.ts, Joint): said by name, said wrongly, and ends that lie near', () => {
  // Two bars along x, 1 L and 0.95 L, their ends 0.05 L apart: too far to be joined unsaid. K: a box across the first.
  const two = [run(0, 0, 1, 0), run(1.05, 0, 2, 0)];
  const K: LaidBox = { x0: 0.8, y0: -0.3, x1: 0.9, y1: 0.3 };
  const third = 0.1 / LENGTH;

  it('a joint with no box anywhere: taken, or a gap of nothing, the two pieces fade from nothing at it over the length; a gap of 0.1 L, from that over the rest; a gap of the length or more, or none that is a number, nothing', () => {
    for (const j of [{ a: 1, b: 2, taken: true }, { a: 1, b: 2, taken: false, gap: 0 }, { a: 2, b: 1, taken: true }] as Joint[]) {
      const e = edgeEnds(two, [], LENGTH, PAD, [j]);
      same(rowsOf(e[0]!), [[1 - LENGTH, 1, 1, 0]], JSON.stringify(j));
      same(rowsOf(e[1]!), [[0, LENGTH, 0, 1]], JSON.stringify(j));
      same(e[0]!.cut, [[1 - LENGTH, 1]], JSON.stringify(j));
      same(e[1]!.cut, [[0, LENGTH]], JSON.stringify(j));
    }
    const e = edgeEnds(two, [], LENGTH, PAD, [{ a: 1, b: 2, taken: false, gap: 0.1 }]);
    same(rowsOf(e[0]!), [[1 - LENGTH + 0.1, 1, 1, third]], 'a gap of 0.1');
    same(rowsOf(e[1]!), [[0, LENGTH - 0.1, third, 1]], 'a gap of 0.1');
    const none = [{ cut: [], ramps: [] }, { cut: [], ramps: [] }];
    for (const gap of [LENGTH, 0.5, Infinity, NaN, -1, undefined]) expect(edgeEnds(two, [], LENGTH, PAD, [{ a: 1, b: 2, taken: false, gap }]), `${gap}`).toEqual(none);
  });

  it('a joint by name carries a box\'s fade on: with K across the first bar, the second fades from the first one\'s end strength; a gap said that is no gap changes nothing of that', () => {
    const plain = edgeEnds(two, [K], LENGTH, PAD, [{ a: 1, b: 2, taken: false }]);
    same(rowsOf(plain[0]!), [[0.8 - LENGTH, 0.8, 1, 0], [0.9, 1, 0, third]], 'the first bar');
    same(rowsOf(plain[1]!), [[0, LENGTH - 0.1, third, 1]], 'the second bar');
    for (const gap of [-1, NaN, Infinity, 0.5]) expect(edgeEnds(two, [K], LENGTH, PAD, [{ a: 1, b: 2, taken: false, gap }]), `${gap}`).toEqual(plain);
    // Not joined, the second bar fades by its own gap to the box alone: 0.15 L at its first end.
    const apart = edgeEnds(two, [K], LENGTH, PAD);
    same(rowsOf(apart[1]!), [[0, LENGTH - 0.15, 0.15 / LENGTH, 1]], 'not joined');
    // Taken, the joint is a place of no strength: the first bar is strongest midway between the box and it.
    const taken = edgeEnds(two, [K], LENGTH, PAD, [{ a: 1, b: 2, taken: true }]);
    same(rowsOf(taken[0]!).slice(1), [[0.9, 0.95, 0, 0.05 / LENGTH], [0.95, 1, 0.05 / LENGTH, 0]], 'taken, the first bar');
    same(rowsOf(taken[1]!), [[0, LENGTH, 0, 1]], 'taken, the second bar');
  });

  it('a joint that names the first end of the first piece is a joint; one that names no end, an end that is no whole number, or one piece twice is as if not said', () => {
    for (const j of [{ a: 0, b: 3, taken: true }, { a: 3, b: 0, taken: true }]) {
      const e = edgeEnds(two, [], LENGTH, PAD, [j]);
      same(rowsOf(e[0]!), [[0, LENGTH, 0, 1]], JSON.stringify(j));
      same(rowsOf(e[1]!), [[0.95 - LENGTH, 0.95, 1, 0]], JSON.stringify(j));
    }
    const bare = edgeEnds(two, [K], LENGTH, PAD);
    for (const [a, b] of [[1.5, 2], [1, 2.5], [-1, 2], [1, -2], [4, 2], [1, 4], [7, 2], [1, 0], [3, 2], [NaN, 2], [1, NaN]]) expect(edgeEnds(two, [K], LENGTH, PAD, [{ a: a!, b: b!, taken: true }]), `${a} and ${b}`).toEqual(bare);
  });

  it('an end is joined once: a second joint that names an end already joined is as if not said', () => {
    const three = [...two, run(1.05, 5, 2, 5)];
    for (const [first, second] of [
      [{ a: 1, b: 2, taken: false, gap: 0 }, { a: 1, b: 4, taken: true }],
      [{ a: 1, b: 2, taken: false, gap: 0 }, { a: 4, b: 2, taken: true }],
      [{ a: 3, b: 0, taken: false, gap: 0 }, { a: 3, b: 4, taken: true }],
      [{ a: 3, b: 0, taken: false, gap: 0 }, { a: 4, b: 3, taken: true }],
      [{ a: 0, b: 3, taken: false, gap: 0 }, { a: 4, b: 0, taken: true }],
      [{ a: 0, b: 3, taken: false, gap: 0 }, { a: 0, b: 4, taken: true }],
    ] as [Joint, Joint][]) {
      const alone = edgeEnds(three, [], LENGTH, PAD, [first]);
      expect(alone[2]).toEqual({ cut: [], ramps: [] });
      expect(alone[0]!.ramps.length + alone[1]!.ramps.length).toBe(2);
      expect(edgeEnds(three, [], LENGTH, PAD, [first, second]), JSON.stringify([first, second])).toEqual(alone);
    }
  });

  it('ends that lie nearer than a quarter of the narrower breadth are a joint unsaid, and no others', () => {
    const quarter = WIDE / 4;
    // Joined: the second bar goes on from the first one's end strength, the gap between the ends no way at all.
    const near = edgeEnds([run(0, 0, 1, 0), run(1 + quarter - 0.002, 0, 2, 0)], [K], LENGTH, PAD);
    same(rowsOf(near[1]!), [[0, LENGTH - 0.1, third, 1]], 'a hair nearer than a quarter');
    // Not joined: the second bar fades by its own gap to the box.
    const d = quarter + 0.002;
    const far = edgeEnds([run(0, 0, 1, 0), run(1 + d, 0, 2, 0)], [K], LENGTH, PAD);
    same(rowsOf(far[1]!), [[0, LENGTH - 0.1 - d, (0.1 + d) / LENGTH, 1]], 'a hair farther than a quarter');
    // The second bar 0.2 L broad, 0.03 L off: nearer than a quarter of its own breadth, farther than a quarter of the first one's.
    const broad: EdgePiece = { kind: 'bar', x: 1.515, y: 0, len: 0.97, wide: 0.2, rot: 0 };
    const mixed = edgeEnds([run(0, 0, 1, 0), broad], [K], LENGTH, PAD);
    same(rowsOf(mixed[1]!), [[0, LENGTH - 0.13, 0.13 / LENGTH, 1]], 'two breadths');
  });

  it('an open line whose last piece is shorter than the length: the fade runs on to its end and comes round to no other end', () => {
    const e = edgeEnds([run(0, 0, 1, 0), run(1, 0, 1.1, 0)], [K], LENGTH, PAD);
    same(rowsOf(e[0]!), [[0.8 - LENGTH, 0.8, 1, 0], [0.9, 1, 0, third]], 'the long bar');
    same(rowsOf(e[1]!), [[0, 0.1, third, 0.2 / LENGTH]], 'the short bar');
  });

  it('a line closed by name, of bars 1 L, 0.1 L and 1 L that lie far apart, one joint taken: the fade runs both ways from it, through the short bar and round the line\'s start', () => {
    const far = [run(0, 0, 1, 0), run(0, 10, 0.1, 10), run(0, 20, 1, 20)];
    const none: number[][] = [];
    // The ends: 0 and 1 of the first bar, 2 and 3 of the short one, 4 and 5 of the third.
    const round = (taken: number): Joint[] => [[1, 2], [3, 4], [5, 0]].map(([a, b], i) => ({ a: a!, b: b!, taken: i === taken }));
    const want: number[][][][] = [
      [[[1 - LENGTH, 1, 1, 0]], [[0, 0.1, 0, third]], [[0, LENGTH - 0.1, third, 1]]],
      [[[1 - (LENGTH - 0.1), 1, 1, third]], [[0, 0.1, third, 0]], [[0, LENGTH, 0, 1]]],
      [[[0, LENGTH, 0, 1]], none, [[1 - LENGTH, 1, 1, 0]]],
    ];
    want.forEach((rows, taken) => {
      const e = edgeEnds(far, [], LENGTH, PAD, round(taken));
      rows.forEach((r, i) => same(rowsOf(e[i]!), r, `joint ${taken} taken, bar ${i}`));
    });
    // The short bar joined by its last end first: the line runs it backward.
    const back: Joint[] = [{ a: 1, b: 3, taken: true }, { a: 2, b: 4, taken: false }, { a: 5, b: 0, taken: false }];
    const e = edgeEnds(far, [], LENGTH, PAD, back);
    same(rowsOf(e[0]!), [[1 - LENGTH, 1, 1, 0]], 'backward, bar 0');
    same(rowsOf(e[1]!), [[0, 0.1, third, 0]], 'backward, bar 1');
    same(rowsOf(e[2]!), [[0, LENGTH - 0.1, third, 1]], 'backward, bar 2');
  });
});

// THE SWEEP'S OWN ROWS (MARKS 248): each asks one place that a changed copy of edge-ends.ts passed every
// other row at. The record names the changes each catches.
describe('the sweep: a breadth exactly one L across', () => {
  // edge-ends.ts, covered: "the ways along its middle where the line's breadth across it ... meets the inside
  // of a box". The breadth across such a bar is exactly 1 long, level or upright: a figure that is no law.
  it('a bar one L broad, level and laid a quarter turn back: a small box within its breadth covers it from the box\'s first side to its last', () => {
    const level: EdgePiece = { kind: 'bar', x: 0, y: 0, len: 4, wide: 1, rot: 0 };
    const one = covered(level, [{ x0: 0.25, y0: 0.125, x1: 0.75, y1: 0.25 }], 0);
    expect(one.length).toBe(1);
    expect(one[0]![0]).toBeCloseTo(2.25, 9);
    expect(one[0]![1]).toBeCloseTo(2.75, 9);
    const back: EdgePiece = { kind: 'bar', x: 0, y: 0, len: 4, wide: 1, rot: -Math.PI / 2 };
    const two = covered(back, [{ x0: 0.125, y0: -0.25, x1: 0.25, y1: 0.25 }], 0);
    expect(two.length).toBe(1);
    expect(two[0]![0]).toBeCloseTo(1.75, 9);
    expect(two[0]![1]).toBeCloseTo(2.25, 9);
  });
});

describe('the sweep: an end of what is taken that lies a hair from the piece\'s end is that end', () => {
  // edge-ends.ts, own: "A way along a piece `len` long, held within it; one nearer an end than `same` is that
  // end itself." HAIR_OFF: far less than a billionth of the bar's length, far more than a number's last digit.
  const HAIR_OFF = 1e-12;
  const level = bar(1, 2, 2, 0);

  it('a box that stops a hair short of a bar\'s last end, or begins a hair after its first: the bar is taken to that very end, with a length and with none', () => {
    const last: LaidBox = { x0: 1.5, y0: 1.5, x1: 2 - HAIR_OFF, y1: 2.5 };
    const first: LaidBox = { x0: HAIR_OFF, y0: 1.5, x1: 0.5, y1: 2.5 };
    for (const length of [0, LENGTH]) {
      const a = edgeEnds([level], [last], length, 0)[0]!.cut;
      expect(a.length, `${length}`).toBe(1);
      expect(a[0]![0], `${length}`).toBeCloseTo(1.5 - length, HAIR);
      expect(a[0]![1], `${length}`).toBe(2);
      const b = edgeEnds([level], [first], length, 0)[0]!.cut;
      expect(b.length, `${length}`).toBe(1);
      expect(b[0]![0], `${length}`).toBe(0);
      expect(b[0]![1], `${length}`).toBeCloseTo(0.5 + length, HAIR);
    }
  });
});

describe('the sweep: a length that goes into the piece a whole number of times', () => {
  // The law of the file's head, at a figure where the piece's length over the fade's is a whole number (8).
  // QUARTER: this row's own length.
  const QUARTER = 0.25;

  it('a bar 2 L long, a fade a quarter L long, a box across it 0.2 L before its last end: one ramp falls to the box over the length, one rises from it to the end', () => {
    const e = edgeEnds([bar(1, 2, 2, 0)], [{ x0: 1.5, y0: 1.9, x1: 1.8, y1: 2.1 }], QUARTER, 0)[0]!;
    same(e.cut, [[1.5 - QUARTER, 2]], 'taken');
    same(rowsOf(e), [[1.5 - QUARTER, 1.5, 1, 0], [1.8, 2, 0, 0.2 / QUARTER]], 'ramps');
  });
});

describe('the sweep: a short bar between two joints that are both taken', () => {
  // The file's head: "at a joint ... the least of the ways ... is the way of that one place, and it runs on
  // along the line both ways, a way longer by as much as a place lies off it." Between two places of no
  // strength 0.2 L apart the bar is strongest midway: 0.1 L over the length.
  it('three bars in a row, 1 L, 0.2 L and 1 L, their ends 0.05 L apart and both joints taken: the short one rises to its middle and falls again', () => {
    const three = [run(0, 0, 1, 0), run(1.05, 0, 1.25, 0), run(1.3, 0, 2.3, 0)];
    const most = 0.1 / LENGTH;
    for (const joints of [[{ a: 1, b: 2, taken: true }, { a: 3, b: 4, taken: true }], [{ a: 4, b: 3, taken: true }, { a: 2, b: 1, taken: true }]] as Joint[][]) {
      const e = edgeEnds(three, [], LENGTH, PAD, joints);
      same(rowsOf(e[0]!), [[1 - LENGTH, 1, 1, 0]], 'the first bar');
      same(rowsOf(e[1]!), [[0, 0.1, 0, most], [0.1, 0.2, most, 0]], 'the short bar');
      same(rowsOf(e[2]!), [[0, LENGTH, 0, 1]], 'the last bar');
      same(e[1]!.cut, [[0, 0.2]], 'the short bar, taken');
    }
  });
});

describe('the sweep: two parts of rings whose ends lie apart', () => {
  // edge-ends.ts, linesOf: "two ends of two pieces that lie on one another (nearer than a quarter of the
  // narrower one's breadth) are a joint". Here the ends lie 0.05 L apart and the breadth is 0.09 L: no joint.
  it('two quarter rings whose ends lie 0.05 L apart, a box over the end of the first: each answers as it does alone, and the second is not nothing at its end', () => {
    const r = 0.6 + WIDE / 2;
    const a = arc(0, 0.6, r, -Math.PI, -Math.PI / 2);
    const b = arc(0.05, -0.6, r, Math.PI / 2, Math.PI);
    const K: LaidBox = { x0: -0.1, y0: -0.1, x1: 0.02, y1: 0.1 };
    const both = edgeEnds([a, b], [K], LENGTH, PAD);
    expect(both).toEqual([edgeEnds([a], [K], LENGTH, PAD)[0], edgeEnds([b], [K], LENGTH, PAD)[0]]);
    // The first is covered at its last end; the breadth across the second's first end lies 0.03 L from the
    // box's side (the pad lies across the line, not along it).
    expect(both[0]!.cut.at(-1)![1]).toBe(lengthOf(a));
    expect(both[1]!.ramps[0]!.from).toBe(0);
    expect(both[1]!.ramps[0]!.at).toBeCloseTo(0.03 / LENGTH, HAIR);
  });
});

describe('the sweep: a piece of no breadth, a piece of no length, a fade longer than one L', () => {
  it('a bar of no breadth and no pad, a box across it: taken and faded as a bar with a breadth is', () => {
    const thin: EdgePiece = { kind: 'bar', x: 1, y: 0, len: 2, wide: 0, rot: 0 };
    const e = edgeEnds([thin], [{ x0: 0.8, y0: -0.3, x1: 1.1, y1: 0.3 }], LENGTH, 0)[0]!;
    same(e.cut, [[0.8 - LENGTH, 1.1 + LENGTH]], 'taken');
    same(rowsOf(e), [[0.8 - LENGTH, 0.8, 1, 0], [1.1, 1.1 + LENGTH, 0, 1]], 'ramps');
  });

  it('a bar of no length under a box, beside a bar with a length: nothing of it is taken, and the other answers as it does alone', () => {
    const none: EdgePiece = { kind: 'bar', x: 0.9, y: 0, len: 0, wide: WIDE, rot: 0 };
    const whole = bar(1, 0, 2, 0);
    const K: LaidBox = { x0: 0.8, y0: -0.3, x1: 1.1, y1: 0.3 };
    const e = edgeEnds([none, whole], [K], LENGTH, PAD);
    expect(e[0]).toEqual({ cut: [], ramps: [] });
    expect(e[1]).toEqual(edgeEnds([whole], [K], LENGTH, PAD)[0]);
  });

  // LONG: this row's own length, more than one L (a way times a length is then more than the way over it).
  it('a fade 2 L long on a bar 10 L long, a box across it: one ramp falls to the box over 2 L, one rises from it over 2 L', () => {
    const LONG = 2;
    const e = edgeEnds([bar(5, 0, 10, 0)], [{ x0: 6, y0: -0.3, x1: 6.5, y1: 0.3 }], LONG, PAD)[0]!;
    same(e.cut, [[4, 8.5]], 'taken');
    same(rowsOf(e), [[4, 6, 1, 0], [6.5, 8.5, 0, 1]], 'ramps');
  });
});

describe('the sweep: boxes that reach from far within a ring out across it, and bars broader than two L', () => {
  // covered's law, the stretch reckoned by another road: a narrow box that lies along a spoke of the ring
  // covers the ring where the INNER rim lies between the box's two long sides: as far round, each side of the
  // spoke, as the angle whose sine is the box's half breadth over the inner radius.
  it('a whole ring 1.5 L out about a place with both numbers above nothing, and one about a place with both below: a narrow box along a spoke covers the ring that far each side of the spoke', () => {
    const inner = 1.5 - WIDE;
    const mid = 1.5 - WIDE / 2;
    const rows: readonly (readonly [string, EdgePiece, LaidBox, number, number])[] = [
      ['left of the middle', arc(1, 1, 1.5, 0, Math.PI * 2), { x0: -0.6, y0: 0.9, x1: -0.3, y1: 1.1 }, Math.PI, 0.1],
      ['under the middle', arc(1, 1, 1.5, 0, Math.PI * 2), { x0: 0.9, y0: -0.6, x1: 1.1, y1: -0.3 }, Math.PI * 1.5, 0.1],
      ['from the middle to the right', arc(-1, -1, 1.5, -Math.PI, Math.PI), { x0: -1, y0: -1.05, x1: 1, y1: -0.95 }, Math.PI, 0.05],
      ['from the middle up', arc(-1, -1, 1.5, -Math.PI, Math.PI), { x0: -1.05, y0: -1, x1: -0.95, y1: 1 }, Math.PI * 1.5, 0.05],
    ];
    for (const [what, ring, box, round, half] of rows) {
      const got = covered(ring, [box], 0);
      const side = Math.asin(half / inner);
      same(got, [[(round - side) * mid, (round + side) * mid]], what);
      // And with a length and no pad: the inner rim's end of the breadth is the nearest to the box's long
      // side, so the ring is taken as far round as the inner rim lies nearer that side than the length.
      const reach = Math.asin((half + LENGTH) / inner);
      same(edgeEnds([ring], [box], LENGTH, 0)[0]!.cut, [[(round - reach) * mid, (round + reach) * mid]], `${what}, with a length`);
    }
  });

  it('a bar 3 L broad, upright and level, a small box within its breadth 1 L off its middle line: covered from the box\'s first side to its last', () => {
    const upright: EdgePiece = { kind: 'bar', x: 0, y: 0, len: 4, wide: 3, rot: Math.PI / 2 };
    same(covered(upright, [{ x0: 1, y0: -0.5, x1: 1.2, y1: 0.5 }], 0), [[1.5, 2.5]], 'upright');
    const level: EdgePiece = { kind: 'bar', x: 0, y: 0, len: 4, wide: 3, rot: 0 };
    same(covered(level, [{ x0: -0.5, y0: 1, x1: 0.5, y1: 1.2 }], 0), [[1.5, 2.5]], 'level');
  });
});

describe('the sweep: a box that stands nearly the length off, with a broad pad', () => {
  // The law's "how far the line's breadth across it lies from the nearest box", the breadth BROAD_PAD more a
  // side (edgeEnds: "how much broader than the piece the line is taken to be on either side"). BROAD_PAD and
  // OFF are this row's own: a box OFF from the padded breadth, where OFF is under the length by less than
  // two pads. LOOSE: how many digits a strength between two asked places is held to (the ramps lie within
  // a thirty-second of the law at asked places: edge-ends.ts, NEAR_LAW).
  const BROAD_PAD = 0.05;
  const OFF = 0.2;
  const LOOSE = 1;
  const mid = 1.5 - WIDE / 2;
  const ring = arc(0, 0, 1.5, -Math.PI, Math.PI);

  it('beside a level bar: one flat run along the box at OFF over the length, taken as far beyond the box as its corner is the length off', () => {
    const e = edgeEnds([bar(1, 0, 2, 0)], [{ x0: 0.8, y0: WIDE / 2 + BROAD_PAD + OFF, x1: 1.1, y1: 0.6 }], LENGTH, BROAD_PAD)[0]!;
    const beyond = Math.sqrt(LENGTH * LENGTH - OFF * OFF);
    same(e.cut, [[0.8 - beyond, 1.1 + beyond]], 'taken');
    same(rowsOf(e).filter((r) => r[0]! >= 0.8 - 1e-9 && r[1]! <= 1.1 + 1e-9), [[0.8, 1.1, OFF / LENGTH, OFF / LENGTH]], 'along the box');
  });

  it('outside a whole ring: the ring facing the box is OFF over the length strong', () => {
    const e = edgeEnds([ring], [{ x0: 1.5 + BROAD_PAD + OFF, y0: -0.3, x1: 2.2, y1: 0.3 }], LENGTH, BROAD_PAD)[0]!;
    expect(e.cut.length).toBe(1);
    expect(said(e, Math.PI * mid)).toBeCloseTo(OFF / LENGTH, LOOSE);
  });

  it('within a whole ring, a square about its middle whose corners lie OFF from the padded inner rim: the ring is weakest toward a corner, OFF over the length', () => {
    const half = (1.5 - WIDE - BROAD_PAD - OFF) / Math.SQRT2;
    const e = edgeEnds([ring], [{ x0: -half, y0: -half, x1: half, y1: half }], LENGTH, BROAD_PAD)[0]!;
    expect(e.cut.length).toBe(4);
    expect(Math.min(...e.ramps.map((r) => Math.min(r.at, r.end)))).toBeCloseTo(OFF / LENGTH, HAIR);
    expect(said(e, Math.PI * 1.25 * mid)).toBeCloseTo(OFF / LENGTH, HAIR);
  });

  // A box 2 L broad and 0.11 L deep whose far side stands 0.1 L within the inner rim, on each of the four
  // sides of the ring's middle; its two ends cross the ring. The ring is laid so that the box faces its half
  // way place: there the breadth's inner end lies 0.1 L from the box, between two covered stretches.
  it('a long box within a whole ring about (4, 4) that crosses the ring at both its ends, on each side of the middle: between the two covered stretches the ring rises to 0.1 L over the length', () => {
    const rows: readonly (readonly [string, number, LaidBox])[] = [
      ['under', -Math.PI / 2, { x0: 3, y0: 4 - 1.31, x1: 5, y1: 4 - 1.2 }],
      ['over', Math.PI / 2, { x0: 3, y0: 5.2, x1: 5, y1: 5.31 }],
      ['left', Math.PI, { x0: 4 - 1.31, y0: 3, x1: 4 - 1.2, y1: 5 }],
      ['right', 0, { x0: 5.2, y0: 3, x1: 5.31, y1: 5 }],
    ];
    const inner = 1.5 - WIDE;
    for (const [what, way, box] of rows) {
      const ringed = arc(4, 4, 1.5, way - Math.PI, way + Math.PI);
      // Covered where the inner rim has passed the box's far side and the outer has not passed its near one.
      const first = Math.acos(1.31 / inner);
      const last = Math.acos(1.2 / 1.5);
      same(covered(ringed, [box], 0), [[(Math.PI - last) * mid, (Math.PI - first) * mid], [(Math.PI + first) * mid, (Math.PI + last) * mid]], `${what}, covered`);
      const e = edgeEnds([ringed], [box], LENGTH, 0)[0]!;
      expect(said(e, Math.PI * mid), what).toBeCloseTo(0.1 / LENGTH, LOOSE);
    }
  });

  it('a part of a ring counted from more than a turn back of the start answers as the same part counted a turn on', () => {
    const K: LaidBox = { x0: 1.2, y0: 1.9, x1: 1.5, y1: 2.4 };
    const back = edgeEnds([arc(1, 1, 1.5, -6.5, -4)], [K], LENGTH, PAD)[0]!;
    const on = edgeEnds([arc(1, 1, 1.5, -6.5 + Math.PI * 2, -4 + Math.PI * 2)], [K], LENGTH, PAD)[0]!;
    expect(on.ramps.length).toBe(2);
    same(back.cut, on.cut, 'taken');
    same(rowsOf(back), rowsOf(on), 'ramps');
  });
});

describe('the sweep: a joint between the third piece and the fifth, among pieces that join nothing', () => {
  // Joint: "The ends by number (the piece's number twice; its first end even, its last odd)."
  it('five bars, the third and the fifth joined by name and the joint taken, the others far off: the two fade from nothing at the joint, the others answer nothing', () => {
    const five = [run(5, 5, 6, 5), run(5, 6, 6, 6), run(0, 0, 1, 0), run(5, 7, 6, 7), run(1.05, 0, 2, 0)];
    const e = edgeEnds(five, [], LENGTH, PAD, [{ a: 5, b: 8, taken: true }]);
    same(rowsOf(e[2]!), [[1 - LENGTH, 1, 1, 0]], 'the third');
    same(rowsOf(e[4]!), [[0, LENGTH, 0, 1]], 'the fifth');
    for (const i of [0, 1, 3]) expect(e[i], `${i}`).toEqual({ cut: [], ramps: [] });
  });
});

describe('the sweep: a pad that is no number, with a length', () => {
  // As covered's row above ("a pad that is no number, or under nothing: none"), asked of edgeEnds with a length.
  it('a pad that is no number, or under nothing: every answer is that of no pad', () => {
    const upright = bar(1, 2, 2, Math.PI / 2);
    const boxes: LaidBox[] = [{ x0: 0.5, y0: 1.75, x1: 1.5, y1: 2.5 }, { x0: 1.2, y0: 1.1, x1: 1.6, y1: 1.3 }];
    const want = edgeEnds([upright], boxes, LENGTH, 0);
    expect(want[0]!.ramps.length).toBeGreaterThan(0);
    for (const pad of [NaN, -0.5, Infinity, -Infinity]) expect(edgeEnds([upright], boxes, LENGTH, pad), `${pad}`).toEqual(want);
  });
});

describe('the sweep: a straight rise that bends to a slow one where a second box becomes the nearer', () => {
  // rampsOf: "the fewest straight runs from asked place to asked place that lie no farther than `NEAR_LAW` from
  // every asked strength they pass". The bend is an asked place; a run that passed it would lie DIP and more
  // under the law there. The test's own figures: the bend 0.1425 L after the first box, 0.02 L after the
  // second one's corner, a hair after an even eighth of the length, so that the next asked place lies far on.
  it('a box across a level bar and a box beside it past the first: the rise from the first ends where the second becomes the nearer, at that strength, and the next ramp begins there', () => {
    const H = WIDE / 2 + PAD;
    const END = 0.5;
    const BEND = END + 0.1425;
    const CORNER = BEND - 0.02;
    const gap = Math.sqrt(0.1425 * 0.1425 - 0.02 * 0.02);
    const boxes: LaidBox[] = [{ x0: 0.3, y0: -0.3, x1: END, y1: 0.3 }, { x0: 0.6, y0: H + gap, x1: CORNER, y1: 0.6 }];
    for (const k of [0, 1, 2, 3]) {
      const rows = rowsOf(edgeEnds([turnBar(bar(1, 0, 2, 0), k)], boxes.map((b) => turnBox(b, k)), LENGTH, PAD)[0]!);
      const rise = rows.filter((r) => Math.abs(r[0]! - END) < 1e-6);
      expect(rise.length, `turn ${k}: ${JSON.stringify(rows)}`).toBe(1);
      same(rise, [[END, BEND, 0, 0.1425 / LENGTH]], `turn ${k}, the rise`);
      const next = rows.filter((r) => Math.abs(r[0]! - BEND) < 1e-6);
      expect(next.length, `turn ${k}: ${JSON.stringify(rows)}`).toBe(1);
      expect(next[0]![2], `turn ${k}`).toBeCloseTo(0.1425 / LENGTH, HAIR);
      expect(next[0]![3], `turn ${k}`).toBeGreaterThan(next[0]![2]!);
      // The run that would pass the bend lies under the law there by more than the dip a ramp may have.
      const passed = next[0]![3]! * (BEND - END) / (next[0]![1]! - END);
      expect(0.1425 / LENGTH - passed, `turn ${k}`).toBeGreaterThan(DIP);
    }
  });
});

describe('the sweep: a ramp that passes the place where a second box becomes the nearest', () => {
  // rampsOf: "the fewest straight runs from asked place to asked place that lie no farther than `NEAR_LAW` from
  // every asked strength they pass". A box beside a level bar from `c` on, a gap `g` off, and a box across the
  // bar from `c + d` on: toward them the gap falls slowly by the first box's corner, then fast by the second
  // box's side, and a run that passes that bend is held by the place of the bend itself.
  // PLACES: how many places of each ramp are asked (the test's own). The law speaks of the places the file
  // asked; in these six settings a ramp lies within DIP of the gap at every place asked here too (MEASURED
  // Dec 11, 2026: 0.029 at the most).
  const PLACES = 200;
  const SETTINGS: readonly (readonly [number, number, number])[] = [[0.05, 0.05, 0.715], [0.1, 0.1, 0.72], [0.15, 0.15, 0.725], [0.2, 0.15, 0.71], [0.2, 0.2, 0.725], [0.25, 0.2, 0.71]];
  it('six settings at each quarter turn: no ramp lies farther than DIP from the gap over the length at any place of it', () => {
    const level = bar(1, 0, 2, 0);
    const H = WIDE / 2 + PAD;
    for (const [g, d, c] of SETTINGS) {
      for (const k of [0, 1, 2, 3]) {
        const p = turnBar(level, k);
        const boxes = [{ x0: c, y0: H + g, x1: 1.9, y1: 0.6 }, { x0: c + d, y0: -0.3, x1: c + d + 0.2, y1: 0.3 }].map((b) => turnBox(b, k));
        const e = edgeEnds([p], boxes, LENGTH, PAD)[0]!;
        expect(e.ramps.length, `g ${g}, d ${d}, c ${c}, turn ${k}`).toBeGreaterThan(1);
        for (const r of e.ramps) {
          for (let j = 0; j <= PLACES; j++) {
            const s = r.from + ((r.to - r.from) * j) / PLACES;
            const said = r.at + ((r.end - r.at) * j) / PLACES;
            expect(Math.abs(said - lawAt(p, s, boxes)), `g ${g}, d ${d}, c ${c}, turn ${k}: the ramp ${JSON.stringify(r)} at ${s}`).toBeLessThanOrEqual(DIP);
          }
        }
      }
    }
  });
});

describe('the cure of rows 19 and 21 of the sweep: the place where another box becomes the nearest, sought beside a covered place and more than once over', () => {
  // rampsOf: "between two asked places the place where another box becomes the nearest and the place where the
  // way comes to the fade's length are found by halving"; KINK_ROUNDS: "How many times over the places where
  // another box becomes the nearest are sought between two asked places."
  const level = bar(1, 0, 2, 0);
  const H = WIDE / 2 + PAD;
  const ask = (boxes: readonly LaidBox[], k: number): PieceEnds => edgeEnds([turnBar(level, k)], boxes.map((b) => turnBox(b, k)), LENGTH, PAD)[0]!;
  const TURNS = [0, 1, 2, 3];

  it('two boxes across a level bar with less than an eighth of the length between them: the bar rises from nothing to half the gap over the length at the middle, and falls again', () => {
    // The first gap holds none of the even places an eighth of the length apart, the second holds one.
    for (const [a, b] of [[1.014, 1.045], [1.02, 1.05]] as const) {
      const boxes = [{ x0: 0.8, y0: -0.3, x1: a, y1: 0.3 }, { x0: b, y0: -0.3, x1: 1.3, y1: 0.3 }];
      const top = (b - a) / 2 / LENGTH;
      for (const k of TURNS) same(rowsOf(ask(boxes, k)).filter((r) => r[0]! > a - 1e-6 && r[1]! < b + 1e-6), [[a, (a + b) / 2, 0, top], [(a + b) / 2, b, top, 0]], `${a} to ${b}, turn ${k}`);
    }
  });

  it('a box across a level bar and a box 0.008 L beside it: past the first the bar rises to the second one\'s gap over 0.008 L, and is flat from there', () => {
    const gap = 0.008;
    const boxes = [{ x0: 0.8, y0: -0.3, x1: 1, y1: 0.3 }, { x0: 0.9, y0: H + gap, x1: 1.5, y1: 0.5 }];
    for (const k of TURNS) same(rowsOf(ask(boxes, k)).filter((r) => r[0]! > 1 - 1e-6 && r[1]! < 1.5 + 1e-6), [[1, 1 + gap, 0, gap / LENGTH], [1 + gap, 1.5, gap / LENGTH, gap / LENGTH]], `turn ${k}`);
  });

  it('four boxes, the nearest of them changing three times within 0.021 L, in SHIFTS settings a hair apart: a ramp ends and the next begins at the middle change, with the gap there', () => {
    // Two boxes end before the stretch (at 0.97 and 0.975, gaps 0.002 and 0.01136) and two begin after it (at
    // 1.016 and 1.021, the same gaps the other way about): the nearest changes at 0.985, at 0.9955, the middle,
    // where the gap is greatest, and at 1.006. SHIFTS and HAIR_OFF are the test's own.
    const SHIFTS = 40;
    const HAIR_OFF = 1.37e-6;
    const top = Math.hypot(0.0205, 0.01136) / LENGTH;
    for (let i = 0; i < SHIFTS; i++) {
      const d = i * HAIR_OFF;
      const boxes: LaidBox[] = [
        { x0: 0.5, y0: H + 0.002, x1: 0.97 + d, y1: 0.4 }, { x0: 0.5, y0: -0.4, x1: 0.975 + d, y1: -H - 0.01136 },
        { x0: 1.016 + d, y0: -0.4, x1: 1.5, y1: -H - 0.01136 }, { x0: 1.021 + d, y0: H + 0.002, x1: 1.5, y1: 0.4 },
      ];
      const rows = rowsOf(ask(boxes, 0));
      const before = rows.filter((r) => Math.abs(r[1]! - (0.9955 + d)) < 1e-6);
      const after = rows.filter((r) => Math.abs(r[0]! - (0.9955 + d)) < 1e-6);
      expect([before.length, after.length], `shift ${i}: ${JSON.stringify(rows.filter((r) => r[1]! > 0.97 && r[0]! < 1.02))}`).toEqual([1, 1]);
      expect(before[0]![3], `shift ${i}`).toBeCloseTo(top, HAIR);
      expect(after[0]![2], `shift ${i}`).toBeCloseTo(top, HAIR);
    }
  });
});
