// Machine check M4 headless (kit/07-QUALITY-BAR.md): tools/lib/replay-run.mjs on a hand-made replay of the
// stub modules, through the adapter the tools use.
// Every expected number is read from the data, from the plan or from the run itself.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import {
  checkFile, comparePlay, differenceWords, isRefusal, openRules, pictureRates, playFile, replayFaults, sameEnd,
} from '../../tools/lib/replay-run.mjs';
import { proveFile } from '../../tools/replay.mjs';
import { REPLAY_FORMAT, buildData, firstRideStart, optionOn, stubModules } from '../../src/sim/contract/index';
import type { InputBody, ReplayFile, RunStart } from '../../src/sim/contract/index';
import type { createSim } from '../../src/sim/index';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests ride the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such a test, none on the
 * runner's own limit).
 */
const RIDE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_LIMIT_MS, hookTimeout: RIDE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
type Rules = Awaited<ReturnType<typeof openRules>>;
let rules: Rules;
let whole: ReplayFile;
let short: ReplayFile;
/** The registry the hand-made replays were made on: the stubs, whatever the game's registry holds by now. */
const stubs = { modules: () => stubModules() };

/** A run of the stubs with steering, a Pause and a Resume, to its end or to `stop` steps. */
function handMade(seed: number, stop: number | null): ReplayFile {
  const run = rules.sim.createSim(firstRideStart(), seed, 'computer', stubModules(), { data: rules.data });
  const hz = rules.data.stepHz;
  let n = 0;
  // A bound, so a fault of the loop ends the test: twice the level's length and a minute, in steps.
  const level = rules.data.level(firstRideStart().level);
  const bound = (level.fights[level.fights.length - 1]!.atS * 2 + 60) * hz;
  while ((stop === null ? run.state.run.end === null : n < stop) && n < bound) {
    const inputs: InputBody[] = [];
    if (n % hz === 0) inputs.push({ type: 'steer', x: ((n * 37) % 2001) - 1000, y: ((n * 91) % 2001) - 1000 });
    if (n === 2 * hz) inputs.push({ type: 'pause' });
    if (n === 3 * hz) inputs.push({ type: 'resume' });
    run.step(inputs);
    n += 1;
  }
  return run.replay() as ReplayFile;
}

beforeAll(async () => {
  rules = await openRules();
  whole = handMade(7, null);
  short = handMade(7, 10 * rules.data.stepHz);
}, RIDE_LIMIT_MS);
afterAll(async () => {
  await rules.close();
});

