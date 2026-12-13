// THE LESSON OF A LAID HAND IN THE HINT'S PLACE: WHERE IT STANDS AND WHEN IT FITS (the lead's sa153 of Dec 13, 2026,
// 6:26 AM MT, ruling (ii), (1) to (4); the keeper's row O3640).
//
// THE PLAN: kit/addenda/037-level-up-is-a-moment.md l.141, rule 15: "The hint and the first hand's teaching
// caption share one place and never stand together: the lesson, when one is due, stands there."
// THE RULING (sa153): on a laid hand the lesson stands in the HINT'S place, in the hint's look and size; "a lesson
// that does not fit there is not laid and is named with its figure".
//
// WHAT IS HELD, of src/ui/hand-face.ts `lessonInHint` and `sayInHint`, on every file a script has laid for the
// hand (read off the folder, never typed), for each of the hand's two lessons:
//  1. where the file's hint says the hint's own words the lesson FITS: its words on one line are no wider than the
//     box the script laid for the hint; a cell where it does not is named here with its figure;
//  2. the shade stands about the hint's own middle, never wider than the script's box, and hugs a shorter lesson:
//     as wide as its words and the padding the script gave the hint's own words;
//  3. asking changes nothing of the file; saying it changes the hint's words and the two boxes' place across the
//     page, and nothing else;
//  4. where the hint says a pick step's words, or no lesson is due, nothing stands there;
//  5. TEETH, a made case: the hint's box drawn in to less than the lesson's words: the lesson is not laid.
// That the page says it on a first ride, once, at the hint's size: tests/app/laid-hand-lesson-in-hint-place.test.ts.
import './fit/limit-files';
import { readFileSync, readdirSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { HAND_SCREEN } from '../../src/ui/binders/first-hand-lesson';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { lessonInHint, sayInHint } from '../../src/ui/hand-face';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { widths, wordWidth } from '../../src/ui/own-words';
import { words } from '../../src/ui/words';

/** The files a script has laid for the hand (src/ui/lay-hand.mjs writes them). */
const FOLDER = new URL(`../../src/ui/laid/${HAND_SCREEN}/`, import.meta.url);
const NAMES = readdirSync(FOLDER).filter((name) => name.endsWith('.json'));
const read = (name: string): LayoutFile => JSON.parse(readFileSync(new URL(name, FOLDER), 'utf8')) as LayoutFile;
/** The hint and its shade by the script's names, and the key of the hint's own words (src/ui/lay-hand.mjs). */
const HINT = 'hint';
const SHADE = 'hint shade';
const HINT_KEY = 'run.card.hint_read_all';
const LESSONS: readonly string[] = [FIRST_CARD, CARD_TOOLS];
/** Less than this of a file's unit is the rounding of the file's own grain. Not a value of the game. */
const HAIR = 1 / 2;
const [X, W] = [0, 2] as const;
const HALF = 2;

const named = (file: LayoutFile, name: string): LayoutElement => file.elements.find((el) => el.name === name)!;
const resting = NAMES.filter((name) => named(read(name), HINT)?.text_key === HINT_KEY);
const stepping = NAMES.filter((name) => !resting.includes(name));

describe('the lesson of a laid hand in the hint\'s place (sa153 (ii); 037 l.141, rule 15; row O3640)', () => {
  beforeAll(() => widths());

  it('the folder holds laid hands whose hint says the hint\'s own words, and hands of a pick step', () => {
    expect(resting).not.toEqual([]);
    expect(stepping).not.toEqual([]);
  });

  for (const key of LESSONS) {
    it(`"${words(key)}" fits the hint's place of every laid hand at rest; its shade stands about the hint's middle, within the script's box, and hugs a shorter lesson`, () => {
      const unfit: string[] = [];
      for (const name of resting) {
        const file = read(name);
        const hint = named(file, HINT);
        const [own, said] = [wordWidth(hint, file)!, wordWidth(hint, file, words(key))!];
        const [from, wide] = [hint.box![X]!, hint.box![W]!];
        const told = lessonInHint(key, file.elements, file);
        if (told === null) { unfit.push(`${name}: the words ${said} wide, the hint's box ${wide}`); continue; }
        expect(told.key, name).toBe(key);
        expect(told.hint, name).toBe(hint);
        expect(said, `${name}: the words against the hint's box`).toBeLessThanOrEqual(wide);
        expect(Math.abs(told.width - Math.min(wide, said + wide - own)), `${name}: the shade is ${told.width} wide, the words ${said}, the hint's own padding ${wide - own}, the script's box ${wide}`).toBeLessThan(HAIR);
        expect(Math.abs(told.x + told.width / HALF - (from + wide / HALF)), `${name}: the lesson's middle against the hint's`).toBeLessThan(HAIR);
        expect(told.x, `${name}: the shade begins before the script's box`).toBeGreaterThanOrEqual(from);
        expect(told.x + told.width, `${name}: the shade ends past the script's box`).toBeLessThanOrEqual(from + wide + HAIR);
      }
      expect(unfit, 'the laid hands whose hint\'s place does not hold the lesson, each with its figure').toEqual([]);
    });
  }

  it('asking changes nothing of a file; saying it changes the hint\'s words and where the hint and its shade lie across the page, and nothing else', () => {
    for (const name of resting) {
      for (const key of LESSONS) {
        const file = read(name);
        const told = lessonInHint(key, file.elements, file)!;
        expect(file, `${name}: the file after asking`).toEqual(read(name));
        sayInHint(file.elements, told);
        const [hint, shade] = [named(file, HINT), named(file, SHADE)];
        expect(hint.text_key, name).toBe(key);
        expect([shade.box![X], shade.box![W]], `${name}: the shade lies with the hint`).toEqual([hint.box![X], hint.box![W]]);
        expect([hint.box![X], hint.box![W]], name).toEqual([told.x, told.width]);
        // Laid back by hand, the file is the script's own again: nothing else moved.
        const was = read(name);
        for (const el of [hint, shade]) el.box = el.box!.map((v, i) => (i === X || i === W ? named(was, el.name).box![i]! : v));
        hint.text_key = HINT_KEY;
        expect(file, `${name}: everything but the hint's words and the two boxes' place across the page`).toEqual(was);
      }
    }
  });

  it('nothing stands in the place of a pick step\'s words, nor where no lesson is due', () => {
    for (const name of stepping) {
      const file = read(name);
      for (const key of LESSONS) expect(lessonInHint(key, file.elements, file), `${name}, "${words(key)}"`).toBeNull();
    }
    for (const name of resting) {
      const file = read(name);
      expect(lessonInHint(undefined, file.elements, file), name).toBeNull();
    }
  });

  it('TEETH, a made case: where the hint\'s box is drawn in to less than the lesson\'s words, the lesson is not laid; a box as wide as the words holds it', () => {
    for (const name of resting) {
      for (const key of LESSONS) {
        const file = read(name);
        const hint = named(file, HINT);
        const said = wordWidth(hint, file, words(key))!;
        const drawnIn = (to: number): void => { hint.box = hint.box!.map((v, i) => (i === W ? to : v)); };
        drawnIn(said - HAIR);
        expect(lessonInHint(key, file.elements, file), `${name}, "${words(key)}": the words ${said} wide, the box ${said - HAIR}`).toBeNull();
        drawnIn(said);
        expect(lessonInHint(key, file.elements, file)?.key, `${name}, "${words(key)}": a box as wide as the words`).toBe(key);
      }
    }
  });
});
