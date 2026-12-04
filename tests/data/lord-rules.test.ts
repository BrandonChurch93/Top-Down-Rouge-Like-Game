// The lords' shared numbers of the plan's sentences (views.lordRules): the made module against the made data.
// No value of the game is typed here.
import { describe, expect, it } from 'vitest';
import { lordBaseRest, lordGateShare, settingNumber, views } from '../../src/data';

const view = views.lordRules;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the lords\' shared numbers', () => {
  it('gives each gate\'s share by the plan\'s own name, the first above the second, both inside the whole', () => {
    const [first, second] = view.gateShares.order;
    expect(lordGateShare(first!)).toBe(view.gateShares.shares[first!].numerator / view.gateShares.shares[first!].denominator);
    expect(lordGateShare(first!)).toBeGreaterThan(lordGateShare(second!));
    for (const name of view.gateShares.order) { expect(lordGateShare(name)).toBeGreaterThan(0); expect(lordGateShare(name)).toBeLessThan(1); }
    expect(() => lordGateShare('no_such_gate')).toThrow(/no_such_gate/);
  }, READS_MADE_DATA_MS);
  it('holds the keys of a gate and of the death inside the times of their settings, rising', () => {
    for (const keys of [view.gateKeys_s, view.deathKeys_s]) {
      expect(keys.times_s.length).toBeGreaterThan(0);
      keys.times_s.forEach((t, i) => { if (i > 0) expect(t).toBeGreaterThan(keys.times_s[i - 1]!); });
      expect(keys.times_s[keys.times_s.length - 1]!).toBeLessThan(settingNumber(keys.within));
    }
  }, READS_MADE_DATA_MS);
  it('gives the exact base rest of every land, stepping evenly down, and throws for a land the plan does not have', () => {
    const rest = view.baseRest;
    expect(rest.byLand_s.length).toBe(rest.steps + 1);
    rest.byLand_s.forEach((v, i) => {
      expect(lordBaseRest(i + 1)).toBe(v);
      expect(v).toBe(rest.start_s - (rest.drop_s * i) / rest.steps);
      expect(Math.abs(v - rest.shown_s[i]!)).toBeLessThan(0.001);
    });
    expect(lordBaseRest(1)).toBe(rest.start_s);
    expect(() => lordBaseRest(0)).toThrow(/land 0/);
    expect(() => lordBaseRest(rest.byLand_s.length + 1)).toThrow(/land/);
  }, READS_MADE_DATA_MS);
});