describe('a replay played again headless', () => {
  it('the hand-made run of the stubs reaches its end and holds checkpoints', () => {
    expect(whole.end).not.toBeNull();
    expect(whole.end!.route).toBe('clear');
    expect(whole.format).toBe(REPLAY_FORMAT);
    expect(whole.dataHash).toBe(buildData().hash);
    expect(whole.checkpoints[0]!.why).toBe('rideStart');
    expect(whole.checkpoints[whole.checkpoints.length - 1]!.why).toBe('end');
    expect(whole.checkpoints.some((c) => c.why === 'pause')).toBe(true);
    // The level's length is the data's: the last fight's time, on the wave clock, in whole ticks.
    const level = rules.data.level(whole.start.level);
    expect(whole.end!.tick).toBeGreaterThanOrEqual(level.fights[level.fights.length - 1]!.atS * rules.data.stepHz);
  });

  it('is equal at every checkpoint and at the end', () => {
    const check = checkFile(rules, whole, stubs);
    expect(check.equal).toBe(true);
    expect(check.matched).toBe(whole.checkpoints.length);
    expect(check.play.steps).toBe(whole.steps);
    expect(sameEnd(check.play.end, whole.end)).toBe(true);
    expect(check.play.hash).toBe(whole.checkpoints[whole.checkpoints.length - 1]!.hash);
  });

  it('two plays give the same hashes; another seed gives others', () => {
    const one = playFile(rules, whole, stubs);
    const two = playFile(rules, whole, stubs);
    expect(comparePlay(two, one).equal).toBe(true);
    expect(two.hash).toBe(one.hash);
    const other = playFile(rules, handMade(8, null), stubs);
    expect(other.hash).not.toBe(one.hash);
  });

  it('two plays differ when the state differs for just one gate tick between checkpoints', () => {
    const inputs = structuredClone(short.inputs);
    const a = playFile(rules, short, stubs);
    const gateTick = rules.data.stepHz;
    expect(short.checkpoints.some((c) => c.gateTick === gateTick)).toBe(false);
    const injected: number[] = [];
    const restored: number[] = [];
    const logged: ReplayFile['inputs'][] = [];
    const create: typeof createSim = rules.sim.createSim;
    const withDrift: typeof createSim = (...args) => {
      const run = create(...args);
      const step = run.step.bind(run);
      let restore: (() => void) | undefined;
      run.step = (bodies) => {
        // Only the caller sees the changed state, never the next step of the loop.
        if (restore) {
          restore();
          restore = undefined;
        }
        const report = step(bodies);
        if (run.state.run.gateTick === gateTick) {
          expect(report.checkpoints).toHaveLength(0);
          const before = run.hash();
          const options = run.state.options;
          run.state.options = { ...options, quickChests: !optionOn(run.state, run.data, 'quickChests') };
          expect(run.hash()).not.toBe(before);
          injected.push(run.state.run.gateTick);
          restore = () => {
            run.state.options = options;
            expect(run.hash()).toBe(before);
            restored.push(run.state.run.gateTick);
          };
        }
        if (run.state.run.gateTick === short.steps) logged.push(run.replay().inputs);
        return report;
      };
      return run;
    };
    const b = playFile({ ...rules, sim: { ...rules.sim, createSim: withDrift } }, short, stubs);
    expect(injected).toEqual([gateTick]);
    expect(restored).toEqual([gateTick]);
    expect(short.inputs).toEqual(inputs);
    expect(logged).toEqual([inputs]);
    expect(a.checkpoints).toEqual(short.checkpoints);
    expect(b.checkpoints).toEqual(a.checkpoints);
    expect(b.end).toEqual(a.end);
    expect(b.steps).toBe(a.steps);
    expect(b.hash).toBe(a.hash);
    expect(comparePlay(b, a).equal).toBe(false);
  });

  it('hashes every gate of both plays, even in Pause, without adding hashes to the stored file or report', () => {
    const create: typeof createSim = rules.sim.createSim;
    const gates: number[][] = [];
    let hashMs = 0;
    const watched: typeof createSim = (...args) => {
      const run = create(...args);
      const hash = run.hash.bind(run);
      const seen: number[] = [];
      gates.push(seen);
      run.hash = () => {
        seen.push(run.state.run.gateTick);
        const start = performance.now();
        const value = hash();
        hashMs += performance.now() - start;
        return value;
      };
      return run;
    };
    const file = structuredClone(short);
    const proof = proveFile({ ...rules, sim: { ...rules.sim, createSim: watched } }, file, { twice: true, ...stubs });
    expect(proof.pass).toBe(true);
    expect(gates).toHaveLength(2);
    const expected = Array.from({ length: short.steps }, (_, i) => i + 1);
    for (const seen of gates) expect([...new Set(seen)]).toEqual(expected);
    const calls = gates[0]!.length + gates[1]!.length;
    console.info(`M4 short stubs: ${calls} state hashes in ${hashMs.toFixed(2)} ms, including final hashes`);
    expect(file).toEqual(short);
    const traced = playFile(rules, short, stubs);
    const single = checkFile(rules, short, stubs);
    expect(single.stepCheck).toBeNull();
    expect(comparePlay(traced, short).stepCheck).toBeNull();
    expect(() => comparePlay(traced, single.play)).toThrow(/traceSteps/);
    expect(JSON.stringify(traced)).toBe(JSON.stringify(single.play));
  });

  it('the twice proof names the first changed gate near the end, even when both plays finish alike', () => {
    const create: typeof createSim = rules.sim.createSim;
    let plays = 0;
    const gateTick = short.steps - 1;
    const changeSecond: typeof createSim = (...args) => {
      const run = create(...args);
      if (++plays !== 2) return run;
      const step = run.step.bind(run);
      const options = run.state.options;
      run.step = (bodies) => {
        if (run.state.run.gateTick === gateTick) run.state.options = options;
        const report = step(bodies);
        if (run.state.run.gateTick === gateTick) {
          expect(report.checkpoints).toHaveLength(0);
          run.state.options = { ...options, quickChests: !optionOn(run.state, run.data, 'quickChests') };
        }
        return report;
      };
      return run;
    };
    const proof = proveFile({ ...rules, sim: { ...rules.sim, createSim: changeSecond } }, short, { twice: true, ...stubs });
    expect(plays).toBe(2);
    expect(proof.pass).toBe(false);
    expect(proof.lines[0]).toMatchObject({ proof: 'checkpoints', pass: true });
    expect(proof.lines[1]).toMatchObject({ proof: 'twice', pass: false });
    expect(proof.lines[1]!.words).toContain(`gate tick ${gateTick}:`);
  });

  it('does not mistake a matching prefix for two equal plays', () => {
    const prefix = playFile(rules, { ...short, steps: short.steps - 1 }, stubs);
    const full = playFile(rules, short, stubs);
    expect(prefix.checkpoints).toEqual(full.checkpoints);
    const check = comparePlay(prefix, full);
    expect(check.equal).toBe(false);
    expect(check.stepCheck?.matched).toBe(prefix.steps);
    expect(differenceWords(check)).toContain(`played ${prefix.steps} steps against ${full.steps}`);
  });

  it('a run recorded before its end is played to its last step and no further', () => {
    expect(short.end).toBeNull();
    const check = checkFile(rules, short, stubs);
    expect(check.equal).toBe(true);
    expect(check.play.steps).toBe(short.steps);
    expect(check.play.end).toBeNull();
  });

  it('names the first checkpoint that differs', () => {
    const at = Math.floor(short.checkpoints.length / 2);
    const bent: ReplayFile = structuredClone(short);
    bent.checkpoints[at]!.hash = bent.checkpoints[at]!.hash.split('').reverse().join('') + '0';
    const check = checkFile(rules, bent, stubs);
    expect(check.equal).toBe(false);
    expect(check.matched).toBe(at);
    expect(check.difference!.index).toBe(at);
    expect(check.difference!.played!.hash).toBe(short.checkpoints[at]!.hash);
    expect(differenceWords(check)).toContain(`checkpoint ${at + 1} of ${short.checkpoints.length}`);
  });

  it('a changed input changes a later hash, and the check fails', () => {
    const bent: ReplayFile = structuredClone(short);
    // The steering of the step that also pauses: the checkpoint of that Pause holds it.
    const paused = bent.inputs.find((i) => i.type === 'pause')!.tick;
    const steer = bent.inputs.find((i) => i.type === 'steer' && i.tick === paused)!;
    if (steer.type === 'steer') steer.x = -steer.x - 1;
    const check = checkFile(rules, bent, stubs);
    expect(check.equal).toBe(false);
    expect(check.difference!.recorded!.why).toBe('pause');
  });

  it('a missing checkpoint, an extra one and another end all fail', () => {
    const fewer: ReplayFile = structuredClone(whole);
    fewer.checkpoints.pop();
    expect(checkFile(rules, fewer, stubs).equal).toBe(false);
    const more: ReplayFile = structuredClone(short);
    more.checkpoints.push({ ...more.checkpoints[0]! });
    expect(checkFile(rules, more, stubs).equal).toBe(false);
    const end: ReplayFile = structuredClone(whole);
    end.end = { ...end.end!, kills: end.end!.kills + 1 };
    const check = checkFile(rules, end, stubs);
    expect(check.matched).toBe(whole.checkpoints.length);
    expect(check.endEqual).toBe(false);
    expect(check.equal).toBe(false);
  });
});

