// LOT SG (the keeper's order of Dec 12, 2026, 1:22 AM MT), the sweep of src/sim/weapons/frame.ts, PART 6, PIECE B,
// the densest spot, the spots near, the facing, the hit shapes, the props, what a guard reads of a hit and the
// kills (l.453 to l.758), the other changes of each line: those no test caught that a rule or the function's own
// word stands on. No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { stubField } from '../../../src/sim/contract/index';
import type { Enemy, FieldModule, Prop, Vec } from '../../../src/sim/contract/index';
import { aimable, densestSpot, dist, inRing, inSector, killsNoted, num, send, spotsNear, strikeProps, takeKills, wrap } from '../../../src/sim/weapons/frame';
import type { Body, Fire } from '../../../src/sim/weapons/frame';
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

/** A half, as a divisor: a share of the test's own; nought and one, the test's own places and ages. */
const HALF = 2;
const NOUGHT = 0;
const ONE = 1;

describe('the densest spot: who is in a spot, and who speaks for it (frame.ts l.453 to l.484)', () => {
  it('a foe just at the radius from a spot is in it: the knight\'s own spot stands, the nearest of all', () => {
    const fx = bed();
    const f = fireOf(fx);
    const grid = num('aim_densest_grid_L');
    expect(num('aim_reach_densest_L')).toBeGreaterThanOrEqual(grid);
    const foe = still(fx, grid, NOUGHT);
    const at = fx.state.rider.pos;
    expect(aimable(fx.state)).toEqual([foe]);
    // The foe stands on the next spot of the grid; from the knight's own spot it is just the radius away (l.471).
    expect(dist(foe.pos, at)).toBe(grid);
    expect(densestSpot(f, grid)).toEqual({ x: at.x, y: at.y });
  });

  it('of two spots as full, as near and as old, the one that holds the lowest id among its oldest stands', () => {
    const fx = bed();
    const f = fireOf(fx);
    const grid = num('aim_densest_grid_L');
    expect(num('aim_reach_densest_L')).toBeGreaterThanOrEqual(grid);
    // Two foes a side, all of one age: the first laid and the last on one side, the two between on the other.
    // The first laid has the lowest id of all and speaks for its spot (l.473), on whichever side the scan begins.
    const side = grid;
    const laid: Enemy[] = [still(fx, side, NOUGHT), still(fx, -side, NOUGHT), still(fx, -side, NOUGHT), still(fx, side, NOUGHT)];
    laid.forEach((e) => { e.spawnTick = laid[NOUGHT]!.spawnTick; });
    for (let i = ONE; i < laid.length; i++) expect(laid[i]!.id).toBeGreaterThan(laid[i - ONE]!.id);
    expect(aimable(fx.state)).toEqual(laid);
    const at = fx.state.rider.pos;
    expect(densestSpot(f, grid / HALF)).toEqual({ x: at.x + side, y: at.y });
    laid.forEach((e) => { e.pos = { x: at.x - (e.pos.x - at.x), y: e.pos.y }; });
    expect(densestSpot(f, grid / HALF)).toEqual({ x: at.x - side, y: at.y });
  });

  it('of two spots as full and as near, the older foe\'s stands though its id is the higher (a case no play has shown)', () => {
    const fx = bed();
    const f = fireOf(fx);
    const grid = num('aim_densest_grid_L');
    expect(num('aim_reach_densest_L')).toBeGreaterThanOrEqual(grid);
    // The scan goes from the lower x to the higher (l.461 to l.463). The foe laid second, of the higher id, is made
    // the older by the test and stands where the scan comes first; then the sides are changed about.
    const side = grid;
    const young = still(fx, side, NOUGHT);
    const old = still(fx, -side, NOUGHT);
    expect(old.id).toBeGreaterThan(young.id);
    young.spawnTick = ONE;
    old.spawnTick = NOUGHT;
    expect(aimable(fx.state)).toEqual([young, old]);
    const at = fx.state.rider.pos;
    expect(densestSpot(f, grid / HALF)).toEqual({ x: at.x - side, y: at.y });
    for (const e of [young, old]) e.pos = { x: at.x - (e.pos.x - at.x), y: e.pos.y };
    expect(densestSpot(f, grid / HALF)).toEqual({ x: at.x + side, y: at.y });
  });
});

