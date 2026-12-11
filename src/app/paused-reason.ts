// THE REASON OF A DEAD ROW OF THE SETTINGS' SAVE GROUP, ASKED BY A PRESS (the keeper's row O2852, found by floor
// reader 1, Dec 10, 2026).
//
// Over a paused ride `IMPORT SAVE CODE` and `DELETE SAVE` are dim (src/app/roads.ts, NOT_IN_RUN). On the computer,
// the iPad and the upright phone the composed group holds their reason as a line under Delete. On the sideways
// phone it holds none: game-plan/rulings/LR508.md l.23, (h): "On the sideways phone it is not drawn: a tap on a
// dead button, or the focus on it, shows it: for `IMPORT SAVE CODE` in the `tooltip` part over it, where it lies
// on the status lines, and for a button of the second pair on a row of its own over that pair, over the button".
// The two forms are carried for that phone alone (`save_from_pause_reason`, `save_from_pause_reason_delete`).
//
// This file names, for each dead row, the form composed with its reason, as an ending of the paused group's own
// name; the core opens it where the window's family holds a layout of it, and nowhere else (src/app/core.ts,
// `askReason`). No number of the game stands here.

/** The ending, after the paused group's name, of the form composed with the reason of each dead row. */
export const REASON_FORM: Readonly<Record<string, string>> = {
  'menu.settings.import': '_reason',
  'menu.settings.delete': '_reason_delete',
};

/**
 * The form to show for a press on a dead row: the paused group's form with that row's reason, where `held` (the
 * moments this family has a layout of) holds it and the screen shows the paused group or one of its reason forms;
 * null where there is none to show, or it shows already.
 */
export function reasonForm(control: string, paused: string, showing: string | null, held: readonly string[]): string | null {
  const ending = REASON_FORM[control];
  if (ending === undefined || showing === null) return null;
  const forms = [paused, ...Object.values(REASON_FORM).map((end) => `${paused}${end}`)];
  const form = `${paused}${ending}`;
  return forms.includes(showing) && showing !== form && held.includes(form) ? form : null;
}
