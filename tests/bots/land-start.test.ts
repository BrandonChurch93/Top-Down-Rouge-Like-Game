// The start of the rider expected, wherever the riders make it (row O2419 of work/OWED.md: "bots/levels-ride.ts
// and bots/record.ts hand the rider expected the gold his land is come to with ... with a test that the start of
// every stored ride that stands is equal before and after"; the lead's finding on tools/lib/judged-ride.mjs l.74,
// Dec 10, 2026, 1:53 AM MT: a start made with no gold "rides every land with no rank and no Revive"). Every
// expected number is read from the model's files or from the data; the rides are made up (doubles of the loop).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import { levelId, parseLevelId, viewOf } from '../../src/sim/contract/index';
import type { CapRowName, LevelId, ReplayFile, RunStart, SimData } from '../../src/sim/contract/index';
import type { CommandIo, SimApi } from '../../bots/command';
import { TEST_RIDER, expectedLandsNote, levelRide, levelsSetup, planRiderOf, rideWindows } from '../../bots/levels-ride';
import type { LevelsRider } from '../../bots/levels-ride';
import { CORRECTED_OUTPUT_FILE, MODEL_FILE, RIDER_NAMES, readBuyOrder, readLandArrival, readModelCampaign, readModelSeeds } from '../../bots/plan';
import type { RiderName } from '../../bots/plan';
import { readReplayLines, recordCommand } from '../../bots/record';
import { expectedGoldOf, ownsRevive, riderStart, riderStartOfLand } from '../../bots/riders';
import { NOT_THE_PLANS_EXPECTED, show } from '../../bots/table';
import { DoubleSim, appRule } from './doubles';
import { ROOT, correctedOutputText, data, modelText, read } from './files';
import { LOOP_MS, PACK_MS } from './limits';

const LANDS = data.tables.levels.map((l) => l.number);
const FIRST_LAND = LANDS[0]!;
const LATER = LANDS.slice(1);
const order = readBuyOrder(modelText).value;
const row = (land: number) => readModelCampaign(correctedOutputText, CORRECTED_OUTPUT_FILE, land);
const arrival = (land: number) => readLandArrival(correctedOutputText, CORRECTED_OUTPUT_FILE, LANDS, land);
const levelsOf = (land: number): LevelId[] => data.tables.levels.find((l) => l.number === land)!.levels.map((l) => levelId({ land, level: l.level }));
const countOf = (ranks: Record<string, number>): number => Object.values(ranks).reduce((a, n) => a + n, 0);
const seedFrom = readModelSeeds(read(MODEL_FILE)).value.from;
const rule = appRule();
const view = viewOf(1, data);

/** The api of the rules with a double for the loop (a second of the double, the test's own), and the starts its sims were made with. */
const spied = () => {
  const starts: RunStart[] = [];
  const api: SimApi = {
    buildData: simIndex.buildData, buildModules: simIndex.buildModules, viewOf: simIndex.viewOf, EVENT_TYPES: simIndex.EVENT_TYPES,
    stubModules: simIndex.stubModules, MODULE_NAMES: simIndex.MODULE_NAMES,
    createSim: (start: RunStart, seed: number, capRow: CapRowName, _modules: unknown, options?: { data?: SimData }) => {
      starts.push(structuredClone(start));
      return new DoubleSim(start, seed, capRow, { ticks: data.stepHz, route: 'clear' }, options?.data);
    },
  } as SimApi;
  return { starts, api };
};
/** The start the plan's files give the rider expected at a level, with the view the ride made it with. */
const planned = (level: LevelId, at: RunStart): RunStart => {
  const a = arrival(parseLevelId(level).land);
  return riderStart('expected', { level, view: at.view, modelWay: false, data, ...(a.after === null ? {} : { banked: a.banked, buyOrder: order, rodeBefore: true }) });
};

