// The plate of a land that did not load (R119, the lead's ruling of Dec 4, 2026, 2:58 PM MT): "(b) Then your
// plate of the kit's own parts stands over the screen before, with the working words THE LAND DID NOT LOAD /
// The game could not load this land's pictures. / TRY AGAIN, and Back to the Title by the back input. TRY
// AGAIN asks the door again, as often as pressed. The words are a working pick until Brandon's word".
//
// No new form is drawn. The plate is the kit's own recovery panel (src/ui/layouts/save_notices, the moment
// `unreadable`: a framed panel with its crest, a head word, a notice, its buttons one under the other), laid
// over the screen before under the kit's dim layer, as every prompt of the kit lies over its screen
// (src/ui/compose.ts: what a dim layer covers takes no press).
//
// PICKS (the ruling names the words and no form; easiest to undo, each a line here):
// 1. THE FORM: the recovery panel, because its buttons hold `TRY AGAIN` in every window (a prompt's two
//    buttons side by side do not on the upright phone, measured), and because it is the kit's panel for a
//    thing that went wrong.
// 2. A BUTTON FOR THE WAY BACK: the ruling gives Back "by the back input"; a finger has none on this plate, so
//    the panel's second button says BACK (the words' table's own `menu.common.back`) and is the back input.
// 3. THE HEAD'S TWO LINES: `THE LAND DID NOT LOAD` is wider than the panel's head box in every window
//    (measured: tests/ui/land-refused.test.ts). The head takes the lines its words need, as a pane's head does
//    (src/ui/own-words.ts `growHead`): its box grows by the lines' height and what stands under it moves down.
// 4. THE THIRD BUTTON of the form is not laid (the plate has two actions); the panel is shorter by its row and
//    stays about its own middle.
// 5. THE WORDS: `TRY AGAIN` and `BACK` are the words' table's own. The head and the notice stand here as the
//    ruling wrote them until the table holds their keys (src/data/ is the data builder's; asked by mail).
import type { LayoutElement, LayoutFile } from './layouts';
import { needOf } from './own-words';

/** The screen's id while the plate stands, and its one moment. No layout is carried under this name: the form is `PLATE_FORM`'s. */
export const LAND_REFUSED = 'land_refused';
export const PLATE_MOMENT = 'plate';
/** The kit's form the plate is laid in. */
export const PLATE_FORM = { id: 'save_notices', moment: 'unreadable' } as const;
/** The control that asks the door again. */
export const TRY_AGAIN = 'land.try_again';
/** The way back, as every screen of the menus names it (src/app/core.ts `BACK`). */
const BACK = 'back';
/** The working words (R119 (b)); `again` and `back` are keys of the words' table. */
export const PLATE_WORDS = {
  head: 'THE LAND DID NOT LOAD',
  notice: 'The game could not load this land\'s pictures.',
  again: 'menu.packs.try_again',
  back: 'menu.common.back',
} as const;

const Y = 1, H = 3;
const HALF = 2;
const worded = (el: LayoutElement): boolean => el.text !== undefined || el.text_key !== undefined;
const isButton = (el: LayoutElement): boolean => el.role !== undefined && el.part !== undefined && worded(el);
const moved = (el: LayoutElement, by: number): void => { if (el.box !== undefined) el.box = el.box.map((n, i) => (i === Y ? n + by : n)); };
const says = (el: LayoutElement, text: string): void => { delete el.text_key; delete el.vars; el.text = text; };

/**
 * The plate's elements, to be laid after the elements of the screen before: the dim layer, the panel with its
 * head, the notice and the two buttons. `form` is the carried file of `PLATE_FORM` for the window's family and
 * Text size; it is not changed. Where the table of widths has not come the head stands on the lines composed
 * (the page lays the screen again when it has: src/ui/own-words.ts `widthsOwed`).
 */
export function plateOver(form: LayoutFile): LayoutElement[] {
  const all = structuredClone(form.elements);
  const floor = all[0]!;
  const panel = all.find((el) => el.children !== undefined && el.children.some(worded));
  const notice = all.find((el) => worded(el) && !isButton(el));
  const buttons = all.filter(isButton);
  const [again, back, ...rest] = buttons;
  if (panel === undefined || notice === undefined || again === undefined || back === undefined || panel.box === undefined) throw new Error(`The form "${PLATE_FORM.id}/${PLATE_FORM.moment}" is not a panel with a head, a notice and two buttons.`);
  const head = panel.children!.find(worded)!;
  says(head, PLATE_WORDS.head);
  says(notice, PLATE_WORDS.notice);
  again.text_key = PLATE_WORDS.again;
  again.control = TRY_AGAIN;
  back.text_key = PLATE_WORDS.back;
  back.control = BACK;

  // The head takes the lines of its own words: its box grows, and what stands under it moves down.
  const need = needOf(head, form);
  const grows = need !== null && head.box !== undefined && need.lines > (head.lines ?? 1) ? need.height - head.box[H]! : 0;
  if (grows > 0) {
    const foot = head.box![Y]! + head.box![H]!;
    head.box = head.box!.map((n, i) => (i === H ? n + grows : n));
    head.lines = need!.lines;
    for (const el of panel.children!) if (el !== head && el.box !== undefined && el.box[Y]! + el.box[H]! > foot) moved(el, grows);
    for (const el of [notice, again, back]) moved(el, grows);
  }
  // The rows of the buttons not laid: the panel is shorter by them.
  const last = rest.at(-1);
  const freed = last === undefined || last.box === undefined || back.box === undefined ? 0 : last.box[Y]! + last.box[H]! - (back.box[Y]! - grows + back.box[H]!);
  const taller = grows - freed;
  panel.box = panel.box.map((n, i) => (i === H ? n + taller : n));
  // About its own middle, on the half unit the composed boxes stand on.
  const up = Math.round(taller) / HALF;
  for (const el of [panel, notice, again, back]) moved(el, -up);

  const dim: LayoutElement = { name: 'land refused dim layer', box: [...(floor.box ?? [])], dim: true, bleed: true };
  return [dim, panel, notice, again, back];
}

/** A screen with the plate over it: the screen's own elements, then the plate's. */
export const withPlate = (under: LayoutFile, form: LayoutFile): LayoutFile => ({ ...under, elements: [...under.elements, ...plateOver(form)] });
