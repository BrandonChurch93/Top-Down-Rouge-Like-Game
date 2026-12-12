// THE SMALL ANSWERS OF hole.ts, ASKED BY THEMSELVES: rows of a sweep of hole.ts with changed copies (the
// keeper's row O2699; MARKS 251, Dec 11, 2026). The figures of what each row catches are in the record
// (work/reports/marks_painter.md).
//
// WHY: hole.test.ts and the tests of the painter ask hole.ts through whole marks; a changed copy of a small
// answer (a box with no ground, a fill's kept part) passes every test that reaches it.
//
// THE LAW ASKED, in the words of hole.ts:
//   boxHole: "A box on the ground by its lesser corner and its greater, as a hole to cut by ... or null
//   where it holds no ground: no width or no height."
//   keepOf: "What takes all of a shape but the part inside these lines (each `nx * x + ny * y` at most `c`)."
//   Cutter.meets: "Whether it takes more of the shape than a line"; Cutter.parts: "The shape less what it takes".
//   cutParts: "Null where the cutter does not meet the shape (it is laid as it came)."
//   partIn: "Gives true, and lays NOTHING, where the shape lies inside them all ... Else lays its part
//   through `lay`, in pieces side by side (none laid out over another, so nothing of it lies outside the
//   shape), nothing where none is left, and gives false."
//   evenSided (a slice of a ring with straight sides): "one box as wide as the shorter of the two, and beside
//   it two triangles with a right corner, each two unit triangles. Five pieces, where triangles from one
//   corner would be eight."
//   triangle: "One with two equal sides is one piece. Where the pieces are laid over their neighbours (`lap`
//   above 0), one with a sharp corner ...: that corner is one piece, its point at the corner and its two
//   equal sides as long as the shorter side there; what is left beyond it is a triangle again. ... Every
//   other is parted by the height on its longest side into two with a right corner, and each of those ...
//   into two with two equal sides". sharp: "nothing where it stands no higher over the base than half the lap".
//   side: "The part of a shape with no dent on one side of a line: where `nx * x + ny * y` is at most `c`
//   (`keep` 1) or at least `c` (`keep` -1)." minus: "A shape with no dent less the one inside these lines:
//   shapes with no dent that touch and do not lie over one another."
//   allOf: "Several that cut, as one: it meets what any of them meets, and takes what each takes, in their
//   order." "The shorter way of the first of them, where it has one: what it gives is cut by the others."
//   Cutter.slices: "Where it knows a shorter way than `parts` for a part of a true circle's ring: the part about
//   x, y of the radius `r` and the inner share `inner`, from the way `from` to the way `to` ... Null where it
//   knows none for this part (`parts` is then asked of it, slice by slice)." round: "The cutter's own
//   shorter way for a true circle's part: all the met slices that follow one another." "A run of slices the
//   cutter does not meet: one true sector." "A piece that is no true circle has no sector of its own".
//   SLICE_MOST: "A slice of a round piece is no wider than this" (an eighth of half a turn).
//   bands: "Gives false where the cutter meets none, or the radii are no rising lengths: the caller lays the
//   pieces as they came." "between each radius of `radii` and the next (rising; the first may be 0)".
//   bandsOf: "null for a sink that cuts nothing. The pieces go to the sink under every cut, less all that cuts
//   between, by this sink's own lengths; `wash`: through that sink's `wash` where it has one. Laid over their
//   neighbours as `cutSink` lays a piece: a wash and a piece at full strength are, a translucent one is not."
//   cutSink (holedSink's words): "A sink that lays every shape and every wash less the hole. All else of the
//   sink ... is the sink's own, read through. A picture is laid as it comes". "`lap`, `most`: ... a piece at
//   full strength ... and a piece of the wash ... A translucent piece through `add` lies beside its neighbours".
//   cutting: "Whether what is laid through this sink within `reach` of x, y is cut (`cutSink`, and its cutter
//   meets the square about that place). ... A reach that is no length above 0: every sink that cuts says yes."
//   away: "How far a place lies outside a card's own shape, 0 inside it". sideLines: "The line of the hole's
//   two long sides ...: along each, inside the hole and flush with the side, `wide` across, wherever the side
//   lies in the mark's paint (the card grown by `grown`)." The cards' own words are in shapes.ts (Card).
//   straight: "a rectangle no wider than [`bar`] is a BAR OF A LINE ... a bar's long sides are first moved IN
//   by the lap (`barIn`) and the bar then cut (`halved`): its pieces are laid out again to where the whole
//   bar's sides lie, and no further. Its two ends ... and the sides the cut makes lie out by the lap as
//   before." barIn: "no wider than `bar` and longer than `LONG` of its widths [2] ... null for any other, and
//   for one too thin to be moved in." halved: "what the cutter does not reach is laid as rectangles, their
//   long sides the bar's own".
//   lapped: "A straight piece laid over its neighbours: every side of a `tri` or a `box` moved out by `lap`,
//   so the piece as it was lies wholly inside the piece as it is laid. No corner moves further than `most`:
//   a corner of a triangle so sharp that it would is moved out by `most` along the line that halves it, and
//   the sides that meet there lie out by less than `lap` at that end (by `lap` at their other end, where that
//   corner is not sharp too). Gives the place and the two scales to lay it with; the turn stays."
//   cut: "One unit shape less what `cutter` takes, laid through `whole`. A shape this file has no cut for (the
//   marks lay none) is laid whole: more than hurts, never less." The header: "a round piece (a disc, half a
//   disc, a ring, a sector) is parted by angle about its own middle into slices ... what is not true is the
//   round rim of a met slice alone, which lies off its circle by no more than `tol`". The contract's unit
//   shapes: "disc: a round of radius 1. annulus: outer radius 1, `p0` its inner share. sector: outer radius 1
//   towards angle 0, `p0` its half angle in radians, `p1` its inner share."
//   round: "A slice's outer side lies off the circle by no more than `tol` in its middle." "The slices' width
//   is one of a ladder of halves" (of SLICE_MOST, an eighth of half a turn: "A slice of a round piece is no
//   wider than this, whatever the length it may lie off its circle by"). "A piece that is no true circle has
//   no sector of its own: every slice is laid straight."
//   round: "Slices cut as one shape are together no wider than this" (GROUP_MOST, a quarter turn). "Met slices
//   that follow one another are cut as one shape, no more of them than leave it without a dent and its
//   straight inner side no farther off the inner circle than `tol`". Cutter: "It is asked of shapes with no
//   dent alone."
//   holeOf: "The hole of an item, or null where it has none that cuts: no word, a hole with no length or no
//   width ..., or numbers that are no numbers". Hole: "its middle, the way of its length, half its length and
//   half its width"; the contract's hole: `size` half its width, `size2` half its length, `angle` its way.
//   laid: "A shape with no dent, laid: a rectangle as one box, every other as triangles from its first corner."
//
// THE TEST'S OWN FIGURES, none of them a number of the game or of numbers.ts: the corners of the boxes and of
// the square asked, and LEAST, an area under which a piece is nothing; the place, the sizes and the turn of
// the triangle and the box of row 2 (AT), and HAIR, the digits a sum of areas is held to.
import { describe, expect, it, vi } from 'vitest';
import { allOf, area, away, bandsOf, boxHole, cutParts, cutSink, cutting, holedSink, holeOf, keepOf, lapped, lessOf, minus, partIn, side, sideLines, type Cutter, type Hole, type Poly } from '../../../src/world/marks/hole';
import type { Card, Lay } from '../../../src/world/marks/shapes';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The square from 0, 0 to 1, 1, its corners in order round it. */
const SQUARE: Poly = [0, 0, 1, 0, 1, 1, 0, 1];
/** The lines `x at most at`, and with it `y at most at`. */
const leftOf = (at: number): [number, number, number] => [1, 0, at];
const under = (at: number): [number, number, number] => [0, 1, at];
const LEAST = 1e-9;

describe('row 1 of the sweep of hole.ts: a box as a hole, and the kept part of a fill', () => {
  it('boxHole: a box with ground is a level hole about its middle, half as long and half as wide', () => {
    expect(boxHole(1, 2, 4, 3)).toEqual({ x: 2.5, y: 2.5, ux: 1, uy: 0, half: 1.5, wide: 0.5 });
  });

  it('boxHole: no width or no height is no hole, each by itself, and so is a box laid backward or of no number', () => {
    expect(boxHole(1, 2, 1, 3)).toBeNull();
    expect(boxHole(1, 2, 4, 2)).toBeNull();
    expect(boxHole(4, 2, 1, 3)).toBeNull();
    expect(boxHole(1, 3, 4, 2)).toBeNull();
    expect(boxHole(Number.NaN, 2, 4, 3)).toBeNull();
    expect(boxHole(1, 2, 4, Number.NaN)).toBeNull();
  });

  it('keepOf: a shape wholly inside the lines is not met, and its kept part is the shape', () => {
    const keep = keepOf([leftOf(2), under(2)]);
    expect(keep.meets(SQUARE, 0)).toBe(false);
    expect(keep.parts(SQUARE, 0)).toEqual([SQUARE]);
  });

  it('keepOf: a shape wholly beyond a line is met and nothing of it is kept', () => {
    const keep = keepOf([leftOf(-1), under(2)]);
    expect(keep.meets(SQUARE, LEAST)).toBe(true);
    expect(keep.parts(SQUARE, LEAST)).toEqual([]);
    expect(keep.parts(SQUARE, 0)).toEqual([]);
  });

  it('keepOf: a shape a line crosses is met, and the kept part is the part inside, one shape', () => {
    const keep = keepOf([leftOf(0.5)]);
    expect(keep.meets(SQUARE, LEAST)).toBe(true);
    const parts = keep.parts(SQUARE, LEAST);
    expect(parts).toHaveLength(1);
    expect(area(parts[0]!)).toBe(0.5);
    for (let i = 0; i < parts[0]!.length; i += 2) expect(parts[0]![i]!).toBeLessThanOrEqual(0.5);
  });

  it('keepOf: a kept part no greater than the least area is nothing, and what is taken counts only above it', () => {
    // The kept half is 0.5 of area: at the least 0.5 it is nothing, a hair under it is a part.
    expect(keepOf([leftOf(0.5)]).parts(SQUARE, 0.5)).toEqual([]);
    expect(keepOf([leftOf(0.5)]).parts(SQUARE, 0.5 - LEAST)).toHaveLength(1);
    // A sliver with corners enough, under the least area: nothing.
    expect(keepOf([leftOf(1e-6)]).parts(SQUARE, 1e-3)).toEqual([]);
    // The taken half is 0.5 of area: at the least 0.5 the shape is not met, a hair under it is.
    expect(keepOf([leftOf(0.5)]).meets(SQUARE, 0.5)).toBe(false);
    expect(keepOf([leftOf(0.5)]).meets(SQUARE, 0.5 - LEAST)).toBe(true);
  });
});

/** A piece as it is laid: its corners in the ground's frame, by the unit shapes of the contract. */
type Laid = { shape: string; corners: [number, number][]; area: number };
const UNIT: Record<string, [number, number][]> = {
  box: [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]],
  tri: [[0.5, 0], [-0.5, 0.5], [-0.5, -0.5]],
};
const cornersOf = (shape: string, x: number, y: number, sx: number, sy: number, rot: number): [number, number][] =>
  UNIT[shape]!.map(([u, v]) => [x + u * sx * Math.cos(rot) - v * sy * Math.sin(rot), y + u * sx * Math.sin(rot) + v * sy * Math.cos(rot)]);
const collect = (): { lay: Lay; got: Laid[] } => {
  const got: Laid[] = [];
  const lay: Lay = (shape, x, y, sx, sy, rot) => {
    if (!UNIT[shape]) throw new Error(`a piece that is no box and no triangle: ${shape}`);
    got.push({ shape, corners: cornersOf(shape, x, y, sx, sy, rot), area: Math.abs(sx * sy) * (shape === 'tri' ? 0.5 : 1) });
  };
  return { lay, got };
};
/** The place, the sizes and the turn of the shape asked: none of them round, none of the game's. */
const AT = { x: 3, y: -2, sx: 2, sy: 1.2, rot: 0.7 };
const HAIR = 9;
/** The line that keeps the part of the shape at AT whose own first number is at most `u` (`keep` 1) or at least `u` (-1). */
const across = (u: number, keep: 1 | -1): readonly [number, number, number] => {
  const nx = Math.cos(AT.rot) * keep;
  const ny = Math.sin(AT.rot) * keep;
  return [nx, ny, nx * AT.x + ny * AT.y + u * AT.sx * keep];
};
/** How far a place lies beyond a line (above 0: beyond). */
const beyond = (line: readonly [number, number, number], [px, py]: [number, number]): number => line[0] * px + line[1] * py - line[2];
/** The three sides of the triangle at AT as lines that hold it. */
const triSides = (): [number, number, number][] => {
  const c = cornersOf('tri', AT.x, AT.y, AT.sx, AT.sy, AT.rot);
  const mx = (c[0]![0] + c[1]![0] + c[2]![0]) / 3;
  const my = (c[0]![1] + c[1]![1] + c[2]![1]) / 3;
  return c.map(([ax, ay], i) => {
    const [bx, by] = c[(i + 1) % 3]!;
    const len = Math.hypot(bx - ax, by - ay);
    let nx = (by - ay) / len;
    let ny = -(bx - ax) / len;
    if (nx * mx + ny * my > nx * ax + ny * ay) { nx = -nx; ny = -ny; }
    return [nx, ny, nx * ax + ny * ay];
  });
};

describe('row 2 of the sweep of hole.ts: what a cut lays of one shape, and the part of a triangle inside some lines', () => {
  it('cutParts: null where the cutter does not meet the shape; where it does, pieces that make up the rest', () => {
    // A box 2 by 1 about the middle of the ground, and what lies left of a line taken from it.
    expect(cutParts(lessOf([leftOf(-5)]), 0, 'box', 0, 0, 2, 1, 0)).toBeNull();
    const parts = cutParts(lessOf([leftOf(0.5)]), 0, 'box', 0, 0, 2, 1, 0);
    expect(parts).not.toBeNull();
    let sum = 0;
    for (const q of parts!) {
      sum += Math.abs(q.sx * q.sy) * (q.shape === 'tri' ? 0.5 : 1);
      for (const [px] of cornersOf(q.shape, q.x, q.y, q.sx, q.sy, q.rot)) expect(px).toBeGreaterThanOrEqual(0.5 - 1e-12);
    }
    expect(sum).toBeCloseTo(0.5, HAIR);
  });

  it('partIn: a triangle inside every line is said whole and nothing is laid, also where a box of its size would be crossed', () => {
    const { lay, got } = collect();
    expect(partIn(lay, 'tri', AT.x, AT.y, AT.sx, AT.sy, AT.rot, [across(0.75, 1)])).toBe(true);
    // The unit triangle with no turn, and the line through its point across it: the point lies ON the line.
    expect(partIn(lay, 'tri', 0, 0, 1, 1, 0, [[1, 0, 0.5]])).toBe(true);
    // Two lines that hold the unit triangle; a box as large has a corner beyond each.
    expect(partIn(lay, 'tri', 0, 0, 1, 1, 0, [[1, 1, 0.6], [1, -1, 0.6]])).toBe(true);
    expect(got).toEqual([]);
    // The same two lines do cross a box of that size.
    expect(partIn(lay, 'box', 0, 0, 1, 1, 0, [[1, 1, 0.6], [1, -1, 0.6]])).toBe(false);
    expect(got.length).toBeGreaterThan(0);
  });

  it('partIn: a triangle a line crosses is laid as its part inside, to the area and inside its own outline', () => {
    const whole = (AT.sx * AT.sy) / 2;
    const sides = triSides();
    // The line across the triangle at `u` of its own length: the part toward the base, then the part toward the point.
    for (const u of [-0.25, 0, 0.3]) {
      for (const keep of [1, -1] as const) {
        const line = across(u, keep);
        const { lay, got } = collect();
        expect(partIn(lay, 'tri', AT.x, AT.y, AT.sx, AT.sy, AT.rot, [line])).toBe(false);
        const tip = (0.5 - u) * (0.5 - u) * whole;
        expect(got.reduce((s, q) => s + q.area, 0)).toBeCloseTo(keep === 1 ? whole - tip : tip, HAIR);
        for (const q of got) for (const c of q.corners) {
          expect(beyond(line, c)).toBeLessThanOrEqual(1e-9);
          for (const s of sides) expect(beyond(s, c)).toBeLessThanOrEqual(1e-9);
        }
      }
    }
  });

  it('partIn: a triangle beyond a line, or with no more than a sliver inside it, lays nothing and is not said whole', () => {
    const { lay, got } = collect();
    expect(partIn(lay, 'tri', AT.x, AT.y, AT.sx, AT.sy, AT.rot, [across(-0.75, 1)])).toBe(false);
    expect(partIn(lay, 'tri', AT.x, AT.y, AT.sx, AT.sy, AT.rot, [across(-0.5, 1)])).toBe(false);
    expect(partIn(lay, 'tri', AT.x, AT.y, AT.sx, AT.sy, AT.rot, [across(-0.5 + 1e-14, 1)])).toBe(false);
    expect(got).toEqual([]);
  });
});

