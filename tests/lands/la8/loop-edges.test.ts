// THE EDGES OF THE LOOP THAT NO TEST HELD (the Land 8 team's sweep of src/sim/loop/ of Dec 11, 2026, by the
// contract builder's yes of 12:16 AM MT and his word of 4:50 AM MT on the list; the lead's cch186).
//
// The sweep made 532 one-line changes of src/sim/loop/accumulator.ts, replay.ts and sim.ts on a scratch copy
// and rode each against tests/sim/loop/: 57 stood. The owner struck those that reach nothing and said the
// clause for each of the rest; what tests/sim/contract and tests/sim/rider already hold is not said again
// here. Each test below was seen red against its own change on the scratch copy and is green on the loop as
// it stands: NO RULE OF THE LOOP WAS FOUND BROKEN. The loop is the contract builder's; these are tests alone.
// Three changes still stand under every list ridden and reach nothing a caller can see: replay.ts l.66 with
// its `&&` made `||` (the file is played to its steps all the same, in fewer frames), and sim.ts l.407 with
// its `<` made `<=` or its whole guard made true (the filter behind it keeps the same records).
//
// The stand-ins are the loop's own (tests/sim/loop/doubles.ts, read and not written); a door they lack is a
// module built here by spreading his. Every number is read from the data; a second, a half and a doubling
// below are the test's own script and no number of the game.
import { beforeAll, describe, expect, it } from 'vitest';
import { RULE_STREAMS, STEER_GRID, hashState, noteDeparture, ticksOf } from '../../../src/sim/contract/index';
import type { CardsModule, ChestsModule, FieldModule, Modules, ReplayFile, State } from '../../../src/sim/contract/index';
import { checkReplay, createSim, frame, frameRules, playReplay, resumeSim } from '../../../src/sim/loop/index';
import type { Sim, StepReport } from '../../../src/sim/loop/index';
import { TEST_SEED, data, idle, ride, spied, testModules, testSim, testStart } from '../../sim/loop/doubles';
import type { Script } from '../../sim/loop/doubles';
import { rideLimit } from '../../sim/integration/limits';

rideLimit();

/** One second of the test's own script, in ticks: early in the ride, before anything of the level falls due. */
const SOON = ticksOf(1);
/** The first kept stream of the rules, for a draw the test makes itself. */
const STREAM = RULE_STREAMS[0]!;

/** The loop's own stand-ins with other rewards scripted. */
function modulesOf(script: Script): Modules {
  return testModules({ made: 0 }, script);
}

/** Step with no input until the world clock stands at `tick`; every report, in order. */
function idleTo(sim: Sim, tick: number): StepReport[] {
  const reports: StepReport[] = [];
  // No clock of the test stands still for longer than the ticks asked: a guard against a ride that never ends.
  const guard = 2 * tick + SOON;
  while (sim.state.clock.tick < tick) {
    if (reports.length >= guard) throw new Error(`The world clock did not reach tick ${tick} within ${guard} steps`);
    reports.push(sim.step());
  }
  return reports;
}

function whys(report: StepReport): string[] {
  return report.checkpoints.map((c) => c.why);
}

/** A whole run of the loop's own test rider, its file, and a short run that has not ended. */
let whole: ReplayFile;
let ended: State;
let short: ReplayFile;

beforeAll(() => {
  const sim = testSim();
  ride(sim);
  whole = sim.replay();
  ended = structuredClone(sim.state);
  const begun = testSim();
  idle(begun, SOON);
  short = begun.replay();
});

describe('the accumulator (src/sim/loop/accumulator.ts)', () => {
  it('a frame of zero seconds is taken: no tick, the carry as it came', () => {
    const rules = frameRules(data, null);
    // Half a tick's length leaves half a tick carried.
    const carried = frame(0, 1 / (2 * rules.hz), rules).carry;
    expect(carried).toBeGreaterThan(0);
    expect(frame(carried, 0, rules)).toEqual({ ticks: 0, carry: carried, clamped: false, stalled: false });
    expect(frame(0, 0, rules)).toEqual({ ticks: 0, carry: 0, clamped: false, stalled: false });
  });
});

