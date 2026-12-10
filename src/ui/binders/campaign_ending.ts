// The binder of the campaign's ending: the title over the Ending painting and CONTINUE, and no prose. The
// plan writes no word of the ending (game-plan/LEAD-RULINGS.md LR103; game-plan/SCREENS-menus.md l.40): they
// are Brandon's, and none is made up, so the binder lays no value. See src/ui/bind.ts for a binder's shape.
import type { Binder } from '../bind';
import type { Step } from '../road';
import type { CreditsRoad } from './credits';
import { layPointedRules } from '../pointed-rule';

export const screens = ['campaign_ending'] as const;

/** The one moment of the screen. */
export const MOMENT = 'ending';
/** The title's key, and the key of the one button: CONTINUE leads to the Credits' first viewing (SCREENS-menus.md l.567). */
export const TITLE = 'menu.ending.title';
export const CONTINUE = 'menu.common.continue';

/** No value is laid; the one thing bound is the look of a rule: every stand-in of the pointed rule in the tree is laid from the kit (src/ui/pointed-rule.ts). */
export const bind: Binder = (elements) => { layPointedRules(elements); };

/** The ending shows no value of the account: its view is empty. */
export type EndingView = Readonly<Record<string, never>>;
export const CREDITS = 'credits';
/**
 * A press on the ending (src/ui/road.ts): CONTINUE opens the Credits' first viewing (LR103 with LR455: the
 * finale's road, whose Credits show WORLD MAP).
 */
export function press(view: EndingView, control: string): Step<EndingView> | null {
  const road: CreditsRoad = { finale: true, paused: false, endingSeen: false };
  return control === CONTINUE ? { kind: 'open', view, screen: CREDITS, with: road } : null;
}
