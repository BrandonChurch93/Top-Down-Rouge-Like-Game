// The time limits of the tests of the cards and of the chests (the lead's rule of Dec 4, 2026, 1:22 AM MT:
// "A TEST'S TIME LIMIT IS A NAMED NUMBER OF MILLISECONDS OF ITS OWN ... none stands on vitest's own"): every
// test file of the two folders says one of the two named limits of helpers.ts at its head, a file that rides
// the real rules the ride's; and a test is in fact given the limit its file says.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { CARRIED_FILE_MS, REAL_RIDE_MS, readText } from './helpers';

/** This file reads the test files themselves: carried files. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

const FOLDERS = ['tests/sim/cards', 'tests/sim/chests'];
const files = FOLDERS.flatMap((folder) => readdirSync(join(import.meta.dirname, '..', '..', '..', folder)).filter((name) => name.endsWith('.test.ts')).map((name) => `${folder}/${name}`));
/** The limit a file says: the name in its one call of vi.setConfig. */
const said = (text: string) => [...text.matchAll(/^vi\.setConfig\(\{ testTimeout: (\w+) \}\);$/gm)].map((m) => m[1]);
/** A file rides the real rules when it makes a sim of them, itself or through the chests' fixtures. */
const rides = (text: string) => /\bcreateSim\b/.test(text) || /from '\.\/fixtures'/.test(text);

describe('the time limits of the tests of the cards and of the chests', () => {
  it('the two limits are the lead\'s: the ride\'s the longer', () => {
    expect(REAL_RIDE_MS).toBeGreaterThan(CARRIED_FILE_MS);
    expect(Number.isInteger(REAL_RIDE_MS) && Number.isInteger(CARRIED_FILE_MS)).toBe(true);
  });

  it('there are test files in both folders', () => {
    for (const folder of FOLDERS) expect(files.filter((file) => file.startsWith(`${folder}/`)).length).toBeGreaterThan(0);
  });

  it.each(files)('%s says one named limit at its head, the ride\'s where it rides the real rules', (file) => {
    const text = readText(file);
    expect(said(text)).toEqual([rides(text) ? 'REAL_RIDE_MS' : 'CARRIED_FILE_MS']);
  });

  it('a test is given the limit its file says', (ctx) => {
    expect((ctx.task as { timeout?: number }).timeout).toBe(CARRIED_FILE_MS);
  });
});
