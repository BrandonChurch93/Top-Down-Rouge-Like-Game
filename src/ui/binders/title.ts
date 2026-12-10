// The Title: its reducer, and a binder that lays the ride kept on the Resume card and nothing else. The Title
// shows no wallet and no record (game-plan/GAME-PLAN-exact-rules.md l.141, I1; the composed lists: "Fresh
// profile, no save, no wallet shown"), so a file of it stands as composed but for that card; which moment is
// shown is told by `momentOf`. This file itself reads src/data and the road's types, and of the rules names
// nothing; the card's hands are the Resume panel's (./resume_panel.ts), which read the binders' own
// ../bind for the clock's words, as Main's binder does. A banner's offers are the notices' reducer's
// (src/ui/binders/save_notices.ts).
// THE RETURNING TITLE WITH A RIDE KEPT (the keeper's row O2617; exact rules l.141, I1: "On a returning
// profile, Title points to Main and, only with a valid active ride, also to Resume as the primary action";
// game-plan/SCREENS-menus.md l.7 and l.575). Laid by floor reader 7 on the second screens' helper's yes and
// picks (his mails of Dec 10, 2026, 9:03 and 9:44 AM MT), each marked PICK below as his.
import type { Binder } from '../bind';
import type { Step } from '../road';
import type { SavedRun } from './fixtures/account';
import type { Kept } from './g2/account';
import { emptyKept, hasRun, openLevel, rideOf } from './g2/account';
import { OPENS } from './g2/deeds';
import { firstRide, rideStep } from './g2/ride';
import type { Banner } from './g2/trouble';
import { viewIn } from './g2/view';
import { show as showCard } from './resume_panel';

export const screens = ['title'] as const;

/** What the Title reads of the account. */
export interface TitleView {
  /** A fresh profile: no ride was ever begun. It is offered RIDE; a returning one MAIN MENU (I1). */
  fresh: boolean;
  /** Whether a ride is saved: the Resume card stands and RESUME is offered before MAIN MENU (I1). */
  run: boolean;
  /** The ride kept, where the account hands it whole: the Resume card tells it. Not named: the card stands as its file composes it. */
  ride?: SavedRun;
  /** The trouble of the save whose banner lies on the Title, given by the app (not of the account). Not named: none. */
  trouble?: Banner;
}

export const RIDE = 'menu.title.ride';
export const MAIN_MENU = 'menu.title.main_menu';
/**
 * The door RESUME of a returning profile with a ride kept: the planning's card "Resume card", pressed by the
 * id the composer gives it (src/ui/compose.ts `controlId`), which is Main's card's own (./main_menu.ts
 * `RESUME_CARD`). PICK (the second screens' helper's, 9:44 AM MT: "the door's id is `resume_card` as on Main
 * (exported from title.ts) ... No `control` laid on the card to rename it"; the plan's word of the door,
 * `menu.title.resume`, game-plan/GAME-PLAN-text.md l.335, stands on the card's first line and is no control).
 */
export const RESUME_CARD = 'resume_card';

/** The trouble whose banner the Title is composed with (exact rules H7: the browser refuses storage at the first launch). */
export const STORAGE: Banner = 'storage';

/** The trouble under which nothing is started (exact rules H6: another tab holds the game; "starting ... is disabled there"). */
export const HELD: Banner = 'other_tab';

/** The moments of the Title: of a fresh profile and of a returning one with no ride kept and with one, with no trouble and under each banner. */
export type TitleMoment =
  | 'first_ride' | 'first_ride_cannot_save' | 'first_ride_other_tab_not_approved'
  | 'returning_main' | 'returning_resume' | 'returning_cannot_save_not_approved' | 'returning_other_tab_not_approved'
  | 'returning_resume_cannot_save_not_approved';

/**
 * The composed moment of a view: the first ride's Title or the returning profile's, each with the banner
 * of the trouble the app lays. The planning composed the storage banner on the first launch alone; the
 * other four are the build's own composed files (pipeline/compose/layouts/title/, exact rules H6 and H7),
 * carried as NOT APPROVED: Brandon has not seen them, and their names say so.
 * A returning profile with a ride kept and no trouble is shown the planning's own `returning_resume`: the
 * Resume card first and MAIN MENU beside it (PICK, the second screens' helper's (1) and (2), 9:03 AM MT:
 * "fresh false, run true, no trouble -> `returning_resume`"). Under the other tab's banner the file stays the
 * one of a returning profile with no ride, MAIN MENU alone (his (3); H6: "resuming ... is disabled there").
 * Under the storage banner a ride kept keeps its card (PICK, his (3): "Under the storage banner with a ride:
 * a build moment `returning_resume_cannot_save_not_approved`"): the planning's own state of the card laid under
 * rule BN's banner (pipeline/compose/moments/title.py), the card first, MAIN MENU after it, the banner's offers
 * beside them. H7 takes the saving and nothing of the ride.
 */
