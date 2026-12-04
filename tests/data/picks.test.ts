// The values no line of the plan gives (views.picks; the lead's order of Dec 3, 2026, 6:14 AM MT): a word laid
// by an order with its source beside it, marked PICK, and the plan's words it completes on their lines. Every
// expected value is read from the made data, its provenance and the plan's lines; none is typed.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pickWord, settings, views } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('picks', () => {
  const prov = (viewsProvenance as unknown as { picks: { file: string; values: Record<string, { file: string; line: number; plan: { file: string; line: number; words: string }[] }> } }).picks;
  it('gives each pick its word, its source marked PICK and the plan\'s lines it completes; a pick is no setting', () => {
    expect(views.picks.order.length).toBeGreaterThan(0);
    for (const name of views.picks.order) {
      const e = views.picks.values[name]!, p = prov.values[name]!;
      expect(pickWord(name)).toBe(e.value);
      expect(e.source.startsWith('PICK: ')).toBe(true);
      expect(name in settings).toBe(false);
      const row = fs.readFileSync(p.file, 'utf8').split('\n')[p.line - 1]!.split('\t');
      expect(row[0]).toBe(name);
      expect(row[1]).toBe(e.value);
      for (const s of p.plan) expect(fs.readFileSync(s.file, 'utf8').split('\n')[s.line - 1]!.includes(s.words)).toBe(true);
    }
    expect(() => pickWord(views.picks.order.join('+') + '+')).toThrow();
  }, READS_MADE_DATA_MS);
});
