// The binder of Delete Save: two prompts, one after the other, over Settings. Their words are fixed
// (game-plan/SCREENS-menus.md l.13; GAME-PLAN-text.md `menu.save.delete1_*`, `menu.save.delete2_*`), so the
// binder has no value to lay: it names the moment of each step. Settings behind is its own binder's.
// See src/ui/bind.ts for a binder's shape.
import type { Binder } from '../bind';
import type { Step } from '../road';
import { layPointedRules } from '../pointed-rule';
import { laySaveScopeBehind } from '../save-scope-behind';

export const screens = ['delete_save'] as const;

/** The two steps: the first asks, the second asks again for good. Back from the second returns to the first (SCREENS-menus.md l.577). */
export const STEPS = ['first', 'second'] as const;
export type DeleteStep = (typeof STEPS)[number];
const MOMENTS: Record<DeleteStep, string> = { first: 'step1', second: 'step2' };
export const deleteMoment = (step: DeleteStep): string => MOMENTS[step];
/** The step CONTINUE leads to, and the one CANCEL or Back returns to; null is Settings. */
export const stepAfter = (step: DeleteStep): DeleteStep | null => STEPS[STEPS.indexOf(step) + 1] ?? null;
export const stepBefore = (step: DeleteStep): DeleteStep | null => STEPS[STEPS.indexOf(step) - 1] ?? null;

/** The key each step's prompt is titled by, and the key of the button that goes on. */
export const TITLES: Record<DeleteStep, string> = { first: 'menu.save.delete1_title', second: 'menu.save.delete2_title' };
export const GO_ON: Record<DeleteStep, string> = { first: 'menu.common.continue', second: 'menu.save.delete_btn' };

/**
 * No value of the prompt is laid. Bound are the Settings' Save status behind it, which says where the page keeps
 * its save where the view given to the binder says so (the keeper's row O3951, PICK J116: src/ui/save-scope-behind.ts),
 * and the look of a rule: every stand-in of the pointed rule in the tree is laid from the kit (src/ui/pointed-rule.ts).
 */
export const bind: Binder = (elements, ctx) => { laySaveScopeBehind(elements, ctx); layPointedRules(elements); };

/** What the prompts show: the step alone. */
export interface DeleteView { step: DeleteStep }
export const CANCEL = 'menu.common.cancel';
export const TITLE = 'title';
/**
 * A press on Delete Save (src/ui/road.ts; game-plan/SCREENS-menus.md l.577). CANCEL returns to the step
 * before, or from the first to the opener. The first step's CONTINUE opens the second; the second's DELETE
 * asks the save to delete the profile and goes to the Title.
 */
export function press(view: DeleteView, control: string): Step<DeleteView> | null {
  if (control === CANCEL) {
    const before = stepBefore(view.step);
    return before === null ? { kind: 'back', view } : { kind: 'stay', view: { step: before } };
  }
  if (control !== GO_ON[view.step]) return null;
  const after = stepAfter(view.step);
  return after === null ? { kind: 'deed', view, deed: { type: 'delete_all' }, then: { screen: TITLE } } : { kind: 'stay', view: { step: after } };
}
