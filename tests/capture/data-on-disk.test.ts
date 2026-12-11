// THE DATA ON DISK BESIDE THE MANIFEST'S, AND THE "NOT JUDGED" OF A STORED RIDE (row O2013; the lead's cap59
// of Dec 10, 2026, 3:24 PM MT). What is held here, on a copy of the data's folder under the ignored out/work/
// (the repo's own src/data is never written):
//   - the data as it lies is the MANIFEST's on this tree, and a copy of it is too;
//   - the start of the field's view turned to another row of its own list, the MANIFEST left: found, by the
//     file's name and both sha256, and said in a line that begins NOT JUDGED;
//   - a file of the set that is not there: found; a file of provenance/ turned: not of the set, not found;
//   - a MANIFEST that is not read or lists no files: said, never taken for "the same";
//   - playFile refuses such a ride by name before the loop's own refusal and before a step;
//   - openRules carries what it found, and never throws for it (other owners' scripts open the rules to
//     measure on a turned disk, with no stored ride);
//   - the commands that play a stored ride refuse at their start (their text is read: they are not run here);
//   - every test file of this folder that reads a stored ride, or loads the code a ride is played through
//     (tools/lib/replay-run.mjs, a command that refuses), loads tests/capture/not-judged.setup.ts.
// What is NOT held here: the runner's skip itself on a turned disk. It is measured by hand (the record of
// the capture builder, Dec 10, 2026), since a test may not turn the repo's own data under the tests beside it.
// No number of the game is typed here: the other start of the view is a row of the data's own list.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { at, ROOT } from '../../tools/lib.mjs';
import { DATA_DIR, DATA_MANIFEST, NOT_JUDGED, ReplayDataOnDiskError, SHA_SHOWN, dataFound, dataOnDisk, isNotJudged, notJudgedWhy, refuseDataOnDisk } from '../../tools/lib/judged-data.mjs';
import * as replayRun from '../../tools/lib/replay-run.mjs';
import { rideTests } from '../../tools/lib/quarters.mjs';
import { NOT_JUDGED_IMPORT, NOT_JUDGED_SETUP, NOT_JUDGED_WHY, loadsTheSetup, notJudgedHere } from './not-judged.setup';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests copy and read the data's folder and open the rules once (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: at least 60,000 for a test that reads packs or files, none on the runner's own limit).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

/** The file of the data set the enemies builder turned, and the two rows of it that hold the start of the field's view. */
const SETTINGS = 'settings.json';
const START = 'field_zoom_start';
const CHOICES = 'field_zoom_start_choices';

/** The commands that play a stored ride, and so refuse at their start where the data is turned. */
const COMMANDS = ['tools/replay.mjs', 'tools/determinism.mjs', 'tools/playproof.mjs', 'tools/judged.mjs', 'tools/view.mjs', 'tools/views.mjs', 'tools/rates.mjs'];
/** The code a ride is played through: the shared file of the commands, and the commands. */
const PLAYS_A_RIDE = ['tools/lib/replay-run.mjs', ...COMMANDS];
/** This folder, from the repo's top, and what ends the name of a test file. */
const FOLDER = 'tests/capture';
const TEST_FILE = '.test.ts';

interface Setting { value: unknown; raw: string }
const made: string[] = [];

/** A copy of the data's folder under the ignored out/work/, given as the reader takes it: from the repo's top. */
function copyOfTheData(): string {
  mkdirSync(at('out/work'), { recursive: true });
  const dir = mkdtempSync(join(at('out/work'), 'data-on-disk-test-'));
  made.push(dir);
  cpSync(at(DATA_DIR), dir, { recursive: true });
  return relative(at('.'), dir);
}

/** The start of the field's view turned in a folder's settings to the first row of its own list that is not it. */
function turnTheView(dir: string): void {
  const file = at(dir, SETTINGS);
  const settings = JSON.parse(readFileSync(file, 'utf8')) as Record<string, Setting>;
  const now = settings[START]!.value;
  const other = (settings[CHOICES]!.value as unknown[]).find((v) => v !== now);
  expect(other, `${CHOICES} holds a row that is not ${START}`).toBeDefined();
  writeFileSync(file, `${JSON.stringify({ ...settings, [START]: { ...settings[START], value: other, raw: String(other) } }, null, 2)}\n`);
}

const manifestOf = (dir: string): { dataSetHash: string; files: Record<string, string> } => JSON.parse(readFileSync(at(dir, DATA_MANIFEST), 'utf8')) as { dataSetHash: string; files: Record<string, string> };

afterAll(() => { for (const dir of made) rmSync(dir, { recursive: true, force: true }); });

