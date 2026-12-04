// The mouse that steers (game-plan/BALANCE-feel.md l.282, `mouse_control_mode = steer`): "the knight rides
// toward the pointer when the cursor is beyond mouse_steer_deadzone_L from the mount, reaching full speed at
// mouse_steer_full_L". The lead's ruling of Dec 4, 2026, 9:56 AM MT (BUILD-55, A 1): no new input; the mouse's
// steer goes in as the input `steer` on its grid, as a stick's; the mount is rider.pos; THE RAMP, a marked pick:
// the tilt rises in a line from 0 at the dead zone's edge to `steer_full_tilt` at the full distance, and the
// rider's own curve makes the speed. Held here at the plan's two ends ON THE REAL LOOP: no ride at or inside
// the dead zone, the full speed at the full distance and beyond.
// No number of the game is typed: the distances, the full tilt and the speeds are the data's and the rules'.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { STEER_GRID, levelId, ticksOf } from '../../src/sim/contract/index';
import type { Core } from '../../src/app/core';
import { groundOf, mouseRamp, mouseSteer } from '../../src/app/inputs/mouse';
import { SEED, makeCore, quietField } from './helpers';

/** A test that rides the real loop: its own limit (the three rules: at least 240,000 ms). */
const RIDES_LOOP_MS = 240_000;
const HALF = 2;
/** The ways the pointer is held from the mount: the four sides and a diagonal, as unit directions. */
const WAYS = [[1, 0], [-1, 0], [0, 1], [0, -1], [Math.SQRT1_2, -Math.SQRT1_2]] as const;

/** A ride on a field with no foe, at the first level of the data, its own lesson steered away. */
function riding(): Core {
  const core = makeCore('wide', SEED, quietField);
  const land = core.data.tables.levels[0]!;
  core.rideAt(levelId({ land: land.number, level: land.levels[0]!.level }));
  core.steer(1, 0); core.step(); core.steer(0, 0);
  // He stands again before anything is measured.
  for (let n = 0; n < settle(core); n++) core.step();
  return core;
}
/** The steps in which the rider comes to his speed from rest and to rest from his speed, the two together. */
const settle = (core: Core): number => ticksOf(core.data.number('rider_accel_s')) + ticksOf(core.data.number('rider_stop_s'));

/** Ride with the pointer held `distance` L from the mount on a way, the steer made anew at every step as the page makes it; the speed he has after it, in L/s. */
function speedAt(core: Core, distance: number, way: readonly [number, number]): { speed: number; moved: number; toward: number } {
  const ramp = mouseRamp(core.data);
  const from = { ...core.state()!.rider.pos };
  for (let n = 0; n < settle(core) * HALF; n++) {
    const mount = core.state()!.rider.pos;
    const s = mouseSteer({ x: mount.x + way[0] * distance, y: mount.y + way[1] * distance }, mount, ramp);
    core.steer(s.x, s.y);
    core.step();
  }
  const r = core.state()!.rider;
  const dx = r.pos.x - from.x, dy = r.pos.y - from.y;
  const out = { speed: Math.hypot(r.vel.x, r.vel.y), moved: Math.hypot(dx, dy), toward: dx * way[0] + dy * way[1] };
  // He is let go and stands before the next measure.
  core.steer(0, 0);
  for (let n = 0; n < settle(core); n++) core.step();
  return out;
}

