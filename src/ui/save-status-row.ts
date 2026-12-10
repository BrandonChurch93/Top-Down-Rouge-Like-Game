// The Settings' Save status row under a trouble of the save (the keeper's row O2771; game-plan/GAME-PLAN-settings.md
// l.67: the row is a "Read-only status showing storage scope (`Saved on this device`, `Saved in this browser` ...,
// `Progress cannot be saved` with `Retry save`, or `Dusk Knight is open in another tab` read-only notice)";
// game-plan/GAME-PLAN-exact-rules.md l.131, H7: "avoid a saved check mark ... Settings says what is available").
//
// The carried files of the Save group say where the save is kept (`menu.settings.save_ok`,
// `menu.settings.save_browser`). Where the screen is told that the save is in trouble, the row's value says the
// trouble in the banner's own words, and the rows of its list stand where the moment composed for that trouble
// has them (`save_cannot_save`, `save_read_only`: the longer words take a taller row at the larger Text sizes and
// on the upright phone, and every row under it stands lower). Only the places and the lines are taken, and only
// where the list is, box for box, the list of the plain moment those were composed beside (`group_save`): the
// controls, their looks and the focus stay the screen's own, and the banner of those moments is not laid here.
// PICK (floor reader 6, Dec 10, 2026, by the app's builder's word; LR489 (a) calls the row "a read-only fact row
// ... nothing to press"; it stands until the lead's word): no `Retry save` on the row.
// Not a binder: the Settings' binder calls it (src/ui/binders/settings.ts). It stands here, beside the lined
// well and the pointed rule, because every file of src/ui/binders/ is read as a binder (src/ui/bound.ts).
import { each, find } from './bind';
import type { BindContext } from './bind';
import type { LayoutElement } from './layouts';
import type { Banner } from './binders/g2/trouble';

/** The keys of the row's value on a page that saves: the two storage scopes of l.67. */
export const SCOPE_KEYS: readonly string[] = ['menu.settings.save_ok', 'menu.settings.save_browser'];
/** The key the row says under each trouble: the banner's own (src/ui/binders/save_notices.ts, SAYS; the test reads the word there). */
export const STATUS_SAYS: Readonly<Record<Banner, string>> = { storage: 'menu.save.cannot_save', other_tab: 'menu.save.other_tab' };
/** The moment of Settings composed for each trouble, and the plain moment they were composed beside. */
export const STATUS_MOMENT: Readonly<Record<Banner, string>> = { storage: 'save_cannot_save', other_tab: 'save_read_only' };
export const PLAIN_MOMENT = 'group_save';
/** The moment of Settings composed for a profile with no ride kept (game-plan/SCREENS-menus.md l.544: "`No saved run.` in Settings only"). */
export const NO_RUN_MOMENT = 'save_no_run';

/** What a list and a line of words bear beyond a LayoutElement's own fields: the height of all its rows; the lines its box holds. */
type Placed = LayoutElement & { content_h?: number; lines?: number };

/** The list that holds an element: the nearest part over it that bears the height of its rows. */
function listOver(elements: LayoutElement[], held: LayoutElement): Placed | null {
  let over: Placed | null = null;
  for (const el of each(elements)) if ((el as Placed).content_h !== undefined && [...each([el])].includes(held)) over = el;
  return over;
}
const parts = (list: LayoutElement): Placed[] => [...each([list])];
/** Whether two lists hold the same parts by name, in the same order. */
const sameParts = (a: Placed[], b: Placed[]): boolean => a.length === b.length && a.every((el, i) => el.name === b[i]!.name);
/** Whether two lists are one shape: the same parts in the same boxes, and the same height of rows. */
const sameShape = (a: Placed[], b: Placed[]): boolean => sameParts(a, b) && a[0]!.content_h === b[0]!.content_h && a.every((el, i) => JSON.stringify(el.box) === JSON.stringify(b[i]!.box));

/** Lay the save's trouble on the Save status row; nothing where the screen is told none, or shows no such row. */
export function laySaveStatus(elements: LayoutElement[], trouble: Banner | undefined, ctx: BindContext): void {
  if (trouble === undefined) return;
  const value = find(elements, (el) => el.text_key !== undefined && SCOPE_KEYS.includes(el.text_key));
  if (value === null) return;
  value.text_key = STATUS_SAYS[trouble];
  const list = listOver(elements, value);
  if (list === null) return;
  const listIn = (moment: string): Placed[] | null => {
    const file = ctx.sibling?.(moment) ?? null;
    const there = file === null ? null : find(file.elements, (el) => el.name === list.name && (el as Placed).content_h !== undefined);
    return there === null ? null : parts(there);
  };
  const own = parts(list), plain = listIn(PLAIN_MOMENT), told = listIn(STATUS_MOMENT[trouble]);
  if (plain === null || told === null || !sameShape(own, plain) || !sameParts(own, told)) return;
  // The list keeps its own box (the banner of the composed moment is not on this screen, so the list is the
  // taller); its rows take theirs, and it moves by the composed height of rows where that is over its own.
  if (told[0]!.content_h !== undefined && list.box !== undefined) list.content_h = Math.max(list.box[3]!, told[0]!.content_h);
  own.forEach((el, i) => {
    const from = told[i]!;
    if (i > 0 && from.box !== undefined) el.box = [...from.box];
    if (from.lines !== undefined) el.lines = from.lines; else delete el.lines;
  });
}
