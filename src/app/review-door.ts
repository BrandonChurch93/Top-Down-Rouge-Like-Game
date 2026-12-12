// The review door of the play copy (the lead's order of Dec 5, 2026, 12:07 AM MT; row O1357).
// "ONE WORD GIVEN AT THE BUILD of the play copy ... with which a fresh account IN MEMORY has every level of
// every LOADED land open in Level Select (today lands 1 and 4), and nothing else changes: no win is written,
// no gold, no star, no Codex or Stable entry, no record claims a clear, the first press of RIDE still rides
// level 1 with its lessons. With the word absent the game is byte for byte the plain build's and every rule of
// opening stands ... THE TITLE AND THE MAIN MENU say it in one plain line while the word is given".
//
// The word is read by the page alone (src/app/main.ts: `VITE_REVIEW_COPY=1` in the build's environment, which
// Vite folds to a constant), and this file is asked for only behind it: the plain build holds no line of it.
// Nothing here writes: the door is three rows laid over the road's own (src/app/roads.ts), a mark on two views
// which their binders honour (src/ui/binders/world_map.ts `MapView.open`, land_view.ts `LandView.open`), and
// what it lays on the Title and on Main after their binders. The account is never touched, so nothing of the
// save's body differs from a fresh save's, and the land's own door still answers (src/app/core.ts `onLandAsk`:
// a land whose pack does not stand is LAND NOT LOADED, as without the word).
//
// PICKS (each the reading easiest to undo; the order names where the line stands and whether Main is reached
// as the door's builder's picks):
// 1. A LOADED LAND is a land whose pack lies beside the page: a name of the list `npm run art` wrote
//    (src/world/sheets/load.ts `PACKS`; src/world/index.ts `packOf`). Today la1 and la4.
// 2. MAIN IS REACHED from a fresh save's Title (the lead's pick: "yes, MAIN MENU beside RIDE"): the returning
//    Title's own MAIN MENU, taken from the file that holds it, under RIDE by the kit's least gap where the design
//    box holds it there, else over RIDE by the same gap. RIDE keeps its place, and the focus opens on it.
// 3. THE LINE stands in the first of these bands that holds its words inside the design box, clear of every
//    control and every word: under the lowest thing of the leading button's column; under the lettering; under
//    the column again at the design box's whole width; beside the wallet; under the rider. First with the rider's
//    picture kept clear as well, then with the line let over it. Where none holds it the line is not laid.
// 5. THE FIELD'S VIEW AT A LEVEL'S START (kit/addenda/032; the lead's orders of Dec 5, 2026, 12:51 PM, 1:35 PM and
//    2:35 PM MT) is the door's one choice: under the line, a caption and the rows of the data's list
//    `field_zoom_start_choices` (the contract's `fieldZoomChoices`), each a word that takes a press, shown as
//    hundredths, the row a start that carries none takes marked `(today)`. The door opens with the row of the
//    setting `field_zoom_review_start` chosen (addendum 034, rule 1), else with none; a
//    row pressed is chosen and reads in gold, pressed again it is let go; a row no test has ridden (the field's
//    rule builder's one fact, src/sim/rider/field-zoom-ridden.ts `fieldZoomRidden`) is dim and takes no press.
//    PICKS: (a) CHANGED BY THE LEAD (Dec 8, 2026, 8:52 PM MT; row O2155: "the block stands on the kits own shade
//    or plate (no new form drawn, a piece the kit already holds), wide enough for its caption and rows, so that
//    every row reads over the painting in the four windows. In the play copy alone"): the block stands on the
//    kit's row plate (`ZOOM_PLATE_PART`, a painted part the kit lays under words on Pause and the results), its
//    words of the kit's own text styles and in from every edge of the plate by the inset of the kit
//    (src/ui/sheet-inset.ts `kitInset`). PICKS of mine under that order (game-plan names none of this; the
//    order's words above): the plate is as wide as its band and the rows stand inside it; the door's LINE over
//    it is not of the block and stands as it stood, on no plate; where a band does not hold the plate with the
//    kit's least gap between the caption and the rows, the caption stands on the rows; where the rows' words
//    would break inside the plate, the plate reaches past the band's right end by its two insets (the sideways
//    phone's fresh Title takes both: the design box ends a point and a half short, and "75 (today)" needs the
//    column's whole width); where no band holds the block with its plate at all, the block is laid as
//    it was before the order, words alone, so that no file loses the choice to the plate
//    (tests/app/review-plate.test.ts names those files); Main's block is the Title's, plate and all.
//    (d) THE BLOCK LIES OVER NO PICTURE (the lead's order of Dec 9, 2026, 1:35 AM MT, row O2207): where no band
//    holds it clear of the rider's picture it is left off, plate and words (`BLOCK_OVER_PICTURES`, and its undo).
//    (e) THE ROW OF TODAY MAY BE WIDER THAN THE OTHERS (row O3279; the lead's word of Dec 11, 2026, 10:05 PM MT,
//    sb73 (5): "the row must hold at 1.00: the door stands so that Brandon may try each start view, and the one
//    he picks becomes the value of the day; a door that lays no choice then is a fault of the review copy"):
//    the rows are equal shares of their band, and the mark `(today)` makes one row's words longer than the
//    others'; with the list's last row as today they broke in that share on the two phones, and the door laid
//    no choice at all. PICK: where NO band holds the block with equal rows (with its plate or without), the
//    same makers are asked again in the same order with the row of today as wide as its own words and the
//    others sharing what is left, none under a chip's least width beside the LONGEST row read as today (so no
//    file holds the choice with one row as today and loses it with another). A file that holds the block with
//    equal rows is laid as before, to the last box; a file that held none because the mark's row broke in its
//    share may hold it now. tests/app/review-today-row.test.ts holds it with each row of the list as today.
//    TO UNDO: the lines after `equal` at the foot of `withChoice`.
//    (b) the choice is laid as one block under the line where that holds it, else in the first of the line's
//    bands that does, and where none holds it it is not laid (the line stands without it); (c) a Restart from Pause is a start, and carries what the
//    door says at that press (rule 4: "every level started in that copy carries it").
// 4. WHAT A LEVEL LOOKS LIKE is not changed: the lane's seals, its fog and the knight stand as the account has
//    them (a level past the one to win next keeps its locked seal), and START answers on every one of them.
import rules from '../data/ui/rules.json';
import { buildData, fieldZoomChoices, fieldZoomStart } from '../sim/contract/index';
import type { RunStart, SimData } from '../sim/contract/index';
import { fieldZoomRidden } from '../sim/rider/field-zoom-ridden';
import { OPENS } from '../ui/binders/g2/deeds';
import * as land from '../ui/binders/land_view';
import * as title from '../ui/binders/title';
import * as map from '../ui/binders/world_map';
import type { LayoutElement, LayoutFile } from '../ui/layouts';
import { needOf, wordWidth } from '../ui/own-words';
import { kitInset } from '../ui/sheet-inset';
import { designBox } from '../ui/window-rule';
import type { Family } from '../ui/window-rule';
import { packOf } from '../world/index';
import { PACKS } from '../world/sheets/load';
import { ROADS } from './roads';
import type { RoadScreen } from './roads';