describe('a replay file that is not played (src/sim/loop/replay.ts, inputsByTick)', () => {
  const REFUSED = /out of order or beyond its \d+ steps/;

  it('inputs out of order are refused', () => {
    const at = whole.inputs.findIndex((input, i) => i > 0 && input.tick > whole.inputs[i - 1]!.tick);
    expect(at).toBeGreaterThan(0);
    const inputs = structuredClone(whole.inputs);
    const later = inputs[at]!;
    inputs[at] = inputs[at - 1]!;
    inputs[at - 1] = later;
    expect(() => playReplay({ ...whole, inputs }, testModules())).toThrow(REFUSED);
  });

  it('a tick that is no whole number is refused by the same words, though it is in order and inside the steps', () => {
    const inputs = structuredClone(whole.inputs);
    const last = inputs[inputs.length - 1]!;
    last.tick += 1 / 2;
    expect(last.tick).toBeLessThan(whole.steps);
    expect(() => playReplay({ ...whole, inputs }, testModules())).toThrow(REFUSED);
  });
});

describe('a replay played at a picture rate (src/sim/loop/replay.ts, playReplay)', () => {
  it('a rate of 0, of less, and of no number is refused by name', () => {
    for (const rate of [0, -data.stepHz, Number.NaN]) {
      expect(() => playReplay(short, testModules(), { pictureRate: rate }), String(rate)).toThrow(/A picture rate is above 0/);
    }
  });

  it('frames that carry more ticks than the file has left play exactly its steps, and end as the plain play ends', () => {
    const rules = frameRules(data, null);
    expect(rules.maxSteps).toBeGreaterThan(1);
    // One step more than a whole frame's most: the second frame has ticks to spare.
    const steps = rules.maxSteps + 1;
    const sim = testSim();
    idle(sim, steps);
    const file = sim.replay();
    expect(file.steps).toBe(steps);
    // One picture in a time twice the longest frame: every frame is cut and carries the most ticks. It is
    // also a rate above 0 that is no whole number of pictures a second.
    const rate = 1 / (2 * rules.maxFrameS);
    expect(frame(0, 1 / rate, rules).ticks).toBe(rules.maxSteps);
    const plain = playReplay(file, testModules());
    const slow = playReplay(file, testModules(), { pictureRate: rate });
    expect(slow.replay().steps).toBe(steps);
    expect(slow.state.run.gateTick).toBe(plain.state.run.gateTick);
    expect(slow.hash()).toBe(plain.hash());
    // A slower one still, under one picture a second: played, not refused.
    const slower = playReplay(file, testModules(), { pictureRate: rate / (2 * rules.hz) });
    expect(slower.replay().steps).toBe(steps);
    expect(slower.hash()).toBe(plain.hash());
  });
});

describe('a replay checked (src/sim/loop/replay.ts, checkReplay)', () => {
  it('a play that ended against a file whose end is none, and the reverse: the end is not equal, nor the whole', () => {
    const none = checkReplay({ ...whole, end: null }, testModules());
    expect(none.end).toEqual(whole.end);
    expect(none.difference).toBeNull();
    expect(none.endEqual).toBe(false);
    expect(none.equal).toBe(false);
    expect(whole.end).not.toBeNull();
    const early = checkReplay({ ...short, end: { ...whole.end! } }, testModules());
    expect(early.end).toBeNull();
    expect(early.difference).toBeNull();
    expect(early.endEqual).toBe(false);
    expect(early.equal).toBe(false);
  });

  it('a file whose first checkpoint differs: none matched, and the difference says both at place 0', () => {
    const first = whole.checkpoints[0]!;
    const changed = { ...first, hash: `${first.hash} changed` };
    const check = checkReplay({ ...whole, checkpoints: [changed, ...whole.checkpoints.slice(1)] }, testModules());
    expect(check.matched).toBe(0);
    expect(check.difference).toEqual({ index: 0, recorded: changed, played: first });
    expect(check.equal).toBe(false);
  });

  it('a file with one checkpoint more than the play makes, and one with one fewer', () => {
    const n = whole.checkpoints.length;
    const last = whole.checkpoints[n - 1]!;
    const more = checkReplay({ ...whole, checkpoints: [...whole.checkpoints, { ...last }] }, testModules());
    expect(more.equal).toBe(false);
    expect(more.checkpoints).toBe(n + 1);
    expect(more.matched).toBe(n);
    expect(more.difference).toEqual({ index: n, recorded: last, played: null });
    const fewer = checkReplay({ ...whole, checkpoints: whole.checkpoints.slice(0, n - 1) }, testModules());
    expect(fewer.equal).toBe(false);
    expect(fewer.checkpoints).toBe(n - 1);
    expect(fewer.matched).toBe(n - 1);
    expect(fewer.difference).toEqual({ index: n - 1, recorded: null, played: last });
  });
});

