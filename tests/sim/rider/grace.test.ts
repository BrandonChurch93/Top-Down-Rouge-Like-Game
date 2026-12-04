// The post-hit grace of the mount (game-plan/BALANCE-feel.md l.251): "during post-hit grace
// (safety_after_hit_s, or lord_hit_grace_s), the knight phases freely through enemy bodies so he can always
// escape a surround. Hit-grace phasing skips enemy bodies only, never terrain walls, solid props, or Sand
// Ridges." The manager's reading of Dec 2, 2026, 8:05 PM MT: while the grace runs neither the slowing of
// l.249 nor the slides of l.250 binds him.
//
// The state of the rules holds one wall in Phase 1, the ring's (src/sim/contract/types.ts names no terrain
// wall, no solid prop and no Sand Ridge; a prop of the field is a breakable and stops no one), so the wall of
// these tests is the ring's. Every expected number is read from the data or computed from it; none is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, makeFixture, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, Fixture, RiderHit } from '../../../src/sim/contract/index';
import { phasing, rider } from '../../../src/sim/rider/index';
import { body } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const BODY = settingNumber('rider_body_radius_L');
const GRACE = ticksOf(settingNumber('safety_after_hit_s'));
const HEAVY = settingNumber('rider_heavy_block_mult');
const RING_R = settingNumber('boss_arena_radius_L');
/** A body so wide that a whole grace at the mount's speed, twice over, does not ride out of it. */
const WIDE = settingNumber('knight_ride_speed_L_s') * settingNumber('safety_after_hit_s') * (1 + 1);
const SPOKES = settingNumber('hand_size') + settingNumber('hand_size');

/** A rider at full speed toward +x, with nothing near him yet. */
function riding(): Fixture {
  const f = makeFixture({ modules: { rider } });
  rider.steer(f.state, f.ctx, { type: 'steer', x: STEER_GRID, y: 0, tick: 0 });
  for (let i = 0; i < ticksOf(settingNumber('rider_accel_s')); i++) tick(f);
  return f;
}
function tick(f: Fixture): { x: number; y: number; speed: number } {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
  const v = f.state.rider.vel;
  return { x: v.x, y: v.y, speed: Math.sqrt(v.x * v.x + v.y * v.y) };
}
/** A hit that lands: half of the health he has, so that he lives. */
function strike(f: Fixture): void {
  const hit: RiderHit = { class: 'Hit', raw: f.state.rider.hp / (1 + 1), attack: 'test-attack', from: -1, contact: false };
  expect(rider.hurt(f.state, f.ctx, hit).landed).toBe(true);
}
/**
 * A surround: small bodies on every side of him, a Heavy dead ahead whose flank he would slide round, and a
 * giant ahead of that. Each is wide enough to hold him for the whole of the ride.
 */
function surround(f: Fixture): Enemy[] {
  const { x, y } = f.state.rider.pos;
  const out: Enemy[] = [];
  for (let i = 0; i < SPOKES; i++) {
    // The four sides and the four corners, by whole steps: no angle is worked.
    const sx = [1, 1, 0, -1, -1, -1, 0, 1][i % 8]!;
    const sy = [0, 1, 1, 1, 0, -1, -1, -1][i % 8]!;
    out.push(body(f, x + sx * BODY, y + sy * BODY, { hpClass: 'Fodder', radius: WIDE }));
  }
  out.push(body(f, x + WIDE, y + BODY, { hpClass: 'Heavy', radius: WIDE }));
  out.push(body(f, x + WIDE + WIDE, y - BODY, { hpClass: 'Boss', form: 'giant', radius: WIDE + WIDE }));
  return out;
}