/** The word of the build's environment that opens the door, and the value that gives it (src/app/main.ts reads them). */
export const REVIEW_WORD = 'VITE_REVIEW_COPY';
/**
 * The key of the line (ordered of the data builder by the lead, Dec 5, 2026, 12:06 AM MT). The text table holds
 * it (src/data/text.json), and the line is said by the key alone: this file holds no copy of its words (row
 * O2425; tests/app/review-line-data.test.ts).
 */
export const REVIEW_LINE = 'menu.review.open_levels';
/** The name of the line's element: a built game that holds this name holds the door. */
export const REVIEW_NAME = 'review line (the review door of the play copy, src/app/review-door.ts)';
/** The name of the borrowed button. */
export const REVIEW_MAIN = 'MAIN MENU (the review door)';

/** The name of the caption of the door's choice: a built game that holds this name holds the choice. */
export const ZOOM_CAPTION_NAME = 'field view caption (the review door of the play copy, src/app/review-door.ts)';
/** The words of the caption (addendum 032, rule 8: the review copy's alone, no row of the plan's text), and what follows them. */
export const ZOOM_CAPTION = 'Field view at a level start';
export const ZOOM_NONE_CHOSEN = 'none chosen';
export const ZOOM_CHOSEN = 'chosen';
/** The mark of the row a start that carries none takes (rule 8: "with today's marked"). */
export const ZOOM_TODAY = '(today)';
/** The control of a row of the list, by its place in the list. */
export const zoomControl = (row: number): string => `review.field_zoom.${row}`;
/** The name of a row's element. */
export const zoomName = (row: number): string => `field view ${row} (the review door)`;
/** The name of the plate the block stands on (pick 5 (a)): a built game that holds this name lays the block on a plate. */
export const ZOOM_PLATE_NAME = 'field view plate (the review door of the play copy, src/app/review-door.ts)';
/** The plate's part: the kit's row plate (src/data/ui/kit_parts.json `plate.row`: "only with words"), a piece the kit already holds. */
export const ZOOM_PLATE_PART = 'plate.row';
const HUNDREDTHS = 100; // a unit: a share is shown as hundredths (rule 8)
/** A row as the door shows it: its hundredths, and the mark where it is the row a start that carries none takes. */
export const zoomLabel = (value: number, today: number): string => `${Math.round(value * HUNDREDTHS)}${value === today ? ` ${ZOOM_TODAY}` : ''}`;
/** The caption as it reads with a row chosen, or with none. */
export const zoomCaption = (chosen: number | null): string =>
  `${ZOOM_CAPTION}: ${chosen === null ? ZOOM_NONE_CHOSEN : `${Math.round(chosen * HUNDREDTHS)} ${ZOOM_CHOSEN}`}`;
