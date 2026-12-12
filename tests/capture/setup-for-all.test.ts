// THE RUNNER READS THE SETUP OF "NOT JUDGED" BEFORE EVERY TEST FILE (row O2013; the lead's cap67 of Dec 10,
// 2026, 9:59 PM MT: "YES to ONE LINE in vite.config.ts, not 62 lines in other owners files").
//
// Why: the test files of other owners that read a stored ride load it by helpers of their own and not through
// the capture's file, so the capture's refusal does not reach them; the one place for all of them is the
// runner's own list of the files it reads before a test file's cases.
//
// What is held here:
//   - the test block of vite.config.ts names the setup, once, by `setupFiles`;
//   - the runner read it before THIS file, which does not load it by a line of its own and loads no file
//     that does: the setup leaves a mark on the globals of the runner's file, and the mark stands here;
// This file reads no stored ride and is of no list of those that do: its cases are run on any data, also
// where the data on disk is turned (MEASURED so; a case here that asked the tree for the MANIFEST's data would
// go red there, and that is held in data-on-disk.test.ts, which is not judged on such a disk).
// What is held beside it, in data-on-disk.test.ts: which test files of the whole tree the setup skips where
// the data is turned (the keeper's list and the files that load it by their own line, no other), and that
// it skips none on the MANIFEST's data.
// No number of the game is typed here.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { at } from '../../tools/lib.mjs';
import { NOT_JUDGED_SETUP_FILE, NOT_JUDGED_SETUP_READ } from '../../tools/lib/judged-data.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests read two files of the repo (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT: at least 60,000 for a test that reads packs or files, none on the runner's own limit).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

/** The runner's settings, from the repo's top; this file, from the repo's top. */
const RUNNER = 'vite.config.ts';
const SELF = 'tests/capture/setup-for-all.test.ts';
/** How the line of the runner's settings that names the setups begins: the capture's setup FIRST (the lead's cap67: one line; his ct112 and tb223 for a second name on it: "the first name stays as it is and first"). */
const LINE_BEGINS = `setupFiles: ['${NOT_JUDGED_SETUP_FILE}'`;
/** How that line ends: one list, on one line. */
const LINE_ENDS = '],';
/** True for a line that names the capture's setup first: alone, or with another name after a comma. */
const namesItFirst = (line: string): boolean => line.startsWith(LINE_BEGINS) && line.endsWith(LINE_ENDS) && (line.length === LINE_BEGINS.length + LINE_ENDS.length || line.slice(LINE_BEGINS.length).startsWith(", '"));
/** The setup's name as a test file of its folder would load it: without its folder and its ending. */
const LOADED_AS = `./${NOT_JUDGED_SETUP_FILE.split('/').pop()!.replace(/\.ts$/, '')}'`;

/** The lines of the block `test: { ... }` of the runner's settings, without the two that open and close it. */
function testBlock(text: string): string[] {
  const lines = text.split('\n');
  const from = lines.findIndex((line) => /^\s*test: \{$/.test(line));
  expect(from, `${RUNNER} holds a block that begins with the line "test: {"`).toBeGreaterThan(-1);
  const indent = lines[from]!.length - lines[from]!.trimStart().length;
  const to = lines.findIndex((line, i) => i > from && line === `${' '.repeat(indent)}},`);
  expect(to, `the block "test: {" of ${RUNNER} closes at its own indent`).toBeGreaterThan(from);
  return lines.slice(from + 1, to).map((line) => line.trim());
}

describe('the setup that says NOT JUDGED, read by the runner before every test file', () => {
  it('is named FIRST in the one setupFiles line of the test block of vite.config.ts, once, and nowhere else in the file', () => {
    const text = readFileSync(at(RUNNER), 'utf8');
    expect(testBlock(text).filter(namesItFirst), `the test block of ${RUNNER} holds one line that begins "${LINE_BEGINS}" and ends "${LINE_ENDS}"`).toHaveLength(1);
    expect(text.split(NOT_JUDGED_SETUP_FILE)).toHaveLength(2);
    expect(text.split('setupFiles')).toHaveLength(2);
  });

  it('was read before this file, which does not load it by a line of its own', () => {
    expect(readFileSync(at(SELF), 'utf8').includes(LOADED_AS), `${SELF} loads the setup itself`).toBe(false);
    expect((globalThis as Record<symbol, unknown>)[NOT_JUDGED_SETUP_READ], `the runner read ${NOT_JUDGED_SETUP_FILE} before ${SELF}`).toBe(true);
  });
});
