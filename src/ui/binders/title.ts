// The Title: its reducer, and a binder that lays the kit's pointed rule and nothing else. The Title shows no
// wallet and no record (game-plan/GAME-PLAN-exact-rules.md l.141, I1; the composed lists: "Fresh profile, no
// save, no wallet shown"), so a file of it stands as composed but for the rule under the game's name, which is
// laid from the kit as Main lays the same rule (the keeper's row O2373; src/ui/binders/g2/pointed.ts); which
// moment is shown is told by `momentOf`. Reads src/data and the road's types only: nothing of the rules is
// loaded for the Title. A banner's offers are the notices' reducer's (src/ui/binders/save_notices.ts).
import type { Binder } from '../bind';
import type { Step } from '../road';
import type { Kept } from './g2/account';
import { hasRun } from './g2/account';
import { OPENS } from './g2/deeds';
import { pointed } from './g2/pointed';
import { firstRide, rideStep } from './g2/ride';
import type { Banner } from './g2/trouble';

export const screens = ['title'] as const;

/** What the Title reads of the account. */
export interface TitleView {
  /** A fresh profile: no ride was ever begun. It is offered RIDE; a returning one MAIN MENU (I1). */
  fresh: boolean;
  /** Whether a ride is saved. */
  run: boolean;
  /** The trouble of the save whose banner lies on the Title, given by the app (not of the account). Not named: none. */
  trouble?: Banner;
}

export const RIDE = 'menu.title.ride';
export const MAIN_MENU = 'menu.title.main_menu';

/** The trouble whose banner the Title is composed with (exact rules H7: the browser refuses storage at the first launch). */
export const STORAGE: Banner = 'storage';

/** The trouble under which nothing is started (exact rules H6: another tab holds the game; "starting ... is disabled there"). */
export const HELD: Banner = 'other_tab';

/** The moments of the Title: of a fresh profile and of a returning one, with no trouble and under each banner. */
export type TitleMoment =
  | 'first_ride' | 'first_ride_cannot_save' | 'first_ride_other_tab_not_approved'
  | 'returning_main' | 'returning_cannot_save_not_approved' | 'returning_other_tab_not_approved';

/**
 * The composed moment of a view: the first ride's Title or the returning profile's, each with the banner
 * of the trouble the app lays. The planning composed the storage banner on the first launch alone; the
 * other three are the build's own composed files (pipeline/compose/layouts/title/, exact rules H6 and H7),
 * carried as NOT APPROVED: Brandon has not seen them, and their names say so.
 */
export function momentOf(view: TitleView): TitleMoment {
  if (view.trouble === STORAGE) return view.fresh ? 'first_ride_cannot_save' : 'returning_cannot_save_not_approved';
  if (view.trouble === HELD) return view.fresh ? 'first_ride_other_tab_not_approved' : 'returning_other_tab_not_approved';
  return view.fresh ? 'first_ride' : 'returning_main';
}

/**
 * Nothing of the account is shown on the Title: the file stands as composed, its pointed rule laid from the kit.
 * PICK (rule 24 (1); the look sample's line of research/round7/compose/STAND-INS.md Part 2, order 2.11
 * `divider`; the lead's ruling s2p, "each binder calls it once"): the rule under the game's name is the same
 * rule on the Title and on Main, and Main lays the kit's, so the Title lays it too and the lettering does not
 * change its rule at the press of MAIN MENU.
 */
export const bind: Binder = pointed(() => undefined);

/**
 * The view of an account. PICK (GAME-PLAN-exact-rules.md l.141, I1, names "a fresh profile" and "a returning
 * profile" and not what tells them apart; l.143, I2: the started ride is saved before it is unfrozen): a
 * profile is fresh until its first ride is begun (the save's count of rides begun is none).
 */
export function viewOf(account: Kept, was?: TitleView): TitleView {
  return { fresh: !(account.rides > 0), run: hasRun(account) === true, ...(was?.trouble === undefined ? {} : { trouble: was.trouble }) };
}

/**
 * A press. RIDE, on a fresh profile only, asks for the first ride (I2; game-plan/SCREENS-menus.md l.575:
 * "`RIDE` goes straight to Keep Level 1 on first launch"). MAIN MENU, on a returning profile only, opens
 * Main. Back stays on the Title (l.575: "No parent. In-game Back stays here"): a stay. The gear is the
 * app's (it opens the Settings); a banner's offers are the notices' reducer's. RIDE under the storage banner
 * rides as without it (the composed moment: "RIDE keeps the focus"). Under the other tab's banner RIDE takes
 * no press (H6: starting is disabled there; the build's composed moment lays it disabled); MAIN MENU opens
 * Main there as without it, for Main is read-only under that banner and starts nothing.
 */
export function press(view: TitleView, control: string): Step<TitleView> | null {
  if (control === RIDE) return view.fresh && view.trouble !== HELD ? rideStep(view, firstRide(), view.run) : null;
  if (control === MAIN_MENU) return view.fresh ? null : { kind: 'open', view, screen: OPENS.main };
  if (control === 'back') return { kind: 'stay', view };
  return null;
}
