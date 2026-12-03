// The Title: its reducer, and a binder that lays nothing. The Title shows no wallet and no record
// (game-plan/GAME-PLAN-exact-rules.md l.141, I1; the composed lists: "Fresh profile, no save, no wallet
// shown"), so a file of it stands as composed; which moment is shown is told by `momentOf`. Reads src/data
// and the road's types only: nothing of the rules is loaded for the Title.
import type { Binder } from '../bind';
import type { Step } from '../road';
import type { Kept } from './g2/account';
import { hasRun } from './g2/account';
import { OPENS } from './g2/deeds';
import { firstRide, rideStep } from './g2/ride';

export const screens = ['title'] as const;

/** What the Title reads of the account. */
export interface TitleView {
  /** A fresh profile: no ride was ever begun. It is offered RIDE; a returning one MAIN MENU (I1). */
  fresh: boolean;
  /** Whether a ride is saved. */
  run: boolean;
}

export const RIDE = 'menu.title.ride';
export const MAIN_MENU = 'menu.title.main_menu';

/** The composed moment of a view: the first ride's Title, or the returning profile's. */
export const momentOf = (view: TitleView): 'first_ride' | 'returning_main' => (view.fresh ? 'first_ride' : 'returning_main');

/** Nothing of the account is shown on the Title: the file stands as composed. */
export const bind: Binder = () => undefined;

/**
 * The view of an account. PICK (GAME-PLAN-exact-rules.md l.141, I1, names "a fresh profile" and "a returning
 * profile" and not what tells them apart; l.143, I2: the started ride is saved before it is unfrozen): a
 * profile is fresh until its first ride is begun (the save's count of rides begun is none).
 */
export function viewOf(account: Kept, _was?: TitleView): TitleView {
  return { fresh: !(account.rides > 0), run: hasRun(account) === true };
}

/**
 * A press. RIDE, on a fresh profile only, asks for the first ride (I2; game-plan/SCREENS-menus.md l.575:
 * "`RIDE` goes straight to Keep Level 1 on first launch"). MAIN MENU, on a returning profile only, opens
 * Main. Back stays on the Title (l.575: "No parent. In-game Back stays here"): a stay. The gear is the
 * app's (it opens the Settings).
 */
export function press(view: TitleView, control: string): Step<TitleView> | null {
  if (control === RIDE) return view.fresh ? rideStep(view, firstRide(), view.run) : null;
  if (control === MAIN_MENU) return view.fresh ? null : { kind: 'open', view, screen: OPENS.main };
  if (control === 'back') return { kind: 'stay', view };
  return null;
}
