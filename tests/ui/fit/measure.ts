// The fit of a word in its room, judged as the plan's own lint judges it (research/round7/compose/dk/measure.py,
// fit_layout and its judge(), l.1463-1541), with the widths of the plan's own typefaces (src/ui/face-widths.json, made
// by face-widths.py from the font files with HarfBuzz; its sums equal HarfBuzz's whole lines, see its "proof").
// What is the lint's and what is not:
//   the room      the box, less the pad each side, less the icon and the gap beside it: the lint's rule. An icon's
//                 width is its height (the lint's own reading of an icon parts.json does not hold; the composer's
//                 parts.json is not in src/data/).
//   the size      the element's size, grown by the Text size where the word grows, never by more than
//                 rules.json text_grow_max: the lint's size_at.
//   the lines     the lint lets a growing word one line more at 125% and 150%.
//   the breaking  NOT the lint's. The lint breaks a sentence by the plan's rules of sentences and of a last word
//                 left alone (broken, _lay: some 500 lines); here a text is broken as a browser breaks it and no
//                 more (dk/measure.py _breaks, _wrap_ends), which gives the fewest lines. So a text that fits
//                 only by a break the plan's rules forbid passes here: the check of record stays the plan's.
// The constants below are the lint's own, each with its line; none is a number of the game.
import { composeDefault } from '../../../src/data/index';
import rules from '../../../src/data/ui/rules.json';
import styles from '../../../src/data/ui/styles.json';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import widths from '../../../src/ui/face-widths.json';

interface StyleRow { font: string; weight: number; tracking_em?: number; scales?: boolean }
interface Face { adv: Record<string, number>; pair: Record<string, number> }
const styleRows = (styles as unknown as { styles: Record<string, StyleRow> }).styles;
const faces = (widths as unknown as { faces: Record<string, Record<string, Record<string, Face>>> }).faces;
const rule = rules as unknown as {
  label_inset_pt: number;
  tab_label_inset_pt: number;
  text_scales: number[];
  text_grow_max: Record<string, number[]>;
  shapes: Record<string, { scale?: number; tab_label?: { size: number; min: number }; tab_label_inset?: number }>;
};

/** dk/measure.py l.1413: the roles whose label keeps the inset each side on a plate. */
const PAD_ROLES = ['primary', 'secondary', 'tab', 'small', 'chip', 'field'];
/** dk/measure.py l.1433: an overflow under this is not a miss. */
const TOL = 0.05;
/** dk/measure.py l.1506, l.1510: the half unit of height a line may stand over. */
const HEIGHT_SLACK = 0.5;
/** dk/measure.py l.1493: the gap beside an icon where the element names none. */
const ICON_GAP = 8;
/** dk/measure.py l.1492: the share of the box's height an icon takes where the element names none. */
const ICON_SHARE = 0.5;
/** dk/measure.py l.1497: the line height where the element names none; the data's own, by name (work/OWED.md O654). */
const LINE_HEIGHT = composeDefault('line_height');
/** dk/measure.py l.54, l.60 (_over): the browser lays out in 64ths of a px, and a line one 64th over still stays. */
const SUB = 64;
const WJ = '\u2060';
const NBSP = '\u00a0';

function faceOf(style: string): { face: Face; tracking: number; row: StyleRow } {
  const row = styleRows[style];
  if (row === undefined) throw new Error(`The style "${style}" is not in src/data/ui/styles.json.`);
  const tracking = row.tracking_em ?? 0;
  const face = faces[row.font]?.[String(row.weight)]?.[tracking !== 0 ? 'tracked' : 'plain'];
  if (face === undefined) throw new Error(`src/ui/face-widths.json holds no widths for "${row.font}" at ${row.weight}${tracking !== 0 ? ', letter spaced' : ''}: run tests/ui/fit/face-widths.py.`);
  return { face, tracking, row };
}

/** The characters of a text the table of widths does not hold. */
export function unknownChars(text: string, style: string): string[] {
  const { face } = faceOf(style);
  return [...new Set([...clean(text)].filter((c) => !(c in face.adv)))];
}

/** dk/measure.py _clean. */
export const clean = (text: string): string => text.replace(/[ \t\r\n\f]+/g, ' ').replace(/^ +| +$/g, '');

/** The width of one line in the layout's units (dk/measure.py _w): `hangs` when a space that hangs follows it. */
export function lineWidth(line: string, style: string, size: number, hangs = false): number {
  const { face, tracking } = faceOf(style);
  const chars = [...line];
  let em = 0;
  chars.forEach((c, i) => {
    em += face.adv[c] ?? 0;
    const next = i + 1 < chars.length ? chars[i + 1]! : hangs ? ' ' : null;
    if (next !== null) em += face.pair[c + next] ?? 0;
  });
  const joiners = chars.filter((c) => c === WJ).length;
  return (em + (chars.length - joiners) * tracking) * size;
}

const over = (w: number, room: number): boolean => Math.ceil(w * SUB - 1e-6) > Math.floor(room * SUB + 1e-6) + 1;
const isDigit = (c: string): boolean => c >= '0' && c <= '9';
const isAlnum = (c: string): boolean => /[\p{L}\p{N}]/u.test(c);

