// No test of G3's files stands on vitest's own time limit (the lead's rule of Dec 4, 2026, 1:22 AM MT: "A
// TEST'S TIME LIMIT IS A NAMED NUMBER OF MILLISECONDS OF ITS OWN [...] none stands on vitest's own 5,000"). The
// way is G's (tests/ui/fit/limit-files.ts, tests/ui/limits.test.ts): a test file takes the least limit of a
// test that reads files by its FIRST import, and a walk that names its own names it in tests/ui/fit/patience.ts.
// G's test counts the files that take it; this one holds every file of G3 to it. The files are read as text.
//
// A HOOK IS HELD TOO (Dec 13, 2026): vitest gives a hook a limit of its own, apart from a test's, and a file
// that sets the tests' limit alone leaves its hooks on it. Most hooks of G3 load the library, which is the slow
// step of a file. A hook stands on a named limit where it names one behind its body, where its file sets the
// hooks' limit by a name above its first hook, or where the module of its first import sets it.
//
// EVERY READER HAS ITS MADE CASE below: a made file that breaks the clause is named, one that keeps it is not.
// The made files are put together from parts, so that this file, which the guard reads too, holds none whole.
import './fit/limit-files';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { READS_FILES_MS } from './fit/patience';

const HERE = dirname(fileURLToPath(import.meta.url));
const BINDERS = join(HERE, 'binders');
/** The tests of the kit's register (src/ui/kit-register.ts, G3's by the lead's ruling) stand in a folder of their own: every test file of it is G3's. */
const KIT_REGISTER = join(HERE, 'kit-register');
const TEST_FILE = /\.test\.ts$/;
/**
 * G3's binder tests are the ones that stand on G3's helpers; the rest are known by their names: the painter's
 * tests, the seat's (src/ui/seat.ts), the tests of a word's middle on its container (tests/ui/words-middle.mjs)
 * and these.
 */
const MINE_BY_IMPORT = /from '\.\/(?:binders\/)?screens3_helpers'/;
const MINE_BY_NAME = /^(?:paint-.+|line-break|kit_lacking|own-words|limits3|seat(?:-.+|ed-caps)?|words-middle(?:-.+)?)\.test\.ts$/;
const mineByName = (name: string): boolean => MINE_BY_NAME.test(name);
/** The first import of a file, whatever it is. */
const FIRST_IMPORT = /^import\b[^;]*;/m;
// The least of a test that reads the carried files, or the longer least of one that rides the real loop
// (tests/ui/fit/limit-loop.ts): a file that takes the longer stands on no limit of vitest's own either. (Judged
// wrongly before: tests/ui/binders/pause-fused-row.test.ts, the cards' builder's, rides the loop and takes it.)
// What it catches is the module, as the import writes it.
const TAKES_THE_LEAST = /^import '((?:\.\.?\/)+fit\/limit-(?:files|loop))';$/;
/** A limit typed as a number behind a test's body. */
const TYPED_LIMIT = /\}\s*,\s*[\d_]+\s*,?\s*\)\s*;/g;
/** A hook's first line: it is called where a line begins, and what stands before it is its depth. */
const HOOK_BEGINS = /^(\s*)(?:beforeAll|beforeEach|afterAll|afterEach)\(/;
/** A call that ends on its line. */
const CALL_ENDS = /\)\s*;\s*$/;
/** A limit named behind a body, where the call ends. */
const NAMED_BEHIND = /\}\s*,\s*[A-Za-z_$][\w$.]*\s*\)\s*;\s*$/;
/** The hooks' limit of a whole file, set by a name. */
const SETS_HOOKS_LIMIT = /vi\.setConfig\(\{[^}]*\bhookTimeout:\s*[A-Za-z_$][\w$.]*\s*[,}]/;

const firstImportOf = (text: string): string => FIRST_IMPORT.exec(text)?.[0] ?? '';
/** The module a text takes the least from by its first import, as the import writes it; nothing where it takes none. */
const leastTakenBy = (text: string): string => TAKES_THE_LEAST.exec(firstImportOf(text))?.[1] ?? '';
/** The limits a text types as numbers behind a test, each as it stands. */
const typedLimitsOf = (text: string): string[] => [...text.matchAll(TYPED_LIMIT)].map((found) => found[0]);
/** Whether a line opens as many brackets as it closes: only such a line can hold a whole call. */
const closesWhatItOpens = (line: string): boolean => line.split('(').length === line.split(')').length;
/** The last line of the hook that begins at `at`: its own where the whole call stands on it, else the first after it that closes at its depth. */
const hookEndsAt = (lines: readonly string[], at: number): number => {
  const first = lines[at] ?? '';
  if (CALL_ENDS.test(first) && closesWhatItOpens(first)) return at;
  const depth = HOOK_BEGINS.exec(first)?.[1] ?? '';
  const closes = lines.findIndex((line, n) => n > at && line.startsWith(`${depth}}`));
  return closes < 0 ? at : closes;
};
/**
 * The hooks of a text that stand on vitest's own hook limit, each by its line and as it begins. None where the
 * text sets the hooks' limit by a name above its first hook, or where `taken`, the text of the module of its
 * first import, sets it.
 */
