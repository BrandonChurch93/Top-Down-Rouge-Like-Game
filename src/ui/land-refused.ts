// The view of a land that did not load (R119; the lead's rulings of Dec 4, 2026, 2:58 PM and 6:16 PM MT).
// 2:58 PM: "(b) ... TRY AGAIN, and Back to the Title by the back input. TRY AGAIN asks the door again, as
// often as pressed."
// 6:16 PM, the second ruling: "1. THE PLATE BECOMES A VIEW OF ITS OWN. The recovery panel stands as the plan
// itself lays it: game-plan/SCREENS-menus.md l.550 and LR409, a save this build cannot read \"opens a full
// view before the Title\". So: the form's own floor, nothing of the screen before drawn under it, no dim
// layer, the panel in the form's own place ... BACK leads where it leads today, to the screen the press came
// from. 2. THE HEAD, in the plan's own voice and on one line: LAND NOT LOADED ... The seal is the plan's on
// this panel ... 3. THE NOTICE: This land could not be loaded. Nothing is lost. Two sentences, each on its own
// line where the width holds it. ... 5. FOCUS: when the view opens, TRY AGAIN holds the focus".
//
// No new form is drawn. The view is the kit's own recovery panel (src/ui/layouts/save_notices, the moment
// `unreadable`: the form's floor, a framed panel with its crest, a head word, a notice whose sentences each
// start a line, its buttons one under the other), with these words and two of its buttons.
//
// PICKS (each stood by the lead's word of 6:06 PM; easiest to undo, each a line here):
// 1. THE FORM: the recovery panel (the second ruling names it the plan's own).
// 2. A BUTTON FOR THE WAY BACK: a finger has no back input on this view, so the panel's second button says
//    BACK (the words' table's own `menu.common.back`) and is the back input.
// 4. THE THIRD BUTTON of the form is not laid (the view has two actions); the panel is shorter by its row and
//    stays about its own middle, where the form's panel stands: its crest, head and rule are not moved in it
//    (the rule is made as wide as the head's words, about its own middle: `ruleUnderHead`).
// 3. THE HEAD'S WIDTH: `LAND NOT LOADED` on one line at the form's size is wider than the form's head box in
//    every window (measured: tests/ui/land-refused.test.ts; the box was cut for `SAVE NOT LOADED`). The head
//    keeps its size and its one line and takes the width it lacks into the panel's padding, about its own
//    middle: the ruling made for a head word (the manager, BUILD-32 point 1 (g), Dec 3, 2026, 2:35 PM MT;
//    src/ui/own-words.ts `reachHead`, whose walk is of panes and does not reach this panel). Its two
//    conditions hold in every file (the same test): the padding left is not under the rule's least, and no
//    rivet lies under the word, read by the boxes (the word's box meets no corner square of the frame). Where
//    one did not, the head would stand as composed.
// 5. THE WORDS are the words' table's: the head and the notice by the data's keys (DV45, laid here by the
//    lead's order of 7:34 PM MT), `TRY AGAIN` by the table's own. No word of the view is typed here.
// 6. BACK SAYS WHERE IT LEADS (the lead's ruling of 7:34 PM MT), by the data's keys (DV46): `BACK_LEADS` below.
import type { LayoutElement, LayoutFile } from './layouts';
import { frameOf, padOf } from './binders/codex_bestiary';
import { needOf, over, wordWidth } from './own-words';
import { words } from './words';

/** The screen's id while the plate stands, and its one moment. No layout is carried under this name: the form is `PLATE_FORM`'s. */
export const LAND_REFUSED = 'land_refused';
export const PLATE_MOMENT = 'plate';
/** The kit's form the plate is laid in. */
export const PLATE_FORM = { id: 'save_notices', moment: 'unreadable' } as const;
/** The control that asks the door again. */
export const TRY_AGAIN = 'land.try_again';
/** The way back, as every screen of the menus names it (src/app/core.ts `BACK`). */
const BACK = 'back';
/** The view's words, each a key of the words' table. */
export const PLATE_WORDS = {
  head: 'menu.land.refused_head',
  notice: 'menu.land.refused_notice',
  again: 'menu.packs.try_again',
  back: 'menu.common.back',
} as const;
/**
 * What the way back says, by the screen the press came from: where it leads (the lead's ruling of Dec 4, 2026,
 * 7:34 PM MT, "BACK says where it leads"), each by its key of the words' table (the data's DV46). The two doors
 * of today (the Title's RIDE, the Loadout's RIDE OUT). From any other screen the button says the table's own
 * BACK.
 */
export const BACK_LEADS: Readonly<Record<string, string>> = { title: 'menu.land.refused_back_title', loadout: 'menu.land.refused_back_loadout' };

