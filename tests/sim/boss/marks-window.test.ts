/**
 * The geometry of the measure "a boss's warning marks in the window" (marks-window.ts): the extent of every
 * shape of the contract, the window under the top strip, how far out a mark lies, which mark a hazard shows.
 * The numbers here are a test's own lengths on a made-up ground, none of the game.
 */
import { describe, expect, it } from 'vitest';
import { DANGER_MARK_KINDS, NEUTRAL_MARK_KINDS, shapeBox } from '../../../src/sim/index';
import type { AnyShape, Hazard, State } from '../../../src/sim/index';
import { bossFixture } from './helpers';
import { WHOLE_TURN, extentOf, holds, outBy, shown, warningMark, wayOut, windowUnderStrip, zoomToHold } from './marks-window';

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

describe('the zoom that would hold a mark, and what of a mark shows', () => {
  const view = (zoom: number): State => {
    const f = bossFixture();
    const base = { w: 10, h: 20, hudTop: 4 };
    f.state.view = { x: 100, y: 50, w: base.w * zoom, h: base.h * zoom, zoom, base };
    return f.state;
  };
  const at = (state: State, zoom: number): State => {
    state.view.zoom = zoom;
    state.view.w = state.view.base.w * zoom;
    state.view.h = state.view.base.h * zoom;
    return state;
  };

  it('the zoom to hold a mark is the least at which it lies whole under the strip, the camera where it stands', () => {
    const marks = [
      extentOf({ kind: 'circle', x: 104, y: 52, r: 2 }), // out to the right
      extentOf({ kind: 'circle', x: 100, y: 43, r: 2 }), // behind the strip
      extentOf({ kind: 'circle', x: 100, y: 61, r: 2 }), // out at the foot
      extentOf({ kind: 'circle', x: 92, y: 40, r: 1 }), // out at a corner
    ];
    const HAIR = 1e-6;
    for (const e of marks) {
      const state = view(1);
      const z = zoomToHold(e, state);
      expect(z).toBeGreaterThan(1);
      expect(outBy(e, windowUnderStrip(at(state, z + HAIR)))).toBe(0);
      expect(outBy(e, windowUnderStrip(at(state, z - HAIR)))).toBeGreaterThan(0);
    }
    // A mark that lies whole inside asks no more than the zoom that stands; the answer does not read that zoom.
    const inside = extentOf({ kind: 'circle', x: 100, y: 52, r: 2 });
    expect(zoomToHold(inside, view(1))).toBeLessThanOrEqual(1);
    expect(zoomToHold(inside, view(2))).toBeCloseTo(zoomToHold(inside, view(1)), CLOSE);
    // To the right alone: the far side over the half width of the base.
    expect(zoomToHold(marks[0]!, view(1))).toBeCloseTo(6 / 5, CLOSE);
  });

  it('what shows of a mark: the share of its rectangle inside, and whether its middle is', () => {
    const win = windowUnderStrip(view(1));
    expect(shown(extentOf({ kind: 'circle', x: 100, y: 52, r: 2 }), win)).toEqual({ share: 1, middle: true });
    // Half out to the right, its middle on the side: the side is inside.
    const half = shown(extentOf({ kind: 'circle', x: 105, y: 52, r: 2 }), win);
    expect(half.share).toBeCloseTo(1 / 2, CLOSE);
    expect(half.middle).toBe(true);
    // Most of it out: the middle out, a quarter shows.
    const rim = shown(extentOf({ kind: 'circle', x: 106, y: 52, r: 2 }), win);
    expect(rim.share).toBeCloseTo(1 / 4, CLOSE);
    expect(rim.middle).toBe(false);
    // The whole of it out.
    expect(shown(extentOf({ kind: 'circle', x: 120, y: 52, r: 2 }), win)).toEqual({ share: 0, middle: false });
    // Behind the strip is out.
    expect(shown(extentOf({ kind: 'circle', x: 100, y: 41, r: 1 }), win)).toEqual({ share: 0, middle: false });
  });
});

