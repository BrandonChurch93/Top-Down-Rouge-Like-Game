// A TEST THAT LAYS A WATCH OVER A FUNCTION OF THE RULES' MODULES TAKES IT OFF AGAIN (row O3282; the lead's
// ruling ct112 of Dec 11, 2026, 10:20 PM MT: "the rule for tests, held by a guard; buildModules does not
// change"; the guard as the contract's builder gave it, 10:17 PM: "a setup file that after each test sets
// every function of the eight modules beside what it was at the file's start and reds the test that left one
// changed").
//
// Why: `buildModules` (src/sim/index.ts) and `stubModules` (src/sim/contract/stubs.ts) each hand a new bag at
// every call, but the eight module objects in the bag are the same ones for every ride of a test file. A test
// that lays a function of its own over one of theirs (by assignment, or by `vi.spyOn(...)`) and
// does not take it off leaves it on for every test of that file that rides after it.
//
// What this file does, read by the runner before every test file (`setupFiles` of vite.config.ts) or by a
// line of a file's own (`import '<the way here>/modules-watch.setup';`): when a test begins and when it has
// ended it sets every own key of the eight modules, real and stub, beside what stood at the start, and where
// the test's end shows a key changed that was not changed when the test began, the test goes red with the
// names. What stood changed when a test began is not that test's: the test that left it was red for it.
//
// It LOADS NOTHING of the rules by itself. It asks the runner which of the modules' files the test file has
// loaded (the runner's own book of the modules it has run, `__vitest_worker__.evaluatedModules`), and reads
// the objects out of those. Why, MEASURED Dec 11, 2026, on main e6621f0f, a seat of four cores: loading
// src/sim/index takes 363 to 493 ms in a test file that had not loaded it (eight files one after the other,
// after the first), which every test file of the tree would pay; and 67 test files lay a `vi.mock` over a
// file the rules load (src/data/index, src/sim/enemies/pack, ...), which the runner applies only to what is
// loaded after it, so a setup that loaded the rules first would hand those files the real ones.
// If the runner's book is not there (another runner, a later version), this file throws at its first line of
// work and every test file goes red by name: never a guard that guards nothing in silence.
//
// PICKS, each the reading that is easiest to undo (the plan holds no line on a test's watches; the ruling is
// the lead's ct112, work/OWED.md row O3282):
//   (1) THE START is what stands when the first test begins in whose file the module is loaded: a watch
//       laid before any test, in the file's own top lines, in the body of a describe or in a beforeAll, is
//       the file's for all its tests and is not red. The modules live as long as the test file and no
//       longer (the runner gives each file its own), so such a watch reaches no other file.
//   (2) THE GUARD PUTS NOTHING BACK. It names; the owner mends his test. A guard that put the function
//       back would change what the tests after it ride on.
//   (3) A module first loaded inside a test (an `import()` in its body) is set beside what stands at that
//       test's end: a watch that same test laid and left is not seen; the tests after it are guarded.
//   (4) A test marked to fail (`it.fails`) cannot be made red at its end: the runner takes a throw there
//       for the failure it expects (MEASURED on vitest 5.1.2: such a test whose body passes and whose end
//       throws is counted "expected fail"). Its watch is named when the file ends instead, and the file is
//       red by that.
//   (5) Tests run beside each other in one file (`it.concurrent`) are not told apart: the one that ends
//       first after a watch was laid is named.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { afterAll, beforeEach } from 'vitest';
import { ROOT } from '../../tools/lib.mjs';

/** This file, from the repo's top, and the row it holds. */
export const MODULES_WATCH_SETUP = 'tests/tools/modules-watch.setup.ts';
export const MODULES_WATCH_ROW = 'O3282';
/** The registry of the real modules and the file of the stubs, from the repo's top. */
export const REGISTRY_FILE = 'src/sim/index.ts';
export const STUBS_FILE = 'src/sim/contract/stubs.ts';
/** The function of the stubs' file that hands the bag of the eight stubs. */
export const STUBS_BAG = 'stubModules';
/** The word a stub's name begins with in a red. */
export const STUB_WORD = 'stub ';

/** One module object as a bag of its own keys. */
export type Bag = Record<string, unknown>;
/** What stood in one module at the start: its own keys and what each held. */
export type Start = Map<string, unknown>;
/** One key of a module that is not as at the start: its name (`<module>.<key>`), what it holds now, and how it differs. */
export interface Left { name: string; now: unknown; how: 'another' | 'added' | 'gone' }

/** One module of the registry: the name it has there, the file it is brought from (from the repo's top) and the name it has in that file. */
export interface Brought { name: string; file: string; as: string }

/**
 * The modules the registry brings, read from its text: every line `import { a } from './x';` or
 * `import { a as b } from './x';` (a line `import type` brings no object and is left out).
 * @param text the text of the registry
 * @param registry the registry's file, from the repo's top
 */
export function broughtBy(text: string, registry: string): Brought[] {
  const out: Brought[] = [];
  for (const line of text.split('\n')) {
    const found = /^import \{ (\w+)(?: as (\w+))? \} from '(\.[^']+)';$/.exec(line.trim());
    if (found === null) continue;
    const [, as, name, from] = found;
    out.push({ name: name ?? as!, as: as!, file: `${resolve('/', dirname(registry), from!).slice(1)}.ts` });
  }
  return out;
}

/** What stands in a module now: its own keys and what each holds. */
export function startOf(module: Bag): Start {
  return new Map(Reflect.ownKeys(module).filter((key) => typeof key === 'string').map((key) => [key as string, module[key as string]]));
}

/**
 * The keys of a module that are not as at the start, in the start's order and then the added ones.
 * @param name the module's name in a red
 * @param start what stood at the start
 * @param module the module as it is now
 */