describe('a run that is over takes nothing (src/sim/loop/sim.ts, take)', () => {
  for (const phase of ['victory', 'defeat'] as const) {
    it(`at ${phase}, with a hand still open: no pause is set, no steer and no pick reaches a module`, () => {
      const log: string[] = [];
      const sim = testSim(spied(modulesOf({ hands: [SOON], chests: [] }), log));
      idleTo(sim, SOON);
      expect(sim.state.run.overlay?.kind).toBe('hand');
      // The phase is set by the test's own hand: no stand-in of the loop ends a run with a hand open.
      sim.state.run.phase = phase;
      log.length = 0;
      const report = sim.step([{ type: 'pause' }, { type: 'steer', x: STEER_GRID, y: 0 }, { type: 'pick', position: 0 }, { type: 'background' }]);
      expect(sim.state.run.pause).toBeNull();
      expect(log).not.toContain('rider.steer');
      expect(log.filter((call) => call.endsWith('.overlayInput'))).toEqual([]);
      expect(sim.state.run.overlay?.kind).toBe('hand');
      expect(whys(report)).toEqual([]);
    });
  }
});

describe('a sim taken up from a state under way (src/sim/loop/sim.ts, resumeSim)', () => {
  const ends = (state: State): number => state.log.checkpoints.filter((c) => c.why === 'end').length;

  it('on a state whose log holds the end, it marks no second end', () => {
    const state = structuredClone(ended);
    expect(state.run.end).not.toBeNull();
    expect(ends(state)).toBe(1);
    const sim = resumeSim(state, testModules());
    expect(whys(sim.step())).toEqual([]);
    expect(whys(sim.step())).toEqual([]);
    expect(ends(sim.state)).toBe(1);
  });

  it('saved(), before its first checkpoint, is the state it was taken up on', () => {
    const before = testSim();
    idle(before, SOON);
    const state = structuredClone(before.state);
    const sim = resumeSim(state, testModules());
    const saved = sim.saved();
    expect(saved).toEqual(state);
    expect(saved).not.toBe(sim.state);
  });
});

describe('the kept streams in the hash (src/sim/loop/sim.ts, hash and rideStart)', () => {
  it('hash() after a draw made since the last step says the streams as they stand', () => {
    const sim = testSim();
    sim.step();
    const before = sim.hash();
    sim.ctx.stream(STREAM).uint32();
    const after = sim.hash();
    expect(after).not.toBe(before);
    expect(sim.state.rng[STREAM]).toBe(sim.ctx.stream(STREAM).draws);
    expect(after).toBe(hashState(sim.state));
  });

  /** The loop's own stand-ins, with a field whose init does one thing more. */
  function withInit(more: FieldModule['init']): Modules {
    const base = testModules();
    const field: FieldModule = {
      ...base.field,
      init(state, ctx) {
        base.field.init(state, ctx);
        more(state, ctx);
      },
    };
    return { ...base, field };
  }

  it('with an init that draws, the checkpoint of the ride\'s start says the stream as the init left it', () => {
    const plain = createSim(testStart(), TEST_SEED, 'computer', withInit(() => {}));
    const drawn = createSim(testStart(), TEST_SEED, 'computer', withInit((_state, ctx) => { ctx.stream(STREAM).uint32(); }));
    const start = drawn.state.log.checkpoints[0]!;
    expect(start.why).toBe('rideStart');
    expect(drawn.state.rng[STREAM]).toBe(drawn.ctx.stream(STREAM).draws);
    expect(drawn.state.rng[STREAM]).toBeGreaterThan(plain.state.rng[STREAM] ?? 0);
    expect(start.hash).not.toBe(plain.state.log.checkpoints[0]!.hash);
  });

  it('with an init that asks a checkpoint, the ride\'s start is still the first in the log', () => {
    const sim = createSim(testStart(), TEST_SEED, 'computer', withInit((_state, ctx) => { ctx.checkpoint('afterTool'); }));
    expect(sim.state.log.checkpoints.map((c) => c.why)).toEqual(['rideStart', 'afterTool']);
  });
});

