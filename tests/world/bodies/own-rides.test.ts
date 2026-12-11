// THE MEASURES' OWN RIDES ARE OF THIS TREE'S DATA SET (found Dec 11, 2026, 2:30 PM MT: over main 567ee9a4 the page
// refused src/world/bodies/dev/rides/la1-1-none-seed-20261203-phone-sideways.json, "This replay was made on the data
// set 13368c2d...; the data set here is d04f2961...", and the Phial's record could not be made anew; no test said so).
// A ride of src/world/bodies/dev/rides/ is no ride of the gate and no judged view (the lead's ruling of Dec 7, 2026,
// 5:54 AM MT), so no recording of the stored rides makes it anew by itself: this file is red until it is.
// It reads the file's own word (`dataHash`) against the data's (`DATA_SET_HASH`, src/data/manifest.ts), the two
// the page compares before it plays (src/sim/loop/replay.ts, refuseReplay). No ride is played here.
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DATA_SET_HASH } from '../../../src/data/manifest';

const RIDES = resolve('src/world/bodies/dev/rides');
const rides = readdirSync(RIDES).filter((n) => n.endsWith('.json')).sort();

describe("the measures' own rides (src/world/bodies/dev/rides/)", () => {
  it('holds at least one ride', () => {
    expect(rides.length).toBeGreaterThan(0);
  });

  it.each(rides)('%s was made on the data set of this tree, so the page plays it', (name) => {
    const file = JSON.parse(readFileSync(join(RIDES, name), 'utf8')) as { dataHash?: unknown };
    expect(file.dataHash).toBe(DATA_SET_HASH);
  });
});
