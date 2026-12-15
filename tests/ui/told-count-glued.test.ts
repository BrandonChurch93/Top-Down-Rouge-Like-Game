// THE COUNT OF A TEXT'S LINES IS THE COUNT OF THE WORDS AS THE RECORD HANDS THEM TO A BROWSER: WHERE THE PAIR OF ITS
// LAST TWO WORDS HOLDS THE ROOM AND THE PLAIN WORDS DO NOT, THE TEXT STANDS ON ONE LINE FEWER (the keeper's row
// O3548; found by the second screens helper on row O3253; PICK J103, G3; kin of pick J94).
// The record's breaker pairs the last two words of a text by a no-break space (dk/measure.py `_glue`;
// src/data/ui/rules.json `pair_last_word`) and wraps THOSE words. A face may kern a letter and a space apart and the
// same letter and a no-break space not, so the paired words can be narrower than the plain ones: a name whose plain
// words fall on two lines, the last word alone, then holds its room whole and stands on ONE line ("Thurible of
// Judgement" in the room of an item's name on the Pause's build list). The painter draws that one line as the
// record hands it (pick J94, tests/ui/told-line-glued.test.ts), at its own size, inside its room.
// THE RULING READ: game-plan/rulings/LR512.md (6): "no wrapped paragraph of two or more lines ends on a lone last
// word, centred or not; the word before comes down with it, and the line count never changes."
// PICK J103 (LR512 (6); LR515): the count that stands is the record's. The ruling's lone last word is gone (the
// name is whole on one line, as LR511 (18)(e) keeps a name whole "where a way holds"), and the count is never
// MORE than the plain words' count, which is what the room of a box is cut for; that it may be one FEWER by the
// face's kerning is the record's own way and what its stills show. Held here: the case; and over every name of the
// catalogue in that room, the told count is never more than the fallen count, and where it is fewer no line as
// drawn is wider than the room. A binder that needs the count asks `linesTold` (own-words' teller), never the
// plain breaker. To undo: have `glue` (src/ui/line-break.ts) hand the plain words back where its wrap is of fewer
// lines than the plain wrap; the name then stands as `Thurible of` over `Judgement`, a lone last word.
// No width and no word of the game is typed: the room is the carried file's own, the names are the data's.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import rules from '../../src/data/ui/rules.json';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { catalogueNames, linesDrawn, linesFallen, linesTold } from '../../src/ui/line-break';
import { NBSP, lineMeasure, over, widths } from '../../src/ui/own-words';
import { layoutWindow } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { WINDOW_NAMES, windowOf } from '../app/helpers';
import { everyElement, layoutsOf } from './fit/walk';

type Word = Extract<Item, { kind: 'text' }>;
/** The screen of the case: the Pause. */
const SCREEN = 'pause';
/** Its moment of the build list, on the computer (the wide window). */
const MOMENT = 'pause_build';
const SHAPE = 'computer';
/** The item whose name stands on one line fewer. */
const CASE = 'evolved_thurible_of_judgement';
/** The first Text size of the rules: Text 100. */
const FIRST = (rules as unknown as { text_scales: number[] }).text_scales[0]!;
/** One line; one word. */
const ONE = [SCREEN].length;
/** The limit of a test here, which composes a carried file once a name of the catalogue: its own, named. */
const COMPOSES_FILES_MS = 240_000;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The window of a file's shape: the reference window whose family is the file's. */
const windowFor = (file: LayoutFile) => WINDOWS.map(windowOf).find((win) => layoutWindow(win).family === file.shape)!;
/** A line with every space a plain one. */
const plain = (line: string): string => line.split(NBSP).join(' ');
/** The words of a line. */
const wordsIn = (line: string): string[] => plain(line).split(' ').filter((word) => word !== '');

interface Room { el: LayoutElement; file: LayoutFile }

/** The room of an item's name as the carried file lays it: the first word of the file that shows an item's name on more lines than one. */
function nameRoom(): Room {
  const held = layoutsOf(SCREEN).find((h) => h.name === `${MOMENT}_${SHAPE}.json`);
  if (held === undefined || held.file.text_scale !== FIRST) throw new Error(`No carried file of ${SCREEN}/${MOMENT} for the ${SHAPE} at the first Text size.`);
  const found = everyElement(held.file).find(({ el }) => el.name_id !== undefined && el.box !== undefined && el.size !== undefined && (el.lines ?? ONE) > ONE);
  if (found === undefined) throw new Error(`${held.name} lays no item's name on more lines than one.`);
  return { el: found.el, file: held.file };
}

