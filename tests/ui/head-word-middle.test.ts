// A PLATE'S OWN WORD THAT KEEPS THE SAME ROOM AT BOTH ENDS STANDS IN THE MIDDLE OF THE PLATE (the lead's rule
// of a word in its box, Dec 6, 2026, 1:50 AM MT, points 1, 5 and 6: a word alone on a plate stands in its
// middle across where it is centred, a head word on the middle of what it crowns, a head plate with studs holds
// its word in the middle; the sixth reader's row B23: "the word GOLD in its head plate keeps one distance from
// the plate's left end (63 px computer, 91 px iPad) however long the plate is": 87.5 px left on Victory).
// The carried files set that word LEFT in a box that keeps one pad at both ends (the studs' room): on the
// plate the tool cut to the word it reads centred, on a longer plate it hangs at the left stud.
// WHAT IS READ: every carried layout file; every part, at any depth, that carries its own word on one line,
// with no icon, set left or right, its `pad` a pair of one length. The file is composed twice: as carried, and
// with that part a step fainter: the word that grew fainter is its word, the part of its name before it the
// plate. THE INK: the letters' width (the widths' table) as the word is set in its box, less its first
// letter's and last letter's own margins.
// No word and no number of the game is typed.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { wordInk } from '../../src/ui/strip-words';
import { composed, oneLineWidth, ready, right, type Word } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): every carried file is read, and those with such a word composed twice. */
const HEAD_MS = 240_000;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
/** The test's own mark on a piece: a step of faintness. */
const FAINT = 1 / 2;
const HALF = 2;
/** THE MARK across (the lead, Dec 6, 2026, 4:05 AM MT: "more than 2 px is a fault"): the canvas sets a word on a whole pixel; one pixel is given. */
const MARK_PX = 1;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);

const seen = (el: LayoutElement): boolean => el.box !== undefined && el.hidden !== true && el.box[2]! > 0 && el.box[3]! > 0;
const isWord = (el: LayoutElement): boolean => seen(el) && el.size !== undefined && (el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined);
/** A part with its own word on one line, no icon, set left or right, the same room kept at both ends. */
const evenPadded = (el: LayoutElement): boolean => el.part !== undefined && isWord(el) && (el.lines ?? 1) === 1 && el.icon === undefined && (el.align === 'left' || el.align === 'right')
  && Array.isArray(el.pad) && el.pad.length === HALF && el.pad[0] === el.pad[1] && el.pad[0]! > 0;

/** Every such part of a tree: the places down to it. */
function headsIn(elements: readonly LayoutElement[], path: number[] = []): number[][] {
  return elements.flatMap((el, at) => [...(evenPadded(el) ? [[...path, at]] : []), ...headsIn(el.children ?? [], [...path, at])]);
}

/** A tree with the element at a path of places changed. */
function changed(elements: readonly LayoutElement[], path: readonly number[], change: (el: LayoutElement) => LayoutElement): LayoutElement[] {
  const [at, ...rest] = path;
  return elements.map((el, k) => (k !== at ? el : rest.length === 0 ? change(el) : { ...el, children: changed(el.children ?? [], rest, change) }));
}
const at = (elements: readonly LayoutElement[], path: readonly number[]): LayoutElement => path.slice(1).reduce((el, k) => el.children![k]!, elements[path[0]!]!);

/** The word of a file's draw list that grew fainter when the element at a path was told a step fainter; undefined where the lists differ in length or none did. */
function wordOf(file: LayoutFile, plain: readonly Item[], path: readonly number[]): Word | undefined {
  const told = composed({ ...file, elements: changed(file.elements, path, (el) => ({ ...el, opacity: (el.opacity ?? 1) * FAINT })) });
  return plain.find((item, n): item is Word => told.length === plain.length && item.kind === 'text' && item.alpha > 0 && told[n]!.alpha !== item.alpha);
}

const astray: string[] = [];
const lost: string[] = [];
const shapes = new Set<string>();
const parts = new Set<string>();
let heads = 0;
let files = 0;
let farthest = 0;

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as LayoutFile;
      if (!Array.isArray(file.elements) || typeof file.shape !== 'string') continue;
      const found = headsIn(file.elements);
      if (found.length === 0) continue;
      let plain: Item[];
      try { plain = composed(file); } catch { continue; }
      files += 1;
      for (const path of found) {
        const el = at(file.elements, path);
        const word = wordOf(file, plain, path);
        // A word the window does not show is not judged.
        if (word === undefined) continue;
        const told = `${screen}/${name}: "${word.text}" on ${el.part}`;
        const on = plain.slice(0, plain.indexOf(word)).reverse().find((item) => item.kind === 'rect' && item.piece !== undefined && item.piece.part === el.part && item.rect.x <= word.rect.x && right(item.rect) >= right(word.rect));
        const ink = wordInk(word.text, word.sizePx, word.weight);
        if (on === undefined || ink === null) { lost.push(told); continue; }
        heads += 1;
        shapes.add(file.shape);
        parts.add(el.part!);
        const wide = Math.min(oneLineWidth(word, el), word.rect.width);
        const start = word.align === 'left' ? word.rect.x : word.align === 'right' ? right(word.rect) - wide : word.rect.x + (word.rect.width - wide) / HALF;
        const off = (start + ink.left + start + wide - ink.right) / HALF - (on.rect.x + on.rect.width / HALF);
        farthest = Math.max(farthest, Math.abs(off));
        if (Math.abs(off) > MARK_PX) astray.push(`${told}: the word's ink x ${(start + ink.left).toFixed(1)} to ${(start + wide - ink.right).toFixed(1)} on a plate x ${on.rect.x} to ${right(on.rect)}, its middle ${Math.abs(off).toFixed(1)} px ${off < 0 ? 'left' : 'right'} of the plate's`);
      }
    }
  }
}, HEAD_MS);

describe("a plate's own word that keeps the same room at both ends stands in the middle of the plate", () => {
  it('such words are found in the carried files of each window, each with its plate in the draw list', () => {
    console.log(`head-word-middle: files ${files}, words judged ${heads}, on ${[...parts].sort().join(', ')}; the farthest ${farthest.toFixed(1)} px`);
    expect(heads).toBeGreaterThan(0);
    expect(shapes.size).toBeGreaterThan(1);
    expect(lost).toEqual([]);
  }, HEAD_MS);

  it("the middle of the word's ink stands at the middle of the plate, to a pixel, however long the plate", () => {
    expect({ words: astray.length, first: astray.slice(0, SHOWN) }).toEqual({ words: 0, first: [] });
  }, HEAD_MS);
});
