/**
 * The geometry of the measure "a boss's warning marks in the window" (marks-window.ts): the extent of every
 * shape of the contract, the window under the top strip, how far out a mark lies, which mark a hazard shows.
 * The numbers here are a test's own lengths on a made-up ground, none of the game.
 */
import { describe, expect, it } from 'vitest';
import { DANGER_MARK_KINDS, NEUTRAL_MARK_KINDS, shapeBox } from '../../../src/sim/index';
import type { AnyShape, Hazard, State } from '../../../src/sim/index';
import { bossFixture } from './helpers';
import { WHOLE_TURN, extentOf, outBy, warningMark, windowUnderStrip } from './marks-window';

const CLOSE = 9;
const near = (got: { left: number; right: number; top: number; bottom: number }, want: [number, number, number, number]): void => {
  expect(got.left).toBeCloseTo(want[0], CLOSE);
  expect(got.right).toBeCloseTo(want[1], CLOSE);
  expect(got.top).toBeCloseTo(want[2], CLOSE);
  expect(got.bottom).toBeCloseTo(want[3], CLOSE);
};

describe('the extent of a shape', () => {
  it('a circle and a ring: the middle, the outer radius each way', () => {
    near(extentOf({ kind: 'circle', x: 3, y: -2, r: 2 }), [1, 5, -4, 0]);
    near(extentOf({ kind: 'ring', x: 3, y: -2, rInner: 1, rOuter: 4 }), [-1, 7, -6, 2]);
  });

  it('a capsule: its two ends, the radius each way', () => {
    near(extentOf({ kind: 'capsule', x0: 0, y0: 0, x1: 6, y1: -3, r: 1 }), [-1, 7, -4, 1]);
  });

  it('a box: its four corners, along an axis and turned', () => {
    near(extentOf(shapeBox(0, 0, 8, 0, 1)), [0, 8, -1, 1]);
    near(extentOf(shapeBox(0, 0, 0, 8, 1)), [-1, 1, 0, 8]);
    // Turned an eighth: each corner is the end plus and minus the normal.
    const h = Math.SQRT1_2;
    near(extentOf(shapeBox(0, 0, 4, 4, 1)), [-h, 4 + h, -h, 4 + h]);
    // A box of no length holds its middle alone.
    near(extentOf({ kind: 'box', x: 2, y: 2, hx: 0, hy: 0, w: 1 }), [2, 2, 2, 2]);
  });

  it('a sector: its corners, and the outer arc where it crosses an axis', () => {
    // A quarter fan about +x: it reaches rOuter along +x and no further than its two ends up and down.
    const quarter = extentOf({ kind: 'sector', x: 0, y: 0, rInner: 0, rOuter: 4, dir: 0, halfAngle: WHOLE_TURN / 8 });
    near(quarter, [0, 4, -4 * Math.SQRT1_2, 4 * Math.SQRT1_2]);
    // A half fan about +y (down the screen): the whole width, and from the middle down.
    near(extentOf({ kind: 'sector', x: 1, y: 1, rInner: 0, rOuter: 2, dir: WHOLE_TURN / 4, halfAngle: WHOLE_TURN / 4 }), [-1, 3, 1, 3]);
    // With an inner radius the near side starts at the inner arc's ends.
    const band = extentOf({ kind: 'sector', x: 0, y: 0, rInner: 2, rOuter: 4, dir: 0, halfAngle: WHOLE_TURN / 8 });
    near(band, [2 * Math.SQRT1_2, 4, -4 * Math.SQRT1_2, 4 * Math.SQRT1_2]);
    // An aim past a whole turn, and a negative one, cross the same axes.
    near(extentOf({ kind: 'sector', x: 0, y: 0, rInner: 0, rOuter: 4, dir: WHOLE_TURN, halfAngle: WHOLE_TURN / 8 }), [0, 4, -4 * Math.SQRT1_2, 4 * Math.SQRT1_2]);
    near(extentOf({ kind: 'sector', x: 0, y: 0, rInner: 0, rOuter: 4, dir: -WHOLE_TURN / 4, halfAngle: WHOLE_TURN / 8 }), [-4 * Math.SQRT1_2, 4 * Math.SQRT1_2, -4, 0]);
    // A fan of a whole turn is a disc.
    near(extentOf({ kind: 'sector', x: 0, y: 0, rInner: 0, rOuter: 4, dir: 1, halfAngle: WHOLE_TURN / 2 }), [-4, 4, -4, 4]);
  });
});