export function momentOf(view: TitleView): TitleMoment {
  if (view.trouble === STORAGE) {
    if (view.fresh) return 'first_ride_cannot_save';
    return view.run ? 'returning_resume_cannot_save_not_approved' : 'returning_cannot_save_not_approved';
  }
  if (view.trouble === HELD) return view.fresh ? 'first_ride_other_tab_not_approved' : 'returning_other_tab_not_approved';
  if (view.fresh) return 'first_ride';
  return view.run ? 'returning_resume' : 'returning_main';
}

/** An account with nothing earned: the Title shows no wallet and no open level, so the card's hands are given its own and no element of the Title reads them. */
const NOTHING = emptyKept();

/**
 * Lay a view over a copy of a file of the Title: on the Resume card the ride kept, its land and that land's
 * picture, its level, its clock, what it carries, by the hands that lay it on the Resume panel and on Main's
 * card (./resume_panel.ts `show`; PICK, the second screens' helper's (2): "bound by resume_panel.ts `show` as
 * main_menu.ts binds its card"). A ride saved of which nothing is told leaves the card as its file composes
 * it; a file with no card takes a ride as no ride. Nothing else of the account is shown on the Title.
 */
export function show(elements: Parameters<Binder>[0], view: TitleView): void {
  if (view.run && view.ride !== undefined) showCard(elements, { wallet: NOTHING.gold, open: openLevel(NOTHING), run: view.ride });
}

/** The binder the page calls: the road's view where one is given; with none the file stands as composed. */
export const bind: Binder = (elements, ctx) => {
  const view = viewIn<TitleView>(ctx);
  if (view !== undefined) show(elements, view);
};

/**
 * The view of an account. PICK (GAME-PLAN-exact-rules.md l.141, I1, names "a fresh profile" and "a returning
 * profile" and not what tells them apart; l.143, I2: the started ride is saved before it is unfrozen): a
 * profile is fresh until its first ride is begun (the save's count of rides begun is none).
 */
export function viewOf(account: Kept, was?: TitleView): TitleView {
  return {
    fresh: !(account.rides > 0), run: hasRun(account) === true,
    ...(rideOf(account) === undefined ? {} : { ride: rideOf(account)! }),
    ...(was?.trouble === undefined ? {} : { trouble: was.trouble }),
  };
}

/**
 * A press. RIDE, on a fresh profile only, asks for the first ride (I2; game-plan/SCREENS-menus.md l.575:
 * "`RIDE` goes straight to Keep Level 1 on first launch"). MAIN MENU, on a returning profile only, opens
 * Main. The Resume card, on a returning profile with a ride kept only, opens the Resume panel as Main's card
 * does (PICK, the second screens' helper's (2); game-plan/SCREENS-menus.md l.578; ./main_menu.ts `press`),
 * and under the other tab's banner it takes no press (H6: resuming is disabled there; the file shown there
 * holds no card). Back stays on the Title (l.575: "No parent. In-game Back stays here"): a stay. The gear is the
 * app's (it opens the Settings); a banner's offers are the notices' reducer's. RIDE under the storage banner
 * rides as without it (the composed moment: "RIDE keeps the focus"). Under the other tab's banner RIDE takes
 * no press (H6: starting is disabled there; the build's composed moment lays it disabled); MAIN MENU opens
 * Main there as without it, for Main is read-only under that banner and starts nothing.
 */
export function press(view: TitleView, control: string): Step<TitleView> | null {
  if (control === RIDE) return view.fresh && view.trouble !== HELD ? rideStep(view, firstRide(), view.run) : null;
  if (control === MAIN_MENU) return view.fresh ? null : { kind: 'open', view, screen: OPENS.main };
  if (control === RESUME_CARD) return !view.fresh && view.run && view.trouble !== HELD ? { kind: 'open', view, screen: OPENS.resume } : null;
  if (control === 'back') return { kind: 'stay', view };
  return null;
}
