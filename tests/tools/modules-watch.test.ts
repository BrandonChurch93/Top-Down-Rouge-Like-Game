// THE GUARD OF THE MODULES' WATCHES (tests/tools/modules-watch.setup.ts, row O3282), held three ways:
//   - its plain functions, on small bags made here;
//   - what it reads of the rules: the modules the registry brings are the ones `buildModules` hands, and the
//     stubs' bag is where the guard looks for it;
//   - the guard at work: the cases of tests/tools/modules-watch/ are test files that lay watches over the
//     real modules, ridden here by a run of the runner of their own (cases.config.ts), and the run's report
//     says which test went red and by which name;
//   - the runner's settings name the guard for every test file, after the captures' setup.
// No name of the game is typed: a module and a function are named by their place among the keys.
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { ROOT, at } from '../../tools/lib.mjs';
import { NOT_JUDGED_SETUP_FILE } from '../../tools/lib/judged-data.mjs';
import { MODULE_NAMES } from '../../src/sim/contract/modules';
import * as stubs from '../../src/sim/contract/stubs';
import { buildModules } from '../../src/sim/index';
import casesSettings from './modules-watch/cases.config';
import { NEW_KEY, keyAt, moduleAt } from './modules-watch/names';
import {
  HOW,
  MODULES_WATCH_ROW,
  MODULES_WATCH_SETUP,
  REGISTRY_FILE,
  STUBS_BAG,
  STUBS_FILE,
  STUB_WORD,
  bookOfTheRunner,
  broughtBy,
  leftByTheTest,
  leftOn,
  startOf,
  wordsOf,
} from './modules-watch.setup';

/**
 * The times a test and a hook of this file may take, in milliseconds, numbers of this file's own and none of
 * the game: its tests read files of the repo, and its one hook rides the runner over the cases, which load
 * the rules (the lead's rule: at least 60,000 for a test that reads files, at least 240,000 for one that
 * rides the real loop; none on the runner's own limit).
 */
const READ_LIMIT_MS = 60_000;
const RIDE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: RIDE_LIMIT_MS });

/** The cases' folder and the settings their run takes, from the repo's top. */
const CASES = 'tests/tools/modules-watch';
const CASES_SETTINGS = `${CASES}/cases.config.ts`;
/** The runner's bin by its path, from the repo's top: the cases' run is started by it and never through npx (the prober's rule, Dec 13, 2026, 2:39:08 AM MT; held by tests/tools/starts-by-bin.test.ts). */
const RUNNER_BIN = 'node_modules/.bin/vitest';
/** The words of the cases' run after its bin, but for the file its report goes to: every other word of the run stands in its settings. */
const CASES_COMMAND = ['run', '--config', CASES_SETTINGS, '--reporter=json'];
/** What the cases' run is told beside its command: the runner's own words to its workers are not this child's, it is a run of its own. */
const casesEnv = (): Record<string, string | undefined> => {
  const env: Record<string, string | undefined> = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith('VITEST')) delete env[key];
  return env;
};

