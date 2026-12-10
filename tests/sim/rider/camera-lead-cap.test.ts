// THE CAP OF THE CAMERA'S LEAD (game-plan/BALANCE-feel.md l.173: "the camera looks ahead along the knight's
// velocity by `camera_lead_s` ..., capped at `camera_lead_max_L` ... at max build speed ..., lead reaches the
// ... cap"; kit/addenda/031, the field's zoom: the lead and its cap are multiplied by the field's value).
// With the plan's numbers the mount's cap times camera_lead_s is the cap of the lead itself, so no ride of
// the game's own mount is ever cut by it, and the sweep of Dec 9, 2026 (the lead's order of 2:16 AM MT,
// point (c)) found the cap held by no test: twice as far, by one side alone, by the longer side, not by the
// zoom, all green. Here the mount is made faster than any build makes it (the build's derived speed, laid
// by the test), so the cap bites. (3) is the rider's own word of the settling (src/sim/rider/index.ts,
// settleCamera: "the camera's lead in the settling is 0 already and reads no velocity"; exact-rules F4 l.85,
// "no damage or movement during this finish"), green before on the change that lets it lead. No expected number is typed: each is a setting or computed from settings.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { exp } from '../../../src/core/math';
import { STEER_GRID, ZOOM_NONE, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, SimData } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { TRIED, WINDOWS, dataWith, fixtureOf, lengthOf, tick } from './field-zoom-bed';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const PER_CENT = 100;
const CAP = settingNumber('camera_lead_max_L');
const LEAD_S = settingNumber('camera_lead_s');
/** What the catch-up leaves of a gap in a tick (BALANCE-feel.md l.174). */
const LEFT = exp(-settingNumber('camera_catchup_rate') * stepSeconds());
/** Long enough for the catch-up to stand. */
const REST = ticksOf(settingNumber('boss_camera_ease_s')) * PER_CENT;
/** A mount half as fast again as the speed at which the lead reaches its cap. */
const FAST = (CAP / LEAD_S) * (1 + 1 / TWO);
/** A hair of a length: the root of the machine's own step of a number, of that length. */
const hair = (size: number): number => size * Math.sqrt(Number.EPSILON);

/** The ways ridden: the four slants and the four straight ways. */
const WAYS: readonly (readonly [number, number])[] = [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]];

/** A fixture whose field value stands at `start` for the whole ride (no crowd, the clock's hold longer than the level). */
function bed(start: number, w: (typeof WINDOWS)[number]): Fixture {
  const probe = fixtureOf(dataWith({ ...TRIED[0]!.n, start }), w);
  const data: SimData = dataWith({ ...TRIED[0]!.n, start, holdS: lengthOf(probe) * TWO });
  const f = fixtureOf(data, w);
  f.state.build.derived.mountSpeed = FAST;
  return f;
}
/** From the knight to the rectangle's centre at his rest place (BALANCE-feel.md l.172). */
function rest(f: Fixture): { x: number; y: number } {
  const v = f.state.view;
  const down = settingNumber(v.base.h > v.base.w ? 'camera_rest_y_portrait' : 'camera_rest_y_landscape');
  return { x: v.w / TWO - settingNumber('camera_rest_x') * v.w, y: v.h / TWO - down * v.h };
}
/** Riding evenly a way for long: how far ahead of his rest place the rectangle stands, across and down. */
function ahead(f: Fixture, x: number, y: number): { x: number; y: number; speed: number } {
  rider.steer(f.state, f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
  tick(f, REST);
  const r = f.state.rider;
  const v = f.state.view;
  return { x: v.x - r.pos.x - rest(f).x, y: v.y - r.pos.y - rest(f).y, speed: Math.sqrt(r.vel.x * r.vel.x + r.vel.y * r.vel.y) };
}

describe('the cap of the lead', () => {
  it('the bed: with the plan\'s numbers the mount at its cap leads by no more than the cap, and the test\'s mount by more', () => {
    expect(settingNumber('mount_speed_cap_L_s') * LEAD_S).toBeLessThanOrEqual(CAP);
    expect(FAST * LEAD_S).toBeGreaterThan(CAP);
    expect(FAST * LEAD_S).toBeLessThan(CAP + CAP);
  });

  for (const w of WINDOWS) {
    describe(w.name, () => {
      it.each(WAYS)('(1) at 1.00, riding the way (%d, %d) on a mount faster than the cap allows, the rectangle stands the cap ahead of his rest place along his way, less the catch-up\'s lag, and by nothing across it', (x, y) => {
        const f = bed(ZOOM_NONE, w);
        const at = ahead(f, x, y);
        expect(f.state.view.zoom).toBe(ZOOM_NONE);
        expect(Math.abs(at.speed - FAST)).toBeLessThanOrEqual(hair(FAST));
        const want = CAP - at.speed * stepSeconds() * LEFT / (1 - LEFT);
        const len = Math.sqrt(x * x + y * y);
        const small = hair(f.state.view.w + f.state.view.h);
        expect(Math.abs(at.x - (want * x) / len)).toBeLessThanOrEqual(small);
        expect(Math.abs(at.y - (want * y) / len)).toBeLessThanOrEqual(small);
      });

      it.each(TRIED.map((t) => [t.name, t.n.start] as const))('(2) under a field value below 1.00 (%s) the cap is multiplied by the value, as the lead is', (_name, start) => {
        expect(start).toBeLessThan(ZOOM_NONE);
        const f = bed(start, w);
        const at = ahead(f, 1, 0);
        expect(f.state.view.zoom).toBe(start);
        // The bed holds: at this value too the mount leads by more than the cap, so the cap is what is read.
        expect(at.speed * LEAD_S * start).toBeGreaterThan(CAP * start);
        const want = CAP * start - at.speed * stepSeconds() * LEFT / (1 - LEFT);
        expect(Math.abs(at.x - want)).toBeLessThanOrEqual(hair(f.state.view.w + f.state.view.h));
        expect(Math.abs(at.y)).toBeLessThanOrEqual(hair(f.state.view.w + f.state.view.h));
      });

      it('(3) in the settling he stands and the camera leads nothing: his last velocity stands in the state, and the rectangle comes to his rest place', () => {
        const f = bed(ZOOM_NONE, w);
        const rode = ahead(f, 1, -1);
        expect(Math.abs(rode.x)).toBeGreaterThan(hair(f.state.view.w));
        f.state.run.phase = 'settling';
        const r = f.state.rider;
        const vel = { ...r.vel };
        for (let i = 0; i < REST; i++) {
          f.state.clock.tick += 1;
          rider.settleCamera!(f.state, f.ctx);
        }
        // The bed holds: the velocity he rode at is still in the state, so a lead by it would show.
        expect(r.vel).toEqual(vel);
        expect(Math.abs(vel.x) * LEAD_S).toBeGreaterThan(hair(f.state.view.w + f.state.view.h));
        const v = f.state.view;
        expect(Math.abs(v.x - r.pos.x - rest(f).x)).toBeLessThanOrEqual(hair(v.w + v.h));
        expect(Math.abs(v.y - r.pos.y - rest(f).y)).toBeLessThanOrEqual(hair(v.w + v.h));
      });
    });
  }
});