/** A cutter that leaves of any shape the one shape `p`: the door to how hole.ts lays a shape with no dent. */
const leaving = (p: Poly): Cutter => ({ meets: () => true, parts: () => [p] });
/** The pieces hole.ts lays for the shape `p`; `lap`, `most`: laid out over their neighbours by so much (0: side by side). */
const laidFor = (p: Poly, lap = 0, most = 0): Laid[] =>
  cutParts(leaving(p), 0, 'box', 0, 0, 1, 1, 0, 0, 0, lap, most)!.map((q) => {
    if (!UNIT[q.shape]) throw new Error(`a piece that is no box and no triangle: ${q.shape}`);
    return { shape: q.shape, corners: cornersOf(q.shape, q.x, q.y, q.sx, q.sy, q.rot), area: Math.abs(q.sx * q.sy) * (q.shape === 'tri' ? 0.5 : 1) };
  });
/** The lines that hold a shape with no dent, whichever way round its corners run. */
const holding = (p: Poly): [number, number, number][] => {
  const n = p.length / 2;
  let mx = 0;
  let my = 0;
  for (let i = 0; i < n; i++) { mx += p[i * 2]! / n; my += p[i * 2 + 1]! / n; }
  const out: [number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const ax = p[i * 2]!;
    const ay = p[i * 2 + 1]!;
    const bx = p[((i + 1) % n) * 2]!;
    const by = p[((i + 1) % n) * 2 + 1]!;
    const len = Math.hypot(bx - ax, by - ay);
    let nx = (by - ay) / len;
    let ny = -(bx - ax) / len;
    if (nx * mx + ny * my > nx * ax + ny * ay) { nx = -nx; ny = -ny; }
    out.push([nx, ny, nx * ax + ny * ay]);
  }
  return out;
};

describe('row 3 of the sweep of hole.ts: a slice with straight sides is five pieces', () => {
  // The slice: two level sides 4 and 2 long, 1 apart, the shorter over the middle of the longer; then turned and moved.
  const FLAT: [number, number][] = [[0, 0], [4, 0], [3, 1], [1, 1]];
  const TURN = 0.4;
  const corners = FLAT.map(([u, v]): [number, number] => [5 + u * Math.cos(TURN) - v * Math.sin(TURN), -3 + u * Math.sin(TURN) + v * Math.cos(TURN)]);
  const AREA = 3;

  it('from each corner and either way round: one box and four triangles, to the area, none outside the slice', () => {
    for (const round of [corners, [...corners].reverse()]) {
      for (let first = 0; first < 4; first++) {
        const p: Poly = [];
        for (let i = 0; i < 4; i++) p.push(...round[(first + i) % 4]!);
        const got = laidFor(p);
        expect(got.map((q) => q.shape).sort()).toEqual(['box', 'tri', 'tri', 'tri', 'tri']);
        expect(got.reduce((s, q) => s + q.area, 0)).toBeCloseTo(AREA, HAIR);
        const lines = holding(p);
        for (const q of got) for (const c of q.corners) for (const l of lines) expect(beyond(l, c)).toBeLessThanOrEqual(1e-9);
        // The box is as wide as the shorter level side and as high as the two lie apart.
        const box = got.find((q) => q.shape === 'box')!;
        expect(box.area).toBeCloseTo(2, HAIR);
      }
    }
  });
});

/** The three corners of a triangle from its corner `first`, the way round they came or the other. */
const turned = (t: [number, number][], first: number, back: boolean): Poly => {
  const round = back ? [...t].reverse() : t;
  const p: Poly = [];
  for (let i = 0; i < 3; i++) p.push(...round[(first + i) % 3]!);
  return p;
};
/** A shape's pieces: so many, to the shape's area, none outside it. */
const holds = (p: Poly, got: Laid[], count: number): void => {
  expect(got).toHaveLength(count);
  expect(got.reduce((s, q) => s + q.area, 0)).toBeCloseTo(area(p), HAIR);
  const lines = holding(p);
  for (const q of got) for (const c of q.corners) for (const l of lines) expect(beyond(l, c)).toBeLessThanOrEqual(1e-9);
};

describe('row 4 of the sweep of hole.ts: how a triangle is laid', () => {
  it('a triangle with two equal sides is one piece with its own corners, whichever corner comes first', () => {
    // Two sides of 5 from the point, a base of 6; turned and moved by the test's own figures.
    const flat: [number, number][] = [[4, 0], [0, 3], [0, -3]];
    const t = flat.map(([u, v]): [number, number] => [2 + u * Math.cos(1.1) - v * Math.sin(1.1), 7 + u * Math.sin(1.1) + v * Math.cos(1.1)]);
    for (const back of [false, true]) for (let first = 0; first < 3; first++) {
      const p = turned(t, first, back);
      const got = laidFor(p);
      holds(p, got, 1);
      expect(got[0]!.shape).toBe('tri');
      // Each corner of the triangle is a corner of the piece.
      for (const [x, y] of t) expect(Math.min(...got[0]!.corners.map(([qx, qy]) => Math.hypot(qx - x, qy - y)))).toBeLessThan(1e-9);
    }
  });

  it('every other triangle, laid side by side, is four pieces: a right one, a blunt one, a pointed one, a thin one', () => {
    const many: [number, number][][] = [
      [[0, 0], [4, 0], [0, 3]],
      [[0, 0], [5, 0], [-2, 1.5]],
      [[0, 0], [5, 0], [1.9, 3.7]],
      [[0, 0], [10, 0], [9, 1]],
    ];
    for (const flat of many) {
      const t = flat.map(([u, v]): [number, number] => [-1 + u * Math.cos(2.3) - v * Math.sin(2.3), 4 + u * Math.sin(2.3) + v * Math.cos(2.3)]);
      for (const back of [false, true]) for (let first = 0; first < 3; first++) {
        const p = turned(t, first, back);
        const got = laidFor(p);
        holds(p, got, 4);
        for (const q of got) expect(q.shape).toBe('tri');
      }
    }
  });

  it('a triangle of no more area than nothing lays nothing, and one of a little more is laid', () => {
    // The door's box is 1 by 1, so nothing is an area of 1e-12 (hole.ts, NOTHING).
    expect(laidFor([0, 0, 1, 0, 0.3, 1e-12])).toEqual([]);
    const p: Poly = [0, 0, 1, 0, 0.3, 1e-11];
    expect(laidFor(p).reduce((s, q) => s + q.area, 0)).toBeCloseTo(area(p), 20);
    expect(laidFor(p).length).toBeGreaterThan(0);
  });

  it('a shape of five corners is laid as three triangles from its first corner, to the area, none outside', () => {
    const p: Poly = [0, 0, 3, -1, 5, 1, 4, 4, 1, 3.5];
    const got = laidFor(p);
    // Three triangles with no two equal sides: four pieces each.
    holds(p, got, 12);
  });

  it('laid over its neighbours, a thin triangle gives its sharp corner as one piece first, and what is left as a triangle', () => {
    // The corner at 0, 0 is the sharp one (about 6 degrees); the shorter side there is the one to 9, 1.
    const flat: [number, number][] = [[0, 0], [10, 0], [9, 1]];
    const short = Math.hypot(9, 1);
    const LAP = 1e-9;
    for (const back of [false, true]) for (let first = 0; first < 3; first++) {
      const p = turned(flat, first, back);
      const got = laidFor(p, LAP, LAP);
      expect(got).toHaveLength(5);
      expect(got.reduce((s, q) => s + q.area, 0)).toBeCloseTo(area(p), 6);
      // The first piece: its point at the sharp corner, its two equal sides as long as the shorter side there.
      const [point, one, other] = got[0]!.corners as [[number, number], [number, number], [number, number]];
      expect(Math.hypot(point[0], point[1])).toBeLessThan(1e-6);
      expect(Math.hypot(one[0], one[1])).toBeCloseTo(short, 6);
      expect(Math.hypot(other[0], other[1])).toBeCloseTo(short, 6);
      // Its base ends on the two sides of the triangle from that corner.
      for (const [x, y] of [one, other]) expect(Math.min(Math.abs(y), Math.abs(y - x / 9))).toBeLessThan(1e-6);
    }
    // A triangle that is not thin (its sharpest corner over 30 degrees) is four pieces with a lap as without.
    expect(laidFor([0, 0, 5, 0, 1.9, 3.7], LAP, LAP)).toHaveLength(4);
  });

  it('what is left beyond the sharp corner is laid where it stands higher over that piece than half the lap, and not else', () => {
    // Beyond the sharp piece is left a sliver about 0.087 high.
    const p: Poly = [0, 0, 10, 0, 9.9, 0.5];
    expect(laidFor(p, 0.2, 0.2)).toHaveLength(1);
    expect(laidFor(p, 0.1, 0.1).length).toBeGreaterThan(1);
  });
});

/** Corners set down turned by `turn` about 0, 0 and then moved by `dx`, `dy`. */
const placed = (flat: [number, number][], turn: number, dx: number, dy: number): [number, number][] =>
  flat.map(([u, v]): [number, number] => [dx + u * Math.cos(turn) - v * Math.sin(turn), dy + u * Math.sin(turn) + v * Math.cos(turn)]);
/** The corners of a shape as one list, from its corner `first`, the way round they came or the other. */
const listed = (t: [number, number][], first: number, back: boolean): Poly => {
  const round = back ? [...t].reverse() : t;
  const p: Poly = [];
  for (let i = 0; i < round.length; i++) p.push(...round[(first + i) % round.length]!);
  return p;
};

describe('row 5 of the sweep of hole.ts: rows 3 and 4 asked off the middle of the ground, askew, and at their edges', () => {
  it('a rectangle is one box with the rectangle\'s own corners, from each corner and either way round', () => {
    const r = placed([[0, 0], [3, 0], [3, 1.4], [0, 1.4]], 0.9, 3, -4);
    for (const back of [false, true]) for (let first = 0; first < 4; first++) {
      const p = listed(r, first, back);
      const got = laidFor(p);
      holds(p, got, 1);
      expect(got[0]!.shape).toBe('box');
      for (const [x, y] of r) expect(Math.min(...got[0]!.corners.map(([qx, qy]) => Math.hypot(qx - x, qy - y)))).toBeLessThan(1e-9);
    }
  });

  it('a sliver with two equal sides, askew and off the middle: nothing at half of nothing, one piece a little above nothing', () => {
    // The base from 3, 2 to 4, 3; the point off its middle by `e` each way: the area is `e` (nothing is 1e-12).
    const sliver = (e: number): Poly => [3, 2, 4, 3, 3.5 - e, 2.5 + e];
    expect(laidFor(sliver(5e-13))).toEqual([]);
    expect(laidFor(sliver(1.25e-12))).toHaveLength(1);
  });

  it('a thin triangle askew and off the middle, laid over its neighbours: the sharp corner first, to the shorter side there', () => {
    const LAP = 1e-9;
    for (const scale of [1, 0.05]) {
      const [v, q, r] = placed([[0, 0], [10 * scale, 0], [9 * scale, 1 * scale]], 0.9, 3, -4) as [[number, number], [number, number], [number, number]];
      const short = Math.hypot(9, 1) * scale;
      for (const back of [false, true]) for (let first = 0; first < 3; first++) {
        const p = listed([v, q, r], first, back);
        const got = laidFor(p, LAP, LAP);
        expect(got).toHaveLength(5);
        expect(got.reduce((s, x) => s + x.area, 0)).toBeCloseTo(area(p), 6);
        const [point, one, other] = got[0]!.corners as [[number, number], [number, number], [number, number]];
        expect(Math.hypot(point[0] - v[0], point[1] - v[1])).toBeLessThan(1e-6);
        // The two ends of its base: as far from the corner as the shorter side is long, one on each side from it.
        const off = (end: [number, number], to: [number, number]): number =>
          Math.abs((end[0] - v[0]) * (to[1] - v[1]) - (end[1] - v[1]) * (to[0] - v[0])) / Math.hypot(to[0] - v[0], to[1] - v[1]);
        for (const end of [one, other]) {
          expect(Math.hypot(end[0] - v[0], end[1] - v[1])).toBeCloseTo(short, 6);
          expect(Math.min(off(end, q), off(end, r))).toBeLessThan(1e-6);
        }
        expect(off(one, q) + off(other, q)).toBeGreaterThan(1e-3 * scale);
      }
    }
  });

  it('a corner of 28 degrees is sharp and one of 32 is not (the sharpest corner of each, laid over its neighbours)', () => {
    const LAP = 1e-9;
    const corner = (deg: number): [number, number][] => placed([[0, 0], [10, 0], [6 * Math.cos((deg * Math.PI) / 180), 6 * Math.sin((deg * Math.PI) / 180)]], 0.9, 3, -4);
    const sharp = laidFor(listed(corner(28), 0, false), LAP, LAP);
    expect(sharp).toHaveLength(5);
    const v = corner(28)[0]!;
    expect(Math.hypot(sharp[0]!.corners[0]![0] - v[0], sharp[0]!.corners[0]![1] - v[1])).toBeLessThan(1e-6);
    expect(Math.hypot(sharp[0]!.corners[1]![0] - v[0], sharp[0]!.corners[1]![1] - v[1])).toBeCloseTo(6, 6);
    expect(laidFor(listed(corner(32), 0, false), LAP, LAP)).toHaveLength(4);
  });

  it('what is left beyond the sharp corner, askew and off the middle: laid a hair above half the lap, not a hair under it', () => {
    const flat: [number, number][] = [[0, 0], [10, 0], [9.9, 0.5]];
    // By the test's own road: the base of the sharp piece runs from `e` on the longer side to the end of the shorter; the longer side's end stands `high` over it.
    const far = Math.hypot(9.9, 0.5);
    const e: [number, number] = [far, 0];
    const high = Math.abs((9.9 - e[0]) * (0 - e[1]) - (0.5 - e[1]) * (10 - e[0])) / Math.hypot(9.9 - e[0], 0.5 - e[1]);
    expect(high).toBeGreaterThan(0.08);
    const p = listed(placed(flat, 0.9, 3, -4), 0, false);
    expect(laidFor(p, 2 * high * (1 + 1e-6), 1)).toHaveLength(1);
    expect(laidFor(p, 2 * high * (1 - 1e-6), 1).length).toBeGreaterThan(1);
  });

  it('a slice turned an eighth of a turn is five pieces to the area; a slice so small that its triangles are nothing is its box alone', () => {
    const slice: [number, number][] = [[0, 0], [4, 0], [3, 1], [1, 1]];
    for (let first = 0; first < 4; first++) {
      const p = listed(placed(slice, Math.PI / 4, 5, -3), first, false);
      holds(p, laidFor(p), 5);
    }
    // The same slice a millionth as large about the middle of the ground: the box is 2e-12 of area, each triangle beside it 5e-13 (nothing is 1e-12).
    const small = listed(placed(slice.map(([u, v]): [number, number] => [u * 1e-6, v * 1e-6]), 0.4, 0, 0), 0, false);
    const got = laidFor(small);
    expect(got.map((q) => q.shape)).toEqual(['box']);
    expect(got[0]!.area).toBeCloseTo(2e-12, 20);
  });
});

