// THE LINES OF A ROW, TAKEN TOGETHER, STAND IN THE MIDDLE OF THE ROW'S PAINTED FACE, UP AND DOWN (the lead's order
// of Dec 9, 2026, 6:47 AM MT, on the measures of the words' judge, tests/ui/words-middle.mjs: the two lines of the
// weapon revealed on Defeat and Victory 14 to 19 px LOW on the upright phone; the name, the partner's line and the
// rank of a row of the Pause's build 3 px HIGH there; the title of an achievement over its one line of text in the
// Outfitter's foot 6 to 18 px HIGH. THE RULE: the lead's of Dec 7, 2026, 1:00 PM MT, "every word judged on a
// container stands with the middle of its capitals body within 2 px of the middle of the painted face of its
// container, up and down"; of a plate's lines together the body is the first line's capitals' top to the last
// line's baseline, src/ui/strip-words.ts `plateGroups`).
// THE FAULT: the carried files give each line of a row a box of the lines it MAY take (three for a name, two for
// a sentence) and lay the boxes one under the other from the row's top pad. Words that take fewer lines stand in
// the middle of the room of more, each for itself: so the lines taken together stand off the row's middle by half
// of what the rooms are taller than the words, down where the first room is the tall one, up where the last is.
// THE CURE, at the bind, in the file's own units: the lines of the row (and what rides with them: a row of pips
// beside a word) move together, the room between them as the file lays it, so that the body of their capitals
// has its middle on the middle of the row's PAINTED FACE: the rims of the row's picture told by
// ../../frame-faces.json (the one table of the frames' faces, made from the pictures by tests/ui/frame-faces.py)
// at the scale the frame is laid at (src/ui/kit-register.ts `lay`), as `layStack` of ./row-ink.ts reads its foot.
// WHERE A WORD'S CAPITALS STAND IN ITS BOX is the composer's and the painter's own sum (src/ui/strip-words.ts
// `capsOnPlates`, `inkRow`, `baseUnder`; src/ui/paint.ts `wordSpot`, `wordPlace`, `lineBox`): a word drawn on ONE
// line that names no place in its box has the middle of its capitals at the middle of the box; a block of more
// lines that names none has the middle of its ink there, its first baseline on a whole unit; a word that names
// its place (top, foot) stands by its lines from there, each baseline under the line's top by the face's own
// measure (src/ui/face-ink.json). The lines a word takes are the breaker's (src/ui/line-break.ts `linesTold`), as
// the composer tells them to the painter.
// THE BODY, PICK (the order names the fault and the rule, not the step): of the lines together the judge reads the
// body "from its first capitals to its last line, as read", and what it reads of the first line is the top of its
// ink: the stems of its small letters, which stand over the capitals by what face-ink.json tells (`ascent` over
// `caps`). So the body here runs from the first line's `ascent` to the last line's baseline: the cure is measured
// by that judge. A first line of capitals and stemless letters alone is told that much too tall: under one px
// at the sizes of these rows.
// THE LAST LINE, PICK: where two words stand side by side on the last line at two sizes (a label and the figure
// beside it, each by its own capitals in a room of one height), their baselines part by some px. The judge takes
// for the body's foot the baseline of the words whose INK reaches the foot of all the ink (within the rule's own
// measure): a label with a tail under its line is that word, the larger figure beside it is not. So here: of
// each word the foot of its ink is its last baseline and under it the deepest tail of the letters of its last
// line (face-ink.json `tails`, `hangs`); the body's foot is the lowest baseline of the words whose ink ends
// within the rule's measure of the lowest ink.
// THE STEP, PICK: the group moves by whole HALVES of a unit, as the carried files are laid; by whole units where a
// word of it stands by its lines, for the painter stands such a baseline on a whole unit (src/ui/paint.ts
// `wordPlace`) and a half would part the lines by one. So the group ends within a quarter of a unit of the
// middle, or half of one; a group that stands so already is not touched.
// Left as laid, nothing moved: a frame the table does not tell or that is not laid by its picture, a word whose
// size, style, lines or capitals no table tells, a word with a padding or a picture of its own, a word that takes
// more lines than its element gives it; and every row before the table of widths has come (the app lays the
// screen again when it has: src/ui/own-words.ts `widthsOwed`). The numbers here are the layout tool's own.
import styles from '../../../data/ui/styles.json';
import { iconWidth } from '../../beside';
import { iconPart } from '../../compose';
import ink from '../../face-ink.json';
import faces from '../../frame-faces.json';
import edges from '../../part-edges.json';
import { COMMITTED, lay } from '../../kit-register';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { LINE_HEIGHT, saidBy, wordWidth } from '../../own-words';
import { baseUnder, capsOf } from '../../strip-words';
import { sizeAt } from '../../text-size';
import { referenceSize } from '../../window-rule';
import type { Family } from '../../window-rule';

