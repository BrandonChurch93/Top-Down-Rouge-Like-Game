// The attack cards under one shape, as code reads them. Every expected value is read from the made data or its
// provenance; none is typed here.
import { describe, expect, it } from 'vitest';
import { attackCard, attackCardForm, attackCardHas, attackCardLaysMark, attackCards, attackCardsOf, bossAttackCards, groundMarkCounts } from '../../src/data/index';
import type { AttackCardSet } from '../../src/data/index';
import provenance from '../../src/data/provenance/attack-cards.json';

const prov = provenance as unknown as { cards: { set: string; card: string; file: string; line: number; groundMark: { line: number } }[] };

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the attack cards', () => {
  it('gives every card once under its set, with a form of its set, its plan file and line, and the line its mark was read from', () => {
    expect(attackCards.cards.length).toBeGreaterThan(0);
    expect(prov.cards.length).toBe(attackCards.cards.length);
    let all = 0;
    for (const set of attackCards.sets) {
      const cards = attackCardsOf(set);
      expect(cards.length, set).toBeGreaterThan(0);
      all += cards.length;
      expect(new Set(cards.map((c) => c.card)).size, set).toBe(cards.length);
      for (const c of cards) {
        expect(attackCardHas(set, c.card)).toBe(true);
        expect(attackCard(set, c.card)).toBe(c);
        expect(attackCards.forms[set], c.card).toContain(attackCardForm(set, c.card));
        // A card of the plan's list of "none for a regular" keeps the mark an elite lays under eliteMarks.
        const named = [...c.groundMark.marks, ...(c.groundMark.eliteMarks ?? [])];
        expect(c.groundMark.lays, c.card).toBe(named.length > 0);
        expect(attackCardLaysMark(set, c.card), c.card).toBe(c.groundMark.lays);
        if (!c.groundMark.regularNone) expect(attackCardLaysMark(set, c.card, true), c.card).toBe(c.groundMark.lays);
        for (const m of named) expect(attackCards.terms.find((t) => t.term === m.term)?.shape, c.card).toBe(m.shape);
      }
      expect(attackCardHas(set, 'no such card of the plan')).toBe(false);
      expect(() => attackCard(set, 'no such card of the plan')).toThrow(/hold no card/);
    }
    expect(all).toBe(attackCards.cards.length);
    attackCards.cards.forEach((c, i) => {
      const p = prov.cards[i]!;
      expect(`${p.set} ${p.card}`).toBe(`${c.set} ${c.card}`);
      expect(p.file.length, c.card).toBeGreaterThan(0);
      expect(p.line, c.card).toBeGreaterThan(0);
      expect(p.groundMark.line, c.card).toBeGreaterThan(0);
    });
  }, READS_MADE_DATA_MS);

  it('counts the cards with a mark and without as the cards themselves say (quality bar M9)', () => {
    const counts = groundMarkCounts();
    const count = (sets: AttackCardSet[]) => {
      const cards = attackCards.cards.filter((c) => sets.includes(c.set));
      return { cards: cards.length, withMark: cards.filter((c) => c.groundMark.lays).length, withoutMark: cards.filter((c) => !c.groundMark.lays).length };
    };
    for (const set of attackCards.sets) {
      const of = count([set]), said = counts.bySet[set];
      expect(said.cards, set).toBe(of.cards);
      expect(said.withMark, set).toBe(of.withMark);
      expect(said.withoutMark, set).toBe(of.withoutMark);
      expect(of.withMark + of.withoutMark, set).toBe(of.cards);
    }
    const kitSets = attackCards.sets.filter((s) => attackCardsOf(s).every((c) => c.code === undefined && c.name !== undefined));
    const enemy = count(attackCards.sets.filter((s) => !kitSets.includes(s))), kit = count(kitSets);
    expect(counts.enemy.cards).toBe(enemy.cards);
    expect(counts.enemy.withMark).toBe(enemy.withMark);
    expect(counts.kit.cards).toBe(kit.cards);
    expect(counts.kit.withMark).toBe(kit.withMark);
  }, READS_MADE_DATA_MS);

  it('gives every boss and giant card its attacks, each a card of the data', () => {
    const bosses = bossAttackCards();
    expect(bosses.length).toBeGreaterThan(0);
    const lands = [...new Set(bosses.map((b) => b.land))];
    expect(lands.reduce((n, land) => n + bossAttackCards(land).length, 0)).toBe(bosses.length);
    for (const b of bosses) {
      expect(b.attacks.length, b.name).toBeGreaterThan(0);
      for (const a of b.attacks) {
        expect(a.lays, `${b.name}: ${a.name}`).toBe(a.marks.length > 0);
        for (const m of a.marks) expect(attackCards.terms.some((t) => t.term === m), `${b.name}: ${m}`).toBe(true);
        // an attack that names its card of the data lays what that card lays
        const set = a.set ?? (a.kitCard === undefined ? undefined : attackCards.sets.find((s) => attackCardHas(s, a.kitCard!)));
        const card = a.card ?? a.kitCard;
        if (set !== undefined && card !== undefined) expect(a.lays, `${b.name}: ${a.name}`).toBe(attackCardLaysMark(set, card));
      }
    }
    expect(bossAttackCards('no such land')).toEqual([]);
  }, READS_MADE_DATA_MS);
});
