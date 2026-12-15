// THE WORLD MAP UNDER THE SAVE'S BANNER (the keeper's row O3465; rule BN, game-plan/SCREENS-menus.md l.511: the
// banner "stands at the top of the design box" of every screen while the trouble stands; the lead's idle16 of
// Dec 12, 2026: "your pick (lands and painting move down by the step, and the map travels by that step on
// computer and iPad too) stands as a working pick").
//
// THE FAULT. The banner's law (src/ui/save-banner.ts, way 2; the scaffold builder's, as built) lays the banner
// under a view's header where a list that scrolls down (`clip: "y"`) gives the room. The World Map holds no
// such list: under its header stand the map's own windows, which move by the file's own word (`content_h`,
// `content_w`; a window that moves both ways gives no room by the law's PICK D). So no file of the World Map
// took the banner (MEASURED Dec 13, 2026 by tests/ui/binders/world-map-banner.test.ts before this stood: 156 of
// 156 of a file and a trouble left as they were), and a player whose storage refuses, or whose profile another
// page took, read nothing of it on the map and had neither Retry save nor Export code there.
//
// THE CURE is the map's own hand, after every other hand of its binder: under a trouble (`troubleOf`,
// ./banner-room.ts) the banner of the notices' composed form is laid under the header by the gap that form
// leaves under its own, and THE MAP GIVES THE ROOM. The file then holds the kit's `banner.save` itself, so the
// law leaves it as it is (its way `own`) and gives the storage's banner its changed state in it.
//   THE STEP is the banner's height and that gap, as the law's.
//   THE WINDOWS OF THE MAP under the header (the lands; on the sideways phone the picked plaque's halo too)
//     begin lower by the step and are shorter by it: their foot stays, and what they hold stands in them as it
//     stood.
//   THE PAINTING (the window that begins over the header: the map painted edge to edge) keeps its box and all it
//     holds is lower by the step, so each land stands on its painted place. PICK O3465-1: the band the painting
//     leaves bare at the view's top (the step, behind the header) shows the file's own backdrop, the kit's iron
//     floor. THE UNDO: begin the painting where it began and let the lands begin a step into their travel,
//     which wants the page's place of the map told by the binder (src/ui/bind.ts holds no such word).
//   WHERE THE MAP TRAVELS DOWN (a window cut on both sides: the computer, the iPad, the upright phone) each of
//     its windows travels further by the step: a window that held all it shows now travels by the step alone
//     (the computer, the iPad at the first Text size), and the painting's length grows by the step, so they
//     keep one length and move as one (src/ui/compose.ts, `lead`). What the banner's band hides at rest is whole
//     at the travel's end. PICK O3465-2: the lands' window then carries the scroll bar a window that travels down
//     carries by the rule (LR304), on the computer and the iPad as on the upright phone.
//   WHERE IT DOES NOT (cut at its sides alone: the sideways phone, whose map pans left and right, l.517) the
//     lands must stand whole in the shorter window, and THE COLUMN BESIDE THE MAP (the land tip's panel, from the
//     header's foot to the view's foot) is lower by the step and shorter by it: the pieces over its widest free
//     gap go down by the step where that gap, less the step, is still no narrower than any other gap of the
//     column; else all of them where the free room at the column's foot, less the step, is no less than the
//     room at its top. PICK O3465-3: no travel down is added there (the pan bar the file draws is tied to the one
//     way). Where neither holds, or the lands do not fit, NOTHING is laid: the file is left as it is, the law
//     then leaves it too, and the map stands with no banner as before (NOT DONE; the files are named in
//     tests/ui/binders/world-map-banner.test.ts, `NOT_LAID`).
//   THE DOCK (all that begins at or under the lands' foot: the land tip of the three other windows, the key
//     legend, the pan bar) and the header stay.
// The banner lies on no piece: one it would lie on, a window with no height to give, or two pieces that would
// meet and did not, lays nothing.
//
// THE FORM is read where it is on hand (PICK O3465-4, as ./first-chest-lesson.ts C1): under Node and in the dev
// page the notices' files are this module's own; in the built page it is the file the page holds
// (src/ui/layouts.ts `heldLayout`). Until it has come nothing is laid here; the banner's law then asks for it
// (src/app/game.ts: "Until that form has come the screen is not laid"), and the map is laid again with it.
//
// No word and no number of the game is typed here: the banner, its gap and every box are the carried files' own.
import type { Binder } from '../../bind';
import { pctOf } from '../../chest-extras';
import { heldLayout, layoutPath } from '../../layouts';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { BANNER_PART, HEADER_PART, bannerForm, bannerIn } from '../../save-banner';
import { troubleOf } from './banner-room';
import type { Banner } from './trouble';

