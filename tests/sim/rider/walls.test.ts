// The knight and the walls of a map (game-plan/BALANCE-feel.md l.304: the Walled Courtyard's "interior walls
// at x = +/- 18.0 L and y = +/- 18.0 L around player start (0, 0)"; l.306: the Bridge, "endless along X,
// walled top and bottom"; l.330: "Riding diagonally into a pillar or wall preserves the full tangential
// velocity component so the mount glides past without snagging"; l.251: the hit grace "skips enemy bodies
// only, never terrain walls"; kit/addenda/008-a-boss-over-the-knight.md: the shove's way round a body at a
// wall). The walls are the field's (src/sim/field/maps.ts), read from state.field.bounds, which the field writes at
// init (Contract 3, S3). Every expected number is read from the data or computed from it; none is typed.
import { describe, expect, it, vi } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import { STEER_GRID, levelId, makeFixture, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, RiderHit } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { BRIDGE, WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { OPEN_FIELD } from '../../../src/sim/field/solids';
import { SHOVE_GOES_ROUND, SOLID_INSIDE, phasing, rider } from '../../../src/sim/rider/index';
import { body } from './helpers';
import { BED_SEEDS } from '../integration/bed';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const BODY = settingNumber('rider_body_radius_L');
const FULL = settingNumber('knight_ride_speed_L_s');
const SOFT = settingNumber('enemy_sep_push_L_s');
const WIDE = settingNumber('enemy_boss_body_radius_L');
const PART = settingNumber('facing_flip_deadzone');
const DT = stepSeconds();
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
const TWO = 1 + 1;
/** The farthest his centre may be from the start, toward a wall of the Courtyard and of the Bridge. */
const COURT_MOST = settingNumber('courtyard_size_L') / TWO - BODY;
const BRIDGE_MOST = settingNumber('bridge_width_L') / TWO - BODY;
const REACH = WIDE + BODY;
const SMALL = Number.EPSILON * COURT_MOST * COURT_MOST;
const NEAR = Math.sqrt(Number.EPSILON) * REACH;
/** The longest way round a body: under the whole of it, at the plan's soft pace. */
const CHORD = Math.ceil((REACH + REACH) / (SOFT * DT));
const BOSS: Partial<Enemy> = { form: 'boss', hpClass: 'Boss', owner: 'boss', radius: WIDE, contact: false };

/** The plan's map shape of each level's number (GAME-PLAN-systems.md, How the ten levels differ). */
const SHAPE_OF: ReadonlyMap<number, string> = (() => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return new Map(table.rows.map((row) => [Number(row[table.header.indexOf('Level')]), row[table.header.indexOf('Map shape')] as string]));
})();
const levelsOf = (shape: string): number[] => [...SHAPE_OF].filter(([, s]) => s === shape).map(([n]) => n);
/** The real rider on the real field, on a level of a shape. */
const on = (shape: string, level = levelsOf(shape)[0]!): Fixture =>
  makeFixture({ seed: BED_SEEDS[0], start: { level: levelId({ land: 1, level }) }, modules: { rider, field } });

/** The eight ways of the compass, by whole steps. */
const WAYS: readonly (readonly [number, number])[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
}
function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}
function stand(f: Fixture, x: number, y: number): void {
  f.state.rider.pos = { x, y };
  f.state.rider.prev = { x, y };
}
/** The ticks to ride a way at full speed, and to come up to speed first. */
const ticksFor = (way: number): number => ACCEL + Math.ceil(way / (FULL * DT));
const away = (f: Fixture, e: Enemy): number => Math.hypot(f.state.rider.pos.x - e.pos.x, f.state.rider.pos.y - e.pos.y);

