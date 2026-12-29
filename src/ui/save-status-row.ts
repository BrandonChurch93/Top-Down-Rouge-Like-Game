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
//
// WHERE THE SAVE IS KEPT (the keeper's row O2811; game-plan/STORES.md l.932: the showcase says "`Saved in this
// browser` (`menu.settings.save_browser`) where it applies", the store build "`Saved on this device`"). A page
// that saves is told so by the app (`scope`), and the row's value then says the browser's word. The carried files
// hold a moment of the plain group composed with that word, `save_browser_scope`, which the app opens outside a
// run; the forms composed over a paused ride and with the "copied" tip hold the other word, in the same box, and
// there the key alone is taken from the composed moment: only where that moment holds the same part in the same
// box, so the look that is shown is one that was composed.
// PICK (reading A, the app's builder's of Dec 10, 2026, 3:33 PM MT): the plan tells the two words apart by the
// BUILD, not by a fact of the page at run time, and today's build is the browser's (src/app/doorways/index.ts,
// `createDoorways`: the browser's doorway alone). To undo when the store build comes: its doorway tells the app
// its scope, and the app tells the view that one (src/app/core.ts, `scopeNow`).
import { each, find } from './bind';
import type { BindContext } from './bind';
import type { LayoutElement } from './layouts';
import type { Banner } from './binders/g2/trouble';
import { viewIn } from './binders/g2/view';
import { growOwnWords, needOf } from './own-words';

/** The keys of the row's value on a page that saves: the two storage scopes of l.67. */
export const SCOPE_KEYS: readonly string[] = ['menu.settings.save_ok', 'menu.settings.save_browser'];
/** The key the row says under each trouble: the banner's own (src/ui/binders/save_notices.ts, SAYS; the test reads the word there). */
export const STATUS_SAYS: Readonly<Record<Banner, string>> = { storage: 'menu.save.cannot_save', other_tab: 'menu.save.other_tab' };
/** The moment of Settings composed for each trouble, and the plain moment they were composed beside. */
export const STATUS_MOMENT: Readonly<Record<Banner, string>> = { storage: 'save_cannot_save', other_tab: 'save_read_only' };
export const PLAIN_MOMENT = 'group_save';
/** Where a page keeps its save, as the app tells the Settings' view: today's build is the browser's. */
export type SaveScope = 'browser';
/** What the row reads of the Settings' view beyond the binder's own fields: the scope of a page that saves; none on a page with no save. */
export interface SaveScopeView { scope?: SaveScope | undefined }
/** The key the row's value says for each scope, and the moment of the plain group composed with it. */
export const SCOPE_SAYS: Readonly<Record<SaveScope, string>> = { browser: 'menu.settings.save_browser' };
export const SCOPE_MOMENT: Readonly<Record<SaveScope, string>> = { browser: 'save_browser_scope' };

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

/**
 * The row's value says where a page that saves keeps its save: the word of the scope the view is told, where the
 * moment composed with that word holds the same part in the same box (the forms over a paused ride and with the
 * "copied" tip are carried with the other word). Nothing where the view is told no scope: a page with no save.
 */
function layScope(value: LayoutElement, ctx: BindContext): void {
  const scope = viewIn<SaveScopeView>(ctx)?.scope;
  if (scope === undefined || value.text_key === SCOPE_SAYS[scope]) return;
  const file = ctx.sibling?.(SCOPE_MOMENT[scope]) ?? null;
  const composed = file === null ? null : find(file.elements, (el) => el.name === value.name && el.text_key === SCOPE_SAYS[scope]);
  if (composed === null || JSON.stringify(composed.box) !== JSON.stringify(value.box)) return;
  value.text_key = SCOPE_SAYS[scope];
}

/** Lay the save's trouble on the Save status row, or where a page that saves keeps its save; nothing where the screen shows no such row. */
export function laySaveStatus(elements: LayoutElement[], trouble: Banner | undefined, ctx: BindContext): void {
  // The blocked form already carries its trouble value, so it bypasses the
  // normal storage-scope substitution below. Keep the stock line until we
  // can measure its replacement and make room above the Export button.
  if (trouble === 'storage' && find(elements, el => el.text_key === STATUS_SAYS.storage)) {
    const scope = find(elements, el => el.text_key === 'menu.settings.save_scope');
    const hint = 'Export: copy or download campaign progress only. No unfinished rides. Browser save unchanged. Import replaces this save.';
    if (scope && needOf(scope, ctx.file, hint)) {
      scope.text = hint;
      growOwnWords(elements, ctx.file, el => el === scope);
    }
  }
  const value = find(elements, (el) => el.text_key !== undefined && SCOPE_KEYS.includes(el.text_key));
  if (value === null) return;
  if (trouble === undefined) { layScope(value, ctx); return; }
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
