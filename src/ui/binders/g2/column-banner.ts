// THE STORE AND THE UPGRADES UNDER THE SAVE'S BANNER, WHERE A PANEL STANDS BESIDE THE LIST (the keeper's row
// O3466; rule BN, game-plan/SCREENS-menus.md l.511: "directly under the header bar where the view has one ...
// What is under it moves down by its height and a scrolling frame gives the room; a fixed dock does not move";
// the lead's sb94 (5)(b), in the row's words: "the panel is a fixed dock by BN's own words and does not move;
// the banner stands under the header over the column of the list alone, as wide as that column, and the list
// gives the room").
//
// THE FAULT. The banner's law (src/ui/save-banner.ts, way 2; the scaffold builder's, as built) moves down every
// piece that begins under a view's header and lets the list give the room. On the computer, the iPad and the
// sideways phone the Store and the Upgrades hold a panel beside their list (the thing picked with its BUY; the
// purchase picked with BUY and REFUND) that is as high as the list and gives nothing: moved down it would end
// lower than the view ends, and the law leaves the file as it was. So no file of those three windows took the
// banner (MEASURED Dec 13, 2026 by tests/ui/binders/column-banner.test.ts before this stood), and a player whose
// storage refuses, or whose profile another page took, read nothing of it in the shop and at the forge and had
// neither Retry save nor Export code there.
//
// THE CURE is the row's: the panel is not moved. The banner takes the top of the list's own window, as wide as
// that window; the list begins the banner's height and the shape's space under a banner lower and is shorter by
// as much; nothing else of the view is touched. The banner is laid last, as the law lays one, and a file that
// holds it is left as it is by the law (its way OWN), which still turns it to its changed state.
//
// PICK O3466-1 (SCREENS-menus.md l.511 says where the banner stands and what gives the room; it is silent on a
// banner narrower than the page; the row says "as wide as that column"): THE BANNER AS WIDE AS A LIST IS THE
// LIBRARY'S OWN BANNER COMPOSED AT THAT WIDTH, not the page's banner made narrower. At a list's width the
// sentence breaks, and where it does not stand on two lines beside the buttons the buttons take a row under it
// (the library's rule, research/round7/compose/dk/chrome.py `banner`, SHARED S3; KIT-GAP-RULINGS G9), so the
// plate is higher than the page's. COUNTED before this stood (a probe, STATED): the page's banner narrowed to
// the list's frame holds its sentence on the lines its plate has on 180 of 540 of a file and a banner of the
// Store's three windows; the library's own at that width is laid on 494. The forms are made by
// pipeline/compose/column_banner.py into ./column-banners.json, for every width a list of the two screens has
// in a carried file. Undo: take `columnBannered` out of the two binders; the law then answers as before.
// PICK O3466-2 (the row says "the column of the list"; the plan names no frame): THE COLUMN IS THE LIST'S OWN
// WINDOW. The Store's list stands in a frame of the kit and the Upgrades' in the forge's panel with the rest;
// the banner lies inside that frame at the top of the window, and the frame is not moved or made shorter, so
// one piece changes and one is added. Undo: as above.
// PICK O3466-3 (BN: "a scrolling frame gives the room"; the law's own bound, save-banner.ts `underHeader`: "A
// list keeps its tallest row whole"): ON THE SIDEWAYS STORE take the missing height from blank space around
// stacked banner rows if it suffices, otherwise from the picture wells above the names in the grid. The first
// shelf starts at the window's top; every shelf can scroll wholly into view. No change to a file that fit.
// PICK O3466-4 (BN is the law's wherever it has a way): WHERE NO PIECE STANDS BESIDE THE LIST (the upright
// phone: the panel stands under the list, a dock by the law's own reading) THIS HAND LAYS NOTHING and the law
// lays the banner directly under the header as before.
//
// No word and no number of the game is typed here: the banner's words and offers are the form's own keys, the
// measures the form's and the file's.
import type { Binder } from '../../bind';
import { pctOf } from '../../chest-extras';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { BANNER_PART } from '../../save-banner';
import { BANNER_FORM, troubleOf } from './banner-room';
import made from './column-banners.json';
import type { Banner } from './trouble';