describe('row 6 of the sweep of hole.ts: the hole of an item, each number of it asked alone', () => {
  /** The test's own hole: its two ends, half its width, half its length, its way; none a number of the game. */
  const BOX = { x: 3, y: -2, x2: 5, y2: 4, size: 0.5, size2: 1.75, angle: 0.6 };
  const withHole = (over: Partial<typeof BOX>): WorldItem => ({ hole: { ...BOX, ...over } } as unknown as WorldItem);

  it('gives the middle of the two ends, the way of the angle, half the length and half the width', () => {
    const h = holeOf(withHole({}));
    expect(h).not.toBeNull();
    expect(h!.x).toBe(4);
    expect(h!.y).toBe(1);
    expect(h!.ux).toBeCloseTo(Math.cos(0.6), 15);
    expect(h!.uy).toBeCloseTo(Math.sin(0.6), 15);
    expect(h!.half).toBe(1.75);
    expect(h!.wide).toBe(0.5);
  });

  it('gives null with no word of a hole', () => {
    expect(holeOf({} as unknown as WorldItem)).toBeNull();
    expect(holeOf({ hole: undefined } as unknown as WorldItem)).toBeNull();
  });

  it('gives null where the width alone is nothing or less, and where the length alone is', () => {
    for (const none of [0, -0.5, Number.NaN]) {
      expect(holeOf(withHole({ size: none })), `size ${none}`).toBeNull();
      expect(holeOf(withHole({ size2: none })), `size2 ${none}`).toBeNull();
    }
  });

  it('gives a hole where the width and the length are small but above nothing', () => {
    const h = holeOf(withHole({ size: 0.25, size2: 0.125 }));
    expect(h).not.toBeNull();
    expect(h!.wide).toBe(0.25);
    expect(h!.half).toBe(0.125);
  });

  it('gives null where one number alone is no number: each end, the angle, the width, the length', () => {
    const none = [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY];
    for (const key of ['x', 'y', 'x2', 'y2', 'angle', 'size', 'size2'] as const) {
      for (const n of none) {
        if (n === Number.NEGATIVE_INFINITY && (key === 'size' || key === 'size2')) continue;
        expect(holeOf(withHole({ [key]: n })), `${key} ${n}`).toBeNull();
      }
    }
  });
});

describe('row 7 of the sweep of hole.ts: a line through the corners of a shape, and a sliver beyond a line', () => {
  it('a line through two corners of the square parts it into two triangles, each corner said once', () => {
    expect(side(SQUARE, 1, 1, 1, 1)).toEqual([0, 0, 1, 0, 0, 1]);
    expect(side(SQUARE, 1, 1, 1, -1)).toEqual([1, 0, 1, 1, 0, 1]);
  });

  it('a line that touches the square at one corner leaves that corner alone on its far side, said once, and the whole square on the other', () => {
    expect(side(SQUARE, 1, 1, 0, 1)).toEqual([0, 0]);
    expect(side(SQUARE, 1, 1, 0, -1)).toEqual(SQUARE);
    expect(side(SQUARE, 1, 1, 2, -1)).toEqual([1, 1]);
    expect(side(SQUARE, 1, 1, 2, 1)).toEqual(SQUARE);
  });

  it('a line along one side of the square leaves that side alone beyond it', () => {
    expect(side(SQUARE, 1, 0, 1, -1)).toEqual([1, 0, 1, 1]);
    expect(side(SQUARE, 1, 0, 1, 1)).toEqual(SQUARE);
  });

  it('a line across the square gives the two new corners where it crosses, on either side', () => {
    expect(side(SQUARE, 1, 0, 0.25, 1)).toEqual([0, 0, 0.25, 0, 0.25, 1, 0, 1]);
    expect(side(SQUARE, 1, 0, 0.25, -1)).toEqual([0.25, 0, 1, 0, 1, 1, 0.25, 1]);
  });

  it('the area is the same whichever way round the corners are said', () => {
    const back = [0, 1, 1, 1, 1, 0, 0, 0];
    expect(area(SQUARE)).toBe(1);
    expect(area(back)).toBe(1);
    expect(area([3, -2, 5, -2, 3, 1])).toBe(3);
    expect(area([3, 1, 5, -2, 3, -2])).toBe(3);
  });

  it('what is left beyond a line is given where it is more than `least`, and not where it is less', () => {
    const line = [leftOf(1 - 1e-6)];
    const kept = minus(SQUARE, line, 1e-7);
    expect(kept.length).toBe(1);
    expect(area(kept[0]!)).toBeCloseTo(1e-6, 12);
    expect(minus(SQUARE, line, 1e-5)).toEqual([]);
    // Nothing beyond at all: the line along the square's own side leaves a side, no shape.
    expect(minus(SQUARE, [leftOf(1)], 0)).toEqual([]);
    expect(minus(SQUARE, [leftOf(2)], 0)).toEqual([]);
  });
});

describe('row 8 of the sweep of hole.ts: several that cut, as one', () => {
  /** A cutter of the test's own: it takes everything by `parts`, and by its shorter way gives the square whole (none where the radius is nothing). */
  const greedy: Cutter = {
    meets: () => true,
    parts: () => [],
    slices: (_x, _y, r) => (r > 0 ? [SQUARE.slice()] : null),
  };
  const strip = lessOf([leftOf(0.25)]);

  it('none that cut meet nothing and leave the shape as it came', () => {
    const none = allOf([]);
    expect(none.meets(SQUARE, LEAST)).toBe(false);
    expect(none.parts(SQUARE, LEAST)).toEqual([SQUARE]);
    expect(none.slices).toBeUndefined();
  });

  it('one that cuts answers as itself', () => {
    const one = allOf([strip]);
    expect(one.meets(SQUARE, LEAST)).toBe(true);
    expect(one.parts(SQUARE, LEAST)).toEqual([[0.25, 0, 1, 0, 1, 1, 0.25, 1]]);
    expect(one.slices).toBeUndefined();
  });

  it('what the shorter way of the first gives is cut by the others, and not by the first again', () => {
    const both = allOf([greedy, strip]);
    expect(both.slices!(0, 0, 1, 0, 0, 1, 0.01, LEAST)).toEqual([[0.25, 0, 1, 0, 1, 1, 0.25, 1]]);
    expect(both.slices!(0, 0, 0, 0, 0, 1, 0.01, LEAST)).toBeNull();
    // By `parts` the first takes everything, and nothing is left for the second.
    expect(both.parts(SQUARE, LEAST)).toEqual([]);
  });

  it('there is no shorter way where the first has none, though a later one has', () => {
    expect(allOf([strip, greedy]).slices).toBeUndefined();
    expect(allOf([greedy, strip]).slices).toBeDefined();
  });
});

describe('row 9 of the sweep of hole.ts: a triangle with two sharp corners is cut at a sharp corner six times and no more', () => {
  it('ten pieces: six sharp corners, each smaller than the one before, and what is left parted by its height into two pairs', () => {
    const deg = Math.PI / 180;
    // The test's own triangle: a base of 10 with corners of 10 and of 14 degrees on it.
    const ac = (10 * Math.sin(14 * deg)) / Math.sin(24 * deg);
    const t = placed([[0, 0], [10, 0], [ac * Math.cos(10 * deg), ac * Math.sin(10 * deg)]], 0.9, 3, -4);
    for (const back of [false, true]) for (let first = 0; first < 3; first++) {
      const p = listed(t, first, back);
      const got = laidFor(p, 1e-9, 1e-9);
      expect(got.map((g) => g.shape)).toEqual(new Array(10).fill('tri'));
      expect(got.reduce((sum, g) => sum + g.area, 0)).toBeCloseTo(area(p), 6);
      for (let i = 1; i < 6; i++) expect(got[i]!.area, `piece ${i}`).toBeLessThan(got[i - 1]!.area);
      expect(got[7]!.area).toBeCloseTo(got[6]!.area, 12);
      expect(got[9]!.area).toBeCloseTo(got[8]!.area, 12);
      // The four of the height hold what the six corners left: more than the sixth corner's piece would leave to a seventh.
      expect(got[6]!.area + got[7]!.area + got[8]!.area + got[9]!.area).toBeGreaterThan(1e-7);
    }
  });
});

describe('row 10 of the sweep of hole.ts: the shorter way of a cutter for a part of a true circle', () => {
  /** The test's own round piece and what cuts it: all of the ground from half the radius on, to the piece's right. */
  const R = 2;
  const X = 3;
  const Y = -2;
  const TOL = 0.01;
  /** A slice is no wider than this (hole.ts, SLICE_MOST), and the cut's two ends on the circle lie a sixth of a turn from its way. */
  const SLICE = Math.PI / 8;
  const END = Math.PI / 3;
  /** The rectangle the shorter way gives, the test's own: it is laid as it is given. */
  const GIVEN: Poly = [X - 1, Y - 0.5, X + 0.25, Y - 0.5, X + 0.25, Y + 0.5, X - 1, Y + 0.5];
  type Asked = { x: number; y: number; r: number; inner: number; from: number; to: number; tol: number; least: number };
  const cutter = (give: (a: Asked) => Poly[] | null): { cutter: Cutter; asked: Asked[] } => {
    const plain = lessOf([[-1, 0, -(X + R / 2)]]);
    const asked: Asked[] = [];
    return {
      asked,
      cutter: {
        ...plain,
        slices: (x, y, r, inner, from, to, tol, least) => {
          const a = { x, y, r, inner, from, to, tol, least };
          asked.push(a);
          if (asked.length > 64) throw new Error('the shorter way is asked without end');
          return give(a);
        },
      },
    };
  };

  for (const rot of [0, 0.2, -0.45]) {
    it(`a disc turned ${rot}: asked once, of all the met slices together; what it gives is laid, and the rest is one true sector`, () => {
      const { cutter: c, asked } = cutter(() => [GIVEN.slice()]);
      const got = cutParts(c, TOL, 'disc', X, Y, R, R, rot)!;
      expect(asked).toHaveLength(1);
      const a = asked[0]!;
      expect([a.x, a.y, a.r, a.inner, a.tol]).toEqual([X, Y, R, 0, TOL]);
      expect(a.least).toBeGreaterThan(0);
      expect(a.least).toBeLessThan(1e-9);
      // The part asked holds the whole cut, and ends no farther beyond it than one slice (and the hair by which
      // a slice's holding shape stands out over the circle).
      expect(a.from).toBeLessThanOrEqual(-END);
      expect(a.from).toBeGreaterThan(-END - SLICE - 0.02);
      expect(a.to).toBeGreaterThanOrEqual(END);
      expect(a.to).toBeLessThan(END + SLICE + 0.02);
      expect(got).toHaveLength(2);
      const box = got.find((q) => q.shape === 'box')!;
      const want = [[X - 1, Y - 0.5], [X + 0.25, Y - 0.5], [X + 0.25, Y + 0.5], [X - 1, Y + 0.5]];
      const corners = cornersOf('box', box.x, box.y, box.sx, box.sy, box.rot);
      for (const [wx, wy] of want) expect(corners.some(([cx, cy]) => Math.hypot(cx - wx!, cy - wy!) < 1e-9), `the corner ${wx}, ${wy}`).toBe(true);
      // The rest of the turn: one true sector about the piece's own middle, from the end of the part asked round to its beginning.
      const sector = got.find((q) => q.shape === 'sector')!;
      expect([sector.x, sector.y, sector.sx, sector.sy]).toEqual([X, Y, R, R]);
      expect(sector.p1).toBe(0);
      expect(sector.p0).toBeCloseTo(Math.PI - (a.to - a.from) / 2, 9);
      expect(Math.cos(sector.rot)).toBeCloseTo(Math.cos((a.from + a.to) / 2 + Math.PI), 9);
      expect(Math.sin(sector.rot)).toBeCloseTo(Math.sin((a.from + a.to) / 2 + Math.PI), 9);
    });
  }

  it('a cut that lies across the place where the slices begin: the parts asked and the one true sector make a whole turn, no slice twice', () => {
    for (const rot of [0, 0.2, -0.45, 1.3]) {
      const asked: Asked[] = [];
      const left: Cutter = {
        ...lessOf([[1, 0, X - R / 2]]),
        slices: (x, y, r, inner, from, to, tol, least) => {
          asked.push({ x, y, r, inner, from, to, tol, least });
          if (asked.length > 64) throw new Error('the shorter way is asked without end');
          return [];
        },
      };
      const got = cutParts(left, TOL, 'disc', X, Y, R, R, rot)!;
      expect(got.map((q) => q.shape), `turned ${rot}`).toEqual(['sector']);
      expect(asked.length, `turned ${rot}`).toBeGreaterThan(0);
      expect(asked.length, `turned ${rot}`).toBeLessThanOrEqual(2);
      for (const a of asked) expect(a.to).toBeGreaterThan(a.from);
      const round = asked.reduce((sum, a) => sum + (a.to - a.from), 0);
      expect(round + got[0]!.p0! * 2, `turned ${rot}`).toBeCloseTo(Math.PI * 2, 9);
      // What is asked holds the cut: a third of a turn, and no more than a slice beyond each of its ends.
      expect(round).toBeGreaterThanOrEqual(END * 2);
      expect(round).toBeLessThan(END * 2 + SLICE * 2 + 0.04);
    }
  });

  it('where the shorter way gives null the cut is the one of a cutter that has none', () => {
    const { cutter: c, asked } = cutter(() => null);
    const plain = lessOf([[-1, 0, -(X + R / 2)]]);
    expect(cutParts(c, TOL, 'disc', X, Y, R, R, 0.2)).toEqual(cutParts(plain, TOL, 'disc', X, Y, R, R, 0.2));
    expect(asked.length).toBeGreaterThan(0);
  });

  it('where it gives nothing, nothing is laid of the met slices, and the rest is still its one true sector', () => {
    const { cutter: c } = cutter(() => []);
    const got = cutParts(c, TOL, 'disc', X, Y, R, R, 0.2)!;
    expect(got.map((q) => q.shape)).toEqual(['sector']);
  });

  it('a ring is asked with its inner share', () => {
    const { cutter: c, asked } = cutter(() => []);
    cutParts(c, TOL, 'annulus', X, Y, R, R, 0, 0.5);
    expect(asked.length).toBeGreaterThan(0);
    for (const a of asked) expect([a.x, a.y, a.r, a.inner]).toEqual([X, Y, R, 0.5]);
  });

  it('a piece that is no true circle is never asked of the shorter way', () => {
    const { cutter: c, asked } = cutter(() => [GIVEN.slice()]);
    const plain = lessOf([[-1, 0, -(X + R / 2)]]);
    expect(cutParts(c, TOL, 'disc', X, Y, R, R * 0.75, 0)).toEqual(cutParts(plain, TOL, 'disc', X, Y, R, R * 0.75, 0));
    expect(asked).toHaveLength(0);
  });
});

