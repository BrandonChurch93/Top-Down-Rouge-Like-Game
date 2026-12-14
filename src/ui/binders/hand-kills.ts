// THE KILLS ON A HAND WHOSE FILE HOLDS THE HUD'S TOP ONLY TO THE GOLD (row O3455 of the keeper's list; the
// lead's order of Dec 12, 2026; kit/addenda/037-level-up-is-a-moment.md, rule 7: "Health, gold, kills and Pause
// stay where they are, dimmed").
//
// WHAT STOOD: the HUD's own files of the upright phone lay the kills under the gold: a plate, an icon, the
// figure. The hand's files of that family, where they show the HUD's top at all, hold every piece of it to the
// gold and stop there. So the kills of the ride went out as a hand opened and came back as it closed, though
// nothing the hand draws stands on their place.
//
// PICK J100 (the third screens helper's, Dec 12, 2026; the lead's rule 24 (1): a pick inside the piece; addendum
// 037, rule 7): WHERE A HAND SHOWS THE GOLD AT THE HUD'S OWN PLACE AND CARRIES NO KILLS, IT SHOWS THE KILLS ITS
// HUD'S OWN FILE HOLDS. The pieces are copies of the HUD's own elements of the hand's family and Text size, at
// their file's own places, said by the HUD's own binder (../bind.ts `bindHud`) for the ride that stands, and
// laid in the hand's list right after the gold, as the HUD's file lays them: under the panel, and over the dim
// layer where the hand's own file lays its gold (how the top is lit on a hand is the file's, not picked here).
// They are laid before the hand measures the room over its words (./hand-parts.ts `roomOver`: the fall begins
// under the lowest pinned piece that stays over the words), so the words LEVEL UP begin their fall under the
// kills as they began it under the gold. No number and no piece's place is typed here; a piece is known by the
// name every file gives it.
// NONE IS LAID where the hand's own list holds kills already (the computer, the iPad: nothing is drawn a second
// time), where the HUD's file is not on hand, where the hand does not show every piece of the gold at the HUD's
// place over its dim (the phone held sideways; the upright phone's hands whose words grew over the top: the
// kills never stand without the gold they lie under), or where a piece of the kills would meet a piece the
// hand draws over its dim: all the pieces or none.
// A piece that holds others and draws nothing of its own (the panel's crest: two sprigs and a seal) is asked by
// what it holds: its own box is the bound of those and reaches where none of them is drawn.
// The look is judged by no one before Brandon's look sample. TO UNDO: the one call in ./level_up.ts.
import type { State } from '../../sim/contract/index';
import { bindHud } from '../bind';
import type { Binder } from '../bind';
import { pctOf } from '../chest-extras';
import { heldLayout, layoutMoments, layoutPath } from '../layouts';
import type { LayoutElement, LayoutFile } from '../layouts';
import type { Family } from '../window-rule';
import { screens as HUD_SCREENS } from './hud';

/**
 * This file binds no screen. Every file of src/ui/binders/ is taken as a binder by being there (src/ui/bound.ts),
 * so it says so in a binder's own words: no screen, and nothing bound.
 */
export const screens = [] as const;
export const bind: Binder = () => {};

/** The screen whose files lay the HUD. */
const HUD = HUD_SCREENS[0];
/** The pieces of the kills and of the gold of the HUD's top, as every file that holds them names them (../bind.ts `bindHud`). */
const KILLS = /^kills( .*)?$/;
const GOLD = /^gold( .*)?$/;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const meet = (a: readonly number[], b: readonly number[]): boolean => a[X]! < b[X]! + b[W]! && b[X]! < a[X]! + a[W]! && a[Y]! < b[Y]! + b[H]! && b[Y]! < a[Y]! + a[H]!;
const sameBox = (a: readonly number[], b: readonly number[]): boolean => a.length === b.length && a.every((n, i) => n === b[i]);
/** What a piece that draws nothing of its own may say: its name, its place, what it holds, and how it is pinned and read. */
const PLACES: ReadonlySet<string> = new Set(['name', 'box', 'children', 'bleed', 'pin', 'role']);
/** A piece that holds others and draws nothing of its own: its box is the bound of what it holds. */
const holdsOnly = (el: LayoutElement): boolean => (el.children ?? []).length > 0 && Object.keys(el).every((key) => PLACES.has(key));
/** The boxes of what a shown element draws, of itself and of what it holds, each in the window's own measure. */
function boxesOf(el: LayoutElement, left = 0, top = 0): number[][] {
  if (el.hidden === true || el.box === undefined) return [];
  const at = [left + el.box[X]!, top + el.box[Y]!, el.box[W]!, el.box[H]!];
  return [...(holdsOnly(el) ? [] : [at]), ...(el.children ?? []).flatMap((kid) => boxesOf(kid, at[X], at[Y]))];
}

