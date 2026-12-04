// The numbers and the class of the named elites' veteran trims (views.eliteTrimNumbers): the made module
// against the made data. No value of the game is typed here.
import { describe, expect, it } from 'vitest';
import { attackCards, eliteTrim, eliteTrimClass, eliteTrimClasses, eliteTrimMeasures, eliteTrimNumber, views } from '../../src/data';
import provenance from '../../src/data/provenance/views.json';

const view = views.eliteTrimNumbers;
type Names = Record<string, { field: string; file: string; line: number; read: string }>;
const prov = (provenance as unknown as { eliteTrimNumbers: { file: string; where: string; elites: Record<string, { card: string; names: Names }> } }).eliteTrimNumbers;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the numbers of the named elites\' veteran trims', () => {
  it('holds every elite that wears a trim, by the elite\'s name, with the card and the trim of views.eliteTrims', () => {
    expect(view.order).toEqual(views.eliteTrims.order);
    for (const name of view.order) {
      const m = eliteTrimMeasures(name), t = eliteTrim(name);
      expect(m.name).toBe(name);
      expect(m.card).toBe(t.card);
      expect(m.trim).toBe(t.trim);
    }
    expect(() => eliteTrimMeasures('No Such Elite')).toThrow(/No Such Elite/);
  }, READS_MADE_DATA_MS);
  it('reads each number by its key from the Changes of the card that bears the trim, and throws for a key the trim does not name', () => {
    let numbers = 0;
    for (const name of view.order) {
      const m = eliteTrimMeasures(name), names = prov.elites[name]!.names;
      expect(Object.keys(m.numbers).sort(), name).toEqual(Object.keys(names).sort());
      for (const [key, at] of Object.entries(names)) {
        const n = eliteTrimNumber(name, key);
        expect(Number.isFinite(n), `${name} ${key}`).toBe(true);
        expect(n, `${name} ${key}`).toBeGreaterThan(0);
        expect(at.field, `${name} ${key}`).toBe('Changes');
        expect(at.file, `${name} ${key}`).toBe(prov.file);
        expect(at.read.startsWith('Changes/'), `${name} ${key}`).toBe(true);
        expect(view.names as string[]).toContain(key);
        numbers++;
      }
      expect(() => eliteTrimNumber(name, 'noSuchKey')).toThrow(/noSuchKey/);
    }
    expect(numbers).toBeGreaterThan(view.order.length);
    expect(new Set(view.names).size).toBe(view.names.length);
  }, READS_MADE_DATA_MS);
  it('gives the class a trim deals: the one its Changes write, a damage class of the plan, or null where they write none', () => {
    const classes = attackCards.classes as string[];
    for (const name of view.order) {
      const c = eliteTrimClass(name), once = eliteTrimClasses(name);
      if (c === null) expect(once, name).toEqual([]);
      else {
        expect(classes, name).toContain(c);
        if (once.length) expect(once, name).toEqual([c]);
      }
    }
    // at least one trim's class is one the words "<Class> once" do not give
    expect(view.order.some((n) => eliteTrimClass(n) !== null && eliteTrimClasses(n).length === 0)).toBe(true);
  }, READS_MADE_DATA_MS);
  it('keeps a number the view of the elites\' attacks holds under the same key equal to it', () => {
    const cards = views.eliteAttacks.cards as Record<string, { numbers: Record<string, number | undefined> } | undefined>;
    let same = 0;
    for (const name of view.order) {
      const m = eliteTrimMeasures(name), card = cards[m.card];
      for (const [key, n] of Object.entries(m.numbers)) if (card?.numbers[key] !== undefined && key.startsWith('finality')) { expect(card.numbers[key], `${name} ${key}`).toBe(n); same++; }
    }
    expect(same).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);
});