describe('row 11 of the sweep of hole.ts: a cone\'s pieces laid through a sink that cuts, as one cut', () => {
  type Call = { way: 'add' | 'wash'; words: unknown[] };
  /** A sink of the test's own that writes down what is laid through it; with a wash of its own, or with none. */
  const written = (withWash: boolean): { sink: WorldSink; calls: Call[] } => {
    const calls: Call[] = [];
    const sink: Record<string, unknown> = {
      add: (...words: unknown[]) => { calls.push({ way: 'add', words }); },
      picture: () => { throw new Error('a cone lays no picture'); },
    };
    if (withWash) sink['wash'] = (...words: unknown[]) => { calls.push({ way: 'wash', words }); };
    return { sink: sink as unknown as WorldSink, calls };
  };
  /** The test's own cone and cut: about X, Y towards its right, and all of the ground from 0.3 to the right of its middle on is taken. */
  const X = 3;
  const Y = -2;
  const HALF = 0.5;
  const RADII = [0.2, 0.6, 1];
  const TOL = 0.01;
  const LAP = 0.02;
  const MOST = 0.05;
  const COLOUR = 0x123456;
  const taking = (from: number): Cutter => lessOf([[-1, 0, -(X + from)]]);
  /** What a cone laid through a cut sink writes: the sink's lap, the strength, through the wash or not, the under sink with a wash or none. */
  const cone = (lap: number, alpha: number, wash: boolean, withWash: boolean, radii: readonly number[] = RADII): { met: boolean; calls: Call[] } => {
    const { sink, calls } = written(withWash);
    const bands = bandsOf(cutSink(sink, taking(0.3), TOL, lap, lap > 0 ? MOST : 0), COLOUR, alpha, wash);
    if (!bands) throw new Error('a sink that cuts gave no way to lay a cone');
    return { met: bands(X, Y, 0, HALF, radii), calls };
  };
  /** The ground the straight pieces written cover, each as it is laid. */
  const straightOf = (calls: Call[]): number =>
    calls.filter((c) => c.words[0] === 'tri' || c.words[0] === 'box').reduce((sum, c) => sum + Math.abs((c.words[3] as number) * (c.words[4] as number)) * (c.words[0] === 'tri' ? 0.5 : 1), 0);

  it('a sink that cuts nothing has no way to lay a cone as one cut', () => {
    expect(bandsOf(written(true).sink, COLOUR, 1)).toBeNull();
    expect(bandsOf(written(false).sink, COLOUR, 0.5, true)).toBeNull();
  });

  it('rising radii that the cutter meets are laid, in the colour and at the strength asked: two radii, three, the first at nothing', () => {
    for (const radii of [RADII, [0.2, 1], [0, 0.5, 1], [0, 0.45]]) {
      const { met, calls } = cone(0, 0.5, false, true, radii);
      expect(met, `${radii}`).toBe(true);
      expect(calls.length, `${radii}`).toBeGreaterThan(0);
      for (const c of calls) {
        expect(c.way).toBe('add');
        expect([c.words[6], c.words[7]]).toEqual([COLOUR, 0.5]);
      }
    }
  });

  it('radii that are no rising lengths give false and lay nothing', () => {
    const none: (readonly number[])[] = [[], [1], [-0.5, 1], [0, 1, 1], [0, 1, 0.5], [0.2, 0.6, 0.6], [1, 0.2], [Number.NaN, 1], [0, Number.NaN], [0.2, Number.NaN, 1], [0, 0]];
    for (const radii of none) {
      const { met, calls } = cone(0, 1, false, true, radii);
      expect(met, `[${radii}]`).toBe(false);
      expect(calls, `[${radii}]`).toEqual([]);
    }
  });

  it('a cone the cutter does not meet gives false and lays nothing', () => {
    const { sink, calls } = written(true);
    const bands = bandsOf(cutSink(sink, taking(1.5), TOL, LAP, MOST), COLOUR, 1)!;
    expect(bands(X, Y, 0, HALF, RADII)).toBe(false);
    expect(calls).toEqual([]);
  });

  it('a translucent cone lies beside its neighbours: number for number what a sink with no lap lays', () => {
    const lapped = cone(LAP, 0.5, false, true);
    expect(lapped.met).toBe(true);
    expect(lapped.calls).toEqual(cone(0, 0.5, false, true).calls);
    // And so where a wash is asked of a sink under the cut that has none.
    expect(cone(LAP, 0.5, true, false).calls).toEqual(cone(0, 0.5, false, false).calls);
  });

  it('a cone at full strength is laid over its neighbours: its straight pieces cover more than those laid side by side, its true sectors are the same', () => {
    const side = cone(0, 1, false, true).calls;
    const over = cone(LAP, 1, false, true).calls;
    expect(over.map((c) => [c.way, c.words[0]])).toEqual(side.map((c) => [c.way, c.words[0]]));
    expect(over.filter((c) => c.words[0] === 'sector')).toEqual(side.filter((c) => c.words[0] === 'sector'));
    expect(straightOf(side)).toBeGreaterThan(0);
    expect(straightOf(over)).toBeGreaterThan(straightOf(side) * 1.01);
  });

  it('a wash goes through the wash of the sink under the cut, laid over its neighbours whatever its strength', () => {
    const washed = cone(LAP, 0.5, true, true).calls;
    const full = cone(LAP, 1, false, true).calls;
    expect(washed.length).toBeGreaterThan(0);
    for (const c of washed) expect(c.way).toBe('wash');
    expect(washed.map((c) => c.words.map((w, i) => (i === 7 ? 1 : w)))).toEqual(full.map((c) => c.words));
    for (const c of washed) expect(c.words[7]).toBe(0.5);
  });

  it('a sink that cuts stood on one that cuts: the pieces go to the sink under both, less what either takes, by the upper one\'s lengths', () => {
    const upper = lessOf([[0, -1, -(Y - 0.05)]]);
    const two = written(true);
    const one = written(true);
    const stacked = bandsOf(cutSink(cutSink(two.sink, taking(0.3), 0.5, 0, 0), upper, TOL, LAP, MOST), COLOUR, 1)!;
    const together = bandsOf(cutSink(one.sink, allOf([upper, taking(0.3)]), TOL, LAP, MOST), COLOUR, 1)!;
    expect(stacked(X, Y, 0, HALF, RADII)).toBe(true);
    expect(together(X, Y, 0, HALF, RADII)).toBe(true);
    expect(two.calls.length).toBeGreaterThan(0);
    expect(two.calls).toEqual(one.calls);
    // Less what either takes: no corner of a straight piece stands in either's ground by more than the lap moves it.
    for (const c of two.calls) {
      if (c.words[0] !== 'tri' && c.words[0] !== 'box') continue;
      const [shape, x, y, sx, sy, rot] = c.words as [string, number, number, number, number, number];
      for (const [cx, cy] of cornersOf(shape, x, y, sx, sy, rot)) {
        expect(cx).toBeLessThan(X + 0.3 + MOST * 2);
        expect(cy).toBeLessThan(Y - 0.05 + MOST * 2);
      }
    }
    // The lower cut alone leaves ground above the upper one's line.
    const alone = cone(LAP, 1, false, true).calls.filter((c) => c.words[0] === 'tri' || c.words[0] === 'box');
    const high = alone.flatMap((c) => cornersOf(c.words[0] as string, c.words[1] as number, c.words[2] as number, c.words[3] as number, c.words[4] as number, c.words[5] as number)).map(([, cy]) => cy);
    expect(Math.max(...high)).toBeGreaterThan(Y + 0.1);
  });
});

describe('row 12 of the sweep of hole.ts: a sink that cuts, and whether it cuts near a place', () => {
  type Call = { way: 'add' | 'wash' | 'picture'; words: unknown[] };
  const written = (withWash: boolean): { sink: WorldSink; calls: Call[] } => {
    const calls: Call[] = [];
    const sink: Record<string, unknown> = {
      add: (...words: unknown[]) => { calls.push({ way: 'add', words }); },
      picture: (...words: unknown[]) => { calls.push({ way: 'picture', words }); },
      own: 'the sink\'s own word',
    };
    if (withWash) sink['wash'] = (...words: unknown[]) => { calls.push({ way: 'wash', words }); };
    return { sink: sink as unknown as WorldSink, calls };
  };
  /** The test's own cut: all of the ground from x = 4 on is taken. A box about 3, -2 of 4 by 1 is cut by it; one about -3, -2 is not. */
  const taking = lessOf([[-1, 0, -4]]);
  const LAP = 0.02;
  const MOST = 0.05;
  const COLOUR = 0x654321;
  const groundOf = (calls: Call[]): number =>
    calls.reduce((sum, c) => sum + Math.abs((c.words[3] as number) * (c.words[4] as number)) * (c.words[0] === 'tri' ? 0.5 : 1), 0);

  it('a shape the cutter does not meet is laid as it came, number for number, by add and by wash', () => {
    const { sink, calls } = written(true);
    const cut = cutSink(sink, taking, 0.01, LAP, MOST);
    cut.add('box', -3, -2, 4, 1, 0.3, COLOUR, 1, 0.25, 0.75);
    cut.wash!('sector', -3, -2, 2, 2, 0.3, COLOUR, 0.5, 0.4, 0.5);
    expect(calls).toEqual([
      { way: 'add', words: ['box', -3, -2, 4, 1, 0.3, COLOUR, 1, 0.25, 0.75] },
      { way: 'wash', words: ['sector', -3, -2, 2, 2, 0.3, COLOUR, 0.5, 0.4, 0.5] },
    ]);
  });

  it('a box the cutter meets is laid less what it takes, in its colour and at its strength: side by side where it is translucent, over its neighbours at full strength', () => {
    const lay = (lap: number, alpha: number): Call[] => {
      const { sink, calls } = written(true);
      cutSink(sink, taking, 0.01, lap, lap > 0 ? MOST : 0).add('box', 3, -2, 4, 1, 0, COLOUR, alpha);
      return calls;
    };
    const side = lay(0, 0.5);
    expect(side.length).toBeGreaterThan(0);
    for (const c of side) expect([c.way, c.words[6], c.words[7]]).toEqual(['add', COLOUR, 0.5]);
    // What is left of the box: from x = 1 to x = 4, 1 wide.
    expect(groundOf(side)).toBeCloseTo(3, 9);
    expect(lay(LAP, 0.5)).toEqual(side);
    const full = lay(LAP, 1);
    for (const c of full) expect([c.way, c.words[6], c.words[7]]).toEqual(['add', COLOUR, 1]);
    expect(groundOf(full)).toBeGreaterThan(3 + LAP);
    expect(groundOf(lay(0, 1))).toBeCloseTo(3, 9);
  });

  it('a wash is laid less what the cutter takes through the sink\'s wash, over its neighbours whatever its strength', () => {
    const lay = (lap: number, alpha: number): Call[] => {
      const { sink, calls } = written(true);
      cutSink(sink, taking, 0.01, lap, lap > 0 ? MOST : 0).wash!('box', 3, -2, 4, 1, 0, COLOUR, alpha);
      return calls;
    };
    const side = lay(0, 0.5);
    expect(side.length).toBeGreaterThan(0);
    for (const c of side) expect([c.way, c.words[6], c.words[7]]).toEqual(['wash', COLOUR, 0.5]);
    expect(groundOf(side)).toBeCloseTo(3, 9);
    expect(groundOf(lay(LAP, 0.5))).toBeGreaterThan(3 + LAP);
  });

  it('a sink with no wash has none when it cuts, and all else of it is read through', () => {
    const none = cutSink(written(false).sink, taking, 0.01);
    expect(none.wash).toBeUndefined();
    const some = cutSink(written(true).sink, taking, 0.01);
    expect(typeof some.wash).toBe('function');
    expect((some as unknown as { own: string }).own).toBe('the sink\'s own word');
  });

  it('a picture is laid as it comes, every word of it', () => {
    const { sink, calls } = written(true);
    const words = ['a frame', 5, -2, 1.5, 2.5, 0.3, 0xabcdef, 0.75, 0.5, 1, true, 0.125] as const;
    cutSink(sink, taking, 0.01, LAP, MOST).picture(...words);
    expect(calls).toEqual([{ way: 'picture', words: [...words] }]);
  });

  it('a sink that cuts nothing cuts nowhere; one that cuts, where its cutter meets the square about the place', () => {
    const { sink } = written(true);
    const cut = cutSink(sink, taking, 0.01);
    expect(cutting(sink, 5, 0, 1)).toBe(false);
    expect(cutting(sink, 5, 0, 0)).toBe(false);
    expect(cutting(cut, 5, 0, 1)).toBe(true);
    // The square about 3.5 with a reach of 1 stands half a length into what is taken; with a reach of 0.25 it does not touch it.
    expect(cutting(cut, 3.5, 7, 1)).toBe(true);
    expect(cutting(cut, 3.5, 7, 0.25)).toBe(false);
    expect(cutting(cut, -3, -2, 1)).toBe(false);
    // The square, not the round: a place whose square alone reaches the corner of a slanted cut.
    const slant = cutSink(sink, lessOf([[-1, -1, -1.7]]), 0.01);
    expect(cutting(slant, 0, 0, 1)).toBe(true);
    expect(cutting(slant, 0, 0, 0.8)).toBe(false);
  });

  it('a reach that is no length above 0, or a place that is no number: every sink that cuts says yes', () => {
    const cut = cutSink(written(true).sink, taking, 0.01);
    for (const reach of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) expect(cutting(cut, -3, -2, reach), `reach ${reach}`).toBe(true);
    expect(cutting(cut, Number.NaN, -2, 1)).toBe(true);
    expect(cutting(cut, Number.POSITIVE_INFINITY, -2, 1)).toBe(true);
    expect(cutting(cut, -3, Number.NaN, 1)).toBe(true);
    expect(cutting(cut, -3, Number.NEGATIVE_INFINITY, 1)).toBe(true);
  });

  it('a sink that cuts stood on one that cuts is cut where either cutter meets, and lays less what both take', () => {
    const { sink, calls } = written(true);
    const lower = cutSink(sink, taking, 0.01);
    const both = cutSink(lower, lessOf([[0, 1, -6]]), 0.01);
    expect(cutting(both, 5, 0, 1)).toBe(true);
    expect(cutting(both, -3, -7, 1)).toBe(true);
    expect(cutting(both, -3, 0, 1)).toBe(false);
    expect(cutting(lower, -3, -7, 1)).toBe(false);
    // A box from x = 1 to 5 and y = -7 to -5: the upper takes its half under y = -6, the lower its part beyond x = 4.
    both.add('box', 3, -6, 4, 2, 0, COLOUR, 0.5);
    expect(groundOf(calls)).toBeCloseTo(3, 9);
  });
});

