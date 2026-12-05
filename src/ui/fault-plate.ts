// The plate that stands when the loop throws in a ride (O1168; the manager's BUILD-55, point 2, which the lead
// holds as its own: its order of Dec 4, 2026, 9:11 PM MT).
// BUILD-55 2 (b): "THE LOOP STOPS AND A PLATE STANDS: a plain plate of the game's own kit over the stilled
// picture. It says only what is true at that moment. One action, in focus, reached by every input the game
// takes: back to the Title. That Title is a fresh launch's: nothing of the thrown page's state is carried into
// it. No sound of the ride plays on behind the plate. The fault's own words stay in the console and are not
// shown."
// 2 (c): "THE WORDS, a PROPOSAL of mine until Brandon's: `THE RIDE STOPPED`; under it `The game hit a fault and
// stopped this ride.`; the action `BACK TO TITLE`."
// The lead, 9:11 PM MT: "They enter the data as marked picks by the pipeline builder ... do not write a word
// into a screens file by hand."
//
// No new form is drawn. The plate is the kit's own recovery panel (src/ui/layouts/save_notices, the moment
// `unreadable`), the form the view of a land that did not load is laid in (src/ui/land-refused.ts): its framed
// panel with its crest, its head word and the rule under it, its notice and the first of its buttons.
//
// PICKS (each the reading easiest to undo; each a line here):
// 1. THE FORM: the recovery panel, as the other plate of today. BUILD-55 2 (b) names "a plain plate of the
//    game's own kit" and no form.
// 2. NO FLOOR AND NO DIM LAYER: the plate stands "over the stilled picture" (2 (b)), so the form's floor, which
//    fills the window, is not laid; no line asks the picture dimmed. Undone by one element in `faultView`.
// 3. THE ONE ACTION is the form's first button (its `primary`, the gold one): the one thing to press.
// 4. THE ROWS of the two buttons not laid: the panel is shorter by them and stays about its own middle, as
//    the land's view does with its one row.
// 5. THE HEAD on one line, and the rule under it as wide as its words, by the land's view's own two rules
//    (`headOnOneLine`, `ruleUnderHead`): the lead's rulings made for that panel (Dec 4, 2026, 6:16 PM and
//    6:56 PM MT), taken for this one.
// 6. WHAT WAS LAID WHEN THE LOOP THREW (the ride's top strip, a hand of cards, the Pause) stays drawn under the
//    plate, as part of "the stilled picture", and none of it takes a press (`overStilled`).
import type { Composed } from './compose';
import { PLATE_FORM, headOnOneLine, isButton, keyed, moved, noticeRows, ruleUnderHead, worded } from './land-refused';
import type { LayoutElement, LayoutFile } from './layouts';

/** The screen's id while the plate stands, and its one moment. No layout is carried under this name: the form is `PLATE_FORM`'s. */
export const RIDE_STOPPED = 'ride_stopped';
export const FAULT_MOMENT = 'plate';
/** The plate's one action. */
export const FAULT_BACK = 'fault.back_title';
/** The plate's words, each a key of the words' table (the data's marked picks, DV49: pipeline/words.picks.tsv). */
export const FAULT_WORDS = {
  head: 'menu.fault.head',
  notice: 'menu.fault.notice',
  back: 'menu.fault.back_title',
} as const;

const Y = 1, H = 3;
const HALF = 2;

/**
 * The plate's elements: the panel with its head, the notice and the one button. `form` is the carried file of
 * `PLATE_FORM` for the window's family and Text size; it is not changed.
 */
export function faultElements(form: LayoutFile): LayoutElement[] {
  const all = structuredClone(form.elements);
  const panel = all.find((el) => el.children !== undefined && el.children.some(worded));
  const notice = all.find((el) => worded(el) && !isButton(el));
  const [back, ...rest] = all.filter(isButton);
  if (panel === undefined || notice === undefined || back === undefined || panel.box === undefined) throw new Error(`The form "${PLATE_FORM.id}/${PLATE_FORM.moment}" is not a panel with a head, a notice and a button.`);
  const head = panel.children!.find(worded)!;
  keyed(head, FAULT_WORDS.head);
  headOnOneLine(head, panel, form);
  // What the form lays in its panel after the head, of pieces of its own: the rule.
  ruleUnderHead(panel.children!.slice(panel.children!.indexOf(head) + 1).find((el) => el.children !== undefined), head, form);
  keyed(back, FAULT_WORDS.back);
  back.control = FAULT_BACK;
  // The rows of the buttons not laid: the panel is shorter by them,
  const last = rest.at(-1);
  const freed = last === undefined || last.box === undefined || back.box === undefined ? 0 : last.box[Y]! + last.box[H]! - (back.box[Y]! + back.box[H]!);
  panel.box = panel.box.map((n, i) => (i === H ? n - freed : n));
  // and stays about its own middle, on the half unit the composed boxes stand on.
  const down = Math.round(freed) / HALF;
  for (const el of [panel, notice, back]) moved(el, down);
  return [panel, ...noticeRows(notice, form, FAULT_WORDS.notice), back];
}

/** The plate, a screen of its own: the form's file with the plate's elements and none of another screen. */
export const faultView = (form: LayoutFile): LayoutFile => ({ ...form, elements: faultElements(form) });

/**
 * The plate over the stilled picture (PICK 6): what was laid when the loop threw is drawn under the plate, in
 * its order; its controls and its lists are gone, and the plate's one control is the screen's.
 */
export const overStilled = (stilled: Composed | null, plate: Composed): Composed => (stilled === null ? plate : { items: [...stilled.items, ...plate.items], controls: plate.controls, scrolls: [] });
