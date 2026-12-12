// A CAP THAT GROWS FROM A LATER LAND IS NAMED (views.behaviourAttacks: cap, capLater, capLaterFromLand).
// Asked by the enemies' builder on Dec 10, 2026, 10:01 AM MT: the Shield Shove's When (game-plan/
// ENEMIES-behaviours.md l.167: "one active, with a second allowed from LA6 onward only on a different rider
// approach angle") held no named measure, and his hand read the three at their places in the sentence.
// The cards are found by the plan's own words (a count "allowed from LA<n> onward"); no name and no number of
// the game is typed here.
import { describe, expect, it } from 'vitest';
import { behaviourAttackHas, behaviourAttackNumber, enemyCards, views } from '../../src/data/index';
import type { BehaviourAttackCard } from '../../src/data/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This reads the made data.
const READS_MADE_DATA_MS = 60_000;
/** The plan's words of a cap that grows: a count allowed from a land onward; the land's number is the group. */
const GROWS = /allowed from LA(\d+) onward/;
const FILE = 'game-plan/ENEMIES-behaviours.md';

describe('a cap of a behaviour\'s card that grows from a later land', () => {
  it('is named on the card: the cap, the later cap, and the land the later cap stands from', () => {
    const cards = enemyCards.filter((c) => c.file === FILE && GROWS.test(c.fields['When']?.raw ?? ''));
    expect(cards.length).toBeGreaterThan(0);
    for (const c of cards) {
      expect(views.behaviourAttacks.order as string[], c.heading).toContain(c.heading);
      const h = c.heading as BehaviourAttackCard;
      for (const key of ['cap', 'capLater', 'capLaterFromLand'] as const) expect(behaviourAttackHas(h, key), `${h} ${key}`).toBe(true);
      expect(behaviourAttackNumber(h, 'capLaterFromLand'), h).toBe(Number(GROWS.exec(c.fields['When']!.raw)![1]));
      expect(behaviourAttackNumber(h, 'capLater'), h).toBeGreaterThan(behaviourAttackNumber(h, 'cap'));
    }
  }, READS_MADE_DATA_MS);
});
