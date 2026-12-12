// The player's number among his options on the loop (fault 46, row O3146; the lead's ct102 of Dec 11, 2026,
// 10:27 AM MT): the guard of a hand, `cardInputDelayS`, comes at the start of a ride and by the input
// `options` at a change inside one, so that a replay holds it. The contract's side is
// tests/sim/contract/option-number.test.ts; here the loop's:
//   a change is taken at the gate of its call, in Pause too, stands from then on, and the replay holds it;
//   a run started with one holds it in its start, and so in its replay file;
//   a change that brings a number below zero is logged as it came and moves nothing of the state.
// NOT HELD HERE: that the cards' and the chests' guards read it (the cards and chests builder's tests);
// that the app sends it (the app builder's).
import { describe, expect, it } from 'vitest';
import { OPTION_NAMES, optionNumber, optionOn, stubModules } from '../../../src/sim/contract/index';
import type { Modules } from '../../../src/sim/contract/index';
import { checkReplay, createSim } from '../../../src/sim/loop/index';
import { TEST_SEED, testSim, testStart } from './doubles';
import { rideLimit } from '../integration/limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const TWO = 2;
/** The one number of the player today, and the data's name of its start value. */
const DELAY = 'cardInputDelayS';
const SETTING = 'card_input_delay_s';

describe('the loop: the player\'s number among his options', () => {
  const modules = (): Modules => stubModules();

  it('a change is taken at the gate of its call, in Pause too, stands from then on, and the replay holds it', () => {
    const sim = testSim(modules());
    const data = sim.ctx.data;
    const start = data.number(SETTING);
    const half = start / TWO;
    const none = sim.hash();
    expect(sim.state.options).toEqual({});
    expect(optionNumber(sim.state, data, DELAY)).toBe(start);
    sim.step();
    // In the field: the number, and no switch moved.
    const switches = OPTION_NAMES.map((name) => optionOn(sim.state, data, name));
    const gate = sim.state.run.gateTick;
    expect(sim.step([{ type: 'options', [DELAY]: half }]).worldTick).toBe(true);
    expect(sim.state.options).toEqual({ [DELAY]: half });
    expect(optionNumber(sim.state, data, DELAY)).toBe(half);
    expect(OPTION_NAMES.map((name) => optionOn(sim.state, data, name))).toEqual(switches);
    // In Pause (Settings opens from Pause): taken at once, with no world tick and no checkpoint of its own.
    sim.step([{ type: 'pause' }]);
    const paused = sim.state.run.gateTick;
    const report = sim.step([{ type: 'options', [DELAY]: NONE }]);
    expect(report.worldTick).toBe(false);
    expect(report.checkpoints).toEqual([]);
    expect(optionNumber(sim.state, data, DELAY)).toBe(NONE);
    sim.step([{ type: 'resume' }]);
    sim.step();
    // Logged with the gate's tick, and the replay ends on the same state.
    const file = sim.replay();
    expect(file.inputs.filter((i) => i.type === 'options')).toEqual([
      { type: 'options', [DELAY]: half, tick: gate },
      { type: 'options', [DELAY]: NONE, tick: paused },
    ]);
    expect(checkReplay(file, modules()).equal).toBe(true);
    // The same calls with no number given: another hash at the end, and the hash of the start as before.
    const plain = testSim(modules());
    expect(plain.hash()).toBe(none);
    plain.step();
    plain.step();
    plain.step([{ type: 'pause' }]);
    plain.step();
    plain.step([{ type: 'resume' }]);
    plain.step();
    expect(plain.state.clock.tick).toBe(sim.state.clock.tick);
    expect(plain.hash()).not.toBe(sim.hash());
  });

  it('a run started with one holds it in its start, and so in its replay file', () => {
    const base = testSim(modules());
    const half = base.ctx.data.number(SETTING) / TWO;
    const sim = createSim({ ...testStart(), options: { [DELAY]: half } }, TEST_SEED, 'computer', modules());
    expect(optionNumber(sim.state, sim.ctx.data, DELAY)).toBe(half);
    sim.step();
    const file = sim.replay();
    expect(file.start.options).toEqual({ [DELAY]: half });
    expect(checkReplay(file, modules()).equal).toBe(true);
    expect(sim.hash()).not.toBe((() => { base.step(); return base.hash(); })());
  });

  it('a change that brings a number below zero is logged as it came and moves nothing of the state: the run ends on the hash of a run with no such change', () => {
    const sim = testSim(modules());
    const half = sim.ctx.data.number(SETTING) / TWO;
    sim.step();
    const gate = sim.state.run.gateTick;
    sim.step([{ type: 'options', [DELAY]: -half }]);
    expect(sim.state.options).toEqual({});
    expect(optionNumber(sim.state, sim.ctx.data, DELAY)).toBe(sim.ctx.data.number(SETTING));
    const file = sim.replay();
    expect(file.inputs.filter((i) => i.type === 'options')).toEqual([{ type: 'options', [DELAY]: -half, tick: gate }]);
    expect(checkReplay(file, modules()).equal).toBe(true);
    const plain = testSim(modules());
    plain.step();
    plain.step();
    expect(plain.hash()).toBe(sim.hash());
  });
});