type Room = Pick<LayoutFile, 'shape' | 'text_scale'>;
const [Y, W, H] = [1, 2, 3] as const;
const HALF = 2;
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
/** The file's own unit: a box is told in it, and a frame laid in a box of it tells its scale in it. */
const UNIT = 1;
/** The carried files are laid in halves of a unit. */
const GRAIN = UNIT / HALF;
/** One line: a word drawn on it and set in the middle of its box stands by its capitals. */
const ONE_LINE = 1;
/** The rule's own measure: "within 2 px of the middle" (the lead, Dec 7, 2026, 1:00 PM MT); the judge takes ink within it for one foot. */
const RULE_PX = 2;

const STYLES = (styles as unknown as { styles: Record<string, { weight?: number } | undefined> }).styles;
const FACES = (faces as unknown as { parts: Record<string, { top: number; foot: number } | undefined> }).parts;
/** Of a part's picture: its size and the rows of its lit flat face in from its top and from its foot, in the picture's own pixels (../../part-edges.json, made by tests/ui/fit/part-edges.py). */
const FLAT = (edges as unknown as { parts: Record<string, { size: [number, number]; flat?: [number, number] } | undefined> }).parts;
const LINE = ink as unknown as { rise: number; fall: number; weights: Record<string, { ascent: number; caps: number; tails?: Record<string, number>; hangs?: Record<string, number> } | undefined> };
/** How far under its line the ink of `said` reaches, in ems: the deepest tail of its letters. */
const tailOf = (face: { tails?: Record<string, number>; hangs?: Record<string, number> }, said: string): number => Math.max(0, ...[...said].map((letter) => face.tails?.[letter] ?? face.hangs?.[letter] ?? 0));

/** Where the letters of a word's lines stand, down from where its box is told from: the top of the first line's ink, the last line's baseline and the foot of the last line's ink; `lined`: the word stands by its lines, not by its capitals. */
export interface Body { top: number; base: number; foot: number; lined: boolean }

/**
 * The lines the page draws of a word (row O2521). The breaker is asked of EVERY word, also of one whose element
 * has one line: at a Text size over the first the composer asks it of every word that grows and the painter
 * draws the lines it is told (src/ui/line-break.ts `linesTold`), so a word of one line in a room too narrow for
 * it stands on two. Where the breaker tells nothing of a word of one line (the composer does not wrap it), the
 * word as said is its line; of a word of more lines, nothing is told, as before.
 */
function linesOf(el: LayoutElement, file: Room, said: string, given: number, taken?: number): string[] | null {
  const told = linesTold(el, file, said, taken);
  return told === null && given === ONE_LINE ? [said] : told;
}

/**
 * The body of a word as the painter sets the word in its box, in the units of the box. `origin`: where the nought
 * of the box's units stands in the window, down from its top (`topIn`): the painter stands a baseline on a whole
 * unit of the WINDOW (src/ui/paint.ts `wordPlace`), and a row that begins on a half unit has its lines half a
 * unit off where they would stand counted from the row. Null where the body cannot be told (see the head of this
 * file).
 */
