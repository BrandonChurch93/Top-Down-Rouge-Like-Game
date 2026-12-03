// The named elites' numbers as code reads them: by the card's heading and the key, from the view of the enemy
// attacks. Every expected value is read from the made data's provenance; none is typed here.
import { describe, expect, it } from 'vitest';
import { enemyAttack, enemyAttackHas, enemyAttackNumber, views } from '../../src/data/index';
import type { EnemyAttackCard, EnemyAttackMeasure } from '../../src/data/index';
import provenance from '../../src/data/provenance/views.json';

type Names = Record<string, { read?: string; file: string; line: number }>;
const prov = (provenance as unknown as { enemyAttacks: { cards: Record<string, { names: Names }>; eliteNumbers: { counts: { cards: number; numbers: number } } } }).enemyAttacks;

describe('the named elites\' numbers in the view of the enemy attacks', () => {
  it('gives every key of every card by name, with its plan file and line, and the class of the strike', () => {
    const cards = views.enemyAttacks.order.filter((h) => Object.values(prov.cards[h]!.names).some((n) => n.read !== undefined));
    expect(cards.length).toBe(prov.eliteNumbers.counts.cards);
    let n = 0;
    for (const h of cards) {
      const card = enemyAttack(h as EnemyAttackCard);
      expect(card.heading).toBe(h);
      expect(card.strikeClass === null || views.enemyAttacks.classes.includes(card.strikeClass), h).toBe(true);
      for (const [key, p] of Object.entries(prov.cards[h]!.names)) {
        expect(enemyAttackHas(h as EnemyAttackCard, key as EnemyAttackMeasure), `${h} ${key}`).toBe(true);
        expect(Number.isFinite(enemyAttackNumber(h as EnemyAttackCard, key as EnemyAttackMeasure)), `${h} ${key}`).toBe(true);
        expect(views.enemyAttacks.names).toContain(key);
        expect(p.file.length).toBeGreaterThan(0);
        expect(p.line).toBeGreaterThan(0);
        n++;
      }
      expect(Object.keys(card.numbers).length, h).toBe(Object.keys(prov.cards[h]!.names).length);
    }
    expect(n).toBe(prov.eliteNumbers.counts.numbers);
  });
});