/** The styles of the choice's words (src/data/ui/styles.json): a row, the row chosen, a row not ridden. */
const ZOOM_STYLE = { row: 'small', chosen: 'small_gold', unridden: 'small_dim' } as const;

/** The choice as the door lays it. */
interface Zoom {
  /** The rows of the data's list, in its order. */
  readonly rows: readonly number[];
  /** The rows a test has ridden. */
  readonly ridden: readonly number[];
  /** The row a start that carries none takes. */
  readonly today: number;
  /** The row chosen; null while none is. */
  readonly chosen: number | null;
}

export interface ReviewDoor {
  /** The lands held open, by their numbers. */
  readonly lands: readonly number[];
  /** The rows laid over the road's own (src/app/roads.ts `ROADS`). */
  readonly roads: Readonly<Record<string, RoadScreen>>;
  /**
   * What the door lays on a screen after its binder: on the Title and on Main the line, and on a fresh save's
   * Title the way to Main. `sibling` gives another moment's file of the same screen (null until it has come).
   * The file given is not changed: the answer is a copy where anything was laid.
   */
  lay(file: LayoutFile, screen: { id: string; moment?: string | null }, sibling: (moment: string) => LayoutFile | null): LayoutFile;
  /** The field's view at a level's start as chosen on the door (addendum 032): a row of the data's list; null while none is chosen. */
  fieldZoom(): number | null;
  /**
   * A start made by this copy, before the ride begins (rule 4): it carries the row chosen
   * (`RunStart.fieldZoomStart`), and none where none is chosen. Nothing else of the start is touched.
   */
  atStart(start: RunStart): void;
}