describe('the guard of the modules\' watches: its plain functions', () => {
  const one = (): unknown => 1;
  const two = (): unknown => 2;

  it('reads from the registry\'s text which module is brought from which file, and by which name', () => {
    const text = [
      "import type { Bag } from './types/index';",
      "import { alpha } from './alpha/index';",
      "import { gammas as beta } from './beta/gammas/index';",
      "import { a, b } from './two';",
      'export function bag(): Bag { return { alpha, beta }; }',
    ].join('\n');
    expect(broughtBy(text, 'top/mid/index.ts')).toEqual([
      { name: 'alpha', as: 'alpha', file: 'top/mid/alpha/index.ts' },
      { name: 'beta', as: 'gammas', file: 'top/mid/beta/gammas/index.ts' },
    ]);
    expect(broughtBy(text, 'c.ts').map((b) => b.file)).toEqual(['alpha/index.ts', 'beta/gammas/index.ts']);
    expect(broughtBy('', 'top/mid/index.ts')).toEqual([]);
  });

  it('sets a module beside its start: another function, one added, one taken away, each by name', () => {
    const module: Record<string, unknown> = { a: one, b: two, n: 3 };
    const start = startOf(module);
    expect([...start.keys()]).toEqual(['a', 'b', 'n']);
    expect(leftOn('m', start, module)).toEqual([]);
    module.a = two;
    expect(leftOn('m', start, module)).toEqual([{ name: 'm.a', now: two, how: 'another' }]);
    module.c = one;
    delete module.b;
    module.n = 4;
    expect(leftOn('m', start, module)).toEqual([
      { name: 'm.a', now: two, how: 'another' },
      { name: 'm.b', now: undefined, how: 'gone' },
      { name: 'm.n', now: 4, how: 'another' },
      { name: 'm.c', now: one, how: 'added' },
    ]);
    module.a = one;
    module.b = two;
    module.n = 3;
    delete module.c;
    expect(leftOn('m', start, module)).toEqual([]);
  });

  it('holds a test to what it left itself: what stood changed when it began is not its own', () => {
    const before = [{ name: 'm.a', now: two, how: 'another' as const }];
    expect(leftByTheTest(before, before)).toEqual([]);
    expect(leftByTheTest(before, [])).toEqual([]);
    const more = [...before, { name: 'm.b', now: undefined, how: 'gone' as const }];
    expect(leftByTheTest(before, more)).toEqual([more[1]]);
    // The same key, changed once more by this test: its own.
    const again = [{ name: 'm.a', now: one, how: 'another' as const }];
    expect(leftByTheTest(before, again)).toEqual(again);
    expect(leftByTheTest([], more)).toEqual(more);
  });

  it('says in a red the row, the test, each name with how it differs, and the guard\'s own file', () => {
    const words = wordsOf('a test', [{ name: 'm.a', now: two, how: 'another' }, { name: `${STUB_WORD}m.c`, now: one, how: 'added' }, { name: 'm.b', now: undefined, how: 'gone' }]);
    expect(words.startsWith(`${MODULES_WATCH_ROW}: the test "a test" left a watch on the rules' modules: `)).toBe(true);
    expect(words).toContain(`m.a (${HOW.another}), ${STUB_WORD}m.c (${HOW.added}), m.b (${HOW.gone}). `);
    expect(words.endsWith(`(${MODULES_WATCH_SETUP})`)).toBe(true);
    expect(new Set(Object.values(HOW)).size).toBe(Object.keys(HOW).length);
  });

  it('throws by name where the runner keeps no book of the modules a test file has run, and never guards nothing in silence', () => {
    for (const none of [undefined, null, {}, { evaluatedModules: {} }, { evaluatedModules: { getModulesByFile: 1 } }]) {
      expect(() => bookOfTheRunner(none), JSON.stringify(none)).toThrow(`${MODULES_WATCH_ROW}: ${MODULES_WATCH_SETUP} cannot ask the runner`);
    }
    const worker = (globalThis as { __vitest_worker__?: unknown }).__vitest_worker__;
    expect(typeof bookOfTheRunner(worker).getModulesByFile).toBe('function');
  });
});

