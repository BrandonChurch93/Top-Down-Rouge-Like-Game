// The Main menu: the wallet, the level that is open and the two doors that are earned, from a view of the
// account; and its reducer (src/ui/road.ts): each door an `open` naming its screen. Where the road holds no
// view of the screen the file stands as composed. The gear is the app's (it opens the Settings); the Resume
// card tells the ride kept where the view holds it, laid by the Resume panel's own hands
// (src/ui/binders/resume_panel.ts `show`: the land's picture, its level, its clock, the build strip); a
// banner's offers are the notices' reducer's (src/ui/binders/save_notices.ts).
import { levels } from '../../data/index';
import { count, each, named, setText, setVars } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import type { Step } from '../road';
import { TABS } from './codex_armoury';
import type { Kept } from './g2/account';
import { hasRun, openLevel, rideOf } from './g2/account';
import type { SavedRun } from './fixtures/account';
import { show as showCard } from './resume_panel';
import { OPENS } from './g2/deeds';
import type { Banner } from './g2/trouble';
import { viewIn } from './g2/view';
import { walleted } from './g2/wallet';

export const screens = ['main_menu'] as const;

/**
 * The doors that are locked until earned, by the end of their text key (game-plan/GAME-PLAN-exact-rules.md
 * l.145, I3: "Show Codex locked with the first boss kill condition and Stable locked with the first mutation
 * condition until earned"). Each one's lock line is its key and `_lock`.
 */
export const EARNED = ['stable', 'codex'] as const;
export type Door = (typeof EARNED)[number];
export const doorKey = (door: Door): string => `menu.main.${door}`;
export const lockKey = (door: Door): string => `${doorKey(door)}_lock`;

/** What Main reads of the account, and the lock tip that is open. */
export interface MainView {
  gold: number;
  /** The level to win next: the line under LEVEL SELECT. */
  open: { land: string; level: number };
  /** Whether a ride is saved: the Resume card stands. */
  run: boolean;
  /** The doors earned. */
  doors: readonly Door[];
  /** The locked door whose lock tip is open (game-plan/SCREENS-menus.md l.576, LR243: one at a time). */
  tip: Door | null;
  /**
   * The oldest earned presentation not yet seen, where there is one: VIEW VICTORY stands
   * (GAME-PLAN-exact-rules.md l.89, F6: "Main shows View victory for an unfinished presentation ... If
   * several are deferred, show the oldest first"). Not named: none is owed.
   */
  victory?: Pending;
  /** The trouble of the save whose banner lies on Main, given by the app (not of the account). Not named: none. */
  trouble?: Banner;
  /** The ride kept, where the account hands it whole: the Resume card tells it. Not named: the card stands as its file composes it. */
  ride?: SavedRun;
}
/** One entry of the account's `pending`, as the save keeps it. */
export type Pending = NonNullable<Kept['pending']>[number];

export const LEVEL_SELECT = 'level_select';
export const RESUME_CARD = 'resume_card';
export const UPGRADES = 'menu.main.upgrades';
export const STORE = 'menu.main.store';
export const VIEW_VICTORY = 'menu.main.view_victory';

/** The end of a moment's name where the lock tip of each door is open (the planning's two: `locked_row_tooltip`, `locked_row_tooltip_codex`). */
const TIP_END: Record<Door, '' | '_codex'> = { stable: '', codex: '_codex' };
/** The trouble under which Main is read-only (exact rules H6; LR500, which changes LR410: the read-only Main under a banner). */
export const READ_ONLY: Banner = 'other_tab';
/**
 * What the read-only Main does not open: the composed `second_tab` dims the first four and leaves the Stable
 * and the Codex open. PICK (exact rules H6 names "starting, resuming, buying ..." and not the reveal; F6: the
 * presentation's Next "plays the mount reveal, then opens the revealed land"): VIEW VICTORY is shut with them,
 * for seeing the presentation through changes the profile, which a read-only tab cannot write; the build's
 * composed `other_tab_view_victory_not_approved` shows it disabled.
 */
