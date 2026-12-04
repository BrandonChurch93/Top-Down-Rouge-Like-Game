// S1 of work/PHASE-1-MAP.md, 3.8: a recorded run played again is equal at every checkpoint; the same run at
// each picture rate that game-plan/STORES.md, section 4, names ends the same; a replay made on another data
// set is refused by name. The modules are the stubs, with the stand-ins of doubles.ts for rewards.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { DATA_SET_HASH } from '../../../src/data/index';
import { REPLAY_FORMAT, ReplayDataSetError, ReplayFormatError, stubModules } from '../../../src/sim/contract/index';
import type { Modules, ReplayFile } from '../../../src/sim/contract/index';
import { checkReplay, createSim, playReplay, refuseReplay } from '../../../src/sim/loop/index';
import { data, ride, testModules, testSim, testStart, TEST_SEED } from './doubles';
import { rideLimit } from '../integration/limits';

rideLimit();

const ROOT = join(import.meta.dirname, '..', '..', '..');

/** The picture rates the plan names: the line of game-plan/STORES.md, section 4, that asks for the test. */
function pictureRates(): number[] {
  const lines = readFileSync(join(ROOT, 'game-plan', 'STORES.md'), 'utf8').split('\n');
  const line = lines.find((l) => l.includes('pictures a second') && l.includes('The simulation is apart from the drawing'));
  if (!line) throw new Error('game-plan/STORES.md no longer holds the line on the picture rates');
  const m = /plays right at ([\d, and]+) pictures a second/.exec(line);
  if (!m) throw new Error(`The line on the picture rates is not read: ${line}`);
  return [...m[1]!.matchAll(/\d+/g)].map((x) => Number(x[0]));
}

let file: ReplayFile;

beforeAll(() => {
  const sim = testSim();
  ride(sim);
  file = sim.replay();
});

describe('a recorded run', () => {
  it('is a whole run: it ends by Clear, with rewards opened, tools used, Pause, background and a freeze in it', () => {
    expect(file.format).toBe(REPLAY_FORMAT);
    expect(file.seed).toBe(TEST_SEED);
    expect(file.dataHash).toBe(DATA_SET_HASH);
    expect(file.start).toEqual(testStart());
    expect(file.capRow).toBe('computer');
    expect(file.end?.route).toBe('clear');
    const whys = new Set(file.checkpoints.map((c) => c.why));
    for (const why of ['rideStart', 'beforeHand', 'beforeChest', 'afterPick', 'afterCollect', 'afterTool', 'bossWarning', 'bossDeath', 'pause', 'background', 'livePlay', 'end'] as const) {
      expect(whys, why).toContain(why);
    }
    const kinds = new Set(file.inputs.map((i) => i.type));
    for (const kind of ['steer', 'pick', 'reroll', 'prompt', 'pause', 'resume', 'background', 'freeze', 'thaw', 'view'] as const) expect(kinds, kind).toContain(kind);
    // Every input holds the tick of the gate at which it was taken, in order.
    expect(file.inputs.every((input, i) => i === 0 || input.tick >= file.inputs[i - 1]!.tick)).toBe(true);
    expect(file.inputs[file.inputs.length - 1]!.tick).toBeLessThan(file.steps);
  });

  it('played again is equal at every checkpoint, and ends the same', () => {
    const check = checkReplay(file, testModules());
    expect(check.difference).toBeNull();
    expect(check.matched).toBe(file.checkpoints.length);
    expect(check.endEqual).toBe(true);
    expect(check.end).toEqual(file.end);
    expect(check.equal).toBe(true);
    // The whole state at the end is the same, not only the checkpoints.
    const again = playReplay(file, testModules());
    const first = playReplay(file, testModules());
    expect(again.hash()).toBe(first.hash());
    expect(again.state).toEqual(first.state);
    expect(again.replay()).toEqual(file);
  });

  it('is found unequal at the first checkpoint after a changed input, and at no checkpoint before it', () => {
    const changed: ReplayFile = structuredClone(file);
    const at = changed.inputs.findIndex((i) => i.type === 'steer' && i.tick > file.steps / 2);
    const input = changed.inputs[at]!;
    if (input.type !== 'steer') throw new Error('no steering input in the second half of the run');
    input.x = -input.x - 1;
    const check = checkReplay(changed, testModules());
    expect(check.equal).toBe(false);
    const first = file.checkpoints.findIndex((c) => c.gateTick > input.tick);
    expect(check.difference?.index).toBe(first);
    expect(check.matched).toBe(first);
    expect(check.difference?.recorded?.hash).not.toBe(check.difference?.played?.hash);
  });

  it('is found unequal when a checkpoint of the file is another, or one is missing, or the end is another', () => {
    const other: ReplayFile = structuredClone(file);
    const middle = Math.floor(other.checkpoints.length / 2);
    other.checkpoints[middle]!.hash = other.checkpoints[middle - 1]!.hash;
    expect(checkReplay(other, testModules()).difference?.index).toBe(middle);

    const short: ReplayFile = structuredClone(file);
    short.checkpoints.pop();
    const check = checkReplay(short, testModules());
    expect(check.equal).toBe(false);
    expect(check.difference?.recorded).toBeNull();

    const ending: ReplayFile = structuredClone(file);
    ending.end!.kills += 1;
    const ended = checkReplay(ending, testModules());
    expect(ended.difference).toBeNull();
    expect(ended.endEqual).toBe(false);
    expect(ended.equal).toBe(false);
  });

  it('played with other modules than it was made with is found unequal', () => {
    expect(checkReplay(file, stubModules()).equal).toBe(false);
  });
});

