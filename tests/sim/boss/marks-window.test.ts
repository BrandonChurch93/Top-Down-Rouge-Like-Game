/**
 * The geometry of the measure "a boss's warning marks in the window" (marks-window.ts): the extent of every
 * shape of the contract, the window under the top strip, how far out a mark lies, which mark a hazard shows.
 * The numbers here are a test's own lengths on a made-up ground, none of the game.
 */
import { describe, expect, it } from 'vitest';
import { DANGER_MARK_KINDS, NEUTRAL_MARK_KINDS, shapeBox } from '../../../src/sim/index';
import type { AnyShape, Hazard, State } from '../../../src/sim/index';
import { bossFixture } from './helpers';
import { SHARE_GRID, WHOLE_TURN, extentOf, gapTo, hiddenShare, holds, outBy, partIn, shown, warningMark, wayOut, windowUnderStrip, zoomToHold } from './marks-window';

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

describe('whether any part of a shape lies in a window, and how far a point lies from a shape', () => {
  // A made-up ground: one of each shape of the contract, a sector under and over a quarter turn each way, and a whole one.
  const shapes: AnyShape[] = [
    { kind: 'circle', x: 1, y: -1, r: 2 },
    { kind: 'ring', x: 0, y: 0, rInner: 4, rOuter: 5 },
    { kind: 'capsule', x0: -4, y0: -3, x1: 5, y1: 2, r: 0.5 },
    shapeBox(-5, 4, 4, -3, 0.4),
    { kind: 'sector', x: -1, y: 1, rInner: 1, rOuter: 5, dir: 0.3, halfAngle: 0.5 },
    { kind: 'sector', x: 0, y: 0, rInner: 2, rOuter: 4.5, dir: 2, halfAngle: 2.4 },
    { kind: 'sector', x: 0, y: 0, rInner: 3, rOuter: 4, dir: 0, halfAngle: Math.PI },
  ];
  // A small window slid over the ground, and a lattice of points in it that holds its four sides.
  const W = 2;
  const H = 1.5;
  const CELLS = 10;
  const SLIDE = 0.7;
  const REACH = 8;
  const lattice = (win: { left: number; right: number; top: number; bottom: number }): [number, number][] => {
    const out: [number, number][] = [];
    for (let i = 0; i <= CELLS; i++) for (let k = 0; k <= CELLS; k++) out.push([win.left + (i * W) / CELLS, win.top + (k * H) / CELLS]);
    return out;
  };
  // No point of the window is further from a point of the lattice than half a cell's corner to corner.
  const CELL = Math.hypot(W / CELLS, H / CELLS) / (1 + 1);

  it('a point of the shape in the window says a part is in; a part said in has a point of the window within a cell of the shape', () => {
    let saidIn = 0;
    let saidOut = 0;
    for (const s of shapes) {
      for (let x = -REACH; x <= REACH; x += SLIDE) {
        for (let y = -REACH; y <= REACH; y += SLIDE) {
          const win = { left: x, right: x + W, top: y, bottom: y + H };
          const points = lattice(win);
          const said = partIn(s, win);
          if (points.some(([px, py]) => holds(s, px, py))) expect(said, `${s.kind} at ${x.toFixed(1)}, ${y.toFixed(1)}`).toBe(true);
          if (said) {
            saidIn += 1;
            expect(Math.min(...points.map(([px, py]) => gapTo(s, px, py))), `${s.kind} at ${x.toFixed(1)}, ${y.toFixed(1)}`).toBeLessThanOrEqual(CELL + 1 / 10 ** CLOSE);
          } else saidOut += 1;
        }
      }
    }
    // Both answers were given, many times each.
    expect(saidIn).toBeGreaterThan(shapes.length);
    expect(saidOut).toBeGreaterThan(shapes.length);
  });

  it('a lane askew past a window\'s corner has no part in it, though its upright rectangle has; a window in a ring\'s hole holds no part of the ring', () => {
    const lane = shapeBox(0, 0, 10, 10, 0.5);
    const corner = { left: 6, right: 9, top: 0, bottom: 3 };
    expect(outBy(extentOf(lane), { left: -1, right: 11, top: -1, bottom: 11 })).toBe(0);
    expect(shown(extentOf(lane), corner).share).toBeGreaterThan(0);
    expect(partIn(lane, corner)).toBe(false);
    expect(partIn({ kind: 'capsule', x0: 0, y0: 0, x1: 10, y1: 10, r: 0.5 }, corner)).toBe(false);
    expect(partIn(lane, { left: 4, right: 9, top: 0, bottom: 5 })).toBe(true);
    const ring: AnyShape = { kind: 'ring', x: 0, y: 0, rInner: 4, rOuter: 5 };
    expect(partIn(ring, { left: -1, right: 1, top: -1, bottom: 1 })).toBe(false);
    expect(partIn(ring, { left: -1, right: 4, top: -1, bottom: 1 })).toBe(true);
    expect(partIn(ring, { left: 6, right: 8, top: -1, bottom: 1 })).toBe(false);
    // A sector's arc through a window none of whose corners it holds and neither of whose straight sides it meets.
    const fan: AnyShape = { kind: 'sector', x: 0, y: 0, rInner: 0, rOuter: 5, dir: 0, halfAngle: 1 };
    expect(partIn(fan, { left: 4.5, right: 7, top: -0.5, bottom: 0.5 })).toBe(true);
    expect(partIn(fan, { left: 5.5, right: 7, top: -0.5, bottom: 0.5 })).toBe(false);
  });

  it('how far a point lies from a shape: nothing where the shape holds it, else to its nearest rim', () => {
    expect(gapTo({ kind: 'circle', x: 0, y: 0, r: 2 }, 5, 0)).toBeCloseTo(3, CLOSE);
    expect(gapTo({ kind: 'circle', x: 0, y: 0, r: 2 }, 1, 1)).toBe(0);
    expect(gapTo({ kind: 'ring', x: 0, y: 0, rInner: 4, rOuter: 5 }, 1, 0)).toBeCloseTo(3, CLOSE);
    expect(gapTo({ kind: 'ring', x: 0, y: 0, rInner: 4, rOuter: 5 }, 0, 7)).toBeCloseTo(2, CLOSE);
    expect(gapTo({ kind: 'capsule', x0: 0, y0: 0, x1: 6, y1: 0, r: 1 }, 3, 4)).toBeCloseTo(3, CLOSE);
    expect(gapTo({ kind: 'capsule', x0: 0, y0: 0, x1: 6, y1: 0, r: 1 }, 9, 4)).toBeCloseTo(4, CLOSE);
    // A box from (0, 0) to (8, 0), a half width of 1: beside it, beyond its end, off its corner.
    expect(gapTo(shapeBox(0, 0, 8, 0, 1), 4, 3)).toBeCloseTo(2, CLOSE);
    expect(gapTo(shapeBox(0, 0, 8, 0, 1), 10, 0)).toBeCloseTo(2, CLOSE);
    expect(gapTo(shapeBox(0, 0, 8, 0, 1), 11, 5)).toBeCloseTo(5, CLOSE);
    // A sector to the right, a quarter turn wide in all: beyond its arc, in its hole, and beside a straight side.
    const fan: AnyShape = { kind: 'sector', x: 0, y: 0, rInner: 1, rOuter: 5, dir: 0, halfAngle: Math.PI / 4 };
    expect(gapTo(fan, 7, 0)).toBeCloseTo(2, CLOSE);
    expect(gapTo(fan, 0.25, 0)).toBeCloseTo(0.75, CLOSE);
    expect(gapTo(fan, 0, 3)).toBeCloseTo(3 * Math.SQRT1_2, CLOSE);
    expect(gapTo(fan, -3, 0)).toBeCloseTo(Math.hypot(-3 - Math.SQRT1_2, Math.SQRT1_2), CLOSE);
    for (const s of shapes) {
      for (let x = -REACH; x <= REACH; x += SLIDE) for (let y = -REACH; y <= REACH; y += SLIDE) expect(gapTo(s, x, y) === 0, `${s.kind} at ${x.toFixed(1)}, ${y.toFixed(1)}`).toBe(holds(s, x, y));
    }
  });
});

