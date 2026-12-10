// EVERY TEST FILE OF tests/capture NAMES ITS OWN TIME LIMIT (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: a
// test that reads packs or pictures names at least 60,000 ms, one that rides the real loop at least 240,000,
// and none stands on the runner's own limit).
// Why this file: the whole gate of main d76bc4f5 (Dec 6, 2026, 7:46 PM MT) was red on
// tests/capture/walk-holds.test.ts, "says so of every file of the tree ...": 10,943 ms in the whole run,
// over the runner's own 5,000 ms; 1,540 ms alone. The file read every layout file of the tree and named no
// limit. Fourteen files of this folder named none, and two named one for their cases and none for their
// hooks. A file is held to ONE form, the one the folder's other files already use:
//   const SOME_NAME_MS = <a whole number>;
//   vi.setConfig({ testTimeout: SOME_NAME_MS, hookTimeout: SOME_NAME_MS });
// What is held: each of the two is a constant the file itself declares as a plain whole number, at or over
// the rule's lower floor. What is NOT held: that a file riding the real loop names the higher floor; that is
// not read from a file's text, and stays the eye's.
// No number of the game is typed here: the floor is the lead's rule, a number of the machine's time.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { at } from '../../tools/lib.mjs';

/** The lower floor of the lead's rule 1, in the machine's milliseconds. */
const RULE_FLOOR_MS = 60_000;

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: it reads every test file of its folder (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000
 * for such a test, none on the runner's own limit).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

/** This folder, from the repo's root. */
const FOLDER = 'tests/capture';
/** What ends the name of a test file. */
const TEST_FILE = '.test.ts';
/** This file, from the repo's root. */
const SELF = `${FOLDER}/time-limits${TEST_FILE}`;

/** The one form of a file's limit, at the start of a line of its own: the two names it gives the runner. */
const SET = /^vi\.setConfig\(\{\s*testTimeout:\s*([A-Za-z_][A-Za-z0-9_]*),\s*hookTimeout:\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}\)/m;

/** The whole number a file declares under a name as `const NAME = 60_000;`, or null where it declares none so. */
function declared(text: string, name: string): number | null {
  const found = new RegExp(`^const ${name} = ([0-9][0-9_]*);`, 'm').exec(text);
  return found === null ? null : Number(found[1]!.replaceAll('_', ''));
}

/** What a test file's text lacks of its own time limit, in words, or null where it lacks nothing. */
function lacks(text: string, floorMs: number): string | null {
  const set = SET.exec(text);
  if (set === null) return 'names no time limit of its own (vi.setConfig({ testTimeout: NAME, hookTimeout: NAME }))';
  for (const [what, name] of [['testTimeout', set[1]!], ['hookTimeout', set[2]!]] as const) {
    const ms = declared(text, name);
    if (ms === null) return `gives ${what} the name ${name}, which it does not declare as a plain whole number`;
    if (ms < floorMs) return `gives ${what} ${ms} ms (${name}), under the rule's ${floorMs} ms`;
  }
  return null;
}

/** Every test file of the folder, at any depth, from the repo's root, in one order. */
function testFiles(): string[] {
  return (readdirSync(at(FOLDER), { recursive: true }) as string[])
    .map((f) => join(FOLDER, f).split('\\').join('/'))
    .filter((f) => f.endsWith(TEST_FILE))
    .sort();
}

describe('a test file\'s own time limit', () => {
  it('is read from the one form: a declared whole number given to the tests and to the hooks', () => {
    const whole = `const A_LIMIT_MS = ${RULE_FLOOR_MS};\nvi.setConfig({ testTimeout: A_LIMIT_MS, hookTimeout: A_LIMIT_MS });\n`;
    expect(lacks(whole, RULE_FLOOR_MS)).toBeNull();
    // With an underscore in the number, as the folder writes it.
    const written = String(RULE_FLOOR_MS).replace(/(\d{3})$/, '_$1');
    expect(written).toContain('_');
    expect(lacks(`const A_LIMIT_MS = ${written};\nvi.setConfig({ testTimeout: A_LIMIT_MS, hookTimeout: A_LIMIT_MS });\n`, RULE_FLOOR_MS)).toBeNull();
    // Not in a comment: the form stands at the start of a line of its own.
    expect(lacks(`const A_LIMIT_MS = ${RULE_FLOOR_MS};\n// vi.setConfig({ testTimeout: A_LIMIT_MS, hookTimeout: A_LIMIT_MS });\n`, RULE_FLOOR_MS)).toMatch(/names no time limit of its own/);
    // Two names, each declared.
    expect(lacks(`const A_MS = ${RULE_FLOOR_MS};\nconst B_MS = ${RULE_FLOOR_MS + 1};\nvi.setConfig({ testTimeout: A_MS, hookTimeout: B_MS });\n`, RULE_FLOOR_MS)).toBeNull();
  });

  it('says what a file lacks: no limit at all, a name it does not declare, a limit under the floor', () => {
    expect(lacks('import { it } from \'vitest\';\nit(\'a case\', () => {}, 60000);\n', RULE_FLOOR_MS)).toMatch(/names no time limit of its own/);
    expect(lacks('vi.setConfig({ testTimeout: A_MS, hookTimeout: A_MS });\n', RULE_FLOOR_MS)).toMatch(/testTimeout the name A_MS, which it does not declare/);
    expect(lacks(`const A_MS = OTHER;\nvi.setConfig({ testTimeout: A_MS, hookTimeout: A_MS });\n`, RULE_FLOOR_MS)).toMatch(/does not declare as a plain whole number/);
    expect(lacks(`const A_MS = ${RULE_FLOOR_MS};\nconst B_MS = ${RULE_FLOOR_MS - 1};\nvi.setConfig({ testTimeout: A_MS, hookTimeout: B_MS });\n`, RULE_FLOOR_MS))
      .toBe(`gives hookTimeout ${RULE_FLOOR_MS - 1} ms (B_MS), under the rule's ${RULE_FLOOR_MS} ms`);
    expect(lacks(`const A_MS = ${RULE_FLOOR_MS - 1};\nvi.setConfig({ testTimeout: A_MS, hookTimeout: A_MS });\n`, RULE_FLOOR_MS)).toMatch(/gives testTimeout/);
  });
});

describe('the test files of tests/capture', () => {
  const files = testFiles();

  it('are found, this file among them', () => {
    expect(files).toContain(SELF);
    expect(files.length).toBeGreaterThan(1);
  });

  it('each name their own time limit, at or over the rule\'s floor, for their tests and for their hooks', () => {
    const faults = files
      .map((f) => [f, lacks(readFileSync(at(f), 'utf8'), RULE_FLOOR_MS)] as const)
      .filter(([, lack]) => lack !== null)
      .map(([f, lack]) => `${f} ${lack}`);
    expect(faults).toEqual([]);
  });
});
