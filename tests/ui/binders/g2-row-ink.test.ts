// A PICTURE AND A WORD LAID AS ONE ROW ON A PLATE STAND ON IT BY THEIR INK (row O2069; the lead's order of Dec 8,
// 2026, 6:57 AM MT, on the measures of the words' judge, work/reports/screens_helper_3.md at 8fc9c6cf: the head
// title of the World Map 3.5 px left of every place it may stand on the iPad and 3.7 px on the sideways phone,
// the price of the buy prompt 2.2 px left on the iPad; the lead's rule of a word in its box, Dec 6, 2026,
// 1:50 AM MT, point 2: "the icon and the word as ONE group in the middle of the face"; Dec 6, 4:05 AM MT:
// "more than 2 px is a fault").
// THE CAUSE: the files lay the head's seal and its title as one row whose BOXES have their middle on the plate's,
// and the price in the middle of the box between its rule and the pill's pad. A word's ink ends before its
// letters do (the last letter's own margin, and the spacing a browser counts after it), so the ink stands left.
// WHAT IS READ: every carried file of the six screens whose binders lay such a head (the two prompts show the
// screen they stand over) and of the buy prompt's price, in the four families at the three Text sizes, bound by
// its screen's binder as the page binds it and composed in its family's window. A piece is found by composing
// the file twice, the second time with that piece a step fainter. THE INK: where the painter sets it, asked of
// the painter's own sum for a word the composer marks (a one-line word set in the middle: the middle of its ink at
// the middle of its box, `inkColumn`); for any other word the letters' width (the widths' table) as the painter
// sets the word in its box, on a whole pixel, less its first and last letter's own margins (src/ui/face-ink.json)
// and the spacing after its last letter.
//  (1) THE HEAD: where the file's own boxes lay the seal and the title as one row on the plate's middle, the
//      row's ink (the seal's left end to the title's last ink) has its middle on the plate's.
//  (2) THE PRICE: the amount's ink has its middle in the middle of the room the plate's pictures leave it: from
//      the rule after the coin to the pill's inner rim at the right (src/ui/part-edges.json `flat_ends`).
//  (3) ONCE: the hands that set a row (src/ui/binders/g2/row-ink.ts), called again on what the binder bound, move
//      nothing.
// No word and no number of the game is typed.
import { beforeAll, describe, expect, it } from 'vitest';
import { each } from '../../../src/ui/bind';
import { layHead, layPrice } from '../../../src/ui/binders/g2/row-ink';
import { BINDERS } from '../../../src/ui/bound';
import type { Item } from '../../../src/ui/compose';
import type { LayoutElement } from '../../../src/ui/layouts';
import edges from '../../../src/ui/part-edges.json';
import { inkColumn, wordInk } from '../../../src/ui/strip-words';
import { composed, oneLineWidth, ready, right, WHOLE_PX, type Word } from '../warning-walk';
import { boundOf, carried, FAMILIES } from './g2-kit';
import type { Carried } from './g2-kit';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): the carried files of six screens are read, bound and composed three or four times each. A number of the test's patience, none of the game's. */
const ROW_MS = 600_000;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
/** The test's own mark on a piece: a step of faintness. */
const FAINT = 1 / 2;
const HALF = 2;
/** THE MARK across (the lead, Dec 6, 2026, 4:05 AM MT: "more than 2 px is a fault"): the canvas sets a word on a whole pixel; one pixel is given, as tests/ui/head-word-middle.test.ts gives it. */
const MARK_PX = WHOLE_PX;
/** Two middles of the file's own boxes are one within this of a unit (the files are laid in halves of a unit). */
const SAME = 1 / HALF;
/** The screens whose binders lay a head of a seal and a title on the head's plate: four of their own and the two prompts over them. */
const HEADS = ['world_map', 'store', 'stable', 'upgrades', 'buy_confirm', 'refund_confirm'] as const;
/** The screen of the price's pill. */
const PRICED = 'buy_confirm';
const [PLATE, SEAL, TITLE] = ['header plate', 'header seal', 'screen title'] as const;
const [PILL, RULE, AMOUNT] = ['price plate', 'price line', 'price amount'] as const;
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; face?: number[]; flat_ends?: [number, number] } | undefined> }).parts;

