// A BOLT OF SEVERAL PIECES DRAWN AS ONE LINE: the two numbers the marks painter asked for (his R-BOLT-1 and
// R-BOLT-2 of MARKS 72, 8be4552e; the lead's yes of Dec 6, 2026, 2:25 PM MT; the scene builder's mail of
// 2:47 PM MT and mine of 2:51 PM MT: the words are the contract's to type, the scene's to write, the marks
// painter's to read; for the round after the round after T53). `WorldItem.boltTold`: how far the tell of
// the thing's FIRST piece has run, so that the painter lays ONE fill along the whole line and one head
// line. `WorldItem.boltOver`: how many of the first places of `boltPath` lie behind pieces that are over,
// so that the painter closes the end toward the mouth round, as a capsule's. Held here: the two words'
// form (by tsc too) and their sentences. What the scene writes and what the painter lays are held by
// their own tests. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const BODY = settingNumber('rider_body_radius_L');
/** The two words, the lines that type them, and the list they stand beside. */
const TOLD = 'boltTold';
const OVER = 'boltOver';
const LIST = 'boltPath';
const lineOf = (word: string): string => `  readonly ${word}?: number | undefined;`;
/** The numbers of one place of the list, x then y; and the pieces of this file's bolt. */
const PLACE = ['x', 'y'] as const;
const PIECES = ['first', 'middle', 'last'] as const;
/** A share run whole: the end of a share, no number of the game. */
const WHOLE = 1;

/** A piece's item as the scene lists it, with no list: a thing of one piece. */
const bare: WorldItem = {
  kind: 'warning', id: 1, x: 0, y: 0, x2: BODY, y2: 0, size: BODY, size2: 0, angle: 0, arc: 0, facing: 1,
  look: '', form: 'tell', t: 0, value: 0, flags: 0,
};

/** The seam's lines, and the sentence over one of them as one run of words: the comment's stars and line ends taken out. */
const seam = (): string[] => fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8').split('\n');
function sentenceOver(line: string): string {
  const text = seam().join('\n');
  const at = text.indexOf(line);
  expect(at, `${line} in src/contracts/world.ts`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldItem.boltTold and WorldItem.boltOver: a bolt of several pieces drawn as one line', () => {
  it('the seam types each once, a number that may be absent, after the list they speak of', () => {
    const lines = seam();
    const typed = (word: string): number[] => lines.flatMap((line, i) => (line.trimStart().startsWith(`readonly ${word}?:`) ? [i] : []));
    for (const word of [TOLD, OVER]) expect(typed(word).map((i) => lines[i]), word).toEqual([lineOf(word)]);
    const [list, told, over] = [LIST, TOLD, OVER].map((word) => typed(word)[0]!);
    expect(list).toBeLessThan(told!);
    expect(told).toBeLessThan(over!);
  });

  it('both are optional numbers a reader never writes, and an item of one piece has neither (held by tsc)', () => {
    const optional: [undefined extends WorldItem['boltTold'] ? true : false, undefined extends WorldItem['boltOver'] ? true : false] = [true, true];
    const numbers: [NonNullable<WorldItem['boltTold']> extends number ? true : false, NonNullable<WorldItem['boltOver']> extends number ? true : false] = [true, true];
    expect([...optional, ...numbers]).toEqual([true, true, true, true]);
    expect([TOLD in bare, OVER in bare]).toEqual([false, false]);
    expect([bare.boltTold, bare.boltOver]).toEqual([undefined, undefined]);
    const list = PIECES.flatMap((_, i) => [i * BODY, 0]).concat([PIECES.length * BODY, 0]);
    // The first piece is over: the pieces before the middle one lie behind, and the first's tell has run whole.
    const before = PIECES.indexOf('middle');
    const item: WorldItem = { ...bare, boltPath: list, boltTold: WHOLE, boltOver: before };
    // The list's places less one are its pieces: a place more than pieces.
    expect(item.boltPath!.length / PLACE.length).toBeGreaterThan(PIECES.length);
    expect(item.boltOver!).toBeLessThanOrEqual(PIECES.length);
    expect(Number.isInteger(item.boltOver)).toBe(true);
    // @ts-expect-error the number is the scene's: a reader reads it and never writes it
    item.boltTold = 0;
    // @ts-expect-error the number is the scene's: a reader reads it and never writes it
    item.boltOver = 0;
  });

  it('the sentence of boltTold: the share run of the FIRST piece\'s tell, the same on every item of the thing, for one fill along the whole line', () => {
    const said = sentenceOver(lineOf(TOLD));
    for (const bound of [
      'On an item that carries boltPath alone',
      'how far the tell of the thing\'s FIRST piece has run',
      'a share from 0 to 1, as t is of an item\'s own tell',
      '1 from the tick that piece is live, and after it is over and out of the state',
      'The same number on every item of the thing in one picture',
      'Absent: an item with no boltPath',
      'ONE fill along the whole line',
      'R-BOLT-1',
    ]) expect(said, bound).toContain(bound);
  });

  it('the sentence of boltOver: how many of the list\'s first places lie behind pieces that are over, counted from the first with none skipped', () => {
    const said = sentenceOver(lineOf(OVER));
    for (const bound of [
      'On the same items',
      'how many of the first places of boltPath lie behind pieces that are over',
      'the count of the thing\'s pieces, from its first and with no piece skipped, that are over and out of the state',
      'a whole number from 0 to the list\'s places less one',
      '0 while the first piece stands',
      'A piece over before one that comes earlier in the list is not counted until those before it are over',
      'closes the end toward the mouth round',
      'R-BOLT-2',
    ]) expect(said, bound).toContain(bound);
  });
});