describe('the knight and the walls of a Walled Courtyard', () => {
  it('every Courtyard level: he rides into each wall and each corner and stands against it, never through it on any tick', () => {
    for (const level of levelsOf(WALLED_COURTYARD)) {
      for (const [wx, wy] of WAYS) {
        const f = on(WALLED_COURTYARD, level);
        // A body's width short of where the walls hold him, that way.
        stand(f, wx * (COURT_MOST - BODY), wy * (COURT_MOST - BODY));
        steer(f, wx, wy);
        for (let i = 0; i < ticksFor(BODY + BODY); i++) {
          tick(f);
          expect(Math.abs(f.state.rider.pos.x)).toBeLessThanOrEqual(COURT_MOST);
          expect(Math.abs(f.state.rider.pos.y)).toBeLessThanOrEqual(COURT_MOST);
        }
        // On the wall he rode at (in a corner on both), with no speed into it.
        const p = f.state.rider.pos;
        if (wx !== 0) expect(p.x).toBe(wx * COURT_MOST);
        if (wy !== 0) expect(p.y).toBe(wy * COURT_MOST);
        expect(f.state.rider.vel.x * wx).toBeLessThanOrEqual(0);
        expect(f.state.rider.vel.y * wy).toBeLessThanOrEqual(0);
        // He is not held there: he turns and rides off it at once.
        steer(f, -wx, -wy);
        tick(f, ACCEL);
        if (wx !== 0) expect(Math.abs(f.state.rider.pos.x)).toBeLessThan(COURT_MOST);
        if (wy !== 0) expect(Math.abs(f.state.rider.pos.y)).toBeLessThan(COURT_MOST);
      }
    }
  });

  it('riding at a slant into a wall keeps the whole of his speed along it: tick by tick as on open ground', () => {
    for (const [wx, wy] of WAYS.filter(([x, y]) => x !== 0 && y !== 0)) {
      const walled = on(WALLED_COURTYARD);
      const open = on(OPEN_FIELD);
      stand(walled, wx * COURT_MOST, 0);
      steer(walled, wx, wy);
      steer(open, wx, wy);
      for (let i = 0; i < ACCEL + ACCEL; i++) {
        tick(walled);
        tick(open);
        // Along the wall: the very place and speed of a ride with no wall. Into it: on the wall, no speed.
        expect(walled.state.rider.pos.y).toBe(open.state.rider.pos.y);
        expect(walled.state.rider.vel.y).toBe(open.state.rider.vel.y);
        expect(walled.state.rider.pos.x).toBe(wx * COURT_MOST);
        expect(walled.state.rider.vel.x).toBe(0);
      }
      expect(Math.abs(walled.state.rider.vel.y)).toBeCloseTo(FULL * Math.SQRT1_2, 9);
    }
  });

  it('a field without the call (a stub) has no wall: he rides past where one stands', () => {
    const stub = makeFixture({ seed: BED_SEEDS[0], start: { level: levelId({ land: 1, level: levelsOf(WALLED_COURTYARD)[0]! }) }, modules: { rider } });
    stand(stub, COURT_MOST - BODY, 0);
    steer(stub, 1, 0);
    tick(stub, ticksFor(BODY + BODY + BODY));
    expect(stub.state.rider.pos.x).toBeGreaterThan(COURT_MOST + BODY);
  });

  it('an Open Field has no wall: he rides past where a Courtyard\'s stands', () => {
    const f = on(OPEN_FIELD);
    stand(f, COURT_MOST - BODY, 0);
    steer(f, 1, 0);
    tick(f, ticksFor(BODY + BODY + BODY));
    // Past the wall's place, or held by a solid of the field that stands there: not by a wall.
    expect(f.state.rider.pos.x).not.toBe(COURT_MOST);
  });

  it('the hit grace does not let him through a wall', () => {
    const f = on(WALLED_COURTYARD);
    stand(f, COURT_MOST - BODY, 0);
    const hit: RiderHit = { class: 'Hit', raw: f.state.rider.hp / TWO, attack: 'test-attack', from: -1, contact: false };
    expect(rider.hurt(f.state, f.ctx, hit).landed).toBe(true);
    expect(phasing(f.state)).toBe(true);
    steer(f, 1, 0);
    tick(f, ACCEL + ACCEL);
    expect(phasing(f.state)).toBe(true);
    expect(f.state.rider.pos.x).toBe(COURT_MOST);
  });
});

