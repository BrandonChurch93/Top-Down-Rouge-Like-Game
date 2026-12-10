// A NAME ON ITS PLATE, AS DRAWN: what tests/ui/lord-name-in-plate.test.ts (the carried files) and
// tests/app/lord-name-live.test.ts (the real loop) both read. No test file is imported by another (it would run
// twice), so the reading the two share stands here.
//
// The plate is the part src/ui/tail-plates.json `names` names; the name is the one word laid on it. Its ink is
// read as tests/ui/boss-name-wide.test.ts reads it: each line the composer tells, at the game's own widths
// (src/ui/own-words.ts), drawn about the word's middle at the share it is drawn at, less the bearings of its
// first and last letters (src/ui/strip-words.ts); the plate's inner rims are its ends less the flat ends of the
// part as cut (src/ui/part-edges.json `flat_ends`), at the plate's drawn height.
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { lineMeasure } from '../../src/ui/own-words';
import edges from '../../src/ui/part-edges.json';
import { wordInk } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import type { Rect } from '../../src/ui/window-rule';

const HALF = 2;
/** The name's plate, and the beginning of the parts of the bar it stands on. */
export const NAME_BARS = (tailPlates as unknown as { names: Record<string, string> }).names;
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; flat_ends?: [number, number] }> }).parts;

type Boxed = LayoutElement & { box: [number, number, number, number] };
type Word = Extract<Item, { kind: 'text' }>;
const right = (r: Rect): number => r.x + r.width;
const mid = (r: Rect): { x: number; y: number } => ({ x: r.x + r.width / HALF, y: r.y + r.height / HALF });
const on = (r: Rect, at: { x: number; y: number }): boolean => at.x >= r.x && at.x <= right(r) && at.y >= r.y && at.y <= r.y + r.height;
const boxed = (el: LayoutElement): el is Boxed => el.box !== undefined && el.hidden !== true;
const rectOf = (el: Boxed): Rect => ({ x: el.box[0], y: el.box[1], width: el.box[2], height: el.box[3] });

/** The name's plate of a carried file and the one word the file lays on it; null where the file lays no such plate, or not one word on it. */
export function nameOf(file: LayoutFile): { plate: Boxed; word: Boxed } | null {
  const at = file.elements.findIndex((el) => el.part !== undefined && NAME_BARS[el.part] !== undefined && boxed(el));
  if (at < 0) return null;
  const plate = file.elements[at]! as Boxed;
  const said = file.elements.slice(at + 1).filter((el): el is Boxed => boxed(el) && el.size !== undefined && el.text_key !== undefined && on(rectOf(plate), mid(rectOf(el))));
  return said.length === 1 ? { plate, word: said[0]! } : null;
}

export interface NameDrawn { name: string; lines: number; fit: number; unit: number; drawnPx: number; inkLeft: number; inkRight: number; rimLeft: number; rimRight: number; plate: Rect }

/** The name as a composed screen draws it on its plate; null where the screen draws no such plate or no word on it. `word` is the file's element of the name (its style, weight and tracking). */
export function nameDrawn(items: readonly Item[], word: LayoutElement): NameDrawn | null {
  const plateAt = items.findIndex((it) => it.kind !== 'text' && it.piece?.part !== undefined && NAME_BARS[it.piece.part] !== undefined);
  if (plateAt < 0) return null;
  const plate = items[plateAt]!;
  const now = items.find((it, n): it is Word => n > plateAt && it.kind === 'text' && on(plate.rect, mid(it.rect)));
  const measure = lineMeasure(word.style, (word as { weight?: number }).weight, word.tracking_em);
  const edge = EDGES[(plate as { piece: { part: string } }).piece.part];
  if (now === undefined || measure === null || edge?.flat_ends === undefined) return null;
  const fit = now.fit ?? 1;
  const told = now.told ?? [now.text];
  const scale = plate.rect.height / edge.size[1];
  const middle = mid(now.rect).x;
  const inks = told.map((line) => {
    const wide = measure(line, now.sizePx) * fit;
    const bearings = wordInk(line, now.sizePx * fit, now.weight) ?? { left: 0, right: 0 };
    return { left: middle - wide / HALF + bearings.left, right: middle + wide / HALF - bearings.right };
  });
  return {
    name: now.text, lines: told.length, fit, unit: now.unit ?? 1, drawnPx: now.sizePx * fit,
    inkLeft: Math.min(...inks.map((k) => k.left)), inkRight: Math.max(...inks.map((k) => k.right)),
    rimLeft: plate.rect.x + edge.flat_ends[0] * scale, rimRight: right(plate.rect) - edge.flat_ends[1] * scale, plate: plate.rect,
  };
}

/** The least room a drawn name keeps to an inner rim of its plate, in px; under 0 where a letter stands past a rim. */
export const clearOf = (n: NameDrawn): number => Math.min(n.inkLeft - n.rimLeft, n.rimRight - n.inkRight);
