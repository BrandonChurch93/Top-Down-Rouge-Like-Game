// The binder of the Abandon prompt: the gold the saved run keeps, over the view it was asked from (the Resume
// panel on the menu, or the screen where a Ride would replace the saved run).
// game-plan/SCREENS-menus.md l.546 and l.579; exact rules G3 to G6. See src/ui/bind.ts for a binder's shape.
import { byKey, count, setVars } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { saveA } from './fixtures/account';
import type { SavedRun } from './fixtures/account';
import { show as showResume } from './resume_panel';
import { show as showLoadout, type LoadoutView } from './loadout';
import { wearPortraits } from './g2/portraits';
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
  loadout?: LoadoutView;
  road: AbandonRoad; wallet: number; open: { land: string; level: number }; run: SavedRun;
  /** Whether the Store holds a new thing, handed on to the Resume panel's `show` for the menu behind (its `fresh`). */
  fresh?: boolean;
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
  // The rider behind Ride Out belongs to the requested ride, not the one being abandoned.
  if (view.road === 'ride' && view.loadout) {
    wearPortraits(elements);
    showLoadout(elements, view.loadout);
  } else {
    showResume(elements, { wallet: view.wallet, open: view.open, run: view.run, ...(view.fresh === undefined ? {} : { fresh: view.fresh }) });
  }
  setVars(elements, BODY, { amount: count(view.run.kept) });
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
