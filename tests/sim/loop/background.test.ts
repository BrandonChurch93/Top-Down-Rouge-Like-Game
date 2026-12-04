// The page out of sight and the focus lost (the lead's order of Dec 3, 2026, 12:10 PM MT, a fault against the
// plan's words; game-plan/GAME-PLAN-exact-rules.md l.195, I6: "When visibility goes to background, save and
// pause live play every time ... For ordinary focus loss while still visible, `Pause on focus loss` controls
// whether live play pauses"; l.121, H2; GAME-PLAN-settings.md l.56). Two inputs: `background` asks no
// switch; `focusLost` is `pause` where pause_on_focus_loss is on and nothing where it is off. The switch off
// is a double of the data (the plan's word is on). No number is typed.
import { describe, expect, it } from 'vitest';
import { stubModules } from '../../../src/sim/contract/index';
import type { InputBody, SimData } from '../../../src/sim/contract/index';
import { checkReplay, createSim, frame, frameRules, playReplay } from '../../../src/sim/loop/index';
import type { Sim } from '../../../src/sim/loop/index';
import { data, testStart, TEST_SEED } from './doubles';
import { rideLimit } from '../integration/limits';

rideLimit();

const SWITCH = 'pause_on_focus_loss';
/** The data as it is, with the one switch turned the way given; every other word is the data's own. */
function dataWith(on: boolean): SimData {
  return { ...data, on: (name) => (name === SWITCH ? on : data.on(name)) };
}
const BOTH = [true, false] as const;

function simWith(on: boolean): Sim {
  return createSim(testStart(), TEST_SEED, 'computer', stubModules(), { data: dataWith(on) });
}
/** A sim that has run a few world ticks: as many as the switch has words. */
function running(on: boolean): Sim {
  const sim = simWith(on);
  for (const _ of BOTH) sim.step();
  return sim;
}
const whys = (report: ReturnType<Sim['step']>): string[] => report.checkpoints.map((c) => c.why);

describe('the plan\'s word of the switch', () => {
  it('is on in the data, and the double turns that one word alone', () => {
    expect(data.on(SWITCH)).toBe(true);
    expect(BOTH.map((on) => dataWith(on).on(SWITCH))).toEqual([...BOTH]);
    expect(dataWith(false).hash).toBe(data.hash);
    expect(dataWith(false).stepHz).toBe(data.stepHz);
  });
});

describe('`background`: the page out of sight (I6, H2)', () => {
  it.each(BOTH)('pauses and checkpoints with the switch %s: no world tick, Pause\'s menu, the checkpoint `background`', (on) => {
    const sim = running(on);
    const tick = sim.state.clock.tick;
    const report = sim.step([{ type: 'background' }]);
    expect(report.worldTick).toBe(false);
    expect(sim.state.run.pause).toEqual({ stage: 'menu' });
    expect(whys(report)).toEqual(['background']);
    expect(sim.state.clock.tick).toBe(tick);
    // The world stands until Resume: "do not auto-ride".
    expect(sim.step().worldTick).toBe(false);
    expect(sim.step([{ type: 'resume' }]).worldTick).toBe(true);
  });

  it('the switch changes nothing of it: the same state, hash for hash, with the switch on and off', () => {
    const [on, off] = BOTH.map((word) => running(word)) as [Sim, Sim];
    expect(off.hash()).toBe(on.hash());
    for (const sim of [on, off]) sim.step([{ type: 'background' }]);
    expect(off.hash()).toBe(on.hash());
    expect(off.state).toEqual(on.state);
  });

  it.each(BOTH)('every time (switch %s): under a Pause that stands it checkpoints again and leaves Pause as it is', (on) => {
    const sim = running(on);
    expect(whys(sim.step([{ type: 'pause' }]))).toEqual(['pause']);
    const report = sim.step([{ type: 'background' }]);
    expect(whys(report)).toEqual(['background']);
    expect(sim.state.run.pause).toEqual({ stage: 'menu' });
    expect(whys(sim.step([{ type: 'background' }]))).toEqual(['background']);
  });
});

describe('`focusLost`: the page still seen, or a stalled frame (I6)', () => {
  it('with the switch on it is `pause` to the letter: the same state as a twin given `pause`, Pause\'s checkpoint, no world tick', () => {
    const [lost, paused] = [running(true), running(true)];
    const a = lost.step([{ type: 'focusLost' }]);
    const b = paused.step([{ type: 'pause' }]);
    expect([a.worldTick, whys(a)]).toEqual([false, ['pause']]);
    expect([a.worldTick, whys(a)]).toEqual([b.worldTick, whys(b)]);
    expect(lost.state.run.pause).toEqual({ stage: 'menu' });
    expect(lost.hash()).toBe(paused.hash());
    // Under a Pause that stands: nothing more, as `pause`.
    expect(whys(lost.step([{ type: 'focusLost' }]))).toEqual(whys(paused.step([{ type: 'pause' }])));
    expect(lost.hash()).toBe(paused.hash());
    expect(lost.step([{ type: 'resume' }]).worldTick).toBe(true);
  });

  it('with the switch off it is nothing: the world tick runs, no Pause, no checkpoint of its own, the same state as a twin given nothing', () => {
    const [lost, twin] = [running(false), running(false)];
    const a = lost.step([{ type: 'focusLost' }]);
    const b = twin.step();
    expect(a.worldTick).toBe(true);
    expect(lost.state.run.pause).toBeNull();
    expect(whys(a)).toEqual(whys(b));
    expect(lost.hash()).toBe(twin.hash());
  });

  it('a stall is given as `focusLost`: the accumulator says `stalled` only where the switch is on, and the frame is cut and runs where it is off', () => {
    const stallS = data.number('sim_max_frame_dt_s') + data.number('sim_max_frame_dt_s');
    const [on, off] = BOTH.map((word) => frame(Number(false), stallS + stallS, frameRules(dataWith(word), stallS)));
    expect([on!.stalled, on!.ticks]).toEqual([true, Number(false)]);
    expect(off!.stalled).toBe(false);
    expect(off!.ticks).toBe(frameRules(data, stallS).maxSteps);
  });
});

describe('the two in a recorded run', () => {
  /** A short run on the stubs: a focus lost, a Resume, the page out of sight, a Resume, each a few calls apart. */
  function record(on: boolean): Sim {
    const sim = simWith(on);
    const script: InputBody[] = [{ type: 'focusLost' }, { type: 'resume' }, { type: 'background' }, { type: 'resume' }];
    for (const input of script) {
      for (const _ of BOTH) sim.step();
      sim.step([input]);
    }
    for (const _ of BOTH) sim.step();
    return sim;
  }

  it.each(BOTH)('switch %s: the file holds both inputs with their ticks, and plays again equal at every checkpoint', (on) => {
    const sim = record(on);
    const file = sim.replay();
    expect(file.inputs.map((i) => i.type)).toEqual(['focusLost', 'resume', 'background', 'resume']);
    const check = checkReplay(file, stubModules(), { data: dataWith(on) });
    expect([check.difference, check.matched, check.equal]).toEqual([null, file.checkpoints.length, true]);
    expect(playReplay(file, stubModules(), { data: dataWith(on) }).hash()).toBe(sim.hash());
  });

  it('the checkpoints say which is which: `background` in both, `pause` only where the switch is on', () => {
    const [on, off] = BOTH.map((word) => record(word).replay().checkpoints.map((c) => c.why).filter((why) => why === 'pause' || why === 'background'));
    expect(on).toEqual(['pause', 'background']);
    expect(off).toEqual(['background']);
  });
});
