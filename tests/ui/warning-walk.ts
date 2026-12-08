// What the tests of the boss warning's banner share (tests/ui/warning-names.test.ts, tests/ui/warning-plate.test.ts):
// every fight's name of every land, a carried file as the app composes it, the lines a word is drawn on and the
// box of those lines as the painter lays them. No word and no number of the game is typed.
// HOW A WORD IS JUDGED: the composer's own items (src/ui/compose.ts), the painter's own word of how a word's lines
// are made (src/ui/paint.ts `layingOf`), the widths of the game's own table (src/ui/own-words.ts), and the
// painter's rule of fitting, written again here in `blockOf` (Node has no canvas to lay a word on): a word is
// made smaller until its widest line is as wide as its room, and stands in the middle of its room.
import { levels } from '../../src/data/index';
import { buildData, levelId } from '../../src/sim/contract/index';
import type { State } from '../../src/sim/contract/index';
import { fightName, kindKey } from '../../src/ui/binders/boss_warning';
import { compose, type ComposeOptions, type Item } from '../../src/ui/compose';
import { COMMITTED, wellOf, type Piece } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { linesFallen } from '../../src/ui/line-break';
import { lineMeasure, widths } from '../../src/ui/own-words';
import rules from '../../src/data/ui/rules.json';
import { designBox, layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

/** What two drawn places may differ by, in px: a word is laid on whole pixels. */
export const WHOLE_PX = 1;
type Paint = typeof import('../../src/ui/paint');
let layingOf: Paint['layingOf'];

export type Word = Item & { kind: 'text' };
export const right = (r: Rect): number => r.x + r.width;
export const bottom = (r: Rect): number => r.y + r.height;
export const within = (inner: Rect, outer: Rect): boolean => inner.x >= outer.x - WHOLE_PX && inner.y >= outer.y - WHOLE_PX && right(inner) <= right(outer) + WHOLE_PX && bottom(inner) <= bottom(outer) + WHOLE_PX;
export const meets = (a: Rect, b: Rect): boolean => a.x < right(b) && b.x < right(a) && a.y < bottom(b) && b.y < bottom(a);
/** What two line boxes that only touch may share, in px: a sum's rounding, far under a pixel. */
export const TOUCH_PX = 0.01;
export const meetsBy = (a: Rect, b: Rect): boolean => Math.min(right(a), right(b)) - Math.max(a.x, b.x) > TOUCH_PX && Math.min(bottom(a), bottom(b)) - Math.max(a.y, b.y) > TOUCH_PX;
export const holds = (outer: Rect, inner: Rect): boolean => { const x = inner.x + inner.width / 2; const y = inner.y + inner.height / 2; return x >= outer.x && x <= right(outer) && y >= outer.y && y <= bottom(outer); };

/** The lines a word is drawn on: the lines it is told, the lines the page breaks it in where the page wraps it, else its one line. */
export function linesOf(item: Word, el: LayoutElement, file: LayoutFile): string[] {
  const laying = layingOf(item);
  if (laying.wrap) return linesFallen(el, file, item.text) ?? [item.text];
  return laying.drawn.split('\n');
}

/** The box of a word's lines as the painter lays them: made smaller to its room's width (and, on many lines, its height), in the middle of its room. */
export function blockOf(item: Word, el: LayoutElement, lines: readonly string[]): { rect: Rect; fit: number } {
  const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
  if (measure === null) throw new Error(`no measure of the style ${el.style}`);
  const widest = Math.max(...lines.map((line) => measure(line, item.sizePx)));
  const line = item.sizePx * Math.max(item.lineHeight, 1);
  const tall = line * lines.length;
  const fit = Math.min(1, item.rect.width > 0 && widest > 0 ? item.rect.width / widest : 1, item.lines > 1 && item.rect.height > 0 ? Math.max(item.rect.height, item.sizePx * item.lines) / tall : 1);
  const width = widest * fit;
  const height = tall * fit;
  const x = item.align === 'left' ? item.rect.x : item.align === 'right' ? right(item.rect) - width : item.rect.x + (item.rect.width - width) / 2;
  const y = item.valign === 'top' ? item.rect.y : item.valign === 'bottom' ? bottom(item.rect) - height : item.rect.y + (item.rect.height - height) / 2;
  return { rect: { x, y, width, height }, fit };
}

/** Every fight of every level of every land: its shown name in capitals and its kind word's key, each pair once, with a level and a fight of it. */
export interface Named { name: string; kind: string; level: State['meta']['start']['level']; fight: number }
export function everyName(): { names: Named[]; lands: number; fights: number } {
  const data = buildData();
  const names = new Map<string, Named>();
  let fights = 0;
  for (const land of levels) {
    for (const row of land.levels) {
      const id = levelId({ land: land.number, level: row.level });
      data.level(id).fights.forEach((fight, index) => {
        fights += 1;
        const name = fightName(fight, land.number).toUpperCase();
        const kind = kindKey(fight);
        if (!names.has(`${name}\n${kind}`)) names.set(`${name}\n${kind}`, { name, kind, level: id, fight: index });
      });
    }
  }
  return { names: [...names.values()], lands: levels.length, fights };
}

/** The widths' table and the painter's word of a word's lines: awaited once before a test judges. */
export async function ready(): Promise<void> {
  await widths();
  // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  layingOf = (await import('../../src/ui/paint')).layingOf;
}

/** A carried file as the app composes it in its family's own window, over the field. */
export function composed(file: LayoutFile, rooms?: ComposeOptions['rooms']): Item[] {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), {
    overScene: true, words, nameOf, deviceScale: win.deviceScale,
    cut: (part: string): boolean => COMMITTED.parts[part] !== undefined,
    well: (piece: Piece, rect: Rect): Rect => wellOf(COMMITTED, piece, rect),
    ...(rooms !== undefined ? { rooms } : {}),
  }).items;
}

