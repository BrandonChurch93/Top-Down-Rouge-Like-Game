// THE PACKS' NOTICE OVER THE LOADOUT AND THE WORLD MAP (row O3869 of work/OWED.md; the lead's kp155 (3), kp163
// (iv) and kp165 (1) to (3)).
//
// THE PLAN. game-plan/PACKS.md l.170: "The notices of states 8 and 10 stand on the first menu screen after the
// run. They never stand over a run or over a pause (P2C-189 c)." l.154 and l.159: "One notice". The lead's
// kp165 (1): "The notice stands on the first screen after them where the player chooses: the World Map, the
// Loadout or Main." On Main it stands in Main's own view (row O206; src/ui/binders/main_menu.ts `layNotice`).
// On the two other screens the core says which notice stands (`Core.noticeOver`: src/app/core.ts `standsOn`,
// `noticeHere`) and this file lays it, last of what the page lays on the screen.
//
// NO NEW FORM IS DRAWN AND NO NUMBER IS TYPED. No file of the Loadout or of the World Map is composed with a
// notice, the Loadout's holds no plate of a tip at all, and a binder is handed the files of its own screen
// alone (src/ui/bind.ts `sibling`). So the page lays it, as it lays the save's banner on a screen whose file
// holds none (src/app/leave-banner.ts; src/ui/save-banner.ts), from a composed file of another screen.
//
// PICKS (each undone in this file alone; the plan and the row name the screen and "one", and neither what the
// notice wears there nor its place):
// 1. WHAT IT WEARS: what it wears on Main (row O206's pick): MAIN'S OWN NOTICE of the same window and Text
//    size, the plate of Main's lock tip (`NOTICE_FORM`), fitted to its words by Main's own hand (`linePlate`):
//    as wide as its words, on as many lines as it needs at its full size, without the tip's pointer. One look
//    for what the menus tell the player of a pack. Undo: `NOTICE_FORM`.
// 2. ITS PLACE WHERE THE PAGE HOLDS A CLEAR ROOM: on the painting alone, over no control and no thing of the
//    page, inside the page's own margins (as Main's hand reads them: what the page's highest thing keeps from
//    its top, kept from its foot alike; its two ends are the ends of its things). Of the clear rooms the
//    HIGHEST, and of those the nearest the page's middle across; first a room that keeps the page's own margin
//    from every thing, else one that only touches. The plate as wide as Main's tip first, then as wide as the
//    page leaves (fewer lines, a lower plate). Undo: `ORDER`.
// 3. ITS PLACE WHERE THE PAGE HOLDS NO CLEAR ROOM. STATED, not measured by a test: by the owner's reading of
//    the carried files in scratch on Dec 14, 2026, with the plate at the size Main's file composes, no room
//    is clear on the World Map on the two phones and the iPad at any Text size, nor on the Loadout on the
//    upright phone at any Text size and on the sideways phone and the iPad at the wider ones
//    (tests/app/pack-notice-over.test.ts holds only that files of both kinds are met). The notice is given
//    once and PACKS.md l.170 names no window as an exception, so it is laid all the same: ON NO CONTROL EVER,
//    on the room that covers the least of the page's things (Main's own order of row O206: "never a
//    control"). That it then lies on a thing of the page is NAMED TO THE OTHER NEW ROW of the lead's kp155
//    (3), part (ii), the carry on the phones, and cured by nothing here. Undo: the last `return` of `placed`
//    answers null, and no notice stands in those windows.
// WHERE NO PLATE IS ANSWERED (Main's file holds no notice, or the page no room off its controls) the page lays
// none, and the core, which can not see it, still counts the notice as standing: the next press that screen
// took would put it away untold. tests/app/pack-notice-over.test.ts holds that a plate is answered on every
// carried file of the two screens, in every window and at every Text size.
// A list that scrolls and holds a control is one control by its own box, wherever it is scrolled to (Main's
// `controlBoxes`). READ in src/ui/layouts/world_map/ (fog_lifting and locked_land_tooltip, the computer's and
// the upright phone's files): the lands' plaques and flags, the knight's marker and the picked halo are the
// children of one such holder, `realm lands (the controls on the map)`, so the plate never lies on them.
import { NOTICE_FILE, PACK_NOTICE, boxOnPage, controlBoxes, linePlate, noticeOf, reachOnPage, screens as MAIN_SCREENS } from '../ui/binders/main_menu';
import type { Said } from '../ui/binders/main_menu';
import type { LayoutElement, LayoutFile } from '../ui/layouts';

const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** The middle of a length: half of it. Geometry, no number of the game. */
const HALF = 2;
/** A hair under which two measures are one. */
const HAIR = 1e-6;

