// A WORD AND THE FIGURE AFTER IT ARE ONE GROUP IN THE MIDDLE OF THEIR PLATE (the lead's rule of a word in its
// box, Dec 6, 2026, 1:50 AM MT, point 2: an icon and its word stand as one group; the sixth reader's row B22:
// on the computer the buy button's word, its coin and the price 280 stood 11.5 px LEFT of the face's middle,
// "the short price is not re-centred", while the same button with a longer price and the iPad's stood even).
// The carried files lay such a button as two words of one plate: a word in the middle of its own box, and
// after it on the same rows a word set left with its icon before it. Each file moved the pair by the layout
// tool's own measure of the price; the composer lays the pair by the ink (src/ui/strip-words.ts `pairWords`).
// WHAT IS READ: every carried layout file; every part, at any depth, whose words are exactly such a pair. The
// file is composed three times: as carried, and with each word of the pair a step fainter: the items that grew
// fainter are the pair's. THE INK: of the first word, its letters' width (the widths' table) about the middle
// of its box, less its first letter's and last letter's own margins; of the second, from its box's left: the
// icon as the register shapes it, the gap, its letters' width, less its last letter's margin.
// No word and no number of the game is typed.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { iconWidth } from '../../src/ui/beside';
import type { Item } from '../../src/ui/compose';
import { COMMITTED } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { wordInk } from '../../src/ui/strip-words';
import { composed, oneLineWidth, ready, right, type Word } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): every carried file is read, and those with a pair composed three times. */
const PAIR_MS = 240_000;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
/** The test's own mark on a piece: a step of faintness. */
const FAINT = 1 / 2;
const HALF = 2;
/** THE MARK across (the lead, Dec 6, 2026, 4:05 AM MT: "more than 2 px is a fault"): the group is laid by its ink to a whole pixel; the icon's own paint and the canvas's edge are not in the sum, so one pixel is given. */
const MARK_PX = 1;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);

const seen = (el: LayoutElement): boolean => el.box !== undefined && el.hidden !== true && el.box[2]! > 0 && el.box[3]! > 0;
const isWord = (el: LayoutElement): boolean => seen(el) && el.size !== undefined && (el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined);
const oneLine = (el: LayoutElement): boolean => (el.lines ?? 1) === 1;

/** The pair of a part: its only two words, the first in the middle of its box with no icon, the second after it on the same rows, set left, its icon before it. */
function pairOf(el: LayoutElement): [number, number] | null {
  const kids = el.children ?? [];
  const words = kids.map((kid, at) => ({ kid, at })).filter((w) => isWord(w.kid));
  if (el.part === undefined || words.length !== HALF) return null;
  const [a, b] = words.sort((p, q) => p.kid.box![0]! - q.kid.box![0]!) as [{ kid: LayoutElement; at: number }, { kid: LayoutElement; at: number }];
  const mid = (k: LayoutElement): number => k.box![1]! + k.box![3]! / HALF;
  const fits = oneLine(a.kid) && oneLine(b.kid) && mid(a.kid) === mid(b.kid) && a.kid.box![0]! + a.kid.box![2]! <= b.kid.box![0]!
    && a.kid.icon === undefined && (a.kid.align === undefined || a.kid.align === 'center')
    && b.kid.icon !== undefined && b.kid.align === 'left' && b.kid.icon_side === undefined;
  return fits ? [a.at, b.at] : null;
}

/** Every part of a tree that holds a pair: the places down to it, and the pair's places in it. */
function pairsIn(elements: readonly LayoutElement[], path: number[] = []): { path: number[]; pair: [number, number] }[] {
  return elements.flatMap((el, at) => {
    const pair = pairOf(el);
    return [...(pair !== null && seen(el) ? [{ path: [...path, at], pair }] : []), ...pairsIn(el.children ?? [], [...path, at])];
  });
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
let pairs = 0;
let files = 0;
let farthest = 0;

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as LayoutFile;
      if (!Array.isArray(file.elements) || typeof file.shape !== 'string') continue;
      const found = pairsIn(file.elements);
      if (found.length === 0) continue;
      let plain: Item[];
      try { plain = composed(file); } catch { continue; }
      files += 1;
      for (const { path, pair } of found) {
        const plate = at(file.elements, path);
        const [first, second] = [at(file.elements, [...path, pair[0]]), at(file.elements, [...path, pair[1]])];
        const [a, b] = [wordOf(file, plain, [...path, pair[0]]), wordOf(file, plain, [...path, pair[1]])];
        // A pair the window does not show (a row of a list scrolled out, a card behind a shade's cut) is not judged.
        if (a === undefined || b === undefined) continue;
        const told = `${screen}/${name}: "${a.text}" and "${b.text}" on ${plate.part}`;
        const on = plain.slice(0, plain.indexOf(a)).reverse().find((item) => item.kind === 'rect' && item.piece !== undefined && item.piece.part === plate.part && item.rect.x <= a.rect.x && right(item.rect) >= right(b.rect));
        const [inkA, inkB] = [wordInk(a.text, a.sizePx, a.weight), wordInk(b.text, b.sizePx, b.weight)];
        if (on === undefined || inkA === null || inkB === null || b.icon === undefined) { lost.push(told); continue; }
        pairs += 1;
        shapes.add(file.shape);
        parts.add(plate.part!);
        const [wideA, wideB] = [oneLineWidth(a, first), oneLineWidth(b, second)];
        const from = a.rect.x + a.rect.width / HALF - wideA / HALF + inkA.left;
        const to = b.rect.x + iconWidth(COMMITTED, b.icon.piece, b.icon.h) + b.icon.gap + wideB - inkB.right;
        const off = (from + to) / HALF - (on.rect.x + on.rect.width / HALF);
        farthest = Math.max(farthest, Math.abs(off));
        if (Math.abs(off) > MARK_PX) astray.push(`${told}: the group's ink x ${from.toFixed(1)} to ${to.toFixed(1)}, its middle ${Math.abs(off).toFixed(1)} px ${off < 0 ? 'left' : 'right'} of the plate's`);
      }
    }
  }
}, PAIR_MS);

describe('a word and the figure after it, with its icon, stand as one group in the middle of their plate', () => {
  it('such pairs are found in the carried files of each window, and both words of each in the draw list', () => {
    console.log(`pair-on-plate: files ${files}, pairs judged ${pairs}, on ${[...parts].sort().join(', ')}; the farthest ${farthest.toFixed(1)} px`);
    expect(pairs).toBeGreaterThan(0);
    expect(shapes.size).toBeGreaterThan(1);
    expect(lost).toEqual([]);
  }, PAIR_MS);

  it("the middle of the group's ink stands at the middle of the plate, to a pixel, whatever the figure's length", () => {
    expect({ pairs: astray.length, first: astray.slice(0, SHOWN) }).toEqual({ pairs: 0, first: [] });
  }, PAIR_MS);
});
