// `tools/replay.mjs --fps` with a list of picture rates (game-plan/STORES.md, section 4: "the same recorded
// run, played at the three speeds, ends with the same result"; machine check M4): the list read by name,
// and one hand-made replay of the stub modules played at every rate the plan names.
// Every expected number is read from the plan, from the data or from the run itself.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { openRules, pictureRates } from '../../tools/lib/replay-run.mjs';
import { proveFile, ratesOf } from '../../tools/replay.mjs';
import { firstRideStart, stubModules } from '../../src/sim/contract/index';
import type { InputBody, ReplayFile } from '../../src/sim/contract/index';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests read files of the tree (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 for such a
 * test, none on the runner's own limit; the gate's red of Dec 6, 2026, 7:46 PM MT on walk-holds.test.ts,
 * 10,943 ms in the whole run and 1,540 ms alone).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

type Rules = Awaited<ReturnType<typeof openRules>>;
let rules: Rules;
const planRates = pictureRates().rates as number[];

beforeAll(async () => {
  rules = await openRules();
});
afterAll(async () => {
  await rules.close();
});

describe('the picture rates --fps names', () => {
  it('takes one number or several with commas between, each once', () => {
    const [first, second] = planRates as [number, number];
    expect(ratesOf(String(first))).toEqual([first]);
    expect(ratesOf(first)).toEqual([first]);
    expect(ratesOf(planRates.join(','))).toEqual(planRates);
    expect(ratesOf(` ${first} , ${second},${first}`)).toEqual([first, second]);
  });

  it('refuses what is no rate, by name', () => {
    for (const bad of ['', 'fast', '0', '-1', `${planRates[0]},`, `${planRates[0]},,${planRates[1]}`, true, undefined, 'Infinity']) {
      expect(() => ratesOf(bad), String(bad)).toThrow(/--fps is a number above 0/);
    }
  });
});

describe('one replay at every rate of the plan', () => {
  it('ends with the same hash at each, the plain play\'s', () => {
    // A run of the stubs with steering, a Pause and a Resume, some seconds long: long enough that the
    // slowest rate takes more than one step in a picture and the fastest draws pictures with no step.
    const hz = rules.data.stepHz;
    const slowest = Math.min(...planRates);
    const fastest = Math.max(...planRates);
    expect(slowest).toBeLessThan(hz);
    expect(fastest).toBeGreaterThan(hz);
    const run = rules.sim.createSim(firstRideStart(), planRates.length, 'computer', stubModules(), { data: rules.data });
    const steps = planRates.length * hz;
    for (let n = 0; n < steps; n += 1) {
      const inputs: InputBody[] = [];
      if (n % hz === 0) inputs.push({ type: 'steer', x: ((n * 37) % 2001) - 1000, y: ((n * 91) % 2001) - 1000 });
      if (n === hz) inputs.push({ type: 'pause' });
      if (n === hz + slowest) inputs.push({ type: 'resume' });
      run.step(inputs);
    }
    const replay = run.replay() as ReplayFile;
    const proof = proveFile(rules, replay, { rates: ratesOf(planRates.join(',')), twice: true, modules: () => stubModules() });
    expect(proof.pass).toBe(true);
    expect(proof.byRate.map((r: { fps: number }) => r.fps)).toEqual(planRates);
    for (const rate of proof.byRate as { fps: number; frames: number; mostStepsInAFrame: number; hash: string; equal: boolean }[]) {
      expect(rate.equal, `${rate.fps} pictures a second`).toBe(true);
      expect(rate.hash).toBe(proof.hash);
      expect(rate.frames).toBe(Math.ceil((steps * rate.fps) / hz));
    }
    const of = (fps: number): { frames: number; mostStepsInAFrame: number } => proof.byRate.find((r: { fps: number }) => r.fps === fps)!;
    expect(of(slowest).mostStepsInAFrame).toBeGreaterThan(1);
    expect(of(fastest).frames).toBeGreaterThan(steps);
  });
});