/** The composed form the plate is taken from (PICK 1): Main's file of a lock tip open. */
export const NOTICE_FORM = { id: MAIN_SCREENS[0], moment: NOTICE_FILE } as const;

const on = (a: number[], b: number[]): boolean => a[X]! < b[X]! + b[W]! - HAIR && b[X]! < a[X]! + a[W]! - HAIR && a[Y]! < b[Y]! + b[H]! - HAIR && b[Y]! < a[Y]! + a[H]! - HAIR;
const lapped = (a: number[], b: number[]): number => Math.max(0, Math.min(a[X]! + a[W]!, b[X]! + b[W]!) - Math.max(a[X]!, b[X]!)) * Math.max(0, Math.min(a[Y]! + a[H]!, b[Y]! + b[H]!) - Math.max(a[Y]!, b[Y]!));
const holdsControl = (el: LayoutElement): boolean => el.role !== undefined || (el.children ?? []).some(holdsControl);

/** What the page holds for a plate to keep off: its controls, its things, and its own margins. */
export interface Rooms { controls: number[][]; things: number[][]; left: number; right: number; top: number; foot: number }
/**
 * The controls, the things and the margins of a screen as laid. A thing is every top element but the backdrop
 * and a painting (a top element as large as the page that holds no control: the map's painted realm), by its
 * whole reach. Null where the screen holds no page or nothing on it.
 */
export function roomsOf(elements: LayoutElement[]): Rooms | null {
  const page = elements[0]?.box;
  if (page === undefined) return null;
  const tops = elements.slice(1).filter((el) => el.box !== undefined && el.hidden !== true);
  const things = tops.filter((el) => !(el.box![W]! >= page[W]! - HAIR && el.box![H]! >= page[H]! - HAIR && !holdsControl(el))).map((el) => reachOnPage(el));
  const controls = controlBoxes(elements);
  const ends = [...controls, ...things];
  if (ends.length === 0) return null;
  const top = Math.min(...ends.map((box) => box[Y]!));
  return {
    controls, things, top,
    left: Math.min(...ends.map((box) => box[X]!)),
    right: Math.max(...ends.map((box) => box[X]! + box[W]!)),
    foot: Math.max(page[H]! - top, ...controls.map((box) => box[Y]! + box[H]!)),
  };
}
/** How much of the page's things a box would cover; null on a control or past a margin. */
export function coveredBy(box: number[], rooms: Rooms): number | null {
  if (rooms.controls.some((c) => on(c, box))) return null;
  if (box[X]! < rooms.left - HAIR || box[X]! + box[W]! > rooms.right + HAIR || box[Y]! < rooms.top - HAIR || box[Y]! + box[H]! > rooms.foot + HAIR) return null;
  return rooms.things.reduce((sum, thing) => sum + lapped(thing, box), 0);
}

/** The order of the rooms (PICK 2): the highest first, then the nearest the page's middle across. */
const ORDER = (a: number[], b: number[], rooms: Rooms): number => {
  const middle = (rooms.left + rooms.right) / HALF;
  const off = (box: number[]): number => Math.abs(box[X]! + box[W]! / HALF - middle);
  return Math.abs(a[Y]! - b[Y]!) > HAIR ? a[Y]! - b[Y]! : off(a) - off(b);
};