type Box = [number, number, number, number];
const boxOf = (el: LayoutElement): Box => el.box as Box;
const foot = (b: Box): number => b[1] + b[3];
const end = (b: Box): number => b[0] + b[2];
/** Less than this of a unit of the layout is the arithmetic's own. */
const EDGE = Math.sqrt(Number.EPSILON);
const meets = (a: Box, b: Box): boolean => a[0] < end(b) - EDGE && end(a) > b[0] + EDGE && a[1] < foot(b) - EDGE && foot(a) > b[1] + EDGE;
const holds = (outer: Box, inner: Box): boolean => inner[0] >= outer[0] - EDGE && inner[1] >= outer[1] - EDGE && end(inner) <= end(outer) + EDGE && foot(inner) <= foot(outer) + EDGE;
const inSight = (el: LayoutElement): boolean => el.box !== undefined && el.hidden !== true;
/** A list that scrolls down: what gives a banner its room (save-banner.ts, `givesRoom`). */
const isList = (el: LayoutElement): boolean => el.clip === 'y';

/** A banner composed at a list's width: the width, the space the shape keeps under a banner, and the banner's piece with its box begun at the corner. */
export interface ColumnForm { width: number; gap: number; banner: LayoutElement }
/** The made forms (pipeline/compose/column_banner.py): by shape, Text size in per cent and the library's name of the banner. */
const FORMS = made.forms as unknown as Readonly<Record<string, Readonly<Record<string, Readonly<Record<string, readonly ColumnForm[]>>>>>>;

/** The form of a trouble's banner as wide as `width` in a file's shape at its Text size, or null where none is made. */
export function columnForm(file: Pick<LayoutFile, 'shape' | 'text_scale'>, trouble: Banner, width: number): ColumnForm | null {
  return FORMS[file.shape]?.[String(pctOf(file.text_scale))]?.[BANNER_FORM[trouble]]?.find((form) => Math.abs(form.width - width) < EDGE) ?? null;
}

/** Every piece in sight with its box in the file's own units: a child's box is told from its parent's corner. */
function pieces(list: readonly LayoutElement[], x = 0, y = 0): { el: LayoutElement; box: Box }[] {
  return list.flatMap((el) => {
    if (!inSight(el)) return [];
    const b = boxOf(el);
    const box: Box = [x + b[0], y + b[1], b[2], b[3]];
    return [{ el, box }, ...pieces(el.children ?? [], box[0], box[1])];
  });
}

/** Keep the sentence and the offers at their made sizes. Share the remaining air above, between and below. */
function packBanner(banner: LayoutElement, need: number): boolean {
  const [words, ...offers] = banner.children ?? [];
  if (!words?.box || !offers.length || offers.some((o) => !o.box || boxOf(o)[1] < foot(boxOf(words)))) return false;
  const plate = boxOf(banner);
  const line = boxOf(words);
  const air = (plate[3] - need - line[3] - Math.max(...offers.map((o) => boxOf(o)[3]))) / 3;
  if (air <= 0) return false;
  plate[3] -= need;
  line[1] = air;
  for (const offer of offers) boxOf(offer)[1] = foot(line) + air;
  return true;
}

/** Work on a copy. Tiles on one shelf give the height only once, including in the binder's added found stock.
 * The placeholder well is a sibling inset in its tile, not another shelf. Headings keep their gaps. */
