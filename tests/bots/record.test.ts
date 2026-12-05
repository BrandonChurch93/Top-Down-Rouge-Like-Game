// The committed replays recorded again (`node bots/run.mjs --record replays`, bots/record.ts), on a double of
// the loop: the run's length and its end are the test's own and no number of the game.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import type { CapRowName, InputBody, ReplayFile, RunStart, SimData } from '../../src/sim/contract/index';
import { NO_APP_VIEW, barViewOf } from '../../bots/bar-view';
import { startWindow } from '../../bots/command';
import type { CommandIo, HudStrip, SimApi } from '../../bots/command';
import { askedWords, pauseTicks, readReplayLines, scriptedSim, recordCommand as recordCommandOf } from '../../bots/record';
import { DoubleSim, appRule } from './doubles';
import type { DoubleScript } from './doubles';
import { LEVEL_ID, data, read } from './files';
import { LOOP_MS } from './limits';

const FOLDER = 'replays';
/** The app's strip, as bots/run.mjs hands it: every recording of this file rides with it (a ride without it throws). */
const strip = appRule();
/** The recording with the app's strip. */
const recordCommand = (folder: string, sim: SimApi, io: CommandIo, buildCommit = '', rules = '') => recordCommandOf(folder, sim, io, buildCommit, rules, strip);
const LENGTH = data.stepHz;
const script = (route: DoubleScript['route']): DoubleScript => ({ ticks: LENGTH, route });
const api = (routeOf: (seed: number) => DoubleScript['route'], starts: RunStart[] = []): SimApi => ({
  buildData: simIndex.buildData, buildModules: simIndex.buildModules, viewOf: simIndex.viewOf, EVENT_TYPES: simIndex.EVENT_TYPES,
  stubModules: simIndex.stubModules, MODULE_NAMES: simIndex.MODULE_NAMES,
  createSim: (start: RunStart, seed: number, capRow: CapRowName, _modules, options?: { data?: SimData }) => {
    starts.push(start);
    return new DoubleSim(start, seed, capRow, script(routeOf(seed)), options?.data);
  },
});
const io = (readme: string) => {
  const written = new Map<string, string>();
  const made: CommandIo = { read: (file) => (file === `${FOLDER}/README.md` ? readme : read(file)), write: (file, text) => void written.set(file, text) };
  return { made, written };
};

const HEAD = '# The committed replays\n\nWords that stay.\n';
const FIRST = `- \`one-none-seed-0.json\`: level ${LEVEL_ID}, rider none, seed 0. It proves: a run that ends in a win plays again.`;
/** A longer made-up run for the pauses: whole seconds of the double, the test's own and no number of the game. */
const hz = data.stepHz;
const LONG = LENGTH * 6;
const PAUSES = [{ atS: 1, forS: 1 }, { atS: 3, forS: 2 }];
const RISES = 1;
const PROMPT_S = 2;
/** The world tick of the made-up run at which the double writes the rises. */
const ROSE_AT = LENGTH * 2;
const CAP: CapRowName = 'computer';
/** Runs of LONG ticks that end in a defeat after `rises` rises (the double writes the count the rider module would). */
const longApi = (starts: RunStart[] = [], rises = RISES): SimApi => ({
  ...api(() => 'death'),
  createSim: (start: RunStart, seed: number, capRow: CapRowName, _modules, options?: { data?: SimData }) => {
    starts.push(start);
    return new DoubleSim(start, seed, capRow, { ticks: seed === 0 ? LENGTH : LONG, route: seed === 0 ? 'clear' : 'death', each: (state) => { if (start.purchases.revive && state.clock.tick === ROSE_AT) state.stats.rises = rises; } }, options?.data);
  },
});
const ASKED = `, the Revive bought, the Revive prompt read for ${PROMPT_S} s, the stick let go after the rise, pausing ${PAUSES.map((p) => `at ${p.atS} s for ${p.forS} s`).join(' and ')}`;
const THIRD_PROVES = 'a Pause, the Revive prompt, the rise and the Defeat after it.';
const THIRD = `- \`three-none-seed-2.json\`: level ${LEVEL_ID}, rider none, seed 2${ASKED}. It proves: ${THIRD_PROVES}`;
const SECOND = `- \`two-all-seed-1.json\`: level ${LEVEL_ID}, rider all, seed 1, data old, build old, 9 steps, ends in death at tick 9. It proves: a defeat plays again.`;