describe('the refusals, by name, before a step is played', () => {
  it('a replay of another data set', () => {
    const other: ReplayFile = { ...structuredClone(short), dataHash: 'another-data-set' };
    let caught: unknown;
    try {
      playFile(rules, other, stubs);
    } catch (e) {
      caught = e;
    }
    expect(isRefusal(caught)).toBe(true);
    expect((caught as Error).name).toBe('ReplayDataSetError');
    expect((caught as Error).message).toContain('another-data-set');
    expect((caught as Error).message).toContain(buildData().hash);
  });

  it('a replay of another format', () => {
    const other: ReplayFile = { ...structuredClone(short), format: REPLAY_FORMAT + 1 };
    let caught: unknown;
    try {
      playFile(rules, other, stubs);
    } catch (e) {
      caught = e;
    }
    expect(isRefusal(caught)).toBe(true);
    expect((caught as Error).name).toBe('ReplayFormatError');
  });

  it('a file whose inputs are out of order or beyond its steps is not played', () => {
    const late: ReplayFile = structuredClone(short);
    late.inputs.push({ type: 'pause', tick: late.steps });
    expect(replayFaults(late).length).toBe(1);
    expect(() => playFile(rules, late, stubs)).toThrow(/not played/);
    const back: ReplayFile = structuredClone(short);
    back.inputs.push({ type: 'pause', tick: 0 });
    expect(() => playFile(rules, back, stubs)).toThrow(/out of order/);
    expect(isRefusal(new Error('x'))).toBe(false);
  });
});