describe('the guard of the modules\' watches: what it reads of the rules', () => {
  it('finds in the registry every module buildModules hands, by the same name, from a file that is there', () => {
    const brought = broughtBy(readFileSync(at(REGISTRY_FILE), 'utf8'), REGISTRY_FILE);
    expect(brought.map((b) => b.name).sort()).toEqual(Object.keys(buildModules()).sort());
    expect([...brought.map((b) => b.name)].sort()).toEqual([...MODULE_NAMES].sort());
    for (const b of brought) expect(existsSync(at(b.file)), b.file).toBe(true);
  });

  it('reads out of the runner\'s book the very objects buildModules hands', () => {
    const book = bookOfTheRunner((globalThis as { __vitest_worker__?: unknown }).__vitest_worker__);
    const real = buildModules() as unknown as Record<string, unknown>;
    for (const b of broughtBy(readFileSync(at(REGISTRY_FILE), 'utf8'), REGISTRY_FILE)) {
      const ran = [...(book.getModulesByFile(at(b.file).split('\\').join('/')) ?? [])];
      expect(ran.length, `the runner's book holds ${b.file}`).toBeGreaterThan(0);
      expect(ran.some((one) => one.exports?.[b.as] === real[b.name]), `${b.file} gave ${b.as}, the ${b.name} of buildModules`).toBe(true);
    }
  });

  it('finds the stubs\' bag where it looks for it, and the bag hands the same module objects at every call', () => {
    expect(existsSync(at(STUBS_FILE))).toBe(true);
    const bag = (stubs as unknown as Record<string, unknown>)[STUBS_BAG];
    expect(typeof bag).toBe('function');
    const first = (bag as () => Record<string, unknown>)();
    const second = (bag as () => Record<string, unknown>)();
    expect(Object.keys(first).sort()).toEqual([...MODULE_NAMES].sort());
    for (const name of Object.keys(first)) expect(second[name], name).toBe(first[name]);
    const book = bookOfTheRunner((globalThis as { __vitest_worker__?: unknown }).__vitest_worker__);
    const ran = [...(book.getModulesByFile(at(STUBS_FILE).split('\\').join('/')) ?? [])];
    expect(ran.some((one) => one.exports?.[STUBS_BAG] === bag)).toBe(true);
  });

  it('is the thing the row is about: buildModules hands the same module objects at every call', () => {
    const first = buildModules() as unknown as Record<string, unknown>;
    const second = buildModules() as unknown as Record<string, unknown>;
    expect(second).not.toBe(first);
    for (const name of Object.keys(first)) expect(second[name], name).toBe(first[name]);
  });
});

