// S2 of work/PHASE-1-MAP.md, 3.8: keyboard, eight directions at one speed; rider_accel_s and rider_stop_s
// take the ticks the tick table gives; a run starts facing right (FEEL l.420, l.421; SYS l.92).
// Every expected number is read from the data (src/data/, src/data/plan-tables/); none is typed here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, makeFixture, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture } from '../../../src/sim/contract/index';
import { rider, speedShareOfTilt } from '../../../src/sim/rider/index';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const DATA = join(import.meta.dirname, '..', '..', '..', 'src', 'data');
interface Table { header: string[]; id: string; rows: string[][] }
const feel = JSON.parse(readFileSync(join(DATA, 'plan-tables', 'BALANCE-feel.json'), 'utf8')) as { tables: Table[] };
const tickTable = feel.tables.find((t) => t.header.some((h) => h.includes('T_ms')) && t.header.some((h) => h.includes('Exact ticks')))!;
const TICKS = tickTable.header.findIndex((h) => h.includes('Exact ticks'));
/** The ticks the plan's own table gives for a setting it names in its first column. */
function tableTicks(setting: string): number {
  const row = tickTable.rows.find((r) => r[0]!.includes(`\`${setting}\``));
  if (!row) throw new Error(`The tick table has no row for ${setting}`);
  return Number(row[TICKS]);
}

const fixture = (): Fixture => makeFixture({ modules: { rider } });
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x, y, tick: f.state.run.gateTick });
}
function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}
const speedOf = (f: Fixture) => Math.hypot(f.state.rider.vel.x, f.state.rider.vel.y);

/** A key's diagonal on the grid: both parts of one length, the whole of length one (FEEL l.275). */
const DIAGONAL = Math.round(STEER_GRID * Math.SQRT1_2);
const EIGHT: [number, number][] = [
  [STEER_GRID, 0], [-STEER_GRID, 0], [0, STEER_GRID], [0, -STEER_GRID],
  [DIAGONAL, DIAGONAL], [DIAGONAL, -DIAGONAL], [-DIAGONAL, DIAGONAL], [-DIAGONAL, -DIAGONAL],
];

describe('the rider starts', () => {
  it('at rest, facing right, at full health of the data, with the view on him', () => {
    const f = fixture();
    const r = f.state.rider;
    expect(r.facing).toBe(1);
    expect(r.vel).toEqual({ x: 0, y: 0 });
    expect(r.hp).toBe(settingNumber('knight_health'));
    expect(r.maxHp).toBe(settingNumber('knight_health'));
    // The view shows him at his rest place (BALANCE-feel.md l.172; tests/sim/rider/camera.test.ts has the camera).
    const v = f.state.view;
    expect((r.pos.x - (v.x - v.w / 2)) / v.w).toBeCloseTo(settingNumber('camera_rest_x'), 12);
    expect((r.pos.y - (v.y - v.h / 2)) / v.h).toBeCloseTo(settingNumber(v.base.h > v.base.w ? 'camera_rest_y_portrait' : 'camera_rest_y_landscape'), 12);
  });
  it('with no input he stands still', () => {
    const f = fixture();
    tick(f, ticksOf(settingNumber('rider_accel_s')) + 1);
    expect(f.state.rider.pos).toEqual({ x: 0, y: 0 });
    expect(f.state.rider.facing).toBe(1);
  });
  it('a new save owns no Revive; the single purchase gives revive_charges', () => {
    expect(fixture().state.rider.reviveLeft).toBe(0);
    const owned = makeFixture({ modules: { rider }, start: { purchases: { extraReroll: false, chestRedraw: false, revive: true } } });
    expect(owned.state.rider.reviveLeft).toBe(settingNumber('revive_charges'));
  });
});

