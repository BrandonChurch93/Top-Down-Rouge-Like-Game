// The per-land factors by all the lands (views.landMults): the made module against the made data and the
// settings the columns come from. No value of the game is typed here.
import { describe, expect, it } from 'vitest';
import { landMult, settingColumns, views } from '../../src/data';
import type { SettingName } from '../../src/data';

const view = views.landMults;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the per-land factors by all the lands', () => {
  it('gives every factor in every land: the setting\'s column where the plan has one, else the earlier lands\' number or the row\'s own', () => {
    expect(view.order.length).toBeGreaterThan(0);
    expect(view.lands.length).toBeGreaterThan(view.earlyLands.to);
    for (const name of view.order) {
      const columns = settingColumns(name as SettingName);
      for (const land of view.lands) {
        const column = columns[`Land ${land}`];
        const own = view.mults[name].excepted[String(land)];
        const want = column !== undefined ? column : own !== undefined ? own : view.earlyLands.value;
        expect(landMult(name, land), `${name} land ${land}`).toBe(want);
        if (column === undefined) expect(land >= view.earlyLands.from && land <= view.earlyLands.to, `${name} land ${land}`).toBe(true);
      }
    }
  }, READS_MADE_DATA_MS);
  it('throws by name for a factor or a land the plan does not hold, with no number fallen back to', () => {
    const first = view.order[0]!;
    expect(() => landMult('no_such_mult', view.lands[0]!)).toThrow(/no_such_mult/);
    expect(() => landMult(first, 0)).toThrow(/land 0/);
    expect(() => landMult(first, view.lands.length + 1)).toThrow(/land/);
    expect(() => landMult(first, 1.5)).toThrow(/land/);
  }, READS_MADE_DATA_MS);
});