type Box = [number, number, number, number];
const boxOf = (el: LayoutElement): Box => el.box as Box;
const foot = (b: Box): number => b[1] + b[3];
/** Two edges nearer than this are one edge (as the banner's law reads them, src/ui/save-banner.ts `EDGE`). */
const EDGE = Math.sqrt(Number.EPSILON);
const meets = (a: Box, b: Box): boolean => a[0] < b[0] + b[2] - EDGE && a[0] + a[2] > b[0] + EDGE && a[1] < foot(b) - EDGE && foot(a) > b[1] + EDGE;
const holds = (outer: Box, inner: Box): boolean => inner[0] >= outer[0] - EDGE && inner[1] >= outer[1] - EDGE && inner[0] + inner[2] <= outer[0] + outer[2] + EDGE && foot(inner) <= foot(outer) + EDGE;
const inSight = (el: LayoutElement): boolean => el.box !== undefined && el.hidden !== true;
/** A window of the map: it cuts what it holds on both sides or at its sides alone, and moves by the file's own word. */
const isWindow = (el: LayoutElement): boolean => el.box !== undefined && (el.clip === true || el.clip === 'x');
/** A window cut on both sides travels down wherever its file gives it a length (src/ui/compose.ts). */
const travelsDown = (el: LayoutElement): boolean => el.clip === true;
/** A line of the painting names its two points (x, y, x, y) in place of a box (src/ui/compose.ts `lineOf`). */
type Line = LayoutElement & { points?: number[] };

const WHOLE: boolean = import.meta.env.SSR || import.meta.env.DEV;
const noticeFiles: Record<string, LayoutFile> = WHOLE ? import.meta.glob<LayoutFile>('../../layouts/save_notices/*.json', { import: 'default', eager: true }) : {};
/** A path of `layoutPath` begins at src/ui (`./layouts/...`); the same file's name from this folder is two steps further up. */
const fromHere = (path: string): string => `../..${path.slice('.'.length)}`;
/** The notices' composed form of a trouble's banner for a file's window and Text size, or null where none is on hand. */
function formOf(file: Pick<LayoutFile, 'shape' | 'text_scale'>, trouble: Banner): LayoutFile | null {
  const from = bannerForm(trouble);
  if (from === null) return null;
  const path = layoutPath(from.id, from.moment, file.shape, pctOf(file.text_scale));
  return noticeFiles[fromHere(path)] ?? heldLayout(path);
}

/** Every piece in sight of a list with its box in the file's own units (a child's box is told from its parent's corner). */
function pieces(list: readonly LayoutElement[], x = 0, y = 0): { el: LayoutElement; box: Box }[] {
  return list.flatMap((el) => {
    if (!inSight(el)) return [];
    const b = boxOf(el);
    const box: Box = [x + b[0], y + b[1], b[2], b[3]];
    return [{ el, box }, ...pieces(el.children ?? [], box[0], box[1])];
  });
}

/**
 * The pieces of the column beside the map that go down by the step, where the column has the room: those over
 * its widest free gap, or all of them; null where it has none. `inner` is all the column's frame holds.
 */
function lowered(frame: Box, inner: readonly LayoutElement[], step: number): Set<LayoutElement> | null {
  const seen = inner.filter(inSight).sort((a, b) => boxOf(a)[1] - boxOf(b)[1]);
  if (seen.length === 0) return new Set(inner);
  const top = boxOf(seen[0]!)[1] - frame[1];
  let reached = foot(boxOf(seen[0]!));
  /** The free gaps between the column's pieces, each with where the piece under it begins. */
  const gaps: { gap: number; from: number }[] = [];
  for (const el of seen.slice(1)) {
    const b = boxOf(el);
    if (b[1] > reached) gaps.push({ gap: b[1] - reached, from: b[1] });
    reached = Math.max(reached, foot(b));
  }
  const widest = gaps.reduce<{ gap: number; from: number } | null>((best, at) => (best === null || at.gap > best.gap ? at : best), null);
  if (widest !== null && widest.gap - step >= Math.max(0, ...gaps.filter((at) => at !== widest).map((at) => at.gap)) - EDGE) return new Set(inner.filter((el) => boxOf(el)[1] < widest.from - EDGE));
  return foot(frame) - reached - step >= top - EDGE ? new Set(inner) : null;
}