describe('the guard of the modules\' watches at work, on test files that lay watches over the real modules', () => {
  /** One test of the run's report, and one file. */
  interface Told { status: string; title: string; failureMessages: string[] }
  interface ToldFile { name: string; status: string; message: string; assertionResults: Told[] }
  interface Report { numTotalTests: number; numFailedTests: number; success: boolean; testResults: ToldFile[] }

  let dir = '';
  let code: number | null = null;
  let out = '';
  let report: Report | null = null;

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'modules-watch-'));
    const file = join(dir, 'report.json');
    await new Promise<void>((done) => {
      execFile(at(RUNNER_BIN), [...CASES_COMMAND, `--outputFile=${file}`], { cwd: ROOT, env: casesEnv(), maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) => {
        code = error ? (typeof error.code === 'number' ? error.code : null) : 0;
        out = `${stdout}\n${stderr}`;
        done();
      });
    });
    report = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) as Report : null;
  }, RIDE_LIMIT_MS);

  afterAll(() => {
    if (dir !== '') rmSync(dir, { recursive: true, force: true });
  });

  /** The file of the report whose name ends with the case's. */
  const fileOf = (name: string): ToldFile => {
    expect(report, `the run of the cases wrote its report; it said:\n${out}`).not.toBeNull();
    const found = report!.testResults.filter((file) => file.name.split('\\').join('/').endsWith(`/${CASES}/${name}`));
    expect(found, `${name} in the report`).toHaveLength(1);
    return found[0]!;
  };
  /** The one test of a case's file whose title begins with the word. */
  const told = (name: string, word: string): Told => {
    const found = fileOf(name).assertionResults.filter((test) => test.title.startsWith(`${word} `));
    expect(found, `the test ${word} of ${name}`).toHaveLength(1);
    return found[0]!;
  };
  /** A real module and a stub by their place, and a function's name in it by its place. */
  const real = (place: number, key = 0): string => {
    const { name, module } = moduleAt(buildModules(), place);
    return `${name}.${keyAt(module, key)}`;
  };
  const stub = (place: number, key = 0): string => {
    const { name, module } = moduleAt(stubs.stubModules(), place);
    return `${STUB_WORD}${name}.${keyAt(module, key)}`;
  };
  /** The test is red, by the guard, for these watches and no other. */
  const redFor = (test: Told, ...names: string[]): void => {
    expect(test.status, test.title).toBe('failed');
    expect(test.failureMessages, test.title).toHaveLength(1);
    const words = test.failureMessages[0]!;
    expect(words).toContain(`${MODULES_WATCH_ROW}: the test "${test.title}" left a watch on the rules' modules: ${names.join(', ')}. `);
    expect(words).toContain(`(${MODULES_WATCH_SETUP})`);
  };

  it('rode the cases: the run ended red, as some cases are, and its report holds every case file', () => {
    expect(code, out).toBe(1);
    expect(report, out).not.toBeNull();
    expect(report!.success).toBe(false);
    expect(report!.testResults.map((file) => file.name.split('\\').join('/').split(`/${CASES}/`).pop()).sort())
      .toEqual(['file-watch.case.ts', 'inside.case.ts', 'left.case.ts', 'none.case.ts']);
  });

  it('leaves green a test that lays a watch by assignment and takes it off', () => {
    expect(told('left.case.ts', 'CLEAN').status).toBe('passed');
  });

  it('reds a test that lays a watch by assignment and leaves it, by the module and the function', () => {
    redFor(told('left.case.ts', 'LEFT'), `${real(0)} (${HOW.another})`);
  });

  it('reds that test alone: the one after it rides on the watch, and is green', () => {
    expect(told('left.case.ts', 'AFTER').status).toBe('passed');
  });

  it('leaves green a spy that is restored, in the test or in the file\'s afterEach, and reds one that is left', () => {
    expect(told('left.case.ts', 'SPY-OFF').status).toBe('passed');
    expect(told('left.case.ts', 'AFTER-EACH').status).toBe('passed');
    redFor(told('left.case.ts', 'SPY-LEFT'), `${real(1)} (${HOW.another})`);
  });

  it('leaves green a watch the test asks to be taken off at its end (onTestFinished)', () => {
    expect(told('left.case.ts', 'FINISHED').status).toBe('passed');
  });

  it('reds a function added to a module and one taken away', () => {
    const { name } = moduleAt(buildModules(), 2);
    redFor(told('left.case.ts', 'ADDED'), `${name}.${NEW_KEY} (${HOW.added})`);
    redFor(told('left.case.ts', 'GONE'), `${real(3)} (${HOW.gone})`);
  });

  it('reds a watch left on a stub, named as a stub', () => {
    redFor(told('left.case.ts', 'STUB'), `${stub(0)} (${HOW.another})`);
  });

  it('names every watch a test left, in the module\'s own order', () => {
    redFor(told('left.case.ts', 'TWO'), `${real(5)} (${HOW.another})`, `${real(5, 1)} (${HOW.another})`);
  });

  it('reds the file, when it ends, for a watch left by a test that is marked to fail', () => {
    const file = fileOf('left.case.ts');
    const test = told('left.case.ts', 'FAILS-LEFT');
    // The runner takes a throw at such a test's end for the failure it expects: the test itself is not red.
    expect(test.status).toBe('passed');
    expect(file.status).toBe('failed');
    expect(file.message).toContain(`${MODULES_WATCH_ROW}: the test "${test.title}" left a watch on the rules' modules: ${real(6, 1)} (${HOW.another}). `);
    expect(file.message).toContain('marked to fail');
  });

  it('counts the reds of that file: the leavers, and no other test', () => {
    const file = fileOf('left.case.ts');
    expect(file.assertionResults.filter((test) => test.status === 'failed').map((test) => test.title.split(' ')[0]))
      .toEqual(['LEFT', 'SPY-LEFT', 'ADDED', 'GONE', 'STUB', 'TWO']);
    expect(file.assertionResults.filter((test) => test.status !== 'failed' && test.status !== 'passed')).toEqual([]);
  });

  it('holds no test to a watch its file laid before any test, in its top lines or in a beforeAll', () => {
    const file = fileOf('file-watch.case.ts');
    expect(file.status, file.message).toBe('passed');
    expect(told('file-watch.case.ts', 'FILE-TOP').status).toBe('passed');
    expect(told('file-watch.case.ts', 'FILE-HOOK').status).toBe('passed');
  });

  it('loads nothing of the rules itself: a file that loads none has none, and its tests are green', () => {
    const file = fileOf('none.case.ts');
    expect(file.status, file.message).toBe('passed');
    expect(told('none.case.ts', 'NONE-ONE').status).toBe('passed');
    expect(told('none.case.ts', 'NONE-TWO').status).toBe('passed');
    expect(told('inside.case.ts', 'NOT-LOADED').status).toBe('passed');
  });

  it('guards a file that loads the rules inside a test from the next test on', () => {
    expect(told('inside.case.ts', 'INSIDE').status).toBe('passed');
    redFor(told('inside.case.ts', 'INSIDE-AFTER'), `${real(0, 1)} (${HOW.another})`);
  });

  it('counts every test of the run: red are the leavers alone', () => {
    const tests = report!.testResults.flatMap((file) => file.assertionResults);
    expect(report!.numTotalTests).toBe(tests.length);
    expect(report!.numFailedTests).toBe(tests.filter((test) => test.status === 'failed').length);
    for (const test of tests.filter((one) => one.status === 'failed')) expect(test.failureMessages.join('\n'), test.title).toContain(`${MODULES_WATCH_ROW}: the test "${test.title}" left a watch`);
  });
});

