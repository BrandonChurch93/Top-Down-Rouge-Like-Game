// The treatments of the styles as the painter lays a word in them (src/data/ui/styles.json `treatments`; the
// compose tool's page, compose.py l.1500 to 1511): a treatment with a `fill` is three copies of the word, one
// over another: the BASE under (its colour, shifted down `base_dy_em`, with a stroke `base_stroke_em` wide in
// all, half of it outside the letter, and a soft shadow `base_shadow`), the EDGE (its colour, shifted
// `edge_dy_em`), and the FILL on top, a ramp from the top of the line to its foot. Every number is the row's
// own, read by the treatment's name; none is typed. Lengths are in em, the word's own size. A row this file
// cannot read whole is no dress: the word is then drawn flat in its one colour, never half dressed.
// No Pixi: this file is plain data and sums.
import styles from '../data/ui/styles.json';
import { parsePaint, type Paint } from './compose';

/** A soft copy of the letters under them: `dx`, `dy` and `blur` in em. */
export interface Shadow { dx: number; dy: number; blur: number; color: Paint }
/** A colour of a ramp and where it stands, a share of the line's height from its top. */
export interface Stop { at: number; color: number }
/** The copies of a word in a treatment, lowest first: `base`, `edge`, and the ramp of the `fill` on top. Shifts and the stroke in em. */
export interface Dress {
  base: { color: Paint; dy: number; stroke: number; shadow: Shadow | null } | null;
  edge: { color: Paint; dy: number } | null;
  fill: Stop[];
  /** Each line of the word takes the whole ramp (compose.py l.951, RULINGS-5 L16 (a)); false only where the row writes `fill_per_line` false: one ramp down all the lines. */
  perLine: boolean;
}

const WHOLE = 100; // a share written with a percent sign
const EM = 'em';
const DOWN = '180deg'; // CSS: from the top to the foot
const isPlain = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

const PX = 'px';
/** A length of the styles in a unit: a bare 0, or a number with the unit's name. Null for any other unit. */
function lengthOf(word: string, unit: string): number | null {
  const n = Number(word.endsWith(unit) ? word.slice(0, -unit.length) : word);
  if (!Number.isFinite(n) || (!word.endsWith(unit) && n !== 0)) return null;
  return n;
}

