// THE LINES OF A ROW, TAKEN TOGETHER, AS THE PAINTER SETS THEM: a reader for the tests of this folder (no test of
// its own). THE RULE: the lead's of Dec 7, 2026, 1:00 PM MT, "every word judged on a container stands with the
// middle of its capitals body within 2 px of the middle of the painted face of its container, up and down"; of a
// row's lines together the words' judge (tests/ui/words-middle.mjs; the lead's order of Dec 9, 2026, 6:47 AM MT)
// reads the body "from its first capitals to its last line, as read": from the top of the first line's ink, the
// stems of its small letters (src/ui/face-ink.json `ascent`), to the last line's baseline. So it is read here.
// THE LAST LINE: THE LINE OF A ROW IS THE LOWEST LINE OF ALL ITS WORDS, whichever word's ink ends lowest (the
// judge since row O2349, tests/ui/words-middle.mjs `line`: "a tail or a comma under the line is not counted"). Of
// words side by side on the last line at two sizes (a label with a tail under its line and the larger figure
// beside it) the lower baseline is the row's, not that of the word whose ink ends lowest. Before, this reader took
// the judge's older reading, and a row of the Pause's build at Text 125 stood 3 px low in a ride by the judge and
// 0.9 by this reader (row O2487, floor reader 9's find; lent by the second screens' helper for that one cure).
// HOW THE CAPITALS ARE READ (Node has no canvas): as tests/ui/binders/upgrades-stack.test.ts reads them: the
// composer's own item and the painter's own sums of where a word's canvas is put (src/ui/paint.ts `lineBox`,
// `wordPlace`; src/ui/strip-words.ts `inkRow` for a word the composer marks for its capitals), the lines the
// composer tells and the capitals of the face (src/ui/face-ink.json). The drawn pixels are read on the built page
// by the words' judge.
// THE FACE: the row's picture is laid in nine slices at the scale src/ui/kit-register.ts `lay` gives; how many
// rows of the picture are its rims is told by src/ui/frame-faces.json, the one table of the frames' faces.
// No word and no number of the game is typed here.
import { groupOf, iconWidth } from '../../../src/ui/beside';
import type { Item } from '../../../src/ui/compose';
import ink from '../../../src/ui/face-ink.json';
import faces from '../../../src/ui/frame-faces.json';
import edges from '../../../src/ui/part-edges.json';
import { COMMITTED, lay } from '../../../src/ui/kit-register';
import { capsOf, inkRow } from '../../../src/ui/strip-words';
import type { Rect } from '../../../src/ui/window-rule';

/** The row's plate, as the kit names it (public/assets/ui/kit/register.json). */
export const ROW_PLATE = 'plate.row';
/** The rule's own measure: "within 2 px of the middle" (the lead, Dec 7, 2026, 1:00 PM MT). */
export const RULE_PX = 2;
const NONE = [].length;
const ONE = [ROW_PLATE].length;
const HALF = 2;
/** What a sum of the composer's lengths may add, in px: far under a pixel. */
const HAIR_PX = 0.01;
/** The row of the table for the row's picture: how many rows in from the picture's top and from its foot its face begins. */
const FACE = (faces as unknown as { parts: Record<string, { top: number; foot: number } | undefined> }).parts[ROW_PLATE];
const LINE = ink as unknown as { rise: number; fall: number; weights: Record<string, { ascent: number; tails?: Record<string, number>; hangs?: Record<string, number> } | undefined> };

type Word = Item & { kind: 'text' };
export type Paint = typeof import('../../../src/ui/paint');
const bottom = (r: Rect): number => r.y + r.height;
const right = (r: Rect): number => r.x + r.width;
const within = (inner: Rect, outer: Rect): boolean => inner.x >= outer.x - HAIR_PX && inner.y >= outer.y - HAIR_PX && right(inner) <= right(outer) + HAIR_PX && bottom(inner) <= bottom(outer) + HAIR_PX;
const isRow = (item: Item): boolean => item.kind === 'rect' && item.piece?.part === ROW_PLATE;

/** The painter's module, loaded as a test may load it: PixiJS reads the browser's name when it is loaded, and node has none (tests/ui/warning-walk.ts `ready`). */
export async function painter(): Promise<Paint> {
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  return import('../../../src/ui/paint');
}

/**
 * The rows of the top of a word's first line (its stems) and of its last line's baseline as the painter draws them, in px.
 * Null where it is not read here: a word with a picture of its own (but `beside`: then it is read as the painter
 * sets a word beside its picture, src/ui/paint.ts `beside`: by its capitals where the composer marks it, else its
 * lines in the middle of its box by src/ui/beside.ts `groupOf`, on a whole pixel), a word set by its ink, a word
 * on more lines than one that the composer tells no lines of, a face no table holds.
 */