const X = 0, Y = 1, W = 2, H = 3;
const HALF = 2;
/** LEAD-RULINGS.md l.640, LR481 (1): "the frame's band plus a quarter of `S.pad_s`" (src/ui/own-words.ts `reachHead`). */
const QUARTER = 1 / 4;
export const worded = (el: LayoutElement): boolean => el.text !== undefined || el.text_key !== undefined;
export const isButton = (el: LayoutElement): boolean => el.role !== undefined && el.part !== undefined && worded(el);
export const moved = (el: LayoutElement, by: number): void => { if (el.box !== undefined) el.box = el.box.map((n, i) => (i === Y ? n + by : n)); };
const says = (el: LayoutElement, text: string): void => { delete el.text_key; delete el.vars; el.text = text; };
export const keyed = (el: LayoutElement, key: string): void => { delete el.text; delete el.vars; el.text_key = key; };

/** dk/measure.py _SENT, as the record's breaker reads it (src/ui/line-break.ts `SENT`): a sentence's end before a blank. */
const AFTER_SENTENCE = /(?<=[.?!]["\u201d\u2019)]?) /;

/**
 * The notice as it is laid. The lead's ruling of Dec 4, 2026, 10:49 PM MT: "a sentence is an element and breaks
 * only where the words do not fit; two lines is the most, not the must." Its words are the table's
 * (`PLATE_WORDS.notice`), and the data marks that key "each sentence starts a line"
 * (`views.lineBreakRules.sentenceKeys`).
 * WHERE THE BOX HOLDS THE WHOLE NOTICE ON ONE LINE it is laid whole, by its key, on that one line, in the
 * notice's own box (the record's breaker gives a marked key one line there: src/ui/line-break.ts `bySentence`).
 * WHERE IT DOES NOT, a sentence is an element (the second ruling, 3; the lead's yes of 6:56 PM MT): each a piece
 * of the key's words cut at a sentence's end, in the notice's own box, style and size, one under the other and
 * together about the box's middle. Each takes the lines its own words need in the box's width
 * (src/ui/own-words.ts `needOf`): one where the width holds the sentence. Where the table of widths has not
 * come the sentences share the box evenly (the page lays the screen again when it has).
 * FOUND, not cured here: on the upright phone at Text size 150 the first sentence needs two lines of its own, so
 * the notice stands on three; the ruling's "two lines is the most" does not hold in that one file.
 * `key`: the notice's words, where another plate of the same form lays its own (src/ui/fault-plate.ts).
 */
export function noticeRows(notice: LayoutElement, form: LayoutFile, key: string = PLATE_WORDS.notice): LayoutElement[] {
  const [x, y, w, h] = notice.box as [number, number, number, number];
  const whole = structuredClone(notice);
  keyed(whole, key);
  const all = needOf(whole, form, words(key));
  // The box holds the whole notice on one line: it is laid whole, in the notice's own box.
  if (all !== null && all.lines === 1) { whole.lines = all.lines; return [whole]; }
  const pieces = words(key).split(AFTER_SENTENCE);
  const rows = pieces.map((sentence, i) => {
    const el = structuredClone(notice);
    // A notice of one sentence is the key's words whole: it is laid by its key, and no word of it is a piece.
    if (pieces.length > 1) says(el, sentence);
    else keyed(el, key);
    el.name = `${notice.name}, sentence ${i + 1}`;
    return { el, need: needOf(el, form, sentence) };
  });
  const known = rows.every((row) => row.need !== null);
  const heights = rows.map((row) => (known ? row.need!.height : h / rows.length));
  let top = Math.round((y + (h - heights.reduce((sum, n) => sum + n, 0)) / HALF) * HALF) / HALF;
  return rows.map(({ el, need }, i) => {
    el.box = [x, top, w, heights[i]!];
    if (known) el.lines = need!.lines;
    top += heights[i]!;
    return el;
  });
}

/**
 * The head on one line (PICK 3): where its words are wider than its box it takes what lacks, up to the next
 * unit, half on each side, if the padding left to the panel's edge is not under the rule's least (the frame's
 * band plus a quarter of `S.pad_s`, never under `S.pad_s`) and the word stands clear of the frame's corners.
 * Where the table of widths has not come the head stands as composed (the page lays the screen again when it has).
 */
export function headOnOneLine(head: LayoutElement, panel: LayoutElement, form: LayoutFile): void {
  const wide = wordWidth(head, form);
  const frame = frameOf(panel);
  if (wide === null || frame === null || head.box === undefined || panel.box === undefined || !over(wide, head.box[W]!)) return;
  const side = Math.ceil(wide - head.box[W]!) / HALF;
  const left = Math.min(head.box[X]! - side, panel.box[W]! - (head.box[X]! + head.box[W]! + side));
  const pad = padOf(form);
  // "No rivet or stud lies under the word" (rulings/LR511.md l.161), read by the boxes: the word's box meets no
  // corner square of the frame, being beside them (the padding left is a corner's side or more) or between
  // them top to bottom. (`reachHead` asks the second alone; on the sideways phone the form's own head stands
  // half a unit into the corners' rows and far beside them.)
  const clear = left >= frame.corner || (head.box[Y]! >= frame.corner && head.box[Y]! + head.box[H]! <= panel.box[H]! - frame.corner);
  if (left < Math.max(frame.band + pad * QUARTER, pad) || !clear) return;
  head.box = [head.box[X]! - side, head.box[Y]!, head.box[W]! + side + side, head.box[H]!];
}

/**
 * The rule under the head (the lead's ruling of Dec 4, 2026, 6:56 PM MT, (1): "the rule under the head at least
 * as wide as the head's words where the kit's piece stretches"). The form's rule is two lines, each a box with
 * a fill, and between them a diamond, a cut of the kit: the lines stretch and the diamond does not. Where the
 * rule is narrower than the head's words it takes what lacks, up to the next unit, half on each side, about
 * its own middle and never past the head's box: each line is longer by that half, from the rule's end to as
 * far from the diamond as the form lays it; the diamond stays as cut, in the middle. A form that lays no rule
 * under its head (the sideways phone at one Text size) has none here. Where the table of widths has not come
 * the rule stands as composed (the page lays the screen again when it has).
 */
export function ruleUnderHead(rule: LayoutElement | undefined, head: LayoutElement, form: LayoutFile): void {
  const wide = wordWidth(head, form);
  if (rule === undefined || rule.box === undefined || rule.children === undefined || head.box === undefined || wide === null || wide <= rule.box[W]!) return;
  const side = Math.min(Math.ceil(wide - rule.box[W]!) / HALF, Math.max(0, rule.box[X]! - head.box[X]!), Math.max(0, head.box[X]! + head.box[W]! - (rule.box[X]! + rule.box[W]!)));
  const middle = rule.box[W]! / HALF;
  for (const piece of rule.children) {
    if (piece.box === undefined) continue;
    const [x, y, w, h] = piece.box as [number, number, number, number];
    // A line left of the middle keeps its start and is longer; one right of it starts later and is longer; the diamond is moved with the middle.
    if (piece.fill === undefined) piece.box = [x + side, y, w, h];
    else piece.box = x + w / HALF < middle ? [x, y, w + side, h] : [x + side, y, w + side, h];
  }
  rule.box = [rule.box[X]! - side, rule.box[Y]!, rule.box[W]! + side + side, rule.box[H]!];
}

/**
 * The view's elements, and nothing else is laid with them: the form's own floor, the panel with its head, the
 * notice and the two buttons. `from` is the screen the press came from. `form` is the carried file of `PLATE_FORM` for the window's family and Text
 * size; it is not changed.
 */
export function plateElements(form: LayoutFile, from?: string, failedForm?: string | null): LayoutElement[] {
  // A failed land request can also originate on results. Only a missing
  // result layout retries the presentation of an already finished ride.
  const result = failedForm === 'victory' || failedForm === 'defeat';
  const choice = failedForm === 'evolve_fuse_choice';
  // A missing menu is not the destination of Back. Only a land launch
  // returns to the named screen that requested it.
  const copy = choice ? { head: 'run.chest.title', notice: 'run.pause.stalled', back: 'menu.remap.pause' }
    : result ? { head: 'run.result.refused_head', notice: 'run.result.refused_notice', back: 'run.result.main_menu' }
    : failedForm != null ? { head: 'menu.screen.refused_head', notice: 'menu.screen.refused_notice', back: PLATE_WORDS.back }
    : { ...PLATE_WORDS, back: (from === undefined ? undefined : BACK_LEADS[from]) ?? PLATE_WORDS.back };
  const all = structuredClone(form.elements);
  const floor = all[0];
  const panel = all.find((el) => el.children !== undefined && el.children.some(worded));
  const notice = all.find((el) => worded(el) && !isButton(el));
  const buttons = all.filter(isButton);
  const [again, back, ...rest] = buttons;
  if (floor === undefined || floor.bleed !== true || panel === undefined || notice === undefined || again === undefined || back === undefined || panel.box === undefined) throw new Error(`The form "${PLATE_FORM.id}/${PLATE_FORM.moment}" is not a floor and a panel with a head, a notice and two buttons.`);
  const head = panel.children!.find(worded)!;
  keyed(head, copy.head);
  headOnOneLine(head, panel, form);
  // What the form lays in its panel after the head, of pieces of its own: the rule.
  ruleUnderHead(panel.children!.slice(panel.children!.indexOf(head) + 1).find((el) => el.children !== undefined), head, form);
  keyed(again, PLATE_WORDS.again);
  again.control = TRY_AGAIN;
  keyed(back, copy.back);
  back.control = BACK;
  // The rows of the buttons not laid: the panel is shorter by them,
  const last = rest.at(-1);
  const freed = last === undefined || last.box === undefined || back.box === undefined ? 0 : last.box[Y]! + last.box[H]! - (back.box[Y]! + back.box[H]!);
  panel.box = panel.box.map((n, i) => (i === H ? n - freed : n));
  // and stays about its own middle, on the half unit the composed boxes stand on.
  const down = Math.round(freed) / HALF;
  for (const el of [panel, notice, again, back]) moved(el, down);
  return [floor, panel, ...noticeRows(notice, form, copy.notice), again, back];
}

/** The view, a screen of its own: the form's file with the view's elements and none of another screen. */
/** `from`: the screen the press came from, by its id; the way back says where it leads (`BACK_LEADS`). */
export const plateView = (form: LayoutFile, from?: string, failedForm?: string | null): LayoutFile => ({ ...form, elements: plateElements(form, from, failedForm) });