const hooksOnVitestsOwn = (text: string, taken: string): string[] => {
  const lines = text.split('\n');
  const firstHook = lines.findIndex((line) => HOOK_BEGINS.test(line));
  if (firstHook < 0 || SETS_HOOKS_LIMIT.test(taken) || SETS_HOOKS_LIMIT.test(lines.slice(0, firstHook).join('\n'))) return [];
  return lines.flatMap((line, at) =>
    HOOK_BEGINS.test(line) && !NAMED_BEHIND.test(lines[hookEndsAt(lines, at)] ?? '') ? [`l.${at + 1}: ${line.trim()}`] : [],
  );
};

const testFilesOf = (dir: string): string[] =>
  readdirSync(dir).filter((name) => TEST_FILE.test(name)).map((name) => join(dir, name));
const mine = (): string[] => {
  const byImport = [...testFilesOf(BINDERS), ...testFilesOf(HERE)].filter((path) => MINE_BY_IMPORT.test(readFileSync(path, 'utf8')));
  const byName = testFilesOf(HERE).filter((path) => mineByName(path.slice(HERE.length + 1)));
  return [...new Set([...byImport, ...byName, ...testFilesOf(KIT_REGISTER)])].sort();
};
const short = (path: string): string => path.slice(HERE.length + 1);
/** The text of the module a file takes the least from; nothing where it takes none. */
const takenBy = (path: string, text: string): string => {
  const taken = leastTakenBy(text);
  return taken === '' ? '' : readFileSync(join(dirname(path), `${taken}.ts`), 'utf8');
};

// THE MADE FILES. A line of a made file is a string here, so no line of this file begins as one of them does.
const made = (...lines: string[]): string => lines.join('\n');
const TAKES_FILES = "import './fit/limit-files';";
// The longer least is named in parts: the apps builder's test (tests/ui/limits.test.ts) counts a file that holds
// the import of both as one that takes both, and this file takes the shorter alone.
const THE_LOOPS_FROM_BELOW = ['../fit/limit', 'loop'].join('-');
const TAKES_LOOP_FROM_BELOW = `import '${THE_LOOPS_FROM_BELOW}';`;
const TAKES_ANOTHER = "import { expect, it } from 'vitest';";
/** A limit typed as a number behind a body, and the same limit named: the number is read by its name. */
const TYPED_BEHIND = ['}', ` ${READS_FILES_MS}`].join(',') + ');';
const NAMED = ['}', ' READS_FILES_MS'].join(',') + ');';
const BARE = '});';
const HOOK = 'beforeAll(async () => {';
const HOOK_DEEPER = `  ${HOOK}`;
const BODY = "  pixi = await import('pixi.js');";
const BODY_DEEPER = `  ${BODY}`;
const HOOK_ON_A_LINE = 'beforeEach(() => { turns = reset(); ';
const TEST = "it('reads', () => {";
const SETS_TESTS_ALONE = 'vi.setConfig({ testTimeout: READS_FILES_MS });';
const SETS_HOOKS_TOO = 'vi.setConfig({ testTimeout: READS_FILES_MS, hookTimeout: READS_FILES_MS });';
const SETS_HOOKS_ALONE = 'vi.setConfig({ hookTimeout: READS_FILES_MS });';

describe("the time limit of G3's tests", () => {
  it('is taken by the first import of every test file of G3', () => {
    const files = mine();
    expect(files.length).toBeGreaterThan(0);
    const without = files.filter((path) => leastTakenBy(readFileSync(path, 'utf8')) === '');
    expect(without.map(short)).toEqual([]);
  });

  it('is nowhere a typed number behind a test: a test that names its own names it', () => {
    const typed = mine().flatMap((path) => typedLimitsOf(readFileSync(path, 'utf8')).map((found) => `${short(path)}: ${found}`));
    expect(typed).toEqual([]);
  });

  it('is held by every hook too: none of a file of G3 stands on the hook limit of vitest itself', () => {
    const bare = mine().flatMap((path) => {
      const text = readFileSync(path, 'utf8');
      return hooksOnVitestsOwn(text, takenBy(path, text)).map((hook) => `${short(path)} ${hook}`);
    });
    expect(bare).toEqual([]);
  });
});

