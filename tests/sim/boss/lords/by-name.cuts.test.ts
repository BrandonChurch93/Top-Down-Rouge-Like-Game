// The door by which the lords of lands 5 to 8 ask the data by name (src/sim/boss/lords/by-name.ts): the lines
// a probe of cuts of Dec 11, 2026, 5:48 to 5:50 AM MT found held by no test it ran. Each cut was laid in the
// working tree, the files run, the file put back; nothing of src was committed. Every cut ran against the two
// files of tests/sim/boss/lords that name the door (late-lords-by-name, reads-no-pattern); the cuts those
// left green ran against this file. The other files of the folder were not run against the cuts, so a test
// of theirs may hold a line too. No fault of the module was found: the tests hold what is. These hold:
//  1. `byName`: "Throws when the view holds no such card" (the door's own word, l.17), said by the heading
//     asked, and not by whatever a missing card breaks further in;
//  2. `wordByName`: the same of a word (l.26);
//  3. a name every object bears is no card of either view (the door asks `Object.hasOwn`): beyond the cuts,
//     the same line.
// MEASURED: 4 cuts (the two refusals, each never taken and always taken); the two files left 2 green (never
// taken, l.20 and l.29); this file turns both red. Left unheld: none.
// No number of the game is typed and no card's name: the headings and the names are the views' own.
import { describe, expect, it, vi } from 'vitest';
import { views } from '../../../../src/data/index';
import { byName, wordByName } from '../../../../src/sim/boss/lords/by-name';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 60,000 for one that reads a pack"). The tests read the made data and ride no loop,
 * as late-lords-by-name.test.ts does under the same limit. A limit of the clock only: no rule of the game
 * reads it.
 */
const READS_MADE_DATA_MS = 60_000;
vi.setConfig({ testTimeout: READS_MADE_DATA_MS });

/** A heading no card bears: a card's own heading with the test's words after it. */
const noCardOf = (heading: string): string => `${heading} (the test's: no card)`;
/** The names every object bears, none of them a card. */
const BORNE_BY_ALL = Object.getOwnPropertyNames(Object.prototype);

describe('the lords\' door to the data by name: a heading that is no card', () => {
  it('byName refuses it by its own heading, whatever name is asked', () => {
    const numbers = views.lordNumbers;
    expect(numbers.order.length).toBeGreaterThan(0);
    expect(numbers.names.length).toBeGreaterThan(0);
    for (const card of numbers.order) {
      const heading = noCardOf(card);
      expect(Object.hasOwn(numbers.cards, heading), heading).toBe(false);
      for (const name of numbers.names) expect(() => byName(heading, name), `${heading}, ${name}`).toThrow(heading);
    }
  });

  it('wordByName refuses it by its own heading, whatever word is asked', () => {
    const wordsOf = views.lordWords;
    expect(wordsOf.order.length).toBeGreaterThan(0);
    expect(wordsOf.names.length).toBeGreaterThan(0);
    for (const card of wordsOf.order) {
      const heading = noCardOf(card);
      expect(Object.hasOwn(wordsOf.cards, heading), heading).toBe(false);
      for (const name of wordsOf.names) expect(() => wordByName(heading, name), `${heading}, ${name}`).toThrow(heading);
    }
  });

  it('a name every object bears is no card: both refuse it by that name', () => {
    expect(BORNE_BY_ALL.length).toBeGreaterThan(0);
    for (const heading of BORNE_BY_ALL) {
      expect(Object.hasOwn(views.lordNumbers.cards, heading), heading).toBe(false);
      expect(Object.hasOwn(views.lordWords.cards, heading), heading).toBe(false);
      expect(() => byName(heading, views.lordNumbers.names[0]!), heading).toThrow(heading);
      expect(() => wordByName(heading, views.lordWords.names[0]!), heading).toThrow(heading);
    }
  });
});