describe('the gold of a land, read once for every command of the riders', () => {
  it('is nothing at the first land, and at each land after it the gold of the model\'s arrival with the model\'s buy order', () => {
    expect(expectedGoldOf(correctedOutputText, modelText, data, FIRST_LAND)).toEqual({ arrival: arrival(FIRST_LAND), gold: {} });
    expect(LATER.length).toBeGreaterThan(0);
    for (const land of LATER) {
      expect(expectedGoldOf(correctedOutputText, modelText, data, land)).toEqual({ arrival: arrival(land), gold: { banked: arrival(land).banked, buyOrder: order, rodeBefore: true } });
    }
  }, PACK_MS);

  it('starts the rider expected with it, from the plan\'s files alone, and reads no file for another rider', () => {
    for (const land of LANDS) {
      const level = levelsOf(land)[0]!;
      const start = riderStartOfLand('expected', { level, view, modelWay: false, data }, read);
      expect(start, `land ${land}`).toEqual(planned(level, start));
      expect(countOf(start.permanentRanks), `land ${land}`).toBe(row(land).value.ranksOnArrival);
      expect(start.purchases.revive, `land ${land}`).toBe(ownsRevive(arrival(land).banked, data));
      expect(start.firstRun, `land ${land}`).toBe(land === FIRST_LAND);
      for (const rider of RIDER_NAMES.filter((r) => r !== 'expected')) {
        const none = (file: string): string => { throw new Error(`the rider ${rider} reads ${file}`); };
        expect(riderStartOfLand(rider, { level, view, modelWay: false, data }, none)).toEqual(riderStart(rider, { level, view, modelWay: false, data }));
      }
    }
    // The fault of the row: past the first land the start with no gold is another start, of no rank.
    for (const land of LATER) {
      const level = levelsOf(land)[0]!;
      expect(countOf(riderStart('expected', { level, view, modelWay: false, data }).permanentRanks)).toBe(0);
      expect(riderStartOfLand('expected', { level, view, modelWay: false, data }, read)).not.toEqual(riderStart('expected', { level, view, modelWay: false, data }));
    }
  }, PACK_MS);
});

describe('the ride of the levels (bots/levels-ride.ts)', () => {
  const window = rideWindows(simIndex as unknown as SimApi, { read }, data, rule)[0]!;
  const startOf = (rider: LevelsRider, level: LevelId, io: Pick<CommandIo, 'read'> = { read }): RunStart => {
    const { starts, api } = spied();
    const ride = levelRide(levelsSetup(api, io, rider, undefined, '', rule), level, window, seedFrom);
    expect(ride.thrown).toBeNull();
    expect(starts.length).toBe(1);
    return starts[0]!;
  };

  it('starts the rider expected, at every land past the first, with the ranks of the model\'s arrival, on a save that rode before', () => {
    for (const land of LATER) {
      for (const level of [levelsOf(land)[0]!, levelsOf(land)[1]!]) {
        const start = startOf('expected', level);
        expect(start, level).toEqual(planned(level, start));
        expect(countOf(start.permanentRanks), level).toBe(row(land).value.ranksOnArrival);
        expect(start.firstRun, level).toBe(false);
        expect(start.purchases.revive, level).toBe(ownsRevive(arrival(land).banked, data));
      }
    }
  }, LOOP_MS);

  it('starts him on a new save in the first land, and every other rider at every land, as before', () => {
    const firstLevel = levelsOf(FIRST_LAND)[0]!;
    const fresh = startOf('expected', firstLevel);
    expect(fresh).toEqual(riderStart('expected', { level: firstLevel, view: fresh.view, modelWay: false, data }));
    expect([countOf(fresh.permanentRanks), fresh.firstRun]).toEqual([0, true]);
    const others: LevelsRider[] = [...RIDER_NAMES.filter((r) => r !== 'expected'), TEST_RIDER];
    for (const land of [FIRST_LAND, LATER[0]!, LATER[LATER.length - 1]!]) {
      const level = levelsOf(land)[0]!;
      for (const rider of others) {
        const start = startOf(rider, level);
        const before = riderStart(planRiderOf(rider), { level, view: start.view, modelWay: false, data });
        expect(start, `${rider} ${level}`).toEqual(rider === TEST_RIDER ? { ...before, keptAlive: true } : before);
      }
    }
  }, LOOP_MS);

  it('reads the model\'s campaign only for the rider expected', () => {
    const level = levelsOf(LATER[0]!)[0]!;
    const without = { read: (file: string): string => { if (file === CORRECTED_OUTPUT_FILE) throw new Error('the campaign table is read'); return read(file); } };
    expect(() => startOf(TEST_RIDER, level, without)).not.toThrow();
    expect(() => levelsSetup(spied().api, without, 'expected', undefined, '', rule)).toThrow(/the campaign table is read/);
  }, LOOP_MS);

  it('says in its table\'s head with what gold each land ridden is come to, and where he is not the plan\'s', () => {
    const land = LATER[0]!;
    const a = arrival(land);
    const note = expectedLandsNote('expected', [levelsOf(FIRST_LAND)[0]!, levelsOf(land)[0]!, levelsOf(land)[1]!], data, { read });
    expect(note).toContain(`land ${land} with ${show(a.banked)} gold banked`);
    expect(note).toContain(`${a.file} l.${a.line}`);
    expect(note).toContain(`${row(land).value.ranksOnArrival} ranks`);
    expect(note).toContain(NOT_THE_PLANS_EXPECTED);
    expect(note).toContain(levelsOf(land)[1]!);
    // The first level of a land alone is ridden as the plan means him; no other rider's table holds the note.
    expect(expectedLandsNote('expected', [levelsOf(land)[0]!], data, { read })).not.toContain(NOT_THE_PLANS_EXPECTED);
    expect(expectedLandsNote('expected', [levelsOf(FIRST_LAND)[0]!], data, { read })).toBe('');
    expect(expectedLandsNote(TEST_RIDER, [levelsOf(land)[1]!], data, { read })).toBe('');
  }, PACK_MS);
});

