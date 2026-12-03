// The icons the slicing record draws by strokes in the label's colour, no picture (the lead's mail of Dec 3,
// 2026, 9:21 AM MT, point 3, MEASURED by the kit's painter: icon.arrow and icon.plus, "two strokes in the label's
// colour", research/round7/compose/icons.json; the build's copy is src/data/ui/icons.json). The glyph is read
// from the data by the icon's name and never typed here. No Pixi: this file is plain data and sums.
import icons from '../data/ui/icons.json';
import type { Rect } from './window-rule';

/** The icons drawn by strokes. A picture of the same name in the kit's register comes first (src/ui/paint.ts). */
export const STROKED_ICONS: readonly string[] = ['icon.arrow', 'icon.plus'];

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
 * The strokes of a glyph as the data words it (an SVG fragment): only `<path>` elements with `fill='none'` and a
 * `stroke-width`, whose `d` moves and draws straight lines (M, L, H, V, absolute or relative; pairs after a move
 * are lines, as SVG reads them). Any other glyph (a filled shape, a circle, a curve) gives null: it is not
 * drawn by strokes.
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
  }
  if (read !== glyph.trim().length || strokes.length === 0 || strokes.some((stroke) => stroke.points.length < 2)) return null;
  return strokes;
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
  const scale = Math.min(rect.width, rect.height) / GLYPH_BOX;
  const x = rect.x + (rect.width - GLYPH_BOX * scale) / 2;
  const y = rect.y + (rect.height - GLYPH_BOX * scale) / 2;
  return strokes.map((stroke) => ({ width: stroke.width * scale, points: stroke.points.map(([px, py]): [number, number] => [x + px * scale, y + py * scale]) }));
}
