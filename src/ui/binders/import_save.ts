// The binder of Import Save: the entry view (the box, the pasted code, the line of a refused code) and the
// preview of what a good code holds (game-plan/SCREENS-menus.md l.547; exact rules H8; LR85, LR405).
// See src/ui/bind.ts for a binder's shape.
import { NO_VALUE, byKey, count, named, setText, setVars } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement, LayoutFile } from '../layouts';
import { over, wordWidth } from '../own-words';
import { saveBCode } from './fixtures/account';
import { viewIn } from './g2/view';
import { troubleOf } from './g2/banner-room';
import type { CodeFacts } from './fixtures/account';
import { levels } from '../../data/index';
import type { Step } from '../road';
import { layPointedRules } from '../pointed-rule';

export const screens = ['import_save'] as const;

/** Why a code was refused (LR85): it cannot be read, it is of a newer version, or it holds a thing this build does not know. */
export const REFUSALS = { invalid: 'menu.save.import_invalid', newer: 'menu.save.import_newer', unknown: 'menu.save.import_unknown' } as const;
export type Refusal = keyof typeof REFUSALS;
/** What the screen shows: the code in the box, why it was refused if it was, and what it holds once it was read. */
export interface ImportView { pasted: string; refusal: Refusal | null; facts: CodeFacts | null }

const REFUSED: Record<Refusal, string> = { invalid: 'invalid', newer: 'rejected_newer', unknown: 'rejected_unknown' };
/**
 * The moment of a view (SCREENS-menus.md l.547, two steps LR405): a good code opens the preview; a refused
 * code stays on the entry view with its line; an empty box is the entry view with CONTINUE dimmed.
 * PICK (SCREENS-menus.md l.547, "`CONTINUE`, dimmed while the box is empty"): a code in the box that CONTINUE
 * has not checked yet has no composed moment of its own; it is shown on the entry view of a refused code
 * (the box filled, CONTINUE lit) with the line and the box's fault taken off by `show`.
 * `focus_cancel` is the app's: where the focus stands on the preview.
 */
export function importMoment(view: ImportView): string {
  if (view.facts !== null) return 'preview_valid';
  if (view.refusal !== null) return REFUSED[view.refusal];
  return view.pasted === '' ? 'paste_empty' : REFUSED.invalid;
}

export const PASTE = 'menu.save.import_paste';
export const BOX = 'paste box';
export const BOX_WORDS = 'paste box words';
export const REFUSAL_LINE = 'refusal line';
export const REFUSAL_WORDS = 'refusal line words';
export const VERSION = 'menu.save.import_version';
export const LAND = 'fact 1 value name';
export const CLEARED = 'fact 1 value count';
export const GOLD = 'fact 2 value';
export const MOUNTS = 'fact 3 value';
export const WEAPONS = 'fact 4 value';

/** The view a file was composed for, with the facts the caller gives its preview: the sample in the box and the line under it are the file's. */
export function viewOf(elements: LayoutElement[], facts: CodeFacts): ImportView {
  const words = named(elements, BOX_WORDS);
  const line = named(elements, REFUSAL_WORDS);
  const refusal = (Object.keys(REFUSALS) as Refusal[]).find((r) => REFUSALS[r] === line?.text_key) ?? null;
  return { pasted: words?.text ?? '', refusal, facts: byKey(elements, VERSION).length > 0 ? facts : null };
}

/** One owned thing is named, two or more are counted (SCREENS-menus.md l.547). */
function nameOrCount(el: LayoutElement | null, ids: readonly string[]): void {
  if (el === null) return;
  const [only, ...more] = ids;
  if (only !== undefined && more.length === 0) { delete el.text; delete el.text_key; delete el.vars; el.name_id = only; }
  else setText(el, count(ids.length));
}

/** Lay a view over a copy of a file of the screen. */
export function show(elements: LayoutElement[], view: ImportView): void {
  const words = named(elements, BOX_WORDS);
  if (words !== null) {
    if (view.pasted === '') { delete words.text; words.text_key = PASTE; } else setText(words, view.pasted);
  }
  const line = named(elements, REFUSAL_LINE);
  const lineWords = named(elements, REFUSAL_WORDS);
  if (view.refusal !== null) { if (lineWords !== null) lineWords.text_key = REFUSALS[view.refusal]; }
  else if (line !== null) {
    // A code not yet checked: no line under the box, and the box is not at fault.
    line.hidden = true;
    const box = named(elements, BOX);
    if (box !== null) delete box.state;
  }
  const facts = view.facts;
  if (facts === null) return;
  setVars(elements, VERSION, { version: facts.version });
  // The land by its name of the data: the file names it by its code, which is no id of the catalogue's names.
  setText(named(elements, LAND), levels.find((l) => l.code === facts.furthest.land)?.name ?? NO_VALUE);
  const cleared = named(elements, CLEARED);
  if (cleared !== null) cleared.vars = { ...cleared.vars, n: facts.furthest.cleared };
  setText(named(elements, GOLD), count(facts.gold));
  nameOrCount(named(elements, MOUNTS), facts.mounts);
  nameOrCount(named(elements, WEAPONS), facts.weapons);
}

