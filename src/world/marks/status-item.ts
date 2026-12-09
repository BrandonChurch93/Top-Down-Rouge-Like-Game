// THE PAINTER OF THE ROW OF STATUS MARKS OVER A FOE (Q6; MARKS 165; the lead's order of Dec 8, 2026, 8:57 AM
// MT: "BUILD and register the painter that answers ONE new item of the kind status (the scene builder lists
// it ...: for a living body that carries any of bleed, burn, chill, rot, shock; its look the words with the
// stacks of Chill; its place the rows foot ...) and calls layStatusRow"). The plan: game-plan/GAME-PLAN-
// systems.md l.182, "Icons sit in a short row above the foe and under a boss's bar".
//
// THE ITEM, as the scene lists it (the scene builder's mail of Dec 8, 2026, 9:21 AM MT; his
// src/scenes/level/status-row.ts, model.ts):
//   kind `status`, `id` the body's;
//   `look` the body's words of the five in the row's order, ONE space between ("burn shock"): 31 looks;
//   `value` the stacks of Chill that stand, none where the body shows no Chill;
//   `x` the body's place across; `y` THE TOP the row's foot stands over, a place of the field: the top of
//     its health mark where the picture lists one, else the ONE top of its body as it walks and stands;
//   `size` the body's radius; `form` the body's form; of `flags` its `untargetable` alone.
// He lists it only where the register answers the look (lookFor('status', look, form)), after every health
// mark and before the rider; none for the body whose health the bar at the top shows, none for a body gone
// or under ground. So each of the 31 looks is a row of the register here (index.ts, STATUS_ROWS), for every
// form. The looks slowed, stunned, gold, frozen and rallied of the same kind are other painters' and no word
// of the five.
//
// NO ONE ROW FOR A HUDDLE (the same order; MARKS 164 measured that such a row hops): each item is laid alone,
// from the item alone. No clock, no random number, no memory.
import type { WorldPainter, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { FLAG, frameInfo } from '../index';
import { UNTARGETABLE_STRENGTH } from './field';
import { isStatusMark, layStatusRow, statusChipSizeL, statusFrame, statusMarkSizeL, statusRowFootOver } from './status';
import { STATUS_MARK_LOOKS, type StatusMarkLook } from './status-words';

// THE ORDER OF LOADING: this file is read by index.ts, which the register reads, which status.ts and field.ts
// read. So nothing of those three is asked while this file is loaded: the looks are made of status-words.ts
// alone, and every other name is used inside a function.

/**
 * `between`: what stands between two words of a look (the scene's STATUS_ROW_BETWEEN; the lead's ruling of
 * Dec 8, 2026, 9:20 AM MT, as the scene's file quotes it: "The look as the words in the row's order with one
 * space between, 31 looks: YES").
 * `whole`: the forms whose row keeps the mark's own size, the plan's (the lead's working rule of Dec 8,
 * 2026, 8:06 AM MT: "Elites and giants keep the plans size"). PICK (the rule names elites and giants; a boss
 * whose health no bar at the top shows is not named): the forms that bear a health mark of their own, the
 * scene's FORMS_WITH_HEALTH, held equal by tests/world/marks/status-item.test.ts; EVERY OTHER FORM, and a
 * form this file does not know, is a plain foe. To undo: a word in or out of this list.
 */
export const STATUS_ITEM = {
  between: ' ',
  whole: ['elite', 'namedElite', 'giant', 'boss'],
} as const satisfies { between: string; whole: readonly string[] };

/**
 * Every look of a row: each set of the five but the empty one, its words in the row's order
 * (STATUS_MARK_LOOKS, the contract's SHOWN_STATUSES) with `between` between two. Made once.
 */
export const STATUS_ITEM_LOOKS: readonly string[] = /* @__PURE__ */ (() => {
  const looks: string[] = [];
  // Bound: two to the count of the five.
  for (let set = 1; set < 1 << STATUS_MARK_LOOKS.length; set++) looks.push(STATUS_MARK_LOOKS.filter((_, i) => (set & (1 << i)) !== 0).join(STATUS_ITEM.between));
  return looks;
})();

/** The words of a look that are of the five, each once, in the look's order; none for a look of none and for no look. */
export function statusItemWords(look: string): StatusMarkLook[] {
  if (typeof look !== 'string' || look === '') return [];
  const words: StatusMarkLook[] = [];
  for (const word of look.split(STATUS_ITEM.between)) if (isStatusMark(word) && !words.includes(word)) words.push(word);
  return words;
}

/**
 * THE ONE PLACE OF THE PLAIN SIZE OF A MARK OVER A PLAIN FOE, IN PIXELS OF THE SCREEN (the sink's `pixelL`;
 * the lead's ruling of Dec 8, 2026, 11:41 AM MT on the sheets of MARKS 166: "24 px over a plain foe on the
 * computer is the working size from now, in the place of 16 ... build O2099 with the size read from ONE place
 * of yours so that the name replaces it by one line"; and of 12:35 PM: "the plain size in PIXELS OF THE
 * SCREEN (the sinks pixelL), 24 ... a painted mark in fewer than 24 pixels of the screen is not known apart").
 * SINCE MARKS 171 the figure is the data's, by its name `status_icon_plain_min_px` (kit/addenda/050, a length
 * in pixels of the screen; the lead's order of Dec 8, 2026, 1:21 PM MT): the `return` below is the one line
 * that reads it, read at each call and never at the module's load. A WORKING SIZE: it stands until Brandon's
 * word, and a change of it is a change of the data alone. No line of code of the marks types this figure.
 */
export function statusPlainSizePx(): number {
  return settingNumber('status_icon_plain_min_px');
}

/**
 * THE SIZE OF A MARK OF THE ROW over a body of `form`, in L at this picture (the lead's ruling of Dec 8,
 * 2026, 12:35 PM MT, "with no word of a device in it: over a plain foe the mark is the LESSER of the marks
 * own size and THE GREATER of (a) the chips size by its name in points and (b) the plain size in PIXELS OF
 * THE SCREEN ... No pixel handed: the chips size alone. No point handed: the marks own, as now. Elites and
 * giants: the marks own, as now"):
 *  - a form of `whole`: the mark's own size (statusMarkSizeL: the plan's `status_icon_L`, never under its
 *    floor on the screen `status_icon_min_pt`);
 *  - every other form: the lesser of that and the greater of the chip's size of the HUD (statusChipSizeL:
 *    `hud_status_chip_pt`, in points) and statusPlainSizePx() pixels of the screen. The two halves, as he
 *    said them: under the plain pixels a painted mark is not known apart; over them the chip's points keep a
 *    pack's marks from piling. So a screen of one pixel a point has the plain pixels; one of two or three
 *    pixels a point the chip's size, or the mark's own where that is less (the phones at their widest view:
 *    the floor is the size of both). The chip's points are no fewer than the floor's, so the lesser never
 *    falls under the floor (tests/world/marks/status-item.test.ts holds it in every judged window).
 * A list drawn for no screen (no point handed) knows no point: the mark's own size.
 * To undo the whole rule: this function gives statusMarkSizeL for every form.
 */
export function statusItemSizeL(sink: Pick<WorldSink, 'pointL' | 'pixelL'>, form: string): number {
  const mark = statusMarkSizeL(sink);
  if ((STATUS_ITEM.whole as readonly string[]).includes(form)) return mark;
  if (!(sink.pointL !== undefined && sink.pointL > 0)) return mark;
  const pixels = sink.pixelL !== undefined && sink.pixelL > 0 ? statusPlainSizePx() * sink.pixelL : 0;
  const plain = Math.max(statusChipSizeL(sink), pixels);
  return plain > 0 && plain < mark ? plain : mark;
}

/** Whether the register holds the picture of every word: a row is of ONE make, its rooms those of that make. */
function pictured(words: readonly StatusMarkLook[]): boolean {
  for (const word of words) {
    const f = frameInfo(statusFrame(word));
    if (!f || !(f.w > 0) || !(f.h > 0)) return false;
  }
  return true;
}

/**
 * The row `status` of the 31 looks: the short row of a body's marks (status.ts, layStatusRow: the five's
 * order, the working way EVEN across, Chill's pips the working way and look), its middle over the item's
 * place across, its foot the row's gap over the TOP the scene hands as `y` (statusRowFootOver, no further
 * top: the scene has measured it), each mark the size of its form (statusItemSizeL), Chill's stacks the
 * item's `value`. Over a body that cannot be aimed at the row is faint. PICK (no line of the plan says it): as
 * its health mark, which stands right under the row (field.ts, UNTARGETABLE_STRENGTH): the two fade as one.
 * FROM THE PICTURES (the frames `status-mark/<look>`, ordered of the sheets' builder) where the register
 * holds the frame of every word of the row and the sink lays pictures; else BY CODE, the working marks: a
 * stand-in, as the lead names it. A status is never left unsaid for a pack that did not come.
 * A look of no word of the five lays nothing. Registered guarded (index.ts): a throw never stops the picture.
 */
export const statusItem: WorldPainter = (it, sink) => {
  const words = statusItemWords(it.look);
  if (words.length === 0) return;
  const size = statusItemSizeL(sink, it.form);
  const alpha = (it.flags & FLAG.untargetable) !== 0 ? UNTARGETABLE_STRENGTH : 1;
  layStatusRow(sink, words, it.x, statusRowFootOver(it.y, 0, size), size, alpha, typeof sink.picture === 'function' && pictured(words), { chill: it.value });
};
