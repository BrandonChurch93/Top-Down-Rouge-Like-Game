// What a file of the chest's summary takes from another composed file of the same shape before its binder runs
// (src/ui/binders/chest.ts). No form is drawn here: every box, size and face is a composed one.
//
// 1. Redraw. Redraw shows on every summary where it is owned (game-plan/GAME-PLAN-exact-rules.md l.57, D6;
//    game-plan/SCREENS-run.md l.82), and the files of a chest of five and of the overflow were composed
//    without it. Such a file takes `Redraw`, and the reason's line of a dim one, from the same shape's
//    chest_summary_redraw_1 (it can be pressed) or chest_summary_redraw_0 (dim):
//    - from the Text size whose `COLLECT` stands where this file's stands, as composed (the sideways phone's
//      rail: `Redraw` over `COLLECT`, the reason over `Redraw`; research/round7/compose/look/chest/RULES.md
//      l.46, l.58);
//    - else the foot pair of its own Text size in place of the lone `COLLECT` (RULES.md l.31, l.38, l.52).
//    The other way round, a file composed with Redraw that is shown to a save that does not own it takes the
//    lone `COLLECT` of chest_summary_no_redraw, so the one button does not stand to one side.
// 2. The overflow's note. A position that had no rank to give draws no card; its gold is told once on the
//    note plate `gap` under the last row of cards, and where no position gives a rank the note stands alone
//    in the cards' place (SCREENS-run.md l.590; RULES.md rule 27, l.116). A file composed without the note
//    takes the plate from the same shape's chest_overflow, with the gap it keeps there.
import type { ChestOverlay, State } from '../sim/contract/index';
import { find, kids } from './bind';
import { chestOf, KEY_COLLECT, KEY_GOLD, KEY_OVERFLOW, KEY_RANK, KEY_REDRAW, REDRAW_DIM_NONE, REDRAW_DIM_USED, redrawDim, rewardRows, rewardsOf } from './binders/chest';
import type { LayoutElement, LayoutFile } from './layouts';
import { textScales } from './window-rule';

/** The composed files things are taken from. */
export const REDRAW_FILE = 'chest_summary_redraw_1';
export const REDRAW_DIM_FILE = 'chest_summary_redraw_0';
export const LONE_FILE = 'chest_summary_no_redraw';
export const NOTE_FILE = 'chest_overflow';

/** A composed file of the chest for the same shape at the Text size given (1, 1.25, ...); null while it has not come. */
export type Borrow = (moment: string, textScale: number) => LayoutFile | null;

/** The Text size a file was composed at, in per cent, as the layouts are named. */
const PCT = 100; // per cent: a unit, not a number of the game
export const pctOf = (textScale: number): number => Math.round(textScale * PCT);

const X = 0, Y = 1, W = 2, H = 3;
const HALF = 2; // the middle of a box: geometry, not a number of the game
const box = (el: LayoutElement): number[] => el.box ?? [0, 0, 0, 0];
const right = (el: LayoutElement): number => box(el)[X]! + box(el)[W]!;
const bottom = (el: LayoutElement): number => box(el)[Y]! + box(el)[H]!;
const sameBox = (a: LayoutElement, b: LayoutElement): boolean => box(a).every((v, i) => v === box(b)[i]);
const holds = (el: LayoutElement, test: (d: LayoutElement) => boolean): boolean => find([el], test) !== null;
const isReason = (el: LayoutElement): boolean => el.text_key === REDRAW_DIM_USED || el.text_key === REDRAW_DIM_NONE;

/** The foot of a composed summary: its buttons and the reason's line, as they stand at the file's top level. */
function footOf(elements: LayoutElement[]): { redraw: LayoutElement | undefined; collect: LayoutElement | undefined; reason: LayoutElement | undefined } {
  return { redraw: elements.find((el) => el.text_key === KEY_REDRAW), collect: elements.find((el) => el.text_key === KEY_COLLECT), reason: elements.find(isReason) };
}

