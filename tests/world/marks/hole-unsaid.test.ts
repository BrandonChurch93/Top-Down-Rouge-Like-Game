// WHAT A CALLER OF hole.ts LEAVES UNSAID IS NOUGHT, AND A RING'S INNER SHARE IS HELD BETWEEN 0 AND 1
// (the keeper's rows O2686 and O2699, the mutation sweep of src/world/marks/, a head a group: hole.ts).
// The sweep of hole.ts left sixteen changed copies that no test of the list failed on, all of two kinds:
//   - `cutParts`, `cutSink` and `holedSink` each name words a caller may leave out (`p0`, `p1`, `lap`, `most`,
//     `bar`); each word left out with 1 in place of 0 passed every test (eleven copies); the same three words
//     of `cut` itself were counted as failed by the sweep only because their runs ran out of time, which is no
//     law held, so they are held here too;
//   - `clamp`, which holds the inner share of a ring (an `annulus`'s `p0`, a `sector`'s `p1`) between 0 and 1,
//     passed with its low end open, with its high end open, and with 0 given past the high end (three copies);
//     the two copies left (`>` as `>=` at 0, `<` as `<=` at 1) give 0 at 0 and 1 at 1 as the file does: THE SAME
//     for every number, by the line's own words, and no test can tell them apart.
// The file's own words, held here:
//   cut, over: "its straight ones laid over their neighbours by `lap` (0: side by side)".
//   holedSink: "`bar`: the widest a box at full strength may be to be cut as a bar of a line, in L
//   (`straight`); 0: none is."
// Each law is one call with the word left out against the same call with the word said as nought, piece for
// piece and number for number, on a shape the word tells on (a guard beside each says it does tell: the same
// call with the word said as 1 lays other pieces). The sizes and places are the test's own and reach no
// picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldShape } from '../../../src/contracts/world';
import { cut, cutParts, cutSink, holedSink, lessOf, sidesOf, type Hole } from '../../../src/world/marks/hole';
import { READ_LIMIT_MS } from './limits';
import { recorder, type Part } from './raster';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** A hole across the shapes below: from 0.2 to 1.4 L along x, 0.2 L wide, so it leaves the shapes by their right side. */
const HOLE: Hole = { x: 0.8, y: 0, ux: 1, uy: 0, half: 0.6, wide: 0.1 };
const CUT = lessOf(sidesOf(HOLE));
/** The test's own lengths, in L: how far a round rim may lie off its circle, a lap, the most a corner moves. */
const TOL = 0.01;
const LAP = 0.03;
const MOST = 0.05;
/** A round shape of the radius 1 about the middle, and a box 2 L long and 0.4 L wide over the hole. */
const R = 1;
const LONG = 2;
const THIN = 0.4;
/** How wide the base of a triangle 2 L long is: cut by the hole it leaves triangles, the pieces `most` tells on. */
const BASE = 1.2;
/** A sector's half angle, and the paint of a piece at full strength and of a translucent one. */
const HALF_ANGLE = 1;
const COLOUR = 0xc0ffee;
const FULL = 1;

type Words = [p0?: number, p1?: number, lap?: number, most?: number, bar?: number];
/** The pieces of one unit shape under the cut, with the words given after its turn. */
const pieces = (shape: WorldShape, sx: number, sy: number, ...words: Words): unknown => {
  const out = cutParts(CUT, TOL, shape, 0, 0, sx, sy, 0, ...words);
  expect(out, `the cut meets the ${shape}`).not.toBeNull();
  return out;
};
/** The pieces `cut` itself lays of one unit shape, each with the numbers it is laid with. */
const laid = (shape: WorldShape, sx: number, sy: number, ...words: Words): unknown[][] => {
  const out: unknown[][] = [];
  const met = cut((...numbers) => { out.push(numbers); }, CUT, TOL, shape, 0, 0, sx, sy, 0, ...words);
  expect(met, `the cut meets the ${shape}`).toBe(true);
  return out;
};
type Sink = ReturnType<typeof recorder>['sink'];
/** What reaches the sink under a cut sink from one shape at full strength: the thin box, or the triangle. */
const through = (make: (sink: Sink) => Sink, shape: 'box' | 'tri' = 'box'): Part[] => {
  const rec = recorder();
  make(rec.sink).add(shape, 0, 0, LONG, shape === 'box' ? THIN : BASE, 0, COLOUR, FULL);
  expect(rec.parts.length, `the cut lays pieces of the ${shape}`).toBeGreaterThan(0);
  return rec.parts;
};

