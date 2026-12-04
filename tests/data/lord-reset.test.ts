// The place a lord resets to at a gate (L1's ask of Dec 3, 2026, 5:52 AM MT): LordFight.reset holds the plan's
// own words that close the line "Fight order", null for a lord whose line says no reset. Every expected value
// is read from the made data, its provenance and the plan's line; none is typed.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lordFight, views } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('LordFight.reset', () => {
  it('is the close of the lord\'s line "Fight order" where it stands, and null where the line says no reset', () => {
    const prov = (viewsProvenance as unknown as { lordFights: { counts: Record<string, number>; lords: Record<string, { file: string; fightOrder: number }> } }).lordFights;
    let resets = 0;
    for (const name of views.lordFights.order) {
      const f = lordFight(name), p = prov.lords[name]!;
      const line = fs.readFileSync(p.file, 'utf8').split('\n')[p.fightOrder - 1]!;
      if (f.reset === null) expect(/reset/i.test(line)).toBe(false);
      else { expect(line.endsWith(`Reset in the ${f.reset}.`)).toBe(true); resets++; }
    }
    expect(resets).toBe(prov.counts.resets);
    expect(resets).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);
});