/**
 * The words of the box for a code longer than its room. A save's code is one word of over a thousand letters,
 * and the page breaks a line at a space alone: laid whole it would stand on one line far out of its box.
 * PICK (rule 24 (1), Dec 10, 2026; game-plan/GAME-PLAN-text.md l.34, "never smaller type, an ellipsis, an
 * overlap"; game-plan/SCREENS-menus.md l.547 names the box and no look of a long code in it): THE BOX DRAWS THE
 * CODE FROM ITS FIRST LETTER, broken letter by letter at the width of its room, on as many lines as it is
 * composed for; what follows is not drawn. The view keeps the whole code, and CONTINUE reads the view.
 * Reason: the box is composed for so many lines and the player's eye needs the code's beginning to know its
 * paste took; a mark of more to come would be an ellipsis, and a box that scrolls is a control the plan does
 * not name.
 * Before the table of widths has come nothing can be measured: the box then draws as many letters as its
 * file's own sample has, which stand in it, and the app lays the screen again when the table is there
 * (src/ui/own-words.ts `widthsOwed`).
 */
export function boxLines(box: LayoutElement, file: Pick<LayoutFile, 'shape' | 'text_scale'>, code: string, sample: number): string[] {
  const room = box.box?.[BOX_W];
  const wide = (line: string): number | null => wordWidth(box, file, line);
  if (room === undefined || code === '' || wide(code[0]!) === null) return [code.slice(0, Math.max(sample, 1))];
  const lines: string[] = [];
  let at = 0;
  while (at < code.length && lines.length < (box.lines ?? 1)) {
    // The longest run from here that the room takes: at least one letter, so a room narrower than a letter still ends.
    let [low, high] = [1, code.length - at];
    while (low < high) {
      const mid = Math.ceil((low + high) / HALVES);
      if (over(wide(code.slice(at, at + mid))!, room)) high = mid - 1; else low = mid;
    }
    lines.push(code.slice(at, at + low));
    at += low;
  }
  return lines;
}
const BOX_W = 2;
const HALVES = 2;
/** A line's end in the words of a box: the page draws each line on its own. */
export const LINE_END = '\n';

/**
 * The view the road holds (BindContext.view: the player's code in the box, the save's answer to CONTINUE; the
 * scaffold builder's rows of src/app/roads.ts, O355), laid over the file; the box's words broken for a code
 * longer than its room (`boxLines`). With no view (a screen shown from outside, a test of the file) the entry
 * view shows the file's own sample and the preview the code of Save B (research/round7/compose/list/
 * SCREENS-menus.md l.101, "The pasted code is Save B"; game-plan/SCREENS-menus.md l.547).
 */
export const bind: Binder = (elements, ctx) => {
  const sample = named(elements, BOX_WORDS)?.text?.length ?? 0;
  const given = viewIn<ImportView>(ctx);
  show(elements, given ?? viewOf(elements, saveBCode()));
  if (given?.facts && troubleOf(ctx.sibling) === 'storage') {
    setText(named(elements, 'replace warning words'), 'Temporary import. Replaces this profile. No unfinished ride is kept.');
  }
  const words = named(elements, BOX_WORDS);
  if (given?.pasted === '' && words?.box) {
    // Both choices open from this same field. Keep the paste prompt and
    // reserve the lower half of its empty space for the file option.
    const [x, y, width, height] = words.box as [number, number, number, number];
    const hint = { ...words, name: 'backup file hint', box: [x, y + height / 2, width, height / 2], lines: 2 };
    setText(hint, 'Or tap to open a backup file.');
    named(elements, BOX)?.children?.push(hint);
  }
  if (given !== undefined && given.pasted !== '' && words !== null) setText(words, boxLines(words, ctx.file, given.pasted, sample).join(LINE_END));
  // Every stand-in of the pointed rule in the tree is laid from the kit (src/ui/pointed-rule.ts: arm, star, arm
  // mirrored in the rule's own box), after the view.
  layPointedRules(elements);
};

export const CANCEL = 'menu.common.cancel';
export const CONTINUE = 'menu.common.continue';
export const IMPORT = 'menu.save.import_btn';
/** The box's id as compose gives it (its name in small letters). */
export const BOX_CONTROL = 'paste_box';
export const TITLE = 'title';
/** The view after the box's words change: what was read of an older code is gone with it. The typing itself is the app's. */
export const typed = (view: ImportView, pasted: string): ImportView => ({ ...view, pasted, refusal: null, facts: null });
/**
 * A press on Import Save (src/ui/road.ts; game-plan/SCREENS-menus.md l.547, two steps LR405). The box takes
 * the focus. CANCEL returns to the opener (from the preview too: nothing was changed). CONTINUE, lit with a
 * code in the box, asks the save to read the code; the view is then made again from its answer (the facts,
 * or the refusal). IMPORT on the preview asks the save to replace the profile and goes to the Title.
 */
export function press(view: ImportView, control: string): Step<ImportView> | null {
  if (control === CANCEL) return { kind: 'back', view };
  if (view.facts !== null) return control === IMPORT ? { kind: 'deed', view, deed: { type: 'confirm_import', code: view.pasted }, then: { screen: TITLE } } : null;
  if (control === BOX_CONTROL) return { kind: 'stay', view };
  if (control === CONTINUE && view.pasted !== '') return { kind: 'deed', view, deed: { type: 'preview_code', code: view.pasted }, then: 'stay' };
  return null;
}