describe("the list of G3's test files the guard reads", () => {
  it("holds the seat's tests, the tests of a word's middle and the kit register's folder beside the binders' and the painter's", () => {
    const names = mine().map(short);
    const kinds: [string, (name: string) => boolean][] = [
      ['binders', (name) => name.startsWith(`${short(BINDERS)}/`)],
      ['kit-register', (name) => name.startsWith(`${short(KIT_REGISTER)}/`)],
      ['paint', (name) => name.startsWith('paint-')],
      ['seat', (name) => name.startsWith('seat')],
      ['words-middle', (name) => name.startsWith('words-middle')],
    ];
    console.log(`limits3: the guard reads ${names.length} test files of G3: ${kinds.map(([kind, is]) => `${kind} ${names.filter(is).length}`).join(', ')}`);
    expect(kinds.filter(([, is]) => !names.some(is)).map(([kind]) => kind)).toEqual([]);
    // Every test file of the kit register's folder is on the list, and this file is.
    expect(testFilesOf(KIT_REGISTER).map(short).filter((name) => !names.includes(name))).toEqual([]);
    expect(names).toContain(short(fileURLToPath(import.meta.url)));
  });

  it('a made name: a test file of the seat, of the seated capitals, of a word\'s middle and of the painter is G3\'s; a file that is no test, or another\'s by its name, is not', () => {
    const test = (name: string): string => `${name}.test.ts`;
    expect(['seat', 'seat-made', 'seated-caps', 'words-middle', 'words-middle-made', 'paint-made', 'line-break'].map(test).filter((name) => !mineByName(name))).toEqual([]);
    expect(['seats', 'seated', 'words-middles', 'words', 'paint', 'kit-made', 'made'].map(test).filter(mineByName)).toEqual([]);
    expect(['seat-made.ts', 'words-middle.mjs', 'seat-made.test.tsx'].filter(mineByName)).toEqual([]);
  });
});

describe('the readers of the guard, each on made files', () => {
  it('the first import: a made file that takes the least is read to take it, from here and from a folder below', () => {
    expect(leastTakenBy(made(TAKES_FILES, TAKES_ANOTHER))).toBe('./fit/limit-files');
    expect(leastTakenBy(made(TAKES_LOOP_FROM_BELOW, TAKES_ANOTHER))).toBe(THE_LOOPS_FROM_BELOW);
  });

  it('the first import: a made file that takes the least second, or not at all, is read to take none', () => {
    expect(leastTakenBy(made(TAKES_ANOTHER, TAKES_FILES))).toBe('');
    expect(leastTakenBy(made(TAKES_ANOTHER))).toBe('');
    expect(leastTakenBy('')).toBe('');
  });

  it('the typed limit: a number behind a made test is named as it stands, and a name behind it is not', () => {
    expect(typedLimitsOf(made(TAKES_FILES, TEST, TYPED_BEHIND))).toEqual([TYPED_BEHIND]);
    expect(typedLimitsOf(made(TAKES_FILES, TEST, NAMED, TEST, BARE))).toEqual([]);
  });

  it('the hook: one with no limit behind its body is named by its line, at the edge and deeper', () => {
    expect(hooksOnVitestsOwn(made(TAKES_FILES, HOOK, BODY, BARE), SETS_TESTS_ALONE)).toEqual([`l.2: ${HOOK}`]);
    expect(hooksOnVitestsOwn(made(TAKES_FILES, HOOK_DEEPER, BODY_DEEPER, `  ${BARE}`, TEST, NAMED), SETS_TESTS_ALONE)).toEqual([`l.2: ${HOOK}`]);
  });

  it('the hook: one with a named limit behind its body is not named, and a test named after it lends it nothing', () => {
    expect(hooksOnVitestsOwn(made(TAKES_FILES, HOOK, BODY, NAMED), SETS_TESTS_ALONE)).toEqual([]);
    expect(hooksOnVitestsOwn(made(TAKES_FILES, HOOK, BODY, BARE, TEST, NAMED), SETS_TESTS_ALONE)).toEqual([`l.2: ${HOOK}`]);
  });

  it('the hook on one line: named where no limit ends it, not named where one does', () => {
    const bare = `${HOOK_ON_A_LINE}${BARE}`;
    expect(hooksOnVitestsOwn(made(TAKES_FILES, bare), SETS_TESTS_ALONE)).toEqual([`l.2: ${bare}`]);
    expect(hooksOnVitestsOwn(made(TAKES_FILES, `${HOOK_ON_A_LINE}${NAMED}`), SETS_TESTS_ALONE)).toEqual([]);
  });

  it("the file's own setting: above the first hook it holds every hook, below it it holds none", () => {
    expect(hooksOnVitestsOwn(made(TAKES_FILES, SETS_HOOKS_ALONE, HOOK, BODY, BARE), SETS_TESTS_ALONE)).toEqual([]);
    expect(hooksOnVitestsOwn(made(TAKES_FILES, HOOK, BODY, BARE, SETS_HOOKS_ALONE), SETS_TESTS_ALONE)).toEqual([`l.2: ${HOOK}`]);
  });

  it("the module's setting: one that sets the hooks' limit holds every hook, one that sets the tests' alone holds none", () => {
    expect(hooksOnVitestsOwn(made(TAKES_FILES, HOOK, BODY, BARE), SETS_HOOKS_TOO)).toEqual([]);
    expect(hooksOnVitestsOwn(made(TAKES_FILES, HOOK, BODY, BARE), SETS_TESTS_ALONE)).toEqual([`l.2: ${HOOK}`]);
    expect(hooksOnVitestsOwn(made(TAKES_FILES, HOOK, BODY, BARE), '')).toEqual([`l.2: ${HOOK}`]);
  });

  it('a file with no hook names none, whatever it sets', () => {
    expect(hooksOnVitestsOwn(made(TAKES_FILES, TEST, BARE), SETS_TESTS_ALONE)).toEqual([]);
  });
});
