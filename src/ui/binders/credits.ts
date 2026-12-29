// The binder of the Credits: the names, and under the later viewing from a paused run the run's own HUD.
// The plan supplies no names (LR103). Until there are rows, reuse the painted title and rider.
// See src/ui/bind.ts for a binder's shape.
import { bindHud, named } from '../bind';
import { composedPicture } from '../item-art';
import { viewIn } from './g2/view';
import type { Kept } from './g2/account';
import { dressPreview } from './g2/loadout-rider';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import type { Step } from '../road';

export const screens = ['credits'] as const;

/** What the Credits show: the names, in their order. */
export interface CreditsView {
  names: readonly string[];
  look?: Kept['look'];
  reward?: { mount: string; starter?: string };
}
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
/** Keep both pieces inside the existing well; neither changes its scroll extent. */
export function show(elements: LayoutElement[], view: CreditsView, rideMount?: string, starter?: string): void {
  const well = named(elements, WELL);
  if (!well?.box || well.children?.length) return;
  if (view.names.length) throw new Error('The Credits\' layout holds no sample row of a name: the names wait for a composed row (LR103).');
  const width = well.box[2]!, height = well.box[3]!;
  const size = Math.min(width * 0.92, height);
  const left = (width - size) / 2, top = (height - size) / 2;
  // The title kit is menu-only. The finale uses the mount from the reveal,
  // including when View Victory restores it without a live ride.
  if (rideMount) {
    well.children = [
      { name: 'credits title', text_key: 'menu.ending.title', style: 'title', size: size * 0.114,
        scales: false, line_height: 1.2, box: [left, top + size * 0.03, size, size * 0.14] },
    ];
    // The plinth name requests the whole picture (menu-pictures.ts).
    // Draw it at the root so transparent pixels don't get a tile backing.
    const cloth = view.look?.['Horse Cloth'];
    const figure: LayoutElement = { name: 'preview rider, mount and weapon', picture: composedPicture(rideMount), fit: 'contain',
      ...(starter ? { starter } : {}),
      ...(cloth && cloth !== 'horse_cloth_crimson_sunbursts' ? { wears: cloth } : {}),
      box: [well.box[0]! + left, well.box[1]! + top + size * 0.21, size, size * 0.76] };
    elements.push(figure);
    if (view.look) dressPreview(elements, figure, rideMount, view.look);
    return;
  }
  well.children = [
    { name: 'credits title painting', part: 'art.title.lettering.computer', box: [left, top + size * 0.03, size, size * 0.14] },
    { name: 'credits mounted knight', part: 'art.title.rider', box: [left, top + size * 0.21, size, size * 0.76] },
  ];
}

export const bind: Binder = (elements, ctx) => {
  // Over a paused run (from_settings_paused) the HUD under the dim is the run's own.
  if (ctx.state !== null) bindHud(elements, ctx.state);
  const view = viewIn<CreditsView>(ctx) ?? shownView();
  if (!ctx.state) return show(elements, view, view.reward?.mount, view.reward?.starter);
  const award = ctx.state.stats.lordKilled?.mount;
  const ride = ctx.state.meta.start.loadout;
  show(elements, view, award || ride.mount, award ? ride.starter : undefined);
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
