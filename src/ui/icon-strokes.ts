// The icons the slicing record draws by strokes in the label's colour, no picture (the lead's mail of Dec 3,
// 2026, 9:21 AM MT, point 3, MEASURED by the kit's painter: icon.arrow and icon.plus, "two strokes in the label's
// colour", research/round7/compose/icons.json; the build's copy is src/data/ui/icons.json). The glyph is read
// from the data by the icon's name and never typed here. No Pixi: this file is plain data and sums.
import icons from '../data/ui/icons.json';
import type { Rect } from './window-rule';

/** The icons drawn by strokes. A picture of the same name in the kit's register comes first (src/ui/paint.ts). */
export const STROKED_ICONS: readonly string[] = ['icon.arrow', 'icon.plus'];

/**
 * The icons drawn as filled shapes in the label's colour, no line (a stepper's two arrows: the record's
 * compose.py l.1320 to l.1329 asks `icon.step_left` and `icon.step_right`; the data's glyphs of the two are
 * closed triangles with `stroke='none'`, which the record's `icon_html` fills with the icon's colour, l.924).
 * A picture of the same name in the kit's register comes first (src/ui/paint.ts).
 */
export const FILLED_ICONS: readonly string[] = ['icon.step_left', 'icon.step_right'];

/** What every icon's part begins with (research/round7/compose/SCHEMA.md section 5: `icon.<name>`). */
const ICON = 'icon.';
/** The side of the box a glyph is drawn in (icons.json `_note`: "SVG, 24 by 24"): the file's own measure, no number of the game. */
export const GLYPH_BOX = 24;

/** A run of points joined by straight lines, and how wide its line is, in the measure of its points. */
export interface Stroke { width: number; points: [number, number][] }

