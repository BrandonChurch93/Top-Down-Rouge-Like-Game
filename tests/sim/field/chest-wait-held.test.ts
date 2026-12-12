// ONE LINE OF THE WAIT OF A BOSS'S CHEST THAT A PROBE OF CUTS FOUND HELD BY NO TEST (the keeper's row O2714;
// src/sim/field/chest-wait.ts, bossChestWaitTicks): THE FALL LESS ONE KEY IS HELD AT NOTHING. On the plan's
// numbers the fall is longer than the key, so the line `Math.max(0, ...)` moves nothing and the clauses of
// tests/sim/field/boss-chest-wait.test.ts cannot tell it from the bare difference. The one place of the figure
// "counts by the readers it is given" (that file's second clause): here it is given the data's own two
// lengths under each other's name, a key longer than the fall, and the wait is the hit-stop and the tick
// after, never less (game-plan/ENEMIES-bosses.md l.223: "A boss's death plays 0.12 s of hitstop (a tiny
// freeze) and a shockwave of dust, then the body falls and fades in 1.0 s"; l.231: "after the 0.12 s hitstop
// the four keys take 0.25 s each": no key of the fall is shown before the hit-stop ends).
//
// TESTS ALONE: no line of src moves. No number of the game is typed: every length is a setting read by its
// name, and every count is named here.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { bossChestWaitTicks } from '../../../src/sim/field/chest-wait';
import { ticksOf } from '../../../src/sim/index';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

/** A count of the test, no number of the game. */
const ONCE = 1;
const FALL: SettingName = 'boss_death_fall_s';
const KEY: SettingName = 'boss_death_key_s';
const STOP: SettingName = 'boss_death_hitstop_s';

describe('the wait of a boss\'s chest where the key is not shorter than the fall (src/sim/field/chest-wait.ts)', () => {
  it('the fall less one key is held at nothing: with the two lengths under each other\'s name the wait is the hit-stop and the tick after', () => {
    // On the plan's numbers the fall is the longer, so the line is not met by the data as it stands.
    expect(ticksOf(settingNumber(FALL))).toBeGreaterThan(ticksOf(settingNumber(KEY)));
    const swapped = (name: SettingName): number => settingNumber(name === FALL ? KEY : name === KEY ? FALL : name);
    expect(bossChestWaitTicks(swapped)).toBe(ticksOf(settingNumber(STOP)) + ONCE);
    // And with the key as long as the fall: the same.
    const even = (name: SettingName): number => settingNumber(name === KEY ? FALL : name);
    expect(bossChestWaitTicks(even)).toBe(ticksOf(settingNumber(STOP)) + ONCE);
    // The wait as the data stands is the longer of the two by the fall less the key.
    expect(bossChestWaitTicks() - bossChestWaitTicks(swapped)).toBe(ticksOf(settingNumber(FALL)) - ticksOf(settingNumber(KEY)));
  });
});