describe('the same run at each picture rate of game-plan/STORES.md, section 4', () => {
  const rates = pictureRates();

  it('reads the rates from the plan: one under the step rate, the step rate itself, one over it', () => {
    expect(new Set(rates).size).toBe(rates.length);
    expect(rates).toContain(data.stepHz);
    expect(rates.some((r) => r < data.stepHz)).toBe(true);
    expect(rates.some((r) => r > data.stepHz)).toBe(true);
  });

  it.each(rates)('at %i pictures a second it ends the same, equal at every checkpoint', (rate) => {
    const check = checkReplay(file, testModules(), { pictureRate: rate });
    expect(check.end).toEqual(file.end);
    expect(check.endEqual).toBe(true);
    expect(check.difference).toBeNull();
    expect(check.equal).toBe(true);
    expect(playReplay(file, testModules(), { pictureRate: rate }).hash()).toBe(playReplay(file, testModules()).hash());
  });
});

describe('a replay this build must not play', () => {
  /** Modules whose every init counts: a refused replay starts no run. */
  function counting(): { modules: Modules; inits: () => number } {
    let n = 0;
    const modules = stubModules();
    modules.rider = { ...modules.rider, init: () => { n += 1; } };
    return { modules, inits: () => n };
  }

  it('made on another data set is refused by name, before anything is played', () => {
    const other: ReplayFile = { ...file, dataHash: file.dataHash.split('').reverse().join('') };
    expect(other.dataHash).not.toBe(file.dataHash);
    const { modules, inits } = counting();
    let caught: unknown;
    try {
      checkReplay(other, modules);
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(ReplayDataSetError);
    const refusal = caught as ReplayDataSetError;
    expect(refusal.name).toBe('ReplayDataSetError');
    expect(refusal.replayHash).toBe(other.dataHash);
    expect(refusal.dataHash).toBe(DATA_SET_HASH);
    expect(refusal.message).toContain(other.dataHash);
    expect(refusal.message).toContain(DATA_SET_HASH);
    expect(inits()).toBe(0);
    expect(() => playReplay(other, modules)).toThrow(ReplayDataSetError);
    expect(() => refuseReplay(other)).toThrow(ReplayDataSetError);
  });

  it('is refused the same way when the data set here is another than the replay was made on', () => {
    const here = { ...data, hash: `${data.hash}-changed` };
    const { modules, inits } = counting();
    expect(() => checkReplay(file, modules, { data: here })).toThrow(ReplayDataSetError);
    expect(inits()).toBe(0);
  });

  it('holds the hash of the data set of src/data/MANIFEST.json', () => {
    const manifest = JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'MANIFEST.json'), 'utf8')) as { dataSetHash: string };
    expect(file.dataHash).toBe(manifest.dataSetHash);
    expect(createSim(testStart(), TEST_SEED, 'computer', stubModules()).state.meta.dataHash).toBe(manifest.dataSetHash);
  });

  it('of another file format is refused by name', () => {
    const other: ReplayFile = { ...file, format: REPLAY_FORMAT + 1 };
    expect(() => checkReplay(other, stubModules())).toThrow(ReplayFormatError);
  });

  it('with an input beyond its steps is not played', () => {
    const other: ReplayFile = structuredClone(file);
    other.inputs.push({ type: 'pause', tick: other.steps });
    expect(() => checkReplay(other, testModules())).toThrow(/beyond its/);
  });
});