const ELEMENT = /<([a-zA-Z]+)\b([^<>]*?)\/>/g;
const ATTRIBUTE = /([a-zA-Z-]+)=(?:'([^']*)'|"([^"]*)")/g;
const STEP = /[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g;
const LINES = 'MmLlHhVv';

/**
 * The runs of one path as SVG words it in `d`, each `width` wide: moves and straight lines only (M, L, H, V,
 * absolute or relative; pairs after a move are lines, as SVG reads them). Null for any other path (a curve, an
 * arc, a close) and for words that are no path.
 */
export function runsOf(d: string, width: number): Stroke[] | null {
  const strokes: Stroke[] = [];
  const steps = d.match(STEP) ?? [];
  if (steps.join('').length !== d.replace(/[\s,]/g, '').length) return null;
  let at = 0;
  let x = 0;
  let y = 0;
  let command = '';
  let points: [number, number][] | null = null;
  const number = (): number => Number(steps[at++]);
  while (at < steps.length) {
    const step = steps[at]!;
    if (/^[a-zA-Z]$/.test(step)) {
      if (!LINES.includes(step)) return null;
      command = step;
      at += 1;
      if (at >= steps.length || /^[a-zA-Z]$/.test(steps[at]!)) return null;
    }
    if (command === '') return null;
    const relative = command === command.toLowerCase();
    const kind = command.toUpperCase();
    if (kind === 'H') x = (relative ? x : 0) + number();
    else if (kind === 'V') y = (relative ? y : 0) + number();
    else {
      if (at + 1 >= steps.length) return null;
      x = (relative ? x : 0) + number();
      y = (relative ? y : 0) + number();
    }
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    if (kind === 'M') {
      points = [[x, y]];
      strokes.push({ width, points });
      // The pairs that follow a move are lines to.
      command = relative ? 'l' : 'L';
    } else if (points === null) return null;
    else points.push([x, y]);
  }
  return strokes;
}

/** Strokes that can be drawn: one at the least, each of two points or more. */
const whole = (strokes: Stroke[]): Stroke[] | null => (strokes.length === 0 || strokes.some((stroke) => stroke.points.length < 2) ? null : strokes);

/**
 * The strokes of a glyph as the data words it (an SVG fragment): only `<path>` elements with `fill='none'` and a
 * `stroke-width`, whose `d` moves and draws straight lines (`runsOf`). Any other glyph (a filled shape, a
 * circle, a curve) gives null: it is not drawn by strokes.
 */
export function strokesOf(glyph: string): Stroke[] | null {
  const strokes: Stroke[] = [];
  let read = 0;
  for (const element of glyph.matchAll(ELEMENT)) {
    read += element[0].length;
    const attributes = new Map([...element[2]!.matchAll(ATTRIBUTE)].map((a) => [a[1]!, a[2] ?? a[3] ?? '']));
    const width = Number(attributes.get('stroke-width'));
    const d = attributes.get('d');
    if (element[1] !== 'path' || attributes.get('fill') !== 'none' || !(width > 0) || d === undefined) return null;
    const runs = runsOf(d, width);
    if (runs === null) return null;
    strokes.push(...runs);
  }
  return read !== glyph.trim().length ? null : whole(strokes);
}

/** A path that ends in its one close, and what stands before the close. */
const CLOSED = /^([^Zz]*)[Zz]\s*$/;
/** The fewest corners of a shape that holds an area. */
const CORNERS = 3;

/**
 * The shapes of a glyph as the data words it: only `<path>` elements with `stroke='none'` and a fill (none
 * named, which the record fills with the icon's colour), whose `d` is one run of moves and straight lines
 * ended by a close. Each shape is its corners in order, the close not repeated. Any other glyph (a stroke, a
 * curve, an open path, two runs in one path) gives null: it is not drawn as shapes.
 */
export function shapesOf(glyph: string): [number, number][][] | null {
  const shapes: [number, number][][] = [];
  let read = 0;
  for (const element of glyph.matchAll(ELEMENT)) {
    read += element[0].length;
    const attributes = new Map([...element[2]!.matchAll(ATTRIBUTE)].map((a) => [a[1]!, a[2] ?? a[3] ?? '']));
    const open = CLOSED.exec(attributes.get('d') ?? '');
    if (element[1] !== 'path' || attributes.get('stroke') !== 'none' || attributes.has('fill') || attributes.has('stroke-width') || open === null) return null;
    const runs = runsOf(open[1]!, 0);
    if (runs === null || runs.length !== 1 || runs[0]!.points.length < CORNERS) return null;
    shapes.push(runs[0]!.points);
  }
  return read !== glyph.trim().length || shapes.length === 0 ? null : shapes;
}

/**
 * The shapes of an icon drawn as filled shapes, on the canvas: the glyph's box laid as large as the icon's box
 * holds, centred. Null for any other icon, in a box of no size, and where the glyph is no closed shapes.
 */
export function iconShapes(part: string, rect: Rect): [number, number][][] | null {
  if (!FILLED_ICONS.includes(part) || rect.width <= 0 || rect.height <= 0) return null;
  const glyph = glyphOf(part);
  const shapes = glyph === undefined ? null : shapesOf(glyph);
  if (shapes === null) return null;
  return laidIn(shapes.map((points) => ({ width: 0, points })), [GLYPH_BOX, GLYPH_BOX], rect).map((stroke) => stroke.points);
}

/** Strokes in a box of their own measure, laid as large as a box of the canvas holds, centred, the lines' widths at the same scale. */
function laidIn(strokes: readonly Stroke[], [boxW, boxH]: readonly [number, number], rect: Rect): Stroke[] {
  const scale = Math.min(rect.width / boxW, rect.height / boxH);
  const x = rect.x + (rect.width - boxW * scale) / 2;
  const y = rect.y + (rect.height - boxH * scale) / 2;
  return strokes.map((stroke) => ({ width: stroke.width * scale, points: stroke.points.map(([px, py]): [number, number] => [x + px * scale, y + py * scale]) }));
}

/** The strokes of a register's row of kind glyph (src/ui/kit-register.ts `Glyph`), in the row's own box; null where a stroke is no run of straight lines. */
export function glyphRuns(row: { strokes: readonly { d: string; width: number }[] }): Stroke[] | null {
  const strokes: Stroke[] = [];
  for (const stroke of row.strokes) {
    const runs = stroke.width > 0 ? runsOf(stroke.d, stroke.width) : null;
    if (runs === null) return null;
    strokes.push(...runs);
  }
  return whole(strokes);
}

/**
 * The strokes of an icon the register draws by code (a row of kind glyph), on the canvas: the row's `box` laid
 * as large as the icon's box holds, centred, the lines' widths at the same scale. Null where the box of the
 * canvas is empty or the row's strokes are no runs of straight lines.
 */
export function glyphStrokes(row: { box: readonly [number, number]; strokes: readonly { d: string; width: number }[] }, rect: Rect): Stroke[] | null {
  if (rect.width <= 0 || rect.height <= 0 || !(row.box[0] > 0) || !(row.box[1] > 0)) return null;
  const strokes = glyphRuns(row);
  return strokes === null ? null : laidIn(strokes, row.box, rect);
}

const GLYPHS: Record<string, string> = icons.glyphs;
const ALIASES: Record<string, string> = icons.aliases;

/** The glyph of an icon's part in the data, by its name or the name its alias gives; undefined where the data has none. */
export function glyphOf(part: string): string | undefined {
  if (!part.startsWith(ICON)) return undefined;
  const name = part.slice(ICON.length);
  const to = Object.hasOwn(ALIASES, name) ? ALIASES[name]! : name;
  return Object.hasOwn(GLYPHS, to) ? GLYPHS[to] : undefined;
}

/**
 * The strokes of an icon drawn by strokes, on the canvas: the glyph's box laid as large as the icon's box holds,
 * centred, the lines' widths at the same scale. Null for any other icon, and where the glyph is no strokes.
 */
export function iconStrokes(part: string, rect: Rect): Stroke[] | null {
  if (!STROKED_ICONS.includes(part) || rect.width <= 0 || rect.height <= 0) return null;
  const glyph = glyphOf(part);
  const strokes = glyph === undefined ? null : strokesOf(glyph);
  if (strokes === null) return null;
  return laidIn(strokes, [GLYPH_BOX, GLYPH_BOX], rect);
}
