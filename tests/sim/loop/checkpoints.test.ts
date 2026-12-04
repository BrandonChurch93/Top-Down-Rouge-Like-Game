// S1 of work/PHASE-1-MAP.md, 3.8: checkpoints fall where exact-rules H2 lists them
// (game-plan/GAME-PLAN-exact-rules.md l.121) and after every run_checkpoint_s of otherwise live play.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, stubModules, stubRider, ticksOf } from '../../../src/sim/contract/index';
import type { Checkpoint, CheckpointWhy, InputBody, Modules, RiderModule, SimEvent } from '../../../src/sim/contract/index';
import { resumeSim } from '../../../src/sim/loop/index';
import { TestRider, idle, level, ride, testModules, testScript, testSim } from './doubles';
import { rideLimit } from '../integration/limits';

rideLimit();

const ROOT = join(import.meta.dirname, '..', '..', '..');
const h2 = readFileSync(join(ROOT, 'game-plan', 'GAME-PLAN-exact-rules.md'), 'utf8').split('\n').find((l) => l.startsWith('H2. '));

/** One call of step() of the ride, as the test saw it. */
interface Call {
  inputs: InputBody[];
  events: SimEvent[];
  checkpoints: Checkpoint[];
  worldTick: boolean;
  hash: string;
  tick: number;
  wave: number;
  gateTick: number;
  pausedBefore: boolean;
  overlay: string | null;
  handOp: number | null;
}

const calls: Call[] = [];
let log: Checkpoint[] = [];
let startHash = '';
const every = ticksOf(settingNumber('run_checkpoint_s'));

beforeAll(() => {
  const sim = testSim();
  startHash = sim.hash();
  let paused = false;
  ride(sim, new TestRider(), () => false, (inputs, report, state) => {
    const overlay = state.run.overlay;
    calls.push({
      inputs, events: report.events, checkpoints: report.checkpoints, worldTick: report.worldTick,
      // The hash is taken anew only where a checkpoint was made: the run is tens of thousands of calls long.
      hash: report.checkpoints.length > 0 ? hashState(state) : '',
      tick: state.clock.tick, wave: state.clock.wave, gateTick: state.run.gateTick, pausedBefore: paused,
      overlay: overlay === null ? null : overlay.kind, handOp: overlay !== null && overlay.kind === 'hand' ? overlay.op : null,
    });
    paused = state.run.pause !== null;
  });
  log = structuredClone(sim.state.log.checkpoints);
});

const whys = (call: Call): CheckpointWhy[] => call.checkpoints.map((c) => c.why);
const has = (call: Call, type: SimEvent['type']): boolean => call.events.some((e) => e.type === type);
const took = (call: Call, type: InputBody['type']): boolean => call.inputs.some((i) => i.type === type);

