// A BODY KILLED IN ITS OPENING SAYS THE OPENING'S TWO TICKS on its dead item (the lead's ct46 of Dec 10, 2026,
// 2:02 AM MT: "a giant killed while the keys left out of his recovery show (the closing steps of his opening)
// is frozen in the openings key, one switch of a key at the blow, because the scenes dead item says no state
// and no end ... RULE IT INSIDE YOUR PIECE with the scene builder and the bodies builder: whether the dead item
// carries the state or the key shown at the blow, and by what name; a failing test first").
// RULED (my pick, the scene builder's YES of 2:05 AM MT, the giants' painter's "nothing is missing" of
// 2:06 AM MT): no word of `state` beyond 'aloft' and no name of a key (the scene knows no painter's keys). A
// dead body's item that says the bit `open` says too `stateSince` and `until`, as its living item said them at
// the last tick the scene saw it alive; with `deadAt` a painter reckons what it showed at the blow, as it does
// of a living body with `until` less the picture's tick. No key of WorldItem is new and no type moves.
// Held here: the clause, piece by piece in its order, behind the sentence of the bit `open`; that the sentence
// of every body names the two ticks beside the word 'aloft'; that the three words are keys of an item, each a
// tick where it is said (by tsc); the plan's line of the freeze the ticks are read for. What the scene lays
// (src/scenes/level/bodies.ts, DeadBody; model.ts, layDead) is its builder's, under his own test over this
// sha: nothing of it is asked here. No rule reads the sentence and no stored ride moves by it.
// No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldFlags, WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FILE = 'src/contracts/world.ts';
const PLAN = 'game-plan/ENEMIES-bosses.md';
/** The line the sentence of a body's state stands over. */
const FIELD = '  readonly state?: string | undefined;';
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;

/** The bit the two ticks come with: a bit of the contract's own list (held by tsc). */
const BIT: keyof WorldFlags = 'open';
/** The three words a painter reads of a death in an opening: keys of an item, each a tick where it is said (held by tsc). */
const TICKS = ['stateSince', 'until', 'deadAt'] as const satisfies readonly (keyof WorldItem)[];
const AS_TICKS = (item: WorldItem): readonly (number | undefined)[] => TICKS.map((key) => item[key]);
/** The plan's words of the freeze at a boss's death: the picture held is the one of the blow. */
const FREEZE = 'a tiny freeze';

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

/** The paragraph of a dead body: from its opening words to the comment's end. */
function ofDeadBody(): string {
  const said = paragraph();
  const at = said.indexOf('On a dead body (an item with deadAt');
  expect(at, 'the paragraph of a dead body over `state`').toBeGreaterThan(NONE);
  return said.slice(at);
}

/** The number of the one line of a file that holds some words, counted from one. */
function lineOf(file: string, words: string): number {
  const found = read(file).split('\n').map((row, i) => (row.includes(words) ? i + ONCE : NONE)).filter((n) => n > NONE);
  expect(found.length, `${words} in ${file}`).toBe(ONCE);
  return found[NONE]!;
}

describe('WorldItem.state, a dead body: one killed in its opening says the opening\'s two ticks', () => {
  it('the clause stands behind the sentence of the bit and says the two ticks, whose they are, what a painter reckons by them and where they are absent, in that order', () => {
    const said = ofDeadBody();
    const freeze = lineOf(PLAN, FREEZE);
    const [since, until, dead] = TICKS;
    const bounds = [
      `A dead body's item says the bit ${BIT} of flags where, at the last tick the scene saw it alive, its fight was open on it`,
      'it says no word of state for it',
      `AN ITEM THAT SAYS THAT BIT SAYS TOO ${since} and ${until} (the lead's ct46 of Dec 10, 2026, 2:02 AM MT)`,
      'as its living item said them at that tick: the first tick of the state it stood in and the tick that state was to end',
      `With ${dead} a painter reckons what the body showed at the blow, ${until} less ${dead} as ${until} less the picture's tick of a living body`,
      `(${PLAN} l.${freeze}, "${FREEZE}", which holds the picture of the blow)`,
      `Each is absent where the living item said none, and on every dead body that does not say the bit`,
      `where such an item says the word 'aloft' the two ticks are these`,
      'No name of a key and no card comes with them',
      'Written by the scene from the sha of that order on; before it no dead item says either. To undo: the clause.',
    ];
    let from = NONE;
    for (const bound of bounds) {
      const at = said.indexOf(bound, from);
      expect(at, bound).toBeGreaterThanOrEqual(from);
      from = at + bound.length;
    }
    expect(said.slice(from).trim(), 'the clause ends the comment').toBe('');
  });

  it('the sentence of every body names the two ticks beside the one word, so that no line of the comment says a dead body has none', () => {
    const said = paragraph();
    const whole = 'Each is absent where the rules do not write it, on a dead body but for the one word \'aloft\' and the two ticks of a death in its opening (below) and on one going off';
    expect(said, whole).toContain(whole);
    expect(said.split('on a dead body but for').length - ONCE).toBe(ONCE);
  });

  it('the three words are keys of an item, each a tick where it is said, and the bit is one of the contract\'s own list (held by tsc)', () => {
    const flagsOf = (value: WorldFlags[typeof BIT]): WorldItem['flags'] => value;
    expect(typeof flagsOf).toBe('function');
    expect(typeof AS_TICKS).toBe('function');
    expect(new Set(TICKS).size).toBe(TICKS.length);
  });
});
