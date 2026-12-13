// The binder of the campaign's ending: the title over the Ending painting and CONTINUE, and no prose. The
// plan writes no word of the ending (game-plan/LEAD-RULINGS.md LR103; game-plan/SCREENS-menus.md l.40): they
// are Brandon's, and none is made up, so the binder lays no value. See src/ui/bind.ts for a binder's shape.
// THE ONE THING BOUND IS THE LOOK OF A RULE (the keeper's row O3445, kin of O2373; the lead's ruling s2p of
// Dec 9, 2026: "each binder calls it once; the page road is not touched"): the carried files hold, under the
// title, the pointed rule's stand-in, the kit's first `divider`, whose row says `fault`; it is laid from the
// kit as the other screens lay theirs (src/ui/pointed-rule.ts: arm, star, arm mirrored in the rule's own box,
// which is not moved). Held by tests/ui/binders/campaign-ending-pointed-rule.test.ts.
import type { Binder } from '../bind';
import { layPointedRules } from '../pointed-rule';
import type { Step } from '../road';
import type { CreditsRoad } from './credits';

export const screens = ['campaign_ending'] as const;

/** The one moment of the screen. */
export const MOMENT = 'ending';
/** The title's key, and the key of the one button: CONTINUE leads to the Credits' first viewing (SCREENS-menus.md l.567). */
export const TITLE = 'menu.ending.title';
export const CONTINUE = 'menu.common.continue';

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