/**
 * Every file of the HUD is on hand under Node and in the dev page; in the built page none is here (the two
 * words of Vite are set when the page is built, and the lines of the files leave the built page with them),
 * and the file is the one the page holds for the ride (src/app/forms.ts `rideForms`: every layout a ride can
 * show). As ./first-hand-lesson.ts has its files (the owner's PICK H2).
 */
const WHOLE: boolean = import.meta.env.SSR || import.meta.env.DEV;
const hudFiles: Record<string, LayoutFile> = WHOLE ? import.meta.glob<LayoutFile>('../layouts/hud/hud_*.json', { import: 'default', eager: true }) : {};
/** A path of `layoutPath` begins at src/ui; the same file's name from this folder is one step further up. */
const fromHere = (path: string): string => `.${path}`;
/** The paths of the HUD's files of a family at a Text size, made once for the two: the names of the carried files do not change while the page stands. */
const hudPaths = new Map<string, readonly string[]>();
function pathsOf(family: Family, textPct: number): readonly string[] {
  const key = `${family}/${textPct}`;
  let made = hudPaths.get(key);
  if (made === undefined) {
    const head = `${HUD}/`;
    made = layoutMoments(family).filter((form) => form.startsWith(head)).map((form) => layoutPath(HUD, form.slice(head.length), family, textPct));
    hudPaths.set(key, made);
  }
  return made;
}
/** The pieces of a name of the first file of the HUD on hand, of a family at a Text size, that lays the kills; none where no such file is on hand. */
function hudTop(family: Family, textPct: number): { kills: LayoutElement[]; gold: LayoutElement[] } {
  for (const path of pathsOf(family, textPct)) {
    const file = hudFiles[fromHere(path)] ?? heldLayout(path);
    if (file === null) continue;
    const kills = file.elements.filter((el) => KILLS.test(el.name) && el.box !== undefined);
    if (kills.length > 0) return { kills, gold: file.elements.filter((el) => GOLD.test(el.name) && el.box !== undefined) };
  }
  return { kills: [], gold: [] };
}

/** What a hand's file owes of the kills: the HUD's pieces to copy, and the name of the hand's piece they are laid after; null where it owes none. */
interface Owed { kills: readonly LayoutElement[]; after: string }
/**
 * What each hand's file owes, found once for a file (the apps builder's term of Dec 12, 2026, 10:13 PM MT: the
 * hand is bound on every picture it stands, so nothing is worked out a second time). It hangs on the file as
 * carried and on nothing of the ride: the hand's list is the file's own where this is asked, and the HUD's
 * binder moves no piece and hides none of the gold. Not kept while the HUD's file is not on hand yet.
 */
const owedBy = new WeakMap<LayoutFile, Owed | null>();
function owedOn(elements: readonly LayoutElement[], file: LayoutFile): Owed | null {
  if (elements.some((el) => KILLS.test(el.name))) return null;
  const lit = elements.findIndex((el) => el.dim !== undefined) + 1;
  if (lit === 0) return null;
  const top = hudTop(file.shape, pctOf(file.text_scale));
  if (top.kills.length === 0 || top.gold.length === 0) return null;
  // The gold as the HUD lays it, every piece, shown over the dim: the kills lie under it and never without it.
  const over = elements.slice(lit);
  const golds = top.gold.map((piece) => over.find((el) => el.name === piece.name && el.hidden !== true && el.box !== undefined && sameBox(el.box, piece.box!)));
  if (golds.some((el) => el === undefined)) return null;
  // All the pieces or none: a plate without its figure would say nothing.
  if (over.some((el) => boxesOf(el).some((box) => top.kills.some((piece) => meet(piece.box!, box))))) return null;
  const last = Math.max(...golds.map((el) => elements.indexOf(el!)));
  return { kills: top.kills, after: elements[last]!.name };
}

/**
 * Lay the kills on a hand that shows the gold at the HUD's place and carries none (PICK J100). `elements` is
 * the hand's list as the file carries it, before the moment's paint is marked in it and before the room over
 * the words is measured; `file` the hand's file as carried. Returns the pieces laid: none where none is owed
 * (see the head of this file).
 */
export function layHandKills(elements: LayoutElement[], file: LayoutFile, state: State): LayoutElement[] {
  let owed = owedBy.get(file);
  if (owed === undefined) {
    owed = owedOn(elements, file);
    // A file that owes none because its HUD's file has not come yet is asked again.
    if (owed !== null || hudTop(file.shape, pctOf(file.text_scale)).kills.length > 0) owedBy.set(file, owed);
  }
  if (owed === null) return [];
  const after = elements.findIndex((el) => el.name === owed.after);
  if (after < 0 || elements.some((el) => KILLS.test(el.name))) return [];
  const kills = owed.kills.map((piece) => structuredClone(piece));
  bindHud(kills, state);
  elements.splice(after + 1, 0, ...kills);
  return kills;
}
