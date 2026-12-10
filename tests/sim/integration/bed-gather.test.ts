// THE BED'S GATHERER (the lead's ruling of Dec 6, 2026, 3:36 AM MT: "one more rider of the bed, the kiter who
// turns to the nearest gem when no body stands within lookOf, used by the ONE named ride alone, red first,
// twenty seeds read, rules and data untouched"). Why he is: the bed's kiter seeks no gem, and at the look of
// a quarter of the view's narrower side none of his twenty seeds on the wide window ends by a Clear
// (work/INTEGRATION.md holds the tables); the named ride is tests/sim/integration/run-clear.test.ts.
// Held here, one clause a test: he rides to the nearest gem at full tilt while no body stands within his
// look; he is the kiter while one does; he seeks no gem outside the wall of a ring that holds him; with no
// gem on the ground he is the kiter; and the kiter himself seeks none, as before the word.
// This test is not about the view: its bed is laid at a view of 1 BY NAME (ZOOM_NONE), and one more test
// asks the clause that reads the view at the closest start of the data's list.
// No number of the game is typed: every length is the rider's body or his look, read from the bed.
import { describe, expect, it } from 'vitest';
import { STEER_GRID, ZOOM_NONE, buildModules, createSim } from '../../../src/sim/index';
import type { BossFight, Enemy, Gem, RunStart, State } from '../../../src/sim/index';
import { CLOSER } from '../contract/field-zoom-data';
import { BED_SEEDS, BODY_L, EveryTickRider, lookOf, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

const SEED = BED_SEEDS[0];
/** The bed's own start at a view of 1, and at the closest start of the data's list. */
const AT_ONE: RunStart = { ...start, fieldZoomStart: ZOOM_NONE };
const AT_CLOSER: RunStart = { ...start, fieldZoomStart: CLOSER };
/** The two riders of this file. */
const KITER = false;
const GATHERER = true;

function stateOf(st: RunStart = AT_ONE): State {
  return createSim(st, SEED, 'computer', buildModules()).state;
}

/** A gem as a rider reads one (a place), `dx` L to the knight's right and `dy` L under him. */
function gem(state: State, id: number, dx: number, dy: number): Gem {
  return { id, pos: { x: state.rider.pos.x + dx, y: state.rider.pos.y + dy } } as unknown as Gem;
}

/** A body as the kiter reads one (a place and a radius), its middle `dx` L to the knight's right. */
function body(state: State, dx: number): Enemy {
  return { id: 1, pos: { x: state.rider.pos.x + dx, y: state.rider.pos.y }, radius: BODY_L } as unknown as Enemy;
}

/** A rider's first input in a state, by the bed's first seed: the same draws of his stream in every asking. */
function steerIn(state: State, gathers: boolean): { x: number; y: number } {
  const input = new EveryTickRider(SEED, gathers).inputs(state)[0];
  if (input === undefined || input.type !== 'steer') throw new Error('the rider of the bed gave no steer');
  return { x: input.x, y: input.y };
}

describe('the bed\'s gatherer: the kiter who rides to the nearest gem while no body stands within his look', () => {
  it('RED FIRST: with no body near he rides straight to a gem, at full tilt', () => {
    const state = stateOf();
    state.field.gems = [gem(state, 1, lookOf(state), 0)];
    expect(state.enemies).toEqual([]);
    expect(steerIn(state, GATHERER)).toEqual({ x: STEER_GRID, y: 0 });
  });

  it('of two gems he rides to the nearer, whichever stands first in the list', () => {
    for (const flip of [false, true]) {
      const state = stateOf();
      const near = gem(state, 1, -BODY_L, 0);
      const far = gem(state, near.id + 1, lookOf(state), 0);
      state.field.gems = flip ? [far, near] : [near, far];
      expect([flip, steerIn(state, GATHERER)]).toEqual([flip, { x: -STEER_GRID, y: 0 }]);
    }
  });

  it('a gem he stands on gives him no way: he rides to the next one', () => {
    const state = stateOf();
    const under = gem(state, 1, 0, 0);
    state.field.gems = [under, gem(state, under.id + 1, 0, lookOf(state))];
    expect(steerIn(state, GATHERER)).toEqual({ x: 0, y: STEER_GRID });
  });

  it('while a body stands within his look he is the kiter: the same steer, gem or no gem', () => {
    const state = stateOf();
    state.enemies = [body(state, lookOf(state))];
    const kiter = steerIn(state, KITER);
    state.field.gems = [gem(state, 1, lookOf(state), 0)];
    expect(steerIn(state, GATHERER)).toEqual(kiter);
    // The body and the gem are to his right: he rides off to the left.
    expect(steerIn(state, GATHERER).x).toBeLessThan(0);
  });

  it('a body beyond his look does not keep him from the gem', () => {
    const state = stateOf();
    const beyond = body(state, lookOf(state) + BODY_L + BODY_L);
    expect(beyond.pos.x - state.rider.pos.x).toBeGreaterThan(lookOf(state) + beyond.radius);
    state.enemies = [beyond];
    state.field.gems = [gem(state, 1, lookOf(state), 0)];
    expect(steerIn(state, GATHERER)).toEqual({ x: STEER_GRID, y: 0 });
  });

  it('the clause reads the view, so once more at the closest start of the data\'s list: a body within the look of the view of 1 and beyond the closer look does not keep him from the gem', () => {
    const one = stateOf();
    const close = stateOf(AT_CLOSER);
    expect(close.view.zoom).toBe(CLOSER);
    expect(lookOf(close)).toBeLessThan(lookOf(one));
    // The body's edge between the two looks: it turns him at the view of 1 and not at the closer one.
    const d = lookOf(one);
    expect(d).toBeGreaterThan(lookOf(close) + BODY_L);
    for (const state of [one, close]) {
      state.enemies = [body(state, d)];
      state.field.gems = [gem(state, 1, lookOf(close), 0)];
    }
    expect(steerIn(one, GATHERER)).toEqual(steerIn(one, KITER));
    expect(steerIn(one, GATHERER).x).toBeLessThan(0);
    expect(steerIn(close, GATHERER)).toEqual({ x: STEER_GRID, y: 0 });
  });

  it('he seeks no gem outside the wall of a ring that holds him: the nearer gem beyond the wall is left for the farther one inside', () => {
    const state = stateOf();
    const outside = gem(state, 1, BODY_L * 4, 0);
    const inside = gem(state, outside.id + 1, -BODY_L * 8, 0);
    state.field.gems = [outside, inside];
    // No ring: the nearer gem, to his right.
    expect(steerIn(state, GATHERER)).toEqual({ x: STEER_GRID, y: 0 });
    // A locked ring whose wall stands two bodies to his right: the gem to his right lies beyond it.
    const r = BODY_L * 16;
    const ring = { x: state.rider.pos.x - r + BODY_L * 2, y: state.rider.pos.y, r, locked: true };
    state.boss = { stage: 'fight', ring } as unknown as BossFight;
    expect(outside.pos.x - ring.x).toBeGreaterThan(ring.r);
    expect(ring.x - inside.pos.x).toBeLessThan(ring.r - BODY_L);
    expect(steerIn(state, GATHERER)).toEqual({ x: -STEER_GRID, y: 0 });
  });

  it('with no gem on the ground he is the kiter, and the kiter seeks no gem: his steer is the same with a gem beside him and with none', () => {
    const empty = stateOf();
    expect(steerIn(empty, GATHERER)).toEqual(steerIn(empty, KITER));
    const state = stateOf();
    state.field.gems = [gem(state, 1, lookOf(state), 0)];
    expect(steerIn(state, KITER)).toEqual(steerIn(empty, KITER));
    // The kiter is the rider made with a seed alone, as every ride of the bed before the word makes him.
    const plain = new EveryTickRider(SEED).inputs(state)[0];
    expect(plain).toEqual({ type: 'steer', ...steerIn(state, KITER) });
  });
});
