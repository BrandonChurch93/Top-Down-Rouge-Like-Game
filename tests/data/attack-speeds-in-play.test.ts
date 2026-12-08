// What the game reads beside the plan's own table of attacks and speed classes (views.attackSpeeds, `attackSpeed`,
// `attackSpeedLS`; game-plan/BALANCE-feel.md, the centred full-speed scenario). The table is the plan's check of
// its tells and no file of the game takes it. This test measures the rows that can be set beside what the game
// reads WITHOUT a name typed here:
//   - the row of the gaits (the one row that holds several speeds, each under its own word): the speed the
//     enemies' frame gives a gait (src/sim/enemies/bodies.ts, `gaitSpeed`), by the frame's own list of gaits;
//   - every row whose name, in small letters with a dot between its words, begins a setting of a pace and of a
//     tell (a boss's kit reads those two settings by name: src/sim/boss/kit.ts).
// The other rows are NOT measured here: four of their speeds stand as a number nowhere else in the data (the
// model's quotient of a card's length by its time), and the rest would need a hand map of row to card.
import { describe, expect, it } from 'vitest';
import { attackSpeed, attackSpeedLS, settingNumber, settings, views } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import { buildData } from '../../src/sim/contract/data';
import { GAITS, gaitSpeed } from '../../src/sim/enemies/bodies';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data.
const READS_MADE_DATA_MS = 60_000;
/** The places after the point to which two speeds are held equal: one is a product of two settings. */
const PLACES = 9;

const order = views.attackSpeeds.order;
const dotted = (name: string): string => name.toLowerCase().split(/\s+/).join('.');
const has = (name: string): name is SettingName => Object.hasOwn(settings, name);

describe('the plan\'s table of attacks and speed classes beside what the game reads', () => {
  it('the gaits: the speed the enemies\' frame gives each gait is the row\'s speed under that gait\'s word', () => {
    const rows = order.filter((name) => attackSpeed(name).labels !== undefined);
    expect(rows).toHaveLength(1);
    const row = rows[0]!, data = buildData();
    expect(attackSpeed(row).labels).toEqual([...GAITS]);
    GAITS.forEach((gait, i) => expect(gaitSpeed(data, i), gait).toBeCloseTo(attackSpeedLS(row, gait), PLACES));
  }, READS_MADE_DATA_MS);

  it('a row that names a boss\'s move: its speed and its tell are the two settings the kit reads', () => {
    const rows = order.filter((name) => has(`${dotted(name)}.pace_L_per_s`) && has(`${dotted(name)}.tell_s`));
    expect(rows.length).toBeGreaterThan(0);
    for (const name of rows) {
      expect(settingNumber(`${dotted(name)}.pace_L_per_s` as SettingName), name).toBe(attackSpeedLS(name));
      expect(settingNumber(`${dotted(name)}.tell_s` as SettingName), name).toBe(attackSpeed(name).tell_s);
    }
  }, READS_MADE_DATA_MS);
});