export function bodyOf(el: LayoutElement, file: Room, origin: number = 0): Body | null {
  const row = el.style === undefined ? undefined : STYLES[el.style];
  if (el.box === undefined || el.size === undefined || row === undefined || el.pad !== undefined || el.icon !== undefined || el.part !== undefined) return null;
  const said = saidBy(el);
  const size = sizeAt(el, file);
  const weight = (el as { weight?: number }).weight ?? row.weight ?? 0;
  const caps = capsOf(size, weight);
  const face = LINE.weights[String(weight)];
  const given = el.lines ?? ONE_LINE;
  // The table of widths has not come, or the word says nothing: nothing is measured.
  if (caps === null || face === undefined || said === '' || wordWidth(el, file, said) === null) return null;
  const told = linesOf(el, file, said, given);
  if (told === null || told.length === 0 || told.length > given) return null;
  const [top, tall] = [el.box[Y]!, el.box[H]!];
  const stems = face.ascent * size;
  const tail = tailOf(face, told[told.length - ONE_LINE]!) * size;
  if (told.length === ONE_LINE && el.valign !== 'top' && el.valign !== 'bottom') {
    const base = top + tall / HALF + caps / HALF;
    return { top: base - stems, base, foot: base + tail, lined: false };
  }
  const line = size * Math.max(el.line_height ?? LINE_HEIGHT, UNIT);
  const all = line * told.length;
  const more = all - line;
  if (el.valign !== 'top' && el.valign !== 'bottom') {
    // A block of lines in the middle of its box, on a thing: the composer moves its box so that the middle of its
    // ink, the first capitals' rows and the one over them down to the last baseline, stands on the middle of the
    // box (src/ui/strip-words.ts `capsOnPlates`: "a block of lines stands by the top of its first capitals and its
    // last baseline"); the painter then stands the first baseline on a whole unit.
    const px = referenceSize(file.shape as Family).pxPerPt;
    const rows = (Math.round(caps * px) + UNIT) / px;
    const base = Math.round((origin + top + tall / HALF + rows / HALF - more / HALF) / UNIT) * UNIT - origin;
    return { top: base - stems, base: base + more, foot: base + more + tail, lined: true };
  }
  // A word that names its place in its box stands by its lines (the painter's sum, `lineBox`, `wordPlace`): from
  // the box's top or its foot, the first baseline under the line's top by what the face keeps, then on a whole unit.
  const first = el.valign === 'top' ? top : top + tall - all;
  const base = Math.round((origin + first + baseUnder(line, { rise: Math.round(LINE.rise * size), fall: Math.round(LINE.fall * size), unit: UNIT })) / UNIT) * UNIT - origin;
  return { top: base - stems, base: base + more, foot: base + more + tail, lined: true };
}

/**
 * Where the top of `el` stands in the window, in the file's units: its own top under the tops of all the boxes it
 * stands in, each told from the box that holds it (src/ui/compose.ts lays an element's children from its own
 * corner). Null where `el` is not of `elements` or has no box.
 */
export function topIn(elements: readonly LayoutElement[], el: LayoutElement, from: number = 0): number | null {
  for (const one of elements) {
    const top = from + (one.box?.[Y] ?? 0);
    if (one === el) return one.box === undefined ? null : top;
    const under = topIn(one.children ?? [], el, top);
    if (under !== null) return under;
  }
  return null;
}

/**
 * THE LINES TOGETHER: `group`, the words of a row and what rides with them, move up or down by one step, so that
 * the body of the words (the highest top to the last line's baseline, see THE LAST LINE) has its middle on the middle
 * of the painted face of `row`, the frame they stand on. `from`: where the row's top stands in the units the
 * group's boxes are told in: nought for the row's own children, the row's own top for what is laid after it
 * beside it. `origin`: where the nought of the group's boxes stands in the window (`topIn` of the row for its own
 * children). Returns how far the group moved, in the file's units: nought where it stands so already or cannot
 * be told.
 */
