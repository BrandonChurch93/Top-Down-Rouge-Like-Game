// The committed replays recorded again (`node bots/run.mjs --record replays`, bots/record.ts), on a double of
// the loop: the run's length and its end are the test's own and no number of the game.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import type { CapRowName, ReplayFile, RunStart, SimData } from '../../src/sim/contract/index';
import { NO_APP_VIEW, barViewOf } from '../../bots/bar-view';
import { startWindow } from '../../bots/command';
import type { CommandIo, HudStrip, SimApi } from '../../bots/command';
import { readReplayLines, recordCommand as recordCommandOf } from '../../bots/record';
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
const SECOND = `- \`two-all-seed-1.json\`: level ${LEVEL_ID}, rider all, seed 1, data old, build old, 9 steps, ends in death at tick 9. It proves: a defeat plays again.`;

describe('the committed replays recorded again', () => {
  it('reads the replays\' lines of a README and nothing else', () => {
    expect(readReplayLines(`${HEAD}\n${FIRST}\n${SECOND}\n- a line of another kind\n`)).toEqual([
      { file: 'one-none-seed-0.json', level: LEVEL_ID, rider: 'none', seed: 0, route: '', proves: 'a run that ends in a win plays again.' },
      { file: 'two-all-seed-1.json', level: LEVEL_ID, rider: 'all', seed: 1, route: 'death', proves: 'a defeat plays again.' },
    ]);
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