describe('inputs that are stored at once (src/sim/loop/sim.ts, take)', () => {
  it('a steer after a told facing leaves the told side and its bearing standing', () => {
    const sim = testSim();
    sim.step([{ type: 'face', side: 1, x: STEER_GRID, y: 0 }]);
    const side = sim.state.rider.faceTold;
    const bearing = structuredClone(sim.state.rider.faceToldDir);
    expect(side).toBe(1);
    expect(bearing).toBeDefined();
    sim.step([{ type: 'steer', x: 0, y: STEER_GRID }]);
    expect(sim.state.rider.steer).toEqual({ x: 0, y: STEER_GRID });
    expect(sim.state.rider.faceTold).toBe(side);
    expect(sim.state.rider.faceToldDir).toEqual(bearing);
  });

  for (const prompt of ['leave', 'endRun', 'restart'] as const) {
    it(`a background while the prompt ${prompt} stands leaves the stage as it is, and still makes its checkpoint`, () => {
      const sim = testSim();
      sim.step([{ type: 'pause' }]);
      sim.step([{ type: 'prompt', prompt, answer: 'ask' }]);
      expect(sim.state.run.pause).toEqual({ stage: prompt });
      const report = sim.step([{ type: 'background' }]);
      expect(sim.state.run.pause).toEqual({ stage: prompt });
      expect(whys(report)).toEqual(['background']);
    });
  }

  it('with an overlay open and no Pause, a freeze and a thaw are handed to no module\'s overlayInput', () => {
    const log: string[] = [];
    const sim = testSim(spied(modulesOf({ hands: [SOON], chests: [] }), log));
    idleTo(sim, SOON);
    expect(sim.state.run.overlay?.kind).toBe('hand');
    expect(sim.state.run.pause).toBeNull();
    log.length = 0;
    sim.step([{ type: 'freeze' }]);
    expect(sim.state.run.frozen).toBe(true);
    sim.step([{ type: 'thaw' }]);
    expect(sim.state.run.frozen).toBe(false);
    expect(log.filter((call) => call.endsWith('.overlayInput'))).toEqual([]);
    expect(sim.state.run.overlay?.kind).toBe('hand');
    // And the hand is still the player's: a pick after the thaw reaches the cards.
    sim.step([{ type: 'pick', position: 0 }]);
    expect(log).toContain('cards.overlayInput');
  });
});

describe('the rewards that open (src/sim/loop/sim.ts, openRewards)', () => {
  it('a chests.open that neither opens the chest nor takes it off: the loop throws and names the chest', () => {
    const base = modulesOf({ hands: [], chests: [SOON] });
    let asked = 0;
    const chests: ChestsModule = {
      ...base.chests,
      open() {
        asked += 1;
        // A loop that asks again would ask for ever: the stand-in ends it by words of its own.
        if (asked > 1) throw new Error('the stand-in was asked to open the same chest again');
      },
    };
    const sim = testSim({ ...base, chests });
    let thrown: unknown = null;
    try {
      idleTo(sim, SOON);
    } catch (e) {
      thrown = e;
    }
    expect(thrown).toBeInstanceOf(Error);
    const chest = sim.state.field.touchedChests[0];
    expect(chest).toBeDefined();
    expect((thrown as Error).message).toContain(`chests.open neither opened the chest ${chest} nor took it off field.touchedChests`);
    expect(asked).toBe(1);
  });

  it('a chest taken off with nothing shown: no throw, no checkpoint before a chest, and the hand behind it opens', () => {
    const base = modulesOf({ hands: [SOON], chests: [SOON] });
    const chests: ChestsModule = {
      ...base.chests,
      open(state, _ctx, chestId) {
        state.field.touchedChests = state.field.touchedChests.filter((id) => id !== chestId);
      },
    };
    const sim = testSim({ ...base, chests });
    const reports = idleTo(sim, SOON);
    const report = reports[reports.length - 1]!;
    expect(sim.state.field.touchedChests).toEqual([]);
    expect(whys(report)).not.toContain('beforeChest');
    expect(whys(report)).toContain('beforeHand');
    expect(sim.state.run.overlay?.kind).toBe('hand');
  });

  it('a hand taken off the queue with nothing shown: no throw, no checkpoint before a hand, and live play goes on', () => {
    const base = modulesOf({ hands: [SOON], chests: [] });
    const cards: CardsModule = {
      ...base.cards,
      openHand(state) {
        state.xp.handQueue.shift();
      },
    };
    const sim = testSim({ ...base, cards });
    const reports = idleTo(sim, SOON);
    const report = reports[reports.length - 1]!;
    expect(sim.state.xp.handQueue).toEqual([]);
    expect(whys(report)).not.toContain('beforeHand');
    expect(sim.state.run.overlay).toBeNull();
    expect(sim.step().worldTick).toBe(true);
    expect(sim.state.clock.tick).toBe(SOON + 1);
  });
});

