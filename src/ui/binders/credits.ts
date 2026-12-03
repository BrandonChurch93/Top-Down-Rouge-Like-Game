// The binder of the Credits: the names, and under the later viewing from a paused run the run's own HUD.
// The plan writes no name of the credits (game-plan/LEAD-RULINGS.md LR103: "the credits stay the title
// CREDITS over an empty panel"; they are Brandon's): the panel's well stays empty and no name is made up.
// See src/ui/bind.ts for a binder's shape.
import { bindHud, named } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import type { Step } from '../road';

export const screens = ['credits'] as const;

/** What the Credits show: the names, in their order. */
export interface CreditsView { names: readonly string[] }
/** The view shown today. PICK (game-plan/LEAD-RULINGS.md LR103; game-plan/SCREENS-menus.md l.41): no name is written, so none is shown. */
export const shownView = (): CreditsView => ({ names: [] });

/** How the Credits were reached: from the campaign's ending, or from Settings (over the menus, or over a paused run), and whether this account has seen the ending. */
export interface CreditsRoad { finale: boolean; paused: boolean; endingSeen: boolean }
/**
 * The moment of a road (LR103 with LR455 and LR456: WORLD MAP shows only in the campaign's finale, a later
 * viewing shows Back alone; the three grounds of the later viewing are the layouts' own, P2-50): over a paused
 * run the stopped run is the ground; else the Ending painting once the ending was seen; else the menu landscape.
 */
export function creditsMoment(road: CreditsRoad): string {
  if (road.finale) return 'first_viewing';
  if (road.paused) return 'from_settings_paused';
  return road.endingSeen ? 'from_settings_seen' : 'from_settings';
}

/** The well the names stand in. */
export const WELL = 'credit names';
/** Lay a view over a copy of a file of the Credits. With no name the well is left as the file has it: empty. */
export function show(elements: LayoutElement[], view: CreditsView): void {
  const well = named(elements, WELL);
  // The file draws no row of a name (LR103), so there is no sample to set a name by: a name shown here would be a made-up layout.
  if (well === null || view.names.length === 0) return;
  throw new Error('The Credits\' layout holds no sample row of a name: the names wait for a composed row (LR103).');
}

export const bind: Binder = (elements, ctx) => {
  // Over a paused run (from_settings_paused) the HUD under the dim is the run's own.
  if (ctx.state !== null) bindHud(elements, ctx.state);
  show(elements, shownView());
};

/** The button of the first viewing, and where it leads. */
export const TO_MAP = 'menu.credits.to_map';
export const WORLD_MAP = 'world_map';
/**
 * A press on the Credits (src/ui/road.ts). WORLD MAP, shown in the finale only (LR103 with LR455): the account
 * is told the ending was seen (the deed `ending_seen`, by which a later viewing is `from_settings_seen`), then
 * the World Map with no way back here. Back is the road's.
 */
export function press(view: CreditsView, control: string): Step<CreditsView> | null {
  return control === TO_MAP ? { kind: 'deed', view, deed: { type: 'ending_seen' }, then: { screen: WORLD_MAP } } : null;
}