describe('hole.ts, cutParts: a word left unsaid is nought', () => {
  it('`p0` unsaid: a ring is cut with no inner share', () => {
    expect(pieces('annulus', R, R)).toEqual(pieces('annulus', R, R, 0, 0, 0, 0, 0));
    expect(pieces('annulus', R, R, 1), 'the word tells on this shape').not.toEqual(pieces('annulus', R, R, 0));
  });
  it('`p1` unsaid: a sector is cut with no inner share', () => {
    expect(pieces('sector', R, R, HALF_ANGLE)).toEqual(pieces('sector', R, R, HALF_ANGLE, 0, 0, 0, 0));
    expect(pieces('sector', R, R, HALF_ANGLE, 1), 'the word tells on this shape').not.toEqual(pieces('sector', R, R, HALF_ANGLE, 0));
  });
  it('`lap` unsaid: the pieces lie side by side', () => {
    expect(pieces('disc', R, R, 0, 0)).toEqual(pieces('disc', R, R, 0, 0, 0, 0, 0));
    expect(pieces('disc', R, R, 0, 0, 1), 'the word tells on this shape').not.toEqual(pieces('disc', R, R, 0, 0, 0));
  });
  it('`most` unsaid beside a lap: no corner of a piece moves', () => {
    expect(pieces('tri', LONG, BASE, 0, 0, LAP)).toEqual(pieces('tri', LONG, BASE, 0, 0, LAP, 0, 0));
    expect(pieces('tri', LONG, BASE, 0, 0, LAP, 1), 'the word tells on this shape').not.toEqual(pieces('tri', LONG, BASE, 0, 0, LAP, 0));
  });
  it('`bar` unsaid: no box is cut as a bar of a line', () => {
    expect(pieces('box', LONG, THIN, 0, 0, LAP, MOST)).toEqual(pieces('box', LONG, THIN, 0, 0, LAP, MOST, 0));
    expect(pieces('box', LONG, THIN, 0, 0, LAP, MOST, 1), 'the word tells on this shape').not.toEqual(pieces('box', LONG, THIN, 0, 0, LAP, MOST, 0));
  });
});

describe('hole.ts, cut: a word left unsaid is nought', () => {
  it('`lap` unsaid', () => {
    expect(laid('disc', R, R, 0, 0)).toEqual(laid('disc', R, R, 0, 0, 0, 0, 0));
    expect(laid('disc', R, R, 0, 0, 1), 'the word tells on this shape').not.toEqual(laid('disc', R, R, 0, 0, 0));
  });
  it('`most` unsaid beside a lap', () => {
    expect(laid('tri', LONG, BASE, 0, 0, LAP)).toEqual(laid('tri', LONG, BASE, 0, 0, LAP, 0, 0));
    expect(laid('tri', LONG, BASE, 0, 0, LAP, 1), 'the word tells on this shape').not.toEqual(laid('tri', LONG, BASE, 0, 0, LAP, 0));
  });
  it('`bar` unsaid', () => {
    expect(laid('box', LONG, THIN, 0, 0, LAP, MOST)).toEqual(laid('box', LONG, THIN, 0, 0, LAP, MOST, 0));
    expect(laid('box', LONG, THIN, 0, 0, LAP, MOST, 1), 'the word tells on this shape').not.toEqual(laid('box', LONG, THIN, 0, 0, LAP, MOST, 0));
  });
});

