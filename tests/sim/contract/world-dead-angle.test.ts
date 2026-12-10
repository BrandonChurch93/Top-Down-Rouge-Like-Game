// EVERY DEAD BODY KEEPS THE `angle` ITS LIVING ITEM LAST SAID (the lead's ct48 of Dec 10, 2026, 2:57 AM MT:
// "YOUR ASK: YES. The sentence says that EVERY dead bodys angle is its living items last. One head of yours
// over 55453da8, a failing test first.").
// WHY: a body turned to its heading (a sweep's bird, src/world/bodies/regular.ts, headingOf) is turned by its
// item's `angle` dead or alive, and a dead item said 0: a Carrion Crow killed flying left turned to face right
// as it fell (found by reading; the bodies' builder holds the picture in his own test, the scene's builder lays
// the line, each red first over this sha). The head before this one (55453da8) kept the aim on the dead item
// of a body of a fight alone and said every other dead body's is 0; this one says it of every dead body.
// Held here: the sentence at `angle`, whole and in its place, ending that field's comment; that the clause of
// what a fight's body did as it died names the same rule and no longer says a 0; the painter's word the
// sentence names, where the sentence says it stands. What the scene lays and what a painter draws are their
// owners', under their own tests: nothing of them is asked here. No rule reads the sentence and no stored ride
// moves by it. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FILE = 'src/contracts/world.ts';
/** The painter's file the sentence names, and its word there. */
const PAINTER = 'src/world/bodies/regular.ts';
const TURN = 'headingOf';
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;

/** The body's aim: a key of every item, a number (held by tsc), and the line its sentence stands over. */
const AIM = 'angle' satisfies keyof WorldItem;
const AS_AIM = (item: WorldItem): number => item[AIM];
const AIM_LINE = `  readonly ${AIM}: number;`;
/** The key of what a fight's body did as it died, and the field its clause stands over. */
const KEY = 'diedIn' satisfies keyof WorldItem;
const STATE_LINE = '  readonly state?: string | undefined;';

const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');
const lines = read(FILE).split('\n');

/** The comment over a field's line, as one run of words: its stars, its ticks and its line ends taken out. */
function over(field: string): string {
  const at = lines.indexOf(field);
  expect(at, `${field} in ${FILE}`).toBeGreaterThan(NONE);
  expect(lines.filter((l) => l === field).length, field).toBe(ONCE);
  let from = at;
  while (from > NONE && lines[from] !== '  /**') from -= ONCE;
  return lines.slice(from, at).join('\n').replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldItem.angle, a dead body: every dead body keeps the angle its living item last said', () => {
  it('the sentence stands behind the sentence of a body with no aim and ends the comment of the field, piece by piece in its order', () => {
    const said = over(AIM_LINE);
    const bounds = [
      'an aim straight to the right and no aim read the same.',
      'On a dead body (the lead\'s ct48 of Dec 10, 2026, 2:57 AM MT):',
      `the ${AIM} its living item said at the last tick the scene saw it alive`,
      `so that a body turned to its heading falls the way it flew (${PAINTER}, ${TURN})`,
      `and one that says ${KEY} (see state) keeps the aim it had at the blow`,
      'Written by the scene from the sha of that order on; before it a dead body\'s is 0. To undo: this sentence.',
    ];
    let from = NONE;
    for (const bound of bounds) {
      const at = said.indexOf(bound, from);
      expect(at, bound).toBeGreaterThanOrEqual(from);
      from = at + bound.length;
    }
    expect(said.slice(from).trim(), 'the sentence ends the comment').toBe('');
    expect(said.split('On a dead body').length - ONCE, 'one sentence of a dead body at the field').toBe(ONCE);
  });

  it('the clause of what a fight\'s body did as it died names the same rule and says no 0 of another dead body', () => {
    const said = over(STATE_LINE);
    const same = `and its ${AIM}, as every dead body's (see ${AIM}), is that item's: the aim it had at the blow.`;
    expect(said, same).toContain(same);
    expect(said.includes('where every other dead body\'s is 0'), 'the sentence of the head before').toBe(false);
  });

  it('the painter\'s word the sentence names stands in the file it names, and the aim is a number of every item (held by tsc)', () => {
    expect(read(PAINTER).includes(`export function ${TURN}(`), `${TURN} in ${PAINTER}`).toBe(true);
    expect(typeof AS_AIM).toBe('function');
  });
});