describe('the knight and the walls of a Bridge', () => {
  it('every Bridge level: held across it, at both walls, and free along it as far as he rides', () => {
    for (const level of levelsOf(BRIDGE)) {
      for (const side of [1, -1]) {
        const f = on(BRIDGE, level);
        // Farther along it than a Courtyard is wide.
        const far = settingNumber('courtyard_size_L') * TWO;
        stand(f, side * far, side * (BRIDGE_MOST - BODY));
        steer(f, side, side);
        const before = f.state.rider.pos.x;
        for (let i = 0; i < ticksFor(BODY + BODY) + ACCEL; i++) {
          tick(f);
          expect(Math.abs(f.state.rider.pos.y)).toBeLessThanOrEqual(BRIDGE_MOST);
        }
        expect(f.state.rider.pos.y).toBe(side * BRIDGE_MOST);
        expect(f.state.rider.vel.y).toBe(0);
        // Along it nothing holds him: the whole of his speed that way.
        expect((f.state.rider.pos.x - before) * side).toBeGreaterThan(BODY);
        expect(Math.abs(f.state.rider.vel.x)).toBeCloseTo(FULL * Math.SQRT1_2, 9);
      }
    }
  });
});

describe('a body over him at a wall of the map: the shove goes along the wall (addendum 008)', () => {
  /** He stands on the Courtyard's wall at the lesser x; the body stands over him, toward the greater x, `off` down the wall. */
  function pinned(deep: number, off: number): { f: Fixture; e: Enemy } {
    const f = on(WALLED_COURTYARD);
    stand(f, -COURT_MOST, 0);
    const out = Math.sqrt((REACH - deep) * (REACH - deep) - off * off);
    const e = body(f, -COURT_MOST + out, off, BOSS);
    return { f, e };
  }
  const DEPTHS: readonly number[] = [1, TWO, TWO + 1].map((k) => (REACH * k) / (TWO + TWO));
  const HAND = BODY / TWO;

  it('with no steer he is clear of the body within the longest way round, never through the wall, by no step longer than the shove\'s pace and his own', () => {
    for (const deep of DEPTHS) {
      for (const off of [0, HAND, -HAND]) {
        const { f, e } = pinned(deep, off);
        let ticks = 0;
        while (away(f, e) < REACH - NEAR) {
          const was = { ...f.state.rider.pos };
          tick(f);
          ticks += 1;
          expect(f.state.rider.pos.x).toBeGreaterThanOrEqual(-COURT_MOST);
          const step = Math.hypot(f.state.rider.pos.x - was.x, f.state.rider.pos.y - was.y);
          expect(step).toBeLessThanOrEqual(SOFT * DT * Math.SQRT2 + SMALL);
          if (!SHOVE_GOES_ROUND) break;
          expect(ticks).toBeLessThanOrEqual(CHORD + 1);
        }
        if (SHOVE_GOES_ROUND) {
          // He went along the wall, on it: the body's centre is toward the open ground, so the wall is the way's line.
          expect(f.state.rider.pos.x).toBe(-COURT_MOST);
          // The shorter way: away from the body's centre along the wall; dead in line, the tie's side
          // (the wall's push, toward the greater x, turned a quarter from x toward y: the greater y).
          expect(Math.sign(f.state.rider.pos.y)).toBe(off === 0 ? 1 : -Math.sign(off));
        } else {
          // The switch off: the wall takes the shove back and he stands.
          expect(f.state.rider.pos).toEqual({ x: -COURT_MOST, y: 0 });
        }
      }
    }
  });

  it('with a steer along the wall the shove goes his way; a thumb that points back under the body turns no shove: he is out the shorter way and stays out while he steers so (with the switch off: his way, whichever side is the shorter)', () => {
    let his = 0;
    let back = 0;
    for (const way of [1, -1]) {
      for (const off of [0, HAND, -HAND]) {
        const { f, e } = pinned(DEPTHS[1]!, off);
        steer(f, 0, way);
        let ticks = 0;
        while (away(f, e) < REACH - NEAR) {
          tick(f);
          ticks += 1;
          expect(ticks).toBeLessThanOrEqual(CHORD + 1);
          expect(f.state.rider.pos.x).toBeGreaterThanOrEqual(-COURT_MOST);
        }
        // The body's middle is his thumb's way along the wall (the manager's mail BUILD-23, Dec 3, 2026,
        // 4:34 AM MT, point 2: "a thumb that points back under the body does not turn the shove").
        if (SOLID_INSIDE && Math.sign(off) === way) {
          expect(Math.sign(f.state.rider.pos.y - e.pos.y)).toBe(-way);
          for (let i = 0; i < CHORD; i++) {
            tick(f);
            expect(away(f, e)).toBeGreaterThanOrEqual(REACH - NEAR);
          }
          back += 1;
        } else {
          expect(Math.sign(f.state.rider.pos.y)).toBe(way);
          his += 1;
        }
      }
    }
    expect(his).toBeGreaterThan(back);
    expect(back > 0).toBe(SOLID_INSIDE);
    expect(PART).toBeLessThan(1);
  });

  it('rider.shoveWay gives the way the shove takes him along the wall, and his ride ends where it says', () => {
    if (!SHOVE_GOES_ROUND) return;
    const { f, e } = pinned(DEPTHS[1]!, HAND);
    const way = rider.shoveWay(f.state, f.ctx, e)!;
    expect(way).not.toBeNull();
    // Along the wall, away from the body's centre.
    expect(way.x).toBeCloseTo(0, 9);
    expect(way.y).toBeCloseTo(-1, 9);
    expect(way.at.x).toBe(-COURT_MOST);
    // The loop is bounded as its fellows are, by the longest way round: it fails by name and never hangs.
    let ticks = 0;
    while (away(f, e) < REACH - NEAR) {
      tick(f);
      ticks += 1;
      expect(ticks, 'the ticks of the ride that shoveWay foretells').toBeLessThanOrEqual(CHORD + 1);
    }
    expect(f.state.rider.pos.x).toBeCloseTo(way.at.x, 9);
    expect(f.state.rider.pos.y).toBeCloseTo(way.at.y, 9);
  });

  it('in a corner of the Courtyard, with the body square over him, he is not pinned: the shove takes him out along one wall, the tie\'s', () => {
    const f = on(WALLED_COURTYARD);
    stand(f, -COURT_MOST, -COURT_MOST);
    const out = (REACH / TWO) * Math.SQRT1_2;
    const e = body(f, -COURT_MOST + out, -COURT_MOST + out, BOSS);
    if (!SHOVE_GOES_ROUND) {
      tick(f, CHORD);
      expect(f.state.rider.pos).toEqual({ x: -COURT_MOST, y: -COURT_MOST });
      return;
    }
    // The two walls push him toward the greater x and the greater y; that push turned a quarter from x
    // toward y points to the lesser x and the greater y, and of that the wall at the lesser x leaves the
    // way along itself, toward the greater y.
    const way = rider.shoveWay(f.state, f.ctx, e)!;
    expect(way).not.toBeNull();
    expect(way.x).toBeCloseTo(0, 9);
    expect(way.y).toBeCloseTo(1, 9);
    let ticks = 0;
    while (away(f, e) < REACH - NEAR) {
      tick(f);
      ticks += 1;
      // The walls take a part of each step: twice the longest way round is time enough.
      expect(ticks).toBeLessThanOrEqual(CHORD + CHORD);
      expect(f.state.rider.pos.x).toBe(-COURT_MOST);
      expect(f.state.rider.pos.y).toBeGreaterThanOrEqual(-COURT_MOST);
    }
    expect(f.state.rider.pos.y).toBeCloseTo(way.at.y, 9);
  });

  it('at the Bridge\'s wall the same: along the wall and clear, never through it', () => {
    if (!SHOVE_GOES_ROUND) return;
    const f = on(BRIDGE);
    stand(f, 0, BRIDGE_MOST);
    const e = body(f, HAND, BRIDGE_MOST - Math.sqrt((REACH / TWO) * (REACH / TWO) - HAND * HAND), BOSS);
    let ticks = 0;
    while (away(f, e) < REACH - NEAR) {
      tick(f);
      ticks += 1;
      expect(ticks).toBeLessThanOrEqual(CHORD + 1);
      expect(f.state.rider.pos.y).toBeLessThanOrEqual(BRIDGE_MOST);
    }
    expect(f.state.rider.pos.y).toBe(BRIDGE_MOST);
    expect(f.state.rider.pos.x).toBeLessThan(0);
  });
});
