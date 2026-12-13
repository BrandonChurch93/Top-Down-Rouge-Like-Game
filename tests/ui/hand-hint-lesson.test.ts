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
//  1. where the file's hint says the hint's own words the lesson is laid, on one line at the hint's size; a cell
//     where it is not is named here with its figure;
//  2. A CLAUSE TURNED (the lead's sa157 of Dec 13, 2026, 11:27 AM MT, (3) (i) to (iii), and sa158 of 11:33 AM MT,
//     (1), (2), (4); until now: about the hint's own middle, never wider than the script's box). ACROSS, THE
//     LESSON STANDS AS THE HINT STANDS (src/ui/lay-hand.mjs; tests/ui/lay-hand.test.ts): on the page's middle
//     with the plan's padding where it fits there; where it does not, the ground begins where the script's
//     ground begins (the rows' clear where the script pressed the hint), the padding beside gives down to what stands over the ink, "so
//     the padding reads even all round", and the words stand right of the middle "by what that forces and no
//     more"; its ground lies on no lit piece of the hand and inside the window;
//  3. asking changes nothing of the file; saying it changes the hint's words and the two boxes' place across the
//     page, and nothing else;
//  4. where the hint says a pick step's words, or no lesson is due, nothing stands there;
//  5. TEETH, made cases: a lit piece laid in the lesson's way: the lesson is not laid; laid clear of it, it is;
//     the script's ground begun further right: the lesson begins there and no further left.
// That the page says it on a first ride, once, at the hint's size: tests/app/laid-hand-lesson-in-hint-place.test.ts.
import './fit/limit-files';
import { readFileSync, readdirSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { HAND_SCREEN } from '../../src/ui/binders/first-hand-lesson';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import ink from '../../src/ui/face-ink.json';
import { lessonInHint, sayInHint } from '../../src/ui/hand-face';
import inputs from '../../src/ui/lay-hand.inputs.json';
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
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const HALF = 2;
/** The pieces over this one are lit (src/ui/lay-hand.mjs lays the hand and the build's rows over it). */
const DIM = 'dim layer';
/** A capital's height in em at the weight the hand's letters are measured at (src/ui/lay-hand.mjs `WEIGHT`, `CAPS`). */
const CAPS = (ink.weights as Record<string, { caps: number }>)['700']!.caps;
/** The window's width, the plan's padding beside the hint's words at Text 100, by the script's inputs. */
const windowOf = (file: LayoutFile): number => (inputs.families as Record<string, { window_pt: number[] }>)[file.shape]!.window_pt[X]!;
const PAD_ACROSS = inputs.picks.shade_pad_pt[X]!;

type Box = readonly [number, number, number, number];
/** Every piece of a list with its box in the window's units, a child's from its parent's corner. */
function flat(elements: readonly LayoutElement[], dx = 0, dy = 0): { el: LayoutElement; box: Box }[] {
  return elements.flatMap((el) => {
    if (el.box === undefined) return [];
    const box: Box = [dx + el.box[X]!, dy + el.box[Y]!, el.box[W]!, el.box[H]!];
    return [{ el, box }, ...flat(el.children ?? [], box[X], box[Y])];
  });
}
const touch = (a: Box, b: Box): boolean => a[X] < b[X] + b[W] && b[X] < a[X] + a[W] && a[Y] < b[Y] + b[H] && b[Y] < a[Y] + a[H];
/** The lit pieces of a file under a ground, the hint and its shade aside. */
const under = (file: LayoutFile, ground: Box): string[] =>
  flat(file.elements.slice(file.elements.findIndex((el) => el.name === DIM) + 1)).filter(({ el, box }) => el.name !== HINT && el.name !== SHADE && touch(box, ground)).map(({ el }) => el.name);
/** What the place across is reckoned from: the window, where the script's ground begins, the plan's padding, and what stands over the ink. */
function room(file: LayoutFile): { window: number; left: number; plan: number; least: number } {
  const [hint, shade] = [named(file, HINT), named(file, SHADE)];
  const plan = PAD_ACROSS * file.text_scale;
  const over = hint.box![Y]! + (hint.box![H]! - CAPS * hint.size! * file.text_scale) / HALF - shade.box![Y]!;
  return { window: windowOf(file), left: hint.box![X]!, plan, least: Math.min(plan, over) };
}

const named = (file: LayoutFile, name: string): LayoutElement => file.elements.find((el) => el.name === name)!;
const resting = NAMES.filter((name) => named(read(name), HINT)?.text_key === HINT_KEY);
const stepping = NAMES.filter((name) => !resting.includes(name));

describe('the lesson of a laid hand in the hint\'s place (sa153 (ii); 037 l.141, rule 15; row O3640)', () => {
  beforeAll(() => widths());

  it('the folder holds laid hands whose hint says the hint\'s own words, and hands of a pick step', () => {
    expect(resting).not.toEqual([]);
    expect(stepping).not.toEqual([]);
  });

  /** The cells met: a lesson pressed off the middle, and a lesson on the middle with the plan's whole padding at each Text size. */
  const met = { pressed: [] as string[], whole: new Set<number>(), sizes: new Set<number>() };
  for (const key of LESSONS) {
    it(`"${words(key)}" is laid in the hint's place of every laid hand at rest: on the page's middle where it fits there, else as near as the script's ground and an even padding allow; on no lit piece`, () => {
      const unfit: string[] = [];
      for (const name of resting) {
        const file = read(name);
        const [hint, shade] = [named(file, HINT), named(file, SHADE)];
        const said = wordWidth(hint, file, words(key))!;
        const { window, left, plan, least } = room(file);
        met.sizes.add(file.text_scale);
        const told = lessonInHint(key, file.elements, file);
        if (told === null) { unfit.push(`${name}: the words ${said} wide, the script's ground begins at ${left}, the window ${window} wide`); continue; }
        expect(told.key, name).toBe(key);
        expect(told.hint, name).toBe(hint);
        const middle = (window - said) / HALF;
        const pad = Math.min(plan, Math.max(least, middle - left));
        const off = told.x + told.width / HALF - window / HALF;
        const says = `${name}: the lesson ${said} wide at ${told.x}, its ground ${told.width} wide, ${off} right of the middle; the script's ground begins at ${left}, the plan's padding ${plan}, over the ink ${least}`;
        expect(Math.abs(told.width - (said + HALF * pad)), says).toBeLessThan(HAIR);
        expect(Math.abs(told.x - Math.max(middle - pad, left)), says).toBeLessThan(HAIR);
        expect(told.x, says).toBeGreaterThanOrEqual(left);
        expect(told.x + told.width, says).toBeLessThanOrEqual(window);
        if (middle - least >= left) expect(Math.abs(off), `ON THE MIDDLE. ${says}`).toBeLessThan(HAIR);
        else {
          met.pressed.push(`${name}, ${key}`);
          expect(Math.abs(off - (left + least - middle)), `WHAT THE CLEAR AND THE PADDING FORCE. ${says}`).toBeLessThan(HAIR);
        }
        if (middle - plan >= left) met.whole.add(file.text_scale);
        expect(under(file, [told.x, shade.box![Y]!, told.width, shade.box![H]!]), `${name}: under the lesson's ground`).toEqual([]);
      }
      expect(unfit, 'the laid hands whose hint\'s place does not hold the lesson, each with its figure').toEqual([]);
    });
  }

  it('both places are met in the folder: a lesson pressed off the middle, and at every Text size a lesson on the middle with the plan\'s whole padding', () => {
    expect(met.pressed).not.toEqual([]);
    expect([...met.whole].sort()).toEqual([...met.sizes].sort());
    expect(met.sizes.size).toBeGreaterThan(0);
  });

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

  it('TEETH, made cases: a lit piece laid in the lesson\'s way and the lesson is not laid, laid clear of it and it is; the script\'s ground begun further right and the lesson begins there', () => {
    for (const name of resting) {
      for (const key of LESSONS) {
        const file = read(name);
        const [hint, shade] = [named(file, HINT), named(file, SHADE)];
        const told = lessonInHint(key, file.elements, file)!;
        expect(told, `${name}, "${words(key)}"`).not.toBeNull();
        // A lit piece: a copy of the shade under another name, as wide as the hair, laid over everything.
        const made: LayoutElement = { ...structuredClone(shade), name: 'a made piece' };
        const laidAt = (x: number): void => { made.box = made.box!.map((v, i) => (i === X ? x : i === W ? HAIR : v)); };
        file.elements.push(made);
        const end = told.x + told.width;
        laidAt(end - HAIR);
        expect(lessonInHint(key, file.elements, file), `${name}, "${words(key)}": a lit piece on the last hair of its ground`).toBeNull();
        laidAt(end);
        expect(lessonInHint(key, file.elements, file)?.x, `${name}, "${words(key)}": the piece laid clear of its ground`).toBe(told.x);
        file.elements.pop();
        // The script's ground begun further right, past where the lesson stood.
        const further = told.x + HAIR;
        for (const el of [hint, shade]) el.box = el.box!.map((v, i) => (i === X ? further : v));
        expect(lessonInHint(key, file.elements, file)?.x, `${name}, "${words(key)}": the script's ground begun at ${further}`).toBeGreaterThanOrEqual(further);
      }
    }
  });
});
