// The rider reads the map's walls from state.field.bounds (Contract 3, S3: "the legal ground's edges in L;
// null = open that way"), which the field writes at init, and from nothing else after tick 0. The bounds of
// these tests are made of settings of the plan, so that no number of the game is typed; they need not be
// about the start. The one reading before the field's init, the view's hold at tick 0, is asked by
// camera-walls.test.ts ("held across the Bridge, free along it").
import { describe, expect, it, vi } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import { STEER_GRID, levelId, makeFixture, stepSeconds } from '../../../src/sim/contract/index';
import type { Bounds, Fixture } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { rider } from '../../../src/sim/rider/index';
import { BED_SEEDS } from '../integration/bed';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const BODY = settingNumber('rider_body_radius_L');
const OVER = settingNumber('camera_wall_overscan_L');
const TWO = 1 + 1;
const COURT = settingNumber('courtyard_size_L') / TWO;
const BRIDGE_HALF = settingNumber('bridge_width_L') / TWO;
/** Long enough to ride from the start to the Courtyard's wall and on. */
const LONG = Math.ceil(TWO * COURT / (settingNumber('knight_ride_speed_L_s') * stepSeconds()));

const COURT_LEVEL = ((): number => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  const row = table.rows.find((r) => r[table.header.indexOf('Map shape')] === WALLED_COURTYARD)!;
  return Number(row[table.header.indexOf('Level')]);
})();

/** The real rider on the contract's stub of a field: no wall of the field's own, no call but the contract's. */
const onStub = (): Fixture => makeFixture({ seed: BED_SEEDS[0], modules: { rider } });
const onCourt = (): Fixture => makeFixture({ seed: BED_SEEDS[0], start: { level: levelId({ land: 1, level: COURT_LEVEL }) }, modules: { rider, field } });

function ride(f: Fixture, x: number, y: number, n: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}

describe('the rider reads state.field.bounds (Contract 3, S3)', () => {
  it('bounds written to the state hold him on each side by his body, on a field with no wall of its own', () => {
    // Not about the start: the greater edges farther than the lesser ones.
    const bounds: Bounds = { x0: -BRIDGE_HALF, y0: -BRIDGE_HALF, x1: COURT, y1: COURT };
    const ways: readonly (readonly [number, number, 'x' | 'y', number])[] = [
      [1, 0, 'x', COURT - BODY], [-1, 0, 'x', -BRIDGE_HALF + BODY], [0, 1, 'y', COURT - BODY], [0, -1, 'y', -BRIDGE_HALF + BODY],
    ];
    for (const [x, y, axis, most] of ways) {
      const f = onStub();
      f.state.field.bounds = { ...bounds };
      ride(f, x, y, LONG);
      expect(f.state.rider.pos[axis]).toBe(most);
      expect(f.state.rider.vel[axis]).toBe(0);
    }
  });

  it('a side that is null is open: he rides on past where the other side\'s wall would stand', () => {
    const f = onStub();
    f.state.field.bounds = { x0: -BRIDGE_HALF, y0: null, x1: null, y1: null };
    ride(f, 1, 0, LONG);
    expect(f.state.rider.pos.x).toBeGreaterThan(COURT);
    ride(f, -1, 0, LONG + LONG);
    expect(f.state.rider.pos.x).toBe(-BRIDGE_HALF + BODY);
  });

  it('with no bounds in the state the bounds hold him no more, on a Walled Courtyard too: what holds him then is the yard\'s wall as a solid of the field, and with that taken from his solids nothing does', () => {
    const held = onCourt();
    ride(held, 1, 0, LONG);
    expect(held.state.rider.pos.x).toBe(COURT - BODY);

    // The field lays the yard's walls as solids of class 'wall' (tests/sim/field/map-walls.test.ts). Where the
    // state has bounds they are none of his solids (./map-walls.test.ts); with none, a wall is a solid as any.
    const solid = onCourt();
    delete solid.state.field.bounds;
    ride(solid, 1, 0, LONG);
    expect(solid.state.rider.pos.x).toBeLessThanOrEqual(COURT - BODY + Number.EPSILON * COURT);
    expect(solid.state.rider.pos.x).toBeGreaterThan(COURT - BODY - BODY);

    // The field's own doors (walls(), gates()) are not asked: no bounds and no wall among the solids, and he
    // rides out. Out through the gap between two pillars is not asked: he rides where the held one rode.
    const bare: typeof field = { ...field, solidsNear: (s, c, at, r) => field.solidsNear!(s, c, at, r).filter((x) => x.class !== 'wall' && x.class !== 'gate') };
    const free = makeFixture({ seed: BED_SEEDS[0], start: { level: levelId({ land: 1, level: COURT_LEVEL }) }, modules: { rider, field: bare } });
    delete free.state.field.bounds;
    ride(free, 1, 0, LONG);
    expect(free.state.rider.pos.x).toBeGreaterThan(COURT);
  });

  it('the camera stops at the bounds of the state: the rectangle goes no farther past an edge than camera_wall_overscan_L', () => {
    const f = onStub();
    f.state.field.bounds = { x0: -BRIDGE_HALF, y0: -BRIDGE_HALF, x1: COURT, y1: COURT };
    ride(f, 1, 1, LONG);
    const v = f.state.view;
    const tight = Number.EPSILON * (COURT + v.w);
    // The window is narrower than this ground and its overscan on one way at least, or the test asks nothing.
    const fits = (span: number): boolean => span < BRIDGE_HALF + COURT + OVER + OVER;
    expect(fits(v.w) || fits(v.h)).toBe(true);
    if (fits(v.w)) expect(Math.abs(v.x + v.w / TWO - (COURT + OVER))).toBeLessThanOrEqual(tight);
    if (fits(v.h)) expect(Math.abs(v.y + v.h / TWO - (COURT + OVER))).toBeLessThanOrEqual(tight);
    // Wider than the ground on a way: on the middle line of the two edges.
    if (!fits(v.w)) expect(v.x).toBe((COURT - BRIDGE_HALF) / TWO);
    if (!fits(v.h)) expect(v.y).toBe((COURT - BRIDGE_HALF) / TWO);
  });
});
