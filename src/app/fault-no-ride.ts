// The plate that stands when the page throws with NO RIDE ON HAND (work/OWED.md O1379: "A throw with no ride on
// hand (on a menu, in a press handler, in a tool's advance) leaves the player a dead page with no word"; asked
// by the row's owner: "the same panel as the fault plate (O1168) and the same one action, the words without"
// what is the ride's, "a new word of the data, shown to Brandon once").
//
// The form is the fault plate's (src/ui/fault-plate.ts): the kit's recovery panel, laid from the same exported
// pieces of src/ui/land-refused.ts, with the head's two rules; the one action is the fault plate's own control
// and its own word. No line of either file is moved.
//
// PICKS (each the reading easiest to undo; each a line here):
// 1. THE WORDS. The word of a fault with no ride is the data's to write and is NOT WRITTEN, and none is written
//    here. Until it comes: the head is the game's own name as the Title writes it (`menu.title.logo`, true at
//    every moment; in capitals, as the form's head is laid for: the name of `menu.app.name` was SEEN first,
//    and the tail of its "g" crossed the rule under the head), and NO NOTICE is laid, since no notice of the
//    table is true here ("stopped this ride" is not). Undone by the two keys of `NO_RIDE_WORDS` and the one
//    line of the notice in `noRideElements`.
// 2. THE NOTICE'S ROW is not left empty: the button stands where the notice stood, and the panel is shorter by
//    what lay under it. Undone with the notice.
// 3. THE FLOOR of the form is laid (the view of a land that did not load lays it too): on a menu no picture of
//    a ride stands to be stilled under the plate, and the menu that threw is not drawn (src/ui/fault-plate.ts,
//    PICK 6: no button looks live and does nothing). Undone by one element in `noRideElements`.
// 4. THE SCREEN'S ID stays the fault plate's (`RIDE_STOPPED`), with a moment of its own: every line of the page
//    that knows the plate by its id (the focus, the painter, the checks) holds for both. Undone in src/app/core.ts
//    `screen`.
import { FAULT_BACK, FAULT_WORDS } from '../ui/fault-plate';
import { PLATE_FORM, headOnOneLine, isButton, keyed, moved, ruleUnderHead, worded } from '../ui/land-refused';
import type { LayoutElement, LayoutFile } from '../ui/layouts';

/** The plate's moment where no ride stood when the page threw (the screen's id is the fault plate's). */
export const NO_RIDE_MOMENT = 'plate_no_ride';
/** The plate's words, each a key of the words' table (PICK 1). */
export const NO_RIDE_WORDS = {
  head: 'menu.title.logo',
  back: FAULT_WORDS.back,
} as const;

const Y = 1, H = 3;
const HALF = 2;

/**
 * The plate's elements: the form's floor, the panel with its head, and the one button. `form` is the carried
 * file of `PLATE_FORM` for the window's family and Text size; it is not changed.
 */
export function noRideElements(form: LayoutFile): LayoutElement[] {
  const all = structuredClone(form.elements);
  const floor = all[0];
  const panel = all.find((el) => el.children !== undefined && el.children.some(worded));
  const notice = all.find((el) => worded(el) && !isButton(el));
  const [back, ...rest] = all.filter(isButton);
  if (floor === undefined || floor.bleed !== true || panel === undefined || notice === undefined || back === undefined || panel.box === undefined || notice.box === undefined || back.box === undefined) throw new Error(`The form "${PLATE_FORM.id}/${PLATE_FORM.moment}" is not a floor and a panel with a head, a notice and a button.`);
  const head = panel.children!.find(worded)!;
  keyed(head, NO_RIDE_WORDS.head);
  headOnOneLine(head, panel, form);
  // What the form lays in its panel after the head, of pieces of its own: the rule.
  ruleUnderHead(panel.children!.slice(panel.children!.indexOf(head) + 1).find((el) => el.children !== undefined), head, form);
  keyed(back, NO_RIDE_WORDS.back);
  back.control = FAULT_BACK;
  // The rows of the buttons not laid, and the notice's (PICK 2): the button stands where the notice stood,
  const last = rest.at(-1);
  const under = last === undefined || last.box === undefined ? 0 : last.box[Y]! + last.box[H]! - (back.box[Y]! + back.box[H]!);
  const up = back.box[Y]! - notice.box[Y]!;
  moved(back, -up);
  // the panel is shorter by both, and stays about its own middle, on the half unit the composed boxes stand on.
  const freed = under + up;
  panel.box = panel.box.map((n, i) => (i === H ? n - freed : n));
  const down = Math.round(freed) / HALF;
  for (const el of [panel, back]) moved(el, down);
  return [floor, panel, back];
}

/** The plate, a screen of its own: the form's file with the plate's elements and none of another screen. */
export const noRideView = (form: LayoutFile): LayoutFile => ({ ...form, elements: noRideElements(form) });