describe('row 13 of the sweep of hole.ts: how far a place lies outside a card, and the lines of a hole\'s long sides', () => {
  /** The test's own cards, about 3, -2: none a card of the game. */
  const CX = 3;
  const CY = -2;
  const far = (card: Card, dx: number, dy: number): number => away(card, CX + dx, CY + dy);

  it('a round card: nothing inside it, the way to its rim outside it, the way to its inner rim inside its hole', () => {
    const disc: Card = { kind: 'round', x: CX, y: CY, r: 2, hole: 0 };
    expect(far(disc, 0, 0)).toBe(0);
    expect(far(disc, 1.2, -1.6)).toBe(0);
    expect(far(disc, 3, 4)).toBeCloseTo(3, 12);
    expect(far(disc, -5, 0)).toBeCloseTo(3, 12);
    const ring: Card = { kind: 'round', x: CX, y: CY, r: 2, hole: 0.5 };
    expect(far(ring, 0, 0)).toBeCloseTo(0.5, 12);
    expect(far(ring, 0, 0.2)).toBeCloseTo(0.3, 12);
    expect(far(ring, 0.6, 0.8)).toBe(0);
    expect(far(ring, 0, -6)).toBeCloseTo(4, 12);
    // A hole under nothing is no hole.
    expect(far({ kind: 'round', x: CX, y: CY, r: 2, hole: -1 }, 0, 0)).toBe(0);
  });

  it('a lane with round ends: the way to its middle line less its half width, beside it and beyond its ends', () => {
    const lane: Card = { kind: 'lane', x: CX, y: CY, x2: CX + 4, y2: CY, r: 1 };
    expect(far(lane, 2, 0.5)).toBe(0);
    expect(far(lane, 2, 3)).toBeCloseTo(2, 12);
    expect(far(lane, 2, -3)).toBeCloseTo(2, 12);
    expect(far(lane, 7, 0)).toBeCloseTo(2, 12);
    expect(far(lane, -3, 0)).toBeCloseTo(2, 12);
    expect(far(lane, 7, 4)).toBeCloseTo(4, 12);
    expect(far(lane, -3, -4)).toBeCloseTo(4, 12);
    // A lane shorter than one length, and one whose two ends are one place.
    const short: Card = { kind: 'lane', x: CX, y: CY, x2: CX + 0.5, y2: CY, r: 0.25 };
    expect(far(short, 2, 0)).toBeCloseTo(1.25, 12);
    expect(far(short, 0.25, 1)).toBeCloseTo(0.75, 12);
    const dot: Card = { kind: 'lane', x: CX, y: CY, x2: CX, y2: CY, r: 0.25 };
    expect(far(dot, 3, 4)).toBeCloseTo(4.75, 12);
    expect(far(dot, 0.1, 0)).toBe(0);
  });

  it('a lane with square ends: the way to its rectangle, to a side and to a corner; and to the rectangle said whole', () => {
    const lane: Card = { kind: 'lane', x: CX, y: CY, x2: CX + 4, y2: CY, r: 1, square: true };
    expect(far(lane, 2, 0.5)).toBe(0);
    expect(far(lane, 4.9, -0.9)).toBe(0);
    expect(far(lane, 2, 3)).toBeCloseTo(2, 12);
    expect(far(lane, 7, 0)).toBeCloseTo(2, 12);
    expect(far(lane, -3, 0)).toBeCloseTo(2, 12);
    expect(far(lane, 8, 5)).toBeCloseTo(5, 12);
    expect(far(lane, -4, -5)).toBeCloseTo(5, 12);
    // Said whole: it reaches a quarter beyond each end, and its length lies a quarter turn from the line of its ends.
    const said: Card = { kind: 'lane', x: CX, y: CY, x2: CX + 4, y2: CY, r: 1, square: true, reach: 0.25, way: Math.PI / 2 };
    expect(far(said, 2, 2.2)).toBe(0);
    expect(far(said, 2, 5)).toBeCloseTo(2.75, 12);
    expect(far(said, 2, -5)).toBeCloseTo(2.75, 12);
    expect(far(said, 5, 0)).toBeCloseTo(2, 12);
    expect(far(said, 6, 6.25)).toBeCloseTo(5, 12);
  });

  it('a wedge: within its angle as a round card, beside it the way to its nearer side, and its way may be any turn', () => {
    const DIR = 0.4;
    const wedge: Card = { kind: 'wedge', x: CX, y: CY, r: 2, hole: 0.5, dir: DIR, half: 0.5 };
    const at = (d: number, turn: number): number => away(wedge, CX + Math.cos(DIR + turn) * d, CY + Math.sin(DIR + turn) * d);
    expect(at(1, 0.3)).toBe(0);
    expect(at(1, -0.45)).toBe(0);
    expect(at(3, 0.2)).toBeCloseTo(1, 12);
    expect(at(0.2, -0.2)).toBeCloseTo(0.3, 12);
    // Beside it: the foot of the place on the nearer side.
    expect(at(1, 1.2)).toBeCloseTo(Math.sin(0.7), 12);
    expect(at(1, -1.2)).toBeCloseTo(Math.sin(0.7), 12);
    expect(at(1.5, 0.9)).toBeCloseTo(1.5 * Math.sin(0.4), 12);
    // Behind it: the nearer side's inner end.
    expect(at(1, Math.PI)).toBeCloseTo(Math.hypot(1 + 0.5 * Math.cos(0.5), 0.5 * Math.sin(0.5)), 12);
    // Beyond the rim and beside the angle: the nearer side's outer end.
    expect(at(4, 0.5 + 1e-9)).toBeCloseTo(2, 6);
    // The same wedge with its way said a turn more, and a turn less.
    for (const more of [Math.PI * 2, -Math.PI * 2, Math.PI * 6]) {
      const said: Card = { ...wedge, dir: DIR + more };
      expect(away(said, CX + Math.cos(DIR + 0.3) * 3, CY + Math.sin(DIR + 0.3) * 3)).toBeCloseTo(1, 9);
      expect(away(said, CX + Math.cos(DIR + 1.2), CY + Math.sin(DIR + 1.2))).toBeCloseTo(Math.sin(0.7), 9);
    }
    // A way near half a turn: a place just across where the angles begin again lies within the angle.
    const back: Card = { ...wedge, dir: 3 };
    expect(away(back, CX + Math.cos(-3.1) * 3, CY + Math.sin(-3.1) * 3)).toBeCloseTo(1, 12);
    // Half a turn to each side: all round.
    const all: Card = { ...wedge, half: Math.PI };
    expect(away(all, CX - 3, CY)).toBeCloseTo(1, 12);
    expect(away(all, CX, CY - 0.2)).toBeCloseTo(0.3, 12);
  });

  /** A hole of the test's own through the middle of the card: 5 to each side along its way, half a length to each side across. */
  const holeAt = (turn: number, half = 5): Hole => ({ x: CX, y: CY, ux: Math.cos(turn), uy: Math.sin(turn), half, wide: 0.5 });
  type Box = { shape: string; x: number; y: number; sx: number; sy: number; rot: number };
  const lines = (hole: Hole, card: Card, grown: number, wide: number): Box[] => {
    const got: Box[] = [];
    sideLines((shape, x, y, sx, sy, rot) => { got.push({ shape, x, y, sx, sy, rot }); }, hole, card, grown, wide);
    return got;
  };
  const DISC: Card = { kind: 'round', x: CX, y: CY, r: 2, hole: 0 };

  it('a hole through a round card: one line along each long side, inside the hole and flush with the side, as long as the side lies in the grown paint', () => {
    for (const turn of [0, 0.6, -2.2]) {
      const hole = holeAt(turn);
      const got = lines(hole, DISC, 0.25, 0.1);
      expect(got).toHaveLength(2);
      const long = 2 * Math.sqrt(2.25 * 2.25 - 0.25);
      for (const b of got) {
        expect(b.shape).toBe('box');
        expect(b.sx).toBeCloseTo(long, 6);
        expect(b.sy).toBe(0.1);
        expect(Math.cos(b.rot)).toBeCloseTo(hole.ux, 12);
        expect(Math.sin(b.rot)).toBeCloseTo(hole.uy, 12);
        // Its middle: 0.45 from the hole's middle line (flush with the side at 0.5, 0.1 across), at the middle of the side.
        const along = (b.x - CX) * hole.ux + (b.y - CY) * hole.uy;
        const across = -(b.x - CX) * hole.uy + (b.y - CY) * hole.ux;
        expect(along).toBeCloseTo(0, 6);
        expect(Math.abs(across)).toBeCloseTo(0.45, 12);
      }
      const sides = got.map((b) => Math.sign(-(b.x - CX) * hole.uy + (b.y - CY) * hole.ux)).sort();
      expect(sides).toEqual([-1, 1]);
    }
  });

  it('no line where it has no width; a line wider than half the hole is half the hole wide', () => {
    for (const none of [0, -0.1, Number.NaN]) expect(lines(holeAt(0), DISC, 0.25, none), `wide ${none}`).toEqual([]);
    const got = lines(holeAt(0), DISC, 0.25, 3);
    expect(got).toHaveLength(2);
    for (const b of got) {
      expect(b.sy).toBe(0.5);
      expect(Math.abs(b.y - CY)).toBeCloseTo(0.25, 12);
    }
  });

  it('a hole that ends inside the paint: the line runs the side\'s whole length; one that lies outside the paint has no line', () => {
    const got = lines(holeAt(0, 1), DISC, 0.25, 0.1);
    expect(got).toHaveLength(2);
    for (const b of got) {
      expect(b.sx).toBeCloseTo(2, 12);
      expect(b.x).toBeCloseTo(CX, 12);
    }
    const off: Hole = { ...holeAt(0), y: CY + 4 };
    expect(lines(off, DISC, 0.25, 0.1)).toEqual([]);
    // The paint grown: a side 2.2 from the middle lies outside the card and inside the card grown by a quarter.
    const rim: Hole = { ...holeAt(0), y: CY + 2.7 };
    expect(lines(rim, DISC, 0, 0.1)).toEqual([]);
    const grown = lines(rim, DISC, 0.25, 0.1);
    expect(grown).toHaveLength(1);
    expect(grown[0]!.y).toBeCloseTo(CY + 2.25, 12);
    expect(grown[0]!.sx).toBeCloseTo(2 * Math.sqrt(2.25 * 2.25 - 2.2 * 2.2), 6);
  });

  it('a hole through a ring: two lines along each long side, where the side lies in the ring\'s grown paint', () => {
    const ring: Card = { kind: 'round', x: CX, y: CY, r: 2, hole: 1.2 };
    const got = lines(holeAt(0), ring, 0.25, 0.1);
    expect(got).toHaveLength(4);
    const near = Math.sqrt(0.95 * 0.95 - 0.25);
    const rim = Math.sqrt(2.25 * 2.25 - 0.25);
    for (const b of got) {
      expect(b.sx).toBeCloseTo(rim - near, 6);
      expect(Math.abs(b.x - CX)).toBeCloseTo((rim + near) / 2, 6);
      expect(Math.abs(b.y - CY)).toBeCloseTo(0.45, 12);
    }
    expect(got.map((b) => [Math.sign(b.x - CX), Math.sign(b.y - CY)]).sort()).toEqual([[-1, -1], [-1, 1], [1, -1], [1, 1]]);
  });
});

describe('row 14 of the sweep of hole.ts: a bar of a line, whichever of its sides is said first', () => {
  /** The test's own bar: about BX, BY, turned TH, 4 long and 0.2 wide; and what cuts it, a slanted line near its far end. */
  const BX = 3;
  const BY = -2;
  const TH = 0.7;
  const LAP = 0.02;
  const MOST = 0.05;
  const COS = Math.cos(TH);
  const SIN = Math.sin(TH);
  /** A place of the ground in the bar's own frame: along it, and across it. */
  const framed = ([x, y]: [number, number]): [number, number] => [(x - BX) * COS + (y - BY) * SIN, -(x - BX) * SIN + (y - BY) * COS];
  /** All the ground with `along + across / 2` at least `at`, in the bar's frame. */
  const slant = (at: number): Cutter => lessOf([[-(COS - SIN / 2), -(SIN + COS / 2), -(at + BX * (COS - SIN / 2) + BY * (SIN + COS / 2))]]);
  /** The pieces laid for a box `long` by `wide` at the bar's place, in the bar's frame; `tall`: the same ground said with its short side first. */
  const piecesOf = (long: number, wide: number, tall: boolean, bar: number, at = 1.2): [number, number][][] => {
    const got = tall ? cutParts(slant(at), 0, 'box', BX, BY, wide, long, TH + Math.PI / 2, 0, 0, LAP, MOST, bar) : cutParts(slant(at), 0, 'box', BX, BY, long, wide, TH, 0, 0, LAP, MOST, bar);
    if (!got) throw new Error('the cutter did not meet the box');
    return got.map((q) => cornersOf(q.shape, q.x, q.y, q.sx, q.sy, q.rot).map(framed));
  };
  /** How far across the bar the pieces reach at one place along it: the farthest of the two sides. */
  const reachAt = (pieces: [number, number][][], u: number): number => {
    let most = 0;
    for (const piece of pieces) for (let i = 0; i < piece.length; i++) {
      const [ax, ay] = piece[i]!;
      const [bx, by] = piece[(i + 1) % piece.length]!;
      if ((ax - u) * (bx - u) > 0 || ax === bx) continue;
      most = Math.max(most, Math.abs(ay + ((by - ay) * (u - ax)) / (bx - ax)));
    }
    return most;
  };
  /** Whether a place lies in a piece (its corners in order round it, either way). */
  const within = (piece: [number, number][], u: number, v: number): boolean => {
    let plus = 0;
    let minus = 0;
    for (let i = 0; i < piece.length; i++) {
      const [ax, ay] = piece[i]!;
      const [bx, by] = piece[(i + 1) % piece.length]!;
      const side = (bx - ax) * (v - ay) - (by - ay) * (u - ax);
      if (side > 1e-9) plus++;
      else if (side < -1e-9) minus++;
    }
    return plus === 0 || minus === 0;
  };

  for (const tall of [false, true]) {
    const said = tall ? 'its short side said first' : 'its long side said first';
    it(`a bar, ${said}: its pieces lie out to the whole bar's long sides and no further, and cover all the cutter leaves`, () => {
      const pieces = piecesOf(4, 0.2, tall, 0.5);
      expect(pieces.length).toBeGreaterThan(1);
      // Along the bar, away from the cut: out to the whole bar's own sides, and no further.
      for (const u of [-1.9, -1, 0, 0.5]) expect(reachAt(pieces, u), `at ${u} along it`).toBeCloseTo(0.1, 9);
      // Beside the cut a corner of a piece may stand out, by no more than a corner may move.
      expect(Math.max(...pieces.flat().map(([, v]) => Math.abs(v)))).toBeLessThan(0.1 - LAP + MOST);
      // Its near end, where its neighbours stand, lies out by the lap as before.
      expect(Math.min(...pieces.flat().map(([u]) => u))).toBeCloseTo(-2 - LAP, 9);
      // The sides the cut makes lie out too, by no more than a corner may move.
      for (const [u, v] of pieces.flat()) expect(u + v / 2).toBeLessThan(1.2 + MOST * 2);
      // Every place of the bar that the cutter leaves lies in a piece.
      for (let i = 0; i <= 160; i++) for (let j = 0; j <= 10; j++) {
        const u = -2 + (i / 160) * 4;
        const v = -0.1 + (j / 10) * 0.2;
        if (u + v / 2 > 1.2) continue;
        // Beside the cut alone, no farther from it than two widths, the pieces may lie short of the bar's sides by the lap.
        if (Math.abs(v) > 0.1 - LAP - 1e-9 && u > 0.8) continue;
        expect(pieces.some((piece) => within(piece, u, v)), `the place ${u}, ${v}`).toBe(true);
      }
      // What the cutter does not reach is laid as rectangles whose long sides are the bar's own.
      const whole = pieces.filter((piece) => piece.length === 4 && piece.every(([u]) => u < 1));
      expect(whole.length).toBeGreaterThan(0);
      for (const piece of whole) expect(Math.max(...piece.map(([, v]) => Math.abs(v)))).toBeCloseTo(0.1, 9);
    });

    it(`no bar, ${said}: a box wider than the bar, one too thin to be moved in, and one no longer than two of its widths are laid out over their own long sides`, () => {
      // Out over the box's own side by a good part of the lap (a thin piece's sharp corner holds its long side back from the whole of it).
      const out = LAP / 4;
      expect(reachAt(piecesOf(4, 0.2, tall, 0.19), -1)).toBeGreaterThan(0.1 + out);
      expect(reachAt(piecesOf(4, 0.2, tall, 0), -1)).toBeGreaterThan(0.1 + out);
      // One too thin to be moved in is laid all the same: its middle line lies in its pieces, and they reach its own sides.
      const thin = piecesOf(4, LAP * 2, tall, 0.5);
      for (const u of [-1.9, -1, 0, 0.5]) {
        expect(thin.some((piece) => within(piece, u, 0)), `at ${u} along it`).toBe(true);
        expect(reachAt(thin, u), `at ${u} along it`).toBeGreaterThan(LAP - 1e-9);
      }
      expect(reachAt(piecesOf(0.39, 0.2, tall, 0.5, 0.1), -0.1)).toBeGreaterThan(0.1 + out);
      for (const pieces of [piecesOf(4, 0.2, tall, 0.19), piecesOf(4, 0.2, tall, 0), piecesOf(0.39, 0.2, tall, 0.5, 0.1)]) {
        expect(Math.max(...pieces.flat().map(([, v]) => Math.abs(v)))).toBeLessThan(0.1 + MOST);
      }
      // And a bar it is at the bar's own width, a hair over twice the lap, and a hair longer than two widths.
      expect(reachAt(piecesOf(4, 0.2, tall, 0.2), -1)).toBeCloseTo(0.1, 9);
      expect(reachAt(piecesOf(4, LAP * 2 + 0.001, tall, 0.5), -1)).toBeCloseTo(LAP + 0.0005, 9);
      expect(reachAt(piecesOf(0.41, 0.2, tall, 0.5, 0.1), -0.1)).toBeCloseTo(0.1, 9);
    });
  }

  it('the two ways of saying one bar lay the same ground: as many pieces, of the same sizes', () => {
    const sizes = (pieces: [number, number][][]): number[] =>
      pieces.map((piece) => Math.abs(piece.reduce((sum, [ax, ay], i) => { const [bx, by] = piece[(i + 1) % piece.length]!; return sum + ax * by - bx * ay; }, 0)) / 2).sort((a, b) => a - b);
    const long = sizes(piecesOf(4, 0.2, false, 0.5));
    const tall = sizes(piecesOf(4, 0.2, true, 0.5));
    expect(tall).toHaveLength(long.length);
    tall.forEach((size, i) => expect(size).toBeCloseTo(long[i]!, 9));
  });
});

