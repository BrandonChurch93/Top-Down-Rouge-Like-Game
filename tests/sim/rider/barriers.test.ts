// The knight and a barrier (Contract 3, S1: src/sim/contract/types.ts, Barrier): a solid laid for a time
// stops him as every solid does (game-plan/BALANCE-feel.md l.251: the grace "skips enemy bodies only, never
// terrain walls, solid props, or Sand Ridges"), and one that was raised over him with `passUntilClear` he
// passes until he is once clear of it. On the real rider and the real field. No expected number is typed:
// the sizes are settings and sums of them, and what he would do with no barrier is ridden beside him.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { RIDER_PASSING, STEER_GRID, solidGap } from '../../../src/sim/contract/index';
import type { Barrier, BarrierAsk, Fixture, RiderHit, SolidShape, Vec } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { freePlace } from '../../../src/sim/field/solids';
import { phasing, rider } from '../../../src/sim/rider/index';
import { fieldFixture } from '../field/helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const R = settingNumber('prop_small_radius_L');
const BODY = settingNumber('rider_body_radius_L');
const FULL = settingNumber('knight_ride_speed_L_s');
const WIDE = (R + BODY) * TWO * TWO;
const SMALL = Number.EPSILON * WIDE * WIDE * WIDE * WIDE;
const never = Number.MAX_SAFE_INTEGER;
const ask = (shape: SolidShape, over: Partial<BarrierAsk> = {}): BarrierAsk => ({ shape, until: never, owner: 'enemies', ...over });
const ridge = (at: Vec): SolidShape => ({ kind: 'capsule', x: at.x, y: at.y, hx: 0, hy: R * TWO, r: R });
const gap = (f: Fixture, shape: SolidShape): number => solidGap(shape, f.state.rider.pos.x, f.state.rider.pos.y, BODY);

/** The knight on a place with no solid of the level within WIDE and some more of him, so that he meets the barrier alone. */
function bed(): Fixture {
  const f = fieldFixture({}, { rider, field });
  const at = freePlace(f.state, f.ctx, { x: f.state.view.w, y: 0 }, WIDE * TWO * TWO);
  f.state.rider.pos = { ...at };
  f.state.rider.prev = { ...at };
  return f;
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
}
/** One tick of his: his step (step 5) and the field's clean-up (step 15). */
function step(f: Fixture): void {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
  field.cleanUp(f.state, f.ctx);
}
/** The ticks he needs for a way at full speed, and as many again for his start. */
const ticksFor = (f: Fixture, way: number): number => Math.ceil((way + way) / (FULL / f.ctx.ticks(1)));