function fitStock(stock: LayoutElement, cut: number, height: number): boolean {
  const rows = stock.children ?? [];
  const tiles = rows.filter((r) => r.role === 'row');
  if (!tiles.length || stock.content_h === undefined || rows.some((r) => !r.box)) return false;
  const levels = [...new Set(tiles.map((r) => boxOf(r)[1]))];
  const top = Math.min(...levels);
  const bottom = () => Math.max(...rows.map((r) => foot(boxOf(r))));
  const trailing = stock.content_h - bottom();
  for (const row of rows) {
    const b = boxOf(row);
    const art = row.name === 'PLACEHOLDER ART';
    const prior = levels.filter((y) => y < b[1]).length - (art ? 1 : 0);
    b[1] -= top + prior * cut;
    if (cut > 0 && (row.role === 'row' || art)) {
      b[3] -= cut;
      for (const part of row.children ?? []) {
        if (!part.box) return false;
        const p = boxOf(part);
        if (art || part.picture !== undefined || part.name.endsWith(' gold rim')) p[3] -= cut;
        else if (!part.name.endsWith(' tag')) p[1] -= cut;
        if (p[3] <= 0 || !holds([0, 0, b[2], b[3]], p)) return false;
      }
    }
    if (b[1] < 0 || b[3] <= 0 || b[3] > height + EDGE) return false;
  }
  stock.content_h = bottom() + trailing;
  if (stock.scroll !== undefined) stock.scroll = Math.max(0, Math.min(stock.scroll, stock.content_h - height));
  return true;
}

/**
 * The banner of `trouble` laid over the list named `name` of a view as bound, in place: true where it was laid.
 * Left as it is: a view that holds the banner, one with no such list in sight, one with no piece beside the
 * list (PICK O3466-4), one whose list's width has no form, one whose list has not the height (PICK O3466-3),
 * and one where a piece that is neither a ground nor a frame around the list stands where the banner would.
 */
export function underColumnBanner(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, trouble: Banner, name: string): boolean {
  if (elements.some((el) => el.part === BANNER_PART)) return false;
  const list = elements.find((el) => el.name === name && isList(el) && inSight(el));
  if (list === undefined) return false;
  const was = boxOf(list);
  // The view but its grounds and the frames the list stands in: what the banner may not lie on, and what may stand beside the list.
  const rest = elements.filter((el) => el !== list && inSight(el) && el.bleed !== true && !holds(boxOf(el), was));
  if (!rest.some((el) => { const b = boxOf(el); return b[1] < foot(was) - EDGE && foot(b) > was[1] + EDGE && (b[0] >= end(was) - EDGE || end(b) <= was[0] + EDGE); })) return false;
  const form = columnForm(file, trouble, was[2]);
  if (form === null) return false;
  const banner = structuredClone(form.banner);
  const room = was[3] - form.gap - boxOf(banner)[3];
  if (room <= 0) return false;
  const rows = (list.children ?? []).filter(inSight).map((row) => boxOf(row)[3]);
  const need = Math.max(0, ...rows) - room;
  let stock: LayoutElement | undefined;
  if (need > EDGE) {
    if (file.shape !== 'sideways_phone' || name !== 'stock') return false;
    stock = structuredClone(list);
    const cut = packBanner(banner, need) ? 0 : need;
    if (!fitStock(stock, cut, room + need - cut)) return false;
  }
  const high = boxOf(banner)[3];
  const step = high + form.gap;
  const box: Box = [was[0], was[1], was[2], high];
  if (pieces(rest).some((p) => meets(p.box, box))) return false;
  if (stock) Object.assign(list, stock);
  list.box = [was[0], was[1] + step, was[2], was[3] - step];
  elements.push({ ...banner, box });
  return true;
}

/**
 * A binder that lays the save's banner over its list where a panel stands beside it: after the binder's own
 * work, under the trouble its siblings were handed under (./banner-room.ts `troubleOf`: the page's way, src/app/
 * game.ts), over the list of that name. With no trouble the binder is the one given.
 */
export const columnBannered = (bind: Binder, list: string): Binder => (elements, ctx) => {
  bind(elements, ctx);
  const trouble = troubleOf(ctx.sibling);
  if (trouble !== null) underColumnBanner(elements, ctx.file, trouble, list);
};