const [X, Y, W, H] = [0, 1, 2, 3] as const;
type Box = readonly [number, number, number, number];
const shapes = rules.shapes as unknown as Record<string, { gap_min: number; label_min: number; sizes: { chip: { h: number; min_w: number } } }>;
const FLOATS = rules.floating_parts as readonly string[];
const boxOf = (el: LayoutElement): Box => el.box as unknown as Box;
const hits = (a: Box, b: Box): boolean => a[X] < b[X] + b[W] && b[X] < a[X] + a[W] && a[Y] < b[Y] + b[H] && b[Y] < a[Y] + a[H];
/** A piece that floats for a moment over the screen (rules.json `floating_parts`): the line is laid under it. */
const floats = (el: LayoutElement): boolean => (el.part !== undefined && FLOATS.includes(el.part)) || (el.children ?? []).some(floats);
/** The ground of the screen: a filled box that bleeds, with no picture of its own. Its words are things of the screen. */
const isGround = (el: LayoutElement): boolean => el.bleed === true && el.picture === undefined;
const isPicture = (el: LayoutElement): boolean => el.picture !== undefined;
const leads = (el: LayoutElement): boolean => el.role === 'primary' || el.role === 'secondary';

/** The things of a screen a new piece must stand clear of: every boxed element, the ground's own words in the ground's place; nothing that floats. */
function things(elements: readonly LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  for (const el of elements) {
    if (el.box === undefined || el.hidden === true || floats(el)) continue;
    if (!isGround(el)) { out.push(el); continue; }
    for (const kid of el.children ?? []) if (kid.box !== undefined) out.push({ ...kid, box: [boxOf(el)[X] + boxOf(kid)[X], boxOf(el)[Y] + boxOf(kid)[Y], boxOf(kid)[W], boxOf(kid)[H]] });
  }
  return out;
}
const inside = (box: Box, family: Family): boolean => {
  const d = designBox(family);
  return box[X] >= d.x && box[Y] >= d.y && box[X] + box[W] <= d.x + d.width && box[Y] + box[H] <= d.y + d.height;
};
/** Where a new piece goes in the list: before the first piece that floats, so that one is drawn over it; else last. */
function laidIn(elements: readonly LayoutElement[], el: LayoutElement, after?: LayoutElement): LayoutElement[] {
  const at = after !== undefined ? elements.indexOf(after) + 1 : elements.findIndex(floats);
  return at < 0 ? [...elements, el] : [...elements.slice(0, at), el, ...elements.slice(at)];
}

/** The moment of the returning Title under the banner a fresh Title's moment stands under; null for a moment that is not a fresh Title's. */
function returningOf(moment: string | null | undefined): string | null {
  for (const trouble of [undefined, title.STORAGE, title.HELD]) {
    const view = (fresh: boolean): title.TitleView => ({ fresh, run: false, ...(trouble === undefined ? {} : { trouble }) });
    if (title.momentOf(view(true)) === moment) return title.momentOf(view(false));
  }
  return null;
}

/** A fresh save's Title with the returning Title's MAIN MENU beside RIDE (pick 2); the same file where it holds one, or its sibling has not come. */
function withMain(file: LayoutFile, moment: string | null | undefined, sibling: (moment: string) => LayoutFile | null): LayoutFile {
  const ride = file.elements.find((el) => el.text_key === title.RIDE);
  const from = returningOf(moment);
  if (ride === undefined || ride.box === undefined || from === null || file.elements.some((el) => el.text_key === title.MAIN_MENU)) return file;
  const model = sibling(from)?.elements.find((el) => el.text_key === title.MAIN_MENU);
  if (model === undefined) return file;
  const gap = shapes[file.shape]!.gap_min;
  const at = boxOf(ride);
  const clear = things(file.elements).filter((el) => el !== ride && !isPicture(el));
  const holds = (box: Box): boolean => inside(box, file.shape) && !clear.some((el) => hits(box, boxOf(el)));
  const under: Box = [at[X], at[Y] + at[H] + gap, at[W], at[H]];
  const over: Box = [at[X], at[Y] - gap - at[H], at[W], at[H]];
  const box = holds(under) ? under : holds(over) ? over : null;
  if (box === null) return file;
  const main: LayoutElement = { ...structuredClone(model), name: REVIEW_MAIN, box: [...box] };
  // RIDE leads on a fresh save's Title: the focus opens on it, as without the door.
  delete (main as { focus?: unknown }).focus;
  return { ...file, elements: laidIn(file.elements, main, ride) };
}