describe('the share of a mark\'s paint that lies out of a window', () => {
  const win = { left: -10, right: 10, top: -5, bottom: 5 };
  /** The reading is on a grid: a share is right to within one row of it. */
  const ROW = 1 / SHARE_GRID;

  it('a mark whole in the window hides nothing; one with no part in it is hidden whole', () => {
    expect(hiddenShare({ kind: 'circle', x: 0, y: 0, r: 2 }, win)).toBe(0);
    expect(hiddenShare({ kind: 'circle', x: 20, y: 0, r: 2 }, win)).toBe(1);
    // A ring about the window, the window in its hole: no part of its paint is in.
    expect(hiddenShare({ kind: 'ring', x: 0, y: 0, rInner: 12, rOuter: 13 }, win)).toBe(1);
  });

  it('a disc on the window\'s side is hidden by half; a lane a quarter of whose length lies past the side, by a quarter', () => {
    expect(Math.abs(hiddenShare({ kind: 'circle', x: 10, y: 0, r: 2 }, win) - 1 / 2)).toBeLessThanOrEqual(ROW);
    expect(Math.abs(hiddenShare({ kind: 'circle', x: 0, y: -5, r: 3 }, win) - 1 / 2)).toBeLessThanOrEqual(ROW);
    // A lane from x 4 to x 12, a unit to each side: its last quarter lies past the right side.
    expect(Math.abs(hiddenShare(shapeBox(4, 0, 12, 0, 1), win) - 1 / 4)).toBeLessThanOrEqual(ROW);
  });

  it('it is the paint that is read, not the mark\'s upright rectangle', () => {
    // A lane askew whose far end leaves by the corner: of its rectangle more lies out than of its paint.
    const lane = shapeBox(4, 0, 12, 6, 1);
    const paint = hiddenShare(lane, win);
    expect(paint).toBeGreaterThan(0);
    expect(paint).toBeLessThan(1 - shown(extentOf(lane), win).share);
    // A ring cut by the side through its middle: half of its paint, though its hole is no paint at all.
    expect(Math.abs(hiddenShare({ kind: 'ring', x: 10, y: 0, rInner: 1, rOuter: 3 }, win) - 1 / 2)).toBeLessThanOrEqual(ROW);
  });

  it('a mark too thin for the grid is hidden whole or not at all, as it has a part in the window or none', () => {
    const thin: AnyShape = { kind: 'box', x: 0, y: 0, hx: 3, hy: 0, w: 0 };
    expect(hiddenShare(thin, win)).toBe(0);
    expect(hiddenShare({ ...thin, x: 30 }, win)).toBe(1);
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
