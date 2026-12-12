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
// The table is its own chunk of the built game (src/ui/face-table.ts), asked for at the first measure: until it
// has come nothing is measured, a binder lays its page as composed, and `widthsOwed` tells the app to lay the
// screen again when it has (the lead, Dec 3, 2026, 5:07 AM MT, point 2).
import { composeDefault } from '../data/index';
import styles from '../data/ui/styles.json';
import type { LayoutElement, LayoutFile } from './layouts';
import { sizeAt } from './text-size';
import { nameOf, words } from './words';

interface StyleRow { font: string; weight: number; tracking_em?: number }
interface Face { adv: Record<string, number>; pair: Record<string, number> }
const styleRows = (styles as unknown as { styles: Record<string, StyleRow | undefined> }).styles;
type Table = Record<string, Record<string, Record<string, Face | undefined> | undefined> | undefined>;
let faces: Table | null = null;
let asked: Promise<void> | null = null;
let owed = false;
/**
 * Ask for the table of widths (once); the promise ends when it has come. A test awaits it before it measures.
 * An asking that FAILS (the chunk is a file of the built game and can be lost as any file) is told to the one
 * who asked and then forgotten: the next asking asks the chunk anew (G's ask of Dec 5, 2026, 4:04 AM MT: a
 * kept failure "is never asked again [...] no ride begins until the page is loaded anew").
 */
export function widths(): Promise<void> {
  if (asked !== null) return asked;
  const mine: Promise<void> = import('./face-table')
    .then((made) => { faces = made.faces as unknown as Table; owed = false; })
    .catch((why: unknown) => { if (asked === mine) asked = null; throw why; });
  asked = mine;
  return mine;
}
/** A measure's own asking: nobody waits for it, so its failure is heard here; the next measure asks again. */
const askForMeasure = (): void => { widths().catch(() => { /* the screen stands as composed; `widths` forgot the asking */ }); };
/**
 * The table's coming, where a measure was asked for before it had come and it still has not: what was laid
 * then stands as composed, and is laid again when this ends. Null where nothing waits on the table.
 */
export const widthsOwed = (): Promise<void> | null => (owed && faces === null ? asked : null);

/**
 * The line height where the element names none (dk/measure.py l.1497), read from the data by name (work/OWED.md
 * O654; research/round7/compose/SCHEMA.md l.134 and l.270: the data lays the schema's own default as the view
 * `composeDefaults`, and `composeDefault` of src/data reads it). No number is typed here.
 */
export const LINE_HEIGHT = composeDefault('line_height');
/** dk/measure.py l.54, l.60 (_over): the browser lays out in 64ths of a px, and a line one 64th over still stays. */
const SUB = 64;
/** The composed boxes stand on halves of a unit of the layout: a box of words is its lines' height, up to the next half. */
const HALF = 2;
/** Less than this of a unit is the same place (the files write three decimals at the most). */
const HAIR = 1e-3;
export const WJ = '\u2060';
export const NBSP = '\u00a0';
const [X, Y, W, H] = [0, 1, 2, 3] as const;

function faceOf(style: string | undefined, weight?: number, trackingEm?: number): { face: Face; tracking: number } | null {
  const row = style === undefined ? undefined : styleRows[style];
  if (row === undefined) return null;
  if (faces === null) { owed = true; askForMeasure(); return null; }
  const tracking = trackingEm ?? row.tracking_em ?? 0;
  const face = faces[row.font]?.[String(weight ?? row.weight)]?.[tracking !== 0 ? 'tracked' : 'plain'];
  return face === undefined ? null : { face, tracking };
}

/**
 * The measure of a style for the breaker's port (src/ui/line-break.ts; dk/measure.py `_style` and `_w`): the
 * width of one line at a size, `hangs` when a space that hangs follows it. An element's own `weight` or
 * `tracking_em` stands for the style's where it gives one. Null where the style, its face at that weight, or
 * the table (not come yet: `widthsOwed`) is not known.
 */
export function lineMeasure(style: string | undefined, weight?: number, trackingEm?: number): ((line: string, size: number, hangs?: boolean) => number) | null {
  const known = faceOf(style, weight, trackingEm);
  return known === null ? null : (line, size, hangs = false) => lineWidth(line, known.face, known.tracking, size, hangs);
}

export const clean = (text: string): string => text.replace(/[ \t\r\n\f]+/g, ' ').replace(/^ +| +$/g, '');
export const over = (w: number, room: number): boolean => Math.ceil(w * SUB - 1e-6) > Math.floor(room * SUB + 1e-6) + 1;
const isDigit = (c: string): boolean => c >= '0' && c <= '9';
const isAlnum = (c: string): boolean => /[\p{L}\p{N}]/u.test(c);