/**
 * The bands a new piece of the door may stand in (pick 3), in their order: where each begins and how wide it is.
 * Null where the screen has no leading button.
 */
function bandsOf(file: LayoutFile, all: readonly LayoutElement[]): { x: number; y: number; width: number }[] | null {
  const lead = all.find(leads);
  if (lead === undefined) return null;
  const gap = shapes[file.shape]!.gap_min;
  const d = designBox(file.shape);
  const at = boxOf(lead);
  const column = all.filter((e) => !isPicture(e) && boxOf(e)[X] < at[X] + at[W] && at[X] < boxOf(e)[X] + boxOf(e)[W]);
  const low = Math.max(...column.map((e) => boxOf(e)[Y] + boxOf(e)[H]));
  const lettering = all.find((e) => e.name === 'lettering divider') ?? all.find((e) => e.name === 'lettering word');
  const word = all.find((e) => e.name === 'lettering word');
  const wallet = all.find((e) => e.name === 'wallet');
  const rider = all.find(isPicture);
  const bands: ({ x: number; y: number; width: number } | null)[] = [
    { x: at[X], y: low + gap, width: at[W] },
    lettering === undefined || word === undefined ? null : { x: boxOf(word)[X], y: boxOf(lettering)[Y] + boxOf(lettering)[H] + gap, width: boxOf(word)[W] },
    { x: at[X], y: low + gap, width: d.x + d.width - at[X] },
    ((): { x: number; y: number; width: number } | null => {
      if (wallet === undefined) return null;
      const w = boxOf(wallet);
      const beside = all.filter((e) => !isPicture(e) && boxOf(e)[X] < w[X] && boxOf(e)[Y] < w[Y] + w[H] && w[Y] < boxOf(e)[Y] + boxOf(e)[H]);
      const left = Math.max(d.x - gap, ...beside.map((e) => boxOf(e)[X] + boxOf(e)[W])) + gap;
      return { x: left, y: w[Y], width: w[X] - gap - left };
    })(),
    rider === undefined ? null : { x: boxOf(rider)[X], y: boxOf(rider)[Y] + boxOf(rider)[H] + gap, width: boxOf(rider)[W] },
  ];
  return bands.filter((b) => b !== null && b.width > 0) as { x: number; y: number; width: number }[];
}

/**
 * A file with the pieces `make` gives for the first band that holds them: inside the design box and on no thing
 * of the screen, first with the rider's picture kept clear as well, then with the pieces let over it. The same
 * file where no band holds them. Given more than one maker, a band is asked of each in their order before the
 * next band is: the first that it holds stands.
 */
type Make = (x: number, y: number, width: number) => LayoutElement[] | null;
function placed(file: LayoutFile, makes: Make | readonly Make[], under?: LayoutElement, overPictures = true): LayoutFile {
  const all = things(file.elements);
  const own = bandsOf(file, all);
  if (own === null) return file;
  // `under`: a piece the door laid before; the first band is the one under it by the kit's least gap, as wide as it.
  const bands = under === undefined ? own : [{ x: boxOf(under)[X], y: boxOf(under)[Y] + boxOf(under)[H] + shapes[file.shape]!.gap_min, width: boxOf(under)[W] }, ...own];
  // `overPictures` false: the pieces are laid clear of every picture or not at all (the block, pick 5 (d)).
  for (const overPicture of overPictures ? [false, true] : [false]) {
    for (const band of bands) {
      for (const make of typeof makes === 'function' ? [makes] : makes) {
        const pieces = make(band.x, band.y, band.width);
        if (pieces === null || pieces.some((p) => !inside(boxOf(p), file.shape))) continue;
        if (pieces.some((p) => all.some((e) => (!overPicture || !isPicture(e)) && hits(boxOf(p), boxOf(e))))) continue;
        return { ...file, elements: pieces.reduce((els, p) => laidIn(els, p), file.elements) };
      }
    }
  }
  return file;
}