describe('the spots near a spot taken: the whole grid is read (frame.ts l.492 to l.504)', () => {
  it('each of the four corners of the grid, taken, is given back, and no other spot', () => {
    const fx = bed();
    const f = fireOf(fx);
    const grid = num('aim_densest_grid_L');
    const n = Math.floor(num('aim_reach_densest_L') / grid);
    expect(n).toBeGreaterThan(NOUGHT);
    const at = fx.state.rider.pos;
    const corners: Vec[] = [];
    for (const sy of [-ONE, ONE]) for (const sx of [-ONE, ONE]) corners.push({ x: at.x + sx * n * grid, y: at.y + sy * n * grid });
    const out = spotsNear(f, corners, grid / HALF);
    expect(out).toHaveLength(corners.length);
    for (const c of corners) expect(out).toContainEqual(c);
  });
});

describe('an angle brought into (-pi, pi]: its lower end (frame.ts l.538 to l.544)', () => {
  it('half a turn the other way comes back as half a turn', () => {
    expect(wrap(-Math.PI)).toBe(Math.PI);
  });
});

describe('a ring\'s inner side, tested against the foe\'s hurt radius (frame.ts l.554 to l.557)', () => {
  /** Measures of the test's own, sums without a rest: no size of the game. */
  const INNER = 4;
  const OUTER = 8;
  const HURT = 2;

  it('a body inside the inner radius whose hurt circle touches the band is in the ring; one its own radius nearer the middle is not', () => {
    const touching: Body = { pos: { x: INNER - HURT, y: NOUGHT }, hurtRadius: HURT };
    const off: Body = { pos: { x: INNER - HURT - HURT, y: NOUGHT }, hurtRadius: HURT };
    expect(inRing(touching, NOUGHT, NOUGHT, INNER, OUTER)).toBe(true);
    expect(inRing(off, NOUGHT, NOUGHT, INNER, OUTER)).toBe(false);
  });
});

describe('a sector\'s far side, tested against the foe\'s hurt radius (frame.ts l.573 to l.577)', () => {
  /** Measures of the test's own, sums without a rest: no size of the game. */
  const REACH = 8;
  const HURT = 2;

  it('a body straight ahead whose hurt circle touches the arc is in the sector; one its own radius farther is not', () => {
    const quarter = Math.PI / HALF;
    const touching: Body = { pos: { x: REACH + HURT, y: NOUGHT }, hurtRadius: HURT };
    const off: Body = { pos: { x: REACH + HURT + HURT, y: NOUGHT }, hurtRadius: HURT };
    expect(inSector(touching, NOUGHT, NOUGHT, REACH, -quarter, quarter)).toBe(true);
    expect(inSector(off, NOUGHT, NOUGHT, REACH, -quarter, quarter)).toBe(false);
  });
});

describe('the props a hit reaches are given to the field in id order (frame.ts l.587 to l.597)', () => {
  it('two props reached, laid on the field the higher id first, are given the lower id first', () => {
    const struck: number[] = [];
    const field: FieldModule = {
      ...stubField,
      hitProp(_state, _ctx, id) {
        struck.push(id);
        return true;
      },
    };
    const fx = weaponFixture(STRIKER, strikerRow.rank, strikerRow.form, { modules: { field } });
    const at = fx.state.rider.pos;
    const low = fx.state.nextId.prop++;
    const high = fx.state.nextId.prop++;
    expect(high).toBeGreaterThan(low);
    // Props of the test's own, at the knight's place; the shape asked reaches every one.
    const props: Prop[] = [high, low].map((id) => ({ id, pos: { x: at.x, y: at.y }, kind: 'a thing of the test', hp: ONE, radius: ONE }));
    fx.state.field.props = props;
    strikeProps(fireOf(fx), () => true);
    expect(struck).toEqual([low, high]);
  });
});

describe('the kills noted so far are a list of their own (frame.ts l.713 to l.716)', () => {
  it('a list asked before a later kill does not grow by it', () => {
    const fx = bed();
    const f = fireOf(fx);
    const far = Math.max(fx.state.view.w, fx.state.view.h);
    // A body with a health of the test's own, killed by one blow of that size.
    const slay = (): void => {
      const foe = still(fx, -forward(fx).x * far, NOUGHT);
      foe.maxHp = ONE;
      foe.hp = ONE;
      expect(send(f, foe, ONE).killed).toBe(true);
    };
    takeKills();
    slay();
    const noted = killsNoted();
    const was = noted.length;
    expect(was).toBeGreaterThan(NOUGHT);
    slay();
    expect(killsNoted().length).toBeGreaterThan(was);
    expect(noted).toHaveLength(was);
    takeKills();
  });
});
