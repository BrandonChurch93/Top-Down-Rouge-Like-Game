// Row O2896, its last clause (the keeper's pick 2101, Dec 13, 2026): "WHAT ELSE OF THE DEVELOPMENT PAGES RIDES
// WITH THE BUILD TOOL'S DEVELOPMENT FLAG TRUE WAS NOT LOOKED AT". The rest of the row is met and under main:
// tests/tools/build-same.test.ts lays the site for a caller that carries NODE_ENV=development and PRINTS the
// modules of the bundle that read a word the bundler sets by it; it judges none of them, and it is a build, so
// it rides only where a build may. This file looks, with no build: every module of src/ that reads such a word.
//
// WHAT IS THERE TODAY, READ (Dec 13, 2026): one line, the same in each module that has it,
//   const WHOLE: boolean = import.meta.env.SSR || import.meta.env.DEV;
// under Node and the development server every layout file of that module is here from the first (an eager
// glob); in the built site none is, and the page loads them. So a page of the development server shows nothing
// of how the built site holds or loads those files: that is all that rides with the flag, and it is the same
// in every reader. A module that reads the flag in ANOTHER way (draws, counts or steps otherwise in
// development) is what the row feared, and is a red here until its line is named below with what it does.
//
// PICK (the row names no guard; kit/08-BUILD-ORDER.md names none): the guard holds the FORM of the line and
// keeps no list of files, so a new module of the same kind asks nothing of its builder. Easy to undo: KNOWN.
// The three words are those of tests/tools/build-same.test.ts (FLAG_WORDS), written again here because that
// file exports nothing; it reads a module's whole text, this one its code alone (comments, strings, templates out).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { codeOf } from '../../tools/skips.mjs';

/** The time limit of every test of this file, in milliseconds: it reads every file of code under src/. */
const FILE_LIMIT_MS = 120 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
/** The words by which a module reads what the bundler sets from NODE_ENV. */
const DEV_WORDS = [/import\.meta\.env\.(DEV|PROD|MODE)\b/, /process\.env\.NODE_ENV\b/, /import\.meta\.hot\b/];
/** The forms of a line that are read and named above: the whole line of code, trimmed. */
const KNOWN = [/^const WHOLE: boolean = import\.meta\.env\.SSR \|\| import\.meta\.env\.DEV;$/];
const ENDINGS = /\.(ts|tsx|mts|mjs|js)$/;

/** The lines of code of a text that read such a word: the line's number and its code, trimmed. */
const readsIn = (text: string): { line: number, code: string }[] => codeOf(text).code.split('\n')
  .flatMap((code, i) => (DEV_WORDS.some((w) => w.test(code)) ? [{ line: i + 1, code: code.trim() }] : []));

/** Every file of code under a folder, from the repo's root, sorted. */
const filesOf = (dir: string): string[] => readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
  const path = `${dir}/${e.name}`;
  if (e.isDirectory()) return filesOf(path);
  return ENDINGS.test(e.name) ? [path] : [];
}).sort();

describe('what rides with the bundler\'s development flag in src/ (row O2896)', () => {
  it('reads a line of code that reads the flag, and no comment and no string', () => {
    expect(readsIn('const WHOLE: boolean = import.meta.env.SSR || import.meta.env.DEV;').map((r) => r.line)).toEqual([1]);
    expect(readsIn('// as the top bars: import.meta.env.DEV\nconst a = \'process.env.NODE_ENV\';')).toEqual([]);
    expect(readsIn('\nif (import.meta.hot) import.meta.hot.accept();')).toEqual([{ line: 2, code: 'if (import.meta.hot) import.meta.hot.accept();' }]);
    expect(readsIn('const review = import.meta.env.VITE_REVIEW_COPY === \'1\';\nconst s = import.meta.env.SSR;')).toEqual([]);
    expect(readsIn('const m = import.meta.env.MODE;\nconst p = process.env.NODE_ENV === \'production\';').map((r) => r.line)).toEqual([1, 2]);
  });

  it('names as unknown a line that reads the flag another way', () => {
    const strange = readsIn('const WHOLE: boolean = import.meta.env.SSR || import.meta.env.DEV;\nif (import.meta.env.DEV) drawMore();');
    expect(strange.filter((r) => !KNOWN.some((k) => k.test(r.code))).map((r) => r.line)).toEqual([2]);
  });

  it('finds the flag read in src/, and by the known line alone', () => {
    const files = filesOf('src');
    const readers = files.flatMap((file) => readsIn(readFileSync(join(ROOT, file), 'utf8')).map((r) => ({ file, ...r })));
    console.log(`dev-word: of ${files.length} files of code under src/, ${new Set(readers.map((r) => r.file)).size} read a word the bundler sets by NODE_ENV: ${[...new Set(readers.map((r) => r.file))].join(', ')}`);
    expect(readers.length).toBeGreaterThan(0);
    expect(readers.filter((r) => !KNOWN.some((k) => k.test(r.code))).map((r) => `${r.file} l.${r.line}: ${r.code}`)).toEqual([]);
  });
});