describe('B BARRIERS: the knight and a barrier (Contract 3, S1)', () => {
  it('a ridge across his way stops him as a solid does: he ends on its rim and is never inside it, and with none he rides on', () => {
    const f = bed();
    const free = bed();
    const from = { ...f.state.rider.pos };
    const shape = ridge({ x: from.x + WIDE, y: from.y });
    field.raise(f.state, f.ctx, ask(shape));
    steer(f, 1, 0);
    steer(free, 1, 0);
    for (let i = ticksFor(f, WIDE + WIDE); i > 0; i--) {
      step(f);
      step(free);
      expect(gap(f, shape)).toBeGreaterThanOrEqual(-SMALL);
    }
    expect(gap(f, shape)).toBeLessThanOrEqual(SMALL);
    expect(f.state.rider.pos.x).toBeLessThan(shape.x);
    expect(free.state.rider.pos.x).toBeGreaterThan(shape.x + R + BODY);
  });

  it('the hit grace does not carry him through it (BALANCE-feel.md l.251): struck, he meets it within his grace and is held on its rim', () => {
    const f = bed();
    const from = { ...f.state.rider.pos };
    const shape = ridge({ x: from.x + R + BODY + BODY, y: from.y });
    field.raise(f.state, f.ctx, ask(shape));
    const hit: RiderHit = { class: 'Hit', raw: f.state.rider.hp / TWO, attack: 'test-attack', from: -1, contact: false };
    expect(rider.hurt(f.state, f.ctx, hit).landed).toBe(true);
    steer(f, 1, 0);
    let met = false;
    for (let i = ticksFor(f, BODY + BODY); i > 0; i--) {
      step(f);
      expect(phasing(f.state)).toBe(true);
      expect(gap(f, shape)).toBeGreaterThanOrEqual(-SMALL);
      if (gap(f, shape) <= SMALL) met = true;
    }
    expect(met).toBe(true);
    expect(gap(f, shape)).toBeLessThanOrEqual(SMALL);
    expect(f.state.rider.pos.x).toBeLessThan(shape.x);
  });

  it('a barrier raised over him without the word puts him straight out of it on his next step', () => {
    const f = bed();
    const from = { ...f.state.rider.pos };
    const shape = ridge({ x: from.x + R / TWO, y: from.y });
    field.raise(f.state, f.ctx, ask(shape));
    expect(gap(f, shape)).toBeLessThan(0);
    step(f);
    expect(gap(f, shape)).toBeGreaterThanOrEqual(-SMALL);
    expect(f.state.rider.pos.x).toBeLessThan(from.x);
  });

  it('a barrier raised over him with passUntilClear he passes as if it were not there, until he is once clear of it; then it stops him', () => {
    const f = bed();
    const free = bed();
    const from = { ...f.state.rider.pos };
    const shape = ridge({ x: from.x + R / TWO, y: from.y });
    const id = field.raise(f.state, f.ctx, ask(shape, { passUntilClear: true }));
    const barrier = (): Barrier => f.state.field.barriers!.find((b) => b.id === id)!;
    expect(barrier().passing).toEqual([RIDER_PASSING]);
    steer(f, 1, 0);
    steer(free, 1, 0);
    // Through it and out of its far side, step for step as the knight with no barrier.
    let ticks = 0;
    while (barrier().passing!.includes(RIDER_PASSING)) {
      step(f);
      step(free);
      ticks += 1;
      expect(f.state.rider.pos).toEqual(free.state.rider.pos);
      expect(ticks).toBeLessThanOrEqual(ticksFor(f, WIDE));
    }
    expect(gap(f, shape)).toBeGreaterThanOrEqual(0);
    expect(f.state.rider.pos.x).toBeGreaterThan(shape.x);
    // Back at it: now it holds him on its far side, and the knight with none rides back through the place.
    steer(f, -1, 0);
    steer(free, -1, 0);
    for (let i = ticksFor(f, WIDE + WIDE); i > 0; i--) {
      step(f);
      step(free);
      expect(gap(f, shape)).toBeGreaterThanOrEqual(-SMALL);
    }
    expect(gap(f, shape)).toBeLessThanOrEqual(SMALL);
    expect(f.state.rider.pos.x).toBeGreaterThan(shape.x);
    expect(free.state.rider.pos.x).toBeLessThan(shape.x - R - BODY);
    expect(barrier().passing).toEqual([]);
  });

  it('once it is taken off, at its tick or by lower, he rides through the place', () => {
    for (const how of ['until', 'lower'] as const) {
      const f = bed();
      const from = { ...f.state.rider.pos };
      const shape = ridge({ x: from.x + WIDE, y: from.y });
      const stands = ticksFor(f, WIDE + WIDE);
      const id = field.raise(f.state, f.ctx, ask(shape, how === 'until' ? { until: f.state.clock.tick + stands } : {}));
      steer(f, 1, 0);
      for (let i = stands; i > 0; i--) step(f);
      expect(gap(f, shape)).toBeLessThanOrEqual(SMALL);
      expect(f.state.rider.pos.x).toBeLessThan(shape.x);
      if (how === 'lower') expect(field.lower(f.state, f.ctx, id)).toBe(true);
      expect(f.state.field.barriers).toEqual([]);
      for (let i = stands; i > 0; i--) step(f);
      expect(f.state.rider.pos.x).toBeGreaterThan(shape.x + R + BODY);
    }
  });
});