/** The plate of the notice in its place on a screen as laid; null where Main's file holds no notice or the page no room off its controls. */
function placed(laid: LayoutFile, said: Said, tipped: LayoutFile): LayoutElement | null {
  const model = noticeOf(tipped.elements);
  const tip = model === null ? null : boxOnPage(tipped.elements, (el) => el === model.plate);
  const rooms = roomsOf(laid.elements);
  if (model === null || tip === null || rooms === null) return null;
  const solid = [...rooms.controls, ...rooms.things];
  // The page's own margin: the least it keeps from its edges; a room keeps it from every thing where one can.
  const margin = Math.min(rooms.left, rooms.top);
  const near = (box: number[], gap: number): boolean => solid.some((b) => on([b[X]! - gap, b[Y]! - gap, b[W]! + gap + gap, b[H]! + gap + gap], box));
  // The plate as wide as Main's tip, then as wide as the page leaves, each fitted to its words.
  const plates: LayoutElement[] = [];
  for (const wide of [tip[W]!, rooms.right - rooms.left]) {
    const plate = linePlate(model, said, [rooms.left, rooms.top, Math.min(wide, rooms.right - rooms.left), tip[H]!], laid, PACK_NOTICE);
    if (plate?.box !== undefined && !plates.some((p) => Math.abs(p.box![W]! - plate.box![W]!) < HAIR && Math.abs(p.box![H]! - plate.box![H]!) < HAIR)) plates.push(plate);
  }
  /** Every room of the page for a plate of that size: at a margin, on the page's middle, against a thing at each of its sides. */
  const roomsFor = (wide: number, high: number, gap: number): number[][] => {
    const xs = [rooms.left, rooms.right - wide, (rooms.left + rooms.right - wide) / HALF, ...solid.flatMap((b) => [b[X]! + b[W]! + gap, b[X]! - gap - wide])];
    const ys = [rooms.top, rooms.foot - high, ...solid.flatMap((b) => [b[Y]! + b[H]! + gap, b[Y]! - gap - high])];
    return ys.flatMap((y) => xs.map((x) => [x, y, wide, high]));
  };
  const at = (plate: LayoutElement, box: number[]): LayoutElement => ({ ...plate, box });
  // A clear room: first one that keeps the page's margin from every thing, then one that only touches (PICK 2).
  for (const gap of [margin, 0]) {
    for (const plate of plates) {
      const clear = roomsFor(plate.box![W]!, plate.box![H]!, gap).filter((box) => (coveredBy(box, rooms) ?? Infinity) <= HAIR && !near(box, gap)).sort((a, b) => ORDER(a, b, rooms));
      if (clear[0] !== undefined) return at(plate, clear[0]);
    }
  }
  // No clear room (PICK 3; named to part (ii) of kp155 (3)): on no control, the room that covers least.
  let least: { plate: LayoutElement; box: number[]; covered: number } | null = null;
  for (const plate of plates) {
    for (const box of roomsFor(plate.box![W]!, plate.box![H]!, 0)) {
      const covered = coveredBy(box, rooms);
      if (covered === null) continue;
      if (least === null || covered < least.covered - HAIR || (Math.abs(covered - least.covered) <= HAIR && plate === least.plate && ORDER(box, least.box, rooms) < 0)) least = { plate, box, covered };
    }
  }
  return least === null ? null : at(least.plate, least.box);
}

/**
 * A screen as laid, under the packs' notice the core names for it (`Core.noticeOver`; null: none stands and
 * the file is answered as it is). `form` gives a composed file of the window's family and Text size by its
 * screen and moment, or null while it has not come: null is then answered, and the screen is not laid until it
 * has (src/app/game.ts, as for a sibling's file). The file given is never changed.
 */
export function underPackNotice(laid: LayoutFile, notice: Said | null, form: (id: string, moment: string) => LayoutFile | null): LayoutFile | null {
  if (notice === null) return laid;
  const held = form(NOTICE_FORM.id, NOTICE_FORM.moment);
  if (held === null) return null;
  const plate = placed(laid, notice, held);
  return plate === null ? laid : { ...laid, elements: [...laid.elements, plate] };
}

/** What the page lays for the packs' notice, and what it owes for it (`pageUnderNotice`). */
export interface NoticeLaid { laid: LayoutFile; owed: boolean; lost: boolean }
/**
 * THE PAGE'S DECIDING (src/app/game.ts calls it and decides nothing of the notice itself; the lead's sa172 of
 * Dec 14, 2026, pick 3, a working pick of his: "The plate of files that did not come holds the Loadout or the
 * map, with TRY AGAIN and the road back; the notice stays owed and stands when the form has come. No new state
 * enters the core by this row"; tests/app/pack-notice-page.test.ts):
 *  - under a plate of the page (`plated`: a land refused, or files that did not come) no notice is asked of
 *    the core and no form of the door: what is laid is answered as it is;
 *  - where the core names none, no form is asked;
 *  - where Main's form has not come the screen is `owed`: the page lays nothing and asks again, as for a
 *    sibling's file;
 *  - where that form DID NOT COME (`failed`, asked after the form so that an asking begun now is on its way
 *    and no failure) the screen is `lost` too: the page raises the plate of files that did not come, as for a
 *    sibling that did not come (row O1494 (C)), under which the core names none and puts none away.
 * Undo of the pick: `lost` answered false and the screen laid without the notice there, with the yes of the
 * core's owner first (the core counts a notice it named as stood, src/app/core.ts `act`).
 */
export function pageUnderNotice(laid: LayoutFile, plated: boolean, named: () => Said | null, form: (id: string, moment: string) => LayoutFile | null, failed: (id: string, moment: string) => boolean): NoticeLaid {
  const notice = plated ? null : named();
  if (notice === null) return { laid, owed: false, lost: false };
  const under = underPackNotice(laid, notice, form);
  if (under !== null) return { laid: under, owed: false, lost: false };
  return { laid, owed: true, lost: failed(NOTICE_FORM.id, NOTICE_FORM.moment) };
}