/** dk/measure.py _breaks: where a line may end (before t[i]). */
function breaks(t: string): number[] {
  const out: number[] = [];
  for (let i = 1; i < t.length; i++) {
    const a = t[i - 1]!, b = t[i]!;
    if (b === ' ' || a === NBSP) continue;
    if (a === WJ || b === WJ) continue;
    if (a === ' ') out.push(i);
    else if (a === '-' && !(isDigit(b) && (i < 2 || t[i - 2] === ' ' || t[i - 2] === NBSP))) out.push(i);
    else if (b === NBSP && a === '\u2014') continue;
    else if (a === '\u2013' || a === '\u2014' || b === '\u2014') out.push(i);
    else if (a === '?' && isAlnum(b)) out.push(i);
  }
  return out;
}

/** dk/measure.py _wrap_ends: the lines a browser makes of the words in a room, and each line's width. */
export function wrap(text: string, style: string, size: number, room: number): { line: string; width: number }[] {
  const t = clean(text);
  if (t === '') return [{ line: '', width: 0 }];
  const out: { line: string; width: number }[] = [];
  const stops = [...breaks(t), t.length];
  let start = 0;
  while (start < t.length) {
    let best: { end: number; line: string; width: number } | null = null;
    for (const e of stops) {
      if (e <= start) continue;
      const line = t.slice(start, e).replace(/ +$/, '');
      const width = lineWidth(line, style, size, line.length < e - start);
      if (best === null || !over(width, room)) best = { end: e, line, width };
      if (over(width, room)) break;
    }
    out.push({ line: best!.line, width: best!.width });
    start = best!.end;
  }
  return out;
}

/** dk/measure.py scales and size_at: whether the word grows with the Text size, and the size it is drawn at. */
export function growsWith(el: LayoutElement): boolean {
  if (el.scales !== undefined) return el.scales;
  const row = styleRows[el.style ?? ''];
  if (row?.scales === undefined) throw new Error(`"${el.name}" does not say whether it grows, and its style "${el.style}" does not either.`);
  return row.scales;
}
export function sizeAt(el: LayoutElement, shape: string, textScale: number): number {
  const size = el.size!;
  const first = rule.text_scales[0]!;
  if (textScale === first || !growsWith(el)) return size;
  const at = rule.text_scales.indexOf(textScale);
  const cap = rule.text_grow_max[shape]?.[at - 1];
  if (cap === undefined) throw new Error(`rules.json text_grow_max names no cap for ${shape} at Text size ${textScale}.`);
  return size * (textScale - first) <= cap ? size * textScale : size + cap;
}

export interface Judged { words: string; size: number; roomW: number; roomH: number; widest: number; used: number; allowed: number; overX: number; overY: number; fits: boolean }

/** dk/measure.py fit_layout judge(): the words in the element's own box at the file's Text size. */
export function judge(el: LayoutElement, file: Pick<LayoutFile, 'shape' | 'text_scale'>, words: string): Judged {
  const own = el as LayoutElement & { pad?: number | number[]; gap?: number; icon_side?: string };
  const [, , w, h] = el.box as [number, number, number, number];
  const shape = rule.shapes[file.shape];
  const pad = own.pad ?? (el.role !== undefined && PAD_ROLES.includes(el.role) && el.part !== undefined ? rule.label_inset_pt : el.role === 'stepper' ? h : 0);
  let [left, right] = typeof pad === 'number' ? [pad, pad] : (pad as [number, number]);
  if (el.role === 'tab' && el.part !== undefined) {
    // dk/measure.py _tab_rule: the shape's own inset, else the rule's times the shape's scale.
    const inset = shape?.tab_label_inset ?? rule.tab_label_inset_pt * (shape?.scale ?? 1);
    left = Math.max(left, inset);
    right = Math.max(right, inset);
  }
  let roomW = w - left - right;
  let roomH = h;
  if (el.icon !== undefined) {
    const iconH = el.icon_h ?? h * ICON_SHARE;
    if (own.icon_side === 'top') roomH -= iconH + (own.gap ?? ICON_GAP);
    else roomW -= iconH + (own.gap ?? ICON_GAP);
  }
  const first = rule.text_scales[0]!;
  const grows = growsWith(el);
  const size = sizeAt(el, file.shape, file.text_scale);
  const lineH = size * (el.line_height ?? LINE_HEIGHT);
  const lines = el.lines ?? 1;
  const larger = file.text_scale > first && grows;
  const allowed = lines + (larger ? 1 : 0);
  let used = 1;
  let widest: number;
  let overY: number;
  if (lines > 1 || larger) {
    const laid = wrap(words, el.style!, size, roomW);
    used = laid.length;
    widest = Math.max(...laid.map((l) => l.width));
    overY = used * lineH - Math.min(roomH, allowed * lineH) - HEIGHT_SLACK;
  } else {
    widest = lineWidth(clean(words), el.style!, size);
    overY = lineH - roomH - HEIGHT_SLACK;
  }
  const overX = widest - roomW;
  return { words, size, roomW, roomH, widest, used, allowed, overX, overY, fits: !(overX > TOL || overY > TOL || used > allowed) };
}