describe('row 15 of the sweep of hole.ts: a straight piece laid over its neighbours', () => {
  const PX = 3;
  const PY = -2;
  type P = [number, number];
  /** How far the place `p` lies outside the line from `a` to `b`, the third corner `c` being inside. */
  const outside = (p: P, a: P, b: P, c: P): number => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const of = (q: P): number => ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / len;
    return -of(p) * Math.sign(of(c));
  };
  /** The corners of a triangle as it came and as it is laid. */
  const both = (sx: number, sy: number, rot: number, lap: number, most: number): { was: P[]; now: P[] } => {
    const [x, y, gx, gy] = lapped('tri', PX, PY, sx, sy, rot, lap, most);
    return { was: cornersOf('tri', PX, PY, sx, sy, rot) as P[], now: cornersOf('tri', x, y, gx, gy, rot) as P[] };
  };

  it('with no lap a piece is laid as it came', () => {
    for (const lap of [0, -0.01, Number.NaN]) {
      expect(lapped('box', PX, PY, 2, 1, 0.7, lap, 1)).toEqual([PX, PY, 2, 1]);
      expect(lapped('tri', PX, PY, 2, 1, 0.7, lap, 1)).toEqual([PX, PY, 2, 1]);
    }
  });

  it('a box: its place stays, each of its sides lies out by the lap, whichever way its scales point', () => {
    expect(lapped('box', PX, PY, 2, 1, 0.7, 0.01, 0.03)).toEqual([PX, PY, 2.02, 1.02]);
    expect(lapped('box', PX, PY, -2, 1, 0.7, 0.01, 0.03)).toEqual([PX, PY, -2.02, 1.02]);
    expect(lapped('box', PX, PY, 2, -1, 0.7, 0.01, 0.03)).toEqual([PX, PY, 2.02, -1.02]);
  });

  it('a triangle with no sharp corner: every side lies out by the lap, at both its ends', () => {
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [0.5, 1.5], [-0.8, -0.6]] as const) for (const rot of [0, 0.7, -2.5]) {
      const { was, now } = both(sx, sy, rot, 0.01, 1);
      for (let i = 0; i < 3; i++) {
        const [a, b, c] = [now[i]!, now[(i + 1) % 3]!, now[(i + 2) % 3]!];
        expect(outside(was[i]!, a, b, c), `${sx}, ${sy} turned ${rot}: side ${i}`).toBeCloseTo(-0.01, 12);
        expect(outside(was[(i + 1) % 3]!, a, b, c), `${sx}, ${sy} turned ${rot}: side ${i}`).toBeCloseTo(-0.01, 12);
      }
    }
  });

  it('a triangle with a sharp point: the point moves out by the most a corner may, along its middle line; the base lies out by the lap; the long sides by the lap at the base and by less at the point', () => {
    for (const rot of [0, 0.7, -2.5]) for (const way of [1, -1]) {
      const { was, now } = both(4 * way, 0.2, rot, 0.01, 0.03);
      // The point: the first corner of the unit triangle.
      expect(Math.hypot(now[0]![0] - was[0]![0], now[0]![1] - was[0]![1])).toBeCloseTo(0.03, 12);
      expect((now[0]![0] - was[0]![0]) * Math.cos(rot) * way + (now[0]![1] - was[0]![1]) * Math.sin(rot) * way).toBeCloseTo(0.03, 12);
      // The base, across from the point: its two ends as laid stand out of the base as it came by the lap.
      expect(outside(now[1]!, was[1]!, was[2]!, was[0]!)).toBeCloseTo(0.01, 12);
      expect(outside(now[2]!, was[1]!, was[2]!, was[0]!)).toBeCloseTo(0.01, 12);
      // The long sides: out of the side as it came by the lap at the base's end, by less at the point, and nowhere inside it.
      expect(outside(now[1]!, was[0]!, was[1]!, was[2]!)).toBeCloseTo(0.01, 12);
      expect(outside(now[2]!, was[2]!, was[0]!, was[1]!)).toBeCloseTo(0.01, 12);
      const atPoint = outside(now[0]!, was[0]!, was[1]!, was[2]!);
      expect(atPoint).toBeGreaterThan(0);
      expect(atPoint).toBeLessThan(0.01 - 1e-4);
      expect(outside(now[0]!, was[2]!, was[0]!, was[1]!)).toBeCloseTo(atPoint, 12);
    }
  });

  it('a triangle with sharp corners at its base: they move out by the most a corner may, and the point\'s sides lie out by the lap at the point', () => {
    const { was, now } = both(0.1, 4, 0.7, 0.01, 0.03);
    expect(Math.hypot(now[1]![0] - was[1]![0], now[1]![1] - was[1]![1])).toBeCloseTo(0.03, 12);
    expect(Math.hypot(now[2]![0] - was[2]![0], now[2]![1] - was[2]![1])).toBeCloseTo(0.03, 12);
    expect(outside(now[0]!, was[0]!, was[1]!, was[2]!)).toBeCloseTo(0.01, 12);
    expect(outside(now[0]!, was[2]!, was[0]!, was[1]!)).toBeCloseTo(0.01, 12);
    // The piece as it came lies wholly inside the piece as it is laid.
    for (const p of was) for (let i = 0; i < 3; i++) expect(outside(p, now[i]!, now[(i + 1) % 3]!, now[(i + 2) % 3]!)).toBeLessThan(1e-12);
  });

  it('a triangle of no height or no width is laid as it came', () => {
    expect(lapped('tri', PX, PY, 0, 1, 0.7, 0.01, 0.03)).toEqual([PX, PY, 0, 1]);
    expect(lapped('tri', PX, PY, 1, 0, 0.7, 0.01, 0.03)).toEqual([PX, PY, 1, 0]);
  });
});

describe('row 16 of the sweep of hole.ts: each round unit shape cut, by its own name', () => {
  /** The test's own round piece, and what cuts it: all of the ground from `c` to the right of its middle on. */
  const X = 3;
  const Y = -2;
  const R = 2;
  const TOL = 0.002;
  const taking = (c: number): Cutter => lessOf([[-1, 0, -(X + c)]]);
  /** The ground of a circle of radius `r` beyond a straight line `c` from its middle. */
  const beyondLine = (r: number, c: number): number => r * r * Math.acos(c / r) - c * Math.sqrt(r * r - c * c);
  type Piece = NonNullable<ReturnType<typeof cutParts>>[number];
  /** The sum's beginning: no ground. */
  const NO_GROUND = 0;
  const groundOf = (pieces: readonly Piece[]): number => pieces.reduce((sum, q) => {
    if (q.shape === 'tri') return sum + Math.abs(q.sx * q.sy) / 2;
    if (q.shape === 'box') return sum + Math.abs(q.sx * q.sy);
    if (q.shape === 'sector') return sum + Math.abs(q.sx * q.sy) * q.p0! * (1 - q.p1! * q.p1!);
    throw new Error(`a piece of a cut that is no triangle, no box and no sector: ${q.shape}`);
  }, NO_GROUND);
  /** The laid ground is the true one, less no more than the rim of the met slices may lie off the circle. */
  const holdsGround = (pieces: readonly Piece[] | null, truly: number, inner = false): void => {
    expect(pieces).not.toBeNull();
    const got = groundOf(pieces!);
    // And where it has an inner side, more by no more than that side, laid straight, may lie off the inner circle.
    expect(got).toBeLessThan(truly + (inner ? TOL * R * Math.PI : 1e-9));
    expect(got).toBeGreaterThan(truly - TOL * R * Math.PI);
  };

  it('a disc, and the big disc: the whole round less what is taken', () => {
    const truly = Math.PI * R * R - beyondLine(R, R / 2);
    for (const rot of [0, 0.7]) {
      const disc = cutParts(taking(R / 2), TOL, 'disc', X, Y, R, R, rot);
      holdsGround(disc, truly);
      expect(cutParts(taking(R / 2), TOL, 'discBig', X, Y, R, R, rot)).toEqual(disc);
    }
  });

  it('half a disc: the half towards its own way, less what is taken; and not met where it points away', () => {
    holdsGround(cutParts(taking(R / 2), TOL, 'half', X, Y, R, R, 0), (Math.PI * R * R) / 2 - beyondLine(R, R / 2));
    expect(cutParts(taking(R / 2), TOL, 'half', X, Y, R, R, Math.PI)).toBeNull();
    // Turned a quarter: the upper half, of which the line takes half of what it takes of the whole.
    holdsGround(cutParts(taking(R / 2), TOL, 'half', X, Y, R, R, Math.PI / 2), (Math.PI * R * R) / 2 - beyondLine(R, R / 2) / 2);
    expect(cutParts(taking(R / 2), TOL, 'half', X, Y, R, R, 0)).toEqual(cutParts(taking(R / 2), TOL, 'sector', X, Y, R, R, 0, Math.PI / 2, 0));
  });

  it('a ring: its inner share is left out; a share under nothing is none, one over the whole is the whole', () => {
    const ring = cutParts(taking(R * 0.75), TOL, 'annulus', X, Y, R, R, 0.7, 0.5);
    holdsGround(ring, Math.PI * (R * R - (R / 2) * (R / 2)) - beyondLine(R, R * 0.75), true);
    const disc = cutParts(taking(R * 0.75), TOL, 'disc', X, Y, R, R, 0.7);
    expect(cutParts(taking(R * 0.75), TOL, 'annulus', X, Y, R, R, 0.7, 0)).toEqual(disc);
    expect(cutParts(taking(R * 0.75), TOL, 'annulus', X, Y, R, R, 0.7, -0.5)).toEqual(disc);
    expect(cutParts(taking(R * 0.75), TOL, 'annulus', X, Y, R, R, 0.7)).toEqual(disc);
    const none = cutParts(taking(R * 0.75), TOL, 'annulus', X, Y, R, R, 0.7, 1);
    expect(cutParts(taking(R * 0.75), TOL, 'annulus', X, Y, R, R, 0.7, 1.5)).toEqual(none);
    if (none) expect(groundOf(none)).toBeLessThan(1e-9);
  });

  it('a sector: towards its own way, its half angle to each side, its inner share left out', () => {
    // A quarter of the round to each side of its way is half a disc; with an inner share, half a ring.
    const half = cutParts(taking(R * 0.75), TOL, 'sector', X, Y, R, R, 0, Math.PI / 2, 0.5);
    holdsGround(half, (Math.PI * (R * R - (R / 2) * (R / 2))) / 2 - beyondLine(R, R * 0.75), true);
    // A half angle of half a turn and more is the whole ring; of nothing and less, no piece that can be met.
    const ring = cutParts(taking(R * 0.75), TOL, 'annulus', X, Y, R, R, 0.7, 0.5);
    expect(cutParts(taking(R * 0.75), TOL, 'sector', X, Y, R, R, 0.7, Math.PI, 0.5)).toEqual(ring);
    expect(cutParts(taking(R * 0.75), TOL, 'sector', X, Y, R, R, 0.7, 4, 0.5)).toEqual(ring);
    expect(cutParts(taking(R * 0.75), TOL, 'sector', X, Y, R, R, 0, 0, 0.5)).toBeNull();
    expect(cutParts(taking(R * 0.75), TOL, 'sector', X, Y, R, R, 0, -1, 0.5)).toBeNull();
    // Its inner share: under nothing is none, over the whole is the whole, left unsaid is none.
    const full = cutParts(taking(R * 0.75), TOL, 'sector', X, Y, R, R, 0, 0.6, 0);
    // The line crosses both its sides inside the round: what is left is the triangle from its middle to the line.
    holdsGround(full, R * 0.75 * R * 0.75 * Math.tan(0.6));
    expect(cutParts(taking(R * 0.75), TOL, 'sector', X, Y, R, R, 0, 0.6, -0.2)).toEqual(full);
    expect(cutParts(taking(R * 0.75), TOL, 'sector', X, Y, R, R, 0, 0.6)).toEqual(full);
    expect(cutParts(taking(R * 0.75), TOL, 'sector', X, Y, R, R, 0, 0.6, 1.7)).toEqual(cutParts(taking(R * 0.75), TOL, 'sector', X, Y, R, R, 0, 0.6, 1));
    // A narrow sector that points away is not met.
    expect(cutParts(taking(R * 0.75), TOL, 'sector', X, Y, R, R, Math.PI, 0.6, 0)).toBeNull();
  });

  it('a shape this file has no cut for is not cut, and is laid whole through a sink that cuts', () => {
    const calls: unknown[][] = [];
    const sink = { add: (...words: unknown[]) => { calls.push(words); }, picture: () => undefined } as unknown as WorldSink;
    const cut = cutSink(sink, taking(-10), TOL, 0.02, 0.05, 0.5);
    for (const shape of ['edge', 'edgeThin', 'dash', 'arena', 'diamond', 'tile0', 'd3', 'fade'] as const) {
      expect(cutParts(taking(-10), TOL, shape, X, Y, R, R, 0.7), shape).toBeNull();
      calls.length = 0;
      cut.add(shape, X, Y, R, R * 0.5, 0.7, 0xabcdef, 1, 0.25, 0.75);
      expect(calls, shape).toEqual([[shape, X, Y, R, R * 0.5, 0.7, 0xabcdef, 1, 0.25, 0.75]]);
    }
  });

  it('the lengths left unsaid are none: no lap, no most a corner may move, no bar; and a hole\'s sink is the sink that cuts by the hole\'s four sides', () => {
    const c = taking(0.5);
    expect(cutParts(c, TOL, 'box', X, Y, 4, 0.2, 0.3)).toEqual(cutParts(c, TOL, 'box', X, Y, 4, 0.2, 0.3, 0, 0, 0, 0, 0));
    expect(cutParts(c, TOL, 'box', X, Y, 4, 0.2, 0.3, 0, 0, 0.02)).toEqual(cutParts(c, TOL, 'box', X, Y, 4, 0.2, 0.3, 0, 0, 0.02, 0, 0));
    expect(cutParts(c, TOL, 'box', X, Y, 4, 0.2, 0.3, 0, 0, 0.02, 0.05)).toEqual(cutParts(c, TOL, 'box', X, Y, 4, 0.2, 0.3, 0, 0, 0.02, 0.05, 0));
    expect(cutParts(c, TOL, 'box', X, Y, 4, 0.2, 0.3, 0, 0, 0.02, 0.05)).not.toEqual(cutParts(c, TOL, 'box', X, Y, 4, 0.2, 0.3, 0, 0, 0.02, 0.05, 0.5));
    expect(cutParts(c, TOL, 'tri', X, Y, 4, 2, 0.3, 0, 0, 0.02, 0.05)).not.toEqual(cutParts(c, TOL, 'tri', X, Y, 4, 2, 0.3, 0, 0, 0.02, 0));
    const hole: Hole = { x: X + 1, y: Y, ux: Math.cos(0.4), uy: Math.sin(0.4), half: 3, wide: 0.3 };
    const laidBy = (make: (sink: WorldSink) => WorldSink): unknown[][] => {
      const calls: unknown[][] = [];
      const sink = { add: (...words: unknown[]) => { calls.push(words); }, picture: () => undefined } as unknown as WorldSink;
      const through = make(sink);
      through.add('box', X, Y, 4, 0.2, 0.3, 0xabcdef, 1);
      through.add('tri', X, Y, 4, 2, 0.3, 0xabcdef, 1);
      through.add('disc', X, Y, R, R, 0.3, 0xabcdef, 1);
      return calls;
    };
    const sides: [number, number, number][] = [
      [-hole.uy, hole.ux, -hole.uy * hole.x + hole.ux * hole.y + hole.wide],
      [hole.uy, -hole.ux, hole.uy * hole.x - hole.ux * hole.y + hole.wide],
      [hole.ux, hole.uy, hole.ux * hole.x + hole.uy * hole.y + hole.half],
      [-hole.ux, -hole.uy, -hole.ux * hole.x - hole.uy * hole.y + hole.half],
    ];
    const plain = laidBy((sink) => holedSink(sink, hole, TOL));
    expect(plain.length).toBeGreaterThan(3);
    expect(plain).toEqual(laidBy((sink) => cutSink(sink, lessOf(sides), TOL, 0, 0, 0)));
    expect(laidBy((sink) => holedSink(sink, hole, TOL, 0.02, 0.05, 0.5))).toEqual(laidBy((sink) => cutSink(sink, lessOf(sides), TOL, 0.02, 0.05, 0.5)));
    expect(laidBy((sink) => holedSink(sink, hole, TOL, 0.02, 0.05, 0.5))).not.toEqual(plain);
  });
});

