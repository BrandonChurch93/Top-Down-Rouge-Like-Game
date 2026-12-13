// THE BUILD ON A HAND THAT DRAWS NO STRIP UNDER A LESSON'S PLATE (row O3449 of the keeper's list; the lead's
// kp97 of Dec 12, 2026, 7:48 PM MT: "nothing of the build on the first hand of the computer and iPad" is a
// FAULT; kit/addenda/037-level-up-is-a-moment.md, rule 6: "The HUD's build rows stay lit through the dim, at
// their place, and are not drawn a second time").
//
// WHAT STOOD: where a lesson's plate lies over the build strip of a hand, the strip is not drawn on that hand
// (./first-hand-lesson.ts, PICK H10, H11: "as the lessons' own files hold none"). The lessons' own files of the
// computer and of the iPad hold no strip, but they hold the build: the HUD's rows of slots, at the HUD's own
// place, over their dim. The hand under the plate drew neither, so the first hand of a new player, and its two
// pick steps, showed nothing of what he carries.
//
// PICK J98 (the third screens helper's, Dec 12, 2026; the lead's rule 24 (1): a pick inside the piece; addendum
// 037, rule 6; over the owner's PICK H10, which it leaves standing): WHERE THE STRIP IS NOT DRAWN UNDER A PLATE,
// THE HAND SHOWS OF THE BUILD WHAT THE LESSONS' OWN FILE SHOWS. The rows are copies of the lessons' own
// elements, at their file's own places, said by the HUD's own binder (../bind.ts `bindHud`) for the ride that
// stands, and laid in the hand's list where the strip stood: over the dim, under the cards and the plates. No
// number and no piece's place is typed here; a row is known by the name every file gives it.
// NONE IS LAID where the lessons' file is not on hand or holds no row (the phones' files: the hand there is as
// it was), where the hand's own list holds such rows already (the larger Text sizes of the computer and the
// iPad: the HUD's rows are the file's own, and nothing is drawn a second time), or where a row would meet a
// piece the hand shows over its dim (a card, a tag, a tool, a plate, a word): all the rows or none.
// KNOWN, as the files are carried (COUNTED by tests/ui/binders/first-hand-rows.test.ts, clause 5): the iPad's
// files of the two pick steps at the first Text size lay their prompt's plate wider than the hand's own title,
// over the sixth slot of both rows, so the pick steps of that first hand show nothing of the build still; at the
// larger sizes the same plates are laid narrower and clear the rows. A cure of that is a layout's, not a binder's.
// The look is judged by no one before Brandon's look sample. TO UNDO: the one call in ./level_up.ts.
import type { State } from '../../sim/contract/index';
import { bindHud } from '../bind';
import type { Binder } from '../bind';
import type { RunUi } from '../flow';
import type { LayoutElement, LayoutFile } from '../layouts';
import { lessonFileOn } from './first-hand-lesson';

/**
 * This file binds no screen. Every file of src/ui/binders/ is taken as a binder by being there (src/ui/bound.ts),
 * so it says so in a binder's own words: no screen, and nothing bound.
 */
export const screens = [] as const;
export const bind: Binder = () => {};

/** A slot of the HUD's build rows and a piece that goes with it, as every file names them (../bind.ts `bindHud`). */
const ROW = /^(weapon|relic) slot \d+( .*)?$/;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const meet = (a: readonly number[], b: readonly number[]): boolean => a[X]! < b[X]! + b[W]! && b[X]! < a[X]! + a[W]! && a[Y]! < b[Y]! + b[H]! && b[Y]! < a[Y]! + a[H]!;
/** The boxes of a shown element and of what it holds, each in the window's own measure. */
function boxesOf(el: LayoutElement, left = 0, top = 0): number[][] {
  if (el.hidden === true || el.box === undefined) return [];
  const at = [left + el.box[X]!, top + el.box[Y]!, el.box[W]!, el.box[H]!];
  return [at, ...(el.children ?? []).flatMap((kid) => boxesOf(kid, at[X], at[Y]))];
}

/**
 * Lay the rows of the build on a hand whose strip is not drawn under a lesson's plate (PICK J98). `elements` is
 * the hand's list as bound, `under` the piece of it that is not drawn (./first-hand-lesson.ts `underLesson`),
 * `file` the hand's file as carried. The rows are those of the lessons' own file of the lesson due on this
 * hand, of the hand's family and Text size (`lessonFileOn`). Returns the rows laid: none where none is owed
 * (see the head of this file).
 */
export function layBuildRows(elements: LayoutElement[], under: LayoutElement, file: LayoutFile, state: State, ui: RunUi): LayoutElement[] {
  if (elements.some((el) => ROW.test(el.name))) return [];
  const lesson = lessonFileOn(file, state, ui);
  if (lesson === null) return [];
  const rows = lesson.elements.filter((el) => ROW.test(el.name) && el.box !== undefined).map((el) => structuredClone(el));
  if (rows.length === 0) return [];
  bindHud(rows, state);
  // Over the dim, where the strip stood; a list that lays its strip under the dim takes them right over it.
  const lit = elements.findIndex((el) => el.dim !== undefined) + 1;
  const at = Math.max(elements.indexOf(under), lit);
  const shown = rows.flatMap((row) => boxesOf(row).slice(0, 1));
  // All the rows or none: a build shown in part would say a slot is not there.
  const over = elements.slice(lit).filter((el) => el !== under);
  if (over.some((el) => boxesOf(el).some((box) => shown.some((row) => meet(row, box))))) return [];
  elements.splice(at, 0, ...rows);
  return rows;
}