describe('a point in a shape, and the nearest clear ground', () => {
  it('each shape of the contract holds its inside and its rim, and nothing else', () => {
    expect(holds({ kind: 'circle', x: 0, y: 0, r: 2 }, 2, 0)).toBe(true);
    expect(holds({ kind: 'circle', x: 0, y: 0, r: 2 }, 2, 1)).toBe(false);
    const ring: AnyShape = { kind: 'ring', x: 0, y: 0, rInner: 2, rOuter: 4 };
    expect([holds(ring, 0, 0), holds(ring, 0, 3), holds(ring, 5, 0)]).toEqual([false, true, false]);
    const capsule: AnyShape = { kind: 'capsule', x0: 0, y0: 0, x1: 6, y1: 0, r: 1 };
    expect([holds(capsule, 3, 1), holds(capsule, -1, 0), holds(capsule, 7, 0), holds(capsule, 3, 2), holds(capsule, 7, 1)]).toEqual([true, true, true, false, false]);
    // A box has square ends: the corner a capsule rounds off is the box's.
    const box = shapeBox(0, 0, 6, 0, 1);
    expect([holds(box, 6, 1), holds(box, 0, -1), holds(box, 7, 0), holds(box, 3, 2)]).toEqual([true, true, false, false]);
    // Turned a quarter: along +y.
    const up = shapeBox(0, 0, 0, 6, 1);
    expect([holds(up, 1, 3), holds(up, 2, 3), holds(up, 0, 7)]).toEqual([true, false, false]);
    // A sector about +x, an eighth of a turn each way, between two radii.
    const sector: AnyShape = { kind: 'sector', x: 0, y: 0, rInner: 1, rOuter: 4, dir: 0, halfAngle: WHOLE_TURN / 8 };
    expect([holds(sector, 3, 0), holds(sector, 2, 1), holds(sector, 0, 3), holds(sector, 5, 0), holds(sector, 0.5, 0), holds(sector, -3, 0)]).toEqual([true, true, false, false, false, false]);
    // A sector about -x holds across the seam of the turn.
    const back: AnyShape = { kind: 'sector', x: 0, y: 0, rInner: 0, rOuter: 4, dir: WHOLE_TURN / 2, halfAngle: WHOLE_TURN / 8 };
    expect([holds(back, -3, 0.5), holds(back, -3, -0.5), holds(back, 3, 0)]).toEqual([true, true, false]);
    // A whole turn is a ring.
    expect(holds({ kind: 'sector', x: 0, y: 0, rInner: 0, rOuter: 4, dir: 0, halfAngle: WHOLE_TURN / 2 }, -3, 0)).toBe(true);
  });

  it('the nearest clear ground: none for a point that stands clear; else the nearest way out, within a stride', () => {
    const lane = shapeBox(0, 0, 8, 0, 1);
    expect(wayOut(lane, 4, 3)).toBeNull();
    // In the lane, nearer its upper side: out across that side, a little over the gap.
    const out = wayOut(lane, 4, 0.5)!;
    expect(holds(lane, out.x, out.y)).toBe(false);
    expect(out.d).toBeGreaterThan(1 / 2);
    expect(out.d).toBeLessThan(1 / 2 + 1 / 10);
    expect(out.y).toBeGreaterThan(1);
    // In a ring's band, nearer the hole: into the hole.
    const band: AnyShape = { kind: 'ring', x: 0, y: 0, rInner: 2, rOuter: 6 };
    const hole = wayOut(band, 2.5, 0)!;
    expect(Math.hypot(hole.x, hole.y)).toBeLessThan(2);
    expect(hole.d).toBeLessThan(1 / 2 + 1 / 10);
    // In a circle's middle: out by its radius, a little over.
    const round = wayOut({ kind: 'circle', x: 0, y: 0, r: 3 }, 0, 0)!;
    expect(round.d).toBeGreaterThan(3);
    expect(round.d).toBeLessThan(3 + 1 / 10);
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