export function layLines(row: LayoutElement, group: readonly LayoutElement[], file: Room, from: number = 0, origin: number = 0): number {
  const face = row.part === undefined ? undefined : FACES[row.part];
  if (face === undefined || row.hidden === true || row.box === undefined) return 0;
  const piece = { part: row.part!, pt: UNIT, ...(row.state === undefined ? {} : { state: row.state }), ...(row.slice_pt === undefined ? {} : { slice_pt: row.slice_pt }) };
  const laid = lay(COMMITTED, piece, { x: 0, y: 0, width: row.box[W]!, height: row.box[H]! });
  if (laid.kind !== 'slices') return 0;
  const seen = group.filter((el) => el.hidden !== true && el.box !== undefined);
  const words = seen.filter((el) => el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined);
  const bodies = words.map((el) => bodyOf(el, file, origin));
  if (words.length === 0 || bodies.some((body) => body === null)) return 0;
  const told = bodies as Body[];
  const on = from + (face.top * laid.scale + row.box[H]! - face.foot * laid.scale) / HALF;
  const near = RULE_PX / referenceSize(file.shape as Family).pxPerPt;
  const lowest = Math.max(...told.map((body) => body.foot));
  const line = Math.max(...told.filter((body) => lowest - body.foot <= near).map((body) => body.base));
  const stands = (Math.min(...told.map((body) => body.top)) + line) / HALF;
  const grain = told.some((body) => body.lined) ? UNIT : GRAIN;
  const by = Math.round((on - stands) / grain) * grain;
  if (Math.abs(by) < HAIR) return 0;
  for (const el of seen) el.box = el.box!.map((n, i) => (i === Y ? n + by : n));
  return by;
}

/**
 * The body of a word that stands BY ITS LINES in its box, with or without a picture beside it, as the painter
 * sets a word the composer gives no mark of its capitals (src/ui/paint.ts `lineBox`, `wordPlace`; beside a
 * picture `beside` and ../../beside.ts `groupOf`): its lines in the middle of the box up and down (or from the top
 * or the foot it names), each baseline under its line's top by the face's own measure; the first baseline on a
 * whole unit of the window, beside a picture on a whole pixel. Null where the body cannot be told (as `bodyOf`),
 * a picture over its word, and a picture whose height or gap its file does not tell.
 */
export function linedBody(el: LayoutElement, file: Room, origin: number = 0): Body | null {
  const row = el.style === undefined ? undefined : STYLES[el.style];
  if (el.box === undefined || el.size === undefined || row === undefined || el.pad !== undefined || el.part !== undefined || (el.icon !== undefined && el.icon_side === 'top')) return null;
  const said = saidBy(el);
  const size = sizeAt(el, file);
  const face = LINE.weights[String((el as { weight?: number }).weight ?? row.weight ?? 0)];
  const given = el.lines ?? ONE_LINE;
  if (face === undefined || said === '' || wordWidth(el, file, said) === null) return null;
  // Beside a picture the breaker is told what the picture and its gap take of the word's room (src/ui/compose.ts, `taken`): of a picture whose height or gap the file does not tell, nothing is read.
  const taken = el.icon === undefined ? undefined : el.icon_h === undefined || el.gap === undefined ? null : iconWidth(COMMITTED, { part: iconPart(el.icon), pt: UNIT }, el.icon_h) + el.gap;
  if (taken === null) return null;
  const told = linesOf(el, file, said, given, taken);
  if (told === null || told.length === 0 || told.length > given) return null;
  const [top, tall] = [el.box[Y]!, el.box[H]!];
  const line = size * Math.max(el.line_height ?? LINE_HEIGHT, UNIT);
  const all = line * told.length;
  const first = el.valign === 'top' ? top : el.valign === 'bottom' ? top + tall - all : top + (tall - all) / HALF;
  const grain = el.icon === undefined ? UNIT : UNIT / referenceSize(file.shape as Family).pxPerPt;
  const base = Math.round((origin + first + baseUnder(line, { rise: Math.round(LINE.rise * size), fall: Math.round(LINE.fall * size), unit: UNIT })) / grain) * grain - origin;
  const last = base + all - line;
  return { top: base - face.ascent * size, base: last, foot: last + tailOf(face, told[told.length - ONE_LINE]!) * size, lined: true };
}