/** A line of small words as wide as given, as high as its words need; null where the widths' table has not come. */
function wordsAt(file: LayoutFile, name: string, said: { text_key: string } | { text: string }, style: string, x: number, y: number, width: number): LayoutElement | null {
  if (!(width > 0)) return null;
  const made: LayoutElement = { name, box: [x, y, width, 0], style, size: shapes[file.shape]!.label_min, scales: true, ...said };
  const need = needOf(made, file);
  if (need === null) return null;
  return { ...made, box: [x, y, width, need.height], lines: need.lines };
}

/** The Title or Main with the line (pick 3); the same file where no band holds it, or the widths' table has not come. */
function withLine(file: LayoutFile): LayoutFile {
  const said = { text_key: REVIEW_LINE };
  return placed(file, (x, y, width) => {
    const line = wordsAt(file, REVIEW_NAME, said, 'small', x, y, width);
    return line === null ? null : [line];
  });
}

/**
 * Whether the block of the choice may lie over a picture of the screen (the rider's layer) where no band holds
 * it clear of one. PICK 5 (d) (the lead's order of Dec 9, 2026, 1:35 AM MT, sa9 (b), row O2207: "where the block
 * is laid the plate lies over no picture, in every carried file; your pick how (another place, a narrower plate,
 * or the block left off where no room holds it; say which and its undo)"): THE BLOCK IS LEFT OFF where no band
 * holds it clear of every picture; the door's line stands without it, as where no band holds it at all (pick 5
 * (b)). Before it is left off the block is tried with no plate, which is narrower and lower by the plate's
 * edges. Another place than the five bands is NOT SEARCHED FOR. tests/app/review-plate.test.ts names the files
 * that lose the block. TO UNDO: this one word, true.
 */
const BLOCK_OVER_PICTURES = false;

/**
 * The Title or Main with the door's choice (pick 5): the caption, and under it by the kit's least gap the rows
 * of the list side by side, each as wide as the others and as high as a chip of the family, its words on one
 * line; under them all the kit's plate, as wide as the band, the caption and the rows in from each of its edges
 * by the inset of the kit (pick 5 (a)); where a band does not hold the plate so, the caption stands on the rows
 * with no gap (a row's words stand in the middle of its height, so the lines stay apart); where it does not
 * hold it so either (a row's words would break), the plate reaches past the band's right end by its two insets
 * and the words keep the band's whole width, first with the gap, then with none. Where no band holds
 * the block with its plate, the block alone, as wide as its band. Where no band holds it so either, all of these
 * again with the row of today as wide as its own words (pick 5 (e)). Never over a picture (`BLOCK_OVER_PICTURES`).
 * The same file where the data holds no list, or no band holds the block.
 */