export function leftOn(name: string, start: Start, module: Bag): Left[] {
  const out: Left[] = [];
  const now = startOf(module);
  for (const [key, was] of start) {
    if (!now.has(key)) out.push({ name: `${name}.${key}`, now: undefined, how: 'gone' });
    else if (!Object.is(now.get(key), was)) out.push({ name: `${name}.${key}`, now: now.get(key), how: 'another' });
  }
  for (const [key, value] of now) if (!start.has(key)) out.push({ name: `${name}.${key}`, now: value, how: 'added' });
  return out;
}

/** Of what is left at a test's end, what was not left so when the test began. */
export function leftByTheTest(before: readonly Left[], after: readonly Left[]): Left[] {
  return after.filter((left) => !before.some((was) => was.name === left.name && was.how === left.how && Object.is(was.now, left.now)));
}

/** How a key differs, in the words of a red. */
export const HOW: Record<Left['how'], string> = {
  another: 'not what stood there at the start',
  added: 'added, not there at the start',
  gone: 'taken away',
};

/** The words of a red: the test and the watches it left. */
export function wordsOf(test: string, left: readonly Left[]): string {
  const names = left.map((one) => `${one.name} (${HOW[one.how]})`).join(', ');
  return `${MODULES_WATCH_ROW}: the test "${test}" left a watch on the rules' modules: ${names}. `
    + `buildModules() and ${STUBS_BAG}() hand the same module objects to every ride of a test file, so what a test lays over a module's function and does not take off stays on for every test after it. `
    + 'Take it off in the test that laid it (a `finally`, `onTestFinished`, or `vi.restoreAllMocks()` in an `afterEach`). '
    + `(${MODULES_WATCH_SETUP})`;
}

/** One module the runner has run, as its book shows it. */
export interface Ran { evaluated?: boolean; exports?: Record<string, unknown> | undefined }
/** The runner's book of the modules a test file has run. */
export interface Book { getModulesByFile(file: string): Iterable<Ran> | undefined }

/**
 * The runner's book, or a throw that names what is missing.
 * @param worker what the runner keeps of itself where its test files can reach it (`globalThis.__vitest_worker__`)
 */
export function bookOfTheRunner(worker: unknown): Book {
  const book = (worker as { evaluatedModules?: Partial<Book> } | undefined)?.evaluatedModules;
  if (typeof book?.getModulesByFile !== 'function') {
    throw new Error(`${MODULES_WATCH_ROW}: ${MODULES_WATCH_SETUP} cannot ask the runner which modules a test file has loaded (__vitest_worker__.evaluatedModules.getModulesByFile is not there): the guard of the modules' watches guards nothing with this runner. Mend the guard before any test is trusted.`);
  }
  return book as Book;
}

/** What a file from the repo's top gave when the test file loaded it, by name; undefined where the test file has not loaded it. */
function loaded(book: Book, file: string, name: string): unknown {
  const ran = book.getModulesByFile(resolve(ROOT, file).split('\\').join('/'));
  if (ran === undefined) return undefined;
  for (const one of ran) {
    if (one.evaluated === false || one.exports === undefined || one.exports === null) continue;
    const value = one.exports[name];
    if (value !== undefined) return value;
  }
  return undefined;
}

const isBag = (value: unknown): value is Bag => typeof value === 'object' && value !== null;

const book = bookOfTheRunner((globalThis as { __vitest_worker__?: unknown }).__vitest_worker__);
const brought = broughtBy(readFileSync(resolve(ROOT, REGISTRY_FILE), 'utf8'), REGISTRY_FILE);
/** The modules seen loaded so far, by their name in a red, each with what stood at its start. */
const watched = new Map<string, { module: Bag; start: Start }>();
/** The watches left by tests marked to fail, named when the file ends. */
const owed: string[] = [];

/** Takes into the watch every module the test file has loaded since the last look, as it stands now. */
function look(): void {
  for (const one of brought) {
    if (watched.has(one.name)) continue;
    const module = loaded(book, one.file, one.as);
    if (isBag(module)) watched.set(one.name, { module, start: startOf(module) });
  }
  const bag = loaded(book, STUBS_FILE, STUBS_BAG);
  if (typeof bag !== 'function') return;
  for (const [name, module] of Object.entries((bag as () => Record<string, unknown>)())) {
    if (!watched.has(`${STUB_WORD}${name}`) && isBag(module)) watched.set(`${STUB_WORD}${name}`, { module, start: startOf(module) });
  }
}

/** Every key of the named modules of the watch that is not as at the start. */
function leftOf(names: readonly string[]): Left[] {
  return names.flatMap((name) => {
    const one = watched.get(name);
    return one === undefined ? [] : leftOn(name, one.start, one.module);
  });
}

// Laid first of the hooks that run before a test, so its end's hook runs last of all: after the file's own
// afterEach and after what the test itself asked to run at its end (MEASURED: the runner runs those in the
// order turned round).
beforeEach((ctx) => {
  look();
  const names = [...watched.keys()];
  const before = leftOf(names);
  ctx.onTestFinished(() => {
    const left = leftByTheTest(before, leftOf(names));
    // A module the test itself loaded is taken in as it stands at the test's end (PICK (3)).
    look();
    if (left.length === 0) return;
    const words = wordsOf(ctx.task.name, left);
    if (ctx.task.fails === true) owed.push(words);
    else throw new Error(words);
  });
});

afterAll(() => {
  if (owed.length > 0) throw new Error(`${owed.join('\n')}\n(each of these tests is marked to fail, so the runner would take a red at its end for the failure it expects: the file is red for them instead)`);
});
