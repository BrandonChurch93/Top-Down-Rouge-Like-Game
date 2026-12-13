// The time limits of the tests of the cards and of the chests (the lead's rule of Dec 4, 2026, 1:22 AM MT:
// "A TEST'S TIME LIMIT IS A NAMED NUMBER OF MILLISECONDS OF ITS OWN ... none stands on vitest's own"): every
// test file of the two folders says one of the two named limits of helpers.ts at its head, a file that rides
// the real rules the ride's; and a test is in fact given the limit its file says. The signatures' tests of
// tests/sim/boss ride the role's fixture: each says one named limit of its own, no shorter than a carried
// file's (the lead's word of 3:17 AM MT, by J2's mail of 4:35 AM MT: "no test file stands on vitest's own 5,000").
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
/**
 * The signatures' tests of SIGNS A: lands 2 to 5 of the Skylord, the Warlord, the Runner, the Marksman and
 * the Bombardier (lands 4 and 5 of the last two came with the four cards of DV31, in the larger trial of
 * Dec 4, 2026; the list was widened on that trial's head).
 */
const SIGNS = readdirSync(join(import.meta.dirname, '..', 'boss')).filter((name) => /^(?:skylord|warlord|runner|marksman|bombardier)-la[2-5]\.test\.ts$/.test(name)).map((name) => `tests/sim/boss/${name}`);
/** The five roles SIGNS A signs. */
const ROLES = ['skylord', 'warlord', 'runner', 'marksman', 'bombardier'];
/** The number a file gives a name at its head, in ms. */
const numberOf = (text: string, name: string) => [...text.matchAll(new RegExp(`^const ${name} = ([\\d_]+);$`, 'gm'))].map((m) => Number(m[1]!.replace(/_/g, '')));
/**
 * A file rides the real rules when it makes a sim of them: itself, through the chests' fixtures, or through
 * the lords' union ride (tests/sim/boss/lords/union-ride.ts, lordRide: the real loop with the built modules).
 */
const rides = (text: string) => /\bcreateSim\b/.test(text) || /from '\.\/fixtures'/.test(text) || /\blordRide\b[^;]* from '\.\.\/boss\/lords\/union-ride'/.test(text);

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

  it('there are signatures\' tests of every role of the five', () => {
    for (const role of ROLES) expect(SIGNS.filter((file) => file.includes(`/${role}-la`)).length, role).toBeGreaterThan(0);
  });

  it('every role of the five is kept in the same lands: no role\'s land is left out of the list', () => {
    const landsOf = (role: string) => SIGNS.filter((file) => file.includes(`/${role}-la`)).map((file) => file.slice(file.indexOf('-la'), file.indexOf('.test.ts'))).sort();
    for (const role of ROLES) expect(landsOf(role), role).toEqual(landsOf(ROLES[0]!));
  });

  it.each(SIGNS)('%s says one named limit of its own at its head, no shorter than a carried file\'s', (file) => {
    const text = readText(file);
    const names = said(text);
    expect(names).toHaveLength(1);
    const ms = numberOf(text, names[0]!);
    expect(ms).toHaveLength(1);
    expect(Number.isInteger(ms[0])).toBe(true);
    expect(ms[0]).toBeGreaterThanOrEqual(CARRIED_FILE_MS);
  });

  it('a test is given the limit its file says', (ctx) => {
    expect((ctx.task as { timeout?: number }).timeout).toBe(CARRIED_FILE_MS);
  });
});