function withChoice(file: LayoutFile, zoom: Zoom): LayoutFile {
  if (zoom.rows.length === 0) return file;
  const shape = shapes[file.shape]!;
  const gap = shape.gap_min;
  const block = (plated: boolean, air: number, past = false, own = false): Make => (left, up, across) => {
    const pad = plated ? kitInset({ part: ZOOM_PLATE_PART }, file) : 0;
    // `past`: the plate reaches past the band's right end by its two insets, so the words keep the band's whole width.
    const [x, y, width] = [left + pad, up + pad, past ? across : across - pad - pad];
    const caption = wordsAt(file, ZOOM_CAPTION_NAME, { text: zoomCaption(zoom.chosen) }, ZOOM_STYLE.row, x, y, width);
    if (caption === null) return null;
    const each = (width - gap * (zoom.rows.length - 1)) / zoom.rows.length;
    if (each < shape.sizes.chip.min_w) return null;
    const top = y + boxOf(caption)[H] + air;
    const rowAt = (i: number, value: number, at: number, wide: number, today = zoom.today): LayoutElement => {
      const ridden = zoom.ridden.includes(value);
      const style = !ridden ? ZOOM_STYLE.unridden : value === zoom.chosen ? ZOOM_STYLE.chosen : ZOOM_STYLE.row;
      return {
        name: zoomName(i), role: 'chip', control: zoomControl(i), box: [at, top, wide, shape.sizes.chip.h],
        style, size: shape.label_min, scales: true, text: zoomLabel(value, today), ...(ridden ? {} : { off: true }),
      };
    };
    // `own` (pick 5 (e)): the row of today as wide as its own words, up to the next whole unit, and the others
    // sharing what is left. Null where no row is today's, where the equal share already holds its words (the
    // equal makers have answered for that), or where the others would fall under a chip's least width beside
    // the LONGEST of the rows read as today: so whether a file holds the choice never hangs on which row is
    // today's, only how wide that row stands.
    let wide = zoom.rows.map(() => each);
    if (own) {
      const today = zoom.rows.indexOf(zoom.today);
      const others = zoom.rows.length - 1;
      const needs = zoom.rows.map((value, i) => wordWidth(rowAt(i, value, x, each, value), file));
      const need = today < 0 ? null : needs[today]!;
      if (need === null || others === 0 || needs.includes(null) || Math.ceil(need) <= each) return null;
      const shareBeside = (words: number): number => (width - gap * others - Math.ceil(words)) / others;
      if (shareBeside(Math.max(...(needs as number[]))) < shape.sizes.chip.min_w) return null;
      wide = zoom.rows.map((_, i) => (i === today ? Math.ceil(need) : shareBeside(need)));
    }
    const rows: LayoutElement[] = [];
    let at = x;
    for (const [i, value] of zoom.rows.entries()) {
      // Equal rows stand where they stood, by the same sum (no box of a file that held the block moves).
      const row = rowAt(i, value, own ? at : x + i * (each + gap), wide[i]!);
      if (needOf(row, file)?.lines !== 1) return null;
      rows.push(row);
      at += wide[i]! + gap;
    }
    if (!plated) return [caption, ...rows];
    // The plate first, so it is drawn under the words: it says nothing and takes no press.
    const plate: LayoutElement = { name: ZOOM_PLATE_NAME, part: ZOOM_PLATE_PART, box: [left, up, width + pad + pad, top + shape.sizes.chip.h + pad - up] };
    return [plate, caption, ...rows];
  };
  const under = file.elements.find((el) => el.name === REVIEW_NAME);
  const plated = placed(file, [block(true, gap), block(true, 0), block(true, gap, true), block(true, 0, true)], under, BLOCK_OVER_PICTURES);
  const equal = plated !== file ? plated : placed(file, block(false, gap), under, BLOCK_OVER_PICTURES);
  if (equal !== file) return equal;
  // Pick 5 (e): no band holds the block with equal rows; the same makers, the row of today as wide as its words.
  const wider = placed(file, [block(true, gap, false, true), block(true, 0, false, true), block(true, gap, true, true), block(true, 0, true, true)], under, BLOCK_OVER_PICTURES);
  return wider !== file ? wider : placed(file, block(false, gap, false, true), under, BLOCK_OVER_PICTURES);
}

/** The setting of addendum 034, by its name: the row the door opens at. The review copy's alone. */
const REVIEW_START = 'field_zoom_review_start';

