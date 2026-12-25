import { expect, it } from 'vitest';
import { STEER_GRID, addHazard, stepSeconds, stubModules, ticksOf, wayForward } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { rideLimit } from '../integration/limits';
import { testSim } from './doubles';

rideLimit();

// G1 and addendum 065: one held steer, with the forward weapons looking the other way.
// Repeating either input could hide a hit that cleared it for just one step.
function riding() {
  const sim = testSim({ ...stubModules(), rider });
  sim.step([
    { type: 'steer', x: STEER_GRID, y: 0 },
    { type: 'face', side: -1, x: -STEER_GRID, y: 0 },
  ]);
  const warmup = ticksOf(sim.data.number('rider_accel_s'));
  for (let i = 1; i < warmup; i++) sim.step();
  return sim;
}

it('keeps every step of a rightward ride aimed left through three hits and out of safety', () => {
  const clear = riding();
  const hurt = riding();
  const { state, data } = hurt;
  const grace = ticksOf(data.number('safety_after_hit_s'));
  const speed = state.build.derived.mountSpeed;
  const stride = speed * stepSeconds();
  const first = state.clock.tick + 1;
  const second = first + grace;
  const third = second + grace;
  const last = third + grace + 1;
  const start = { ...state.rider.pos };
  expect(stride).toBeGreaterThan(0);

  // A live pool, not a body or a slow patch. Its edge is at the third impact,
  // so the rider is on clear ground when that hit's safety runs out.
  addHazard(state, {
    owner: 'enemies', ownerId: -1, attack: 'test-pool', class: 'Graze', phase: 'live',
    shape: { kind: 'circle', ...start, r: (third - first + 1) * stride },
    liveAt: first, endAt: last + 1, once: false, own: {},
  });

  for (let tick = first; tick <= last; tick++) {
    const before = { ...state.rider.pos };
    const hp = state.rider.hp;
    const at = `world tick ${tick}`;
    const control = clear.step();
    const report = hurt.step();
    expect([control.worldTick, report.worldTick], at).toEqual([true, true]);
    expect([clear.state.clock.tick, state.clock.tick], at).toEqual([tick, tick]);
    expect(clear.state.stats.hitsTaken, at).toBe(0);

    const due = tick === first || tick === second || tick === third;
    const hits = report.events.filter((event) => event.type === 'riderHit');
    expect(hits.map((hit) => hit.tick), at).toEqual(due ? [tick] : []);
    const r = state.rider;
    expect(r.hp < hp, at).toBe(due);
    if (due) expect(r.safetyUntil, at).toBe(tick + grace);

    expect(r.steer, at).toEqual({ x: STEER_GRID, y: 0 });
    expect(r.dir, at).toEqual({ x: 1, y: 0 });
    expect(r.facing, at).toBe(-1);
    expect(r.faceToldDir, at).toEqual({ x: -1, y: 0 });
    expect(wayForward(state), at).toEqual({ x: -1, y: 0 });
    expect(r.prev, at).toEqual(before);
    expect(r.vel, at).toEqual({ x: speed, y: 0 });
    expect(r.pos, at).toEqual({ x: before.x + stride, y: start.y });
    const twin = clear.state.rider;
    expect([r.prev, r.pos, r.vel], at).toEqual([twin.prev, twin.pos, twin.vel]);
  }
  expect(state.stats.hitsTaken).toBe(3);
});