/** The most lines a face keeps the measure of: a count of entries of this module's own memory, no number of the game. */
const LINES_KEPT = 16384;
const measured = new WeakMap<Face, Map<string, readonly [number, number]>>();

/** One line in em of a face, before any size or spacing: [its advances and pairs summed, its letters that take spacing]. Kept by the line: the same words are measured at every size and room. */
function lineEm(line: string, face: Face, hangs: boolean): readonly [number, number] {
  let kept = measured.get(face);
  if (kept === undefined) { kept = new Map(); measured.set(face, kept); }
  const key = hangs ? line + '\u0000' : line;
  const had = kept.get(key);
  if (had !== undefined) return had;
  const chars = [...line];
  let em = 0;
  let spaced = 0;
  chars.forEach((c, i) => {
    em += face.adv[c] ?? 0;
    const next = i + 1 < chars.length ? chars[i + 1]! : hangs ? ' ' : null;
    if (next !== null) em += face.pair[c + next] ?? 0;
    if (c !== WJ) spaced += 1;
  });
  const out = [em, spaced] as const;
  if (kept.size >= LINES_KEPT) kept.clear();
  kept.set(key, out);
  return out;
}

/** dk/measure.py _w: the width of one line in the layout's units; `hangs` when a space that hangs follows it. */
function lineWidth(line: string, face: Face, tracking: number, size: number, hangs: boolean): number {
  const [em, spaced] = lineEm(line, face, hangs);
  return (em + spaced * tracking) * size;
}