/** The box of each line of a word as the painter lays it: its own width at the block's share, placed as the word is aligned, one under another. */
export function lineBoxes(item: Word, el: LayoutElement, lines: readonly string[]): Rect[] {
  const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
  if (measure === null) throw new Error(`no measure of the style ${el.style}`);
  const block = blockOf(item, el, lines);
  const tall = block.rect.height / lines.length;
  return lines.map((line, i) => {
    const width = measure(line, item.sizePx) * block.fit;
    const x = item.align === 'left' ? block.rect.x : item.align === 'right' ? right(block.rect) - width : block.rect.x + (block.rect.width - width) / 2;
    return { x, y: block.rect.y + i * tall, width, height: tall };
  });
}

/** The width of a word on one line at its full size, in px. */
export function oneLineWidth(item: Word, el: LayoutElement): number {
  const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
  if (measure === null) throw new Error(`no measure of the style ${el.style}`);
  return measure(item.text, item.sizePx);
}

/**
 * THE ROOM of a plate that grows with its name, in the file's units (the planner's module
 * research/round7/compose/screens/boss_warning.py `room`): its width about the window's middle, inside the design
 * box, clear by the shape's least gap (src/data/ui/rules.json `gap_min`) of every piece of the file's top row pinned
 * to a side of the window that stands in the rows the plate takes at its tallest (`tall`, the file's units).
 */
export function roomAbout(file: LayoutFile, plate: LayoutElement, tall: number): number {
  const family = file.shape as Family;
  const wide = referenceSize(family).width;
  const design = designBox(family);
  const gap = (rules.shapes as unknown as Record<Family, { gap_min: number }>)[family].gap_min;
  const [, top] = plate.box as [number, number, number, number];
  let reach = Math.max(design.x, wide - design.x - design.width);
  for (const el of file.elements) {
    if (el === plate || el.box === undefined || el.pin === undefined || el.pin === plate.pin) continue;
    const [x, y, w, h] = el.box as [number, number, number, number];
    if (y >= top + tall || y + h <= top) continue;
    const from = el.pin.includes('left') ? x + w : el.pin.includes('right') ? wide - x : 0;
    if (from > 0) reach = Math.max(reach, from + gap);
  }
  return wide - (reach + reach);
}

/** The clear room between two boxes, in px: nothing where they meet. */
export function apart(a: Rect, b: Rect): number {
  const dx = Math.max(0, a.x - right(b), b.x - right(a));
  const dy = Math.max(0, a.y - bottom(b), b.y - bottom(a));
  return Math.hypot(dx, dy);
}
