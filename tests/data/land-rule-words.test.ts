// The words of the land rules' own cards by name (views.landRuleWords, `landRuleAttackWord`): the body that
// comes in files is asked of the data by its name `fileBody`, not read off the card's When by a pattern typed
// in the code (the enemies' owner's ask of Dec 10, 2026, 4:04 AM MT, beside the map's row O2540). Every expected
// value is read from the made data and its provenance; none is typed here.
import { describe, expect, it } from 'vitest';
import { landRuleAttackWord, landRuleCarriersOf, views } from '../../src/data/index';
import type { LandRuleWordCard, LandRuleWordName } from '../../src/data/index';
import enemyCardsJson from '../../src/data/enemy-cards.json';
import rostersJson from '../../src/data/rosters.json';
import viewsProvenance from '../../src/data/provenance/views.json';

type NameProv = { field: string; file: string; line: number; read: string; where: { file: string; line: number } };
const prov = (viewsProvenance as unknown as { landRuleWords: { file: string; where: string; cards: Record<string, { names: Record<string, NameProv> }> } }).landRuleWords;
const enemyCards = (enemyCardsJson as unknown as { cards: { heading: string; file: string; fields: Record<string, { raw: string }> }[] }).cards;
const bodies = (rostersJson as unknown as { lands: { bodies: { name: string }[] }[] }).lands.flatMap((l) => l.bodies.map((b) => b.name));
const words = views.landRuleWords;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the words of the land rules\' own cards', () => {
  it('gives every word by its key: the words of the pattern on the card\'s own field, a body of the rosters', () => {
    expect(words.order.length).toBeGreaterThan(0);
    for (const card of words.order) {
      // a land rule's own card: named "<rule>, ..." by a rule of the land rule table (views.landRuleCarriers)
      expect(views.landRuleCarriers.order.some((rule) => card.startsWith(`${rule}, `)), card).toBe(true);
      const own = enemyCards.filter((c) => c.heading === card && c.file === prov.file);
      expect(own.length, card).toBe(1);
      const keys = Object.keys(words.cards[card].words) as LandRuleWordName[];
      expect(keys.length, card).toBeGreaterThan(0);
      for (const key of keys) {
        const p = prov.cards[card].names[key], word = landRuleAttackWord(card, key);
        // THE EQUALITY: what a pattern on the raw words gives today (as the director's file read it) is what the name gives.
        const source = p.read.slice(p.read.indexOf('/') + 1, -1);
        expect(new RegExp(source).exec(own[0].fields[p.field].raw)?.[1], `${card} ${key}`).toBe(word);
        expect(bodies, `${card} ${key}`).toContain(word);
        expect(words.names).toContain(key);
        expect(p.where.file).toBe(prov.where);
      }
    }
  }, READS_MADE_DATA_MS);

  it('names the Formation\'s three carriers by what each does: the body that comes in files, the one that bolts along an axis and the one that rams along it', () => {
    // the rule's own card: the one card of the words named by the rule whose bodies come in files (the key fileBody)
    const card = words.order.find((c) => Object.hasOwn(words.cards[c].words, 'fileBody')) as LandRuleWordCard;
    const rule = views.landRuleCarriers.order.find((r) => card.startsWith(`${r}, `))!;
    const byRole = [landRuleAttackWord(card, 'fileBody'), landRuleAttackWord(card, 'boltBody'), landRuleAttackWord(card, 'ramBody')];
    // three bodies, each once, and together the bodies that carry the rule (the plan's land rule table)
    expect(new Set(byRole).size).toBe(byRole.length);
    expect([...byRole].sort()).toEqual([...landRuleCarriersOf(rule).bodies].sort());
  }, READS_MADE_DATA_MS);

  it('throws by name for a word a card does not hold', () => {
    const card = words.order[0] as LandRuleWordCard;
    expect(() => landRuleAttackWord(card, 'no such word' as LandRuleWordName)).toThrow(/names no word/);
  }, READS_MADE_DATA_MS);
});