describe('the picture rates', () => {
  it('are read from game-plan/STORES.md, section 4, with the line they stand on', () => {
    const found = pictureRates();
    const line = readFileSync(join(ROOT, found.file), 'utf8').split('\n')[found.line - 1]!;
    expect(line).toContain(found.words);
    expect(found.rates.length).toBeGreaterThan(1);
    for (const rate of found.rates) {
      expect(Number.isInteger(rate)).toBe(true);
      expect(line).toContain(String(rate));
    }
    // The cap on pictures a second of the plan is one of them.
    expect(found.rates).toContain(rules.data.number('frame_cap'));
  });

  it('a file with no such line is refused, not guessed', () => {
    expect(() => pictureRates('game-plan/README.md')).toThrow();
  });

  it('the same run through the accumulator at every rate ends the same', () => {
    const plain = playFile(rules, whole, stubs);
    const hz = rules.data.stepHz;
    for (const fps of pictureRates().rates) {
      const check = checkFile(rules, whole, { fps, ...stubs });
      expect(check.equal).toBe(true);
      expect(check.play.hash).toBe(plain.hash);
      expect(check.play.steps).toBe(whole.steps);
      // As many pictures as the steps need at that rate, and never more steps in one than the rate asks.
      expect(check.play.frames).toBe(Math.ceil((whole.steps * fps) / hz));
      expect(check.play.mostStepsInAFrame).toBe(Math.ceil(hz / fps));
    }
  });

  it('proveFile gathers the proofs of one file and fails on any', () => {
    const rates = pictureRates().rates;
    const good = proveFile(rules, short, { rates, twice: true, ...stubs });
    expect(good.pass).toBe(true);
    expect(good.lines.length).toBe(2 + rates.length);
    expect(good.byRate.every((r: { equal: boolean }) => r.equal)).toBe(true);
    const bent: ReplayFile = structuredClone(short);
    bent.checkpoints[1]!.tick += 1;
    expect(proveFile(rules, bent, { rates, ...stubs }).pass).toBe(false);
  });
});

describe("the player's options (RunStart.options and the input options)", () => {
  /** The hand-made run again, to its end, with Reduce motion given at the start and Quick Chests changed in its Pause. */
  function withOptions(seed: number): ReplayFile {
    const start: RunStart = { ...firstRideStart(), options: { reduceMotion: true } };
    const run = rules.sim.createSim(start, seed, 'computer', stubModules(), { data: rules.data });
    const hz = rules.data.stepHz;
    const level = rules.data.level(start.level);
    const bound = (level.fights[level.fights.length - 1]!.atS * 2 + 60) * hz;
    for (let n = 0; run.state.run.end === null && n < bound; n++) {
      const inputs: InputBody[] = [];
      if (n % hz === 0) inputs.push({ type: 'steer', x: ((n * 37) % 2001) - 1000, y: ((n * 91) % 2001) - 1000 });
      if (n === 2 * hz) inputs.push({ type: 'pause' });
      // PICK (the contract's CONTRACT OPTIONS names the input and no moment for a test of it): the step after
      // the Pause, as from Settings, and the other of what stands.
      if (n === 2 * hz + 1) inputs.push({ type: 'options', quickChests: !optionOn(run.state, rules.data, 'quickChests') });
      if (n === 3 * hz) inputs.push({ type: 'resume' });
      run.step(inputs);
    }
    return run.replay() as ReplayFile;
  }

  it('a run with an option at the start and one changed inside it replays equal, and the file holds both', () => {
    const file = withOptions(7);
    expect(file.end).not.toBeNull();
    expect(file.start.options).toEqual({ reduceMotion: true });
    const changed = file.inputs.filter((i) => i.type === 'options');
    expect(changed.length).toBe(1);
    expect(changed[0]).toMatchObject({ type: 'options', quickChests: !optionOn(rules.sim.makeState(firstRideStart(), 7, 'computer', { data: rules.data }), rules.data, 'quickChests') });
    const check = checkFile(rules, file, stubs);
    expect(check.equal).toBe(true);
    expect(check.play.steps).toBe(file.steps);
    // Twice, and through the accumulator at every picture rate of the plan.
    expect(proveFile(rules, file, { rates: pictureRates().rates, twice: true, ...stubs }).pass).toBe(true);
    // The options are in the hash: the same inputs with no option given are another run.
    expect(file.steps).toBe(whole.steps);
    expect(playFile(rules, file, stubs).hash).not.toBe(playFile(rules, whole, stubs).hash);
  });

  it('the option taken out of the file, or out of the start, fails the check', () => {
    const file = withOptions(7);
    const noInput: ReplayFile = structuredClone(file);
    noInput.inputs = noInput.inputs.filter((i) => i.type !== 'options');
    expect(checkFile(rules, noInput, stubs).equal).toBe(false);
    const noStart: ReplayFile = structuredClone(file);
    delete noStart.start.options;
    expect(checkFile(rules, noStart, stubs).equal).toBe(false);
  });
});
