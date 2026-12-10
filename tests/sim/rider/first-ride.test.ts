// THE RIDER ON A FIRST RIDE OVER THE OPEN FIELD: clauses of the plan that the sweep of Dec 9, 2026 (the lead's
// order of 2:16 AM MT, point (c); one exact change at a time laid over src/sim/rider/index.ts and
// src/sim/rider/stand.ts and put back) found held by no fast test of the rider. Each test here was seen red
// on its throwaway change.
//  - game-plan/BALANCE-feel.md l.261: "stick tilt scales speed smoothly from `steer_min_speed_ratio` ... just
//    outside the dead zone up to `1.00` ... at `steer_full_tilt` of stick radius, using a mild precision curve
//    `steer_analog_curve`".
//  - game-plan/GAME-PLAN-exact-rules.md l.85 (F4): "When the last boss dies, mark Clear and make the rider
//    safe immediately. ... no damage or movement during this finish."
//  - game-plan/SCREENS-run.md l.907: "`Hold to ride` fades as soon as the player steers"; Contract 3, G3:
//    stats.firstSteerTick is the tick of the first steering that moved the knight.
//  - game-plan/BALANCE-build.md l.40: "Regen ... never exceeds missing HP"; src/sim/contract/events.ts, the
//    event riderHealed: a heal of nothing is no heal and is not told.
// No expected number is typed: each is a setting, computed from settings, or read from the state.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { pow } from '../../../src/core/math';
import { NO_TICK, STEER_GRID, makeFixture } from '../../../src/sim/contract/index';
import type { ClockHold, DamageClass, Fixture, RunPhase, Shape, SimEvent } from '../../../src/sim/contract/index';
import { classDamage, rider, speedShareOfTilt } from '../../../src/sim/rider/index';
import { body, hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const HURT = settingNumber('rider_hurt_radius_L');
const CLASS: DamageClass = 'Hit';

/** A rider at tick 1, past the start's safety: he has steered. */
function bed(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.clock.tick = 1;
  rider.steer(f.state, f.ctx, { type: 'steer', x: STEER_GRID, y: 0, tick: f.state.run.gateTick });
  rider.move(f.state, f.ctx);
  rider.steer(f.state, f.ctx, { type: 'steer', x: 0, y: 0, tick: f.state.run.gateTick });
  f.ctx.takeEvents();
  return f;
}
const over = (f: Fixture): Shape => ({ kind: 'circle', x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: HURT });
type Landed = Extract<SimEvent, { type: 'riderHit' }>;
const landed = (f: Fixture): Landed[] => f.ctx.takeEvents().filter((e): e is Landed => e.type === 'riderHit');

describe('the stick\'s curve (BALANCE-feel.md l.261)', () => {
  it('(1) between the dead zone and the full tilt the share of his speed follows the curve steer_analog_curve, under the straight line between the two ends', () => {
    const f = makeFixture({ modules: { rider } });
    const full = settingNumber('steer_full_tilt');
    const min = settingNumber('steer_min_speed_ratio');
    const curve = settingNumber('steer_analog_curve');
    // The bed holds: the plan's curve is no straight line.
    expect(curve).toBeGreaterThan(1);
    let seen = 0;
    let last = 0;
    for (let step = 1; step < STEER_GRID; step++) {
      const tilt = step / STEER_GRID;
      if (tilt >= full) break;
      const share = speedShareOfTilt(f.ctx, tilt);
      expect(share).toBe(min + (1 - min) * pow(tilt / full, curve));
      expect(share).toBeLessThan(min + (1 - min) * (tilt / full));
      expect(share).toBeGreaterThan(Math.max(min, last));
      last = share;
      seen += 1;
    }
    expect(seen).toBeGreaterThan(TWO);
    expect(last).toBeLessThan(1);
  });
});

describe('the rider is safe from the last boss\'s death on (exact-rules F4 l.85)', () => {
  /** A shot and a body on him, on a tick with no timer of his running: both would land in live play. */
  function struck(f: Fixture): Landed[] {
    hazard(f, over(f), CLASS, { attack: 'test-shot' });
    rider.takeHits(f.state, f.ctx);
    return landed(f);
  }

  it('the bed: in live play with the clock running the shot lands and takes his health', () => {
    const f = bed();
    const hp = f.state.rider.hp;
    const hits = struck(f);
    expect(hits.length).toBe(1);
    expect(f.state.rider.hp).toBe(hp - hits[0]!.taken);
    expect(hits[0]!.taken).toBeGreaterThan(0);
  });

  it.each(['warning', 'fight'] as const satisfies readonly ClockHold[])('the bed: in the hold %s a shot lands as in live play', (held) => {
    const f = bed();
    f.state.clock.held = held;
    expect(struck(f).length).toBe(1);
  });

  it('(2) once the ring is cleared, in live play still, no shot and no body\'s touch lands, and a hit handed to him straight takes nothing', () => {
    const f = bed();
    f.state.clock.held = 'cleared';
    const hp = f.state.rider.hp;
    const toucher = body(f, f.state.rider.pos.x, f.state.rider.pos.y, { contactClass: CLASS });
    expect(struck(f)).toEqual([]);
    const result = rider.hurt!(f.state, f.ctx, { class: CLASS, raw: classDamage(f.state, f.ctx, CLASS), attack: 'test-straight', from: toucher.id, contact: false });
    expect(result).toMatchObject({ landed: false, taken: 0 });
    expect(landed(f)).toEqual([]);
    expect(f.state.rider.hp).toBe(hp);
    expect(f.state.rider.safetyUntil).toBeLessThanOrEqual(f.state.clock.tick);
  });

  it.each(['settling', 'victory', 'defeat', 'ended'] as const satisfies readonly RunPhase[])('(3) in the phase %s a hit handed to him straight lands nothing and takes nothing', (phase) => {
    const f = bed();
    f.state.run.phase = phase;
    const hp = f.state.rider.hp;
    const result = rider.hurt!(f.state, f.ctx, { class: CLASS, raw: classDamage(f.state, f.ctx, CLASS), attack: 'test-straight', from: -1, contact: false });
    expect(result).toMatchObject({ landed: false, taken: 0 });
    expect(struck(f)).toEqual([]);
    expect(f.state.rider.hp).toBe(hp);
  });
});

describe('a heal of nothing (BALANCE-build.md l.40; the event riderHealed)', () => {
  it('(4) at full health a heal gives nothing and tells nothing; a heal of a missing part tells that part', () => {
    const f = bed();
    const r = f.state.rider;
    expect(r.hp).toBe(r.maxHp);
    expect(rider.heal(f.state, f.ctx, r.maxHp, 'test-food')).toBe(0);
    expect(f.ctx.takeEvents().filter((e) => e.type === 'riderHealed')).toEqual([]);
    expect(r.hp).toBe(r.maxHp);
    const missing = r.maxHp / TWO;
    r.hp = r.maxHp - missing;
    expect(rider.heal(f.state, f.ctx, r.maxHp, 'test-food')).toBe(missing);
    const told = f.ctx.takeEvents().filter((e) => e.type === 'riderHealed');
    expect(told.length).toBe(1);
    expect(told[0]).toMatchObject({ type: 'riderHealed', amount: missing, source: 'test-food' });
    expect(r.hp).toBe(r.maxHp);
  });
});

describe('the first steering that moved him (SCREENS-run.md l.907; Contract 3, G3)', () => {
  const fresh = (): Fixture => {
    const f = makeFixture({ modules: { rider } });
    f.state.clock.tick = 1;
    return f;
  };

  it.each([['up', -STEER_GRID], ['down', STEER_GRID]] as const)('(5) a first steer straight %s, with no part across, is the first steering on the tick it moves him', (_way, y) => {
    const f = fresh();
    rider.move(f.state, f.ctx);
    expect(f.state.stats.firstSteerTick).toBe(NO_TICK);
    f.state.clock.tick += 1;
    rider.steer(f.state, f.ctx, { type: 'steer', x: 0, y, tick: f.state.run.gateTick });
    rider.move(f.state, f.ctx);
    // The bed holds: he moved, and not across.
    expect(f.state.rider.pos.x).toBe(f.state.rider.prev.x);
    expect(Math.sign(f.state.rider.pos.y - f.state.rider.prev.y)).toBe(Math.sign(y));
    expect(f.state.stats.firstSteerTick).toBe(f.state.clock.tick);
  });

  it('(6) a knight who has not steered and is moved by a boss\'s body has steered nothing: the stat stands at NO_TICK', () => {
    const f = fresh();
    const r = f.state.rider;
    const radius = settingNumber('enemy_boss_body_radius_L');
    // A solid body over him, its middle a body's radius to his left: its soft shove moves him to the right.
    body(f, r.pos.x - radius, r.pos.y, { form: 'boss', hpClass: 'Boss', owner: 'boss', radius, contact: false });
    const from = r.pos.x;
    for (let i = 0; i < TWO; i++) {
      rider.move(f.state, f.ctx);
      f.state.clock.tick += 1;
    }
    // The bed holds: the shove moved him.
    expect(r.pos.x).toBeGreaterThan(from);
    expect(f.state.stats.firstSteerTick).toBe(NO_TICK);
  });
});
