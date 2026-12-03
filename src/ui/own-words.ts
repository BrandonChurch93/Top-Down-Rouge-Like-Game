// Own words: a text that shows one entry's own value, in a pane filled anew when the entry changes, takes the
// lines of its own words, and the pane scrolls (game-plan/GAME-PLAN-text.md l.34: "a row or card grows in
// height ... never smaller type, an ellipsis, an overlap"; research/round7/compose/look/codex_bestiary/RULES.md
// l.65, rule 19; codex_armoury/RULES.md l.57, l.68; LEAD-RULINGS.md LR507; the manager's mail BUILD-22, Dec 3,
// 2026, 3:39 AM MT, point 4, his ruling). A layout file holds the room of the body it was composed for; a
// binder that lays another body's words calls `growOwnWords` on the pane, and the boxes take the height those
// words need: what stands under a box moves down by what it grew, what holds it grows with it, and the pane
// (a `clip: "y"` box, src/ui/compose.ts) scrolls by its rows' new end.
//
// The measure is the plan's own (research/round7/compose/dk/measure.py: size_at, _breaks, _wrap_ends), with the
// widths of the plan's faces made by HarfBuzz: src/ui/face-widths.json, written by tests/ui/fit/face-widths.py
// alone and never edited by hand (the lead, Dec 3, 2026, 4:42 AM MT; the path named by G, 4:46 AM MT); the fit
// test reads the same file. The constants are the lint's own, each with its line; none is a number of the game.
// Only the widths are taken: the table's proof (strings of the text the tool proved itself on) stays out of the built game.
import { faces as table } from './face-widths.json';
import styles from '../data/ui/styles.json';
import type { LayoutElement, LayoutFile } from './layouts';
import { sizeAt } from './text-size';
import { nameOf, words } from './words';

interface StyleRow { font: string; weight: number; tracking_em?: number }
interface Face { adv: Record<string, number>; pair: Record<string, number> }
const styleRows = (styles as unknown as { styles: Record<string, StyleRow | undefined> }).styles;
const faces = table as unknown as Record<string, Record<string, Record<string, Face | undefined> | undefined> | undefined>;

/** dk/measure.py l.1497: the line height where the element names none. */
const LINE_HEIGHT = 1.2;
/** dk/measure.py l.54, l.60 (_over): the browser lays out in 64ths of a px, and a line one 64th over still stays. */
const SUB = 64;
/** The composed boxes stand on halves of a unit of the layout: a box of words is its lines' height, up to the next half. */
const HALF = 2;
/** Less than this of a unit is the same place (the files write three decimals at the most). */
const HAIR = 1e-3;
const WJ = '\u2060';
const NBSP = '\u00a0';
const [X, Y, W, H] = [0, 1, 2, 3] as const;

function faceOf(style: string | undefined): { face: Face; tracking: number } | null {
  const row = style === undefined ? undefined : styleRows[style];
  if (row === undefined) return null;
  const tracking = row.tracking_em ?? 0;
  const face = faces[row.font]?.[String(row.weight)]?.[tracking !== 0 ? 'tracked' : 'plain'];
  return face === undefined ? null : { face, tracking };
}

const clean = (text: string): string => text.replace(/[ \t\r\n\f]+/g, ' ').replace(/^ +| +$/g, '');
const over = (w: number, room: number): boolean => Math.ceil(w * SUB - 1e-6) > Math.floor(room * SUB + 1e-6) + 1;
const isDigit = (c: string): boolean => c >= '0' && c <= '9';
const isAlnum = (c: string): boolean => /[\p{L}\p{N}]/u.test(c);

/** dk/measure.py _w: the width of one line in the layout's units; `hangs` when a space that hangs follows it. */
function lineWidth(line: string, face: Face, tracking: number, size: number, hangs: boolean): number {
  const chars = [...line];
  let em = 0;
  chars.forEach((c, i) => {
    em += face.adv[c] ?? 0;
    const next = i + 1 < chars.length ? chars[i + 1]! : hangs ? ' ' : null;
    if (next !== null) em += face.pair[c + next] ?? 0;
  });
  return (em + (chars.length - chars.filter((c) => c === WJ).length) * tracking) * size;
}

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

/** dk/measure.py _wrap_ends: how many lines a browser makes of the words in a room; null where the style or its face is not known. */
export function lineCount(text: string, style: string | undefined, size: number, room: number): number | null {
  const known = faceOf(style);
  if (known === null) return null;
  const t = clean(text);
  if (t === '') return 1;
  const stops = [...breaks(t), t.length];
  let count = 0;
  let start = 0;
  while (start < t.length) {
    let end = -1;
    for (const e of stops) {
      if (e <= start) continue;
      const line = t.slice(start, e).replace(/ +$/, '');
      const wide = over(lineWidth(line, known.face, known.tracking, size, line.length < e - start), room);
      if (end < 0 || !wide) end = e;
      if (wide) break;
    }
    count += 1;
    start = end;
  }
  return count;
}

/** The words an element shows, as the screen is composed (src/ui/compose.ts): its own text, else its text key filled with its blanks, else the shown name of its item. */
export const saidBy = (el: LayoutElement): string =>
  el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : '';

export interface Need { lines: number; height: number }

/**
 * The lines an element's own words take in its box's width at the file's Text size, and the height of a box of
 * those lines: the lines' height (the size times the element's line height, the lint's 1.2 where it names
 * none), up to the next half unit, as the composed boxes stand. Null where the element has no box, no size, or
 * a style the table of widths does not hold.
 */
