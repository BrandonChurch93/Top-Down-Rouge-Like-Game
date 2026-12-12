// No test of tests/ui and tests/app holds less than the least limit of these folders (row O884 of the keeper's
// list; the lead's rule of Dec 4, 2026, 1:22 AM MT: "A TEST'S TIME LIMIT IS A NAMED NUMBER OF MILLISECONDS OF
// ITS OWN [...] none stands on vitest's own 5,000"; tests/ui/fit/patience.ts, READS_FILES_MS: "the least limit
// of a test that reads a pack, a carried file or decodes pictures, in ms, and of every other test of these
// folders that rides no loop").
//
// The guard counts what vitest HOLDS for a test, not what a file types: a file takes its limit by an import
// (tests/ui/fit/limit-files.ts, limit-loop.ts), by a walk's own name (patience) or by a number behind a test,
// and only vitest knows which of them won. So vitest itself is asked, in a process of its own: it is started
// over the two folders with a name pattern that no test bears, so every file is loaded, every test is passed
// over, NO BODY RUNS, and each test says the limit it would have run under.
//
// The asking takes about two minutes alone on four cores, and it runs beside the list that holds this file:
// its own limit is named below and sized by its measured time.
//
// The asked vitest reads NO module cache of the seat and writes none (`fsModuleCache: false`, Dec 12, 2026): it
// is started without the runner's own words (askEnv below), so neither `--fsModuleCache=false` on the command
// that rides this file nor VITEST_FS_MODULE_CACHE reaches it, and vitest's own choice is to keep one under
// node_modules/.vitest-cache. An asking that could be answered from an older tree's stored modules holds
// nothing; a clause below holds the word in place by what the asked vitest says of itself.
import './fit/limit-files';
import { execFile } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { READS_FILES_MS, RIDES_LOOP_MS, TIMES_OVER } from './fit/patience';

/** The folders the row names. */
const FOLDERS = ['tests/ui', 'tests/app'];
/** A name no test bears: with it as vitest's name pattern every test is passed over and none runs. */
const NO_TEST = 'the name of no test (tests/ui/patience.test.ts asks the limits alone)';
/** What opens the one line of the answer among what else the asked process says. */
const MARK = 'HELD ';
/**
 * What the asking took, in ms: alone on four cores, with no module cache, on main 02dfdff0 under this file's
 * commit that gave the asked vitest that word, Dec 12, 2026, 2:47 to 2:54 PM MT (828 files, 10,860 tests). It
 * was 111,634 on main 817cc4b7, Dec 10, 2026 (427 files, 5,217 tests, vitest's module cache as it found it). A
 * number of this test's own patience, none of the game's.
 */
const ASK_TOOK_MS = 420_933;
/** The limit of each test here: the asking's time so many times over, as a walk's, and never under a ride's. */
const ASK_LIMIT_MS = Math.max(RIDES_LOOP_MS, ASK_TOOK_MS * TIMES_OVER);
/** The room for the answer's one line, in bytes. */
const ROOM_BYTES = 2 ** 26;

/** What the asked process runs: vitest's own node door, every file loaded, no test run, each test's limit said. */
const ASK = `
import { createVitest } from 'vitest/node';
const [pattern, mark, ...folders] = process.argv.slice(1);
const vitest = await createVitest('test', { watch: false, reporters: [{}], testNamePattern: pattern, fsModuleCache: false });
await vitest.start(folders);
const rows = [];
const walk = (task) => {
  if (task.type === 'test') rows.push({ file: task.file.name, name: task.fullTestName ?? task.name, limit: task.timeout, mode: task.mode });
  else for (const child of task.tasks ?? []) walk(child);
};
const files = vitest.state.getFiles();
for (const file of files) walk(file);
const failed = files.filter((file) => file.result?.state === 'fail').map((file) => file.name);
const own = vitest.config.testTimeout;
const cache = vitest.config.fsModuleCache;
await vitest.close();
console.log(mark + JSON.stringify({ own, cache, files: files.map((file) => file.name), failed, rows }));
`;

interface Held {
  /** The limit vitest gives a test that names none and whose file takes none. */
  own: number;
  /** Whether the asked vitest kept a module cache on the seat's disk, as it says of itself. */
  cache: boolean;
  files: string[];
  /** The files that did not load. */
  failed: string[];
  rows: { file: string; name: string; limit: number; mode: string }[];
}

/** The asked process's environment: the runner's, without the words by which a vitest knows it is a worker. */
const askEnv = (): NodeJS.ProcessEnv =>
  Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('VITEST')));