/** The word the composer makes of a name in that room: the file composed in its window, the room's item named `said`. */
function composedName({ el, file }: Room, said: string): Word {
  const win = windowFor(file);
  const made = compose(file, layoutWindow(win), { overScene: false, words, nameOf: (id: string) => (id === el.name_id ? said : nameOf(id)), deviceScale: win.deviceScale });
  const found = made.items.find((item): item is Word => item.kind === 'text' && item.text === said);
  if (found === undefined) throw new Error(`The composed file shows no word "${said}".`);
  return found;
}

describe('the count of a text\'s lines is the count of the words as the record hands them to a browser (row O3548; pick J103)', () => {
  beforeAll(async () => { await widths(); });

  it('the name of the case, in the room of an item\'s name: its plain words fall on more lines than one, the last a word alone', () => {
    const { el, file } = nameRoom();
    const fallen = linesFallen(el, file, nameOf(CASE));
    expect(fallen).not.toBeNull();
    expect(fallen!.length).toBeGreaterThan(ONE);
    expect(wordsIn(fallen![fallen!.length - ONE]!)).toHaveLength(ONE);
  });

  it('the name of the case, in that room: told on one line, the name whole', () => {
    const { el, file } = nameRoom();
    const said = nameOf(CASE);
    const told = linesTold(el, file, said);
    expect(told).not.toBeNull();
    expect(told!.map(plain)).toEqual([plain(said)]);
  });

  it('the name of the case, composed in that room: the painter is told the one line, a no-break space standing in it, no wider than its room, and draws it at its own size', () => {
    const room = nameRoom();
    const said = nameOf(CASE);
    const word = composedName(room, said);
    expect(word.told, `"${said}" is told no lines`).toBeDefined();
    expect(word.told).toHaveLength(ONE);
    const [line] = word.told!;
    expect(plain(line!)).toBe(plain(said));
    expect(line!.includes(NBSP), `"${said}" is told with plain spaces alone`).toBe(true);
    const measure = lineMeasure(room.el.style, (room.el as { weight?: number }).weight, room.el.tracking_em)!;
    expect(over(measure(line!, word.sizePx), word.rect.width), `${measure(line!, word.sizePx)} in ${word.rect.width}`).toBe(false);
    expect(over(measure(plain(line!), word.sizePx), word.rect.width), `the plain words hold the room: ${measure(plain(line!), word.sizePx)} in ${word.rect.width}`).toBe(true);
    expect(word.fit, `"${said}" is drawn at a share of its size`).toBeUndefined();
  });

  it('every name of the catalogue, in that room: never told on more lines than its plain words fall on; told on fewer, no line as drawn is wider than the room and the words are the name\'s, whole and in order', () => {
    const { el, file } = nameRoom();
    const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em)!;
    const word = composedName({ el, file }, nameOf(CASE));
    const names = catalogueNames();
    const more: string[] = [], wide: string[] = [], fewer: string[] = [];
    let seen = 0;
    for (const said of names) {
      const fallen = linesFallen(el, file, said), told = linesTold(el, file, said), drawn = linesDrawn(el, file, said);
      if (fallen === null || told === null || drawn === null) continue;
      seen += 1;
      if (told.length > fallen.length) more.push(`"${said}": ${told.length} told, ${fallen.length} fallen`);
      if (told.length >= fallen.length) continue;
      fewer.push(said);
      expect(drawn).toHaveLength(told.length);
      expect(drawn.flatMap(wordsIn)).toEqual(wordsIn(said));
      wide.push(...drawn.filter((line) => over(measure(line, word.sizePx), word.rect.width)).map((line) => `"${said}": "${plain(line)}"`));
    }
    console.log(`told-count-glued: ${seen} names of the catalogue in the room of ${SCREEN}/${MOMENT}_${SHAPE}; ${fewer.length} told on fewer lines than their plain words fall on: ${fewer.join('; ')}`);
    expect(seen).toBeGreaterThan(0);
    expect(seen, `${names.length - seen} of the ${names.length} names walked are left by the leave`).toBe(names.length);
    expect(fewer).toContain(nameOf(CASE));
    expect(more).toEqual([]);
    expect(wide).toEqual([]);
  }, COMPOSES_FILES_MS);
});
