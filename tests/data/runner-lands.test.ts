// What the Runner of each land spills and how long it can be out of reach (views.runnerLands, runnerLand(land)).
// No value of the game is typed here: each number is held to the setting the plan names for it.
import { describe, expect, it } from 'vitest';
import { bossCards, runnerLand, settings, views } from '../../src/data';
import type { SettingName } from '../../src/data';

const numberOf = (name: string) => (settings as unknown as Record<string, { value: unknown } | undefined>)[name]?.value;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the Runner of a land', () => {
  it('is given for every land of the land cards, in their order', () => {
    expect(views.runnerLands.order).toEqual(Object.keys(bossCards));
    expect(views.runnerLands.order.length).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);
  it('holds the settings of the plan\'s pattern on the Runner\'s own first part', () => {
    for (const land of views.runnerLands.order) {
      const r = runnerLand(land), first = r.runner;
      expect(r.unreachable_max_s, land).toBe(numberOf(`${first}.unreachable_max_s`));
      expect(r.spill.pouches, land).toBe(numberOf(`${first}.spill.pouches`));
      expect(r.spill.coins, land).toBe(numberOf(`${first}.spill.coins`));
      expect(typeof r.unreachable_max_s, land).toBe('number');
      // a spill spills something
      expect(r.spill.pouches + r.spill.coins, land).toBeGreaterThan(0);
      for (const [event, spills] of Object.entries(r.events)) for (const [word, v] of Object.entries(spills)) expect(v, `${first}.${event}.${word}`).toBe(numberOf(`${first}.${event}.${word}`));
    }
  }, READS_MADE_DATA_MS);
  it('names the three settings as the plan writes them after the role\'s word', () => {
    expect([...views.runnerLands.names].sort()).toEqual((['spill.coins', 'spill.pouches', 'unreachable_max_s'] satisfies string[]).sort());
    const first = runnerLand(views.runnerLands.order[0]!).runner;
    for (const n of views.runnerLands.names) expect(Object.hasOwn(settings, `${first}.${n}` as SettingName), n).toBe(true);
  }, READS_MADE_DATA_MS);
  it('throws for a land the plan holds no Runner of', () => {
    expect(() => runnerLand('no land')).toThrow();
  }, READS_MADE_DATA_MS);
});