const ask = (): Promise<Held> =>
  new Promise((resolve, reject) => {
    execFile(
      process.execPath,
      ['--input-type=module', '-e', ASK, NO_TEST, MARK, ...FOLDERS],
      { env: askEnv(), maxBuffer: ROOM_BYTES },
      (error, stdout, stderr) => {
        const line = stdout.split('\n').find((l) => l.startsWith(MARK));
        if (line === undefined) reject(new Error(`vitest gave no answer (${error?.message ?? 'no error'}): ${stderr.slice(-ROOM_BYTES)}`));
        else resolve(JSON.parse(line.slice(MARK.length)) as Held);
      },
    );
  });

/**
 * THE KEPT LIST: the files that held a test under the least when this guard was laid (main 817cc4b7, Dec 10,
 * 2026), each with how many of its tests do. They are other hands' files, or files whose owner is not known
 * to the guard's builder, and each is cured by its owner: `import './fit/limit-files';` as the file's first
 * import (or limit-loop where it rides the real loop), or a named limit that is not under the least.
 * PICK (the lead's rule of Dec 4, 2026, 1:22 AM MT, kept in tests/ui/fit/patience.ts l.160 to l.166, names no
 * list; work/OWED.md row O884 asks a named limit for every test of the two folders; the screens app
 * builder's yes of Dec 10, 2026, 2:09 AM MT): the list is held
 * here by name so that the guard is green on the tree it was laid on and red on anything new. It only
 * shrinks: a file not named here that holds such a test is red, a named file that holds another count than
 * its line is red, and a named file that holds none any more is red until its line is struck. A count that
 * grows is cured in the test's file, never by a greater number here.
 * STRUCK (Dec 10, 2026, at the join of the scaffold builder's line, by the rule above: "red until its line is
 * struck"): sixteen lines, each of a file that holds no such test any more: the fourteen the second screens'
 * helper cured (62385046) and the two the third cured (8fe45ac6). No count is changed.
 * STRUCK (Dec 12, 2026, the keeper's pick 1400, the last of row O884): the one line left, tests/app/tap.test.ts,
 * whose tests take the folders' least by the file's first import (tests/ui/fit/limit-files.ts). The list names
 * no file now, and the rule above stands as it was: a file that holds a test under the least is red.
 */
const KEPT: Record<string, number> = {};

/** One asking for every test of this file. */
let asked: Promise<Held> | undefined;
const held = (): Promise<Held> => (asked ??= ask());

const testFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? testFiles(join(dir, e.name)) : e.name.endsWith('.test.ts') ? [join(dir, e.name).split('\\').join('/')] : [],
  );

/** The files that hold a test under the least, each with how many of its tests do. */
const underOf = (rows: Held['rows']): Record<string, number> => {
  const by = new Map<string, number>();
  for (const row of rows.filter((r) => r.limit < READS_FILES_MS)) by.set(row.file, (by.get(row.file) ?? 0) + 1);
  return Object.fromEntries([...by].sort(([a], [b]) => (a < b ? -1 : 1)));
};

describe('the time limit vitest holds for the tests of tests/ui and tests/app', () => {
  it('is asked of every test file of the two folders, and none failed to load', async () => {
    const { files, failed, rows } = await held();
    expect(failed).toEqual([]);
    expect([...files].sort()).toEqual(FOLDERS.flatMap(testFiles).sort());
    expect(rows.length).toBeGreaterThan(files.length);
  }, ASK_LIMIT_MS);

  it('is asked with no test run', async () => {
    const { rows } = await held();
    expect([...new Set(rows.map((r) => r.mode))]).toEqual(['skip']);
  }, ASK_LIMIT_MS);

  it('is asked with no module cache of the seat read or written', async () => {
    const { cache } = await held();
    expect(cache).toBe(false);
  }, ASK_LIMIT_MS);

  it('is seen where a test names none: vitest\'s own limit is under the least of these folders', async () => {
    const { own } = await held();
    expect(own).toBeLessThan(READS_FILES_MS);
  }, ASK_LIMIT_MS);

  it('is nowhere under the least of a test that reads the carried files, but in the files kept by name, test for test', async () => {
    const { rows, files } = await held();
    const under = underOf(rows);
    console.log(
      `patience: ${files.length} test files, ${rows.length} tests asked; ${rows.filter((r) => r.limit < READS_FILES_MS).length} tests ` +
        `in ${Object.keys(under).length} files hold less than ${READS_FILES_MS} ms; the kept list names ${Object.keys(KEPT).length} files`,
    );
    expect(under).toEqual(KEPT);
  }, ASK_LIMIT_MS);

  it('keeps no file that is not a test file of the two folders', () => {
    const all = FOLDERS.flatMap(testFiles);
    expect(Object.keys(KEPT).filter((file) => !all.includes(file))).toEqual([]);
  });
});
