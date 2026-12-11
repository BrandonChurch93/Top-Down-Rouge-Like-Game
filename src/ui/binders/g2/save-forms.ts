// THE FORM OF THE SETTINGS' SAVE GROUP BY HOW THE SAVE STANDS (the keeper's row O2812, Dec 10, 2026; floor
// reader 6's finding on the lead's row sa62 (b)).
// game-plan/SCREENS-menus.md l.544: the line of a profile with no ride kept stands "in Settings only";
// game-plan/GAME-PLAN-settings.md l.67: the Save status under a trouble; l.68: Export copies the code and says so.
// The planning composed the Save group for one thing at a time, each on a save with its ride kept: the line of
// no ride kept (`save_no_run`), Export's tip (`save_export_done`), the storage banner (`save_cannot_save`), the
// other tab's banner (`save_read_only`). A page on which two of them stand at once had no file: the tip took
// the line away and the buttons stepped up under the press, and under a banner Export copied and said nothing.
// The build composed the forms that hold them together (pipeline/compose/moments/settings.py, part 3; every
// one named not approved). This file NAMES the form for how the save stands, so that one call chooses it.
// A name is the planning's where the planning laid the form and the build's (`BUILT` after it) where it did
// not: a form the planning lays later under its own name takes its place with no line changed here.
// Under a banner that dims Export no tip is laid (the planning's module lays none; the press is not taken),
// so the form with the code copied is there the form without.
// OVER A PAUSED RIDE (floor reader 3's failing test of Dec 10, 2026, tests/app/export-tip-over-pause.test.ts; the
// lead's s2ap): the planning composed the paused group (`save_from_pause`: Import and Delete dim) and no form
// of it with Export's tip, so a press of Export over Pause copied and said nothing. The build composed that
// form too; `paused` names it.
// Not a binder: the forms are bound by ../settings.ts as every file of the screen. The call that opens a form
// is the app's (src/app/core.ts), not this file's. Pure: no canvas, no state.
import type { Banner } from './trouble';

/**
 * How the save stands on a page: a ride kept or none, a trouble's banner or none, the code just copied or not;
 * `paused`: the Settings stand over a paused ride (game-plan/GAME-PLAN-settings.md l.68: Export is "Allowed
 * from Title, Main and Pause"; rulings/LR508.md (h): "From Pause Import and Delete are dim"). Over a paused
 * ride the ride is the one being ridden, so `kept` says nothing there, and the planning composed the paused
 * group under no banner (`save_from_pause`): the paused form is named by `paused` and `copied` alone.
 */
export interface SaveStands { kept: boolean; trouble?: Banner; copied: boolean; paused?: boolean }

/** The plain group: a ride kept, no trouble, nothing copied. */
export const PLAIN = 'group_save';
const HEAD = 'save';
const NO_RIDE = '_no_run';
/** The name's part of a trouble's banner. */
const UNDER: Readonly<Record<Banner, string>> = { storage: '_cannot_save', other_tab: '_read_only' };
const COPIED = '_export_done';
/** The name's part of the group opened from Pause (the planning's `save_from_pause`). */
const PAUSED = '_from_pause';
/** The banners under which Export is dimmed, so nothing is copied and no tip is laid. */
const DIMS_EXPORT: readonly Banner[] = ['other_tab'];
/** The end of a moment the build composed itself (pipeline/compose/README.md; ../remap_keys.ts BUILT, held equal by the test). */
export const BUILT = '_not_approved';

/** Whether the tip of the code copied stands in the form: the code was copied, under no banner that dims Export. */
export const tipStands = (stands: SaveStands): boolean => stands.copied && !(stands.trouble !== undefined && DIMS_EXPORT.includes(stands.trouble));

/** The form's name by the planning's naming: the line of no ride, then the trouble, then the tip. */
export function saveFormName(stands: SaveStands): string {
  // Over a paused ride (floor reader 3's finding, Dec 10, 2026: Export copied there and said nothing): the paused group, and with the code copied its form with the tip.
  if (stands.paused === true) return `${HEAD}${PAUSED}${stands.copied ? COPIED : ''}`;
  const name = `${HEAD}${stands.kept ? '' : NO_RIDE}${stands.trouble === undefined ? '' : UNDER[stands.trouble]}${tipStands(stands) ? COPIED : ''}`;
  return name === HEAD ? PLAIN : name;
}

/**
 * The moment of the Save group for how the save stands, among the moments a window's family holds: the
 * planning's of that name, else the build's. Null where the family holds neither.
 */
export function saveForm(stands: SaveStands, held: readonly string[]): string | null {
  const name = saveFormName(stands);
  return held.find((m) => m === name) ?? held.find((m) => m === `${name}${BUILT}`) ?? null;
}
