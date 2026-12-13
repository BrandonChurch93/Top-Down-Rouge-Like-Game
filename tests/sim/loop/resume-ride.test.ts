// O158: A RIDE TAKEN UP FROM THE STORE LAYS ITS FIELD ANEW. THE DOOR OF THE LOOP, `resumeRide`, AND THE ONE
// OPTIONAL DOOR OF EVERY MODULE, `resumed?(state, ctx)` (the lead's ruling of Dec 7, 2026, 3:22 AM MT, the
// row in work/INTEGRATION.md "O158, the row for the mapper"; his order ct127 of Dec 12, 2026, 5:46 PM MT:
// the contract's door first, then each owner's clause on a head of his own over it).
// THE PLAN, game-plan/GAME-PLAN-exact-rules.md:
//   l.125, H4: "Resume restores the saved wave clock, health, build, position, facing, XP and gold; no
//     offline simulation. For waves, place the saved enemy counts at legal screen-edge positions, in stable
//     order ... Respawn them with their matching saved type and current health ... On resuming live play,
//     replay its full warning and start the same boss at full health and the opening phase, not its
//     recorded tell or old helper positions."
//   l.123, H3: "Resume an open hand or chest at its exact decision state, with fresh input guard".
// WHAT THE LOOP DOES FOR IT (src/sim/loop/sim.ts): `resumeSim` stays as it was, word for word: it calls no
// module (the tests, the bed, a return in one sitting). `resumeRide(state, modules, options?)` takes the
// state up as `resumeSim` does and then calls `resumed` of each module that has one, once, in the order of
// MODULE_NAMES, before the first step. What a module lays anew there is its owner's clause and his test.
// One clause a test, on the loop's own doubles:
//   1. every module's door is called once, in the order of MODULE_NAMES, each with the state given and the
//      sim's own ctx, and no other function of a module is called by the taking up: no init;
//   2. a module with no such door is passed over, the others called in their order; with none on any
//      module `resumeRide` is `resumeSim`: the same state at once, and the same hash after the same steps;
//   3. `resumeSim` calls no such door, whatever the registry holds;
//   4. an open decision is guarded anew BEFORE the doors: a door reads the fresh guard;
//   5. what a door draws from a kept stream and writes stands in the state the sim holds before any step:
//      in `sim.state`, in `sim.hash()` and in `sim.saved()`; and the same save taken up twice gives the
//      same state;
//   6. an event a door sends leaves with the report of the first step, ahead of that step's own;
//   7. a state of another data set is refused in the words of `resumeSim`, and no door is called;
//   8. a run that is over lays nothing anew: no door is called and the state is as it was given.
// NOT HELD HERE: what any module does in its door (the enemies with the director, the boss, the boss roles,
// the lords, the weapons: each owner's clause and test); the guard of the bed over the real registry (no
// hazard, no shot and no shape under way after a take-up; every body its id, kind and health); the app's
// road, which calls `resumeRide` for a take-up from the store alone (tests/app/resume-from-store-field.test.ts);
// that no stored ride moves (none takes a save up).
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { MODULE_NAMES, hashState, resumeRide, resumeSim, stubModules, ticksOf } from '../../../src/sim/index';
import type { Ctx, Modules, RuleStream, State } from '../../../src/sim/index';
import type { Sim } from '../../../src/sim/loop/index';
import { TestRider, data, idle, ride, spied, testModules, testSim } from './doubles';
import { rideLimit } from '../integration/limits';

rideLimit();

/** Counts of the test. */
const NONE = 0;
const ONCE = 1;
/** The guard, in steps of the rules: the data's card_input_delay_s. */
const GUARD = ticksOf(data.number('card_input_delay_s'));
/** Steps ridden after a taking up, to see two rides stay one: a second of the rules. */
const AFTER = ticksOf(ONCE);
/** A kept stream of the rules a door of the test draws from. */
const STREAM: RuleStream = 'spawn.place';
/** The module left without a door in clause 2. */
const WITHOUT: (typeof MODULE_NAMES)[number] = 'weapons';

type Name = (typeof MODULE_NAMES)[number];
type Door = (state: State, ctx: Ctx) => void;

/** The registry given with a door `resumed` on each module named: it tells `said` who was called, then does `then`. */
function doored(modules: Modules, names: readonly Name[], said: { name: Name; state: State; ctx: Ctx }[], then: Door = () => {}): Modules {
  const out = { ...modules } as Record<Name, object>;
  for (const name of names) {
    out[name] = {
      ...modules[name],
      resumed(state: State, ctx: Ctx): void {
        said.push({ name, state, ctx });
        then(state, ctx);
      },
    };
  }
  return out as unknown as Modules;
}

/** A ride of the doubles some steps in, no decision open: its state as a save would hold it. */
function under(): State {
  const sim = testSim();
  idle(sim, GUARD);
  expect(sim.state.run.overlay).toBeNull();
  expect(sim.state.run.end).toBeNull();
  return structuredClone(sim.state);
}

/** A ride of the doubles at its first hand, the guard of that hand run out. */
function atHand(): Sim {
  const sim = testSim();
  ride(sim, new TestRider(), (state) => state.run.overlay?.kind === 'hand');
  expect(sim.state.run.overlay?.kind).toBe('hand');
  idle(sim, GUARD + ONCE);
  expect(sim.state.run.overlay?.kind).toBe('hand');
  return sim;
}