describe('keyboard steering', () => {
  const accel = tableTicks('rider_accel_s');
  const stop = tableTicks('rider_stop_s');

  it('the tick table rows are those of the settings', () => {
    expect(ticksOf(settingNumber('rider_accel_s'))).toBe(accel);
    expect(ticksOf(settingNumber('rider_stop_s'))).toBe(stop);
  });

  for (const [x, y] of EIGHT) {
    it(`direction (${x}, ${y}): full speed is knight_ride_speed_L_s, in the direction steered`, () => {
      const f = fixture();
      steer(f, x, y);
      tick(f, accel);
      const full = settingNumber('knight_ride_speed_L_s');
      expect(speedOf(f)).toBeCloseTo(full, 12);
      const before = { ...f.state.rider.pos };
      tick(f);
      const r = f.state.rider;
      // One tick at full speed moves full / sim_step_hz, along the steering.
      expect(Math.hypot(r.pos.x - before.x, r.pos.y - before.y)).toBeCloseTo(full * stepSeconds(), 12);
      expect(Math.sign(r.pos.x - before.x)).toBe(Math.sign(x));
      expect(Math.sign(r.pos.y - before.y)).toBe(Math.sign(y));
      expect(r.prev).toEqual(before);
    });
  }

  it('rider_accel_s: full speed on the tick the table gives, and not one tick sooner', () => {
    const f = fixture();
    const full = f.state.build.derived.mountSpeed;
    steer(f, STEER_GRID, 0);
    let last = 0;
    for (let i = 1; i < accel; i++) {
      tick(f);
      expect(speedOf(f)).toBeGreaterThan(last);
      expect(speedOf(f)).toBeLessThan(full);
      last = speedOf(f);
    }
    tick(f);
    expect(speedOf(f)).toBe(full);
    tick(f);
    expect(speedOf(f)).toBe(full);
  });

  it('rider_stop_s: at rest on the tick the table gives, and not one tick sooner', () => {
    const f = fixture();
    steer(f, 0, -STEER_GRID);
    tick(f, accel);
    steer(f, 0, 0);
    for (let i = 1; i < stop; i++) {
      tick(f);
      expect(speedOf(f)).toBeGreaterThan(0);
    }
    tick(f);
    expect(speedOf(f)).toBe(0);
    const at = { ...f.state.rider.pos };
    tick(f);
    expect(f.state.rider.pos).toEqual(at);
  });

  it('the heading turns at once: a reversal at full speed rides the other way on the next tick', () => {
    const f = fixture();
    steer(f, STEER_GRID, 0);
    tick(f, accel);
    steer(f, -STEER_GRID, 0);
    tick(f);
    expect(f.state.rider.vel.x).toBe(-f.state.build.derived.mountSpeed);
  });

  it('the mount speed of the build is the full speed (after its cap)', () => {
    const f = fixture();
    f.state.build.derived.mountSpeed = settingNumber('mount_speed_cap_L_s');
    steer(f, STEER_GRID, 0);
    tick(f, accel);
    expect(speedOf(f)).toBe(settingNumber('mount_speed_cap_L_s'));
  });
});

describe('facing', () => {
  it('flips only when the sideways input passes facing_flip_deadzone, and is kept standing still', () => {
    const f = fixture();
    const dead = Math.floor(settingNumber('facing_flip_deadzone') * STEER_GRID);
    steer(f, -dead, STEER_GRID);
    tick(f);
    expect(f.state.rider.facing).toBe(1); // inside the dead zone: straight up keeps the facing
    steer(f, -(dead + 1), STEER_GRID);
    tick(f);
    expect(f.state.rider.facing).toBe(-1);
    steer(f, 0, -STEER_GRID);
    tick(f);
    expect(f.state.rider.facing).toBe(-1);
    steer(f, 0, 0);
    tick(f, ticksOf(settingNumber('rider_stop_s')) + 1);
    expect(f.state.rider.facing).toBe(-1);
    steer(f, STEER_GRID, 0);
    tick(f);
    expect(f.state.rider.facing).toBe(1);
  });
});

describe('a stick', () => {
  it('reaches full speed at steer_full_tilt and rides at steer_min_speed_ratio just past the dead zone', () => {
    const f = fixture();
    expect(speedShareOfTilt(f.ctx, settingNumber('steer_full_tilt'))).toBe(1);
    expect(speedShareOfTilt(f.ctx, 1)).toBe(1);
    expect(speedShareOfTilt(f.ctx, 0)).toBe(0);
    const least = speedShareOfTilt(f.ctx, 1 / STEER_GRID);
    expect(least).toBeGreaterThan(settingNumber('steer_min_speed_ratio'));
    expect(least).toBeLessThan(speedShareOfTilt(f.ctx, settingNumber('steer_full_tilt') / 2));
    // A half tilt rides slower than a key, in the same count of ticks.
    const half = Math.round((settingNumber('steer_full_tilt') / 2) * STEER_GRID);
    steer(f, half, 0);
    tick(f, ticksOf(settingNumber('rider_accel_s')));
    expect(speedOf(f)).toBeCloseTo(f.state.build.derived.mountSpeed * speedShareOfTilt(f.ctx, half / STEER_GRID), 12);
    expect(speedOf(f)).toBeLessThan(f.state.build.derived.mountSpeed);
  });
});
