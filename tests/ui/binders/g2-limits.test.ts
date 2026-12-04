// The lead's rule 1 of Dec 4, 2026, 1:22 AM MT: "A test's time limit is a named number of milliseconds of its
// own: ... at least 60,000 for one that reads a pack, a carried file or decodes pictures; none stands on
// vitest's own 5,000." Every test file of the G2 screens reads carried or laid files, so each sets the limit of
// all its tests by the one name of g2-kit.ts, and a walk's own limit is never under it. The files are named
// here, one by one: another owner's test may take from g2-kit.ts too (tests/ui/binders/teach_captions.test.ts
// does) and names its limits its own way, which is its owner's to hold and not this test's.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { G2_READS_FILES_MS, G2_WALK_TOOK_MS, g2Patience } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const HERE = new URL('./', import.meta.url);
/** The test files of the G2 screens, from this folder. */
const MINE = [
  'buy_confirm.test.ts', 'data-tables.test.ts', 'g2-limits.test.ts', 'g2-road.test.ts', 'g2-turn.test.ts', 'g2-view.test.ts',
  'land_view-road.test.ts', 'loadout-road.test.ts', 'main_menu.test.ts', 'mount_won.test.ts', 'outfitter.test.ts',
  'refund_confirm.test.ts', 'remap_keys.test.ts', 'settings-packs.test.ts', 'settings.test.ts', 'stable.test.ts', 'store.test.ts',
  'teach-ride-devices.test.ts', 'title.test.ts', 'upgrades.test.ts', 'world_map.test.ts', '../composed-paths.test.ts',
];
/** The line that gives every test of a file its limit by name. */
const LIMIT = /^vi\.setConfig\(\{ testTimeout: G2_READS_FILES_MS \}\);$/m;
const sources = MINE.map((name) => ({ name, text: readFileSync(new URL(name, HERE), 'utf8') }));

describe('the time limits of the G2 screens\' tests', () => {
  it('every test file of the G2 screens sets its tests\' limit by the kit\'s name, and so not vitest\'s own', () => {
    expect(sources.length).toBeGreaterThan([import.meta.url].length);
    expect(sources.filter(({ text }) => !LIMIT.test(text)).map(({ name }) => name)).toEqual([]);
  });

  it('a walk\'s own limit is never under the limit of a test that reads files', () => {
    const walks = Object.keys(G2_WALK_TOOK_MS) as (keyof typeof G2_WALK_TOOK_MS)[];
    expect(walks.length).toBeGreaterThan([].length);
    expect(walks.filter((w) => g2Patience(w) < G2_READS_FILES_MS)).toEqual([]);
  });
});
