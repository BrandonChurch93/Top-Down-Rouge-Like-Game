// The lords' fights (views.lordFights): the made module against the made data and its provenance. No value of
// the game is typed here.
import { describe, expect, it } from 'vitest';
import { dataTableHas, levels, lordFight, lordFightOfLand, views } from '../../src/data';
import viewsProvenance from '../../src/data/provenance/views.json';

const view = views.lordFights;
const prov = (viewsProvenance as unknown as { lordFights: { file: string; counts: Record<string, number>; lords: Record<string, { file: string; line: number; fightOrder: number; helpers: number; deathAndReward: number }> } }).lordFights;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the lords\' fights', () => {
  it('holds one fight for the lord of every land, its cards the lord\'s own', () => {
    expect(view.order).toEqual(levels.map((l) => l.lord!.name));
    let slots = 0, withHelpers = 0;
    for (const land of levels) {
      const f = lordFightOfLand(land.code!);
      expect(f).toBe(lordFight(land.lord!.name));
      expect(f.land).toBe(land.code);
      const codes = land.lord!.attacks.map((a) => a.code);
      expect(f.phases.length).toBe(f.phaseEntry.length);
      for (const loop of f.phases) { expect(loop.length).toBeGreaterThan(0); for (const c of loop) expect(codes).toContain(c); slots += loop.length; }
      for (const c of f.phaseEntry) if (c !== null) expect(codes).toContain(c);
      expect(codes).toContain(f.fallback);
      expect(codes).toContain(f.signature);
      if (f.helpers) {
        withHelpers++;
        expect(f.helpers.body.startsWith('enemy_' + land.code!.toLowerCase() + '_')).toBe(true);
        expect(codes).toContain(f.helpers.calledBy);
        expect(f.helpers.cap).toBeGreaterThanOrEqual(1);
        expect(f.helpers.postCallRest_s).toBeGreaterThan(0);
      }
      expect(dataTableHas('mounts', f.firstClear.mount)).toBe(true);
      const p = prov.lords[f.name]!;
      expect(p.file).toBe(view.file);
      for (const n of [p.fightOrder, p.helpers, p.deathAndReward]) expect(n).toBeGreaterThan(p.line);
    }
    expect(slots).toBe(prov.counts.slots);
    expect(withHelpers).toBe(prov.counts.withHelpers);
    // every land but the first is opened by the lord before it; the last lord opens none
    expect(view.order.map((n) => view.lords[n].firstClear.opensLand)).toEqual([...levels.slice(1).map((l) => l.code), null]);
  }, READS_MADE_DATA_MS);
  it('throws by name for a lord or a land the plan does not hold', () => {
    expect(() => lordFight('no such lord')).toThrow(/holds no fight of a lord/);
    expect(() => lordFightOfLand('LA0')).toThrow(/holds no lord for the land/);
  }, READS_MADE_DATA_MS);
});
