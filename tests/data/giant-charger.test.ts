// The giants' names J asked for on Dec 3, 2026: the count of the Pounce Chain's lanes, the distance the Wall
// Breaker waits for and the time of its end ring (views.kitNumbers), and the lane of the Giant Ram, the
// Telegraphed Charger's move a giant inherits (views.inheritedAttacks, a view of its own: the list of the behaviours' cards stands as it
// was). Every expected value is read from the made data and its provenance; none is typed.
import { describe, expect, it } from 'vitest';
import { behaviourAttack, inheritedAttack, inheritedAttackNumber, kitCard, kitNumber, views } from '../../src/data';
import type { BehaviourAttackMeasure, InheritedAttackCard, InheritedAttackMeasure, KitCardCode } from '../../src/data';
import viewsProvenance from '../../src/data/provenance/views.json';

type NameProv = { field: string; line: number; how: string; read: string; file?: string };
const prov = viewsProvenance as unknown as {
  kitNumbers: { cards: Record<string, { names: Record<string, NameProv> }> };
  inheritedAttacks: { file: string; where: string; cards: Record<string, { names: Record<string, NameProv> }> };
};
const numbersOf = (text: string) => [...text.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
const COUNT_WORDS = /the count word "([A-Za-z]+)"/;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the giants\' names for the boss loops', () => {
  const kit = views.kitNumbers, inherited = views.inheritedAttacks;
  // the cards of the giants: the plan's own word opens who bears the card
  const chargerCodes = kit.order.filter((code) => kitCard(code as KitCardCode).who.startsWith('Giant '));

  it('holds the count of lanes, the distance and the end ring under the giants\' cards, each on the words of its field', () => {
    expect(chargerCodes.length).toBeGreaterThan(1);
    let n = 0;
    for (const code of chargerCodes) {
      for (const [key, value] of Object.entries(kit.cards[code]!.numbers)) {
        const dot = key.indexOf('.'), field = key.slice(0, dot), name = key.slice(dot + 1), p = prov.kitNumbers.cards[code]!.names[key]!;
        const raw = kitCard(code as KitCardCode).fields[field]!.raw;
        expect(kitNumber(code, field, name)).toBe(value);
        const word = COUNT_WORDS.exec(p.how)?.[1];
        // a count the plan writes as a word stands as that word in the field; a figure stands as the figure
        if (word) expect(raw.toLowerCase(), `${code} ${key}`).toContain(word.toLowerCase());
        else expect(numbersOf(raw), `${code} ${key}`).toContain(value);
        n++;
      }
    }
    expect(n).toBeGreaterThan(2);
    const names = chargerCodes.flatMap((code) => Object.keys(kit.cards[code]!.numbers));
    for (const key of ['Tell.count', 'When.from_L', 'Strike.ring_s']) expect(names).toContain(key);
  }, READS_MADE_DATA_MS);

  it('holds the Giant Ram in a view of its own, under the keys the regular Ram bears, and leaves the behaviours\' list as it was', () => {
    expect(inherited.order.length).toBeGreaterThan(0);
    for (const card of inherited.order) {
      expect(card).toMatch(/, inherited giant .+ move$/);
      expect((views.behaviourAttacks.order as string[])).not.toContain(card);
      expect(inheritedAttack(card).heading).toBe(card);
      for (const [key, value] of Object.entries(inheritedAttack(card).numbers)) {
        expect(inherited.names).toContain(key);
        expect(inheritedAttackNumber(card, key as InheritedAttackMeasure)).toBe(value);
        expect(prov.inheritedAttacks.cards[card]!.names[key]!.line).toBeGreaterThan(0);
      }
    }
    // the Giant Ram's keys are keys of the regular Ram's card: one name for one thing
    const giantRam = inherited.order.find((c) => c.startsWith('Giant Ram,'))!;
    const ram = views.behaviourAttacks.order.find((c) => c.startsWith('Ram,'))!;
    expect(giantRam).toBeDefined();
    expect(ram).toBeDefined();
    const ramKeys = Object.keys(behaviourAttack(ram).numbers) as BehaviourAttackMeasure[];
    for (const key of Object.keys(inheritedAttack(giantRam).numbers)) expect(ramKeys, key).toContain(key);
    expect(inheritedAttack(giantRam).strikeClass).toBe(behaviourAttack(ram).strikeClass);
  }, READS_MADE_DATA_MS);

  it('throws on a key the card does not hold', () => {
    const card = inherited.order[0]!;
    expect(() => inheritedAttackNumber(card, 'no_such_key' as InheritedAttackMeasure)).toThrow(/names no no_such_key/);
    expect(() => inheritedAttackNumber('no such card' as InheritedAttackCard, inherited.names[0]!)).toThrow();
  }, READS_MADE_DATA_MS);
});