const FOLDER = 'replays';
const HEAD = '# The committed replays\n\nWords that stay.\n';
/** The starts the recording makes for a README of one line, on a double of the loop. */
const recorded = (line: string): RunStart[] => {
  const { starts, api } = spied();
  const io: CommandIo = { read: (file) => (file === `${FOLDER}/README.md` ? `${HEAD}\n${line}\n` : read(file)), write: () => undefined };
  recordCommand(FOLDER, api, io, '', '', rule);
  return starts;
};
const lineOf = (name: string, level: LevelId, rider: RiderName): string => `- \`${name}\`: level ${level}, rider ${rider}, seed ${seedFrom}. It proves: the start of a made-up line.`;

describe('the recording (bots/record.ts)', () => {
  it('starts the rider expected of a land past the first with the ranks of the model\'s arrival, and of the first land on a new save', () => {
    for (const land of [LATER[0]!, LATER[LATER.length - 1]!]) {
      const level = levelsOf(land)[0]!;
      const starts = recorded(lineOf('made-up-expected.json', level, 'expected'));
      expect(starts.length).toBeGreaterThan(0);
      for (const start of starts) {
        expect(start, level).toEqual(planned(level, start));
        expect(countOf(start.permanentRanks), level).toBe(row(land).value.ranksOnArrival);
        expect(start.firstRun, level).toBe(false);
      }
    }
    const firstLevel = levelsOf(FIRST_LAND)[0]!;
    for (const start of recorded(lineOf('made-up-first.json', firstLevel, 'expected'))) {
      expect(start).toEqual(riderStart('expected', { level: firstLevel, view: start.view, modelWay: false, data }));
    }
  }, LOOP_MS);

  it('starts every other rider of a land past the first as before', () => {
    const level = levelsOf(LATER[0]!)[0]!;
    for (const rider of RIDER_NAMES.filter((r) => r !== 'expected')) {
      const starts = recorded(lineOf('made-up-other.json', level, rider));
      expect(starts.length).toBeGreaterThan(0);
      for (const start of starts) expect(start, rider).toEqual(riderStart(rider, { level, view: start.view, modelWay: false, data }));
    }
  }, LOOP_MS);
});

// The stored rides that stand (replays/README.md): the start the recording makes for each line today is the
// start its stored file was made with, whole (the level, the ranks, the purchases, the loan, the view the app
// tells). "Before" is the file as it stands; "after" is the command on this tree.
describe('the stored rides that stand', () => {
  const folder = path.join(ROOT, FOLDER);
  const readme = fs.readFileSync(path.join(folder, 'README.md'), 'utf8');
  const lines = readme.split('\n').filter((l) => readReplayLines(l).length === 1);

  it('are every replay of the folder, one line each', () => {
    const names = fs.readdirSync(folder).filter((n) => n.endsWith('.json')).sort();
    expect(names.length).toBeGreaterThan(0);
    expect(lines.map((l) => readReplayLines(l)[0]!.file).sort()).toEqual(names);
  }, PACK_MS);

  it.each(lines.map((l) => [readReplayLines(l)[0]!.file, l] as const))('%s: the start the recording makes is the start its file holds', (name, line) => {
    const stored = (JSON.parse(fs.readFileSync(path.join(folder, name), 'utf8')) as ReplayFile).start;
    const starts = recorded(line);
    expect(starts.length).toBeGreaterThan(0);
    for (const start of starts) expect(start).toEqual(stored);
  }, LOOP_MS);
});
