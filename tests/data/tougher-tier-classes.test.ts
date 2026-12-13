// THE TWO HEALTH CLASSES OF A TOUGHER TIER (views.tougherTiers; the keeper's rows O35 and O2004).
//
// THE PLAN: game-plan/ENEMIES-behaviours.md, the Changes line of each card that opens "Tougher tier": "Tougher
// tier Light to Medium, lead time 0.52 s with the same cap."; "Tougher tier stays Heavy and uses a 120-degree
// `GuardArc`"; and one card that says no class of its own: "Tougher tier keeps the ring and changes only caster
// health and cooldown as Raise." The classes are the words of the plan's class table, for each of which the
// settings hold a health (game-plan/BALANCE.md, "4. Enemy numbers"; `hp_<word>`).
//
// WHY A VIEW (the enemies builder's ask of Dec 11, 2026, 10:59 AM MT; the lead's en36 of Dec 10): the tier's
// code read the two words off `Changes.raw` by a pattern typed there, "until" the data named them: "for each of
// those thirteen cards, by the card's heading, the class of the plain body and the class of the tougher one, as
// words of the plan's class table ... a reader `tougherTierClasses(card): { from: string; to: string } | null`".
//
// WHAT IS ASKED, each read here anew from the plan's own line:
//   1. every card whose Changes opens "Tougher tier" has an entry, in the cards' order, and no other card has one;
//   2. a card that says "<class> to <class>" holds those two, one that says "stays <class>" that one twice, and
//      the words stand on the plan's line;
//   3. a card that says neither says " as <name>." at the end of its first sentence, <name> opens the heading
//      of one other card of the view, and it holds that card's two;
//   4. every word is one the settings hold a health for;
//   5. the reader gives the entry, and null for a card that names no tougher tier.
// No number and no word of the game is typed here but the plan's two words that open the line and its two words
// of the shapes ("to", "stays"), which are the rule read: all else is read from the plan's file and the made data.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { enemyCards, settings, tougherTierClasses, views } from '../../src/data/index';
import provenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and
// one file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

interface Prov { file: string; label: string; cards: Record<string, { line: number; cardLine: number; as?: string }> }
const prov = (provenance as unknown as { tougherTiers: Prov }).tougherTiers;
const view = views.tougherTiers;
const cards = view.cards as Record<string, { from: string; to: string }>;
const plan = readFileSync(prov.file, 'utf8').split('\n');
const OPENS = 'Tougher tier';
const isClass = (word: string): boolean => `hp_${word.toLowerCase()}` in settings;
const lineOf = (heading: string): string => plan[prov.cards[heading]!.line - 1]!;
const nameOf = (heading: string): string => heading.split(', ')[0]!;

describe('the two health classes of a tougher tier (views.tougherTiers)', () => {
  it('holds an entry for every card whose Changes opens "Tougher tier", in the cards\' order, and for no other', () => {
    const want = enemyCards.filter((c) => (c.fields[prov.label]?.raw ?? '').startsWith(OPENS)).map((c) => c.heading);
    expect(want.length).toBeGreaterThan(0);
    expect(view.order).toEqual(want);
    expect(Object.keys(cards).sort()).toEqual([...want].sort());
    for (const heading of view.order) {
      expect(plan[prov.cards[heading]!.cardLine - 1], heading).toContain(heading);
      expect(lineOf(heading), heading).toContain(prov.label);
      expect(lineOf(heading), heading).toContain(`${OPENS} `);
    }
  }, READS_MADE_DATA_MS);

  it('a card that says two classes holds them, one that says the tier stays holds its class twice, as the plan\'s line says', () => {
    let [moved, stayed] = [0, 0];
    for (const heading of view.order) {
      if (prov.cards[heading]!.as !== undefined) continue;
      const line = lineOf(heading), after = line.slice(line.indexOf(OPENS) + OPENS.length + 1).split(/[ ,.]/);
      const { from, to } = cards[heading]!;
      if (after[0] === 'stays') { stayed++; expect([from, to], heading).toEqual([after[1], after[1]]); }
      else { moved++; expect(after[1], heading).toBe('to'); expect([from, to], heading).toEqual([after[0], after[2]]); expect(from, heading).not.toBe(to); }
    }
    // both shapes are real ones: the plan holds a card of each
    expect(moved).toBeGreaterThan(0);
    expect(stayed).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('a card that says no class of its own names one other card at the end of its first sentence, and holds that card\'s two', () => {
    const asking = view.order.filter((heading) => prov.cards[heading]!.as !== undefined);
    expect(asking.length).toBeGreaterThan(0);
    for (const heading of asking) {
      const meant = prov.cards[heading]!.as!, line = lineOf(heading);
      const words = line.slice(line.indexOf(OPENS) + OPENS.length + 1).split(' ');
      expect(isClass(words[0]!) || words[0] === 'stays', heading).toBe(false);
      expect(meant, heading).not.toBe(heading);
      expect(prov.cards[meant]?.as, heading).toBeUndefined();
      expect(view.order.filter((h) => h !== heading && nameOf(h) === nameOf(meant)), heading).toEqual([meant]);
      const sentence = line.slice(line.indexOf(OPENS)).split(/\.(?:\s|$)/)[0]!;
      expect(sentence.endsWith(` as ${nameOf(meant)}`), heading).toBe(true);
      expect(cards[heading], heading).toEqual(cards[meant]);
    }
  }, READS_MADE_DATA_MS);

  it('every word is one the settings hold a health for', () => {
    for (const heading of view.order) for (const word of [cards[heading]!.from, cards[heading]!.to]) expect(isClass(word), `${heading}: ${word}`).toBe(true);
  }, READS_MADE_DATA_MS);

  it('the reader gives the entry of a card, and null for a card that names no tougher tier', () => {
    for (const c of enemyCards) expect(tougherTierClasses(c.heading), c.heading).toEqual(cards[c.heading] ?? null);
    expect(enemyCards.length).toBeGreaterThan(view.order.length);
    expect(tougherTierClasses(view.order.join(''))).toBeNull();
  }, READS_MADE_DATA_MS);
});