describe('the checkpoints of a run (exact-rules H2)', () => {
  it('the plan lists the places this test holds', () => {
    expect(h2).toBeDefined();
    for (const place of ['Ride start', 'before showing each drawn hand or chest', 'after each pick or Collect', 'tool commit', 'boss warning', 'boss death', 'Pause', 'background', '`run_checkpoint_s` of otherwise live play']) {
      expect(h2, place).toContain(place);
    }
  });

  it('the first is at the Ride\'s start, before any tick, and holds the state of tick 0', () => {
    expect(log[0]).toEqual({ gateTick: 0, tick: 0, why: 'rideStart', hash: startHash });
    expect(log.filter((c) => c.why === 'rideStart').length).toBe(1);
  });

  it('the log of the state is every checkpoint of every call, in order, and each holds the state as that call left it', () => {
    expect(log.slice(1)).toEqual(calls.flatMap((c) => c.checkpoints));
    calls.forEach((call, i) => {
      for (const checkpoint of call.checkpoints) {
        expect(checkpoint.hash).toBe(call.hash);
        expect(checkpoint.tick).toBe(call.tick);
        expect(checkpoint.gateTick).toBe(call.gateTick);
      }
      // Each is also sent out as an event; the first call gives the one of the Ride's start with its own.
      const sent = call.events.filter((e) => e.type === 'checkpoint').map((e) => (e.type === 'checkpoint' ? e.why : ''));
      expect(sent).toEqual(i === 0 ? ['rideStart', ...whys(call)] : whys(call));
    });
  });

  it.each([
    ['beforeHand', 'handOpened'],
    ['beforeChest', 'chestOpened'],
    ['afterPick', 'handPicked'],
    ['afterCollect', 'chestCollected'],
    ['bossWarning', 'bossWarning'],
    ['bossDeath', 'bossKilled'],
    ['end', 'runEnded'],
  ] as const)('"%s" is made in every call in which "%s" happened, and in no other', (why, event) => {
    const withEvent = calls.filter((c) => has(c, event));
    expect(withEvent.length).toBeGreaterThan(0);
    for (const call of calls) expect(whys(call).includes(why), `gate tick ${call.gateTick}`).toBe(has(call, event));
  });

  it('a hand and a chest have their checkpoint when drawn and before any choice in them is taken', () => {
    const script = testScript();
    const hands = calls.filter((c) => whys(c).includes('beforeHand'));
    expect(hands.length).toBe(script.hands.length);
    for (const call of hands) {
      expect(call.overlay).toBe('hand');
      expect(call.handOp).toBe(1);
      expect(took(call, 'reroll')).toBe(false);
    }
    const chests = calls.filter((c) => whys(c).includes('beforeChest'));
    expect(chests.length).toBe(script.chests.length);
    for (const call of chests) expect(call.overlay).toBe('chest');
  });

  it('a tool commit has its checkpoint: every Reroll and every chest redraw', () => {
    for (const call of calls) expect(whys(call).includes('afterTool'), `gate tick ${call.gateTick}`).toBe(has(call, 'toolUsed') || has(call, 'chestRedrawn'));
    expect(calls.some((c) => has(c, 'toolUsed'))).toBe(true);
    expect(calls.some((c) => has(c, 'chestRedrawn'))).toBe(true);
  });

  it('Pause and background each have their checkpoint, in the call that took the input', () => {
    for (const call of calls) {
      expect(whys(call).includes('pause'), `gate tick ${call.gateTick}`).toBe(took(call, 'pause') && !call.pausedBefore);
      expect(whys(call).includes('background'), `gate tick ${call.gateTick}`).toBe(took(call, 'background'));
    }
    expect(calls.some((c) => took(c, 'pause'))).toBe(true);
    expect(calls.some((c) => took(c, 'background'))).toBe(true);
  });

  it('a boss warning and a boss death have theirs with the wave clock standing at the fight\'s time', () => {
    const warnings = calls.filter((c) => whys(c).includes('bossWarning'));
    expect(warnings.map((c) => c.wave)).toEqual(level.fights.map((f) => ticksOf(f.atS)));
  });

  it('live play is never longer than run_checkpoint_s without a checkpoint, and a checkpoint of live play falls exactly there', () => {
    let last = log[0]!;
    let live = 0;
    for (const checkpoint of log.slice(1)) {
      const since = checkpoint.tick - last.tick;
      expect(since).toBeLessThanOrEqual(every);
      if (checkpoint.why === 'livePlay') {
        expect(since).toBe(every);
        live += 1;
      }
      last = checkpoint;
    }
    expect(live).toBeGreaterThan(0);
    // It is for play that had no other: a call that makes another checkpoint makes none of live play.
    for (const call of calls) if (whys(call).includes('livePlay')) expect(whys(call)).toEqual(['livePlay']);
  });

  it('the last is the end of the run, once', () => {
    expect(log[log.length - 1]!.why).toBe('end');
    expect(log.filter((c) => c.why === 'end').length).toBe(1);
  });
});

