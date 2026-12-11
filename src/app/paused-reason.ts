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
// `askReason`). The page takes a press on an enabled control alone; `reasonPress` is the word it asks of a dimmed
// one, and it says yes only here (the app's builder's word of Dec 10, 2026, 5:36 PM MT: "Only where the plan says
// a dead press shows a thing: a dead control anywhere else still answers nothing"). No number of the game stands here.
import { layoutMoments } from '../ui/layouts';
import type { LayoutElement } from '../ui/layouts';
import type { Family } from '../ui/window-rule';

/** The screen of the Settings and the name of its Save group as composed over a paused ride (src/app/core.ts SETTINGS, `settingsMoment`; tests/app/dead-press.test.ts holds the two against the core). */
const SETTINGS = 'settings', PAUSED_SAVE = 'save_from_pause';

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

/**
 * The form to go back to when a reason's form is put away (`Core.tipLeaves`): the paused group, where the screen
 * shows the form of a dead row's reason; null where it shows none.
 */
export function reasonLeft(paused: string, showing: string | null): string | null {
  return showing !== null && Object.values(REASON_FORM).some((end) => showing === `${paused}${end}`) ? paused : null;
}

/** The kit's part a tip is laid in (LR508 l.23 (h): "in the `tooltip` part over it"). */
const TIP_PART = 'tooltip';
/**
 * THE PAGE'S WORD FOR A TIP THAT A MOVED LIST WOULD LEAVE BEHIND (src/app/game.ts): whether a laid screen holds a
 * tip outside every window that moves (a part with `clip` holds what moves with it). LR508 l.23 (h): "a tip never
 * lies on a control other than the one it speaks of": such a tip is laid over a row of a list as the list stood,
 * and stays where it is laid when the rows move. A reason laid as a row of the list (Delete's) moves with it.
 */
export function tipOverPage(elements: readonly LayoutElement[]): boolean {
  return elements.some((el) => el.part === TIP_PART || ((el.clip === undefined || el.clip === false) && tipOverPage(el.children ?? [])));
}

/**
 * THE PAGE'S WORD FOR A PRESS ON A DIMMED CONTROL (src/app/game.ts): true where the press shows a reason, and
 * the page then hands it to the core as it hands a press on a live control (`Core.act`, which takes none of it and
 * shows the form). True for a dead row of the Save group over a paused ride, in a window whose family carries
 * the form of that row's reason, while the group or one of its reason forms shows; false for everything else.
 */
export function reasonPress(screen: { id: string; moment: string | null }, family: Family, control: string): boolean {
  const ending = REASON_FORM[control];
  if (screen.id !== SETTINGS || screen.moment === null || ending === undefined) return false;
  const forms = [PAUSED_SAVE, ...Object.values(REASON_FORM).map((end) => `${PAUSED_SAVE}${end}`)];
  return forms.includes(screen.moment) && layoutMoments(family).includes(`${SETTINGS}/${PAUSED_SAVE}${ending}`);
}