describe('the window under the top strip', () => {
  const view = (zoom: number): State => {
    const f = bossFixture();
    const base = { w: 10, h: 20, hudTop: 4 };
    f.state.view = { x: 100, y: 50, w: base.w * zoom, h: base.h * zoom, zoom, base };
    return f.state;
  };

  it('is the rectangle shown less the strip, which is laid under the view\'s top times the zoom', () => {
    near(windowUnderStrip(view(1)), [95, 105, 44, 60]);
    near(windowUnderStrip(view(1 / 2)), [97.5, 102.5, 47, 55]);
    near(windowUnderStrip(view(2)), [90, 110, 38, 70]);
  });

  it('a mark is out by its worst side, and by nothing when the whole of it lies inside', () => {
    const win = windowUnderStrip(view(1));
    expect(outBy(extentOf({ kind: 'circle', x: 100, y: 52, r: 2 }), win)).toBe(0);
    // Touching the sides is inside.
    expect(outBy({ left: 95, right: 105, top: 44, bottom: 60 }, win)).toBe(0);
    expect(outBy(extentOf({ kind: 'circle', x: 104, y: 52, r: 2 }), win)).toBeCloseTo(1, CLOSE);
    expect(outBy(extentOf({ kind: 'circle', x: 96, y: 52, r: 2 }), win)).toBeCloseTo(1, CLOSE);
    expect(outBy(extentOf({ kind: 'circle', x: 100, y: 59, r: 2 }), win)).toBeCloseTo(1, CLOSE);
    // Under the strip: a mark that lies in the view and behind the strip is out by the part behind it.
    expect(outBy(extentOf({ kind: 'circle', x: 100, y: 43, r: 2 }), win)).toBeCloseTo(3, CLOSE);
    // The worst side stands: out by 1 to the right and by 3 at the top.
    expect(outBy(extentOf({ kind: 'circle', x: 104, y: 43, r: 2 }), win)).toBeCloseTo(3, CLOSE);
  });
});

describe('the warning mark a hazard shows', () => {
  const shape: AnyShape = { kind: 'circle', x: 0, y: 0, r: 1 };
  const printed: AnyShape = shapeBox(0, 0, 4, 0, 1);
  const hazard = (over: Partial<Hazard>): Hazard => ({ phase: 'tell', shape, ...over }) as Hazard;

  it('with no mark written: the shape itself, in its tell alone', () => {
    expect(warningMark(hazard({}), 0)).toBe(shape);
    expect(warningMark(hazard({ phase: 'live' }), 0)).toBeNull();
    expect(warningMark(hazard({ phase: 'spent' }), 0)).toBeNull();
  });

  it('with a mark of a danger family: the mark\'s shape, from the tick it shows', () => {
    for (const kind of DANGER_MARK_KINDS) {
      expect(warningMark(hazard({ mark: { kind, shape: printed, from: 5 } }), 5)).toBe(printed);
      expect(warningMark(hazard({ mark: { kind, shape: printed, from: 5 } }), 4)).toBeNull();
      expect(warningMark(hazard({ mark: { kind, shape: printed, from: 5, preview: true } }), 6)).toBe(printed);
    }
  });

  it('with the word none, or a neutral family: no warning mark', () => {
    expect(warningMark(hazard({ mark: { kind: 'none', shape: printed, from: 0 } }), 3)).toBeNull();
    for (const kind of NEUTRAL_MARK_KINDS) expect(warningMark(hazard({ mark: { kind, shape: printed, from: 0 } }), 3)).toBeNull();
  });
});
