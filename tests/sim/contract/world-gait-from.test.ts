// THE TICK A SWING OF THE RIDER'S WINGS TO HIS GAIT WOULD HAVE BEGUN, on the picture's seam (the lead's
// ruling R54 of Dec 9, 2026, his order sc51 to the scene builder of 4:37 PM MT; the scene builder's ask
// and words of 4:40 PM MT; the name is the knight's painter's): `WorldItem.gaitFrom`, on the rider's item,
// counted as `turnFrom` counts a flip. Held here: the word's form (by tsc too), its place right behind
// `turnFrom`, and its sentence. No rule reads the word and no stored ride moves by it.
// WHAT THE SENTENCE DOES NOT NAME, MY READING: the key of the rig that holds the swing's seconds. It
// stands in no file under this head (the knight's painter brings it in a sha of his own), so the sentence
// says "read by the scene from the rider's rig" and names no key. To undo: name the key when it stands.
// WHO WRITES IT is the scene (src/scenes/level/model.ts) and is held by the scene's own tests; who reads
// it, by the knight's painter's. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FILE = 'src/contracts/world.ts';
/** The word, and the word it stands behind and is counted as. */
const WORD = 'gaitFrom';
const BEFORE = 'turnFrom';
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;

/** The line of a moment's field, as the file writes it. */
const fieldLine = (word: string): string => `  readonly ${word}?: number | undefined;`;
/** A line of a comment of the interface's fields: its opening, a line of its words, its close. */
const COMMENT = /^ {2}\/\*\*$|^ {3}\*( .*)?$|^ {3}\*\/$/;

/** The rider's item as the scene lists it before he first sets off: no moment of a gait on it. */
const rider: WorldItem = {
  kind: 'rider', id: NONE, x: NONE, y: NONE, x2: NONE, y2: NONE, size: NONE, size2: NONE, angle: NONE, arc: NONE, facing: ONCE,
  look: '', form: '', t: ONCE, value: NONE, flags: NONE,
};

const lines = fs.readFileSync(path.join(ROOT, FILE), 'utf8').split('\n');

/** The comment over a line of the file, as one run of words: the comment's stars and line ends taken out. */
function sentenceOver(line: string): string {
  const text = lines.join('\n');
  const at = text.indexOf(line);
  expect(at, `${line} in ${FILE}`).toBeGreaterThan(-ONCE);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldItem.gaitFrom: the tick a whole swing of the rider\'s wings to his gait would have begun', () => {
  it('it is optional: a rider who never set off has none', () => {
    expect(WORD in rider).toBe(false);
    expect(rider.gaitFrom).toBeUndefined();
  });

  it('it is a tick as turnFrom is, it may be absent, and a reader never writes it (held by tsc)', () => {
    const optional: undefined extends WorldItem['gaitFrom'] ? true : false = true;
    const tick: NonNullable<WorldItem['gaitFrom']> extends number ? true : false = true;
    const asTurnFrom: WorldItem['gaitFrom'] extends WorldItem['turnFrom'] ? (WorldItem['turnFrom'] extends WorldItem['gaitFrom'] ? true : false) : false = true;
    expect([optional, tick, asTurnFrom]).toEqual([true, true, true]);
    const tickOf = rider.t;
    const item: WorldItem = { ...rider, turnFrom: tickOf, gaitFrom: tickOf };
    // @ts-expect-error the moment is the scene's: a reader reads it and never writes it
    item.gaitFrom = NONE;
    expect(item.turnFrom).toBe(tickOf);
  });

  it('its line stands once, right behind the line of turnFrom: nothing between the two but its own sentence', () => {
    const at = lines.indexOf(fieldLine(WORD));
    const before = lines.indexOf(fieldLine(BEFORE));
    expect(lines.filter((l) => l === fieldLine(WORD))).toEqual([fieldLine(WORD)]);
    expect(before).toBeGreaterThan(-ONCE);
    expect(at).toBeGreaterThan(before + ONCE);
    const between = lines.slice(before + ONCE, at);
    expect(between.filter((l) => !COMMENT.test(l))).toEqual([]);
    // One comment and no more: it opens once, on the line right behind turnFrom, and closes once, on the line before the word.
    expect(between.filter((l) => l === '  /**')).toEqual([between[NONE]]);
    expect(between.filter((l) => l === '   */')).toEqual([between.at(-ONCE)]);
  });

  it('the sentence says what it is, when it is counted and how, in the scene builder\'s words', () => {
    const said = sentenceOver(fieldLine(WORD));
    const bounds = [
      'kind rider: the tick a whole swing to the gait he is in would have begun for his wings to stand where they stand now',
      'He stands where his item\'s speed is 0, else he rides',
      'On a step of the rules now where that differs from the step before',
      'N the swing\'s ticks, read by the scene from the rider\'s rig, nought where the rig names none',
      'p is N where none was told before, else the lesser of N and now - gaitFrom; then gaitFrom = now - (N - p), as turnFrom counts a flip',
      'Absent until he first sets off',
      'Earlier by the gate\'s ticks the world has stood since, as sweepAt is',
      'The same under every word of Flashing and of Reduce Motion',
      'No rule reads it',
      'On every other kind it is absent',
    ];
    for (const bound of bounds) expect(said, bound).toContain(bound);
    const places = bounds.map((bound) => said.indexOf(bound));
    expect(places).toEqual([...places].sort((p, q) => p - q));
  });

  it('the sentence of turnFrom, which it is counted as, still says its own count, and the words it leans on are fields of the item', () => {
    const flip = sentenceOver(fieldLine(BEFORE));
    expect(flip).toContain('p is T where he never turned before, else the lesser of T and now - turnFrom; then turnFrom = now - (T - p)');
    expect(flip).not.toContain(WORD);
    for (const word of ['speed', 'sweepAt', BEFORE]) expect(lines.filter((l) => l === fieldLine(word)), word).toEqual([fieldLine(word)]);
  });
});
