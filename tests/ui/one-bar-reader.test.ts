// THE BOSSES THAT SHARE ONE BAR ARE READ FROM THE DATA (row O2423 of work/OWED.md, the data builder's row for
// the screens of Dec 9, 2026, 4:29 PM MT: "src/ui/hud-top.ts l.140 twinCard (screens)", "a move onto a reader, no
// behaviour changes today"; the screens app builder's brief of Dec 10, 2026, 2:03 AM MT: `barKindOf` asks the
// data's reader, `twinCard` stays exported as a test's reader of the composed bar).
// THE PLAN'S OWN WORDS: game-plan/ENEMIES-bosses.md l.98, "Twin bosses (the Twin Forge-Wardens) share one bar";
// the data holds them as views.oneBarBosses, read by `sharesOneBar` (src/data/views.ts).
// WHAT IS HELD HERE:
// - the kind of a fight's bar is the Twins' for the cards the data's list names, and for no other card;
// - it FOLLOWS THE LIST: a card laid on the list is the Twins' kind, a card taken off it is not (the list is
//   changed in this file's own copy of the data and set back; no other file sees it);
// - a lord's fight stays captioned, whatever its card;
// - the composed bar of the kind is drawn for a boss the list names, so the layout and the data say one thing.
// No name of a boss is typed: each is read from the data or from the carried layout.
import { describe, expect, it } from 'vitest';
import { bossCards } from '../../src/data/boss-cards';
import { sharesOneBar, views } from '../../src/data/views';
import { barKindOf, runnerCard, twinCard } from '../../src/ui/hud-top';
import type { BarKind } from '../../src/ui/hud-top';

/** The time limit of a test here, in ms: each reads a carried file or the data's own (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 for a test that reads a carried file). Its own, named. */
const READS_FILES_MS = 60_000;

/** Every boss and giant card of the data by its name, each once. */
const cards = [...new Set(Object.values(bossCards).flat().map((c) => c.name))];
/** The list of the data: the names of the cards whose boss shares one bar. */
const listed = (): string[] => views.oneBarBosses.names;
/** The kind of a card's fight that is no lord's and no stronger form's, with the Twins' kind left out: this test's own reading of the data. */
const kindWithoutList = (card: string): BarKind => (runnerCard(card) ? 'runner' : 'bar');
/** The list holds these names while `see` runs, and its own again after. */
function withList(names: string[], see: () => void): void {
  const own = [...listed()];
  views.oneBarBosses.names = names;
  try { see(); } finally { views.oneBarBosses.names = own; }
}

describe('the bosses that share one bar', () => {
  it('are named by the data: one at least, each a boss card of the data, each the name of a card of the list', () => {
    expect(listed().length).toBeGreaterThan(0);
    for (const name of listed()) {
      expect(cards, name).toContain(name);
      expect(sharesOneBar(name), name).toBe(true);
    }
    expect(views.oneBarBosses.cards.map((c) => c.name).sort()).toEqual([...listed()].sort());
  }, READS_FILES_MS);

  it('have the Twins\' kind of bar, a stronger form of them too; a lord\'s fight stays captioned', () => {
    for (const card of listed()) {
      expect(barKindOf({ card, row: {} }), card).toBe('twin');
      expect(barKindOf({ card, row: { strongerForm: true } }), card).toBe('twin');
      expect(barKindOf({ card, row: { lord: true } }), card).toBe('captioned');
    }
  }, READS_FILES_MS);

  it('are no other card: a card the list does not name has another kind, and a fight with no card too', () => {
    const others = cards.filter((card) => !sharesOneBar(card));
    expect(others.length).toBeGreaterThan(0);
    for (const card of others) expect(barKindOf({ card, row: {} }), card).toBe(kindWithoutList(card));
    expect(barKindOf({ row: {} })).toBe('bar');
  }, READS_FILES_MS);

  it('the kind follows the data\'s list: a card laid on the list is the Twins\' kind, a card taken off it is not', () => {
    const own = [...listed()];
    // A card of the data the list does not name, a Runner's where there is one (the kind asked before a Runner's).
    const others = cards.filter((card) => !own.includes(card));
    const other = others.find((card) => runnerCard(card)) ?? others[0];
    expect(other).toBeDefined();
    withList([...own, other!], () => {
      expect(barKindOf({ card: other!, row: {} }), `${other} laid on the list`).toBe('twin');
      for (const card of own) expect(barKindOf({ card, row: {} }), card).toBe('twin');
    });
    withList([], () => {
      for (const card of own) expect(barKindOf({ card, row: {} }), `${card} taken off the list`).toBe(kindWithoutList(card));
    });
    // The list is its own again.
    expect(listed()).toEqual(own);
    for (const card of own) expect(barKindOf({ card, row: {} }), card).toBe('twin');
  }, READS_FILES_MS);

  it('the composed bar of the kind is drawn for a boss the list names', () => {
    expect(sharesOneBar(twinCard()), twinCard()).toBe(true);
  }, READS_FILES_MS);
});
