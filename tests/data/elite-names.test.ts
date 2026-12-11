// The lists of bodies an elite's card names in its words, by name (views.eliteNames, `eliteNameList`): the
// bodies the Pack Snarl links are asked of the data by the key `rallyBodies`, not typed in the code (the ask of
// the elites' builder, Dec 10, 2026, 8:26 AM MT; the remainder of the map's row O2449: "the Pack Snarl's three
// names ... typed in src/sim/enemies/elites/cards.ts"). Every expected value is read from the made data and
// its provenance; none is typed here.
import { describe, expect, it } from 'vitest';
import { eliteNameList, eliteNameListHas, rosters, views } from '../../src/data/index';
import type { EliteNameCard, EliteNameKey } from '../../src/data/index';
import enemyCardsJson from '../../src/data/enemy-cards.json';
import viewsProvenance from '../../src/data/provenance/views.json';

type NameProv = { field: string; file: string; line: number; read: string; where: { file: string; line: number } };
const prov = (viewsProvenance as unknown as { eliteNames: { file: string; where: string; cards: Record<string, { names: Record<string, NameProv> }> } }).eliteNames;
const enemyCards = (enemyCardsJson as unknown as { cards: { heading: string; file: string; fields: Record<string, { raw: string }> }[] }).cards;
const lists = views.eliteNames;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the lists of bodies an elite\'s card names', () => {
  it('gives every list by its key: the names in the brackets of the card\'s own field, each a body of the caster\'s land or the child of one', () => {
    expect(lists.order.length).toBeGreaterThan(0);
    for (const card of lists.order) {
      const own = enemyCards.filter((c) => c.heading === card && c.file === prov.file);
      expect(own.length, card).toBe(1);
      const entry = lists.cards[card];
      const land = rosters.find((l) => l.code === entry.land)!;
      expect(land.bodies.some((b) => b.name === entry.caster), card).toBe(true);
      const keys = Object.keys(entry.lists) as EliteNameKey[];
      expect(keys.length, card).toBeGreaterThan(0);
      for (const key of keys) {
        const p = prov.cards[card]!.names[key]!, list = eliteNameList(card, key);
        expect(eliteNameListHas(card, key)).toBe(true);
        // THE EQUALITY: what a pattern on the raw words gives (the brackets of the plan's line) is what the name gives.
        const source = p.read.slice(p.read.indexOf('/') + 1, -1);
        const raw = own[0]!.fields[p.field]!.raw;
        expect(new RegExp(source).exec(raw)?.[1], `${card} ${key}`).toBe(list.join(', '));
        expect(raw, `${card} ${key}`).toContain(`(${list.join(', ')})`);
        for (const name of list) {
          const parent = Object.values(views.rosterChildren.bodies).find((b) => b.child === name);
          expect(land.bodies.some((b) => b.name === name) || parent?.land === land.number, `${card} ${key}: ${name}`).toBe(true);
        }
        expect(lists.names).toContain(key);
        expect(p.where.file).toBe(prov.where);
      }
    }
  }, READS_MADE_DATA_MS);

  it('throws by name for a list a card does not hold', () => {
    const card = lists.order[0] as EliteNameCard;
    expect(eliteNameListHas(card, 'no such list' as EliteNameKey)).toBe(false);
    expect(() => eliteNameList(card, 'no such list' as EliteNameKey)).toThrow(/names no list/);
  }, READS_MADE_DATA_MS);
});