describe('row 17 of the sweep of hole.ts: the slices of a round piece', () => {
  const X = 3;
  const Y = -2;
  const R = 2;
  const taking = (c: number): Cutter => lessOf([[-1, 0, -(X + c)]]);
  /** A small square hole about the piece's middle: every slice is met, and none of the rim is taken. */
  const midHole = (h: number): Cutter => lessOf([[1, 0, X + h], [-1, 0, -(X - h)], [0, 1, Y + h], [0, -1, -(Y - h)]]);
  type Piece = NonNullable<ReturnType<typeof cutParts>>[number];
  /** The ways, from the piece's middle, of the corners that the straight pieces of a cut have on the rim, in order. */
  const rimWays = (pieces: readonly Piece[], rx: number, ry: number, rot: number): number[] => {
    const ways: number[] = [];
    for (const q of pieces) {
      if (q.shape !== 'tri' && q.shape !== 'box') continue;
      for (const [cx, cy] of cornersOf(q.shape, q.x, q.y, q.sx, q.sy, q.rot)) {
        const u = ((cx - X) * Math.cos(rot) + (cy - Y) * Math.sin(rot)) / rx;
        const v = (-(cx - X) * Math.sin(rot) + (cy - Y) * Math.cos(rot)) / ry;
        // Straight back is one way, said from either side.
        if (Math.abs(Math.hypot(u, v) - 1) < 1e-9) ways.push(Math.abs(Math.atan2(v, u) + Math.PI) < 1e-9 ? Math.PI : Math.atan2(v, u));
      }
    }
    ways.sort((a, b) => a - b);
    return ways.filter((w, i) => i === 0 || w - ways[i - 1]! > 1e-9);
  };
  const widestGap = (ways: number[]): number => Math.max(...ways.slice(1).map((w, i) => w - ways[i]!));

  it('the straight rim of the met slices lies off the circle by no more than the length named, and by no less than a quarter of it; with none named a slice is an eighth of half a turn', () => {
    for (const rot of [0, 0.4]) {
      for (const tol of [0.05, 0.01, 0.002]) {
        const pieces = cutParts(midHole(0.25), tol, 'disc', X, Y, R, R, rot)!;
        for (const q of pieces) expect(q.shape === 'tri' || q.shape === 'box').toBe(true);
        const ways = rimWays(pieces, R, R, rot);
        expect(ways.length).toBeGreaterThanOrEqual(16);
        // A straight side between two places on the circle a turn `gap` apart lies off it by r (1 - cos(gap / 2)) in its middle.
        const off = R * (1 - Math.cos(widestGap(ways) / 2));
        expect(off, `tol ${tol}`).toBeLessThanOrEqual(tol * (1 + 1e-9));
        expect(off, `tol ${tol}`).toBeGreaterThan(tol / 4.1);
      }
      for (const tol of [0, -1, 5]) {
        const ways = rimWays(cutParts(midHole(0.25), tol, 'disc', X, Y, R, R, rot)!, R, R, rot);
        expect(ways).toHaveLength(16);
        expect(widestGap(ways), `tol ${tol}`).toBeCloseTo(Math.PI / 8, 9);
      }
    }
  });

  it('the slices the cutter does not meet are one true sector, and it ends where the met slices begin', () => {
    for (const rot of [0, 0.4, 3]) {
      const pieces = cutParts(taking(R / 2), 0.01, 'disc', X, Y, R, R, rot)!;
      const sectors = pieces.filter((q) => q.shape === 'sector');
      expect(sectors).toHaveLength(1);
      const sector = sectors[0]!;
      expect([sector.x, sector.y, sector.sx, sector.sy, sector.p1]).toEqual([X, Y, R, R, 0]);
      // It points away from the cut, and its two sides stand a sixth of a turn from the cut's way or a little nearer the cut.
      const a = sector.rot - sector.p0!;
      const b = sector.rot + sector.p0!;
      const turns = (w: number): number => ((w % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      expect(turns(a)).toBeGreaterThanOrEqual(Math.PI / 3 - 1e-9);
      expect(turns(a)).toBeLessThan(Math.PI / 3 + Math.PI / 8);
      expect(turns(b)).toBeLessThanOrEqual((Math.PI * 5) / 3 + 1e-9);
      expect(turns(b)).toBeGreaterThan((Math.PI * 5) / 3 - Math.PI / 8);
      // The straight pieces begin where it ends: their rim's first and last corners stand on its two sides.
      const ways = rimWays(pieces, R, R, 0).filter((w) => Math.abs(w) < Math.PI / 2);
      expect(Math.cos(ways[0]! - b)).toBeCloseTo(1, 9);
      expect(Math.cos(ways[ways.length - 1]! - a)).toBeCloseTo(1, 9);
    }
  });

  it('a round piece of no size, and one the cutter does not meet, are not cut', () => {
    expect(cutParts(taking(-10), 0.01, 'disc', X, Y, 0, 0, 0)).toBeNull();
    expect(cutParts(taking(R * 1.02), 0.01, 'disc', X, Y, R, R, 0)).toBeNull();
    expect(cutParts(taking(R * 0.98), 0.01, 'disc', X, Y, R, R, 0)).not.toBeNull();
  });

  it('a piece that is no true circle has no sector: every slice is laid straight, and its ground is the oval\'s less what is taken', () => {
    const TOL = 0.002;
    for (const [rx, ry] of [[R, R * 0.6], [R, -R * 0.6], [R * 0.6, R]] as const) {
      const pieces = cutParts(taking(rx / 2), TOL, 'disc', X, Y, rx, ry, 0)!;
      expect(pieces.length).toBeGreaterThan(8);
      for (const q of pieces) expect(q.shape === 'tri' || q.shape === 'box').toBe(true);
      // The oval is the circle of radius rx made |ry / rx| as high: so is what a line across its length takes of it.
      const share = Math.abs(ry / rx);
      const truly = share * (Math.PI * rx * rx - (rx * rx * Math.acos(0.5) - (rx / 2) * Math.sqrt(rx * rx - (rx / 2) * (rx / 2))));
      const got = pieces.reduce((sum, q) => sum + Math.abs(q.sx * q.sy) * (q.shape === 'tri' ? 0.5 : 1), 0);
      expect(got).toBeLessThan(truly + 1e-9);
      expect(got).toBeGreaterThan(truly - TOL * Math.PI * 2 * R);
      // Every slice's rim is straight: none wider than the length named allows on the larger of the two radii.
      const ways = rimWays(cutParts(midHole(0.25), TOL, 'disc', X, Y, rx, ry, 0)!, rx, ry, 0);
      expect(ways.length).toBeGreaterThanOrEqual(16);
      expect(Math.max(rx, Math.abs(ry)) * (1 - Math.cos(widestGap(ways) / 2))).toBeLessThanOrEqual(TOL * (1 + 1e-9));
    }
  });
});

describe('row 18 of the sweep of hole.ts: the met slices of a round piece, cut as one shape', () => {
  const X = 3;
  const Y = -2;
  const R = 2;
  /** A cutter that meets every shape and takes nothing of it, and keeps the shapes it was asked of. */
  const asking = (): { cutter: Cutter; asked: Poly[] } => {
    const asked: Poly[] = [];
    return { asked, cutter: { meets: () => true, parts: (q) => (asked.push(q.slice()), [q]) } };
  };
  const pointsOf = (q: Poly): [number, number][] => Array.from({ length: q.length / 2 }, (_, i) => [q[i * 2]!, q[i * 2 + 1]!]);
  const groundOf = (q: Poly): number => {
    const c = pointsOf(q);
    return Math.abs(c.reduce((sum, [ax, ay], i) => sum + ax * c[(i + 1) % c.length]![1] - c[(i + 1) % c.length]![0] * ay, 0)) / 2;
  };
  const dentless = (q: Poly): boolean => {
    const c = pointsOf(q);
    const turns = c.map(([ax, ay], i) => {
      const [bx, by] = c[(i + 1) % c.length]!;
      const [cx, cy] = c[(i + 2) % c.length]!;
      return (bx - ax) * (cy - by) - (by - ay) * (cx - bx);
    });
    return turns.every((t) => t > -1e-12) || turns.every((t) => t < 1e-12);
  };
  /** The corners of an asked shape that stand on the circle of radius `r`, as ways from the middle. */
  const onCircle = (q: Poly, r: number): number[] => pointsOf(q).filter(([cx, cy]) => Math.abs(Math.hypot(cx - X, cy - Y) - r) < 1e-9).map(([cx, cy]) => Math.atan2(cy - Y, cx - X));
  /** The turn between two ways, the short way round. */
  const between = (a: number, b: number): number => Math.acos(Math.min(1, Math.max(-1, Math.cos(a - b))));

  it('a whole disc that is met all round is asked of as four shapes with no dent, a quarter turn each, whatever the slices\' width', () => {
    for (const rot of [0, 0.4]) {
      for (const tol of [0, 0.05, 0.01, 0.002]) {
        const { cutter, asked } = asking();
        cutParts(cutter, tol, 'disc', X, Y, R, R, rot);
        expect(asked, `tol ${tol}`).toHaveLength(4);
        let slices = 0;
        for (const q of asked) {
          expect(dentless(q)).toBe(true);
          const rim = onCircle(q, R);
          expect(rim).toHaveLength(q.length / 2 - 1);
          expect(between(rim[0]!, rim[rim.length - 1]!)).toBeCloseTo(Math.PI / 2, 9);
          slices += rim.length - 1;
        }
        // Together they are the disc within its straight rim, once: so many even slices, each a triangle from the middle.
        const each = (Math.PI * 2) / slices;
        expect(asked.reduce((sum, q) => sum + groundOf(q), 0)).toBeCloseTo(slices * 0.5 * R * R * Math.sin(each), 9);
      }
    }
  });

  it('a part of a disc: the slices are even, as few as are no wider than an eighth of half a turn, and no shape asked of is wider than a quarter turn', () => {
    for (const half of [0.1, Math.PI / 16, 1, Math.PI / 2, 2.5]) {
      const { cutter, asked } = asking();
      cutParts(cutter, 0, 'sector', X, Y, R, R, 0.4, half, 0);
      const widths = asked.flatMap((q) => {
        const rim = onCircle(q, R);
        return rim.slice(1).map((w, i) => between(w, rim[i]!));
      });
      const count = Math.max(1, Math.ceil((half * 2) / (Math.PI / 8) - 1e-9));
      expect(widths, `half ${half}`).toHaveLength(count);
      for (const w of widths) expect(w).toBeCloseTo((half * 2) / count, 9);
      const most = Math.floor(Math.PI / 2 / ((half * 2) / count) + 1e-9);
      // Each shape but the last holds as many slices as a quarter turn does.
      expect(asked.map((q) => q.length / 2 - 2)).toEqual(Array.from({ length: Math.ceil(count / most) }, (_, i) => Math.min(most, count - i * most)));
      for (const q of asked) expect(dentless(q)).toBe(true);
    }
  });

  it('a ring: a shape asked of holds as many slices as leave its straight inner side within the length named of the inner circle, and no fewer', () => {
    for (const inner of [0.2, 0.5, 0.9]) {
      for (const tol of [0.05, 0.01, 0.002]) {
        const { cutter, asked } = asking();
        cutParts(cutter, tol, 'annulus', X, Y, R, R, 0.4, inner);
        expect(asked.length).toBeGreaterThanOrEqual(4);
        const held: number[] = [];
        let each = 0;
        for (const q of asked) {
          expect(dentless(q)).toBe(true);
          const rim = onCircle(q, R);
          const inside = onCircle(q, R * inner);
          expect(inside).toHaveLength(2);
          expect(rim).toHaveLength(q.length / 2 - 2);
          held.push(rim.length - 1);
          each = between(rim[0]!, rim[1]!);
          // Its inner side is straight between its two ends: off the inner circle by r (1 - cos(half its turn)) in its middle.
          const wide = between(inside[0]!, inside[1]!);
          expect(wide).toBeCloseTo(each * (rim.length - 1), 9);
          expect(wide).toBeLessThanOrEqual(Math.PI / 2 + 1e-9);
          expect(R * inner * (1 - Math.cos(wide / 2)), `inner ${inner} tol ${tol}`).toBeLessThanOrEqual(tol * (1 + 1e-9));
        }
        // No fewer: one slice more would lie further off than the length named, or be wider than a quarter turn. (One slice alone is always asked of.)
        const most = Math.max(...held);
        const more = each * (most + 1);
        expect(more > Math.PI / 2 + 1e-9 || R * inner * (1 - Math.cos(more / 2)) > tol).toBe(true);
        expect(held.filter((n) => n !== most).length).toBeLessThanOrEqual(1);
        // Together: the ring within its straight rims, once.
        const slices = held.reduce((sum, n) => sum + n, 0);
        const truly = slices * 0.5 * R * R * Math.sin(each) - held.reduce((sum, n) => sum + 0.5 * R * inner * R * inner * Math.sin(each * n), 0);
        expect(asked.reduce((sum, q) => sum + groundOf(q), 0)).toBeCloseTo(truly, 9);
      }
    }
    // With no length named, the inner side of every shape is one slice's.
    const { cutter, asked } = asking();
    cutParts(cutter, 0, 'annulus', X, Y, R, R, 0.4, 0.5);
    expect(asked).toHaveLength(16);
  });

  it('a slice that only its outer side moved out to the circle is met by is laid whole and straight, and the rest as one true sector', () => {
    // The hole begins beyond the circle and short of where the slices' outer sides, moved out, reach (r / cos(a sixteenth of half a turn)).
    const pieces = cutParts(lessOf([[-1, 0, -(X + R * 1.01)]]), 0, 'disc', X, Y, R, R, 0)!;
    expect(pieces.map((q) => q.shape)).toEqual(['tri', 'tri', 'sector']);
    const [a, b, sector] = pieces as [typeof pieces[number], typeof pieces[number], typeof pieces[number]];
    expect(Math.abs(a.sx * a.sy) / 2).toBeCloseTo(0.5 * R * R * Math.sin(Math.PI / 8), 9);
    expect(Math.abs(b.sx * b.sy) / 2).toBeCloseTo(0.5 * R * R * Math.sin(Math.PI / 8), 9);
    expect([sector.x, sector.y, sector.sx, sector.sy, sector.p1]).toEqual([X, Y, R, R, 0]);
    expect(sector.p0).toBeCloseTo((Math.PI * 7) / 8, 9);
    expect(Math.cos(sector.rot)).toBeCloseTo(-1, 9);
  });
});

describe('row 19 of the sweep of hole.ts: the pieces of a cut laid over their neighbours', () => {
  const X = 3;
  const Y = -2;
  const beyondX = (c: number): Cutter => lessOf([[-1, 0, -(X + c)]]);

  it('a straight piece of a cut is laid out by the lap on every side; a true sector is laid as with no lap', () => {
    // A level box four long and two high, less its right quarter: one box three long.
    const plain = cutParts(beyondX(1), 0.01, 'box', X, Y, 4, 2, 0)!;
    const over = cutParts(beyondX(1), 0.01, 'box', X, Y, 4, 2, 0, 0, 0, 0.1, 4)!;
    expect(plain.map((q) => q.shape)).toEqual(['box']);
    expect(over.map((q) => q.shape)).toEqual(['box']);
    expect([plain[0]!.x, plain[0]!.y]).toEqual([X - 0.5, Y]);
    expect([Math.abs(plain[0]!.sx), Math.abs(plain[0]!.sy)].sort()).toEqual([2, 3]);
    expect(over[0]!.x).toBeCloseTo(X - 0.5, 12);
    expect(over[0]!.y).toBeCloseTo(Y, 12);
    const sides = [Math.abs(over[0]!.sx), Math.abs(over[0]!.sy)].sort();
    expect(sides[0]).toBeCloseTo(2.2, 12);
    expect(sides[1]).toBeCloseTo(3.2, 12);
    expect(over[0]!.rot).toBe(plain[0]!.rot);

    const round = cutParts(beyondX(1), 0.01, 'disc', X, Y, 2, 2, 0)!;
    const roundOver = cutParts(beyondX(1), 0.01, 'disc', X, Y, 2, 2, 0, 0, 0, 0.1, 4)!;
    expect(round.filter((q) => q.shape === 'sector')).toHaveLength(1);
    expect(roundOver.filter((q) => q.shape === 'sector')).toEqual(round.filter((q) => q.shape === 'sector'));
    // Its straight pieces hold more ground than with no lap.
    const ground = (list: typeof round): number => list.reduce((sum, q) => sum + (q.shape === 'sector' ? 0 : Math.abs(q.sx * q.sy) * (q.shape === 'tri' ? 0.5 : 1)), 0);
    expect(ground(roundOver)).toBeGreaterThan(ground(round));
  });

  it('a lap of nothing or less is no lap, whatever the most and the bar said with it', () => {
    for (const shape of ['box', 'tri', 'disc'] as const) {
      const plain = cutParts(beyondX(1), 0.01, shape, X, Y, 4, 2, 0.3)!;
      expect(plain.length).toBeGreaterThan(0);
      for (const lap of [0, -0.1]) {
        expect(cutParts(beyondX(1), 0.01, shape, X, Y, 4, 2, 0.3, 0, 0, lap, 4), `${shape} ${lap}`).toEqual(plain);
        expect(cutParts(beyondX(1), 0.01, shape, X, Y, 4, 2, 0.3, 0, 0, lap, 4, 10), `${shape} ${lap} bar`).toEqual(plain);
      }
    }
  });

  it('a bar is a box alone: a triangle as thin, and a box wider than the bar said, are cut and laid as with no bar said', () => {
    // A thin level triangle and a thin level box, each cut near its right end.
    const thin = (shape: 'box' | 'tri', bar: number): ReturnType<typeof cutParts> => cutParts(beyondX(1), 0.01, shape, X, Y, 4, 0.5, 0, 0, 0, 0.02, 4, bar);
    expect(thin('tri', 1)).toEqual(thin('tri', 0));
    expect(thin('box', 0.4)).toEqual(thin('box', 0));
    expect(thin('box', -1)).toEqual(thin('box', 0));
    // The box no wider than the bar said is a bar: its long sides are not laid out over the box's own.
    const bar = thin('box', 1)!;
    expect(bar).not.toEqual(thin('box', 0));
    for (const q of bar) for (const [, cy] of cornersOf(q.shape as 'box' | 'tri', q.x, q.y, q.sx, q.sy, q.rot)) expect(Math.abs(cy - Y)).toBeLessThanOrEqual(0.25 + 1e-9);
    expect(Math.max(...thin('box', 0)!.flatMap((q) => cornersOf(q.shape as 'box' | 'tri', q.x, q.y, q.sx, q.sy, q.rot).map(([, cy]) => Math.abs(cy - Y))))).toBeCloseTo(0.27, 9);
  });
});

describe('row 20 of the sweep of hole.ts: a lane on a slant, and a hole\'s side lines off the middle of the paint', () => {
  const CX = 3;
  const CY = -2;

  it('a lane with square ends on a slant: the way to its rectangle along and across its own way', () => {
    // From its first end three right and four up: five long, its way (0.6, 0.8), one to each side and one beyond each end.
    const lane: Card = { kind: 'lane', x: CX, y: CY, x2: CX + 3, y2: CY + 4, r: 1, square: true };
    const far = (along: number, across: number): number => away(lane, CX + 1.5 + 0.6 * along - 0.8 * across, CY + 2 + 0.8 * along + 0.6 * across);
    expect(far(0, 0)).toBe(0);
    expect(far(3.4, -0.9)).toBe(0);
    expect(far(-3.4, 0.9)).toBe(0);
    expect(far(5.5, 0)).toBeCloseTo(2, 12);
    expect(far(-5.5, 0.5)).toBeCloseTo(2, 12);
    expect(far(0, 3)).toBeCloseTo(2, 12);
    expect(far(2, -3)).toBeCloseTo(2, 12);
    expect(far(6.5, 5)).toBeCloseTo(5, 12);
    expect(far(-6.5, -5)).toBeCloseTo(5, 12);
    expect(far(6.5, -5)).toBeCloseTo(5, 12);
  });

  /** A hole of the test's own, off the card's middle and on a slant: 5 to each side along its way, half a length to each side across. */
  const TURN = 0.6;
  const HOLE: Hole = { x: CX + 1, y: CY - 0.5, ux: Math.cos(TURN), uy: Math.sin(TURN), half: 5, wide: 0.5 };
  /** A round card whose middle stands on the hole's middle line, `t` along it from the hole's middle. */
  const discAt = (t: number, r: number): Card => ({ kind: 'round', x: HOLE.x + HOLE.ux * t, y: HOLE.y + HOLE.uy * t, r, hole: 0 });
  /** The lines laid, each as where it begins and ends along the hole's way, how far its middle lies to the side, and its width. */
  const lines = (card: Card, grown: number, wide: number): { from: number; to: number; side: number; wide: number }[] => {
    const got: { from: number; to: number; side: number; wide: number }[] = [];
    sideLines((shape, x, y, sx, sy, rot) => {
      expect(shape).toBe('box');
      expect(rot).toBeCloseTo(TURN, 12);
      const along = (x - HOLE.x) * HOLE.ux + (y - HOLE.y) * HOLE.uy;
      got.push({ from: along - sx / 2, to: along + sx / 2, side: -(x - HOLE.x) * HOLE.uy + (y - HOLE.y) * HOLE.ux, wide: sy });
    }, HOLE, card, grown, wide);
    return got;
  };
  /** Half the length of a side that lies in the paint of a disc of radius `r` grown by `grown`: the side stands half a length off the disc's middle. */
  const reachOf = (r: number, grown: number): number => Math.sqrt((r + grown) * (r + grown) - 0.25);

  it('the paint over one end of the hole alone: each line runs from that end of the side to where the paint ends', () => {
    const q = reachOf(2, 0.1);
    const first = lines(discAt(-4, 2), 0.1, 0.2);
    expect(first.map((b) => b.side)).toEqual([expect.closeTo(-0.4, 12), expect.closeTo(0.4, 12)]);
    for (const b of first) {
      expect(b.from).toBeCloseTo(-5, 9);
      expect(b.to).toBeCloseTo(-4 + q, 6);
      expect(b.wide).toBe(0.2);
    }
    const last = lines(discAt(4, 2), 0.1, 0.2);
    expect(last.map((b) => b.side)).toEqual([expect.closeTo(-0.4, 12), expect.closeTo(0.4, 12)]);
    for (const b of last) {
      expect(b.from).toBeCloseTo(4 - q, 6);
      expect(b.to).toBeCloseTo(5, 9);
    }
  });

  it('the paint between the hole\'s ends and off its middle: each line begins and ends where the paint does', () => {
    const q = reachOf(1, 0);
    const got = lines(discAt(1.5, 1), 0, 0.2);
    expect(got).toHaveLength(2);
    for (const b of got) {
      expect(b.from).toBeCloseTo(1.5 - q, 6);
      expect(b.to).toBeCloseTo(1.5 + q, 6);
    }
  });

  it('the paint that ends short of the hole\'s end by less than one place of the asking: the line ends with the paint, not with the side', () => {
    const q = reachOf(2, 0.1);
    const short = 10 / 256 / 2;
    const got = lines(discAt(5 - short - q, 2), 0.1, 0.2);
    expect(got).toHaveLength(2);
    for (const b of got) {
      expect(b.from).toBeCloseTo(5 - short - q * 2, 6);
      expect(b.to).toBeCloseTo(5 - short, 6);
    }
  });

  it('the paint that lies beyond the hole\'s end alone: no line', () => {
    expect(lines(discAt(7.5, 1), 0, 0.2)).toEqual([]);
    expect(lines(discAt(-7.5, 1), 0, 0.2)).toEqual([]);
    expect(lines(discAt(9.5, 1), 0, 0.2)).toEqual([]);
  });
});

describe('row 21 of the sweep of hole.ts: a sink that cuts, its lengths not said', () => {
  it('with no lap said the pieces lie side by side, at full strength too, by add and by wash: as with a lap of nothing said', () => {
    const lay = (way: 'add' | 'wash', ...lengths: number[]): unknown[][] => {
      const calls: unknown[][] = [];
      const sink = { add: (...words: unknown[]) => { calls.push(words); }, picture: () => undefined, wash: (...words: unknown[]) => { calls.push(words); } } as unknown as WorldSink;
      // All of the ground from x = 4 on is taken: of a box about 3, -2 of 4 by 1 the part from x = 1 to x = 4 is left.
      cutSink(sink, lessOf([[-1, 0, -4]]), 0.01, ...(lengths as []))[way]!('box', 3, -2, 4, 1, 0, 0x654321, 1);
      return calls;
    };
    for (const way of ['add', 'wash'] as const) {
      const unsaid = lay(way);
      expect(unsaid.length).toBeGreaterThan(0);
      expect(unsaid.reduce((sum, c) => sum + Math.abs((c[3] as number) * (c[4] as number)) * (c[0] === 'tri' ? 0.5 : 1), 0)).toBeCloseTo(3, 12);
      expect(unsaid).toEqual(lay(way, 0, 0, 0));
      expect(unsaid).not.toEqual(lay(way, 0.02, 0.05));
    }
  });
});

describe('row 22 of the sweep of hole.ts: written from what lived rows 14 to 19', () => {
  const X = 3;
  const Y = -2;
  /** All of the ground from `c` to the right of X on is taken. */
  const beyondX = (c: number): Cutter => lessOf([[-1, 0, -(X + c)]]);
  /** A level box about X, Y less its right quarter, laid over its neighbours by `lap` with the bar said. */
  const boxCut = (sx: number, sy: number, lap: number, bar: number): ReturnType<typeof cutParts> => cutParts(beyondX(sx / 4), 0.01, 'box', X, Y, sx, sy, 0, 0, 0, lap, 4, bar);

  it('a box no longer than two of its widths is no bar, along either of its sides: it is cut as with no bar said', () => {
    for (const [sx, sy] of [[4, 2], [2, 4], [2, 2]] as const) {
      const plain = boxCut(sx, sy, 0.02, 0)!;
      expect(plain.length).toBeGreaterThan(0);
      expect(boxCut(sx, sy, 0.02, 5), `${sx} by ${sy}`).toEqual(plain);
    }
    // One a little longer is a bar, along either side.
    expect(boxCut(4.5, 2, 0.02, 5)).not.toEqual(boxCut(4.5, 2, 0.02, 0));
    expect(boxCut(2, 4.5, 0.02, 5)).not.toEqual(boxCut(2, 4.5, 0.02, 0));
  });

  it('a box no wider than two laps is too thin to be moved in, along either of its sides: it is cut as with no bar said', () => {
    for (const [sx, sy] of [[4, 0.5], [0.5, 4]] as const) {
      for (const lap of [0.25, 0.3]) {
        const plain = boxCut(sx, sy, lap, 0)!;
        expect(plain.length).toBeGreaterThan(0);
        expect(boxCut(sx, sy, lap, 1), `${sx} by ${sy}, lap ${lap}`).toEqual(plain);
      }
      // One a little wider than two laps is a bar.
      expect(boxCut(sx, sy, 0.24, 1)).not.toEqual(boxCut(sx, sy, 0.24, 0));
    }
  });

  it('a thin box with a bar said and no lap is cut as with no bar said', () => {
    const plain = boxCut(4, 0.5, 0, 0)!;
    expect(plain.map((q) => q.shape)).toEqual(['box']);
    expect(boxCut(4, 0.5, 0, 1)).toEqual(plain);
    expect(boxCut(4, 0.5, -0.1, 1)).toEqual(plain);
  });

  it('a part of a disc the cutter meets only beside it, within one slice of its side, is not cut', () => {
    // A sector of 1 to each side of its way, radius 2; a small square 1.5 from its middle, 1.2 from its way.
    const hx = X + 1.5 * Math.cos(1.2);
    const hy = Y + 1.5 * Math.sin(1.2);
    const beside = lessOf([[1, 0, hx + 0.1], [-1, 0, -(hx - 0.1)], [0, 1, hy + 0.1], [0, -1, -(hy - 0.1)]]);
    expect(cutParts(beside, 0, 'sector', X, Y, 2, 2, 0, 1, 0)).toBeNull();
    // The same square turned to within the sector cuts it.
    const hx2 = X + 1.5 * Math.cos(0.8);
    const hy2 = Y + 1.5 * Math.sin(0.8);
    expect(cutParts(lessOf([[1, 0, hx2 + 0.1], [-1, 0, -(hx2 - 0.1)], [0, 1, hy2 + 0.1], [0, -1, -(hy2 - 0.1)]]), 0, 'sector', X, Y, 2, 2, 0, 1, 0)).not.toBeNull();
  });

  it('a wide cone\'s pieces cut as one: the slices the cutter does not meet are laid as one true sector for each piece, and no other', () => {
    const calls: unknown[][] = [];
    const sink = { add: (...words: unknown[]) => { calls.push(words); }, picture: () => undefined } as unknown as WorldSink;
    // Towards its right, 2.5 to each side; all of the ground from 0.3 to the right of its middle on is taken.
    const bands = bandsOf(cutSink(sink, beyondX(0.3), 0.01), 0x123456, 1)!;
    expect(bands(X, Y, 0, 2.5, [0.2, 0.6, 1])).toBe(true);
    const sectors = calls.filter((c) => c[0] === 'sector');
    // Two runs, one at each side of the cone; for each the piece from 0.2 to 0.6, then the piece from 0.6 to 1.
    expect(sectors).toHaveLength(4);
    // With 0.01 named a slice of a circle of radius 1 is a sixteenth of half a turn at the widest: 26 even slices.
    const each = 5 / 26;
    for (const run of [sectors.slice(0, 2), sectors.slice(2)]) {
      const [low, high] = run as [unknown[], unknown[]];
      expect(low.slice(1, 5)).toEqual([X, Y, 0.6, 0.6]);
      expect(high.slice(1, 5)).toEqual([X, Y, 1, 1]);
      expect(low[9]).toBeCloseTo(0.2 / 0.6, 12);
      expect(high[9]).toBeCloseTo(0.6, 12);
      expect(low.slice(5, 9)).toEqual(high.slice(5, 9));
      const way = Math.abs(high[5] as number);
      const half = high[8] as number;
      // It runs from the cone's side to the first slice whose outer side, moved out to the circle, the cutter meets.
      expect(way + half).toBeCloseTo(2.5, 9);
      const near = way - half;
      expect(Math.cos(near) / Math.cos(each / 2)).toBeLessThanOrEqual(0.3 + 1e-9);
      expect(Math.cos(near - each) / Math.cos(each / 2)).toBeGreaterThan(0.3);
    }
    expect((sectors[0]![5] as number) + (sectors[2]![5] as number)).toBeCloseTo(0, 9);
  });
});

describe('row 23 of the sweep of hole.ts: the shorter way of a cutter, for a small circle too', () => {
  it('a true circle of half a length is asked the shorter way as a larger one is: once, by its own radius', () => {
    const X = 3;
    const Y = -2;
    const R = 0.5;
    const asked: number[][] = [];
    const given: Poly = [X - 0.2, Y - 0.1, X + 0.1, Y - 0.1, X + 0.1, Y + 0.1, X - 0.2, Y + 0.1];
    const cutter: Cutter = { ...lessOf([[-1, 0, -(X + R / 2)]]), slices: (x, y, r, inner) => (asked.push([x, y, r, inner]), [given.slice()]) };
    const got = cutParts(cutter, 0.01, 'disc', X, Y, R, R, 0)!;
    expect(asked).toEqual([[X, Y, R, 0]]);
    expect(got.map((q) => q.shape).sort()).toEqual(['box', 'sector']);
    const box = got.find((q) => q.shape === 'box')!;
    expect([box.x, box.y]).toEqual([expect.closeTo(X - 0.05, 12), expect.closeTo(Y, 12)]);
  });
});