export const SHUT_READ_ONLY: readonly string[] = [RESUME_CARD, LEVEL_SELECT, UPGRADES, STORE, VIEW_VICTORY];
export const readOnly = (view: MainView): boolean => view.trouble === READ_ONLY;
/** The trouble whose banner tells that nothing is being saved (exact rules H7); Main stays whole under it. */
export const UNSAVED: Banner = 'storage';

/** The moments of Main a view asks for. Those named not approved are the build's own composed files (pipeline/compose/layouts/main_menu/): Brandon has not seen them. */
/**
 * The build's copy of the planning's `view_victory` (pipeline/compose/moments/main_menu.py, not approved): the
 * same page, the seal of VIEW VICTORY named by the kit's row, which the painter draws. The planning's own
 * names it by the path of a file of the kit, which the game does not hold. PICK of the lead (10:41 AM MT, Dec
 * 3, 2026, by G's mail of 10:42): the build's copy is shown in the planning's place; the planning's stays as it is.
 */
export const VICTORY_BUILT = 'view_victory_not_approved';
export type MainMoment =
  | 'saved' | 'second_tab' | 'cannot_save_saved_not_approved'
  | 'view_victory' | typeof VICTORY_BUILT | `locked_row_tooltip${'' | '_codex'}` | 'early_locked'
  | 'other_tab_not_approved' | `other_tab_tooltip${'' | '_codex'}_not_approved` | 'other_tab_view_victory_not_approved'
  | 'cannot_save_not_approved' | `cannot_save_tooltip${'' | '_codex'}_not_approved` | 'cannot_save_view_victory_not_approved';

/**
 * The composed moment of a view. With a ride saved the Resume card stands: read-only under the other tab's
 * banner, whole under the storage banner. With none saved, under each banner and under none: VIEW VICTORY
 * where a presentation is owed, else a lock tip that is open, else the menu alone. A banner and what else
 * Main shows stand together, so no order between them is picked. NOT SHOWN, for no file of Main is composed
 * with them: a lock tip or VIEW VICTORY beside the Resume card, and a lock tip beside VIEW VICTORY (there
 * VIEW VICTORY is shown, as the gold control, and the tip is not). Where the planning's `view_victory` is
 * asked for and `moments`, the moments the screen holds in this window, has the build's copy of it
 * (`VICTORY_BUILT`), the copy is taken in its place.
 */
export function momentOf(view: MainView, moments: readonly string[] = []): MainMoment {
  const of = listed(view);
  return of === 'view_victory' && moments.includes(VICTORY_BUILT) ? VICTORY_BUILT : of;
}
function listed(view: MainView): MainMoment {
  if (view.run) return readOnly(view) ? 'second_tab' : view.trouble === UNSAVED ? 'cannot_save_saved_not_approved' : 'saved';
  const tip = view.tip === null ? null : TIP_END[view.tip];
  if (readOnly(view)) return view.victory !== undefined ? 'other_tab_view_victory_not_approved' : tip !== null ? `other_tab_tooltip${tip}_not_approved` : 'other_tab_not_approved';
  if (view.trouble === UNSAVED) return view.victory !== undefined ? 'cannot_save_view_victory_not_approved' : tip !== null ? `cannot_save_tooltip${tip}_not_approved` : 'cannot_save_not_approved';
  return view.victory !== undefined ? 'view_victory' : tip !== null ? `locked_row_tooltip${tip}` : 'early_locked';
}

/**
 * Lay a view over a copy of a file of Main: the wallet, the open level, and each earned door open or locked
 * (a locked door keeps its place and its word and wears the lock: the state the composed locked door has),
 * and on the Resume card the ride kept: its land and that land's picture, its level, its clock, what it carries.
 * The lock tip, VIEW VICTORY and the banner are the file's own: `momentOf` names the file that holds them.
 */
export function show(elements: LayoutElement[], view: MainView): void {
  setText(named(elements, 'wallet'), count(view.gold));
  const land = levels.find((l) => l.code === view.open.land);
  if (land !== undefined) setVars(elements, 'menu.main.land_line', { land: land.name, level: view.open.level });
  for (const el of each(elements)) {
    const door = EARNED.find((d) => el.text_key === doorKey(d));
    if (door === undefined) continue;
    if (view.doors.includes(door)) delete el.state; else el.state = 'locked';
  }
  // The Resume card, where the file holds one: the ride kept, by the hands that lay it on the Resume panel.
  if (view.run && view.ride !== undefined) showCard(elements, { wallet: view.gold, open: view.open, run: view.ride });
}