/** A copy of an element moved by (dx, dy), as wide as `w` where one is given. */
const moved = (el: LayoutElement, dx: number, dy: number, w: number = box(el)[W]!): LayoutElement => ({ ...structuredClone(el), box: [box(el)[X]! + dx, box(el)[Y]! + dy, w, box(el)[H]!] });
const cross = (a: LayoutElement, b: LayoutElement): boolean => box(a)[X]! < right(b) && box(b)[X]! < right(a) && box(a)[Y]! < bottom(b) && box(b)[Y]! < bottom(a);

/** The file with `collect` in its `COLLECT`'s place, `before` laid in front of it and `after` at the end. */
function withFoot(file: LayoutFile, collect: LayoutElement, before: LayoutElement[], after: (LayoutElement | undefined)[]): LayoutFile {
  const at = file.elements.findIndex((el) => el.text_key === KEY_COLLECT);
  return { ...file, elements: [...file.elements.slice(0, at), ...before, collect, ...file.elements.slice(at + 1), ...after.filter((el) => el !== undefined)] };
}

/** `COLLECT` of a file standing where, and with its word as large as, `as` has it. */
function standsAs(collect: LayoutElement, as: LayoutElement): LayoutElement {
  const stands: LayoutElement = { ...collect, box: [...box(as)] };
  if (as.size !== undefined) stands.size = as.size;
  return stands;
}

function withRedraw(file: LayoutFile, state: State, overlay: ChestOverlay, get: Borrow): LayoutFile | null {
  const own = footOf(file.elements);
  if (own.collect === undefined) return file;
  const owned = state.meta.start.purchases.chestRedraw;
  if (!owned) {
    // Not owned: Redraw is absent (LR21), and `COLLECT` stands alone as the summary without Redraw has it.
    if (own.redraw === undefined) return file;
    const lone = get(LONE_FILE, file.text_scale);
    if (lone === null) return null;
    const as = footOf(lone.elements).collect;
    return as === undefined ? file : withFoot(file, standsAs(own.collect, as), [], []);
  }
  if (find(file.elements, (el) => el.text_key === KEY_REDRAW) !== null) return file;
  const moment = redrawDim(state, overlay) === null ? REDRAW_FILE : REDRAW_DIM_FILE;
  let first: ReturnType<typeof footOf> | null = null;
  for (const scale of [file.text_scale, ...textScales().filter((s) => s !== file.text_scale)]) {
    const from = get(moment, scale);
    if (from === null) return null;
    const foot = footOf(from.elements);
    if (foot.redraw === undefined || foot.collect === undefined) continue;
    // As composed: the same `COLLECT`, with `Redraw` and the reason where that file has them.
    if (sameBox(foot.collect, own.collect)) return withFoot(file, own.collect, [structuredClone(foot.redraw)], [foot.reason === undefined ? undefined : structuredClone(foot.reason)]);
    first ??= foot;
  }
  if (first === null) return file;
  // PICK (RULES.md l.31, l.38, l.46, l.52 give the foot with Redraw for the summaries composed with it; the files
  // of five and of the overflow were composed with `COLLECT` alone): where no Text size of the shape has this
  // file's `COLLECT`, the foot of the file's own Text size is laid on this file's foot line.
  const redraw = first.redraw!;
  const collect = first.collect!;
  const dy = box(own.collect)[Y]! - box(collect)[Y]!;
  if (box(redraw)[X] === box(collect)[X] && box(redraw)[W] === box(collect)[W]) {
    // The rail: `Redraw` over `COLLECT` and the reason over `Redraw`, each as wide as this file's `COLLECT`.
    const dx = box(own.collect)[X]! - box(collect)[X]!;
    const w = box(own.collect)[W]!;
    return withFoot(file, own.collect, [moved(redraw, dx, dy, w)], [first.reason === undefined ? undefined : moved(first.reason, dx, dy, w)]);
  }
  // The foot row: the pair in the lone `COLLECT`'s place. Where this file's gold block is wider than the one
  // the pair was composed beside, the two plates share what room is left, equal, with their own gap between.
  const left = moved(redraw, 0, dy);
  const stands = standsAs(own.collect, moved(collect, 0, dy));
  const gold = file.elements.find((el) => holds(el, (d) => d.text_key === KEY_GOLD));
  if (gold !== undefined && cross(stands, gold)) {
    const gap = box(stands)[X]! - right(left);
    const w = (box(gold)[X]! - gap - box(left)[X]! - gap) / HALF;
    if (w > 0) {
      left.box = [box(left)[X]!, box(left)[Y]!, w, box(left)[H]!];
      stands.box = [box(left)[X]! + w + gap, box(stands)[Y]!, w, box(stands)[H]!];
    }
  }
  return withFoot(file, stands, [left], [first.reason === undefined ? undefined : moved(first.reason, 0, dy)]);
}