/** The door. `packs` is the list of the packs that lie beside the page, `data` the rules' data; by default the game's own. */
export function reviewDoor(packs: readonly string[] = PACKS, data: SimData = buildData()): ReviewDoor {
  // The door's one choice (pick 5), kept here with the door and nowhere else (addendum 032, rule 5: "no part of
  // the account's record"). No row is typed: the list, the row of today and the rows ridden are read.
  const rows = fieldZoomChoices(data);
  const ridden = fieldZoomRidden(data);
  const today = fieldZoomStart({} as RunStart, data);
  // Addendum 034, rule 1 (kit/addenda/034-the-review-copy-opens-closer.md): "The door opens with the working pick
  // chosen... Where the door may not offer that row (rule 7 of addendum 032: no test has ridden it) or the list
  // does not hold it, the door opens with none chosen, as before." The pick is the setting's row, read by its name
  // and nowhere else in src (rule 3: the store build holds no reading of it); it stands anew each time the copy
  // opens (rule 2), since the choice lives here in memory.
  const pick = (data.tables.settings as Record<string, { value?: unknown } | undefined>)[REVIEW_START]?.value;
  let chosen: number | null = typeof pick === 'number' && rows.includes(pick) && ridden.includes(pick) ? pick : null;
  /** A row pressed: chosen, or let go where it was the one chosen; null where the control is no row that takes a press. */
  const pressed = (control: string): boolean | null => {
    const row = rows.findIndex((_, i) => zoomControl(i) === control);
    if (row < 0) return null;
    const value = rows[row]!;
    if (!ridden.includes(value)) return false;
    chosen = chosen === value ? null : value;
    return true;
  };
  /** A screen's own presses, and before them the rows of the choice: the screen stays and is laid anew. */
  const chooses = (press: RoadScreen['press']): RoadScreen['press'] => (view, control, where) => {
    const took = pressed(control);
    // The view is handed on as a copy: a press that hands on the very view moved nothing (src/app/core.ts `take`).
    return took === null ? press(view, control, where) : took ? { kind: 'stay', view: { ...(view as object) } } : null;
  };
  const loaded = map.LANDS.filter((l) => packs.includes(packOf(l.code)));
  const lands = loaded.map((l) => l.number);
  const codes = loaded.map((l) => l.code);
  const own = { title: ROADS['title']!, main: ROADS['main_menu']!, map: ROADS['world_map']!, land: ROADS['land_view']! };
  const roads: Record<string, RoadScreen> = {
    // A fresh save's Title opens Main (pick 2); every other press is the Title's own, RIDE's too.
    title: {
      ...own.title,
      press: chooses((view, control, where) =>
        control === title.MAIN_MENU && (view as title.TitleView).fresh ? { kind: 'open', view, screen: OPENS.main } : own.title.press(view, control, where)),
    },
    // Main holds the door's choice as the Title does; every other press is Main's own.
    main_menu: { ...own.main, press: chooses(own.main.press) },
    // The World Map holds the loaded lands open; the Land view of one of them holds every level open to START.
    world_map: { ...own.map, view: (account, was, where) => ({ ...(own.map.view(account, was, where) as map.MapView), open: lands }) },
    land_view: {
      ...own.land,
      view: (account, was, where) => {
        const view = own.land.view(account, was, where) as land.LandView;
        return codes.includes(view.land) ? { ...view, open: true } : view;
      },
    },
  };
  return {
    lands,
    roads,
    lay(file, screen, sibling) {
      if (screen.id !== 'title' && screen.id !== 'main_menu') return file;
      return withChoice(withLine(screen.id === 'title' ? withMain(file, screen.moment, sibling) : file), { rows, ridden, today, chosen });
    },
    fieldZoom: () => chosen,
    atStart(start) {
      if (chosen === null) delete start.fieldZoomStart;
      else start.fieldZoomStart = chosen;
    },
  };
}
