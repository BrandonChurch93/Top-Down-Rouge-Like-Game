// The reads of the elites' cards (src/sim/enemies/elites/reads.ts): every number is read by name from the
// data's views (DV15, DV16); no read by place or by words and no stand-in is left.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { attackCard, attackCardHas, attackCardsOf, eliteBodyHas, eliteBodyNumber, views } from '../../../../src/data/index';
import { eliteBand, eliteCards, eliteClass, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { makeEliteBed } from './bed';

/**
 * The time limit of every test of this file, in ms, a named number of its own (the lead's rule 1 of Dec 4, 2026,
 * 1:22 AM MT: none stands on vitest's own; the keeper's row O3634). The tests ride no loop; one reads a carried
 * file (the source of the reads). No number of the game.
 */
const READS_FILES_MS = 60_000;
vi.setConfig({ testTimeout: READS_FILES_MS });

/** The data's set of the sixteen named elites' cards (pipeline/GROUND-MARKS.tsv, the set of game-plan/ENEMIES-elites.md). */
const SET = 'elites';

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

  // THE OTHER WAY (the keeper's row O3635): the test above holds that a card of the hand is a card of a view;
  // these hold that a card of the data is a card of the hand, so that a card left out of the hand is red here
  // by an expect of its own. (tests/sim/enemies/elites/m9.test.ts holds it too, by playing every card of the
  // data's set from the hand: there a card the hand lacks is red by a throw of the play, not by its name.)
  it('the hand is the data\'s set of the elites\' cards, each once, in the data\'s order', () => {
    const set = attackCardsOf(SET).map((c) => c.card);
    expect(set.length).toBeGreaterThan(0);
    expect(cards.map((c) => c.heading)).toEqual(set);
  });

  it('every card of the view of the elites\' attacks, and every card of the enemies\' view that is of the elites\' set, is a card of the hand', () => {
    const hand = cards.map((c) => c.heading);
    const own = views.enemyAttacks.order.filter((h) => attackCardHas(SET, h));
    expect(views.eliteAttacks.order.length).toBeGreaterThan(0);
    expect(own.length).toBeGreaterThan(0);
    for (const h of [...views.eliteAttacks.order, ...own]) expect(hand, h).toContain(h);
    // And the two views hold no more and no fewer than the set: a card of the set that neither view holds is read by no name.
    expect([...views.eliteAttacks.order, ...own].sort()).toEqual(attackCardsOf(SET).map((c) => c.card).sort());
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
