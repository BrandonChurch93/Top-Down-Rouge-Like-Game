// The behaviours' numbers as code reads them: by the card's heading and the key, from the view of the
// behaviours' attacks. Every expected value is read from the made data's provenance; none is typed here.
import { describe, expect, it } from 'vitest';
import { behaviourAttack, behaviourAttackHas, behaviourAttackNumber, views } from '../../src/data/index';
import type { BehaviourAttackMeasure } from '../../src/data/index';
import provenance from '../../src/data/provenance/views.json';

type Names = Record<string, { read?: string; card?: string; file: string; line: number }>;
const prov = (provenance as unknown as { behaviourAttacks: { cards: Record<string, { names: Names }>; counts: { cards: number; numbers: number } } }).behaviourAttacks;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the behaviours\' numbers in their own view', () => {
  it('gives every key of every card by name, with its plan file and line, and the class of the strike', () => {
    const cards = views.behaviourAttacks.order;
    expect(cards.length).toBe(prov.counts.cards);
    // the view of the enemy attacks and the view of the named elites stand as they were: none of these is theirs
    for (const h of cards) {
      expect((views.enemyAttacks.order as string[]).includes(h), h).toBe(false);
      expect((views.eliteAttacks.order as string[]).includes(h), h).toBe(false);
    }
    let n = 0;
    for (const h of cards) {
      const card = behaviourAttack(h);
      expect(card.heading).toBe(h);
      expect(card.strikeClass === null || views.enemyAttacks.classes.includes(card.strikeClass), h).toBe(true);
      for (const [key, p] of Object.entries(prov.cards[h]!.names)) {
        expect(behaviourAttackHas(h, key as BehaviourAttackMeasure), `${h} ${key}`).toBe(true);
        expect(Number.isFinite(behaviourAttackNumber(h, key as BehaviourAttackMeasure)), `${h} ${key}`).toBe(true);
        expect(views.behaviourAttacks.names as string[]).toContain(key);
        expect(p.file.length).toBeGreaterThan(0);
        expect(p.line).toBeGreaterThan(0);
        n++;
      }
      expect(Object.keys(card.numbers).length, h).toBe(Object.keys(prov.cards[h]!.names).length);
    }
    expect(n).toBe(prov.counts.numbers);
  }, READS_MADE_DATA_MS);

  it('gives a number another card holds as that card\'s own, and throws on a key the card does not hold', () => {
    let taken = 0;
    for (const h of views.behaviourAttacks.order) {
      for (const [key, p] of Object.entries(prov.cards[h]!.names)) {
        const m = /^(.+)\|=(\w+)$/.exec(p.read ?? '');
        if (!m) continue;
        const from = m[1] as (typeof views.behaviourAttacks.order)[number];
        expect(behaviourAttackNumber(h, key as BehaviourAttackMeasure), `${h} ${key}`).toBe(behaviourAttackNumber(from, m[2] as BehaviourAttackMeasure));
        taken++;
      }
    }
    expect(taken).toBeGreaterThan(0);
    const first = views.behaviourAttacks.order[0]!;
    const missing = views.behaviourAttacks.names.find((k) => !behaviourAttackHas(first, k));
    expect(missing).toBeDefined();
    expect(() => behaviourAttackNumber(first, missing!)).toThrow(/names no/);
  }, READS_MADE_DATA_MS);
});
