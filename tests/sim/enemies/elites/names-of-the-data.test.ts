// THE BODIES AN ELITE'S CARD LISTS IN BRACKETS ARE THE DATA'S WORD, AND THE HAND TYPES NONE OF THEM (the
// keeper's row O2449, its remainder: "the Pack Snarl's three names left typed and not asked").
// The plan: game-plan/ENEMIES-elites.md l.119, the When of Pack Snarl, Alpha Dire Wolf: "At least one eligible
// walking or running Weald regular (Briar Thrall, Dire Wolf, Briarling) is inside 3.20 L ...". The data's view
// of that bracket is `views.eliteNames`, read by `eliteNameList(card, 'rallyBodies')`: the names in the card's
// order (the data's builder's head ca08c4da; pipeline/elite-names.where.tsv, one row).
//
// WHAT IS HELD:
//  1. the view holds a list of bodies to link, and every card of it that holds one is a rallying card of the hand;
//  2. such a card links the view's names, name for name in the card's order, and no other rally lists a name;
//  3. the file of the cards (src/sim/enemies/elites/cards.ts) quotes no name of any list of the view.
// No rule of play moves: the Pack Snarl links the same three bodies and no other (tests/sim/enemies/elites/
// rallies.test.ts holds whom it links on a bed).
// Not about the view of the field: the bed is laid at the window itself, by name, only to read the cards.
// No number and no word of the game is typed here.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { eliteNameList, eliteNameListHas, views } from '../../../../src/data/index';
import { eliteCards } from '../../../../src/sim/enemies/elites/index';
import { makeBed } from '../driver';
import { atWindowItself } from './bed';

/** The time limit of each test here, in the machine's milliseconds: they read the made data and a file of the code from the disk (the lead's rule: at least 60,000 for a test that reads a carried file). No number of the game. */
const READS_FILES_MS = 60_000;
const NONE = 0;
/** The key of the view's lists that names whom a rally links. */
const RALLY_BODIES = 'rallyBodies';

const probe = atWindowItself(makeBed());
const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);
const listed = views.eliteNames.order.filter((heading) => eliteNameListHas(heading, RALLY_BODIES));
const CARDS_FILE = new URL('../../../../src/sim/enemies/elites/cards.ts', import.meta.url);

describe('the bodies an elite\'s card lists in brackets are the data\'s word', () => {
  it('the view holds a list of bodies to link, and each card that holds one is a rallying card of the hand', { timeout: READS_FILES_MS }, () => {
    expect(listed.length).toBeGreaterThan(NONE);
    for (const heading of listed) {
      const card = all.find((c) => c.heading === heading);
      expect(card, `${heading}: a card of the hand`).toBeDefined();
      expect(card!.rally, `${heading}: a rally`).not.toBeNull();
      expect(eliteNameList(heading, RALLY_BODIES).length, `${heading}: the names of its list`).toBeGreaterThan(NONE);
    }
  });

  it('such a card links the view\'s names, name for name in the card\'s order, and no other rally lists a name', { timeout: READS_FILES_MS }, () => {
    const headings: readonly string[] = listed;
    for (const heading of listed) {
      const card = all.find((c) => c.heading === heading)!;
      expect(card.rally!.who.names, `${heading}: whom it links`).toEqual([...eliteNameList(heading, RALLY_BODIES)]);
    }
    for (const card of all) {
      if (card.rally === null || card.rally === undefined || headings.includes(card.heading)) continue;
      expect(card.rally.who.names, `${card.heading}: a rally whose card lists no body`).toBeNull();
    }
  });

  it('the file of the cards quotes no name of any list of the view', { timeout: READS_FILES_MS }, () => {
    const text = readFileSync(CARDS_FILE, 'utf8');
    const count = (hay: string, needle: string): number => hay.split(needle).length - 1;
    const typed: string[] = [];
    for (const heading of views.eliteNames.order) {
      for (const key of views.eliteNames.names) {
        if (!eliteNameListHas(heading, key)) continue;
        for (const name of eliteNameList(heading, key)) {
          for (const quoted of [`'${name}'`, `"${name}"`, `\`${name}\``]) {
            const times = count(text, quoted);
            if (times > NONE) typed.push(`${quoted} ${times} times (${key} of ${heading})`);
          }
        }
      }
    }
    expect(typed, 'the names of the view\'s lists typed in the file of the cards').toEqual([]);
  });
});