function shadowIn(css: string, unit: string): Shadow | null {
  const colourAt = css.search(/#|rgba?\(/);
  if (colourAt < 0) return null;
  const color = parsePaint(css.slice(colourAt));
  const lengths = css.slice(0, colourAt).trim().split(/\s+/).map((word) => lengthOf(word, unit));
  const [dx, dy, blur] = lengths;
  if (color === null || lengths.length !== ['x', 'y', 'blur'].length || dx === null || dy === null || blur === null || dx === undefined || dy === undefined || blur === undefined || blur < 0) return null;
  return { dx, dy, blur, color };
}

/** `<x> <y> <blur> <colour>` as CSS writes a shadow, its lengths in em (a layered treatment's `base_shadow`: of the word's own size). */
export const shadowOf = (css: string): Shadow | null => shadowIn(css, EM);
/** The same with its lengths in px (a one-colour treatment's `shadow`): px of the layout, one layout unit each, not of the window. */
export const layoutShadowOf = (css: string): Shadow | null => shadowIn(css, PX);

/** The parts of a list CSS parts by commas, a comma inside brackets left alone. */
function partsOf(list: string): string[] {
  const out: string[] = [];
  let depth = 0, from = 0;
  for (let i = 0; i < list.length; i += 1) {
    if (list[i] === '(') depth += 1;
    else if (list[i] === ')') depth -= 1;
    else if (list[i] === ',' && depth === 0) { out.push(list.slice(from, i).trim()); from = i + 1; }
  }
  out.push(list.slice(from).trim());
  return out;
}

/**
 * `linear-gradient(180deg, <colour> [<share>%], ...)` as stops from the line's top to its foot. A stop with no
 * share stands as CSS places it: the first at the top, the last at the foot, the others evenly between their
 * neighbours that say one. Null for another direction, a colour that is not whole (a canvas ramp carries no
 * alpha), a share that falls back, or fewer than two stops.
 */
export function rampOf(css: string): Stop[] | null {
  const inner = /^linear-gradient\((.*)\)$/.exec(css.trim())?.[1];
  if (inner === undefined) return null;
  const [way, ...words] = partsOf(inner);
  if (way !== DOWN || words.length < 2) return null;
  const colours: number[] = [];
  const shares: (number | null)[] = [];
  for (const word of words) {
    const share = /\s(-?[0-9.]+)%$/.exec(word);
    const paint = parsePaint(share !== null ? word.slice(0, share.index) : word);
    if (paint === null || paint.alpha !== 1) return null;
    colours.push(paint.color);
    shares.push(share !== null ? Number(share[1]) / WHOLE : null);
  }
  shares[0] ??= 0;
  shares[shares.length - 1] ??= 1;
  for (let i = 1; i < shares.length - 1; i += 1) {
    if (shares[i] !== null) continue;
    let next = i + 1;
    while (shares[next] === null) next += 1;
    const before = shares[i - 1]!, after = shares[next]!;
    for (let k = i; k < next; k += 1) shares[k] = before + ((after - before) * (k - i + 1)) / (next - i + 1);
  }
  const stops = colours.map((color, i) => ({ at: shares[i]!, color }));
  for (let i = 0; i < stops.length; i += 1) if (!(stops[i]!.at >= 0 && stops[i]!.at <= 1) || (i > 0 && stops[i]!.at < stops[i - 1]!.at)) return null;
  return stops;
}

/** The dress a row of `treatments` gives, or null: a row with no `fill` (a word in one colour), or a row that cannot be read whole. */
export function dressOf(row: unknown): Dress | null {
  if (typeof row !== 'object' || row === null) return null;
  const t = row as Record<string, unknown>;
  if (typeof t.fill !== 'string') return null;
  const fill = rampOf(t.fill);
  if (fill === null) return null;
  let base: Dress['base'] = null;
  if (t.base !== undefined) {
    const color = typeof t.base === 'string' ? parsePaint(t.base) : null;
    const shadow = t.base_shadow === undefined ? null : typeof t.base_shadow === 'string' ? shadowOf(t.base_shadow) : null;
    if (color === null || (t.base_shadow !== undefined && shadow === null)) return null;
    if ((t.base_dy_em !== undefined && !isPlain(t.base_dy_em)) || (t.base_stroke_em !== undefined && !(isPlain(t.base_stroke_em) && t.base_stroke_em >= 0))) return null;
    // No shift and no stroke where the row writes none (compose.py l.1508 to 1509: the same).
    base = { color, dy: (t.base_dy_em as number | undefined) ?? 0, stroke: (t.base_stroke_em as number | undefined) ?? 0, shadow };
  }
  let edge: Dress['edge'] = null;
  if (t.edge !== undefined) {
    const color = typeof t.edge === 'string' ? parsePaint(t.edge) : null;
    if (color === null || (t.edge_dy_em !== undefined && !isPlain(t.edge_dy_em))) return null;
    edge = { color, dy: (t.edge_dy_em as number | undefined) ?? 0 };
  }
  if (t.fill_per_line !== undefined && typeof t.fill_per_line !== 'boolean') return null;
  return { base, edge, fill, perLine: t.fill_per_line !== false };
}

/**
 * A ramp laid again on each of a word's lines, as shares of all the lines together: every line begins in the
 * ramp's first colour and ends in its last, and the next begins anew (the page repeats the picture of the fill
 * down the block, one line high). One line, or none: the ramp as it is.
 */
export function rampDown(stops: readonly Stop[], lines: number): Stop[] {
  const first = stops[0];
  const last = stops[stops.length - 1];
  if (lines <= 1 || first === undefined || last === undefined) return [...stops];
  const out: Stop[] = [];
  for (let line = 0; line < lines; line += 1) {
    if (line > 0) out.push({ at: line / lines, color: first.color });
    for (const stop of stops) out.push({ at: (line + stop.at) / lines, color: stop.color });
    if (line < lines - 1) out.push({ at: (line + 1) / lines, color: last.color });
  }
  return out;
}

const rows = (styles as unknown as { treatments: Record<string, unknown> }).treatments;
const read = new Map<string, Dress | null>();

/** The dress of the treatment of that name in the styles, or null: no name, no such row, a word in one colour. */
export function treatmentDress(name: string | undefined): Dress | null {
  if (name === undefined || !Object.hasOwn(rows, name)) return null;
  if (!read.has(name)) read.set(name, dressOf(rows[name]));
  return read.get(name)!;
}

/**
 * The shadow of a word in a treatment of one colour (a row with no `fill` and a `shadow`; compose.py l.1513,
 * `text-shadow`), its lengths in layout units; null where the row has a fill, writes none, or one not readable.
 */
const shadows = new Map<string, Shadow | null>();
export function treatmentShadow(name: string | undefined): Shadow | null {
  if (name === undefined || !Object.hasOwn(rows, name)) return null;
  if (!shadows.has(name)) {
    const row = rows[name] as { fill?: unknown; shadow?: unknown } | undefined;
    shadows.set(name, row !== undefined && row.fill === undefined && typeof row.shadow === 'string' ? layoutShadowOf(row.shadow) : null);
  }
  return shadows.get(name)!;
}

/** The names of the styles' treatments, as written. */
export const TREATMENTS: readonly string[] = Object.keys(rows);
