// THE SECOND RIDE STANDS AT THE TICK ASKED (a fault of the bodies' builder's own tool, found Dec 11, 2026, 9:26 PM MT:
// `node src/world/bodies/dev/tougher-states.mjs --window wide` stopped in LA1.6 with "the second ride stands at tick
// 15371, not at 15370 (reached)", and no still and no record of the four windows was written).
// WHY: the page's rideTo (src/world/bodies/dev/dev.ts, `if (sim.state.clock.tick >= seconds * hz)`) steps until the
// clock's tick is no less than the seconds asked times the step rate; the script asked `b.tick / HZ` seconds, and a
// tick over the rate times the rate is not always that tick in a float (15370 / 60 * 60 is 15370.000000000002), so the
// ride went one step on. The scripts that ask half a tick short (two-lines-still.mjs, flier-hit-still.mjs) cannot.
// THE MEASURE: the seconds the script hands to rideTo are read out of its own line and tried on every tick a ride of
// its longest run can stand at; the tick the page would stop at is counted by dev.ts's own comparison.
// No number of the game is typed here: the step rate is read by name, the run's length out of the script.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';

const HZ = settingNumber('sim_step_hz');
const PAGE = readFileSync(resolve('src/world/bodies/dev/dev.ts'), 'utf8');

/** The tick the page stops at for these seconds: the first whole tick no less than seconds times the rate. */
const stopsAt = (seconds: number): number => Math.ceil(seconds * HZ);

/**
 * The scripts that ride a second time to a tick the first ride kept: the line that asks the page, the names its
 * seconds are written in, and the page's own comparison (dev.ts) that makes `stopsAt` the tick it stands at.
 * tougher-level.mjs (found Dec 11, 2026, by reading, between the commits of 11:41:56 and 11:43:17 PM MT; the red's
 * commit 1dff5661 types 11:50 PM, a time typed without a read of the clock): the steps after a still are asked as
 * `(f.tick + k) / HZ` of rideToWords, which steps while its tick is under the seconds times the rate.
 */
const SCRIPTS: readonly { file: string; asks: RegExp; of: (seconds: string) => (tick: number) => number; page: RegExp }[] = [
  {
    file: 'src/world/bodies/dev/tougher-states.mjs', asks: /say\('rideTo', (.+)\);/g, page: /sim\.state\.clock\.tick >= seconds \* hz/,
    of: (seconds) => { const f = new Function('b', 'HZ', `return ${seconds};`) as (b: { tick: number }, hz: number) => number; return (tick) => f({ tick }, HZ); },
  },
  {
    file: 'src/world/bodies/dev/tougher-level.mjs', asks: /say\('rideToWords', (.+), \[\]\);/g, page: /const until = untilS \* hz;[\s\S]{0,700}while \(sim\.state\.clock\.tick < until/,
    of: (seconds) => { const f = new Function('f', 'k', 'HZ', `return ${seconds};`) as (f: { tick: number }, k: number, hz: number) => number; return (tick) => f({ tick: tick - 1 }, 1, HZ); },
  },
];

describe.each(SCRIPTS)('the second ride of $file stands at the tick it asks', ({ file, asks, of, page }) => {
  const text = readFileSync(resolve(file), 'utf8');
  const asked = [...text.matchAll(asks)].map((m) => m[1]!);
  const within = /const WITHIN = .*: (\d+);/.exec(text);

  it('the script asks the page for a tick in one place, and its longest run is read', () => {
    expect(asked.length).toBe(1);
    expect(within).not.toBeNull();
    expect(page.test(PAGE)).toBe(true);
  });

  it('for every tick of its longest run, the seconds it asks stop the page at that tick and at no other', () => {
    const seconds = of(asked[0]!);
    const last = Number(within![1]) * HZ;
    const late: number[] = [];
    for (let tick = 1; tick <= last; tick++) if (stopsAt(seconds(tick)) !== tick) late.push(tick);
    expect(`${late.length} of ${last} ticks missed, the first ${late.slice(0, 5).join(', ')}`).toBe(`0 of ${last} ticks missed, the first `);
  });
});

// THE STILLS THAT RIDE TICK BY TICK (found by reading, Dec 12, 2026, 2:03 AM MT; no still of theirs was seen wrong):
// battlement-still.mjs, flash-still.mjs and lord-still.mjs hand the page's rideTo a whole tick over the rate, the same
// float as above, so a still can stand one step after the tick its loop counts. Tried on every tick of the longer
// level of the plan (level_length_s, lord_level_length_s, read by name).
const LONGEST = Math.max(settingNumber('level_length_s'), settingNumber('lord_level_length_s')) * HZ;
const STILLS: readonly { file: string; asks: RegExp }[] = [
  { file: 'src/world/bodies/dev/battlement-still.mjs', asks: /window\.bodiesDev\.rideTo\(sec\), (.+)\);/g },
  { file: 'src/world/bodies/dev/lord-still.mjs', asks: /window\.bodiesDev\.rideTo\(sec\), (.+)\);/g },
  { file: 'src/world/bodies/dev/flash-still.mjs', asks: /const there = dev\.rideTo\((.+)\);/g },
];

describe.each(STILLS)('the tick by tick ride of $file stands at the tick it asks', ({ file, asks }) => {
  const asked = [...readFileSync(resolve(file), 'utf8').matchAll(asks)].map((m) => m[1]!);

  it('the script asks the page for a tick in one place, by the comparison the count below is made by', () => {
    expect(asked.length).toBe(1);
    expect(/sim\.state\.clock\.tick >= seconds \* hz/.test(PAGE)).toBe(true);
  });

  it('for every tick of the longer level, the seconds it asks stop the page at that tick and at no other', () => {
    const seconds = new Function('tick', 'until', 'hz', `return ${asked[0]!};`) as (tick: number, until: number, hz: number) => number;
    const late: number[] = [];
    for (let tick = 1; tick <= LONGEST; tick++) if (stopsAt(seconds(tick, tick, HZ)) !== tick) late.push(tick);
    expect(`${late.length} of ${LONGEST} ticks missed, the first ${late.slice(0, 5).join(', ')}`).toBe(`0 of ${LONGEST} ticks missed, the first `);
  });
});
