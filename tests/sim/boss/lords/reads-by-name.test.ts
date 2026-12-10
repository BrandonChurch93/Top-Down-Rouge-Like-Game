// THE LORDS OF THE FIRST FOUR LANDS, AND WHAT ALL LORDS SHARE, READ THEIR MEASURES BY NAME (the keeper's row
// O397, "the 55 reads"; the lead's ruling of Dec 5, 2026, 2:38 AM MT: "names by card are a row of Phase 3 (one
// sha of the data, one of the lords)"). The data's sha is on main: views.lordNumbers, lordNumber(card, key),
// laid from pipeline/lord-numbers.where.tsv, each key held on the plan's own line by tests/data/
// lord-numbers.test.ts. This file is the lords' side: the six files of the row call the seam by place
// (numbers.ts, `measure`) no more. The four files of the later lords (the row O375, another owner's) are
// not asked here, and the seam stands for them.
//
// No number of the game is typed here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { enemyCardMeasures, views } from '../../../../src/data/index';
import { timesOf } from '../../../../src/sim/boss/lords/cards';
import { NUM, ROOT, planCard } from './plan-lords';

const DIR = 'src/sim/boss/lords';
/** The files of the row, by its own list. */
const FILES = ['numbers.ts', 'cards.ts', 'vane.ts', 'warden.ts', 'baron.ts', 'pharaoh.ts'] as const;
/** A call of the seam by place; the line that makes it (`function measure(`) is no call. */
const CALL = /(?<!function )\bmeasure\(/g;

describe('the six files of the row O397 read no measure by its place', () => {
  for (const file of FILES) {
    it(`${DIR}/${file}: no call of the seam \`measure(card, field, unit, nth)\``, () => {
      const text = readFileSync(join(ROOT, DIR, file), 'utf8');
      const at = text.split('\n').flatMap((l, i) => (l.match(CALL) ?? []).map(() => i + 1));
      expect(at, `${file}: calls by place at l.${at.join(', l.')}`).toEqual([]);
    });
  }
});

describe('the open recovery of a card, read by its name (key `open_s`), is the plan\'s own', () => {
  // A CONTROL, green before the cure and after it: the read by name gives what the read by place gave, on
  // every card of the lords' file the view holds, the later lords' among them (cards.ts, timesOf, is shared).
  // The cards timesOf serves: those whose tell's time and plain recovery the data names (the others, a card
  // with no tell of its own among them, are built without it).
  const namedIn = (c: string, field: string, name: string): boolean => enemyCardMeasures[c]?.[field]?.named[name] !== undefined;
  const cards = views.lordNumbers.order.filter((c) => namedIn(c, 'Tell', 'time_s') && namedIn(c, 'Recovery', 'duration_s'));
  it('RED CONTROL: the view holds cards timesOf serves, some that name an open time and some that do not', () => {
    const open = cards.filter((c) => new RegExp(`${NUM} s open`).test(planCard(c)['Recovery']!.text));
    expect(open.length).toBeGreaterThan(0);
    expect(open.length).toBeLessThan(cards.length);
  });
  for (const card of cards) {
    it(`${card}: the open time is the Recovery line's "NUM s open", or none where the line names none`, () => {
      const m = new RegExp(`${NUM} s open`).exec(planCard(card)['Recovery']!.text);
      expect(timesOf(card).openS).toBe(m ? Number(m[1]) : null);
    });
  }
});
