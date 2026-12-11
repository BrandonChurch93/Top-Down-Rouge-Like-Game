// THE OVER ONE OF A SHAPE LISTED TWICE, ON ITS ITEM: the one word the scene builder asked for (his mail of
// Dec 10, 2026, 11:55 PM MT, by the lead's sc199; kit/REQUESTS.md R192: "The scene lists the Pyre Nova's
// ring twice, once under the bodies and the knight and once over them, with a word that tells the two, as
// R123 lists a hazard's line twice"). His two offers: a word of its own, `over?: true`, on the second
// listing alone; or `line` widened to kind shape. The first is additive and is taken (the lead's ct77: an
// additive word is my pick, one that changes a word waits for his yes); `line` stays the hazard's word.
// Held here: the word's form (by tsc too), that it may be absent, has no false and is never written by a
// reader, where it stands in the seam, and its sentence. What the scene lists and what the painter lays
// are held by their own tests.
// No number of the game is typed: the item's sizes are a setting's, read from the data.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const BODY = settingNumber('rider_body_radius_L');
/** The word, and the line that types it. */
const WORD = 'over';
const LINE = `  readonly ${WORD}?: true | undefined;`;
/** The line it stands beside: the last word of kind shape before it. */
const KEPT = '  readonly keptUntil?: number | undefined;';
/** The hazard's word of a second listing, which this word is not. */
const HAZARDS = '  readonly line?: true | undefined;';

/** A shape's item with no word: a ring listed once, or the under one of two. */
const bare: WorldItem = {
  kind: 'shape', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: BODY + BODY, size2: BODY, angle: 0, arc: 0, facing: 1,
  look: '', form: 'base', t: 0, value: 0, flags: 0, shape: 'ring',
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

describe('WorldItem.over: the over one of a shape listed twice', () => {
  it('the seam types it once, a word that may be absent, beside `keptUntil`', () => {
    const lines = seam();
    const typed = lines.filter((line) => line.trimStart().startsWith(`readonly ${WORD}?:`));
    expect(typed).toEqual([LINE]);
    // Beside `keptUntil`: nothing but its own sentence stands between the two lines.
    const at = lines.indexOf(LINE);
    const from = lines.lastIndexOf(KEPT, at);
    expect(from, `${KEPT} over ${LINE}`).toBeGreaterThan(-1);
    const between = lines.slice(from + 1, at).map((line) => line.trim());
    expect(between.every((line) => line.startsWith('/**') || line.startsWith('*')), 'only its own sentence stands between').toBe(true);
  });

  it('the hazard\'s word `line` stands as it stood: typed once, and its sentence names no kind shape', () => {
    const lines = seam();
    expect(lines.filter((line) => line === HAZARDS)).toEqual([HAZARDS]);
    expect(sentenceOver(HAZARDS)).not.toContain('kind shape');
  });

  it('it may be absent, it is true and has no false, and a reader never writes it (held by tsc)', () => {
    const optional: undefined extends WorldItem['over'] ? true : false = true;
    const onlyTrue: NonNullable<WorldItem['over']> extends true ? true : false = true;
    expect([optional, onlyTrue]).toEqual([true, true]);
    expect(WORD in bare).toBe(false);
    expect(bare.over).toBe(undefined);
    const second: WorldItem = { ...bare, over: true };
    expect(second.over).toBe(true);
    // The second item is the first with this word: every other field stands on it as on the first.
    const { over: _word, ...rest } = second;
    expect(rest).toEqual(bare);
    // @ts-expect-error the word is the scene's: a reader reads it and never writes it
    second.over = undefined;
    // @ts-expect-error there is no false: the under one says no word
    const under: WorldItem = { ...bare, over: false };
    expect(under.kind).toBe(bare.kind);
  });

  it('the sentence: on which item, what the word tells, what the two items share, who says which, and what absent means', () => {
    const said = sentenceOver(LINE);
    for (const bound of [
      'kind shape, on a shape the scene lists TWICE',
      'kit/REQUESTS.md R192',
      'the lead\'s ruling of Dec 6, 2026, 4:07 AM MT',
      'the scene builder\'s ask of Dec 10, 2026, 11:55 PM MT',
      'once under the bodies and the knight and once over them, with a word that tells the two',
      'The FIRST listing lies under the bodies and the knight and says no word',
      'the SECOND lies over them, where the kind lay before the word, and on it, and on it alone, over is true',
      'The second item is the first with this word',
      'the same id',
      'so a painter keeps no memory of the first to paint the second',
      'A painter that keeps a thing by an item\'s id tells the two by the word',
      'What of the shape is laid on the under item and what on the over one is the painter\'s',
      'Absent: on the first listing, on a shape listed once',
      'and on every other kind; there is no false',
      'Which shapes are listed twice, in which pictures, and where under the bodies the first lies',
      'is the scene\'s to say',
      'one that does not would lay the whole shape twice',
      'Not the word line',
      'Written by the scene from the rev that lists a second item; before it no shape says one',
      'A reader reads it and never writes it',
      'To undo: the key and the clause',
    ]) expect(said, bound).toContain(bound);
  });
});
