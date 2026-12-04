// What a boss card sets in place of its kit card (views.cardOverrides), ordered by the lead on Dec 3, 2026 for
// the cards whose cell "Overrides" gives a name of the kit another value for one boss. Every expected value is
// read from the made data and its provenance; none is typed.
import { describe, expect, it } from 'vitest';
import { bossCards, cardOverride, catalogue, settings, views } from '../../src/data';
import viewsProvenance from '../../src/data/provenance/views.json';

const prov = (viewsProvenance as unknown as { cardOverrides: { file: string; line: number; how: string; where: string; pairs: Record<string, { file: string; line: number }> } }).cardOverrides;
const held = settings as unknown as Record<string, { kind: string; value: unknown } | undefined>;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('what a boss card sets in place of its kit card', () => {
  const view = views.cardOverrides;

  it('holds every pair once, by the boss\'s id of the Bestiary, the kit card and the plan\'s name, with its file and line', () => {
    expect(view.order.length).toBeGreaterThan(0);
    expect(new Set(view.order).size).toBe(view.order.length);
    expect(Object.keys(view.pairs).sort()).toEqual([...view.order].sort());
    expect(prov.file).toBeTruthy();
    expect(prov.line).toBeGreaterThan(0);
    expect(prov.how).toBeTruthy();
    const bodies = new Set(Object.entries(catalogue).filter(([group]) => group.startsWith('Bestiary / ')).flatMap(([, g]) => g.order));
    for (const key of view.order) {
      const p = view.pairs[key]!;
      expect(key).toBe(`${p.body}|${p.kitCard}|${p.name}`);
      expect(bodies.has(p.body), key).toBe(true);
      expect(cardOverride(p.body, p.kitCard, p.name)).toBe(p);
      expect(view.byBody[p.body], key).toContain(key);
      expect(prov.pairs[key]!.line, key).toBeGreaterThan(0);
      // the cell of the card's own table says the name and the value
      const card = bossCards[p.land]!.find((c) => c.name === p.shown)!;
      const cells = card.tables.flatMap((t) => t.rows.map((row) => (row as Record<string, { raw: string } | undefined>)[view.cell]?.raw ?? ''));
      expect(cells.some((c) => c.includes(`\`${p.name}\` = ${p.value.raw}`)), key).toBe(true);
      expect((card.settings as string[]).includes(p.name), key).toBe(p.isSetting);
    }
    expect(cardOverride(view.pairs[view.order[0]!]!.body, view.pairs[view.order[0]!]!.kitCard, view.pairs[view.order[0]!]!.name + '_')).toBeNull();
  }, READS_MADE_DATA_MS);

  it('leaves the setting the kit\'s: a pair in place of a setting holds another value than the setting, every other pair of a setting the same', () => {
    let inPlace = 0;
    for (const key of view.order) {
      const p = view.pairs[key]!, s = held[p.name];
      expect(p.isSetting, key).toBe(s !== undefined);
      if (!s) { expect(p.inPlaceOfSetting, key).toBe(false); continue; }
      const same = s.kind === p.value.kind && s.value === p.value.value;
      expect(p.inPlaceOfSetting, key).toBe(!same);
      if (!same) inPlace++;
    }
    expect(inPlace).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);
});