describe('the committed replays recorded again', () => {
  it('reads the replays\' lines of a README and nothing else', () => {
    expect(readReplayLines(`${HEAD}\n${FIRST}\n${SECOND}\n- a line of another kind\n`)).toEqual([
      { file: 'one-none-seed-0.json', level: LEVEL_ID, rider: 'none', seed: 0, revive: false, promptS: null, letGo: false, pauses: [], rises: null, route: '', proves: 'a run that ends in a win plays again.' },
      { file: 'two-all-seed-1.json', level: LEVEL_ID, rider: 'all', seed: 1, revive: false, promptS: null, letGo: false, pauses: [], rises: null, route: 'death', proves: 'a defeat plays again.' },
    ]);
  }, LOOP_MS);

  it('reads what a line asks more after its seed: the Revive bought and its pauses, and not from a person\'s words', () => {
    const [line] = readReplayLines(`${THIRD}\n`);
    expect(line).toEqual({ file: 'three-none-seed-2.json', level: LEVEL_ID, rider: 'none', seed: 2, revive: true, promptS: PROMPT_S, letGo: true, pauses: PAUSES, rises: null, route: '', proves: THIRD_PROVES });
    expect(askedWords(line!)).toBe(ASKED);
    expect(askedWords(readReplayLines(FIRST)[0]!)).toBe('');
    // The words after "It proves:" ask nothing, whatever they say.
    const [person] = readReplayLines(`${FIRST} As ${ASKED.slice(2)}, 3 rises, ends in death at tick 9.`);
    expect([person!.revive, person!.promptS, person!.letGo, person!.pauses, person!.rises, person!.route]).toEqual([false, null, false, [], null, '']);
  }, LOOP_MS);

  it('records a line with the Revive bought and two pauses: the purchase alone in the start, each Pause opened and left as asked', () => {
    const { made, written } = io(`${HEAD}\n${FIRST}\n${THIRD}\n`);
    const starts: RunStart[] = [];
    const result = recordCommand(FOLDER, longApi(starts), made, 'abc');
    expect(result.failures).toEqual([]);
    // The rider none's own start, and the single purchase Revive beside it: nothing else moves.
    expect(starts[0]!.purchases.revive).toBe(false);
    expect(starts[1]).toEqual({ ...starts[0]!, purchases: { ...starts[0]!.purchases, revive: true } });
    const replay = JSON.parse(written.get(`${FOLDER}/three-none-seed-2.json`)!) as ReplayFile;
    const opened = replay.inputs.filter((input) => input.type === 'pause');
    const left = replay.inputs.filter((input) => input.type === 'resume');
    expect(opened.length).toBe(PAUSES.length);
    expect(left.length).toBe(PAUSES.length);
    let stood = 0;
    PAUSES.forEach((pause, i) => {
      // On the double a call is a world tick but under Pause: the Pause opens on the call of its world tick.
      expect(opened[i]!.tick).toBe(pause.atS * hz + stood);
      expect(left[i]!.tick - opened[i]!.tick).toBe(pause.forS * hz);
      stood += pause.forS * hz;
    });
    // The run is as long as without a Pause, and the calls under Pause are counted beside it.
    expect(replay.end!.tick).toBe(LONG);
    expect(replay.steps).toBe(LONG + stood);
    const plain = JSON.parse(written.get(`${FOLDER}/one-none-seed-0.json`)!) as ReplayFile;
    expect(plain.inputs.filter((input) => input.type === 'pause' || input.type === 'resume')).toEqual([]);
    // The stick let go: the rider of the double steers on every call; from the first call after the rise one steer at rest goes in and none after it.
    const steers = replay.inputs.filter((input) => input.type === 'steer');
    const last = steers[steers.length - 1]!;
    expect([last.type === 'steer' && last.x, last.type === 'steer' && last.y]).toEqual([0, 0]);
    expect(steers.filter((input) => input.type === 'steer' && input.x === 0 && input.y === 0).length).toBe(1);
    // The rise is written on the world tick ROSE_AT, in the call after it; the pauses stood before it add their calls.
    expect(last.tick).toBe(ROSE_AT + 1 + PAUSES.filter((p) => p.atS * hz <= ROSE_AT).reduce((a, p) => a + p.forS * hz, 0));
    expect(plain.inputs.some((input) => input.type === 'steer' && input.x === 0 && input.y === 0)).toBe(false);
    // The line is written anew with what it asked and with the rises of the run, and reads the same again.
    const readme = written.get(`${FOLDER}/README.md`)!;
    const said = readme.split('\n').find((l) => l.includes('`three-none-seed-2.json`'))!;
    expect(said).toContain(`seed 2${ASKED}, data ${replay.dataHash}, build abc, ${replay.steps} steps`);
    expect(said).toContain(`checkpoints, ${RISES} ${RISES === 1 ? 'rise' : 'rises'}, ends in death at tick ${LONG}`);
    const again = readReplayLines(readme).find((l) => l.file === 'three-none-seed-2.json')!;
    expect([again.revive, again.promptS, again.letGo, again.pauses, again.rises, again.route, again.proves]).toEqual([true, PROMPT_S, true, PAUSES, RISES, 'death', THIRD_PROVES]);
    expect(readme.split('\n').find((l) => l.includes('`one-none-seed-0.json`'))).not.toContain('rise');
    expect(recordCommand(FOLDER, longApi(), io(readme).made, 'abd').failures).toEqual([]);
  }, LOOP_MS);

  it('fails when the rider now rises another count than its line said, and when the run ends before a pause', () => {
    const { made, written } = io(`${HEAD}\n${THIRD}\n`);
    expect(recordCommand(FOLDER, longApi(), made).failures).toEqual([]);
    const readme = written.get(`${FOLDER}/README.md`)!;
    const other = recordCommand(FOLDER, longApi([], RISES + 1), io(readme).made);
    expect(other.failures.length).toBe(1);
    expect(other.failures[0]).toContain(`now rose ${RISES + 1} times where its line said ${RISES}`);
    // The run of the short double ends before the second pause's second.
    const short = recordCommand(FOLDER, api(() => 'death'), io(`${HEAD}\n${THIRD}\n`).made);
    expect(short.failures.length).toBe(1);
    expect(short.failures[0]).toContain(`ended before ${PAUSES.filter((p) => p.atS * hz >= LENGTH).length} of its ${PAUSES.length} pauses`);
  }, LOOP_MS);

  it('refuses a pause that is no whole count of ticks, stands no call, or is out of order', () => {
    expect(pauseTicks(PAUSES, hz)).toEqual(PAUSES.map((p) => ({ atTick: p.atS * hz, calls: p.forS * hz })));
    expect(() => pauseTicks([{ atS: 1 / (hz + 1), forS: 1 }], hz)).toThrow(/no whole count of ticks/);
    expect(() => pauseTicks([{ atS: 1, forS: 0 }], hz)).toThrow(/stands no call/);
    expect(() => pauseTicks([...PAUSES].reverse(), hz)).toThrow(/does not come after/);
    const line = `- \`four-none-seed-2.json\`: level ${LEVEL_ID}, rider none, seed 2${askedWords({ revive: false, promptS: null, letGo: false, pauses: [...PAUSES].reverse() })}. It proves: nothing.`;
    const result = recordCommand(FOLDER, longApi(), io(`${HEAD}\n${line}\n`).made);
    expect(result.failures.length).toBe(1);
    expect(result.failures[0]).toContain('does not come after');
  }, LOOP_MS);

  it('refuses a line that lets the stick go after a rise and buys no Revive', () => {
    const line = `- \`five-none-seed-2.json\`: level ${LEVEL_ID}, rider none, seed 2${askedWords({ revive: false, promptS: null, letGo: true, pauses: [] })}. It proves: nothing.`;
    const result = recordCommand(FOLDER, longApi(), io(`${HEAD}\n${line}\n`).made);
    expect(result.failures.length).toBe(1);
    expect(result.failures[0]).toContain('without the Revive there is no rise');
    const read = `- \`six-none-seed-2.json\`: level ${LEVEL_ID}, rider none, seed 2${askedWords({ revive: false, promptS: PROMPT_S, letGo: false, pauses: [] })}. It proves: nothing.`;
    expect(recordCommand(FOLDER, longApi(), io(`${HEAD}\n${read}\n`).made).failures[0]).toContain('without the Revive there is no rise');
    const part = `- \`seven-none-seed-2.json\`: level ${LEVEL_ID}, rider none, seed 2${askedWords({ revive: true, promptS: 1 / (hz + 1), letGo: false, pauses: [] })}. It proves: nothing.`;
    expect(recordCommand(FOLDER, longApi(), io(`${HEAD}\n${part}\n`).made).failures[0]).toContain('no whole count of calls');
  }, LOOP_MS);

  it('the pausing run touches nothing else: the rider\'s other inputs pass, and a Pause waits for an open hand to close', () => {
    const start = simIndex.firstRideStart(data);
    const double = new DoubleSim(start, 0, CAP, { ticks: LONG, route: 'clear' }, data);
    const run = scriptedSim(double, { pauses: [{ atTick: 0, calls: hz }], letGo: false, promptCalls: 0 });
    // An overlay stands: the Pause is held back, and the rider's inputs pass as they are.
    double.state.run.overlay = { kind: 'revive' } as never;
    run.step([{ type: 'steer', x: 1, y: 0 }]);
    expect(run.made()).toBe(0);
    expect(double.inputs.map((input) => input.type)).toEqual(['steer']);
    double.state.run.overlay = null;
    run.step([{ type: 'steer', x: 0, y: 1 }]);
    expect(run.made()).toBe(1);
    expect(double.inputs.map((input) => input.type)).toEqual(['steer', 'steer', 'pause']);
    // Under the Pause the rider's `resume` is held back to the call the Pause has stood, and passes on it.
    for (let call = 1; call < hz; call++) run.step([{ type: 'resume' }]);
    expect(double.state.run.pause).not.toBeNull();
    run.step([{ type: 'resume' }]);
    expect(double.state.run.pause).toBeNull();
    expect(double.inputs.filter((input) => input.type === 'resume').length).toBe(1);
    // The stick let go: nothing changes before a rise; after it one steer at rest goes in, the rider's steering is held back and his other inputs pass.
    const still = new DoubleSim(start, 0, CAP, { ticks: LONG, route: 'death' }, data);
    const rest = scriptedSim(still, { pauses: [], letGo: true, promptCalls: 0 });
    rest.step([{ type: 'steer', x: 1, y: 0 }]);
    still.state.stats.rises = RISES;
    rest.step([{ type: 'steer', x: 0, y: 1 }, { type: 'skip' }]);
    rest.step([{ type: 'steer', x: 1, y: 1 }]);
    expect(still.inputs.map((input) => (input.type === 'steer' ? [input.x, input.y] : input.type))).toEqual([[1, 0], [0, 0], 'skip']);
    expect(still.state.rider.steer).toEqual({ x: 0, y: 0 });
    // The Revive prompt read: the rider's answer is held back for the calls asked from the first call that finds the prompt, and passes on the next; another prompt's answer is never held.
    const prompted = new DoubleSim(start, 0, CAP, { ticks: LONG, route: 'death' }, data);
    const reader = scriptedSim(prompted, { pauses: [], letGo: false, promptCalls: hz });
    const rise: InputBody = { type: 'prompt', prompt: 'revive', rise: true };
    reader.step([rise, { type: 'prompt', prompt: 'chestCollect' }]);
    prompted.state.run.overlay = { kind: 'revive' } as never;
    for (let call = 0; call < hz; call++) reader.step([rise]);
    expect(prompted.inputs.map((input) => input.type === 'prompt' && input.prompt)).toEqual(['revive', 'chestCollect']);
    reader.step([rise]);
    expect(prompted.inputs.filter((input) => input.type === 'prompt' && input.prompt === 'revive').map((input) => input.tick)).toEqual([0, hz + 1]);
  }, LOOP_MS);

  it('plays each line\'s run, writes its file and its line anew, and keeps the other words', () => {
    const { made, written } = io(`${HEAD}\n${FIRST}\n${SECOND}\n`);
    const starts: RunStart[] = [];
    const result = recordCommand(FOLDER, api((seed) => (seed === 0 ? 'clear' : 'death'), starts), made, 'abc', 'The rules line.');
    expect(result.failures).toEqual([]);
    expect(result.runs).toBe(2);
    // Each run starts in the riders' window, as the table's runs do: the app's view of it under the level's first bar.
    expect(starts[0]!.view).toEqual(barViewOf(strip.bar, data, LEVEL_ID, startWindow(simIndex, made, data, strip).viewOfKind).start);
    expect(starts.map((s) => s.modelWay)).toEqual([false, false]);
    const readme = written.get(`${FOLDER}/README.md`)!;
    expect(readme.startsWith(HEAD)).toBe(true);
    const lines = readReplayLines(readme);
    expect(lines.map((l) => [l.file, l.rider, l.seed, l.route, l.proves])).toEqual([
      ['one-none-seed-0.json', 'none', 0, 'clear', 'a run that ends in a win plays again.'],
      ['two-all-seed-1.json', 'all', 1, 'death', 'a defeat plays again.'],
    ]);
    for (const line of lines) {
      const text = written.get(`${FOLDER}/${line.file}`)!;
      const replay = JSON.parse(text) as ReplayFile;
      expect(replay.seed).toBe(line.seed);
      expect(replay.start.level).toBe(LEVEL_ID);
      expect(replay.end!.route).toBe(line.route);
      const said = readme.split('\n').find((l) => l.includes(`\`${line.file}\``))!;
      expect(said).toContain(`data ${replay.dataHash}, build abc, ${replay.steps} steps`);
      expect(said).toContain(`ends in ${replay.end!.route} at tick ${replay.end!.tick}`);
    }
    expect(readme).toContain(`Last recorded: build abc, data ${data.hash}`);
    expect(readme).toContain('The rules line.');
    // Recorded again from what it wrote, the README keeps one line of each kind.
    const again = recordCommand(FOLDER, api((seed) => (seed === 0 ? 'clear' : 'death')), io(readme).made, 'abd');
    expect(again.failures).toEqual([]);
  }, LOOP_MS);

  it('fails, with the file written, when a run now ends another way than its line said', () => {
    const { made, written } = io(`${HEAD}\n${SECOND}\n`);
    const result = recordCommand(FOLDER, api(() => 'clear'), made);
    expect(result.failures.length).toBe(1);
    expect(result.failures[0]).toContain('now ends in clear where its line said death');
    expect(written.has(`${FOLDER}/two-all-seed-1.json`)).toBe(true);
  }, LOOP_MS);

  it('refuses a README that names no replay', () => {
    expect(() => recordCommand(FOLDER, api(() => 'clear'), io(HEAD).made)).toThrow(/names no replay/);
  }, LOOP_MS);

  it('refuses to record without the app\'s view: a strip of the share alone, or none, plays no run', () => {
    const starts: RunStart[] = [];
    const sims = api(() => 'clear', starts);
    const text = `${HEAD}\n${FIRST}\n`;
    expect(() => recordCommandOf(FOLDER, sims, io(text).made, '', '', { shareOf: strip.shareOf, from: 'a bare strip' } as HudStrip)).toThrow(NO_APP_VIEW);
    expect(() => recordCommandOf(FOLDER, sims, io(text).made, '', '', undefined as unknown as HudStrip)).toThrow(NO_APP_VIEW);
    expect(starts).toEqual([]);
  }, LOOP_MS);
});