/** The top-level element a row stands in: the row itself where it is a card of the page. */
const holderOf = (elements: LayoutElement[], row: LayoutElement): LayoutElement | undefined => elements.find((el) => holds(el, (d) => d === row));

/** The note's plate of a file: the top-level element that holds the overflow's words outside every row. */
function noteOf(elements: LayoutElement[], rows: LayoutElement[]): LayoutElement | undefined {
  return elements.find((el) => !rows.includes(el) && holds(el, (d) => d.text_key === KEY_OVERFLOW && !rows.some((row) => holds(row, (r) => r === d))));
}

/** The gap a composed file keeps between its rows' place and its note. */
function gapOf(elements: LayoutElement[]): number | null {
  const rows = rewardRows(elements);
  const note = noteOf(elements, rows);
  if (note === undefined || rows.length === 0) return null;
  const places = rows.map((row) => holderOf(elements, row)!);
  return box(note)[Y]! - Math.max(...places.map(bottom));
}

/**
 * A card made lower by `cut`: its frame and the faces that reach under its rank words (the parchment foot).
 * No more is cut than leaves the rank words on their face.
 * STAND-IN (ui.chest-lines): the stat lines of a row are not shown on a chest yet (the binder's stand-in), so
 * the room under the rank words is free; when they are shown this counts the lowest line shown.
 */
function lower(card: LayoutElement, cut: number): number {
  const words = kids(card).find((k) => k.text_key === KEY_RANK);
  if (words === undefined) return 0;
  const under = kids(card).filter((k) => k !== words && k.text_key === undefined && k.name_id === undefined && bottom(k) > bottom(words));
  const room = Math.min(cut, ...under.map((k) => bottom(k) - bottom(words)));
  if (under.length === 0 || room <= 0) return 0;
  for (const k of under) k.box = [box(k)[X]!, box(k)[Y]!, box(k)[W]!, box(k)[H]! - room];
  card.box = [box(card)[X]!, box(card)[Y]!, box(card)[W]!, box(card)[H]! - room];
  return room;
}

