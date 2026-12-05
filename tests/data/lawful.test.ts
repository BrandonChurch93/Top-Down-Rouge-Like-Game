// The values a setting may not take, by a ruling (pipeline/LAWFUL.tsv; the first line of it by the manager's
// BUILD-55, point 8 b, Dec 4, 2026: the data's check refuses it, and no guard goes into the fight). The made
// data holds every line of the table. No name and no number of the game is typed here: both are the table's.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { kitNumber, kitNumberHas, settings } from '../../src/data/index';
import kitCards from '../../src/data/kit-cards.json';
import type { SettingName } from '../../src/data/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This reads the made data and one
// table of the pipeline from the disk.
const READS_MADE_DATA_MS = 60_000;

// the words of a rule of the table (pipeline/lib/lawful.mjs holds the same five)
const RULES: Record<string, (v: number, n: number) => boolean> = {
  above: (v, n) => v > n,
  'at least': (v, n) => v >= n,
  under: (v, n) => v < n,
  'at most': (v, n) => v <= n,
  'a whole number at least': (v, n) => Number.isInteger(v) && v >= n,
};

describe('the lawful values of the settings', () => {
  it('holds every line of pipeline/LAWFUL.tsv on the made data', () => {
    const [head, ...lines] = readFileSync(new URL('../../pipeline/LAWFUL.tsv', import.meta.url), 'utf8').split('\n').filter((l) => l !== '');
    const at = (name: string): number => head!.split('\t').indexOf(name);
    expect(at('setting')).toBe(0);
    expect(at('rule')).toBeGreaterThan(0);
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) {
      const cells = l.split('\t'), name = cells[at('setting')]!;
      const m = /^(.+) (-?\d+(?:\.\d+)?)$/.exec(cells[at('rule')]!)!;
      expect(m, l).not.toBeNull();
      const holds = RULES[m[1]!]!;
      expect(holds, m[1]).toBeTypeOf('function');
      const s = settings[name as SettingName] as { kind: string; value: unknown } | undefined;
      expect(s, name).toBeDefined();
      const values = [s!.value].flat();
      expect(values.length, name).toBeGreaterThan(0);
      for (const v of values) {
        expect(v, name).toBeTypeOf('number');
        expect(holds(v as number, Number(m[2])), `${name} = ${String(v)} must be ${cells[at('rule')]!}`).toBe(true);
      }
    }
  }, READS_MADE_DATA_MS);
  // The numbers of the kit cards the roles use as loop bounds and divisors (pipeline/LAWFUL.cards.tsv; the roles'
  // builder's list of Dec 4, 2026, 4:01 PM MT): no setting, so no line of the overrides reaches them.
  it('holds every line of pipeline/LAWFUL.cards.tsv on the made data, and every number a line holds is finite', () => {
    const [head, ...lines] = readFileSync(new URL('../../pipeline/LAWFUL.cards.tsv', import.meta.url), 'utf8').split('\n').filter((l) => l !== '');
    const at = (name: string): number => head!.split('\t').indexOf(name);
    expect([at('card'), at('field'), at('name')]).toEqual([0, 1, 2]);
    expect(lines.length).toBeGreaterThan(0);
    const cards = (kitCards as unknown as { cards: Record<string, { fields: Record<string, { named: Record<string, number> } | undefined> } | undefined> }).cards;
    for (const l of lines) {
      const cells = l.split('\t'), [card, field, name] = [cells[0]!, cells[1]!, cells[2]!];
      const m = /^(.+) (-?\d+(?:\.\d+)?)$/.exec(cells[at('rule')]!)!;
      expect(m, l).not.toBeNull();
      const holds = RULES[m[1]!]!;
      expect(holds, m[1]).toBeTypeOf('function');
      const values = [kitNumberHas(card, field, name) ? kitNumber(card, field, name) : undefined, cards[card]?.fields[field]?.named[name]].filter((v) => v !== undefined);
      expect(values.length, l).toBeGreaterThan(0);
      for (const v of values) {
        expect(Number.isFinite(v), l).toBe(true);
        expect(holds(v as number, Number(m[2])), `${card} ${field} ${name} = ${String(v)} must be ${cells[at('rule')]!}`).toBe(true);
      }
    }
  }, READS_MADE_DATA_MS);
});