describe('O158, exact-rules l.125, H4: the loop\'s door resumeRide and the modules\' door resumed', () => {
  it('every module\'s door is called once, in the order of MODULE_NAMES, with the state given and the sim\'s own ctx, and nothing else of a module is called: no init', () => {
    const kept = under();
    const said: { name: Name; state: State; ctx: Ctx }[] = [];
    const log: string[] = [];
    const sim = resumeRide(kept, spied(doored(testModules(), MODULE_NAMES, said), log));
    expect(said.map((s) => s.name)).toEqual([...MODULE_NAMES]);
    expect(log).toEqual(MODULE_NAMES.map((name) => `${name}.resumed`));
    for (const call of said) {
      expect(call.state).toBe(kept);
      expect(call.ctx).toBe(sim.ctx);
    }
    expect(sim.state).toBe(kept);
  });

  it('a module with no such door is passed over and the others are called in their order; with none on any module resumeRide is resumeSim', () => {
    const said: { name: Name; state: State; ctx: Ctx }[] = [];
    const some = MODULE_NAMES.filter((name) => name !== WITHOUT);
    expect(some.length).toBe(MODULE_NAMES.length - ONCE);
    resumeRide(under(), doored(testModules(), some, said));
    expect(said.map((s) => s.name)).toEqual(some);

    const from = atHand();
    const one = resumeRide(structuredClone(from.state), testModules());
    const other = resumeSim(structuredClone(from.state), testModules());
    expect(one.state).toEqual(other.state);
    expect(one.hash()).toBe(other.hash());
    idle(one, AFTER);
    idle(other, AFTER);
    expect(one.hash()).toBe(other.hash());
  });

  it('resumeSim calls no such door, whatever the registry holds', () => {
    const kept = under();
    const hash = hashState(kept);
    const said: { name: Name; state: State; ctx: Ctx }[] = [];
    const sim = resumeSim(kept, doored(testModules(), MODULE_NAMES, said));
    expect(said.length).toBe(NONE);
    expect(sim.hash()).toBe(hash);
  });

  it('an open decision is guarded anew before the doors: a door reads the fresh guard', () => {
    const kept = structuredClone(atHand().state);
    const gate = kept.run.gateTick;
    expect(kept.run.overlay!.inputFrom).toBeLessThan(gate);
    const read: number[] = [];
    const said: { name: Name; state: State; ctx: Ctx }[] = [];
    resumeRide(kept, doored(testModules(), MODULE_NAMES, said, (state) => { read.push(state.run.overlay!.inputFrom); }));
    expect(read.length).toBe(MODULE_NAMES.length);
    for (const guard of read) expect(guard).toBe(gate - ONCE + GUARD);
  });

  it('what a door draws from a kept stream and writes stands before any step, in the state, the hash and the saved copy; and the same save taken up twice gives the same state', () => {
    const save = under();
    const drawn: number[] = [];
    const draws: Door = (state, ctx) => {
      const n = ctx.stream(STREAM).uint32();
      drawn.push(n);
      state.rider.pos.x += ONCE;
    };
    const take = (): Sim => resumeRide(structuredClone(save), doored(testModules(), ['director'], [], draws));
    const one = take();
    expect(one.state.rng[STREAM]).toBe(save.rng[STREAM]! + ONCE);
    expect(one.state.rider.pos.x).toBe(save.rider.pos.x + ONCE);
    expect(hashState(one.state)).toBe(one.hash());
    expect(one.hash()).not.toBe(hashState(save));
    expect(one.saved()).toEqual(one.state);
    const two = take();
    expect(drawn.length).toBe(ONCE + ONCE);
    expect(drawn[ONCE]).toBe(drawn[NONE]);
    expect(two.state).toEqual(one.state);
    expect(two.hash()).toBe(one.hash());
    idle(one, AFTER);
    idle(two, AFTER);
    expect(two.hash()).toBe(one.hash());
  });

  it('an event a door sends leaves with the report of the first step, ahead of that step\'s own', () => {
    const sends: Door = (_state, ctx) => { ctx.emit({ type: 'auraEnded' }); };
    const plain = resumeSim(under(), testModules()).step();
    const sim = resumeRide(under(), doored(testModules(), ['rider'], [], sends));
    const report = sim.step();
    expect(report.events.map((e) => e.type)).toEqual(['auraEnded', ...plain.events.map((e) => e.type)]);
    expect(sim.step().events.map((e) => e.type)).not.toContain('auraEnded');
  });

  it('a state of another data set is refused in the words of resumeSim, and no door is called', () => {
    const other = under();
    other.meta.dataHash = `${other.meta.dataHash}-changed`;
    const said: { name: Name; state: State; ctx: Ctx }[] = [];
    let words = '';
    try { resumeSim(structuredClone(other), testModules()); } catch (e) { words = (e as Error).message; }
    expect(words.length).toBeGreaterThan(NONE);
    expect(() => resumeRide(other, doored(testModules(), MODULE_NAMES, said))).toThrow(words);
    expect(said.length).toBe(NONE);
  });

  it('a run that is over lays nothing anew: no door is called and the state is as it was given', () => {
    const sim = testSim(stubModules());
    idle(sim, GUARD);
    sim.step([{ type: 'pause' }]);
    sim.step([{ type: 'prompt', prompt: 'endRun', answer: 'ask' }]);
    sim.step([{ type: 'prompt', prompt: 'endRun', answer: 'confirm' }]);
    expect(sim.state.run.end).not.toBeNull();
    const kept = structuredClone(sim.state);
    const hash = hashState(kept);
    const said: { name: Name; state: State; ctx: Ctx }[] = [];
    const taken = resumeRide(kept, doored(stubModules(), MODULE_NAMES, said));
    expect(said.length).toBe(NONE);
    expect(taken.hash()).toBe(hash);
  });
});
