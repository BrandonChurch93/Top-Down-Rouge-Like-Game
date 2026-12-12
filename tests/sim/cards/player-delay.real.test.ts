// FAULT 46 (row O3146 of work/OWED.md) UNDER THE LOOP: the player's Card input delay, given at the Ride
// (RunStart.options) or changed inside the run (the logged input `options`), is how long a hand and a chest
// are deaf to a commit. Rides of the REAL rules (createSim on the registry of the game): an enemies module of
// the test lays a gem worth a level's need, or lets a chest fall under the rider, through the modules' own
// calls, so that the whole ride is in the replay.
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.58 (the row and its choices) and l.18 ("Every setting takes effect
// immediately without restarting a run"); game-plan/GAME-PLAN-exact-rules.md l.29, B5.
//
// THE MEASURE is the player's own: a commit is sent in every call from the one after the overlay opened, and
// the calls are counted until it is taken. The loop's gate clock is not read: a ride that gave no value is
// ridden beside, and the two counts differ by the ticks of the two values and by nothing else. A guard of no
// tick is deaf for no call: the first commit, in the call after the opening, is taken (no commit can come
// sooner, so the count of such a guard is nothing, whatever the ride beside counts). No number of the game is
// typed: the values are the plan's row (./player-delay.ts), the default the data's.
import { describe, expect, it, vi } from 'vitest';
import { checkReplay, createSim, firstRideStart } from '../../../src/sim/index';
import type { Modules, RunStart, Sim } from '../../../src/sim/index';
import { RELIC_IDS } from '../../../src/sim/cards/pool';
import { xpNeed } from '../../../src/sim/cards/xp';
import { REAL_RIDE_MS, scripted } from './helpers';
import { BY_DATA, changed, chosen, planValues } from './player-delay';

/** Every test of this file rides the real rules: its time limit is the ride's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: REAL_RIDE_MS });

const VALUES = planValues();
/** The other values of the plan's row: those a ride on the data's number does not already ride on. */
const OTHERS = VALUES.filter((v) => v !== BY_DATA);
/** The world's first tick: where the test's module first acts (a place of the test). */
const FIRST = 1;
/** How many calls a wait of the test may take before it says the thing never came: a bound of the test. */
const WAIT = 8 * VALUES.length * VALUES.length * VALUES.length;
type Inputs = NonNullable<Parameters<Sim['step']>[0]>;

/** The Ride, with the player's value where one is given (null: the run gave none). Quick Chests on, so a chest opens at its decision. */
function startOf(seconds: number | null): RunStart {
  const start = firstRideStart();
  start.firstRun = false;
  start.options = { ...start.options, ...(seconds === null ? {} : chosen(seconds)), quickChests: true };
  return start;
}
/** At each tick of the world on which the rider's level allows it, a gem of exactly the next level's need lies under him. */
function gems(): Modules {
  const base = scripted({});
  return { ...base, enemies: { ...base.enemies, move(state, ctx) { ctx.modules.field.place(state, ctx, { kind: 'gem', pos: { ...state.rider.pos }, xp: xpNeed(state.xp.level) }); } } };
}
/** A chest falls under the rider at every tick of the world on which none waits unopened. */
function chests(): Modules {
  const base = scripted({}, (state, ctx) => { ctx.modules.cards.grant(state, ctx, RELIC_IDS[0]!); });
  return { ...base, enemies: { ...base.enemies, move(state, ctx) { if (state.field.chests.every((chest) => chest.opened)) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite'); } } };
}
const kindOf = (sim: Sim) => sim.state.run.overlay?.kind ?? null;
/** Step with no input until an overlay of the kind stands. */
function until(sim: Sim, kind: 'hand' | 'chest'): void {
  for (let i = 0; i < WAIT && kindOf(sim) !== kind; i++) sim.step([]);
  expect(kindOf(sim)).toBe(kind);
}
/**
 * How many calls the overlay that stands is deaf: the commit is sent in every call, with `beside` in the first,
 * and the calls before the one that takes it are counted.
 */
function deaf(sim: Sim, commit: Inputs[number], beside: Inputs = []): number {
  const overlay = sim.state.run.overlay;
  expect(overlay).not.toBeNull();
  for (let n = 0; n < WAIT; n++) {
    sim.step(n === 0 ? [...beside, commit] : [commit]);
    if (sim.state.run.overlay !== overlay) return n;
  }
  throw new Error('The overlay took no commit');
}
const TAKE: Inputs[number] = { type: 'pick', position: 0 };
const COLLECT: Inputs[number] = { type: 'prompt', prompt: 'chestCollect' };
/** The first hand's deaf calls on a ride of the given start. */
function handDeaf(seconds: number | null): number {
  const sim = createSim(startOf(seconds), FIRST, 'computer', gems());
  until(sim, 'hand');
  return deaf(sim, TAKE);
}
/** The first chest's deaf calls on a ride of the given start. */
function chestDeaf(seconds: number | null): number {
  const sim = createSim(startOf(seconds), FIRST, 'computer', chests());
  until(sim, 'chest');
  expect(sim.state.run.overlay).toMatchObject({ kind: 'chest', stage: 'summary' });
  return deaf(sim, COLLECT);
}
const ticksOf = (seconds: number) => createSim(startOf(null), FIRST, 'computer', gems()).ctx.ticks(seconds);
/** The deaf calls a value asks, beside the count of a ride on the data's number: none for a guard of no tick. */
const wanted = (seconds: number, byData: number) => (ticksOf(seconds) > 0 ? byData + ticksOf(seconds) - ticksOf(BY_DATA) : 0);

describe('the player\'s Card input delay under the loop (GAME-PLAN-settings.md l.58, l.18; exact-rules B5)', () => {
  it('the plan\'s row holds values that are not the data\'s, each another count of the gate\'s ticks, or the rides below prove nothing', () => {
    expect(OTHERS.length).toBeGreaterThan(0);
    expect(ticksOf(BY_DATA)).toBeGreaterThan(0);
    for (const value of OTHERS) expect(ticksOf(value)).not.toBe(ticksOf(BY_DATA));
  });

  it('given at the Ride: the first hand is deaf to a pick longer or shorter than on a ride that gave none, by the ticks between the two values and no more', () => {
    const byData = handDeaf(null);
    expect(handDeaf(BY_DATA)).toBe(byData);
    for (const value of OTHERS) expect(handDeaf(value)).toBe(wanted(value, byData));
  });

  it('given at the Ride: the first chest is deaf to Collect longer or shorter than on a ride that gave none, by the ticks between the two values and no more', () => {
    const byData = chestDeaf(null);
    expect(chestDeaf(BY_DATA)).toBe(byData);
    for (const value of OTHERS) expect(chestDeaf(value)).toBe(wanted(value, byData));
  });

  /** A ride that gave none; the value is changed in the first call of the first hand; the second hand is counted too. */
  function changedRide(to: number): { sim: Sim; first: number; second: number } {
    const sim = createSim(startOf(null), FIRST, 'computer', gems());
    until(sim, 'hand');
    const first = deaf(sim, TAKE, [changed(to)]);
    until(sim, 'hand');
    const second = deaf(sim, TAKE);
    return { sim, first, second };
  }

  it('changed inside a run: the hand that stands keeps the guard it opened with, and the next hand opens by the new value', () => {
    const byData = handDeaf(null);
    for (const to of OTHERS) {
      const { first, second } = changedRide(to);
      expect(first).toBe(byData);
      expect(second).toBe(wanted(to, byData));
    }
  });

  it('the replay of such a run is equal and holds the change: without it the same file plays another run', () => {
    const to = OTHERS[0]!;
    const { sim } = changedRide(to);
    const file = sim.replay();
    expect(file.inputs.filter((input) => input.type === 'options').length).toBeGreaterThan(0);
    expect(checkReplay(file, gems()).equal).toBe(true);
    const without = { ...file, inputs: file.inputs.filter((input) => input.type !== 'options') };
    expect(checkReplay(without, gems()).equal).toBe(false);
  });
});
