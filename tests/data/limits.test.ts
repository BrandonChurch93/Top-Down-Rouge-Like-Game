// NO TEST OF tests/data STANDS ON VITEST'S OWN TIME LIMIT.
//
// THE RULE: the lead's of Dec 4, 2026, 1:22 AM MT: "A TEST'S TIME LIMIT IS A NAMED NUMBER OF MILLISECONDS OF
// ITS OWN [...] none stands on vitest's own 5,000"; the least is 60,000 ms where a test reads a pack, a carried
// file or the made data, and 240,000 ms where it rides the game's own loop.
//
// WHY A GUARD: MEASURED Dec 10, 2026, on 2cebcc85: of the 903 tests of this folder three stood on vitest's own
// limit, each in a file whose other tests name theirs (first-level-end-in-play, gold-runner-in-play,
// weapon-mark-colour-in-play): a limit left off one test of a file is seen by no reading of the file's head.
//
// HOW: what counts is the limit vitest HOLDS for a test, and only vitest knows it. So vitest itself is asked,
// in a process of its own, by its own node door (the way of the screens' guard, tests/ui/patience.test.ts on the
// tools' builder's head, written anew here: this folder takes no file of another's): it is started over this
// folder with a name pattern no test bears, so every file is loaded, every test is passed over, NO BODY RUNS,
// and each test says the limit it would have run under.
//
// THE MODULE CACHE (row O3622, asked as a row by K1 on Dec 13, 2026; this file by the lead's tbl256 of Dec 15,
// 2026, 4:23 AM MT): the word that turns the runner's module cache off holds only for the runner it is given to,
// and the vitest asked here is a runner of its own: left to itself it writes a folder under node_modules in
// every whole run, whatever word the runner of this file was given. So it says in its answer whether it holds
// that cache, and a test asks that it does not.
// PICK (work/OWED.md, row O3622: the row names no way of handing the word on): the asked vitest is started with
// its cache off at EVERY asking, and this file does not ask whether its own runner had the word: the reading
// floor reader 5 ruled for the tool of the same row (READING A, Dec 15, 2026, 3:54 AM MT). The other reading,
// off only where the runner of this file has it off, is the one option `fsModuleCache: false` of ASK taken out
// and put back behind such an asking.
import { execFile } from 'node:child_process';
import { describe, expect, it } from 'vitest';

/** The folder asked. */
const FOLDER = 'tests/data';
/** The least limit of a test of this folder, in ms (the lead's rule above): a number of the tests' patience, none of the game's. */
const LEAST_MS = 60_000;
/** A name no test bears: with it as vitest's name pattern every test is passed over and none runs. */
const NO_TEST = 'the name of no test (tests/data/limits.test.ts asks the limits alone)';
/** What opens the one line of the answer among what else the asked process says. */
const MARK = 'HELD ';
/** The asking took 21 s alone on four cores (Dec 10, 2026, 144 files); beside a whole list it is slower: a walk's limit. */
const ASKS_VITEST_MS = 240_000;
/** The room for the answer's one line, in bytes. */
const ROOM_BYTES = 2 ** 26;

/** What the asked process runs: every file loaded, no test run, each test's limit said. */
const ASK = `
import { createVitest } from 'vitest/node';
const [pattern, mark, ...folders] = process.argv.slice(1);
const vitest = await createVitest('test', { watch: false, reporters: [{}], testNamePattern: pattern, fsModuleCache: false });
await vitest.start(folders);
const rows = [];
const walk = (task) => {
  if (task.type === 'test') rows.push({ file: task.file.name, name: task.fullTestName ?? task.name, limit: task.timeout });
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
  /** The limit vitest gives a test that names none. */
  own: number;
  /** Whether the asked vitest keeps its module cache on the disk (row O3622). */
  cache: boolean;
  files: string[];
  /** The files that did not load. */
  failed: string[];
  rows: { file: string; name: string; limit: number }[];
}

/** The asked process's environment: the runner's, without the words by which a vitest knows it is a worker. */
const askEnv = (): NodeJS.ProcessEnv =>
  Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('VITEST')));

const ask = (): Promise<Held> =>
  new Promise((resolve, reject) => {
    execFile(
      process.execPath,
      ['--input-type=module', '-e', ASK, NO_TEST, MARK, FOLDER],
      { env: askEnv(), maxBuffer: ROOM_BYTES },
      (error, stdout, stderr) => {
        const line = stdout.split('\n').find((l) => l.startsWith(MARK));
        if (line === undefined) reject(new Error(`vitest gave no answer (${error?.message ?? 'no error'}): ${stderr.slice(-ROOM_BYTES)}`));
        else resolve(JSON.parse(line.slice(MARK.length)) as Held);
      },
    );
  });

describe('the time limit vitest holds for the tests of tests/data', () => {
  let held: Promise<Held> | undefined;
  const once = (): Promise<Held> => (held ??= ask());

  it('is asked of every file of the folder, this one among them, and every file loads', async () => {
    const h = await once();
    expect(h.failed, 'files that did not load').toEqual([]);
    expect(h.files.length).toBeGreaterThan(0);
    expect(h.files).toContain(`${FOLDER}/limits.test.ts`);
    expect(h.files.every((f) => f.startsWith(`${FOLDER}/`)), 'a file of another folder was asked').toBe(true);
    expect(new Set(h.rows.map((r) => r.file)).size, 'files that hold a test').toBe(h.files.length);
  }, ASKS_VITEST_MS);

  it('is asked of a vitest that keeps no module cache on the disk (row O3622)', async () => {
    const h = await once();
    expect(h.cache, 'the asked vitest holds its module cache on').toBe(false);
  }, ASKS_VITEST_MS);

  it('is on no test vitest\'s own, and on none under the least', async () => {
    const h = await once();
    expect(h.own, 'the limit vitest gives a test that names none').toBeLessThan(LEAST_MS);
    const under = h.rows.filter((r) => r.limit < LEAST_MS).map((r) => `${r.file}: "${r.name}" stands on ${r.limit} ms`);
    console.log(`tests/data: ${h.rows.length} tests in ${h.files.length} files asked; ${under.length} under ${LEAST_MS} ms; vitest's own limit is ${h.own} ms`);
    expect(under, `tests under the least limit of ${LEAST_MS} ms`).toEqual([]);
  }, ASKS_VITEST_MS);
});