interface Read { place: string; family: string; off: number }
const heads: Read[] = [];
const prices: Read[] = [];
/** Files whose head is no such row as the file lays it (the title between Back and the wallet, a head with no seal), by screen: counted, not judged. */
const other = new Map<string, number>();
const lost: string[] = [];
/** Files where the hand that sets a row, called once more on what the binder bound, moved a thing again. */
const twice: string[] = [];

const inSight = (elements: LayoutElement[], name: string): LayoutElement | undefined => [...each(elements)].find((el) => el.name === name && el.hidden !== true && el.box !== undefined);
/** The drawn things of one piece: those that grow fainter when the piece does. */
function drawnOf(of: Carried, elements: LayoutElement[], plain: Item[], el: LayoutElement): Item[] {
  const was = el.opacity;
  el.opacity = (was ?? 1) * FAINT;
  let told: Item[];
  try { told = composed({ ...of.file, elements }); } finally { if (was === undefined) delete el.opacity; else el.opacity = was; }
  return told.length !== plain.length ? [] : plain.filter((item, n) => item.alpha > 0 && told[n]!.alpha !== item.alpha);
}
/**
 * The ink of a word on one line as the painter sets it in its box: [first, last], in the window's px; null where the face's ink is not told.
 * THE PAINTER IS ASKED (the lead's ruling of Dec 9, 2026, 1:24 AM MT, these lines lent to the third helper for row O2197): a word the
 * composer marks for its capitals, set in the middle, on one line, stands on the column of the painter's own exported sum (`inkColumn`,
 * src/ui/strip-words.ts), the middle of its INK at the middle of its box (the lead's ruling (A) of Dec 8, 10:46 PM MT). When the painter
 * calls that sum is copied here, once, from src/ui/paint.ts `wordSpot` (its lines `const caps = ...` and `const across = ...`): the test
 * cannot call `wordSpot` itself, which wants the line of the canvas the word is drawn in, and no canvas is in node. Any other word: its
 * letters in the box as it is aligned, on a whole pixel (`wordPlace` of the same file), as before.
 */
function inkOf(word: Word, el: LayoutElement): [number, number] | null {
  const ink = wordInk(word.text, word.sizePx, word.weight);
  if (ink === null) return null;
  const letters = oneLineWidth(word, el);
  const fit = Math.min(1, word.rect.width / letters);
  const spacing = (word.tracking ?? 0) * word.sizePx;
  if (word.caps === true && word.align === 'center' && word.lines === 1) {
    // `inkColumn` takes the letters with no room after the last one, and tells the canvas's column; the ink by the advance it reckons.
    const start = inkColumn(word.rect, ink, letters - spacing, fit);
    return [start + ink.left * fit, start + (letters - spacing + Math.min(0, ink.left + ink.right) - ink.right) * fit];
  }
  const wide = letters * fit;
  const start = Math.round(word.align === 'left' ? word.rect.x : word.align === 'right' ? right(word.rect) - wide : word.rect.x + (word.rect.width - wide) / HALF);
  return [start + ink.left * fit, start + wide - (spacing + ink.right) * fit];
}
const middle = (box: readonly number[]): number => box[0]! + box[2]! / HALF;

