// S2 of work/PHASE-1-MAP.md: the mount among bodies (BALANCE-feel.md l.249, l.250). Small bodies are
// friction and never a pin; a Heavy or an Elite is slid round at rider_heavy_block_mult; a giant or a boss
// keeps the part of his speed along its flank. Every expected number is computed from the settings.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, makeFixture, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { body } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const FULL = settingNumber('knight_ride_speed_L_s');
const BODY = settingNumber('rider_body_radius_L');
/** A rider at full speed, steering by the grid, with nothing near him yet. */
function riding(x: number, y: number): Fixture {
  const f = makeFixture({ modules: { rider } });
  rider.steer(f.state, f.ctx, { type: 'steer', x, y, tick: 0 });
  for (let i = 0; i < ticksOf(settingNumber('rider_accel_s')); i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
  return f;
}
function tick(f: Fixture): { speed: number; x: number; y: number } {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
  const v = f.state.rider.vel;
  return { speed: Math.hypot(v.x, v.y), x: v.x, y: v.y };
}
/** A place ahead of him by a share of the two circles' reach. */
const ahead = (f: Fixture, radius: number, dx = 1, dy = 0) => ({ x: f.state.rider.pos.x + dx * (BODY + radius) / 2, y: f.state.rider.pos.y + dy * (BODY + radius) / 2 });

describe('small bodies (Fodder, Light, Medium)', () => {
  const mult = settingNumber('rider_small_crowd_mult');
  const floor = settingNumber('rider_small_crowd_floor');

  it('each overlap multiplies his speed by rider_small_crowd_mult, and he keeps his heading', () => {
    for (const [n, cls] of [[1, 'Fodder'], [2, 'Light'], [3, 'Medium']] as const) {
      const f = riding(STEER_GRID, 0);
      for (let i = 0; i < n; i++) { const at = ahead(f, 0); body(f, at.x, at.y, { hpClass: cls }); }
      const v = tick(f);
      expect(mult ** n).toBeGreaterThan(floor);
      expect(v.x).toBeCloseTo(FULL * mult ** n, 12);
      expect(v.y).toBe(0);
    }
  });

  it('a horde never slows him under rider_small_crowd_floor', () => {
    const f = riding(STEER_GRID, 0);
    let n = 0;
    while (mult ** n >= floor) n += 1;
    for (let i = 0; i < n + n; i++) { const at = ahead(f, 0); body(f, at.x, at.y); }
    expect(tick(f).speed).toBeCloseTo(FULL * floor, 12);
  });

  it('a body out of his body circle, a dead one and one of no class are no friction; riding out, he is at full speed again', () => {
    const f = riding(STEER_GRID, 0);
    body(f, f.state.rider.pos.x + BODY + BODY, 0, { radius: BODY / 2 });
    const at = ahead(f, 0);
    body(f, at.x, at.y, { gone: true });
    body(f, at.x, at.y, { hpClass: '' });
    expect(tick(f).speed).toBe(FULL);
    const near = body(f, f.state.rider.pos.x, f.state.rider.pos.y);
    expect(tick(f).speed).toBeCloseTo(FULL * mult, 12);
    near.pos.x -= BODY + BODY;
    expect(tick(f).speed).toBe(FULL);
  });
});

describe('a Heavy or an Elite', () => {
  const slide = settingNumber('rider_heavy_block_mult');

  it('ridden into dead on: he slides along its flank at rider_heavy_block_mult, never held', () => {
    for (const over of [{ hpClass: 'Heavy' }, { hpClass: 'Elite', form: 'elite' as const }]) {
      const f = riding(STEER_GRID, 0);
      const at = ahead(f, BODY);
      body(f, at.x, at.y, { radius: BODY, ...over });
      const v = tick(f);
      expect(v.speed).toBeCloseTo(FULL * slide, 12);
      expect(v.x).toBeCloseTo(0, 12); // no part of it toward the body
    }
  });

  it('ridden into at a slant: the slide is on the side he steers to', () => {
    const f = riding(STEER_GRID, 0);
    // The body ahead and below his line: he slides up and forward, along its flank.
    const at = ahead(f, BODY, Math.SQRT1_2, Math.SQRT1_2);
    body(f, at.x, at.y, { radius: BODY, hpClass: 'Heavy' });
    const v = tick(f);
    expect(v.speed).toBeCloseTo(FULL * slide, 12);
    expect(v.x).toBeGreaterThan(0);
    expect(v.y).toBeLessThan(0);
    expect(v.x * Math.SQRT1_2 + v.y * Math.SQRT1_2).toBeCloseTo(0, 12);
  });

  it('riding away from it he is at full speed', () => {
    const f = riding(STEER_GRID, 0);
    const at = ahead(f, BODY, -1, 0);
    body(f, at.x, at.y, { radius: BODY, hpClass: 'Heavy' });
    expect(tick(f)).toMatchObject({ speed: FULL, x: FULL });
  });

  it('with small bodies about him as well, the slower of the two rules holds', () => {
    const f = riding(STEER_GRID, 0);
    const at = ahead(f, BODY);
    body(f, at.x, at.y, { radius: BODY, hpClass: 'Heavy' });
    body(f, f.state.rider.pos.x, f.state.rider.pos.y);
    expect(tick(f).speed).toBeCloseTo(FULL * Math.min(slide, settingNumber('rider_small_crowd_mult')), 12);
  });
});

describe('a giant or a boss', () => {
  it('he keeps the part of his speed along its flank in full, and none of it toward the body', () => {
    for (const form of ['giant', 'boss'] as const) {
      const f = riding(STEER_GRID, 0);
      const at = ahead(f, BODY, Math.SQRT1_2, Math.SQRT1_2);
      body(f, at.x, at.y, { radius: BODY, form, hpClass: 'Boss', owner: 'boss' });
      const v = tick(f);
      expect(v.speed).toBeCloseTo(FULL * Math.SQRT1_2, 12);
      expect(v.x * Math.SQRT1_2 + v.y * Math.SQRT1_2).toBeCloseTo(0, 12);
    }
  });
});