function bodyOf(paint: Paint, item: Word, beside: boolean = false): { top: number; base: number; foot: number } | null {
  const caps = capsOf(item.sizePx, item.weight);
  const face = LINE.weights[String(item.weight)];
  const stems = face?.ascent;
  const lines = item.told?.length ?? ONE;
  if (caps === null || stems === undefined || item.unit === undefined || (item.icon !== undefined && !beside) || item.ink === true || (item.lines > ONE && item.told === undefined && item.icon === undefined)) return null;
  const fit = lines === ONE ? item.fit ?? ONE : ONE;
  const line = Math.max(ONE, item.sizePx * Math.max(item.lineHeight, ONE));
  const points = item.sizePx / item.unit;
  // The canvas of the model has its baseline on its first row: only where the canvas is put is asked.
  const box = paint.lineBox(line, lines, { ascent: NONE, content: line }, { rise: Math.round(LINE.rise * points), fall: Math.round(LINE.fall * points), unit: item.unit });
  const row = box.top + (box.base ?? NONE);
  const set = item.icon === undefined ? null : groupOf(item.rect, { width: iconWidth(COMMITTED, item.icon.piece, item.icon.h), height: item.icon.h, gap: item.icon.gap, side: item.icon.side }, { width: NONE, height: box.height * fit }, item.align, item.valign);
  const y = lines === ONE && item.caps === true ? inkRow(item.rect, caps, row, fit) - (item.lift ?? NONE) : set !== null ? Math.round(set.words.y - box.top * fit) : paint.wordPlace(item.rect, item.align, item.valign, NONE, box, fit).y;
  const first = y + Math.round(row) * fit;
  const base = first + (lines - ONE) * line * fit;
  const last = item.told === undefined ? item.text : item.told[item.told.length - ONE] ?? item.text;
  const tail = Math.max(NONE, ...[...last].map((letter) => face?.tails?.[letter] ?? face?.hangs?.[letter] ?? NONE));
  return { top: first - stems * item.sizePx * fit, base, foot: base + tail * item.sizePx * fit };
}

/** A row plate with what it carries: the words on it as they say; how far the middle of their body, taken together, stands off the middle of the plate's painted face (`off`, px; under nought is high; null where a word of it is not read); and how far that body passes the face, over its top or under its foot (`out`, px; nought or less where it stands on the face). */
export interface RowRead { texts: string[]; off: number | null; out: number | null; rect: Rect }

/** Every row plate of a composed screen that carries words: what is drawn after the plate and inside it, up to the next row plate. Null where the table tells no face of the row's picture or a row is not laid by its picture. */
export function rowsRead(paint: Paint, items: readonly Item[]): RowRead[] | null {
  const out: RowRead[] = [];
  for (const [at, plate] of items.entries()) {
    if (!isRow(plate) || plate.kind !== 'rect' || plate.piece === undefined) continue;
    const laid = lay(COMMITTED, plate.piece, plate.rect);
    if (laid.kind !== 'slices' || FACE === undefined) return null;
    const end = items.findIndex((item, i) => i > at && isRow(item));
    const words = items.slice(at + ONE, end < NONE ? undefined : end).filter((item): item is Word => item.kind === 'text' && within(item.rect, plate.rect));
    if (words.length === NONE) continue;
    const bodies = words.map((word) => bodyOf(paint, word));
    const [faceTop, faceFoot] = [plate.rect.y + FACE.top * laid.scale, plate.rect.y + plate.rect.height - FACE.foot * laid.scale];
    const read = bodies.every((body) => body !== null) ? { top: Math.min(...bodies.map((body) => body!.top)), base: Math.max(...bodies.map((body) => body!.base)) } : null;
    out.push({ texts: words.map((word) => word.text), off: read === null ? null : (read.top + read.base) / HALF - (faceTop + faceFoot) / HALF, out: read === null ? null : Math.max(faceTop - read.top, read.base - faceFoot), rect: plate.rect });
  }
  return out;
}

/** The rows of a part's lit flat face in from its picture's top and from its foot, and the picture's height (src/ui/part-edges.json, the table the words' judge reads a plate's face from). */
const FLAT = (edges as unknown as { parts: Record<string, { size: [number, number]; flat?: [number, number] } | undefined> }).parts;

/**
 * Every plate of the part `part` of a composed screen with the words it carries, TAKEN TOGETHER: what is drawn
 * after the plate and inside it, up to the next plate of the part. `off`: how far the middle of their body (the
 * top of the first ink to the lowest line of all the words, see THE LAST LINE) stands off the
 * middle of the plate's lit flat face, as the words' judge reads a plate (tests/ui/words-middle.mjs: the box's
 * middle moved by half of what the face's two rims differ, at the scale the picture is laid at up and down), px;
 * under nought is high; null where a word of it is not read. Null where the table tells no flat face of the part.
 */
export function platesRead(paint: Paint, items: readonly Item[], part: string): RowRead[] | null {
  const face = FLAT[part];
  if (face === undefined || face.flat === undefined) return null;
  const isPlate = (item: Item): boolean => item.kind === 'rect' && item.piece?.part === part;
  const out: RowRead[] = [];
  for (const [at, plate] of items.entries()) {
    if (!isPlate(plate)) continue;
    const end = items.findIndex((item, i) => i > at && isPlate(item));
    const words = items.slice(at + ONE, end < NONE ? undefined : end).filter((item): item is Word => item.kind === 'text' && within(item.rect, plate.rect));
    if (words.length === NONE) continue;
    const bodies = words.map((word) => bodyOf(paint, word, true));
    const scale = plate.rect.height / face.size[ONE];
    const [faceTop, faceFoot] = [plate.rect.y + face.flat[NONE] * scale, plate.rect.y + plate.rect.height - face.flat[ONE] * scale];
    const read = bodies.every((body) => body !== null) ? { top: Math.min(...bodies.map((body) => body!.top)), base: Math.max(...bodies.map((body) => body!.base)) } : null;
    out.push({ texts: words.map((word) => word.text), off: read === null ? null : (read.top + read.base) / HALF - (faceTop + faceFoot) / HALF, out: read === null ? null : Math.max(faceTop - read.top, read.base - faceFoot), rect: plate.rect });
  }
  return out;
}
