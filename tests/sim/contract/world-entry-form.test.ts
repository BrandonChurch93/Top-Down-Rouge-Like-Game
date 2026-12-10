// THE FORM A LAND'S CARD DRAWS A CALL'S ENTRY MARKS IN, on the picture's seam (the marks painter's ask of
// Dec 9, 2026, 6:30 PM MT, his A5 of row O2238 of work/OWED.md, by the lead's mp36; the lead's yes and the
// lend of src/contracts/world.ts in his ct38 of 7:35 PM MT): `WorldItem.entryForm`, on an item of the row
// `warning` with the look `entry`. The rules' word is `EntryMarks.form` (src/sim/contract/types.ts, held by
// tests/sim/contract/entry-marks.test.ts); the item's own `form` is taken: it holds the mark's phase.
// Held here: the word's form (by tsc too), its place right behind `boltGround`, its sentence, that it is
// the rules' own type, and that the sentence of `form` still says the phase. WHO WRITES IT is the scene
// (src/scenes/level/model.ts, entryMark) and is held by the scene's own tests; who reads it, by the marks
// painter's. No rule reads the word and no stored ride moves by it. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import type { EntryMarks } from '../../../src/sim/contract/types';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FILE = 'src/contracts/world.ts';
/** The word, and the word it stands behind. */
const WORD = 'entryForm';
const BEFORE = 'boltGround';
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
/** A form as a boss module might say it: a word of this file, no word of the game. */
const FORM = 'a_form_of_this_file';

/** The line of a field, as the file writes it. */
const fieldLine = (word: string, type: string): string => `  readonly ${word}?: ${type} | undefined;`;
const WORD_LINE = fieldLine(WORD, 'string');
const BEFORE_LINE = fieldLine(BEFORE, 'number');
/** A line of a comment of the interface's fields: its opening, a line of its words, its close. */
const COMMENT = /^ {2}\/\*\*$|^ {3}\*( .*)?$|^ {3}\*\/$/;

/** An entry mark of a call that names no form: the plain mark. */
const plain: WorldItem = {
  kind: 'warning', id: NONE, x: NONE, y: NONE, x2: NONE, y2: NONE, size: NONE, size2: NONE, angle: NONE, arc: NONE, facing: ONCE,
  look: 'entry', form: 'tell', t: ONCE, value: NONE, flags: NONE,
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

describe('WorldItem.entryForm: the form the land\'s card draws a call\'s entry marks in', () => {
  it('it is optional: an entry mark of a call that names no form has none', () => {
    expect(WORD in plain).toBe(false);
    expect(plain.entryForm).toBeUndefined();
  });

  it('it is the rules\' own word, EntryMarks.form, it may be absent, and a reader never writes it (held by tsc)', () => {
    const optional: undefined extends WorldItem['entryForm'] ? true : false = true;
    const word: NonNullable<WorldItem['entryForm']> extends string ? true : false = true;
    const asRules: NonNullable<EntryMarks['form']> extends NonNullable<WorldItem['entryForm']> ? (NonNullable<WorldItem['entryForm']> extends NonNullable<EntryMarks['form']> ? true : false) : false = true;
    expect([optional, word, asRules]).toEqual([true, true, true]);
    const item: WorldItem = { ...plain, entryForm: FORM };
    // @ts-expect-error the word is the scene's: a reader reads it and never writes it
    item.entryForm = '';
    expect(item.form).toBe(plain.form);
  });

  it('its line stands once, right behind the line of boltGround: nothing between the two but its own sentence', () => {
    const at = lines.indexOf(WORD_LINE);
    const before = lines.indexOf(BEFORE_LINE);
    expect(lines.filter((l) => l === WORD_LINE)).toEqual([WORD_LINE]);
    expect(before).toBeGreaterThan(-ONCE);
    expect(at).toBeGreaterThan(before + ONCE);
    const between = lines.slice(before + ONCE, at);
    expect(between.filter((l) => !COMMENT.test(l))).toEqual([]);
    expect(between.filter((l) => l === '  /**')).toEqual([between[NONE]]);
    expect(between.filter((l) => l === '   */')).toEqual([between.at(-ONCE)]);
  });

  it('the sentence says on which item it stands, whose word it is, why it is no `form`, who writes it and what an item without it means', () => {
    const said = sentenceOver(WORD_LINE);
    const bounds = [
      'kind warning, the look entry (an entry mark of a boss\'s call) alone',
      'the form the land\'s card draws the call\'s marks in, as the rules say it (src/sim/contract/types.ts, EntryMarks.form)',
      'an open word the boss module gives and lists',
      'The same word on every mark of the call, on every picture of its tell and of its strike',
      'A field of its own and not form, which holds the mark\'s phase (tell, live)',
      'Written by the scene, as the state holds it; a reader reads it and never writes it',
      'No rule reads it',
      'Absent: a call that names no form (the plain mark), an item of a scene that does not write the word yet, and every other item',
    ];
    for (const bound of bounds) expect(said, bound).toContain(bound);
    const places = bounds.map((bound) => said.indexOf(bound));
    expect(places).toEqual([...places].sort((p, q) => p - q));
  });

  it('the sentences it leans on still say their own: form holds the phase of a warning, look names the entry mark', () => {
    expect(sentenceOver('  readonly form: string;')).toContain('hazard and warning: the phase (tell, live)');
    expect(sentenceOver('  readonly look: string;')).toContain('or entry for an entry mark of a boss\'s call');
    expect(sentenceOver('  readonly form: string;')).not.toContain(WORD);
    expect(lines.filter((l) => l === BEFORE_LINE)).toEqual([BEFORE_LINE]);
  });
});
