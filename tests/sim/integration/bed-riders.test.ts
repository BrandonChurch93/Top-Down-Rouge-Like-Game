// The bed's riders among the solids (tests/sim/integration/bed.ts, clearSteer and rideOn): a rider's
// reckoning, no rule. The solids and the ring here are the test's own, laid by the knight's body and by the
// settings; they stand in a state no run is ridden on.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { buildModules, createSim, solidCircle, solidGap, solidsOf } from '../../../src/sim/index';
import type { Solid, State } from '../../../src/sim/index';
import { BED_SEEDS, BODY_L, EveryTickRider, clearSteer, data, rideOn, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** A fresh state with these solids in its list and, when asked, a locked ring whose wall the knight stands on, at its east. */
function among(solids: Solid[], ringed = false): State {
  const state = createSim(start, BED_SEEDS[0], 'computer', buildModules()).state;
  state.field.solids = solids;
  if (ringed) {
    const r = data.number('boss_arena_radius_L');
    const ring = { x: state.rider.pos.x - (r - BODY_L), y: state.rider.pos.y, r, locked: true };
    state.boss = { stage: 'fight', ring } as unknown as State['boss'];
  }
  return state;
}

/** A round solid as wide as a medium prop, its edge `gap` L from the knight's body along (x, y). */
function round(state: State, x: number, y: number, gap: number, id = 1): Solid {
  const r = data.number('prop_medium_radius_L');
  const d = BODY_L + gap + r;
  return { id, class: 'medium', shape: solidCircle(state.rider.pos.x + x * d, state.rider.pos.y + y * d, r) };
}

const lookOf = (state: State): number => state.view.w / 4;

describe('the bed\'s riders among the solids', () => {
  it('with no solid within a look the steer is left as it is, toward a ring\'s wall too', () => {
    expect(clearSteer(among([]), 1, 0)).toBe(null);
    expect(clearSteer(among([], true), 1, 0)).toBe(null);
    // A solid clearly beyond a look: its edge a look and a body's breadth from the knight's body. With its
    // edge at the look itself the sum stands on a tangent of two rounded lengths, and which side it falls
    // on turns with the view's width (null at a view 18 L wide, the wanted steer at one 13.5 L wide: the
    // lead's row of Dec 5, 2026, 7:56 PM MT); that was this test's place and no rule.
    const far = among([]);
    far.field.solids = [round(far, 1, 0, lookOf(far) + BODY_L)];
    expect(clearSteer(far, 1, 0)).toBe(null);
  });

  it('a steer that leads past a solid, or away from it, is left as it is', () => {
    const state = among([]);
    state.field.solids = [round(state, 1, 0, BODY_L)];
    expect(clearSteer(state, -1, 0)).toBe(null);
    expect(clearSteer(state, 0, 1)).toBe(null);
  });

  it('a solid straight ahead is ridden round: the steer taken carries him farther along the wanted way than the wanted steer does', () => {
    const state = among([]);
    state.field.solids = [round(state, 1, 0, BODY_L)];
    const steer = clearSteer(state, 1, 0);
    expect(steer).not.toBe(null);
    const look = lookOf(state);
    const straight = rideOn(state, solidsOf(state), 1, 0, look);
    const round1 = rideOn(state, solidsOf(state), steer![0], steer![1], look);
    expect(round1.x - state.rider.pos.x).toBeGreaterThan(straight.x - state.rider.pos.x);
    // The reckoning never stands him in the solid.
    for (const s of solidsOf(state)) expect(solidGap(s.shape, round1.x, round1.y, BODY_L)).toBeGreaterThanOrEqual(-Number.EPSILON * look);
  });

  it('in a corner of a solid and a ring\'s wall he takes the steer that leads out of it', () => {
    // The knight on the wall at the ring's east; a solid a body's width south of him, so that the wall and
    // the solid make a corner to his south-east. He wants to ride south-east, into it.
    const state = among([], true);
    state.field.solids = [round(state, 0, 1, BODY_L)];
    const wanted = Math.SQRT1_2;
    const steer = clearSteer(state, wanted, wanted);
    expect(steer).not.toBe(null);
    const look = lookOf(state);
    const into = rideOn(state, solidsOf(state), wanted, wanted, look);
    const out = rideOn(state, solidsOf(state), steer![0], steer![1], look);
    const p = state.rider.pos;
    // Into the corner he comes to a stand well short of a look; the steer taken keeps more of his way.
    expect(hypot(out.x - p.x, out.y - p.y)).toBeGreaterThan(hypot(into.x - p.x, into.y - p.y));
    // And where it leaves him is inside the wall and in no solid.
    const ring = state.boss!.ring!;
    expect(hypot(out.x - ring.x, out.y - ring.y)).toBeLessThanOrEqual(ring.r - BODY_L + Number.EPSILON * ring.r);
    for (const s of solidsOf(state)) expect(solidGap(s.shape, out.x, out.y, BODY_L)).toBeGreaterThanOrEqual(-Number.EPSILON * look);
  });

  it('the kiter steers the same among no solids as he did before the bed knew of them: his input does not read the list when it is empty', () => {
    const a = among([]);
    const b = among([]);
    b.field.solids = [round(b, 1, 0, lookOf(b))];
    expect(new EveryTickRider(BED_SEEDS[0]).inputs(a)).toEqual(new EveryTickRider(BED_SEEDS[0]).inputs(b));
  });
});