describe('the data as it lies on disk, beside the MANIFEST\'s', () => {
  it('is the MANIFEST\'s on this tree, file for file, and so is a copy of it', () => {
    const here = dataOnDisk();
    const manifest = manifestOf(DATA_DIR);
    expect(here.dir).toBe(DATA_DIR);
    expect(here.named).toBe(manifest.dataSetHash);
    expect(here.apart).toEqual([]);
    expect(here.files).toBeGreaterThan(0);
    expect(here.files).toBe(Object.keys(manifest.files).filter((name) => !name.startsWith('provenance/')).length);
    expect(notJudgedWhy(here)).toBeNull();
    expect(dataOnDisk(copyOfTheData()).apart).toEqual([]);
    expect(() => refuseDataOnDisk()).not.toThrow();
  });

  it('finds the start of the field\'s view turned and the MANIFEST left, and says NOT JUDGED with the file and both sha256', () => {
    const dir = copyOfTheData();
    turnTheView(dir);
    const found = dataOnDisk(dir);
    const named = manifestOf(dir).files[SETTINGS]!;
    expect(found.apart.map((a) => a.file)).toEqual([SETTINGS]);
    expect(found.apart[0]!.named).toBe(named);
    expect(found.apart[0]!.onDisk).not.toBe(named);
    expect(found.named).toBe(dataOnDisk().named);
    const why = notJudgedWhy(found);
    expect(why).not.toBeNull();
    expect(why!.startsWith(`${NOT_JUDGED}: `)).toBe(true);
    expect(why).toContain(`${dir}/${SETTINGS}`);
    expect(why).toContain(named.slice(0, SHA_SHOWN));
    expect(why).toContain(found.apart[0]!.onDisk.slice(0, SHA_SHOWN));
    expect(why!.includes('\n')).toBe(false);
    expect(() => refuseDataOnDisk(dir)).toThrow(ReplayDataOnDiskError);
  });

  it('finds a file of the set that is not there, and does not count a file of provenance/', () => {
    const dir = copyOfTheData();
    const names = Object.keys(manifestOf(dir).files);
    const kept = names.find((name) => name.startsWith('provenance/'))!;
    const gone = names.find((name) => !name.startsWith('provenance/') && name !== SETTINGS)!;
    writeFileSync(at(dir, kept), `${readFileSync(at(dir, kept), 'utf8')}\n`);
    expect(dataOnDisk(dir).apart).toEqual([]);
    rmSync(at(dir, gone));
    const found = dataOnDisk(dir);
    expect(found.apart.map((a) => a.file)).toEqual([gone]);
    expect(notJudgedWhy(found)).toContain('not there');
  });

  it('names every file where many are turned, the first of them by name and the rest by their count', () => {
    const dir = copyOfTheData();
    const names = Object.keys(manifestOf(dir).files).filter((name) => !name.startsWith('provenance/')).sort();
    for (const name of names) writeFileSync(at(dir, name), `${readFileSync(at(dir, name), 'utf8')}\n`);
    const found = dataOnDisk(dir);
    expect(found.apart.map((a) => a.file)).toEqual(names);
    const why = notJudgedWhy(found)!;
    expect(why).toContain(`${dir}/${names[0]!}`);
    expect(why).toContain(`of its ${names.length} files`);
  });

  it('says so where the MANIFEST is not read or lists no files, and never takes that for the same data', () => {
    const dir = copyOfTheData();
    writeFileSync(at(dir, DATA_MANIFEST), JSON.stringify({ dataSetHash: manifestOf(DATA_DIR).dataSetHash }));
    expect(() => dataOnDisk(dir)).toThrow(/names no files/);
    rmSync(at(dir, DATA_MANIFEST));
    expect(() => dataOnDisk(dir)).toThrow(/is not read/);
    const found = dataFound(dir);
    expect(found.error).toMatch(/is not read/);
    expect(notJudgedWhy(found)!.startsWith(`${NOT_JUDGED}: `)).toBe(true);
    expect(() => refuseDataOnDisk(dir)).toThrow(ReplayDataOnDiskError);
    expect(() => refuseDataOnDisk(found)).toThrow(ReplayDataOnDiskError);
  });
});

