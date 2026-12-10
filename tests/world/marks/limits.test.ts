// A test's time limit is a named number of milliseconds of its own (the lead's mail of Dec 4, 2026, 1:22 AM
// MT, rule 1: "at least 240,000 for a test that rides the real loop, at least 60,000 for one that reads a
// pack, a carried file or decodes pictures; none stands on vitest's own 5,000. A limit that falls under a
// loaded whole run on 2 cores is the test's fault"). Every test file of this folder names its limit from
// ./limits; the one that rides the roles' own loop (role-lanes.test.ts, by the roles' helper) names the ride's.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { LEAST_READ_MS, LEAST_RIDE_MS, READ_LIMIT_MS, RIDE_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const dir = new URL('./', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.test.ts')).sort();
const SETS = /^vi\.setConfig\(\{ testTimeout: (READ_LIMIT_MS|RIDE_LIMIT_MS) \}\);$/m;
/** A file rides the real loop where it steps a fight's rules itself: by the roles' helper, by the lords' own fixture (sweep-beam-wired.test.ts), by the bosses' (quake-wired.test.ts, MARKS 208) or by a stored ride played again (facing-ride.test.ts, MARKS 212). */
const rides = (text: string): boolean => /\brideTo\(|\blordFixture\(|\bbossFixture\(|\bstoredRide\(/.test(text);

describe('the time limits of the marks\' tests', () => {
  it('the two limits are no less than the least the lead names', () => {
    expect(READ_LIMIT_MS).toBeGreaterThanOrEqual(LEAST_READ_MS);
    expect(RIDE_LIMIT_MS).toBeGreaterThanOrEqual(LEAST_RIDE_MS);
    expect(RIDE_LIMIT_MS).toBeGreaterThan(READ_LIMIT_MS);
  });
  it('the folder holds test files', () => {
    expect(files.length).toBeGreaterThan(0);
  });
  it.each(files)('%s names its limit, the ride\'s where it rides the real loop', (f) => {
    const text = readFileSync(new URL(f, dir), 'utf8');
    const set = SETS.exec(text);
    expect(set, `${f} sets no named limit`).not.toBeNull();
    expect(new RegExp(`^import \\{[^}]*\\b${set![1]}\\b[^}]*\\} from './limits';$`, 'm').test(text), `${f} imports its limit from ./limits`).toBe(true);
    expect(set![1], f).toBe(rides(text) ? 'RIDE_LIMIT_MS' : 'READ_LIMIT_MS');
    // No test of the file carries a bare number of its own as a limit.
    expect(/\}, \d[\d_]*\);/.test(text), `${f} has a test with an unnamed limit`).toBe(false);
  });
});
