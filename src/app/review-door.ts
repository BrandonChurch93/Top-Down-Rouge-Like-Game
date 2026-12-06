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
// 4. WHAT A LEVEL LOOKS LIKE is not changed: the lane's seals, its fog and the knight stand as the account has
//    them (a level past the one to win next keeps its locked seal), and START answers on every one of them.
import rules from '../data/ui/rules.json';
import { OPENS } from '../ui/binders/g2/deeds';
import * as land from '../ui/binders/land_view';
import * as title from '../ui/binders/title';
import * as map from '../ui/binders/world_map';
import type { LayoutElement, LayoutFile } from '../ui/layouts';
import { needOf } from '../ui/own-words';
import { designBox } from '../ui/window-rule';
import type { Family } from '../ui/window-rule';
import { hasWords } from '../ui/words';
import { packOf } from '../world/index';
import { PACKS } from '../world/sheets/load';
import { ROADS } from './roads';
import type { RoadScreen } from './roads';

/** The word of the build's environment that opens the door, and the value that gives it (src/app/main.ts reads them). */
export const REVIEW_WORD = 'VITE_REVIEW_COPY';
/** The key of the line (ordered of the data builder by the lead, Dec 5, 2026, 12:06 AM MT). */
export const REVIEW_LINE = 'menu.review.open_levels';
/**
 * STAND-IN, until the data holds `REVIEW_LINE`: the lead's working words (12:07 AM MT), a local copy of that one
 * row, as the lead ordered at 12:06 AM MT. Where the table holds the key this is not read.
 */
export const REVIEW_LINE_STAND_IN = 'Review copy: every loaded level is open.';
/** The name of the line's element: a built game that holds this name holds the door. */
export const REVIEW_NAME = 'review line (the review door of the play copy, src/app/review-door.ts)';
/** The name of the borrowed button. */
export const REVIEW_MAIN = 'MAIN MENU (the review door)';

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
}

const [X, Y, W, H] = [0, 1, 2, 3] as const;
type Box = readonly [number, number, number, number];
const shapes = rules.shapes as unknown as Record<string, { gap_min: number; label_min: number }>;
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

/** The Title or Main with the line (pick 3); the same file where no band holds it, or the widths' table has not come. */
function withLine(file: LayoutFile): LayoutFile {
  const all = things(file.elements);
  const lead = all.find(leads);
  if (lead === undefined) return file;
  const shape = shapes[file.shape]!;
  const gap = shape.gap_min;
  const d = designBox(file.shape);
  const said = hasWords(REVIEW_LINE) ? { text_key: REVIEW_LINE } : { text: REVIEW_LINE_STAND_IN };
  const el = (x: number, y: number, width: number): LayoutElement | null => {
    if (!(width > 0)) return null;
    const made: LayoutElement = { name: REVIEW_NAME, box: [x, y, width, 0], style: 'small', size: shape.label_min, scales: true, ...said };
    const need = needOf(made, file);
    if (need === null) return null;
    return { ...made, box: [x, y, width, need.height], lines: need.lines };
  };
  const at = boxOf(lead);
  const column = all.filter((e) => !isPicture(e) && boxOf(e)[X] < at[X] + at[W] && at[X] < boxOf(e)[X] + boxOf(e)[W]);
  const low = Math.max(...column.map((e) => boxOf(e)[Y] + boxOf(e)[H]));
  const lettering = all.find((e) => e.name === 'lettering divider') ?? all.find((e) => e.name === 'lettering word');
  const word = all.find((e) => e.name === 'lettering word');
  const wallet = all.find((e) => e.name === 'wallet');
  const rider = all.find(isPicture);
  const bands: (() => LayoutElement | null)[] = [
    () => el(at[X], low + gap, at[W]),
    () => (lettering === undefined || word === undefined ? null : el(boxOf(word)[X], boxOf(lettering)[Y] + boxOf(lettering)[H] + gap, boxOf(word)[W])),
    () => el(at[X], low + gap, d.x + d.width - at[X]),
    () => {
      if (wallet === undefined) return null;
      const w = boxOf(wallet);
      const beside = all.filter((e) => !isPicture(e) && boxOf(e)[X] < w[X] && boxOf(e)[Y] < w[Y] + w[H] && w[Y] < boxOf(e)[Y] + boxOf(e)[H]);
      const left = Math.max(d.x - gap, ...beside.map((e) => boxOf(e)[X] + boxOf(e)[W])) + gap;
      return el(left, w[Y], w[X] - gap - left);
    },
    () => (rider === undefined ? null : el(boxOf(rider)[X], boxOf(rider)[Y] + boxOf(rider)[H] + gap, boxOf(rider)[W])),
  ];
  for (const overPicture of [false, true]) {
    for (const band of bands) {
      const line = band();
      if (line === null || !inside(boxOf(line), file.shape)) continue;
      if (all.some((e) => (!overPicture || !isPicture(e)) && hits(boxOf(line), boxOf(e)))) continue;
      return { ...file, elements: laidIn(file.elements, line) };
    }
  }
  return file;
}

/** The door. `packs` is the list of the packs that lie beside the page; by default the game's own. */
export function reviewDoor(packs: readonly string[] = PACKS): ReviewDoor {
  const loaded = map.LANDS.filter((l) => packs.includes(packOf(l.code)));
  const lands = loaded.map((l) => l.number);
  const codes = loaded.map((l) => l.code);
  const own = { title: ROADS['title']!, map: ROADS['world_map']!, land: ROADS['land_view']! };
  const roads: Record<string, RoadScreen> = {
    // A fresh save's Title opens Main (pick 2); every other press is the Title's own, RIDE's too.
    title: {
      ...own.title,
      press: (view, control, where) =>
        control === title.MAIN_MENU && (view as title.TitleView).fresh ? { kind: 'open', view, screen: OPENS.main } : own.title.press(view, control, where),
    },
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
      return withLine(screen.id === 'title' ? withMain(file, screen.moment, sibling) : file);
    },
  };
}