describe('the checkpoint of live play (src/sim/loop/sim.ts, makeCheckpoints)', () => {
  it('due in the same call as exactly one other cause, it is dropped: one checkpoint, of the other cause', () => {
    const due = ticksOf(data.number('run_checkpoint_s'));
    // The witness: with nothing else on that tick, live play's checkpoint falls on it, the first since the start.
    const alone = idleTo(testSim(modulesOf({ hands: [], chests: [] })), due);
    expect(alone.slice(0, -1).flatMap(whys)).toEqual([]);
    expect(whys(alone[alone.length - 1]!)).toEqual(['livePlay']);
    // A hand earned on that very tick: its checkpoint alone.
    const beside = idleTo(testSim(modulesOf({ hands: [due], chests: [] })), due);
    expect(beside.slice(0, -1).flatMap(whys)).toEqual([]);
    expect(whys(beside[beside.length - 1]!)).toEqual(['beforeHand']);
  });
});

describe('the bodies that left (src/sim/loop/sim.ts, pruneDeparted)', () => {
  // tests/sim/contract/revision1.test.ts holds one body: noted, standing one tick more, then gone. What it does
  // not hold is the tick on which an older record is dropped while one of the last tick stands beside it.
  it('a body that left one tick after another still stands through the whole tick after its own', () => {
    const sim = testSim(modulesOf({ hands: [], chests: [] }));
    sim.step();
    const state = sim.state;
    const weapon = state.meta.start.loadout.starter;
    // A body of the stub's, of a share of health that is only its own: it is noted as gone on the tick asked.
    const leave = () => {
      const body = sim.modules.enemies.spawn(state, sim.ctx, { body: 'none', form: 'regular', pos: state.rider.pos, hpMult: data.number('revive_health'), hp: null, slot: -1 });
      return noteDeparture(state, body, true, weapon);
    };
    const first = leave();
    sim.step();
    const second = leave();
    expect(second.tick).toBe(first.tick + 1);
    expect(sim.state.departed).toEqual([first, second]);
    sim.step();
    // The first is two ticks old and is dropped; the second, of the last tick, stands whole beside the drop.
    expect(sim.state.clock.tick).toBe(second.tick + 1);
    expect(sim.state.departed).toEqual([second]);
    sim.step();
    expect(sim.state.departed).toEqual([]);
  });
});

describe('the build\'s commit (src/sim/loop/sim.ts, createSim)', () => {
  it('a sim made with a build commit says it in its state and in its replay file; made with none, the empty word', () => {
    const word = 'a build of the test';
    const named = createSim(testStart(), TEST_SEED, 'computer', testModules(), { buildCommit: word });
    expect(named.state.meta.buildCommit).toBe(word);
    expect(named.replay().buildCommit).toBe(word);
    const plain = testSim();
    expect(plain.state.meta.buildCommit).toBe('');
    expect(plain.replay().buildCommit).toBe('');
  });
});