const laid: Binder = (elements, ctx) => {
  const view = viewIn<MainView>(ctx);
  if (view !== undefined) show(elements, view);
};
/** The binder the page calls: what `laid` lays, and the wallet's pill as wide as the gold it shows (./g2/wallet.ts). */
export const bind: Binder = walleted(laid);

/**
 * The view of an account. The doors earned are the account's `doors` (the save's own key: see
 * src/ui/binders/g2/account.ts); a tip that was open stays open while its door is locked; a trouble the
 * app laid on the view stays. PICK (GAME-PLAN-exact-rules.md l.89, F6, "show the oldest first", and the
 * save names no order of `pending`): the first entry of the list is read as the oldest.
 */
export function viewOf(account: Kept, was?: MainView): MainView {
  const doors = EARNED.filter((d) => (account.doors ?? []).includes(d));
  const tip = was?.tip ?? null;
  const victory = (account.pending ?? [])[0];
  return {
    gold: account.gold, open: openLevel(account), run: hasRun(account) === true, doors, tip: tip !== null && !doors.includes(tip) ? tip : null,
    ...(victory === undefined ? {} : { victory }), ...(was?.trouble === undefined ? {} : { trouble: was.trouble }),
    ...(rideOf(account) === undefined ? {} : { ride: rideOf(account)! }),
  };
}

/** The screen a door opens. PICK (SCREENS-menus.md l.586, "Codex from Main; its tabs are siblings", names no tab the Codex opens on): the first tab of the Codex's own list. */
const BEHIND: Record<Door, string> = { stable: OPENS.stable, codex: Object.values(TABS)[0]! };

/**
 * A press (SCREENS-menus.md l.576: "Level Select opens World Map. Store, Stable, Codex, Upgrades and
 * Settings open from their entries"). A locked door opens its lock tip and nothing else; the tip closes on
 * the next press (l.587: "closes on the next tap or by Back, Escape or B"). PICK (l.587 does not say
 * whether the tap that closes the tip is also taken by what it lands on; the composed proposal of
 * `early_locked`: "Any tap, on the tooltip too, or a move of the focus puts it away; a tap on it presses
 * nothing under it"): a press on a control puts the tip away and is taken; a press on the locked door whose
 * tip is open only closes it. Back with a tip open closes it; else Main is left (to the Title).
 * VIEW VICTORY opens the Victory `with` the presentation owed (l.576: "returns to the oldest deferred earned
 * presentation via its saved Victory"). Read-only, under the other tab's banner, what the composed moments
 * dim (SHUT_READ_ONLY) takes no press. A banner's offers are not taken here: the notices' reducer takes them.
 */
export function press(view: MainView, control: string): Step<MainView> | null {
  const shut: MainView = { ...view, tip: null };
  if (control === 'back') return view.tip !== null ? { kind: 'stay', view: shut } : null;
  const door = EARNED.find((d) => control === doorKey(d));
  if (door !== undefined) {
    if (view.doors.includes(door)) return { kind: 'open', view: shut, screen: BEHIND[door] };
    return { kind: 'stay', view: { ...view, tip: view.tip === door ? null : door } };
  }
  if (readOnly(view) && SHUT_READ_ONLY.includes(control)) return null;
  if (control === VIEW_VICTORY) return view.victory !== undefined ? { kind: 'open', view: shut, screen: OPENS.victory, with: { presentation: view.victory } } : null;
  if (control === LEVEL_SELECT) return { kind: 'open', view: shut, screen: OPENS.map };
  if (control === UPGRADES) return { kind: 'open', view: shut, screen: OPENS.upgrades };
  if (control === STORE) return { kind: 'open', view: shut, screen: OPENS.store };
  if (control === RESUME_CARD) return view.run ? { kind: 'open', view: shut, screen: OPENS.resume } : null;
  return null;
}