beforeAll(async () => {
  await ready();
  for (const screen of HEADS) {
    for (const of of carried(screen)) {
      const place = `${screen}/${of.name}`;
      const elements = boundOf(BINDERS[screen]!, screen, of);
      let plain: Item[] | null = null;
      // Called once more on a copy of what the binder bound, the hands move nothing: a row set by its ink is set.
      const again = structuredClone(elements);
      if (layHead(again, of.file).length + layPrice(again, of.file).length > 0) twice.push(place);
      const whole = (): Item[] => (plain ??= composed({ ...of.file, elements }));
      // (1) The head, where the file's own boxes lay the seal and the title as one row on the plate's middle.
      const [plate0, seal0, title0] = [PLATE, SEAL, TITLE].map((name) => inSight(of.file.elements, name));
      const row = plate0 !== undefined && seal0 !== undefined && title0 !== undefined && of.file.elements.includes(plate0) && of.file.elements.includes(seal0) && of.file.elements.includes(title0)
        && Math.abs((seal0.box![0]! + title0.box![0]! + title0.box![2]!) / HALF - middle(plate0.box!)) <= SAME;
      if (!row) other.set(screen, (other.get(screen) ?? 0) + 1);
      else {
        const [plate, seal, title] = [PLATE, SEAL, TITLE].map((name) => inSight(elements, name));
        const p = plate === undefined ? undefined : drawnOf(of, elements, whole(), plate).find((item) => item.kind !== 'text');
        const s = seal === undefined ? [] : drawnOf(of, elements, whole(), seal).filter((item) => item.kind !== 'text');
        const w = title === undefined ? undefined : drawnOf(of, elements, whole(), title).find((item): item is Word => item.kind === 'text');
        const ink = w === undefined ? null : inkOf(w, title!);
        if (p === undefined || s.length === 0 || ink === null) lost.push(`${place}: the head`);
        else heads.push({ place, family: of.family, off: (Math.min(ink[0], ...s.map((item) => item.rect.x)) + Math.max(ink[1], ...s.map((item) => right(item.rect)))) / HALF - (p.rect.x + p.rect.width / HALF) });
      }
      // (2) The price.
      if (screen !== PRICED) continue;
      const [pill, rule, amount] = [PILL, RULE, AMOUNT].map((name) => inSight(elements, name));
      if (pill === undefined || rule === undefined || amount === undefined) { lost.push(`${place}: the price`); continue; }
      const p = drawnOf(of, elements, whole(), pill).find((item) => item.kind !== 'text');
      const r = drawnOf(of, elements, whole(), rule).find((item) => item.kind !== 'text');
      const w = drawnOf(of, elements, whole(), amount).find((item): item is Word => item.kind === 'text');
      const ink = w === undefined ? null : inkOf(w, amount);
      const edge = pill.part === undefined ? undefined : EDGES[pill.part];
      const rim = edge?.flat_ends?.[1] ?? edge?.face?.[HALF];
      if (p === undefined || r === undefined || ink === null || edge === undefined || rim === undefined) { lost.push(`${place}: the price`); continue; }
      prices.push({ place, family: of.family, off: (ink[0] + ink[1]) / HALF - (right(r.rect) + right(p.rect) - (rim * p.rect.height) / edge.size[1]) / HALF });
    }
  }
}, ROW_MS);

const offOf = (reads: Read[]): string[] => reads.filter((read) => Math.abs(read.off) > MARK_PX).map((read) => `${read.place}: ${read.off.toFixed(2)} px`);
const most = (reads: Read[], family: string): number => Math.max(...reads.filter((read) => read.family === family).map((read) => Math.abs(read.off)));

describe('a picture and a word laid as one row on a plate stand on it by their ink (row O2069)', () => {
  it('every piece asked for is found as drawn: none is lost', () => {
    expect(lost.slice(0, SHOWN)).toEqual([]);
  }, ROW_MS);

  it('(1) the head: the seal and the title, laid by the file as one row on the middle of the head\'s plate, have the middle of their ink on it', () => {
    const off = offOf(heads);
    expect(off.length === 0 ? [] : [`${off.length} of ${heads.length}`, ...off.slice(0, SHOWN)]).toEqual([]);
    // Not empty: each screen of the list has such a head, in each family that lays one so, and a family that lays the title between Back and the wallet is counted apart.
    for (const screen of HEADS) expect(heads.some((read) => read.place.startsWith(`${screen}/`)), screen).toBe(true);
    const families = FAMILIES.filter((family) => heads.some((read) => read.family === family));
    expect(families.length).toBeGreaterThan(1);
    for (const family of families) expect(most(heads, family), family).toBeLessThanOrEqual(MARK_PX);
    expect([...other.values()].reduce((sum, n) => sum + n, 0)).toBeGreaterThan(0);
  }, ROW_MS);

  it('(3) once: the hands that set a row, called again on what a binder bound, move nothing', () => {
    expect(twice.slice(0, SHOWN)).toEqual([]);
    expect(heads.length + prices.length).toBeGreaterThan([].length);
  }, ROW_MS);

  it('(2) the price: the amount\'s ink has its middle in the middle of the room between the rule after its coin and the pill\'s inner rim', () => {
    const off = offOf(prices);
    expect(off.length === 0 ? [] : [`${off.length} of ${prices.length}`, ...off.slice(0, SHOWN)]).toEqual([]);
    for (const family of FAMILIES) {
      expect(prices.some((read) => read.family === family), family).toBe(true);
      expect(most(prices, family), family).toBeLessThanOrEqual(MARK_PX);
    }
  }, ROW_MS);
});
