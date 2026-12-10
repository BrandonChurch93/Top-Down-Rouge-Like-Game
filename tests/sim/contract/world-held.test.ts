// THE HOLD A LIVING BODY STANDS IN, BY ITS TWO TICKS, on the picture's seam (kit/REQUESTS.md R212, the
// bodies' builder's ask 2 of Dec 9, 2026, 8:08 PM MT for the last of row O1222 of work/OWED.md; the lead's
// yes of 8:36 PM MT and his lend of src/contracts/world.ts for the two words in his ct39 of 8:59 PM MT,
// "their final form yours"): `WorldItem.heldSince` and `WorldItem.heldUntil`. The plan:
// kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md l.30, "A long hold tells its end before it comes."
// A body's painter lays its own ice before the item of the status `frozen`, which alone knew the end of
// the hold, is painted.
// Held here: the words' form (by tsc too), their place right behind `strikeBeat`, their sentence, that the
// rules' word the sentence names is a tick of the state, and that the sentence of the status `frozen`
// still says the same two ticks. WHO WRITES THEM is the scene (its heldSinceOf, Enemy.stunUntil) and is
// held by the scene's own tests; who reads them, by the bodies' painter's. No rule reads the words and no
// stored ride moves by them. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import type { Enemy, Tick } from '../../../src/sim/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FILE = 'src/contracts/world.ts';
const PLAN = 'kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md';
/** The two words, and the word they stand behind. */
const SINCE = 'heldSince';
const UNTIL = 'heldUntil';
const BEFORE = 'strikeBeat';
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
/** Two ticks of this file, the second later than the first: no number of the game. */
const FIRST = ONCE;
const LAST = FIRST + ONCE;

/** The line of a field that holds a number, as the file writes it. */
const fieldLine = (word: string): string => `  readonly ${word}?: number | undefined;`;
const SINCE_LINE = fieldLine(SINCE);
const UNTIL_LINE = fieldLine(UNTIL);
const BEFORE_LINE = fieldLine(BEFORE);
/** A line of a comment of the interface's fields: its opening, a line of its words, its close. */
const COMMENT = /^ {2}\/\*\*$|^ {3}\*( .*)?$|^ {3}\*\/$/;

/** A living body's item that nothing holds. */
const free: WorldItem = {
  kind: 'enemy', id: ONCE, x: NONE, y: NONE, x2: NONE, y2: NONE, size: NONE, size2: NONE, angle: NONE, arc: NONE, facing: ONCE,
  look: '', form: 'regular', t: ONCE, value: NONE, flags: NONE,
};

const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');
const lines = read(FILE).split('\n');

/** The comment over a line of the file, as one run of words: its stars, its ticks and its line ends taken out. */
function sentenceOver(line: string): string {
  const text = lines.join('\n');
  const at = text.indexOf(line);
  expect(at, `${line} in ${FILE}`).toBeGreaterThan(-ONCE);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldItem.heldSince and WorldItem.heldUntil: the hold a living body stands in', () => {
  it('they are optional: a body that nothing holds has neither', () => {
    expect(SINCE in free).toBe(false);
    expect(UNTIL in free).toBe(false);
    expect(free.heldSince).toBeUndefined();
    expect(free.heldUntil).toBeUndefined();
  });

  it('each is a tick as the rules count them, each may be absent, and a reader never writes either (held by tsc)', () => {
    const optional: undefined extends WorldItem['heldSince'] ? (undefined extends WorldItem['heldUntil'] ? true : false) : false = true;
    const since: NonNullable<WorldItem['heldSince']> extends number ? true : false = true;
    const until: NonNullable<WorldItem['heldUntil']> extends number ? true : false = true;
    const asRules: Enemy['stunUntil'] extends NonNullable<WorldItem['heldUntil']> ? (Tick extends NonNullable<WorldItem['heldSince']> ? true : false) : false = true;
    expect([optional, since, until, asRules]).toEqual([true, true, true, true]);
    const held: WorldItem = { ...free, heldSince: FIRST, heldUntil: LAST };
    // @ts-expect-error the word is the scene's: a reader reads it and never writes it
    held.heldSince = LAST;
    // @ts-expect-error the word is the scene's: a reader reads it and never writes it
    held.heldUntil = LAST;
    expect(held.kind).toBe(free.kind);
  });

  it('their lines stand once each: heldSince right behind strikeBeat with their one sentence between, heldUntil on the next line', () => {
    const at = lines.indexOf(SINCE_LINE);
    const before = lines.indexOf(BEFORE_LINE);
    expect(lines.filter((l) => l === SINCE_LINE)).toEqual([SINCE_LINE]);
    expect(lines.filter((l) => l === UNTIL_LINE)).toEqual([UNTIL_LINE]);
    expect(before).toBeGreaterThan(-ONCE);
    expect(at).toBeGreaterThan(before + ONCE);
    const between = lines.slice(before + ONCE, at);
    expect(between.filter((l) => !COMMENT.test(l))).toEqual([]);
    expect(between.filter((l) => l === '  /**')).toEqual([between[NONE]]);
    expect(between.filter((l) => l === '   */')).toEqual([between.at(-ONCE)]);
    expect(lines[at + ONCE]).toBe(UNTIL_LINE);
  });

  it('the sentence says on which item they stand, what each tick is, that they come together, who writes them and what an item without them means', () => {
    const said = sentenceOver(SINCE_LINE);
    const bounds = [
      'kind enemy, a living body that is held (the rules\' Enemy.stunUntil past the picture\'s tick: a stun, a Freeze)',
      'kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md l.30, "A long hold tells its end before it comes."',
      'heldSince: the first tick of this hold on which the scene saw the body held; the picture\'s own tick where the scene saw none before it',
      'heldUntil: the body\'s Enemy.stunUntil as the state holds it on the picture\'s tick, the tick the hold ends',
      'The ticks left are heldUntil - sink.now; the hold\'s whole length, as far as the scene saw it, heldUntil - heldSince',
      'A hold made longer while it runs moves heldUntil and never heldSince',
      'Both or neither: an item that says one says the other, and wears the bit stunned of flags',
      'On a body that shows \'frozen\' they are the stateSince and until of its status item frozen, where the scene saw the Freeze begin the hold',
      'With them a body\'s painter that lays its own ice tells the end of a long hold; how long a hold is long, and the telling, are the painter\'s',
      'Written by the scene; a reader reads them and never writes them',
      'No rule reads them',
      'Absent: a body that nothing holds, a dead body, an elite going off, an item of a scene that does not write the words yet, and every other item',
    ];
    for (const bound of bounds) expect(said, bound).toContain(bound);
    const places = bounds.map((bound) => said.indexOf(bound));
    expect(places).toEqual([...places].sort((p, q) => p - q));
  });

  it('the sentences they lean on still say their own: the status frozen says the hold\'s ticks, the bit stunned a body held, the plan its line', () => {
    const state = sentenceOver('  readonly state?: string | undefined;');
    expect(state).toContain('until is the body\'s Enemy.stunUntil, the tick the hold ends');
    expect(sentenceOver('  readonly stunned: 2;')).toContain('A body held: by a stun, or by a Freeze.');
    expect(read(PLAN).split('\n').some((l) => l.includes('A long hold tells its end before it comes.'))).toBe(true);
    expect(lines.filter((l) => l === BEFORE_LINE)).toEqual([BEFORE_LINE]);
  });
});
