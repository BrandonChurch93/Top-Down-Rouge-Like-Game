// The numbers of the kit cards the cards name no measure for, in their own view (views.kitNumbers): the made
// module against the made data and its provenance. No value of the game is typed here.
import { describe, expect, it } from 'vitest';
import { kitCard, kitCards, kitNumber, kitNumberHas, views } from '../../src/data';
import type { KitCardCode } from '../../src/data';
import viewsProvenance from '../../src/data/provenance/views.json';

const view = views.kitNumbers;
const prov = (viewsProvenance as unknown as { kitNumbers: { file: string; where: string; cards: Record<string, { line: number; names: Record<string, { field: string; line: number; how: string; read: string }> }> } }).kitNumbers;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the numbers of the kit cards in their own view', () => {
  it('holds every key under its card, with the field it was read from and the plan line', () => {
    expect(view.order.length).toBeGreaterThan(0);
    expect([...view.names]).toEqual([...view.names].sort());
    let n = 0;
    for (const code of view.order) {
      const card = view.cards[code];
      expect(card.heading).toBe(code);
      expect(Object.keys(kitCards)).toContain(code);
      for (const [key, value] of Object.entries(card.numbers)) {
        const dot = key.indexOf('.'), field = key.slice(0, dot), name = key.slice(dot + 1), p = prov.cards[code]!.names[key]!;
        expect(view.names).toContain(key);
        // a number read from the field's note (the words between its label and its colon) says so
        const note = field + ' note';
        expect([field, note], `${code} ${key}`).toContain(p.field);
        if (p.field === note) expect((kitCard(code as KitCardCode).fields[field] as { note?: string } | undefined)?.note, `${code} ${key}`).toBeTruthy();
        expect(kitCard(code as KitCardCode).fields[field], `${code} ${key}`).toBeDefined();
        // the card names no such measure itself: the number has one home
        expect(Object.keys(kitCard(code as KitCardCode).fields[field]!.named), `${code} ${key}`).not.toContain(name);
        expect(kitNumberHas(code, field, name)).toBe(true);
        expect(kitNumber(code, field, name)).toBe(value);
        expect(Number.isFinite(value)).toBe(true);
        expect(p.line).toBeGreaterThan(prov.cards[code]!.line);
        n++;
      }
    }
    expect(n).toBeGreaterThan(0);
    expect(prov.where).toBe('pipeline/kit-numbers.where.tsv');
  }, READS_MADE_DATA_MS);
  it('answers no for what it does not hold and throws by name, with no number fallen back to', () => {
    const code = view.order[0]!;
    expect(kitNumberHas(code, 'Tell', 'no_such_name')).toBe(false);
    expect(kitNumberHas('no such card', 'Tell', 'count')).toBe(false);
    expect(() => kitNumber(code, 'Tell', 'no_such_name')).toThrow(/holds no no_such_name in Tell of the card/);
    expect(() => kitNumber('no such card', 'Tell', 'count')).toThrow(/holds no count/);
  }, READS_MADE_DATA_MS);
});