export function needOf(el: LayoutElement, file: Pick<LayoutFile, 'shape' | 'text_scale'>, said: string = saidBy(el)): Need | null {
  if (el.box === undefined || el.size === undefined) return null;
  const size = sizeAt(el, file);
  const lines = lineCount(said, el.style, size, el.box[W]!);
  if (lines === null) return null;
  const tall = lines * size * (el.line_height ?? LINE_HEIGHT);
  return { lines, height: Math.ceil(tall * HALF - HAIR) / HALF };
}

interface Placed { el: LayoutElement; top: number; left: number }
const isPane = (el: LayoutElement): boolean => el.clip === 'y';

/**
 * Every element under a pane with its place in the pane's own units: the pane's children at their boxes, each
 * child's children inside it. A pane inside the pane is one box of it: its rows are its own.
 */
function* placed(els: LayoutElement[], top: number, left: number): Generator<Placed> {
  for (const el of els) {
    if (el.box === undefined) continue;
    yield { el, top: top + el.box[Y]!, left: left + el.box[X]! };
    if (!isPane(el)) yield* placed(el.children ?? [], top + el.box[Y]!, left + el.box[X]!);
  }
}

/**
 * Open (or close) `by` units of room at the line `at` of a pane: what begins at the line or under it moves, and
 * what lies across the line and holds one of `held` (a panel behind the words, a plate about them, the words'
 * own box) grows; what lies across the line beside them (a picture in another column) stays as it is.
 */
function open(pane: LayoutElement, at: number, by: number, held: { left: number; right: number }[]): void {
  const walk = (els: LayoutElement[], top: number, left: number): void => {
    for (const el of els) {
      if (el.box === undefined) continue;
      const [y, x] = [top + el.box[Y]!, left + el.box[X]!];
      if (y >= at - HAIR) { el.box = el.box.map((n, i) => (i === Y ? n + by : n)); continue; }
      const across = y + el.box[H]! >= at - HAIR;
      const holds = held.some((h) => x <= h.left + HAIR && x + el.box![W]! >= h.right - HAIR);
      // What lies whole over the line, or across it beside the words, stays as it is with all it holds.
      if (!across || !holds) continue;
      el.box = el.box.map((n, i) => (i === H ? n + by : n));
      if (!isPane(el)) walk(el.children ?? [], y, x);
    }
  };
  walk(pane.children ?? [], 0, 0);
}

/** The panes of a file: every box that scrolls its rows (`clip: "y"`, src/ui/compose.ts). */
export function panesOf(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (els: LayoutElement[]): void => { for (const el of els) { if (isPane(el)) out.push(el); walk(el.children ?? []); } };
  walk(elements);
  return out;
}

/** What the own words of a file's panes need as the file stands: taken before a binder lays another entry's words, and handed to `growOwnWords` after. */
export type Composed = Map<LayoutElement, Need>;
export function ownNeeds(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, own: (el: LayoutElement) => boolean): Composed {
  const out: Composed = new Map();
  for (const pane of panesOf(elements)) for (const { el } of placed(pane.children ?? [], 0, 0)) {
    const need = own(el) ? needOf(el, file) : null;
    if (need !== null) out.set(el, need);
  }
  return out;
}

export interface Grown { name: string; lines: number; from: number; to: number }

/**
 * Give every text of the file's panes that `own` names the height of its own words. Texts whose boxes end on
 * one line (two plates side by side) are one row and take the row's tallest. A row the file composed with room
 * to spare (a plate held at a least height, whatever its words) keeps that room and only grows; a row composed
 * to its words grows or closes to the new words. The rows are opened from the pane's foot up, so a row's line
 * stands where the file wrote it when its turn comes. `composed` is `ownNeeds` of the file before the new words
 * were laid; without it every row only grows. Returns what changed, for a test.
 */
export function growOwnWords(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, own: (el: LayoutElement) => boolean, composed?: Composed): Grown[] {
  const out: Grown[] = [];
  for (const pane of panesOf(elements)) {
    const rows = new Map<number, { at: number; by: number; spare: number; held: { left: number; right: number }[]; texts: { el: LayoutElement; need: Need }[] }>();
    for (const p of placed(pane.children ?? [], 0, 0)) {
      if (p.el.hidden === true || !own(p.el)) continue;
      const need = needOf(p.el, file);
      if (need === null) continue;
      const tall = p.el.box![H]!;
      const at = p.top + tall;
      const key = Math.round(at * HALF);
      const row = rows.get(key) ?? { at, by: -Infinity, spare: Infinity, held: [], texts: [] };
      row.by = Math.max(row.by, need.height - tall);
      row.spare = Math.min(row.spare, composed?.has(p.el) === true ? tall - composed.get(p.el)!.height : Infinity);
      row.held.push({ left: p.left, right: p.left + p.el.box![W]! });
      row.texts.push({ el: p.el, need });
      rows.set(key, row);
    }
    for (const row of [...rows.values()].sort((a, b) => b.at - a.at)) {
      const by = row.spare > HAIR ? Math.max(0, row.by) : row.by;
      for (const { el, need } of row.texts) {
        if (need.lines > (el.lines ?? 1)) el.lines = need.lines;
        if (Math.abs(by) >= HAIR) out.push({ name: el.name, lines: need.lines, from: el.box![H]!, to: el.box![H]! + by });
      }
      if (Math.abs(by) >= HAIR) open(pane, row.at, by, row.held);
    }
  }
  return out;
}