describe('the guard of the modules\' watches, read by the runner before every test file', () => {
  /** The runner's settings, from the repo's top, read as text: loading them checks the whole config, which this file does not pay for. */
  const RUNNER = 'vite.config.ts';
  /** The names in the list of a line `<key>: ['a', 'b'],` of the runner's settings; the key stands on one line alone. */
  const listOf = (key: string): string[] => {
    const lines = readFileSync(at(RUNNER), 'utf8').split('\n').map((line) => line.trim()).filter((line) => line.startsWith(`${key}: [`));
    expect(lines, `the lines of ${RUNNER} that begin "${key}: ["`).toHaveLength(1);
    const found = /^\w+: \[(.*)\],$/.exec(lines[0]!);
    expect(found, lines[0]).not.toBeNull();
    return found![1]!.split(', ').map((name) => {
      expect(name.startsWith("'") && name.endsWith("'"), name).toBe(true);
      return name.slice(1, -1);
    });
  };

  it('is named among the setup files of vite.config.ts, once, after the captures\' setup, which stays first', () => {
    expect(listOf('setupFiles')).toEqual([NOT_JUDGED_SETUP_FILE, MODULES_WATCH_SETUP]);
  });

  it('is there under the name it gives itself, and the cases\' settings name the same two setups in the same order', () => {
    expect(existsSync(at(MODULES_WATCH_SETUP))).toBe(true);
    const text = readFileSync(at(CASES_SETTINGS), 'utf8');
    expect(text).toContain(`const GUARD = '${MODULES_WATCH_SETUP}';`);
    expect(text).toContain('setupFiles: [NOT_JUDGED_SETUP_FILE, GUARD]');
  });

  it('gives every case a time limit of its own and never the runner\'s: a case loads the rules, which outlasts the runner\'s limit on a loaded machine', () => {
    // FOUND RED Dec 11, 2026, 11:56 PM MT, in a ride of the whole of tests/tools: "INSIDE loads the rules in its
    // body" ended with "Test timed out in 5000ms", the runner's own limit, and two tests of this file were red by it.
    expect(casesSettings.test.testTimeout).toBeGreaterThanOrEqual(READ_LIMIT_MS);
    expect(casesSettings.test.hookTimeout).toBeGreaterThanOrEqual(READ_LIMIT_MS);
    // The whole ride of the cases keeps its own bound above one case's.
    expect(RIDE_LIMIT_MS).toBeGreaterThan(casesSettings.test.testTimeout);
  });

  it('writes no module cache from the cases\' run: the settings turn it off, and nothing on the command or in the run\'s words turns it on again', () => {
    // FOUND Dec 12, 2026, 2:26 PM MT (floor reader 10): the cases' run wrote node_modules/.vitest-cache on a ride
    // that was told to keep it still. The words of the run this file stands in never reach the cases' run.
    expect(casesSettings.test.fsModuleCache).toBe(false);
    expect(CASES_COMMAND.filter((word) => word.toLowerCase().includes('modulecache'))).toEqual([]);
    expect(Object.keys(casesEnv()).filter((key) => key.startsWith('VITEST'))).toEqual([]);
  });

  it('keeps its cases out of the whole run: none of them ends as a test file does', () => {
    expect(listOf('include')).toEqual(['tests/**/*.test.ts']);
    expect(readFileSync(at(CASES_SETTINGS), 'utf8')).toContain(`include: ['${CASES}/*.case.ts']`);
  });
});