/** dk/measure.py _breaks: where a line may end (before t[i]). */
export function breaks(t: string): number[] {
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

/** What tells the lines the page draws an element's words in; null where it tells none. */
type Teller = (el: LayoutElement, file: Pick<LayoutFile, 'shape' | 'text_scale'>, said: string) => readonly string[] | null;
let teller: Teller | null = null;
/**
 * THE GROWER COUNTS THE LINES THE COMPOSER TELLS (the keeper's row O3253). The composer's teller
 * (src/ui/line-break.ts `linesTold`) names itself here as its module loads: that module reads this one, so this
 * one cannot read it back. Every page loads it (src/ui/compose.ts draws by it).
 */
export function linesBy(tell: Teller): void { teller = tell; }

/**
 * The lines an element's own words take in its box at the file's Text size, and the height of a box of those
 * lines: the lines' height (the size times the element's line height, the lint's 1.2 where it names none), up
 * to the next half unit, as the composed boxes stand. Null where the element has no box, no size, or a style
 * the table of widths does not hold.
 * THE LINES ARE THE COMPOSER'S WHERE IT TELLS THEM (`linesBy`), so a row is as high as the words drawn in it:
 * the record's rules on top of the breaker, in the box less its pad. PICK (O3253; the lead's rule of the words
 * of Dec 7, 2026, 1:00 PM MT: "every word judged on a container stands with the middle of its capitals body
 * within 2 px of the middle of the painted face of its container", which a row higher than its words breaks):
 * the carry decides, not taste: on every carried file, wherever the breaker alone and the composer part, the
 * carried box holds the composer's lines (tests/ui/need-told.test.ts). Where the composer tells nothing (words on one line by the file, an icon beside
 * the words whose room is not told) the breaker alone counts, in the box's whole width, as before. To undo:
 * take `teller` out of the line below.
 */
export function needOf(el: LayoutElement, file: Pick<LayoutFile, 'shape' | 'text_scale'>, said: string = saidBy(el)): Need | null {
  if (el.box === undefined || el.size === undefined) return null;
  const size = sizeAt(el, file);
  const alone = lineCount(said, el.style, size, el.box[W]!);
  if (alone === null) return null;
  const lines = teller?.(el, file, said)?.length ?? alone;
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

/**
 * Close the room of an element of a pane that a binder shows no more: what stands under it comes up by its
 * height, and what holds it (the panel behind it, its own box) closes by as much. An element of no pane stays
 * as it is.
 */
export function closeRoom(elements: LayoutElement[], gone: LayoutElement): void {
  for (const pane of panesOf(elements)) for (const p of placed(pane.children ?? [], 0, 0)) {
    if (p.el !== gone) continue;
    const tall = gone.box![H]!;
    open(pane, p.top + tall, -tall, [{ left: p.left, right: p.left + gone.box![W]! }]);
    return;
  }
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

// ---------------------------------------------------------------------------------------------------------
// What the rule above cannot grow, built as PICKED (the lead's mail of Dec 3, 2026, 5:07 AM MT, point 4; with
// the manager for his word, until which a test holds each place by name, tests/ui/binders/codex_owed.json):
// a pill of one line takes its word's width and its padding as composed (research/round7/compose/look/
// codex_armoury/RULES.md l.119: "the words ... and the pill's padding"), and a head word takes the lines of its
// own word, what stands under it moving down.

/** What a pick changed: the element as it stands now, and as it stood (its own fields, with the box it had). */
export interface Picked { el: LayoutElement; was: LayoutElement }
const asWas = (el: LayoutElement): LayoutElement => ({ ...el, box: el.box === undefined ? undefined : [...el.box] } as LayoutElement);

/** The width of an element's words on one line at the file's Text size, in the layout's units; null where it has no size, or a style the table of widths does not hold. */
export function wordWidth(el: LayoutElement, file: Pick<LayoutFile, 'shape' | 'text_scale'>, said: string = saidBy(el)): number | null {
  if (el.size === undefined) return null;
  const known = faceOf(el.style);
  return known === null ? null : lineWidth(clean(said), known.face, known.tracking, sizeAt(el, file), false);
}

/** The widest piece of an element's words that no line may break (between two of `breaks`), on one line at the file's Text size; null as `wordWidth`. */
export function widestPiece(el: LayoutElement, file: Pick<LayoutFile, 'shape' | 'text_scale'>, said: string = saidBy(el)): number | null {
  const t = clean(said);
  let start = 0;
  let most = 0;
  for (const end of [...breaks(t), t.length]) {
    const wide = wordWidth(el, file, t.slice(start, end));
    if (wide === null) return null;
    most = Math.max(most, wide);
    start = end;
  }
  return most;
}

/** A frame about a head word, in the layout's units: how far in from its edge its band ends, and the side of its corners, where its rivets lie. */
export interface FrameIn { band: number; corner: number }
/** A head word that took its width: the word, as it was, the padding left on its nearer side and the least the rule leaves. */
export interface Reached extends Picked { left: number; least: number }
/** How far a panel may grow, and toward which side (the other edge stays). */
export interface Way { room: number; toward: 'left' | 'right' }
/** A head word whose panel grew for it: as `Reached` (the padding left is the panel's as grown), with what the panel grew by. */
export interface Widened extends Reached { by: number; panel: LayoutElement }
/** LEAD-RULINGS.md l.640, LR481 (1): "the frame's band plus a quarter of `S.pad_s`", the 2 pt of point (3) on every shape whose unit is the pt. */
const QUARTER = 1 / 4;

/**
 * HIS RULING (the manager, BUILD-32 point 1 (g), Dec 3, 2026, 2:35 PM MT): a head word of a pane (`head`) with a
 * piece no line may break that is wider than its box takes the piece's width into its panel's padding, about its
 * own middle, on two conditions. The padding left stays inside LR321's bound (LEAD-RULINGS.md l.408: "spare
 * padding down to the frame's band plus 2 pt, never under 8 pt"; `pad` is `S.pad_s` in the file's units). And no
 * rivet or stud lies under the word (rulings/LR511.md l.161): the word's box stands clear of the frame's corners,
 * above and below. `frameOf` gives the panel's frame as drawn, or null where the panel is no frame.
 * "Where either fails, the panel grows" (the same ruling). BUILT for the first (the lead's ruling of Dec 3,
 * 2026, 3:44 PM MT, point (b)): a panel that stands in a pane of its own grows by what the padding lacks on
 * both sides, toward the side `grow` names and no further than the room it gives; its pane grows with it, and
 * all that the panel and the pane hold stays about the panel's middle. The word then reaches as above, with the
 * least padding left or more. Where the panel cannot grow (no `grow`, no room, a panel in no pane of its own, a
 * word in a corner, a panel that is no frame) the word is `held` as composed: NOT BUILT, and no place asks it.
 */
export function reachHead(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, head: (el: LayoutElement) => boolean, frameOf: (panel: LayoutElement) => FrameIn | null, pad: number, grow?: (panel: LayoutElement, pane: LayoutElement) => Way | null): { reached: Reached[]; held: LayoutElement[]; grown: Widened[] } {
  const out: { reached: Reached[]; held: LayoutElement[]; grown: Widened[] } = { reached: [], held: [], grown: [] };
  const walk = (panel: LayoutElement, holder: LayoutElement | null): void => {
    for (const el of panel.children ?? []) {
      if (el.hidden !== true && head(el) && el.box !== undefined && panel.box !== undefined) {
        const wide = widestPiece(el, file);
        if (wide !== null && over(wide, el.box[W]!)) {
          // Each side takes half of what lacks, up to the next half unit: the word keeps its middle.
          const side = Math.ceil(((wide - el.box[W]!) / 2) * HALF - HAIR) / HALF;
          const to = el.box[W]! + side + side;
          const left = Math.min(el.box[X]! - side, panel.box[W]! - (el.box[X]! - side) - to);
          const frame = frameOf(panel);
          const least = frame === null ? null : Math.max(frame.band + pad * QUARTER, pad);
          const clear = frame !== null && el.box[Y]! > frame.corner - HAIR && el.box[Y]! + el.box[H]! < panel.box[H]! - frame.corner + HAIR;
          // What a side lacks, up to the next half unit: the panel grows by twice that, its things moving by it once.
          const lacks = least === null || left > least - HAIR ? 0 : Math.ceil((least - left) * HALF - HAIR) / HALF;
          const way = lacks > 0 && clear && holder !== null && holder.box !== undefined && isPane(holder) ? grow?.(panel, holder) ?? null : null;
          if (least === null || !clear || (lacks > 0 && (way === null || lacks + lacks > way.room + HAIR))) { out.held.push(el); continue; }
          const was = asWas(el);
          if (lacks > 0) {
            if (way!.toward === 'left') holder!.box![X]! -= lacks + lacks;
            holder!.box![W]! += lacks + lacks;
            panel.box[W]! += lacks + lacks;
            for (const kid of [...(panel.children ?? []), ...(holder!.children ?? []).filter((k) => k !== panel)]) if (kid.box !== undefined) kid.box[X]! += lacks;
          }
          el.box[X]! -= side;
          el.box[W] = to;
          if (lacks > 0) out.grown.push({ el, was, left: left + lacks, least, by: lacks + lacks, panel });
          else out.reached.push({ el, was, left, least });
        }
      }
      if (!isPane(el)) walk(el, panel);
    }
  };
  for (const pane of panesOf(elements)) walk(pane, null);
  return out;
}

/** The point a pill keeps when its width changes: its left edge (a pill at the left of its column), or its middle (a head over a box). */
export type Hold = 'left' | 'middle';
/** The padding of each pill as the file stands: its box's width less its word's. Taken before a binder lays another entry's word, and handed to `fitPills` after. */
export type Pads = Map<LayoutElement, number>;
export function pillPads(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, pill: (el: LayoutElement) => Hold | null): Pads {
  const out: Pads = new Map();
  const walk = (els: LayoutElement[]): void => {
    for (const el of els) {
      const wide = el.box === undefined || pill(el) === null ? null : wordWidth(el, file);
      if (wide !== null) out.set(el, el.box![W]! - wide);
      walk(el.children ?? []);
    }
  };
  walk(elements);
  return out;
}

/**
 * Give every pill the width of the word it now shows and the padding it was composed with (`pads`), about the
 * point it holds. A pill that shows the word it was composed with stays as it is. The new width stands on the
 * layout's halves, and a pill held by its middle moves its sides by halves. Returns what changed.
 */
export function fitPills(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, pill: (el: LayoutElement) => Hold | null, pads: Pads): Picked[] {
  const out: Picked[] = [];
  const walk = (els: LayoutElement[]): void => {
    for (const el of els) {
      walk(el.children ?? []);
      const [hold, pad] = [pill(el), pads.get(el)];
      if (hold === null || pad === undefined || el.box === undefined || el.hidden === true) continue;
      const wide = wordWidth(el, file);
      if (wide === null) continue;
      const step = hold === 'middle' ? 1 : 1 / HALF;
      const by = Math.ceil((wide + pad - el.box[W]!) / step - HAIR) * step;
      if (Math.abs(by) < HAIR) continue;
      const was = asWas(el);
      el.box = el.box.map((n, i) => (i === W ? n + by : i === X && hold === 'middle' ? n - by / HALF : n));
      out.push({ el, was });
    }
  };
  walk(elements);
  return out;
}

/**
 * Give a head word of a pane (`head`) the lines of its own word where they are more than the file composed:
 * its box and what holds it grow by the new lines' height, and what stands under it moves down, from the top
 * of the mark composed under the word (`under`: a rule that begins inside the word's box) where there is one.
 * A word of fewer lines keeps the room the file gave it. Returns what changed.
 */
export function growHead(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, head: (el: LayoutElement) => boolean, under: (el: LayoutElement) => boolean): Picked[] {
  const out: Picked[] = [];
  for (const pane of panesOf(elements)) {
    const all = [...placed(pane.children ?? [], 0, 0)];
    for (const p of all) {
      if (p.el.hidden === true || !head(p.el)) continue;
      const need = needOf(p.el, file);
      if (need === null || need.lines <= (p.el.lines ?? 1)) continue;
      const by = need.height - p.el.box![H]!;
      if (by < HAIR) continue;
      const foot = p.top + p.el.box![H]!;
      const marks = all.filter((m) => under(m.el) && m.top > p.top && m.top < foot + HAIR).map((m) => m.top);
      const was = asWas(p.el);
      p.el.lines = need.lines;
      open(pane, Math.min(foot, ...marks), by, [{ left: p.left, right: p.left + p.el.box![W]! }]);
      out.push({ el: p.el, was });
    }
  }
  return out;
}
