// THE PAINTER IS TOLD A LINE AS THE RECORD HANDS IT TO A BROWSER, WHERE THE LINE WITH A PLAIN SPACE WOULD NOT HOLD
// ITS ROOM (pick J94, G3; found on the keeper's row O3322).
// The record's breaker glues the last two words of a text by a no-break space (dk/measure.py `_glue`;
// src/data/ui/rules.json `pair_last_word`), measures the glued words and hands THOSE to a browser, which draws
// them. The composer's port (src/ui/line-break.ts) counts the lines so, and then told the painter each line with
// a plain space. A face may kern a letter and a space apart and the same letter and a no-break space not (the
// display face: an f and a space): the plain line is then wider than the room the record's line holds, and the
// painter, which fits a line wider than its room by drawing it smaller, drew a name smaller than its size that
// the record draws whole ("Morning Star of Ruin" in the room of a change's name on the chest's choice).
// No width and no word of the game is typed: the room is the carried file's own, the names are the data's.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import rules from '../../src/data/ui/rules.json';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { catalogueNames } from '../../src/ui/line-break';
import { NBSP, lineMeasure, over, widths } from '../../src/ui/own-words';
import { layoutWindow } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { WINDOW_NAMES, windowOf } from '../app/helpers';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

type Word = Extract<Item, { kind: 'text' }>;
/** The screen of the case: the choice of a chest's changes. */
const SCREEN = 'evolve_fuse_choice';
/** Its moment of three changes, on the computer (the wide window). */
const MOMENT = 'choice_many_scrolling';
const SHAPE = 'computer';
/** The item whose name was drawn smaller. */
const CASE = 'evolved_morning_star_of_ruin';
/** The first Text size of the rules: Text 100. */
const FIRST = (rules as unknown as { text_scales: number[] }).text_scales[0]!;
/** A word that may stand on more lines than one; a line of more words than one. */
const ONE = [SCREEN].length;
/** The limit of a test here, which composes the carried files: its own, named. */
const COMPOSES_FILES_MS = 240_000;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The window of a file's shape: the reference window whose family is the file's. */
const windowFor = (file: LayoutFile) => WINDOWS.map(windowOf).find((win) => layoutWindow(win).family === file.shape)!;
/** True of a line of more words than one: a blank, or the record's no-break space, inside it. */
const manyWords = (line: string): boolean => line.trim().split(' ').join(NBSP).split(NBSP).filter((word) => word !== '').length > ONE;

interface Room { el: LayoutElement; file: LayoutFile }

/** The room of a change's name as the carried file lays it: the first word of the file that shows an item's name on more lines than one. */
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

/** The lines of a word told its lines that hold more words than one and are wider than the word's room, by the widths' table at the size the word is drawn at. */
function wideLines({ el }: Room, word: Word): string[] {
  const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
  if (measure === null) throw new Error(`No measure of the style "${el.style}".`);
  return (word.told ?? []).filter((line) => manyWords(line) && over(measure(line, word.sizePx), word.rect.width))
    .map((line) => `"${line.split(NBSP).join('[nbsp]')}": ${measure(line, word.sizePx)} in ${word.rect.width}`);
}

describe('the painter is told a line as the record hands it to a browser (pick J94)', () => {
  beforeAll(async () => { await widths(); });

  it('the name of the case, in the room of a change\'s name: told its line, no line of it wider than its room, and not drawn smaller', () => {
    const room = nameRoom();
    const said = nameOf(CASE);
    const word = composedName(room, said);
    expect(word.told, `"${said}" is told no lines`).toBeDefined();
    expect(wideLines(room, word)).toEqual([]);
    expect(word.fit, `"${said}" is drawn at a share of its size`).toBeUndefined();
  });

  it('every name of the catalogue, in that room: no told line of more words than one is wider than the room, and the lines hold the name\'s words, whole and in order', () => {
    const room = nameRoom();
    const off: string[] = [];
    let seen = 0;
    for (const said of catalogueNames()) {
      const word = composedName(room, said);
      if (word.told === undefined) continue;
      seen += 1;
      off.push(...wideLines(room, word).map((line) => `"${said}": ${line}`));
      expect(word.told.join(' ').split(NBSP).join(' ').replace(/\s+/g, ' ').trim()).toBe(said.split(NBSP).join(' ').replace(/\s+/g, ' ').trim());
    }
    expect(seen).toBeGreaterThan(0);
    expect(off).toEqual([]);
  }, COMPOSES_FILES_MS);

  it('every carried file, composed in its window: no word told one line of more words than one is drawn at a share of its size', () => {
    const off: string[] = [];
    let seen = 0;
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) {
      const win = windowFor(file);
      const made = compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale });
      for (const item of made.items) {
        if (item.kind !== 'text' || item.told === undefined || item.told.length !== ONE || !manyWords(item.told[0]!)) continue;
        seen += 1;
        if (item.fit !== undefined) off.push(`${screen}/${name}: "${item.text}": ${item.fit}`);
      }
    }
    console.log(`told-line-glued: ${seen} words of the carried files are told one line of more words than one; ${off.length} of them are drawn at a share of their size`);
    expect(seen).toBeGreaterThan(0);
    expect(off).toEqual([]);
  }, COMPOSES_FILES_MS);
});
