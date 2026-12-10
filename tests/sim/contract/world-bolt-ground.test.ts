// WHERE THE GROUND LINE OF A BOLT OF SEVERAL PIECES BEGINS, on the picture's seam (the marks painter's ask
// of Dec 9, 2026, 6:30 PM MT, his ASK 1 by the lead's mp36; the scene builder's pick (a) of 6:29 PM MT:
// "a new number on WorldItem beside boltOver"): `WorldItem.boltGround`. `boltOver` counts the pieces that
// are over and out of the state; a piece that is the shot is not over, and is listed on the ground no
// more, so the line on the ground begins a place later than `boltOver` says while a piece flies.
// Held here: the word's form (by tsc too), its place right behind `boltOver`, its sentence, and that the
// sentence of `boltOver` still says its own count. WHO WRITES IT is the scene (src/scenes/level/
// bolt-paths.ts, model.ts) and is held by the scene's own tests; who reads it, by the marks painter's.
// No rule reads the word and no stored ride moves by it. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FILE = 'src/contracts/world.ts';
/** The word, and the word it stands behind and is counted from. */
const WORD = 'boltGround';
const BEFORE = 'boltOver';
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;

/** The line of a number's field, as the file writes it. */
const fieldLine = (word: string): string => `  readonly ${word}?: number | undefined;`;
/** A line of a comment of the interface's fields: its opening, a line of its words, its close. */
const COMMENT = /^ {2}\/\*\*$|^ {3}\*( .*)?$|^ {3}\*\/$/;

/** An item of a thing of one piece: no number of a bolt on it. */
const plain: WorldItem = {
  kind: 'warning', id: NONE, x: NONE, y: NONE, x2: NONE, y2: NONE, size: NONE, size2: NONE, angle: NONE, arc: NONE, facing: ONCE,
  look: '', form: '', t: ONCE, value: NONE, flags: NONE,
};

const lines = fs.readFileSync(path.join(ROOT, FILE), 'utf8').split('\n');

/** The comment over a line of the file, as one run of words: the comment's stars, its ticks and its line ends taken out. */
function sentenceOver(line: string): string {
  const text = lines.join('\n');
  const at = text.indexOf(line);
  expect(at, `${line} in ${FILE}`).toBeGreaterThan(-ONCE);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldItem.boltGround: the place of boltPath at which the line still on the ground begins', () => {
  it('it is optional: an item of a thing of one piece has none', () => {
    expect(WORD in plain).toBe(false);
    expect(plain.boltGround).toBeUndefined();
  });

  it('it is a number as boltOver is, it may be absent, and a reader never writes it (held by tsc)', () => {
    const optional: undefined extends WorldItem['boltGround'] ? true : false = true;
    const count: NonNullable<WorldItem['boltGround']> extends number ? true : false = true;
    const asOver: WorldItem['boltGround'] extends WorldItem['boltOver'] ? (WorldItem['boltOver'] extends WorldItem['boltGround'] ? true : false) : false = true;
    expect([optional, count, asOver]).toEqual([true, true, true]);
    const item: WorldItem = { ...plain, boltOver: NONE, boltGround: ONCE };
    // @ts-expect-error the number is the scene's: a reader reads it and never writes it
    item.boltGround = NONE;
    expect(item.boltOver).toBe(NONE);
  });

  it('its line stands once, right behind the line of boltOver: nothing between the two but its own sentence', () => {
    const at = lines.indexOf(fieldLine(WORD));
    const before = lines.indexOf(fieldLine(BEFORE));
    expect(lines.filter((l) => l === fieldLine(WORD))).toEqual([fieldLine(WORD)]);
    expect(before).toBeGreaterThan(-ONCE);
    expect(at).toBeGreaterThan(before + ONCE);
    const between = lines.slice(before + ONCE, at);
    expect(between.filter((l) => !COMMENT.test(l))).toEqual([]);
    expect(between.filter((l) => l === '  /**')).toEqual([between[NONE]]);
    expect(between.filter((l) => l === '   */')).toEqual([between.at(-ONCE)]);
  });

  it('the sentence says what it counts, its bounds, who writes it and what an item without it means', () => {
    const said = sentenceOver(fieldLine(WORD));
    const bounds = [
      'On an item that carries boltPath alone',
      'the place of boltPath at which the first piece still listed on the ground begins',
      'the count of the thing\'s pieces, from its first and with no piece skipped, that are listed on the ground no more: over, or flying as the shot',
      'a whole number from boltOver to the list\'s places less one',
      'Equal to boltOver while no piece of the thing is the shot',
      'The same number on every item of the thing in one picture',
      'a painter of the mark on the ground lays nothing under a piece that flies',
      'the line on the ground begins at the place of boltPath that the number names',
      'boltOver keeps its own count',
      'Written by the scene; a reader reads it and never writes it',
      'No rule reads it',
      'Absent: an item with no boltPath, and an item of a scene that does not write the number yet, on which a painter begins the ground line at boltOver as before the number',
    ];
    for (const bound of bounds) expect(said, bound).toContain(bound);
    const places = bounds.map((bound) => said.indexOf(bound));
    expect(places).toEqual([...places].sort((p, q) => p - q));
  });

  it('the sentence of boltOver, which it is counted from, still says its own count and does not name the new word', () => {
    const over = sentenceOver(fieldLine(BEFORE));
    expect(over).toContain('that are over and out of the state; a whole number from 0 to the list\'s places less one');
    expect(over).not.toContain(WORD);
    for (const word of ['boltTold', BEFORE]) expect(lines.filter((l) => l === fieldLine(word)), word).toEqual([fieldLine(word)]);
  });
});
