// LOT SG (the keeper's order of Dec 12, 2026, 1:22 AM MT), the sweep of src/sim/weapons/frame.ts, PART 6, PIECE A,
// the settings, the rows, the cooldown, the wall, the named moments, the shapes and the lists of foes (l.20 to
// l.452), the other changes of each line: those no test caught that a rule or the function's own word stands on.
// No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import type { AnyShape, Bounds, SimEvent, Vec } from '../../../src/sim/contract/index';
import { byNearThenOld, cycle, dist, num, nums, openShapes, row, show, wallStop, writeShapes } from '../../../src/sim/weapons/frame';
import type { Fire } from '../../../src/sim/weapons/frame';
import { checkRows, forward, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

/** The weapon the hand-made Fires are laid under. */
const STRIKER = 'greatsword';
const strikerRow = checkRows(STRIKER)[0]!;

function bed(): WeaponFixture {
  return weaponFixture(STRIKER, strikerRow.rank, strikerRow.form);
}

function fireOf(fx: WeaponFixture): Fire {
  return { state: fx.state, ctx: fx.ctx, slot: fx.slot, own: {}, id: STRIKER, key: STRIKER, prefix: 'w', now: fx.state.clock.tick, d: fx.state.build.derived, evolved: false };
}

type Fired = Extract<SimEvent, { type: 'weaponFired' }>;

/** The weapons' named moments sent since the last asking. */
function fired(fx: WeaponFixture): Fired[] {
  const out: Fired[] = [];
  for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired') out.push(e);
  return out;
}

/** A half, as a divisor: a share of the test's own; nought and the whole of a share. */
const HALF = 2;
const NOUGHT = 0;
const WHOLE = 1;

describe('a setting asked as one number (frame.ts l.95 to l.99)', () => {
  /** A setting that is a list of numbers: mutation.ts reads it by nums(). */
  const A_LIST = 'mutation_stage_share';

  it('a list of numbers is not one number, said in the frame\'s own words with the name asked', () => {
    expect(Array.isArray(nums(A_LIST))).toBe(true);
    expect(() => num(A_LIST)).toThrow(`The setting ${A_LIST} is not one number`);
  });
});

describe('a number of a weapon\'s row that is not there (frame.ts l.130 to l.134)', () => {
  /** A word no row of any weapon is named by. */
  const NO_STAT = 'no_such_stat_of_the_sweep';

  it('the frame says whose row, which number, which rank and which form', () => {
    const fx = bed();
    const f = fireOf(fx);
    expect(() => row(f, NO_STAT)).toThrow(`The row of ${f.id} holds no number ${NO_STAT} (rank ${f.slot.rank}, ${f.slot.form})`);
  });
});

describe('the beat of an attack\'s start (frame.ts l.176 to l.178)', () => {
  /** The row of the striker's cooldown, as greatsword.ts asks it. */
  const COOLDOWN = 'cooldown_s';

  it('is said at the knight\'s place, wherever he stands', () => {
    const fx = bed();
    const way = forward(fx);
    fx.state.rider.pos = { x: fx.state.rider.pos.x + way.x, y: fx.state.rider.pos.y + way.y };
    // The control: he does not stand on the field's nought, where a place left out would read the same.
    expect(Math.hypot(fx.state.rider.pos.x, fx.state.rider.pos.y)).toBeGreaterThan(NOUGHT);
    const f = fireOf(fx);
    fired(fx);
    expect(cycle(f, row(f, COOLDOWN))).toBe(true);
    const beats = fired(fx);
    expect(beats.length).toBe(WHOLE);
    expect(beats[NOUGHT]!.pos).toEqual(fx.state.rider.pos);
  });
});

describe('where a stretch ends on a face of the field (frame.ts l.233 to l.255)', () => {
  /** Faces of the test's own, a view's width and height off the view's middle; `open` leaves the y faces out. */
  function walled(fx: WeaponFixture, open = false): { x1: number; y1: number; w: number; h: number; x: number; y: number } {
    const v = fx.state.view;
    const b: Bounds = { x0: v.x - v.w, y0: open ? null : v.y - v.h, x1: v.x + v.w, y1: open ? null : v.y + v.h };
    fx.state.field.bounds = b;
    return { x1: v.x + v.w, y1: v.y + v.h, w: v.w, h: v.h, x: v.x, y: v.y };
  }

  /** The point a share of the way from one point to another. */
  const along = (from: Vec, to: Vec, share: number): Vec => ({ x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share });

  it('a slant into the x face alone ends ON the face, at the place along it the share flown gives', () => {
    const fx = bed();
    const b = walled(fx);
    const from: Vec = { x: b.x1 - b.w / HALF, y: b.y };
    const to: Vec = { x: b.x1 + b.w, y: b.y + b.h / HALF };
    const share = (b.x1 - from.x) / (to.x - from.x);
    // The control: not half the way, where a share counted from the far end would read the same.
    expect(share).not.toBeCloseTo(WHOLE - share);
    expect(to.y).toBeLessThan(b.y1);
    const stop = wallStop(fireOf(fx), from.x, from.y, to.x, to.y)!;
    expect(stop.x).toBe(b.x1);
    expect(stop.y).toBeCloseTo(along(from, to, share).y);
  });

  it('a slant into the y face alone ends ON that face, at the place along it the share flown gives', () => {
    const fx = bed();
    const b = walled(fx);
    const from: Vec = { x: b.x, y: b.y1 - b.h / HALF };
    const to: Vec = { x: b.x + b.w / HALF, y: b.y1 + b.h };
    const share = (b.y1 - from.y) / (to.y - from.y);
    expect(to.x).toBeLessThan(b.x1);
    const stop = wallStop(fireOf(fx), from.x, from.y, to.x, to.y)!;
    expect(stop.y).toBe(b.y1);
    expect(stop.x).toBeCloseTo(along(from, to, share).x);
  });

  it('on a field with no y faces a slant into the x face keeps its place along the wall', () => {
    const fx = bed();
    const b = walled(fx, true);
    // Over the field's nought and going up, where a face that is not there would read as nought.
    const y = Math.abs(b.y) + b.h / HALF;
    const from: Vec = { x: b.x1 - b.w / HALF, y };
    const to: Vec = { x: b.x1 + b.w, y: y + b.h / HALF };
    const share = (b.x1 - from.x) / (to.x - from.x);
    const stop = wallStop(fireOf(fx), from.x, from.y, to.x, to.y)!;
    expect(stop.x).toBe(b.x1);
    expect(stop.y).toBeGreaterThan(from.y);
    expect(stop.y).toBeCloseTo(along(from, to, share).y);
  });

  it('with both faces ahead and the x face met first: the x face, and the place along it short of the corner', () => {
    const fx = bed();
    const b = walled(fx);
    const from: Vec = { x: b.x1 - b.w / HALF, y: b.y1 - b.h / HALF };
    const to: Vec = { x: b.x1 + b.w, y: b.y1 + b.h / HALF };
    const shareX = (b.x1 - from.x) / (to.x - from.x);
    const shareY = (b.y1 - from.y) / (to.y - from.y);
    expect(shareX).toBeLessThan(shareY);
    const stop = wallStop(fireOf(fx), from.x, from.y, to.x, to.y)!;
    expect(stop.x).toBe(b.x1);
    expect(stop.y).toBeLessThan(b.y1);
    expect(stop.y).toBeCloseTo(along(from, to, shareX).y);
  });

  it('with both faces ahead and the y face met first: the y face, and the place along it short of the corner', () => {
    const fx = bed();
    const b = walled(fx);
    const from: Vec = { x: b.x1 - b.w / HALF, y: b.y1 - b.h / HALF };
    const to: Vec = { x: b.x1 + b.w / HALF, y: b.y1 + b.h };
    const shareX = (b.x1 - from.x) / (to.x - from.x);
    const shareY = (b.y1 - from.y) / (to.y - from.y);
    expect(shareY).toBeLessThan(shareX);
    const stop = wallStop(fireOf(fx), from.x, from.y, to.x, to.y)!;
    expect(stop.y).toBe(b.y1);
    expect(stop.x).toBeLessThan(b.x1);
    expect(stop.x).toBeCloseTo(along(from, to, shareY).x);
  });

  it('a stretch that begins past the y face and flies on outward ends where it stands (a case no play has shown)', () => {
    const fx = bed();
    const b = walled(fx);
    const from: Vec = { x: b.x, y: b.y1 + b.h };
    const to: Vec = { x: b.x + b.w / HALF, y: from.y + b.h };
    expect(from.y).toBeGreaterThan(b.y1);
    expect(to.x).toBeLessThan(b.x1);
    expect(wallStop(fireOf(fx), from.x, from.y, to.x, to.y)).toEqual(from);
  });
});

describe('the count of the ids given to shapes (frame.ts l.368 to l.377, l.390)', () => {
  /** The keys build.own keeps that count and the standing ids under (frame.ts, writeShapes). */
  const COUNT = 'shapeNext';
  const IDS = 'shapeIds';

  it('on a build that holds no count yet, the count kept after a tick is the number of ids given, each id its own', () => {
    const fx = bed();
    const f = fireOf(fx);
    const p = fx.state.rider.pos;
    const v = fx.state.view;
    const round: AnyShape = { kind: 'circle', x: p.x, y: p.y, r: v.h };
    const lane: AnyShape = { kind: 'capsule', x0: p.x, y0: p.y, x1: p.x + v.w, y1: p.y, r: v.h };
    const at = { from: fx.state.clock.tick, until: fx.state.clock.tick };
    // A build that has given no id yet: neither key is there.
    delete fx.state.build.own[COUNT];
    delete fx.state.build.own[IDS];
    openShapes();
    show(f, 'the one', round, at);
    show(f, 'the other', lane, at);
    writeShapes(fx.state);
    const ids = fx.state.shapes.map((s) => s.id);
    expect(ids.length).toBeGreaterThan(NOUGHT);
    expect(new Set(ids).size).toBe(ids.length);
    expect(fx.state.build.own[COUNT]).toBe(ids.length);
    expect(Math.max(...ids)).toBe(ids.length);
  });
});

describe('the order of the ties of an aim (frame.ts l.418 to l.421)', () => {
  it('of two foes as near, the older on the field comes first, though its id is the higher', () => {
    const fx = bed();
    const way = forward(fx);
    // Both on one spot ahead of him: as near to the bit.
    const young = still(fx, way.x, way.y);
    const old = still(fx, way.x, way.y);
    young.spawnTick = old.spawnTick + WHOLE;
    const from = fx.state.rider.pos;
    // The controls: as near, and the older is the one a tie by the id alone would put last.
    expect(dist(old.pos, from)).toBe(dist(young.pos, from));
    expect(old.id).toBeGreaterThan(young.id);
    expect([young, old].sort(byNearThenOld(from)).map((e) => e.id)).toEqual([old.id, young.id]);
  });
});
