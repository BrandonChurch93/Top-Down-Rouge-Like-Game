// LOT SG (the keeper's order of Dec 12, 2026, 1:22 AM MT), the sweep of src/sim/weapons/frame.ts, PART 5, the
// rows, the shapes, the aim and the geometry (l.20 to l.758): the changes of it no test caught that a rule or
// the function's own word stands on. No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import type { AnyShape, Enemy, Prop, SimEvent, Vec } from '../../../src/sim/contract/index';
import {
  aimable, beat, beatWay, bossSteps, densestSpot, facingAngle, guardFacts, inCapsule, killsForHalo, killsNoted, num, nums, openShapes, send, show,
  strikeProps, takeKills, TURN, wallStop, wrap, writeShapes,
} from '../../../src/sim/weapons/frame';
import type { Body, Fire } from '../../../src/sim/weapons/frame';
import { checkRows, forward, ridden, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

/** The weapon the hand-made Fires are laid under; no row of it is fired. */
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

/** The first place of a list, nought and one: the test's own, no number of the game. */
const FIRST = 0;
const NOUGHT = 0;
const ONE = 1;
/** A half, as a divisor: a share of the test's own. */
const HALF = 2;

describe('a setting asked as a list (frame.ts l.102 to l.106)', () => {
  /** A setting that is one number: frame.ts reads it by num() in crowdCount. */
  const ONE_NUMBER = 'boss_crowd_count';

  it('one number is no list of numbers, said in the frame\'s own words', () => {
    expect(typeof num(ONE_NUMBER)).toBe('number');
    expect(() => nums(ONE_NUMBER)).toThrow(`The setting ${ONE_NUMBER} is no list of numbers`);
  });
});

describe('a stretch that begins past a face of the field and flies on outward (frame.ts l.231, l.239, l.251)', () => {
  it('ends where it stands', () => {
    const fx = bed();
    const v = fx.state.view;
    // Faces of the test's own, a view's width and height off the view's middle.
    fx.state.field.bounds = { x0: v.x - v.w, y0: v.y - v.h, x1: v.x + v.w, y1: v.y + v.h };
    const from: Vec = { x: v.x + v.w + v.w, y: v.y };
    const to: Vec = { x: from.x + v.w, y: from.y + v.h / HALF };
    expect(from.x).toBeGreaterThan(v.x + v.w);
    expect(wallStop(fireOf(fx), from.x, from.y, to.x, to.y)).toEqual(from);
  });
});

describe('the named moments (frame.ts l.278 to l.291)', () => {
  /** A beat every weapon may say (frame.ts, cycle: the word it says of itself). */
  const BEAT = 'fire';

  it('a beat told without `last` carries no key of that name; told with it, it carries the word', () => {
    const fx = bed();
    const f = fireOf(fx);
    fired(fx);
    beat(f, BEAT, fx.state.rider.pos);
    beat(f, BEAT, fx.state.rider.pos, true);
    const [bare, told] = fired(fx);
    expect(Object.keys(bare!)).not.toContain('last');
    expect(told!.last).toBe(true);
  });

  it('a beat that turns says the slot of its own weapon, as a plain beat does', () => {
    const fx = bed();
    // A second weapon in the build, a copy of the first: its place is asked of the list, not typed.
    const second = { ...fx.slot, own: {} };
    fx.state.build.weapons.push(second);
    const place = fx.state.build.weapons.indexOf(second);
    expect(place).toBeGreaterThan(FIRST);
    const f: Fire = { ...fireOf(fx), slot: second };
    const way = forward(fx);
    fired(fx);
    beat(f, BEAT, fx.state.rider.pos);
    beatWay(f, BEAT, fx.state.rider.pos, way.x, way.y);
    const [plain, turned] = fired(fx);
    expect(plain!.slot).toBe(place);
    expect(turned!.slot).toBe(place);
  });
});

describe('the shapes of a tick (frame.ts l.326 to l.391)', () => {
  function shapesOf(fx: WeaponFixture): { round: AnyShape; lane: AnyShape; at: { from: number; until: number } } {
    const p = fx.state.rider.pos;
    const v = fx.state.view;
    return {
      round: { kind: 'circle', x: p.x, y: p.y, r: v.h },
      lane: { kind: 'capsule', x0: p.x, y0: p.y, x1: p.x + v.w, y1: p.y, r: v.h },
      at: { from: fx.state.clock.tick, until: fx.state.clock.tick },
    };
  }
  /** A shape's own name within its weapon. */
  const NAME = 'the one';

  it('said twice on a tick under one name: the first stands, alone', () => {
    const fx = bed();
    const f = fireOf(fx);
    const { round, lane, at } = shapesOf(fx);
    openShapes();
    show(f, NAME, round, at);
    show(f, NAME, lane, at);
    writeShapes(fx.state);
    expect(fx.state.shapes).toHaveLength(ONE);
    expect(fx.state.shapes[FIRST]!.shape).toEqual(round);
  });

  it('before the weapons tick nothing is said yet: a shape said before the opening is not written', () => {
    const fx = bed();
    const { round, at } = shapesOf(fx);
    openShapes();
    show(fireOf(fx), NAME, round, at);
    openShapes();
    writeShapes(fx.state);
    expect(fx.state.shapes).toEqual([]);
  });

  it('a shape is written on the tick it is said and on no later one', () => {
    const fx = bed();
    const { round, at } = shapesOf(fx);
    openShapes();
    show(fireOf(fx), NAME, round, at);
    writeShapes(fx.state);
    expect(fx.state.shapes).toHaveLength(ONE);
    writeShapes(fx.state);
    expect(fx.state.shapes).toEqual([]);
  });
});

describe('the densest spot, its last tie: to the older foe (frame.ts l.449 to l.451, l.473 to l.476)', () => {
  it('of two spots as full and as near, the one that holds the oldest foe stands, wherever the youngest is', () => {
    const fx = bed();
    const f = fireOf(fx);
    const grid = num('aim_densest_grid_L');
    expect(num('aim_reach_densest_L')).toBeGreaterThanOrEqual(grid);
    // The scan goes from the lower x to the higher (l.461 to l.463): the oldest is laid on the side it reaches
    // second, two on the side it reaches first, the youngest beside the oldest. Their ages are their places
    // in this order, set by the test.
    const side = grid;
    const laid: Enemy[] = [still(fx, side, NOUGHT), still(fx, -side, NOUGHT), still(fx, -side, NOUGHT), still(fx, side, NOUGHT)];
    laid.forEach((e, i) => { e.spawnTick = i; });
    for (let i = ONE; i < laid.length; i++) expect(laid[i]!.id).toBeGreaterThan(laid[i - ONE]!.id);
    expect(aimable(fx.state)).toEqual(laid);
    const at = fx.state.rider.pos;
    expect(densestSpot(f, grid / HALF)).toEqual({ x: at.x + side, y: at.y });
    // The same with the sides changed about (the oldest where the scan comes first): the scan's order decides neither.
    laid.forEach((e) => { e.pos = { x: at.x - (e.pos.x - at.x), y: e.pos.y }; });
    expect(densestSpot(f, grid / HALF)).toEqual({ x: at.x - side, y: at.y });
  });
});

describe('the facing as an angle (frame.ts l.517 to l.522)', () => {
  it('a way along the field\'s width is nought or half a turn bit for bit, a minus nought of its height too', () => {
    const fx = bed();
    expect(fx.state.rider.faceTold).toBeUndefined();
    ridden(fx, -ONE, -NOUGHT);
    expect(Object.is(fx.state.rider.dir.y, -NOUGHT)).toBe(true);
    expect(facingAngle(fx.state)).toBe(Math.PI);
    ridden(fx, ONE, -NOUGHT);
    expect(facingAngle(fx.state)).toBe(NOUGHT);
  });
});

describe('an angle brought into (-pi, pi] (frame.ts l.538 to l.544)', () => {
  /** Whole turns and a part of a turn, of the test's own. */
  const TURNS = 3;
  const part = Math.PI / TURNS;

  it('some whole turns and a part come back as the part, on either side', () => {
    expect(wrap(TURNS * TURN + part)).toBeCloseTo(part);
    expect(wrap(-TURNS * TURN - part)).toBeCloseTo(-part);
    expect(Math.abs(wrap(TURNS * TURN + part))).toBeLessThanOrEqual(Math.PI);
  });
});

describe('a lane and a body that just touch (frame.ts l.567 to l.570)', () => {
  /** Measures of the test's own, sums without a rest: no size of the game. */
  const LONG = 8;
  const WIDE = 2;
  const HURT = 1;

  it('a body whose hurt circle touches the lane\'s side is in it; one its own radius farther is not', () => {
    const touching: Body = { pos: { x: LONG / HALF, y: WIDE + HURT }, hurtRadius: HURT };
    const off: Body = { pos: { x: LONG / HALF, y: WIDE + HURT + HURT }, hurtRadius: HURT };
    expect(inCapsule(touching, NOUGHT, NOUGHT, LONG, NOUGHT, WIDE)).toBe(true);
    expect(inCapsule(off, NOUGHT, NOUGHT, LONG, NOUGHT, WIDE)).toBe(false);
  });
});

describe('the props the shape of a hit reaches (frame.ts l.587 to l.597)', () => {
  it('a prop is tested by its own place and its own radius', () => {
    const fx = bed();
    const v = fx.state.view;
    const at = fx.state.rider.pos;
    // A prop of the test's own; it is asked about and never struck.
    const prop: Prop = { id: ONE, pos: { x: at.x + v.w, y: at.y }, kind: 'a thing of the test', hp: ONE, radius: v.h };
    expect(prop.radius).toBeGreaterThan(NOUGHT);
    fx.state.field.props = [prop];
    const handed: Body[] = [];
    strikeProps(fireOf(fx), (b) => { handed.push(b); return false; });
    expect(handed).toEqual([{ pos: prop.pos, hurtRadius: prop.radius }]);
  });
});

describe('what a guard reads of a hit (frame.ts l.633 to l.639)', () => {
  it('a hit that names no place of its own comes from the knight\'s', () => {
    const fx = bed();
    expect(guardFacts(fx.state, {}).from).toEqual(fx.state.rider.pos);
  });
});

describe('the kills Halo is asked for (frame.ts l.703 to l.723)', () => {
  it('the kills taken at the end of a call are asked for no more, and those of the next call are counted whole', () => {
    const fx = bed();
    const f = fireOf(fx);
    const far = Math.max(fx.state.view.w, fx.state.view.h);
    // A body with a health of the test's own, killed by one blow of that size; the count of its kill effects.
    const slain = (): number => {
      const foe = still(fx, -forward(fx).x * far, NOUGHT);
      foe.maxHp = ONE;
      foe.hp = ONE;
      expect(send(f, foe, ONE).killed).toBe(true);
      return killsNoted().length;
    };
    takeKills();
    const first = slain();
    expect(first).toBeGreaterThan(NOUGHT);
    expect(killsForHalo()).toBe(first);
    expect(killsForHalo()).toBe(NOUGHT);
    takeKills();
    const second = slain();
    expect(second).toBeGreaterThan(NOUGHT);
    expect(killsForHalo()).toBe(second);
    takeKills();
  });
});

describe('the steps of the kill effects of a boss (frame.ts l.734 to l.741)', () => {
  it('a health under nought counts as nought: the steps of the whole bar and no more', () => {
    const fx = bed();
    const far = Math.max(fx.state.view.w, fx.state.view.h);
    const boss = still(fx, -forward(fx).x * far, NOUGHT, 'boss');
    // A bar of the test's own.
    boss.maxHp = ONE;
    const whole = bossSteps(boss, NOUGHT);
    expect(whole).toBeGreaterThan(NOUGHT);
    expect(bossSteps(boss, -boss.maxHp)).toBe(whole);
  });
});