describe('the mouse that steers: the ramp from the pointer to the steer (BALANCE-feel.md l.282)', () => {
  it('gives no steer at the dead zone and inside it, on every way', () => {
    const ramp = mouseRamp(makeCore().data);
    expect(ramp.deadzoneL).toBeGreaterThan(0);
    expect(ramp.fullL).toBeGreaterThan(ramp.deadzoneL);
    const mount = { x: ramp.fullL, y: -ramp.deadzoneL };
    for (const way of WAYS) for (const share of [0, 1 / HALF, 1]) {
      const d = ramp.deadzoneL * share;
      expect(mouseSteer({ x: mount.x + way[0] * d, y: mount.y + way[1] * d }, mount, ramp), `${way} at ${d} L`).toEqual({ x: 0, y: 0 });
    }
  });

  it('rises in a line from nothing at the dead zone to the full tilt at the full distance, and stays there beyond; it points at the pointer; it lies on the grid', () => {
    const ramp = mouseRamp(makeCore().data);
    const mount = { x: -ramp.fullL, y: ramp.deadzoneL };
    const tiltAt = (d: number, way: readonly [number, number]) => {
      const s = mouseSteer({ x: mount.x + way[0] * d, y: mount.y + way[1] * d }, mount, ramp);
      expect(Number.isInteger(s.x) && Number.isInteger(s.y), `${d} L: on the grid`).toBe(true);
      expect(Object.is(s.x, -0) || Object.is(s.y, -0), `${d} L: no zero with a sign`).toBe(false);
      const tilt = Math.hypot(s.x, s.y) / STEER_GRID;
      // The way of the steer is the way to the pointer, to the grid's own step.
      if (tilt > 0) {
        expect(s.x / STEER_GRID / tilt).toBeCloseTo(way[0], HALF);
        expect(s.y / STEER_GRID / tilt).toBeCloseTo(way[1], HALF);
      }
      return tilt;
    };
    const span = ramp.fullL - ramp.deadzoneL;
    const GRID_STEP = HALF / STEER_GRID; // a rounding of each axis to the grid
    for (const way of WAYS) {
      expect(tiltAt(ramp.fullL, way)).toBeCloseTo(ramp.fullTilt, HALF);
      expect(Math.abs(tiltAt(ramp.fullL, way) - ramp.fullTilt)).toBeLessThanOrEqual(GRID_STEP);
      expect(Math.abs(tiltAt(ramp.fullL + span, way) - ramp.fullTilt)).toBeLessThanOrEqual(GRID_STEP);
      expect(Math.abs(tiltAt(ramp.fullL + ramp.fullL * STEER_GRID, way) - ramp.fullTilt)).toBeLessThanOrEqual(GRID_STEP);
      // In the line: the share of the way from the dead zone to the full distance is the share of the full tilt.
      for (const share of [1 / (HALF * HALF), 1 / HALF, 1 - 1 / (HALF * HALF)]) {
        expect(Math.abs(tiltAt(ramp.deadzoneL + span * share, way) - ramp.fullTilt * share), `${share} of the way`).toBeLessThanOrEqual(GRID_STEP);
      }
    }
  });

  it('reads the pointer on the ground by the view\'s rectangle on the window: its middle and its corners', () => {
    const win = { width: STEER_GRID, height: STEER_GRID / HALF };
    const view = { x: -HALF, y: HALF * HALF, w: HALF * HALF * HALF, h: HALF * HALF };
    expect(groundOf({ x: win.width / HALF, y: win.height / HALF }, win, view)).toEqual({ x: view.x, y: view.y });
    expect(groundOf({ x: 0, y: 0 }, win, view)).toEqual({ x: view.x - view.w / HALF, y: view.y - view.h / HALF });
    expect(groundOf({ x: win.width, y: win.height }, win, view)).toEqual({ x: view.x + view.w / HALF, y: view.y + view.h / HALF });
  });
});

describe('the mouse that steers, on the real loop: the plan\'s two ends (BALANCE-feel.md l.282)', () => {
  it('no ride with the pointer at the dead zone or inside it; the full speed at the full distance and beyond; between them he rides, slower, toward the pointer', () => {
    const core = riding();
    const ramp = mouseRamp(core.data);
    const full = core.state()!.build.derived.mountSpeed;
    expect(full).toBeGreaterThan(0);
    const span = ramp.fullL - ramp.deadzoneL;
    for (const way of WAYS) {
      // At the dead zone's edge, inside it, and with the pointer on the mount: he does not stir.
      for (const d of [ramp.deadzoneL, ramp.deadzoneL / HALF, 0]) {
        const at = speedAt(core, d, way);
        expect(at.speed, `${way} at ${d} L: no speed`).toBe(0);
        expect(at.moved, `${way} at ${d} L: not moved`).toBe(0);
      }
      // At the full distance and beyond it: the full speed, the mount's own.
      for (const d of [ramp.fullL, ramp.fullL + span, ramp.fullL * STEER_GRID]) {
        const at = speedAt(core, d, way);
        expect(at.speed, `${way} at ${d} L: the full speed`).toBeCloseTo(full, HALF * HALF * HALF);
        expect(at.toward).toBeCloseTo(at.moved, HALF);
      }
      // Between them: he rides toward the pointer, slower than the full speed, and no slower than the rider's least.
      const mid = speedAt(core, ramp.deadzoneL + span / HALF, way);
      expect(mid.speed).toBeGreaterThanOrEqual(full * core.data.number('steer_min_speed_ratio'));
      expect(mid.speed).toBeLessThan(full);
      expect(mid.toward).toBeCloseTo(mid.moved, HALF);
      // Nearer the full distance he is no slower than nearer the dead zone.
      const near = speedAt(core, ramp.deadzoneL + span / (HALF * HALF), way);
      expect(near.speed).toBeLessThanOrEqual(mid.speed);
      expect(near.speed).toBeGreaterThan(0);
    }
  }, RIDES_LOOP_MS);
});
