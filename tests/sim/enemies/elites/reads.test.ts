// The reads of the elites' cards (src/sim/enemies/elites/reads.ts): every number is read by name, from the
// data's two views or by the measure's own name in the card's field; no read by place or by words is left
// for a number, and the one kind of stand-in left is a second class the data does not name.
import { describe, expect, it } from 'vitest';
import { enemyCardNumber, views } from '../../../../src/data/index';
import { eliteCards, eliteClass, eliteNumber, namedReads, standIns } from '../../../../src/sim/enemies/elites/index';
import { makeEliteBed } from './bed';

const bed = makeEliteBed('Ironclad Captain');
const cards = eliteCards((s) => bed.ctx.ticks(s), bed.data.stepHz);
type Held = Record<string, { numbers: Record<string, number>; strikeClass: string | null } | undefined>;
const held = (heading: string): Held[string] => (views.enemyAttacks.cards as Held)[heading] ?? (views.eliteAttacks.cards as Held)[heading];

describe('the reads of the elites\' cards', () => {
  it('every card is held by one of the data\'s two views, and its first class is the view\'s', () => {
    for (const c of cards) {
      const v = held(c.heading);
      expect(v, c.heading).toBeDefined();
      expect(eliteClass(c.heading), c.heading).toBe(v!.strikeClass);
      expect(eliteNumber(c.heading, 'cooldown_s')).toBe(v!.numbers['cooldown_s']);
    }
  });

  it('a number the views do not hold is read by its own name in the card\'s field, never by place or by words', () => {
    for (const r of namedReads()) {
      expect(r.read).toMatch(/^[A-Za-z -]+\.[A-Za-z_]+$/);
      const dot = r.read.indexOf('.');
      expect(eliteNumber(r.heading, r.key)).toBe(enemyCardNumber(r.heading, r.read.slice(0, dot), r.read.slice(dot + 1)));
    }
  });

  it('the stand-ins left are second classes alone', () => {
    for (const s of standIns()) expect(s.key).toBe('strikeClasses[1]');
  });

  it('a key no card names throws by the card\'s name', () => {
    expect(() => eliteNumber(cards[0]!.heading, 'no_such_key')).toThrow(cards[0]!.heading);
  });
});