describe('the post-hit grace: the knight phases through enemy bodies (BALANCE-feel.md l.251)', () => {
  it('ringed and not hit, the bodies bind him: he is slowed to the Heavy slide and turned off his line', () => {
    const f = riding();
    const full = { ...f.state.rider.vel };
    surround(f);
    expect(phasing(f.state)).toBe(false);
    const v = tick(f);
    expect(v.speed).toBeLessThan(full.x);
    expect(v.y).not.toBe(0);
  });

  it('ringed and hit, he rides straight out at full speed for the grace, and is bound again after it', () => {
    const f = riding();
    const full = { ...f.state.rider.vel };
    expect(full.y).toBe(0);
    expect(full.x).toBe(f.state.build.derived.mountSpeed);
    surround(f);
    strike(f);
    const from = { ...f.state.rider.pos };
    // The grace is the safety the hit started: every move before the tick at which he can be hurt again.
    let rode = 0;
    while (f.state.clock.tick + 1 < f.state.rider.safetyUntil) {
      f.state.clock.tick += 1;
      expect(phasing(f.state)).toBe(true);
      rider.move(f.state, f.ctx);
      rode += 1;
      expect(f.state.rider.vel).toEqual(full);
      expect(f.state.rider.pos.y).toBe(from.y);
    }
    expect(rode).toBe(GRACE - 1);
    expect(rode).toBeGreaterThan(0);
    expect(f.state.rider.pos.x).toBeCloseTo(from.x + full.x * stepSeconds() * rode, 9);
    // The tick at which a hit can land again: the bodies bind him as before.
    f.state.clock.tick += 1;
    expect(f.state.clock.tick).toBe(f.state.rider.safetyUntil);
    expect(phasing(f.state)).toBe(false);
    rider.move(f.state, f.ctx);
    const v = f.state.rider.vel;
    const speed = Math.sqrt(v.x * v.x + v.y * v.y);
    expect(speed).toBeLessThan(full.x);
    // The Heavy ahead is the slower of the two rules, and the giant behind it takes more: at most its slide's speed.
    expect(speed).toBeLessThanOrEqual(full.x * HEAVY);
    expect(v.y).not.toBe(0);
  });

  it('a hit the safety turns away starts no new grace, and the next hit that lands starts one', () => {
    const f = riding();
    surround(f);
    strike(f);
    const until = f.state.rider.safetyUntil;
    f.state.clock.tick += 1;
    const turned: RiderHit = { class: 'Hit', raw: f.state.rider.hp / (1 + 1), attack: 'test-attack', from: -1, contact: false };
    expect(rider.hurt(f.state, f.ctx, turned).landed).toBe(false);
    f.state.clock.tick = until - 1;
    expect(phasing(f.state)).toBe(true);
    f.state.clock.tick = until;
    expect(phasing(f.state)).toBe(false);
    strike(f);
    expect(f.state.rider.safetyUntil).toBe(until + GRACE);
    f.state.clock.tick += 1;
    expect(phasing(f.state)).toBe(true);
  });

  it('PICK: the safety of the closed rewards is no post-hit grace; the bodies bind him in it', () => {
    const f = riding();
    const full = { ...f.state.rider.vel };
    surround(f);
    rider.rewardsClosed(f.state, f.ctx);
    expect(f.state.rider.safetyUntil).toBe(f.state.clock.tick + ticksOf(settingNumber('overlay_safety_s')));
    expect(phasing(f.state)).toBe(false);
    expect(tick(f).speed).toBeLessThan(full.x);
  });

  it('the ring\'s wall stops him in the grace: straight into it he stands, though a body beside him binds nothing', () => {
    const f = riding();
    const { x, y } = f.state.rider.pos;
    const fight: BossFight = {
      fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: f.state.clock.tick,
      ring: { x, y, r: RING_R, locked: true }, open: false, openUntil: 0, own: {},
    };
    f.state.boss = fight;
    const most = RING_R - BODY;
    // To the wall, and then the hit.
    for (let i = 0; i < Math.ceil(RING_R / (f.state.build.derived.mountSpeed * stepSeconds())); i++) tick(f);
    expect(f.state.rider.pos).toEqual({ x: x + most, y });
    surround(f);
    strike(f);
    let held = 0;
    while (f.state.clock.tick + 1 < f.state.rider.safetyUntil) {
      f.state.clock.tick += 1;
      expect(phasing(f.state)).toBe(true);
      rider.move(f.state, f.ctx);
      held += 1;
      expect(f.state.rider.pos).toEqual({ x: x + most, y });
      expect(f.state.rider.vel).toEqual({ x: 0, y: 0 });
    }
    expect(held).toBe(GRACE - 1);
  });

  it('the ring\'s wall in the grace, at a slant: he slides along it and never passes it', () => {
    const f = riding();
    const { x, y } = f.state.rider.pos;
    f.state.boss = {
      fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: f.state.clock.tick,
      ring: { x, y: y + RING_R / (1 + 1), r: RING_R, locked: true }, open: false, openUntil: 0, own: {},
    };
    const ring = f.state.boss.ring!;
    for (let i = 0; i < Math.ceil((RING_R + RING_R) / (f.state.build.derived.mountSpeed * stepSeconds())); i++) tick(f);
    surround(f);
    strike(f);
    const out = () => Math.sqrt((f.state.rider.pos.x - ring.x) * (f.state.rider.pos.x - ring.x) + (f.state.rider.pos.y - ring.y) * (f.state.rider.pos.y - ring.y));
    while (f.state.clock.tick + 1 < f.state.rider.safetyUntil) {
      const before = { ...f.state.rider.pos };
      tick(f);
      expect(out()).toBeLessThanOrEqual((RING_R - BODY) * (1 + Number.EPSILON));
      // No part of his motion goes out through the wall.
      const v = f.state.rider.vel;
      expect(v.x * (before.x - ring.x) + v.y * (before.y - ring.y)).toBeLessThanOrEqual(Number.EPSILON * RING_R * f.state.build.derived.mountSpeed);
    }
  });
});
