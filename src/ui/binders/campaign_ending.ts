// The binder of the campaign's ending: the title over the Ending painting and CONTINUE, and no prose. The
// plan writes no word of the ending (game-plan/LEAD-RULINGS.md LR103; game-plan/SCREENS-menus.md l.40): they
// are Brandon's, and none is made up, so the binder lays no value. See src/ui/bind.ts for a binder's shape.
import type { Binder } from '../bind';

export const screens = ['campaign_ending'] as const;

/** The one moment of the screen. */
export const MOMENT = 'ending';
/** The title's key, and the key of the one button: CONTINUE leads to the Credits' first viewing (SCREENS-menus.md l.567). */
export const TITLE = 'menu.ending.title';
export const CONTINUE = 'menu.common.continue';

export const bind: Binder = () => {};
