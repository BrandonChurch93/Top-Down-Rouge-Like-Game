// The named elites' numbers as code reads them: by the card's heading and the key, from the view of the
// named elites' attacks. Every expected value is read from the made data's provenance; none is typed here.
import { describe, expect, it } from 'vitest';
import { eliteAttack, eliteAttackHas, eliteAttackNumber, views } from '../../src/data/index';
import type { EliteAttackMeasure } from '../../src/data/index';
import provenance from '../../src/data/provenance/views.json';

type Names = Record<string, { read?: string; file: string; line: number }>;
const prov = (provenance as unknown as { eliteAttacks: { cards: Record<string, { names: Names }>; counts: { cards: number; numbers: number } } }).eliteAttacks;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the named elites\' numbers in their own view', () => {
  it('gives every key of every card by name, with its plan file and line, and the class of the strike', () => {
    const cards = views.eliteAttacks.order;
    expect(cards.length).toBe(prov.counts.cards);
    // the view of the enemy attacks stands as it was: none of these is a card of it
    for (const h of cards) expect((views.enemyAttacks.order as string[]).includes(h), h).toBe(false);
    let n = 0;
    for (const h of cards) {
      const card = eliteAttack(h);
      expect(card.heading).toBe(h);
      expect(card.strikeClass === null || views.enemyAttacks.classes.includes(card.strikeClass), h).toBe(true);
      for (const [key, p] of Object.entries(prov.cards[h]!.names)) {
        expect(eliteAttackHas(h, key as EliteAttackMeasure), `${h} ${key}`).toBe(true);
        expect(Number.isFinite(eliteAttackNumber(h, key as EliteAttackMeasure)), `${h} ${key}`).toBe(true);
        expect(views.eliteAttacks.names as string[]).toContain(key);
        expect(p.file.length).toBeGreaterThan(0);
        expect(p.line).toBeGreaterThan(0);
        n++;
      }
      expect(Object.keys(card.numbers).length, h).toBe(Object.keys(prov.cards[h]!.names).length);
    }
    expect(n).toBe(prov.counts.numbers);
  }, READS_MADE_DATA_MS);
});
