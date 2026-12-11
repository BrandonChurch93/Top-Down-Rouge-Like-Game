// A MARK'S ROW MAY SAY ITS CARD on the picture's seam (row O2565 of work/OWED.md; the lead's ct44 of Dec 10,
// 2026, 1:08 AM MT: "LENT, YES: the sentence of WorldItem.card (src/contracts/world.ts l.382) gets ONE clause
// so that a marks row may carry a card (B5 The Toll Returns), a failing test first").
// The lead ruled (his ct43) that a mark that strikes on more than one beat says no `strikeBeat` and that the
// picture lays its signs by the mark's card. The seam said `card` on a living body alone, so a painter could
// not read which card a mark is of. The clause says it for every item of a hazard; the scene's builder writes
// it (his sha of row O2565) and the lords' builder says `Hazard.card` on a strike (his): neither is under this
// head, and the clause says so.
// Held here: the clause, piece by piece in its order, behind the rider's and before the burst's; that the old
// sentence of a body's card stands; that `card` is a word of an item and of a hazard, each a text (by tsc);
// the three kinds, each a kind of the seam (by tsc); the plan's line of the card. No rule reads the sentence
// and no stored ride moves by it. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Hazard } from '../../../src/sim/contract/index';
import type { WorldItem, WorldKind } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FILE = 'src/contracts/world.ts';
const RULES = 'src/sim/contract/types.ts';
const PLAN = 'game-plan/ENEMIES-lords.md';
/** The line the sentence of a body's state and card stands over. */
const FIELD = '  readonly state?: string | undefined;';
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;

/** The kinds of the items the scene lists of a hazard: each a kind of the seam (held by tsc). */
const KINDS: readonly WorldKind[] = ['warning', 'hazard', 'shot'];
/** The word on both sides: a key of an item and of a hazard, each a text where it is said (held by tsc). */
const ITEM_KEY: keyof WorldItem = 'card';
const RULES_KEY: keyof Hazard = 'card';
const AS_TEXT = (item: WorldItem, h: Hazard): readonly (string | undefined)[] => [item[ITEM_KEY], h[RULES_KEY]];
/** The plan's card and the words of its Tell. */
const HEADING = 'B5. The Toll Returns';
const TELL = 'both visible from lock';

const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');
const lines = read(FILE).split('\n');

/** The comment over the field `state`, as one run of words: its stars, its ticks and its line ends taken out. */
function paragraph(): string {
  const at = lines.indexOf(FIELD);
  expect(at, `the line of the field in ${FILE}`).toBeGreaterThan(NONE);
  let from = at;
  while (from > NONE && lines[from] !== '  /**') from -= ONCE;
  return lines.slice(from, at).join('\n').replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The number of the one line of a file that holds some words, counted from one. */
function lineOf(file: string, words: string): number {
  const found = read(file).split('\n').map((row, i) => (row.includes(words) ? i + ONCE : NONE)).filter((n) => n > NONE);
  expect(found.length, `${words} in ${file}`).toBe(ONCE);
  return found[NONE]!;
}

describe('the seam\'s sentence of `card`: an item of a hazard may say its mark\'s card', () => {
  it('the field stands once, the four words follow it, and the old sentence of a body\'s card stands', () => {
    const at = lines.indexOf(FIELD);
    expect(lines.filter((l) => l === FIELD).length).toBe(ONCE);
    const word = lines.indexOf(`  readonly ${ITEM_KEY}?: string | undefined;`);
    expect(word).toBeGreaterThan(at);
    for (const between of lines.slice(at, word)) expect(between.startsWith('  readonly '), between).toBe(true);
    const old = 'card: the code of the card it plays, \'\' where it plays none';
    expect(paragraph(), old).toContain(old);
    expect(AS_TEXT.length).toBeGreaterThan(ONCE);
  });

  it('the clause says the kinds, whose word it is, when it is absent, and what a painter reads by it, in that order', () => {
    const said = paragraph();
    const tell = lineOf(PLAN, TELL);
    expect(lineOf(PLAN, HEADING)).toBeLessThan(tell);
    const bounds = [
      'Whether a tell is the card\'s first is the painter\'s to reckon',
      `ON AN ITEM OF A HAZARD (kinds ${KINDS.slice(NONE, -ONCE).join(', ')} and ${KINDS[KINDS.length - ONCE]}: a mark's row; row O2565 of work/OWED.md, the lead's ct44 of Dec 10, 2026, 1:08 AM MT)`,
      `card is the code its maker wrote on the hazard (${RULES}, Hazard.card: the rules' one word for it, never the maker's own bag)`,
      'absent where the maker wrote none and never \'\'',
      'no state, stateSince or until comes with it',
      'By it a painter knows which card a mark is of',
      `a mark that strikes on more than one beat says no strikeBeat and its signs are laid by its card (${HEADING.replace('.', '')}, ${PLAN} l.${tell}, "${TELL}")`,
      'Written by the scene from the sha of that row on; before it no item of a hazard says one',
      'To undo: the clause',
      'On a burst (the manager\'s BUILD-47',
    ];
    for (const bound of bounds) expect(said, bound).toContain(bound);
    const places = bounds.map((bound) => said.indexOf(bound));
    expect(places).toEqual([...places].sort((p, q) => p - q));
  });

  it('the rules\' sentence of the word says the same thing: the code of the card a hazard plays', () => {
    const rules = read(RULES).split('\n');
    const at = rules.indexOf(`  ${RULES_KEY}?: string;`);
    expect(rules.filter((l) => l === `  ${RULES_KEY}?: string;`).length).toBe(ONCE);
    let from = at;
    while (from > NONE && rules[from] !== '  /**') from -= ONCE;
    const said = rules.slice(from, at).join('\n').replace(/^\s*\/?\*+\/?/gm, ' ').replace(/\s+/g, ' ').trim();
    expect(said).toContain('the code of the card it plays');
  });
});
