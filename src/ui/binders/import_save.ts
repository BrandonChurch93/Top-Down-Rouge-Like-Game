// The binder of Import Save: the entry view (the box, the pasted code, the line of a refused code) and the
// preview of what a good code holds (game-plan/SCREENS-menus.md l.547; exact rules H8; LR85, LR405).
// See src/ui/bind.ts for a binder's shape.
import { NO_VALUE, byKey, count, named, setText, setVars } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { saveBCode } from './fixtures/account';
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
 * Until the app holds the box's state and the save reads a code: the entry view shows the file's own sample,
 * and the preview shows the code of Save B. PICK (research/round7/compose/list/SCREENS-menus.md l.101, "The
 * pasted code is Save B"; game-plan/SCREENS-menus.md l.547).
 */
export const bind: Binder = (elements) => {
  show(elements, viewOf(elements, saveBCode()));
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