/**
 * The banner of a composed form laid on a World Map's elements, in place, the map giving the room (above).
 * False where it is not laid: the elements are then as they were given.
 */
export function mapUnderBanner(elements: LayoutElement[], form: LayoutFile): boolean {
  if (elements.some((el) => el.part === BANNER_PART)) return false;
  const held = bannerIn(form);
  const header = elements.find((el) => el.part === HEADER_PART && el.box !== undefined);
  if (held === null || header === undefined) return false;
  const [bx, , bw, bh] = boxOf(held.banner);
  // What begins at or under this line is under the banner.
  const line = foot(boxOf(header));
  const step = bh + held.gap;
  const box: Box = [bx, line + held.gap, bw, bh];
  const boxed = elements.filter((el) => el.box !== undefined);
  const under = boxed.filter((el) => boxOf(el)[1] >= line - EDGE);
  const windows = under.filter(isWindow);
  const paintings = boxed.filter((el) => isWindow(el) && !under.includes(el));
  if (windows.length === 0) return false;
  const dockFrom = Math.max(...windows.map((el) => foot(boxOf(el))));
  const down = windows.some(travelsDown);
  const moved = new Map<LayoutElement, Box>();
  for (const el of windows) {
    const [x, y, w, h] = boxOf(el);
    const kids = (el.children ?? []).filter(inSight).map(boxOf);
    // A window that travels down keeps its tallest piece whole; one that does not keeps every piece laid in it.
    const needs = kids.length === 0 ? 0 : travelsDown(el) ? Math.max(...kids.map((b) => b[3])) : Math.max(...kids.map(foot));
    if (h - step <= 0 || h - step < needs - EDGE) return false;
    moved.set(el, [x, y + step, w, h - step]);
  }
  // The column beside the map: what stands under the header beside the windows, over the dock.
  const beside = under.filter((el) => !windows.includes(el) && boxOf(el)[1] < dockFrom - EDGE);
  if (beside.length > 0) {
    const frame = beside.find((el) => beside.every((other) => holds(boxOf(el), boxOf(other))));
    if (frame === undefined) return false;
    const [x, y, w, h] = boxOf(frame);
    const inner = beside.filter((el) => el !== frame);
    const go = h - step <= 0 ? null : lowered([x, y, w, h], inner, step);
    if (go === null) return false;
    moved.set(frame, [x, y + step, w, h - step]);
    for (const el of inner) if (go.has(el)) { const b = boxOf(el); moved.set(el, [b[0], b[1] + step, b[2], b[3]]); }
  }
  // No two pieces meet that did not, and the banner lies on none (the law's own two askings).
  const now = (el: LayoutElement): Box => moved.get(el) ?? boxOf(el);
  const seen = under.filter(inSight);
  for (const [i, p] of seen.entries()) for (const q of seen.slice(0, i)) if (!meets(boxOf(p), boxOf(q)) && meets(now(p), now(q))) return false;
  const laid = elements.filter((el) => el.bleed !== true).map((el) => (moved.has(el) ? { ...el, box: moved.get(el)! } : el));
  if (pieces(laid).some((p) => meets(p.box, box))) return false;

  for (const [el, to] of moved) {
    if (windows.includes(el) && travelsDown(el)) el.content_h ??= boxOf(el)[3];
    el.box = to;
  }
  for (const el of paintings) {
    if (down) el.content_h = (el.content_h ?? boxOf(el)[3]) + step;
    for (const kid of (el.children ?? []) as Line[]) {
      if (kid.box !== undefined) kid.box = [kid.box[0]!, kid.box[1]! + step, kid.box[2]!, kid.box[3]!];
      if (kid.points !== undefined) kid.points = kid.points.map((n, at) => (at % 2 === 1 ? n + step : n));
    }
  }
  elements.push({ ...held.banner, box });
  return true;
}

/** A binder of the World Map with the save's banner about it: what the binder lays, then, under a trouble, the banner with the map giving it the room (`mapUnderBanner`). */
export const mapBannered = (bind: Binder): Binder => (elements, ctx) => {
  bind(elements, ctx);
  const trouble = troubleOf(ctx.sibling);
  if (trouble === null) return;
  const form = formOf(ctx.file, trouble);
  if (form !== null) mapUnderBanner(elements, form);
};