function withNote(file: LayoutFile, state: State, overlay: ChestOverlay, get: Borrow): LayoutFile | null {
  if (!overlay.places.some((p) => p.kind === 'gold')) return file;
  let gap = gapOf(file.elements);
  let borrowed: LayoutElement | null = null;
  if (gap === null) {
    const from = get(NOTE_FILE, file.text_scale);
    if (from === null) return null;
    gap = gapOf(from.elements);
    const note = noteOf(from.elements, rewardRows(from.elements));
    if (gap === null || note === undefined) return file;
    borrowed = structuredClone(note);
  }
  const elements = structuredClone(file.elements);
  const rows = rewardRows(elements);
  if (rows.length === 0) return file;
  const note = borrowed ?? noteOf(elements, rows)!;
  const shown = rows.slice(0, rewardsOf(state, overlay).length);
  // A composed note under rows that are all shown stands as composed.
  if (borrowed === null && shown.length === rows.length) return file;
  const [, , noteW, noteH] = box(note) as [number, number, number, number];
  const holder = holderOf(elements, rows[0]!)!;

  if (holder !== rows[0]) {
    // The rows stand in one frame (the list) or in one window that scrolls.
    if (rows.some((row) => !kids(holder).includes(row))) return file;
    const [hx, hy, , hh] = box(holder) as [number, number, number, number];
    const mid = (Math.min(...rows.map((r) => box(r)[X]!)) + Math.max(...rows.map(right))) / HALF;
    const last = shown.length === 0 ? 0 : Math.max(...shown.map(bottom));
    if (holder.clip !== undefined && holder.clip !== false) {
      if (borrowed === null) return file;
      // "At 125% and 150% the note stands under the last row inside the scroll" (rule 27).
      note.box = [mid - noteW / HALF, shown.length === 0 ? (hh - noteH) / HALF : last + gap, noteW, noteH];
      holder.children = [...kids(holder), note];
      return { ...file, elements };
    }
    if (shown.length === 0) {
      // No position gives a rank: the frame is not drawn and the note stands alone in its place.
      holder.hidden = true;
      note.box = [hx + mid - noteW / HALF, hy + (hh - noteH) / HALF, noteW, noteH];
    } else {
      // The frame ends under its last line as it ends under the last line composed, and the note stands under it.
      const foot = hh - Math.max(...rows.map(bottom));
      holder.box = [hx, hy, box(holder)[W]!, last + foot];
      note.box = [hx + mid - noteW / HALF, hy + last + foot + gap, noteW, noteH];
    }
    return { ...file, elements: borrowed === null ? elements : [...elements, note] };
  }

  // Cards of the page. The place of the cards is the place of every card composed.
  const left = Math.min(...rows.map((r) => box(r)[X]!));
  const top = Math.min(...rows.map((r) => box(r)[Y]!));
  const mid = (left + Math.max(...rows.map(right))) / HALF;
  const low = Math.max(...rows.map(bottom));
  // The cards shown of a row of cards stand in the middle of the row as composed.
  for (const y of new Set(rows.map((r) => box(r)[Y]!))) {
    const all = rows.filter((r) => box(r)[Y] === y);
    const some = all.filter((r) => shown.includes(r));
    if (some.length === 0 || some.length === all.length) continue;
    const dx = (Math.max(...all.map(right)) - Math.max(...some.map(right))) / HALF;
    for (const r of some) r.box = [box(r)[X]! + dx, box(r)[Y]!, box(r)[W]!, box(r)[H]!];
  }
  const x = mid - noteW / HALF;
  if (shown.length === 0) {
    note.box = [x, top + (low - top - noteH) / HALF, noteW, noteH];
  } else {
    // "Its room is taken before the chest gives way" (rule 27): where the note would lie over the foot row,
    // the cards over it give the room, and the note keeps its gap to the cards and to the foot.
    const feet = elements.filter((el) => el !== note && !rows.includes(el) && box(el)[Y]! >= top && box(el)[X]! < x + noteW && right(el) > x
      && holds(el, (d) => d.text_key === KEY_COLLECT || d.text_key === KEY_REDRAW || d.text_key === KEY_GOLD || isReason(d)));
    const limit = Math.min(...feet.map((el) => box(el)[Y]!)) - gap - noteH - gap;
    for (const r of shown) if (bottom(r) > limit) lower(r, bottom(r) - limit);
    note.box = [x, Math.max(...shown.map(bottom)) + gap, noteW, noteH];
  }
  return { ...file, elements: borrowed === null ? elements : [...elements, note] };
}

/**
 * The file of the chest's summary as it is bound: with Redraw where it is owned and the file was composed
 * without it, and with the overflow's note under the rows shown. Null while a file it takes from has not come
 * (the caller asks again when it has); the file itself where nothing is taken. The file is never changed.
 */
export function chestFile(file: LayoutFile, state: State | null, get: Borrow): LayoutFile | null {
  const overlay = state === null ? null : chestOf(state);
  if (state === null || overlay === null || overlay.stage !== 'summary') return file;
  const foot = withRedraw(file, state, overlay, get);
  return foot === null ? null : withNote(foot, state, overlay, get);
}