describe('a stored ride on data that is not the MANIFEST\'s', () => {
  /** Rules that count their calls, with what was found of the data laid in as openRules lays it. */
  function countingRules(found: unknown): { rules: object; calls: string[] } {
    const calls: string[] = [];
    const sim = {
      refuseReplay: () => { calls.push('refuseReplay'); },
      createSim: () => { calls.push('createSim'); throw new Error('a step was asked for'); },
      buildModules: () => { calls.push('buildModules'); return {}; },
    };
    return { rules: { sim, data: {}, dataOnDisk: found }, calls };
  }

  it('is refused by playFile and checkFile by name, before the loop\'s own refusal and before a step', () => {
    const dir = copyOfTheData();
    turnTheView(dir);
    const found = dataOnDisk(dir);
    for (const play of [replayRun.playFile, replayRun.checkFile]) {
      const { rules, calls } = countingRules(found);
      let thrown: unknown = null;
      try { play(rules, {}); } catch (e) { thrown = e; }
      expect(isNotJudged(thrown)).toBe(true);
      expect(replayRun.isNotJudged(thrown)).toBe(true);
      expect(replayRun.isRefusal(thrown)).toBe(false);
      expect((thrown as Error).message).toBe(notJudgedWhy(found));
      expect(calls).toEqual([]);
    }
  });

  it('goes on to the loop\'s own refusal where the data is the MANIFEST\'s', () => {
    const { rules, calls } = countingRules(dataOnDisk());
    expect(() => replayRun.playFile(rules, { inputs: [], steps: 0 })).toThrow();
    expect(calls[0]).toBe('refuseReplay');
  });

  it('is refused the same where what the rules found of the data is that it was not read', () => {
    const dir = copyOfTheData();
    rmSync(at(dir, DATA_MANIFEST));
    const { rules, calls } = countingRules(dataFound(dir));
    expect(() => replayRun.playFile(rules, {})).toThrow(ReplayDataOnDiskError);
    expect(calls).toEqual([]);
  });

  it('opens the rules with what it found of the data, the MANIFEST\'s here', async () => {
    const rules = await replayRun.openRules();
    try {
      expect(rules.dataOnDisk).toEqual(dataOnDisk());
      expect(rules.dataOnDisk.named).toBe(rules.data.hash);
      expect(() => refuseDataOnDisk(rules.dataOnDisk)).not.toThrow();
    } finally {
      await rules.close();
    }
  });

  it('is refused by every command that plays a stored ride, once its words are known', () => {
    for (const tool of COMMANDS) {
      const text = readFileSync(at(tool), 'utf8');
      const refusal = text.indexOf('refuseDataOnDisk();');
      expect(refusal, `${tool} calls refuseDataOnDisk()`).toBeGreaterThan(-1);
      expect(text.indexOf('knownWords(a,'), `${tool} knows its words first`).toBeLessThan(refusal);
      expect(text.indexOf('knownWords(a,')).toBeGreaterThan(-1);
    }
  });
});

describe('the test files that play a ride', () => {
  const rides = rideTests(ROOT);
  const folder = readdirSync(at(FOLDER), { recursive: true, encoding: 'utf8' }).filter((name) => name.endsWith(TEST_FILE)).map((name) => `${FOLDER}/${name.split('\\').join('/')}`).sort();
  const text = (file: string): string => readFileSync(at(file), 'utf8');
  /** True for a test file that names the code a ride is played through, by the file's name from the repo's top. */
  const namesThePlaying = (file: string): boolean => PLAYS_A_RIDE.some((code) => text(file).includes(code));

  it('are skipped by the setup where the data is turned, by their reason: a file of the keeper\'s list, a file that loads the setup, and no other, and none on the MANIFEST\'s data', () => {
    const why = `${NOT_JUDGED}: a reason`;
    expect(rides.length).toBeGreaterThan(0);
    for (const file of rides) expect(notJudgedHere(file, why, rides, false)).toBe(why);
    for (const file of rides) expect(notJudgedHere(file, null, rides, true)).toBeNull();
    expect(notJudgedHere('tests/of-no-list.test.ts', why, rides, true)).toBe(why);
    expect(notJudgedHere('tests/of-no-list.test.ts', why, rides, false)).toBeNull();
    expect(loadsTheSetup(`import { it } from 'vitest';\n${NOT_JUDGED_IMPORT}\nit('rides', () => {});`)).toBe(true);
    expect(loadsTheSetup(`// ${NOT_JUDGED_IMPORT}\nit('rides', () => {});`)).toBe(false);
    expect(NOT_JUDGED_WHY).toBeNull();
  });

  it('load the setup by one line of their own, every one of this folder that is of the keeper\'s list or names the code a ride is played through', () => {
    expect(NOT_JUDGED_SETUP).toBe(`${FOLDER}/not-judged.setup.ts`);
    expect(existsSync(at(NOT_JUDGED_SETUP))).toBe(true);
    const owed = folder.filter((file) => rides.includes(file) || namesThePlaying(file));
    expect(owed.length).toBeGreaterThan(0);
    expect(owed).toContain(`${FOLDER}/data-on-disk${TEST_FILE}`);
    const without = owed.filter((file) => !loadsTheSetup(text(file)));
    expect(without, `these files play a ride and do not load ${NOT_JUDGED_SETUP} (${NOT_JUDGED_IMPORT})`).toEqual([]);
  });
});
