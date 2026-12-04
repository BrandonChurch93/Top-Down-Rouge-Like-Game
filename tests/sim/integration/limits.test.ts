// The lead's rule (1) of Dec 4, 2026, 1:22 AM MT, held over the three folders of the contract, the loop and
// the bed: every test file names its time limit at its head, by rideLimit() or readLimit() of limits.ts,
// so none stands on vitest's own; and a file that rides the loop, itself or by a helper of its folder, names
// the ride's.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BED_MS, READ_MS, RIDE_MS, readLimit } from './limits';

readLimit();

const SIM_TESTS = join(import.meta.dirname, '..');
const FOLDERS = ['contract', 'loop', 'integration'];
/** The words by which a file steps a sim: the loop's own maker, its step, and the bed's two makers of a run. */
const RIDES = /\bcreateSim\(|\.step\(|\bbedRun\(|\bbedSuite\(/;
const CALL = /^(rideLimit|readLimit)\(\);$/gm;
const LOCAL = /from '\.\/([\w-]+)'/g;

interface TestFile { path: string; text: string; rides: boolean; calls: string[] }

function filesOf(): TestFile[] {
  const out: TestFile[] = [];
  for (const folder of FOLDERS) {
    const dir = join(SIM_TESTS, folder);
    const names = readdirSync(dir).filter((name) => name.endsWith('.ts')).sort();
    const texts = new Map(names.map((name) => [name, readFileSync(join(dir, name), 'utf8')]));
    const helperRides = (name: string): boolean => RIDES.test(texts.get(`${name}.ts`) ?? '');
    for (const name of names) {
      if (!name.endsWith('.test.ts')) continue;
      const text = texts.get(name)!;
      const helpers = [...text.matchAll(LOCAL)].map((m) => m[1]!);
      out.push({
        path: `${folder}/${name}`,
        text,
        rides: RIDES.test(text) || helpers.some(helperRides),
        calls: [...text.matchAll(CALL)].map((m) => m[1]!),
      });
    }
  }
  return out;
}

describe('the time limits of the contract\'s, the loop\'s and the bed\'s tests', () => {
  const files = filesOf();

  it('every test file names one limit of its own, once, at its head', () => {
    expect(files.length).toBeGreaterThan(0);
    expect(files.filter((file) => file.calls.length !== 1).map((file) => file.path)).toEqual([]);
    // At its head: before the first test or hook of the file is made.
    const late = files.filter((file) => {
      const call = file.text.search(CALL);
      const first = file.text.search(/^\s*(describe|it|beforeAll|beforeEach|bedSuite)[.(]/m);
      return call < 0 || (first >= 0 && call > first);
    });
    expect(late.map((file) => file.path)).toEqual([]);
  });

  it('a file that rides the loop, itself or by a helper of its folder, names the ride\'s limit', () => {
    const riders = files.filter((file) => file.rides);
    expect(riders.length).toBeGreaterThan(0);
    expect(riders.filter((file) => file.calls[0] !== 'rideLimit').map((file) => file.path)).toEqual([]);
  });

  it('the ride\'s limit is not under the reading\'s, and the bed\'s own is not under the ride\'s', () => {
    expect(RIDE_MS).toBeGreaterThanOrEqual(READ_MS);
    expect(BED_MS).toBeGreaterThanOrEqual(RIDE_MS);
  });
});