/**
 * THE WORDS OF A PLATE OF CELLS TOGETHER (the Pause's plate of the ride so far: four labels, each over its
 * figure; the lead's row of Dec 9, 2026, 10:08 AM MT, s2l (3): the words 6 to 9 px HIGH on the built page on
 * the upright phone at Text 125 and on the computer and the iPad at Text 150). THE FAULT: the composer lays the
 * cells of such a plate as one block in the middle of its face where every label takes one line and every figure
 * stands inside the face (src/ui/strip-words.ts, "THE CELLS OF A STAT'S PLATE"), and leaves them as the file
 * lays them where a label takes two lines or a figure would not: there each word stands by its lines in its box,
 * the boxes in the plate's middle, and a line's box keeps more room under its baseline than over its letters.
 * THE CURE, at the bind: `words`, every label and figure of the plate, move together by WHOLE units so that the
 * body of them all (the top of the first ink to the baseline of the words whose ink reaches the foot of all the
 * ink, as `layLines` reads it), each word read as it stands by its lines (`linedBody`), has its middle on the
 * middle of the plate's lit flat face (../../part-edges.json `flat`, at the scale the picture is laid at up and
 * down: the face the words' judge reads a plate by). WHOLE UNITS: the painter stands a baseline on a whole unit,
 * and the composer's own block (where it lays one) counts from the boxes in whole units, so it ends where it
 * ended before: nothing it lays moves by this. The rules between the cells are no words and stay.
 * No word leaves the plate: the move stops where a box would. Returns how far they moved, in the file's units.
 */
export function layCells(plate: LayoutElement, words: readonly LayoutElement[], file: Room, origin: number = 0): number {
  const face = plate.part === undefined ? undefined : FLAT[plate.part];
  if (face === undefined || face.flat === undefined || plate.hidden === true || plate.box === undefined) return 0;
  const seen = words.filter((el) => el.hidden !== true && el.box !== undefined);
  const bodies = seen.map((el) => linedBody(el, file, origin));
  if (seen.length === 0 || bodies.some((body) => body === null)) return 0;
  const told = bodies as Body[];
  const [high, scale] = [plate.box[H]!, plate.box[H]! / face.size[Y]];
  const [flatTop, flatFoot] = face.flat;
  const on = (flatTop * scale + high - flatFoot * scale) / HALF;
  const near = RULE_PX / referenceSize(file.shape as Family).pxPerPt;
  const lowest = Math.max(...told.map((body) => body.foot));
  const line = Math.max(...told.filter((body) => lowest - body.foot <= near).map((body) => body.base));
  const stands = (Math.min(...told.map((body) => body.top)) + line) / HALF;
  const [up, down] = [Math.min(...seen.map((el) => el.box![Y]!)), high - Math.max(...seen.map((el) => el.box![Y]! + el.box![H]!))];
  const by = Math.max(-Math.max(Math.floor(up / UNIT) * UNIT, 0), Math.min(Math.max(Math.floor(down / UNIT) * UNIT, 0), Math.round((on - stands) / UNIT) * UNIT));
  if (Math.abs(by) < HAIR) return 0;
  for (const el of seen) el.box = el.box!.map((n, i) => (i === Y ? n + by : n));
  return by;
}