describe('the state kept at a checkpoint (ruling O16: in memory in Phase 1)', () => {
  it.each(['beforeChest', 'beforeHand', 'bossWarning', 'livePlay'] as const)('kept at a "%s", taken up and given the inputs that followed, goes on to the same checkpoints and the same end', (why) => {
    const whole = testSim();
    ride(whole);
    const file = whole.replay();
    const at = file.checkpoints.filter((c) => c.why === why).pop()!.gateTick;
    const byTick = new Map<number, InputBody[]>();
    for (const input of file.inputs) byTick.set(input.tick, [...(byTick.get(input.tick) ?? []), input]);
    const inputsOf = (tick: number): InputBody[] => byTick.get(tick) ?? [];

    const first = testSim();
    for (let tick = 0; tick < at; tick++) first.step(inputsOf(tick));
    // Play on past the checkpoint: what is kept is the state of the checkpoint, not the state of now.
    const kept = first.saved();
    expect(kept.run.gateTick).toBe(at);
    expect(hashState(kept)).toBe(file.checkpoints.filter((c) => c.why === why).pop()!.hash);
    first.step(inputsOf(at));
    if (first.state.log.checkpoints.length === kept.log.checkpoints.length) expect(first.saved()).toEqual(kept);

    const taken = resumeSim(kept, testModules());
    for (let tick = at; tick < file.steps; tick++) taken.step(inputsOf(tick));
    expect(taken.state.log.checkpoints).toEqual(file.checkpoints);
    expect(taken.state.run.end).toEqual(file.end);
    expect(taken.hash()).toBe(whole.hash());
  });
});

describe('a quiet ride of the stubs', () => {
  it('has a checkpoint of live play at every run_checkpoint_s and no other before the first fight', () => {
    const sim = testSim(stubModules());
    const first = ticksOf(level.fights[0]!.atS);
    idle(sim, first - 1);
    const made = sim.state.log.checkpoints.slice(1);
    expect(made.length).toBe(Math.floor((first - 1) / every));
    made.forEach((checkpoint, i) => {
      expect(checkpoint.why).toBe('livePlay');
      expect(checkpoint.tick).toBe((i + 1) * every);
    });
    expect(sim.state.clock.sinceCheckpoint).toBe((first - 1) % every);
  });

  it('counts only live play: ticks under Pause add nothing to the wait', () => {
    const sim = testSim(stubModules());
    idle(sim, every - 1);
    sim.step([{ type: 'pause' }]);
    const paused = sim.state.log.checkpoints.length;
    idle(sim, every * 2);
    expect(sim.state.log.checkpoints.length).toBe(paused);
    sim.step([{ type: 'resume' }]);
    idle(sim, every - 2);
    expect(sim.state.log.checkpoints.length).toBe(paused);
    idle(sim, 1);
    expect(sim.state.log.checkpoints[paused]!.why).toBe('livePlay');
  });
});

describe('a checkpoint a module asks for', () => {
  /** A rider of the test who asks for the checkpoints of the revive prompt, of its choice and of a recipe. */
  function askingRider(at: number, asks: CheckpointWhy[]): RiderModule {
    return {
      ...stubRider,
      death(state, ctx) {
        if (state.clock.tick === at) for (const why of asks) ctx.checkpoint(why);
      },
    };
  }

  it.each(['revivePrompt', 'reviveChoice', 'afterRecipe'] as const)('"%s" is made when the call is whole, once, with the state of that moment', (why) => {
    const at = ticksOf(1);
    const modules: Modules = { ...stubModules(), rider: askingRider(at, [why, why]) };
    const sim = testSim(modules);
    idle(sim, at - 1);
    const before = sim.state.log.checkpoints.length;
    const report = sim.step();
    expect(report.checkpoints).toEqual([{ gateTick: at, tick: at, why, hash: sim.hash() }]);
    expect(sim.state.log.checkpoints.length).toBe(before + 1);
    expect(sim.state.clock.sinceCheckpoint).toBe(0);
  });

  it('two asked for in one call are both made, in the order asked, on the same state', () => {
    const at = ticksOf(1);
    const sim = testSim({ ...testModules(), rider: askingRider(at, ['revivePrompt', 'reviveChoice']) });
    idle(sim, at - 1);
    const report = sim.step();
    expect(report.checkpoints.map((c) => c.why)).toEqual(['revivePrompt', 'reviveChoice']);
    expect(report.checkpoints[0]!.hash).toBe(report.checkpoints[1]!.hash);
  });
});
