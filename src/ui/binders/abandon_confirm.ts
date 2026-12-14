// The binder of the Abandon prompt: the gold the saved run keeps, over the view it was asked from (the Resume
// panel on the menu, or the screen where a Ride would replace the saved run).
// game-plan/SCREENS-menus.md l.546 and l.579; exact rules G3 to G6. See src/ui/bind.ts for a binder's shape.
import { byKey, count, setVars } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { saveA } from './fixtures/account';
import type { SavedRun } from './fixtures/account';
import { show as showResume } from './resume_panel';
import { show as showLoadout } from './loadout';
import type { LoadoutView } from './loadout';
import { MOUNTS } from './stable';
import { firstRide } from './g2/ride';
import type { Ride } from './g2/ride';
import { layOwnPointedRules } from '../own-rules';
import type { Step } from '../road';
import { viewIn } from './g2/view';
import { layPromptLines } from './g2/prompt-lines';
import { walleted } from './g2/wallet';

export const screens = ['abandon_confirm'] as const;

/** Where Abandon was asked: on the Resume panel, or by a Ride that would replace the saved run. */
export type AbandonRoad = 'resume' | 'ride';
/** What the prompt shows: its road, the saved run (its kept gold is the save's reckoning), and the menu behind. */
export interface AbandonView {
  road: AbandonRoad; wallet: number; open: { land: string; level: number }; run: SavedRun;
  /** Whether the Store holds a new thing, handed on to the Resume panel's `show` for the menu behind (its `fresh`). */
  fresh?: boolean;
  /** The ride asked for, on the road of a Ride (./g2/ride.ts, `rideStep`: the prompt is opened with its road and that ride). */
  ride?: Ride;
  /** The Loadout's own view of the account for that ride, where the road hands it: the starters owned and the mounts won are the account's. */
  loadout?: LoadoutView;
}

/**
 * The Loadout behind the prompt of a Ride: the level, the starter and the mount of the ride asked.
 * PICK J115 (game-plan/SCREENS-menus.md l.579 names the requested ride and no line says what stands behind
 * the prompt; src/ui/own-rules.ts l.9, "nothing behind a prompt changes its look the moment the prompt
 * opens"; the keeper's row O3948): the copy of the Loadout the prompt's files carry is laid by the Loadout's
 * own `show`, so behind the dim stands the Loadout the player left. Where the road hands the Loadout's view
 * it is that one; where it hands the ride alone, what every account owns (the first ride's starter, the
 * mounts no land locks) and what the ride names are shown owned, and nothing else. To undo: `behind` and its
 * one call in `show`.
 */
function behind(view: AbandonView): LoadoutView | null {
  if (view.loadout !== undefined) return view.loadout;
  const ride = view.ride;
  if (ride === undefined) return null;
  const starters = [...new Set([firstRide().starter, ride.starter])];
  const mounts = [...new Set([...MOUNTS.filter((m) => m.land === null).map((m) => m.id), ride.mount])];
  return { gold: view.wallet, level: ride.level, starter: ride.starter, mount: ride.mount, starters, mounts, focus: null, run: true };
}

/**
 * The view shown until the save exists. PICK (research/round7/compose/list/SCREENS-menus.md l.72, "Save A:
 * You keep 266 gold"; game-plan/SCREENS-menus.md l.483): the lists' fixture Save A, whose run is the one abandoned.
 */
export function shownView(road: AbandonRoad): AbandonView {
  const a = saveA();
  if (a.run === null) throw new Error('The fixture Save A holds no saved run to abandon.');
  return { road, wallet: a.wallet, open: a.open, run: a.run };
}

/**
 * The moment of a road (SCREENS-menus.md l.546: `ABANDON THIS RUN?` or `ABANDON AND RIDE?`). The third moment
 * of the folder, `focus_cancel`, is the app's: where the focus starts on a prompt that destroys.
 */
export const abandonMoment = (road: AbandonRoad): string => (road === 'ride' ? 'abandon_and_ride' : 'abandon');

export const BODY = 'menu.abandon.body';
export const TITLES: Record<AbandonRoad, string> = { resume: 'menu.abandon.title', ride: 'menu.abandon.title_ride' };
/** The road a file was composed for: told by the title it holds. */
export const roadOf = (elements: LayoutElement[]): AbandonRoad => (byKey(elements, TITLES.ride).length > 0 ? 'ride' : 'resume');

/** Lay a view over a copy of a file of the prompt: the gold kept, and the wallet, the open level and the saved run on the view behind. */
export function show(elements: LayoutElement[], view: AbandonView): void {
  // The view behind: the menu's wallet and open level, and where the file holds them the Resume panel and card.
  // LINES LENT BY G3, 4:42 AM Dec 12, 2026, row O3065 (V1's red 49bf7623404a558164968082070a3a0161a85059): `fresh`.
  showResume(elements, { wallet: view.wallet, open: view.open, run: view.run, ...(view.fresh === undefined ? {} : { fresh: view.fresh }) });
  setVars(elements, BODY, { amount: count(view.run.kept) });
  // The Loadout behind the prompt of a Ride is the ride asked (PICK J115, `behind`): laid after the menu's
  // values, so the land line says the level to ride and not the open one; only on a file composed for that
  // road, which alone carries the Loadout's copy.
  const loadout = behind(view);
  if (loadout !== null && roadOf(elements) === 'ride') showLoadout(elements, loadout);
}

/**
 * The view the road hands (BindContext.view) is the one laid; where the road gave none, the lists' fixture
 * on the road the file was composed for. The file is the caller's to choose by `abandonMoment(view.road)`.
 */
export const bind: Binder = walleted((elements, ctx) => {
  show(elements, viewIn<AbandonView>(ctx) ?? shownView(roadOf(elements)));
  // Every stand-in of the pointed rule that is this screen's own is laid from the kit (src/ui/pointed-rule.ts:
  // arm, star, arm mirrored in the rule's own box), after the view; a rule of the screen copied behind it stays
  // as that screen's own binder leaves it (src/ui/own-rules.ts).
  layOwnPointedRules(elements);
  // The words of the gold kept stand at their full size on the lines they need (./g2/prompt-lines.ts; row O2284).
  layPromptLines(elements, ctx.file, [BODY]);
});

export const CANCEL = 'menu.common.cancel';
export const ACTION = 'menu.abandon.action';
export const MAIN_MENU = 'main_menu';
/** The ride's own screen in the composed lists: where the new ride starts once the saved one is dropped. */
export const RIDE = 'hud';
/**
 * A press on the prompt (src/ui/road.ts; game-plan/SCREENS-menus.md l.483, the Abandon proof). CANCEL returns
 * with the run kept. ABANDON asks the save to end the saved run and bank its share; from Resume the Main Menu
 * follows (the receipt `menu.abandon.receipt` is its to show), from Ride the new ride.
 */
export function press(view: AbandonView, control: string): Step<AbandonView> | null {
  if (control === CANCEL) return { kind: 'back', view };
  if (control === ACTION) return { kind: 'deed', view, deed: { type: 'abandon', road: view.road }, then: { screen: view.road === 'ride' ? RIDE : MAIN_MENU } };
  return null;
}
