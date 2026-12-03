// The reads of the elites' cards (src/sim/enemies/elites/reads.ts): every number is read by name from the
// data's views (DV15, DV16); no read by place or by words and no stand-in is left.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { attackCard, eliteBodyHas, eliteBodyNumber, views } from '../../../../src/data/index';
import { eliteBand, eliteCards, eliteClass, eliteNumber } from '../../../../src/sim/enemies/elites/index';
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

  it('a second class is the data\'s `strikeClasses`, and null where the data names none', () => {
    for (const c of cards) {
      const named = attackCard('elites', c.heading).strikeClasses;
      expect(eliteClass(c.heading, 1), c.heading).toBe(named ? named[1] : null);
    }
    // The two cards of this folder that lay a thing of a second class have one.
    for (const h of ['Sunburst Split-Orb, Sun-Priestess', 'Glacial Cleave, Frost Giant Jarl']) expect(eliteClass(h, 1), h).not.toBeNull();
  });

  it('a band is the view\'s by the elite\'s name', () => {
    for (const name of new Set(cards.map((c) => c.elite))) {
      const b = eliteBand(name);
      if (!eliteBodyHas(name, 'bandFrom_L')) {
        expect(b, name).toBeNull();
        continue;
      }
      expect(b!.from).toBe(eliteBodyNumber(name, 'bandFrom_L'));
      expect(b!.to).toBe(eliteBodyNumber(name, 'bandTo_L'));
      expect(b!.retreat).toBe(eliteBodyHas(name, 'retreatInside_L') ? eliteBodyNumber(name, 'retreatInside_L') : b!.from);
    }
  });

  it('the file of the reads asks the views alone: no card\'s words, no measure by its place', () => {
    const source = readFileSync(new URL('../../../../src/sim/enemies/elites/reads.ts', import.meta.url), 'utf8');
    for (const word of ['enemyCards', 'enemyCardNumber', 'enemyCardMeasures', '.raw', 'matchAll', '.measures']) expect(source, word).not.toContain(word);
  });

  it('a key no card names throws by the card\'s name', () => {
    expect(() => eliteNumber(cards[0]!.heading, 'no_such_key')).toThrow(cards[0]!.heading);
  });
});
