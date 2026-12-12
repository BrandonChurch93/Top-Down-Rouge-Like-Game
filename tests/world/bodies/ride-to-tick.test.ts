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

const SCRIPT = 'src/world/bodies/dev/tougher-states.mjs';
const text = readFileSync(resolve(SCRIPT), 'utf8');
const HZ = settingNumber('sim_step_hz');

/** The tick the page's rideTo stops at for these seconds: the first whole tick no less than seconds times the rate. */
const stopsAt = (seconds: number): number => Math.ceil(seconds * HZ);

describe('the second ride of tougher-states.mjs stands at the tick the first ride kept', () => {
  const asked = [...text.matchAll(/say\('rideTo', (.+)\);/g)].map((m) => m[1]!);
  const within = /const WITHIN = .*: (\d+);/.exec(text);

  it('the script asks the page for a tick in one place, and its longest run is read', () => {
    expect(asked.length).toBe(1);
    expect(within).not.toBeNull();
    expect(/sim\.state\.clock\.tick >= seconds \* hz/.test(readFileSync(resolve('src/world/bodies/dev/dev.ts'), 'utf8'))).toBe(true);
  });

  it('for every tick of its longest run, the seconds it asks stop the page at that tick and at no other', () => {
    const seconds = new Function('b', 'HZ', `return ${asked[0]};`) as (b: { tick: number }, hz: number) => number;
    const last = Number(within![1]) * HZ;
    const late: number[] = [];
    for (let tick = 1; tick <= last; tick++) if (stopsAt(seconds({ tick }, HZ)) !== tick) late.push(tick);
    expect(`${late.length} of ${last} ticks missed, the first ${late.slice(0, 5).join(', ')}`).toBe(`0 of ${last} ticks missed, the first `);
  });
});
