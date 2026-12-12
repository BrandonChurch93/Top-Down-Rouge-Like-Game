// No test of G3's files stands on vitest's own time limit (the lead's rule of Dec 4, 2026, 1:22 AM MT: "A
// TEST'S TIME LIMIT IS A NAMED NUMBER OF MILLISECONDS OF ITS OWN [...] none stands on vitest's own 5,000"). The
// way is G's (tests/ui/fit/limit-files.ts, tests/ui/limits.test.ts): a test file takes the least limit of a
// test that reads files by its FIRST import, and a walk that names its own names it in tests/ui/fit/patience.ts.
// G's test counts the files that take it; this one holds every file of G3 to it. The files are read as text.
import './fit/limit-files';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const HERE = dirname(fileURLToPath(import.meta.url));
const BINDERS = join(HERE, 'binders');
const TEST_FILE = /\.test\.ts$/;
/** G3's binder tests are the ones that stand on G3's helpers; the painter's tests and these are the rest. */
const MINE_BY_IMPORT = /from '\.\/(?:binders\/)?screens3_helpers'/;
const MINE_BY_NAME = /^(?:paint-.+|line-break|kit_lacking|own-words|limits3)\.test\.ts$/;
/** The first import of a file, whatever it is. */
const FIRST_IMPORT = /^import\b[^;]*;/m;
// The least of a test that reads the carried files, or the longer least of one that rides the real loop
// (tests/ui/fit/limit-loop.ts): a file that takes the longer stands on no limit of vitest's own either. (Judged
// wrongly before: tests/ui/binders/pause-fused-row.test.ts, the cards' builder's, rides the loop and takes it.)
const TAKES_THE_LEAST = /^import '(?:\.\.?\/)+fit\/limit-(?:files|loop)';$/;
/** A limit typed as a number behind a test's body. */
const TYPED_LIMIT = /\}\s*,\s*[\d_]+\s*,?\s*\)\s*;/g;

const testFilesOf = (dir: string): string[] =>
  readdirSync(dir).filter((name) => TEST_FILE.test(name)).map((name) => join(dir, name));
const mine = (): string[] => {
  const byImport = [...testFilesOf(BINDERS), ...testFilesOf(HERE)].filter((path) => MINE_BY_IMPORT.test(readFileSync(path, 'utf8')));
  const byName = testFilesOf(HERE).filter((path) => MINE_BY_NAME.test(path.slice(HERE.length + 1)));
  return [...new Set([...byImport, ...byName])].sort();
};
const short = (path: string): string => path.slice(HERE.length + 1);

describe("the time limit of G3's tests", () => {
  it('is taken by the first import of every test file of G3', () => {
    const files = mine();
    expect(files.length).toBeGreaterThan(0);
    const without = files.filter((path) => !TAKES_THE_LEAST.test(FIRST_IMPORT.exec(readFileSync(path, 'utf8'))?.[0] ?? ''));
    expect(without.map(short)).toEqual([]);
  });

  it('is nowhere a typed number behind a test: a test that names its own names it', () => {
    const typed = mine().flatMap((path) => [...readFileSync(path, 'utf8').matchAll(TYPED_LIMIT)].map((found) => `${short(path)}: ${found[0]}`));
    expect(typed).toEqual([]);
  });
});