describe('hole.ts, cutSink and holedSink: a word left unsaid is nought', () => {
  it('`lap` unsaid', () => {
    expect(through((s) => cutSink(s, CUT, TOL))).toEqual(through((s) => cutSink(s, CUT, TOL, 0, 0, 0)));
    expect(through((s) => holedSink(s, HOLE, TOL))).toEqual(through((s) => holedSink(s, HOLE, TOL, 0, 0, 0)));
    expect(through((s) => cutSink(s, CUT, TOL, 1)), 'the word tells on this box').not.toEqual(through((s) => cutSink(s, CUT, TOL, 0)));
  });
  it('`most` unsaid beside a lap', () => {
    expect(through((s) => cutSink(s, CUT, TOL, LAP), 'tri')).toEqual(through((s) => cutSink(s, CUT, TOL, LAP, 0, 0), 'tri'));
    expect(through((s) => holedSink(s, HOLE, TOL, LAP), 'tri')).toEqual(through((s) => holedSink(s, HOLE, TOL, LAP, 0, 0), 'tri'));
    expect(through((s) => cutSink(s, CUT, TOL, LAP, 1), 'tri'), 'the word tells on this triangle').not.toEqual(through((s) => cutSink(s, CUT, TOL, LAP, 0), 'tri'));
  });
  it('`bar` unsaid', () => {
    expect(through((s) => cutSink(s, CUT, TOL, LAP, MOST))).toEqual(through((s) => cutSink(s, CUT, TOL, LAP, MOST, 0)));
    expect(through((s) => holedSink(s, HOLE, TOL, LAP, MOST))).toEqual(through((s) => holedSink(s, HOLE, TOL, LAP, MOST, 0)));
    expect(through((s) => cutSink(s, CUT, TOL, LAP, MOST, 1)), 'the word tells on this box').not.toEqual(through((s) => cutSink(s, CUT, TOL, LAP, MOST, 0)));
  });
});

describe('hole.ts, clamp: the inner share of a cut ring is held between 0 and 1', () => {
  /** Shares below nought, between the ends, and past the whole: the test's own. */
  const BELOW = -0.5;
  const BETWEEN = 0.5;
  const PAST = 1.5;
  it('an annulus: a share below 0 is cut as 0, a share past 1 as 1, and one between as itself', () => {
    expect(pieces('annulus', R, R, BELOW)).toEqual(pieces('annulus', R, R, 0));
    expect(pieces('annulus', R, R, PAST)).toEqual(pieces('annulus', R, R, 1));
    expect(pieces('annulus', R, R, BETWEEN)).not.toEqual(pieces('annulus', R, R, 0));
    expect(pieces('annulus', R, R, BETWEEN)).not.toEqual(pieces('annulus', R, R, 1));
    expect(pieces('annulus', R, R, 1)).not.toEqual(pieces('annulus', R, R, 0));
  });
  it('a sector: the same of its inner share', () => {
    expect(pieces('sector', R, R, HALF_ANGLE, BELOW)).toEqual(pieces('sector', R, R, HALF_ANGLE, 0));
    expect(pieces('sector', R, R, HALF_ANGLE, PAST)).toEqual(pieces('sector', R, R, HALF_ANGLE, 1));
    expect(pieces('sector', R, R, HALF_ANGLE, BETWEEN)).not.toEqual(pieces('sector', R, R, HALF_ANGLE, 0));
    expect(pieces('sector', R, R, HALF_ANGLE, BETWEEN)).not.toEqual(pieces('sector', R, R, HALF_ANGLE, 1));
    expect(pieces('sector', R, R, HALF_ANGLE, 1)).not.toEqual(pieces('sector', R, R, HALF_ANGLE, 0));
  });
});
