// THE SMALL BAR AS A PART OF THE WINDOW'S FOOT (the keeper's row O1829: on LA1.1 the interface's edge marker
// lies across the Ironclad Captain's small bar; the lead's order on the row: "the edge marker gives way to its
// own body"). The app lays a marker on the HUD-safe border and clears it of the HUD's parts (src/ui/edge-marker.ts,
// clearOfHud); the scene lays a body's small bar over its head (src/scenes/level/model.ts, list(): an item of
// the kind `health`, its x and y the bar's middle, its size the body's radius). The two hands did not read each
// other. Here the bars the scene lists are turned into parts pinned to the window's foot, which clearOfHud
// already goes over (its FOOT_PINS), so a marker that would lie on its own body's bar stands over the bar.
//
// PURE: what is listed, the bar's frame, the part's unit, the camera and the window in; elements out. Nothing
// is drawn of them (no fill, no part, no word): they are handed to clearOfHud beside the HUD's elements, and
// to nothing else. No number of the game is typed: the bar's size is its painter's own sum
// (src/world/marks/field.ts, paintHealth: the track's frame about the bar's middle, at the body's radius over
// the part's unit; the rim is the track's size and the fill lies inside), with the frame and the unit handed
// in by the page (no file of src/ui reads src/world: the screens app builder's word of Dec 10, 2026, 3:38 AM MT,
// "TAKE IT AS AN ARGUMENT ... the page hands it in").
import type { State } from '../sim/contract/index';
import { bossStands } from './bind';
import { elitesToFind } from './edge-marker';
import type { LayoutElement } from './layouts';
import { boxAt } from './status-row';
import type { Pin, WindowLayout } from './window-rule';

/** A small bar as the scene lists it: the body's id, the bar's middle and the body's radius, in L. */
export interface ListedBar { readonly id: number; readonly x: number; readonly y: number; readonly size: number }
/** The bar's frame (the pack's track): what it stands for on the ground at the part's unit, and its anchor as shares. */
export interface BarFrame { readonly wL: number; readonly hL: number; readonly ax: number; readonly ay: number }
/** What the window shows of the ground, in L: a middle, a width and a height (the rules' view or the scene's camera). */
export interface Shown { readonly x: number; readonly y: number; readonly w: number; readonly h: number }
/** A box, its left top corner first. */
export interface BarBox { readonly x: number; readonly y: number; readonly w: number; readonly h: number }

/** The name of a bar's part: the words, then the body's id. */
export const SMALL_BAR = 'small bar';
export const smallBarName = (id: number): string => `${SMALL_BAR}, ${id}`;
/**
 * The pin of a bar's part: a pin of the window's foot (src/ui/edge-marker.ts, FOOT_PINS), so that a marker over
 * it goes OVER it, to the field's side, and stays in the window.
 * PICK (game-plan/BALANCE-feel.md l.405 keeps an inset under the top strip and from the edges, and says nothing
 * of a body's bar): the foot, as floor reader 2 MEASURED it on Dec 10, 2026 (tests/app/marker-off-small-bar.test.ts,
 * its control: as a part of the foot the marker clears the bar and stays in the window at every place; as a part
 * of the top it leaves the window). To undo: one of TOP_PINS here.
 */
export const SMALL_BAR_PIN: Pin = 'bottom_left';

/** The painted bar's box on the ground, in L: the track's frame about the bar's middle. Null where nothing is painted. */
export function smallBarBoxL(bar: ListedBar, track: BarFrame, unitL: number): BarBox | null {
  if (!(bar.size > 0) || !(unitL > 0) || !(track.wL > 0) || !(track.hL > 0)) return null;
  const scale = bar.size / unitL;
  const w = track.wL * scale;
  const h = track.hL * scale;
  return { x: bar.x - w * track.ax, y: bar.y - h * track.ay, w, h };
}

/**
 * The bodies that carry a marker of the border: the elites the gold arrows point at, and the boss while he stands.
 * PICK (the keeper's row O1829, work/OWED.md; the lead's order: "the edge marker gives way to its own body"; the
 * screens app builder's word of Dec 10, 2026, 3:38 AM MT: "only the bars of the bodies that carry a marker
 * (elitesToFind and the boss)"; game-plan/BALANCE-feel.md l.127 and l.128 name the markers and no bar): a marker
 * gives way to the bars of these bodies alone, so it does not hop for every small enemy's bar that passes the
 * border. To undo (every listed bar a part): hand smallBarParts the ids of all the bars listed (the scene lists
 * the mount's own bar as an item of the kind `health` too: MEASURED in tests/ui/small-bar-part.test.ts).
 */
export const markerBodies = (state: State): number[] => [
  ...elitesToFind(state).map((e) => e.id),
  ...(state.boss !== null && bossStands(state) ? [state.boss.enemyId] : []),
];

/**
 * The listed bars of the bodies `carries` names, as parts of the window's foot: one element a bar that is
 * painted and shows in the window, its box the painted bar's, by its pin. `shown` is what the bars are drawn by.
 */
export function smallBarParts(bars: readonly ListedBar[], carries: readonly number[], track: BarFrame | null | undefined, unitL: number, shown: Shown, lay: WindowLayout): LayoutElement[] {
  if (track === null || track === undefined || !(shown.w > 0) || !(shown.h > 0)) return [];
  const kx = lay.widthPx / shown.w;
  const ky = lay.heightPx / shown.h;
  const HALF = 2; // the middle of what is shown: half its side
  const left = shown.x - shown.w / HALF;
  const top = shown.y - shown.h / HALF;
  const out: LayoutElement[] = [];
  for (const bar of bars) {
    if (!carries.includes(bar.id)) continue;
    const inL = smallBarBoxL(bar, track, unitL);
    if (inL === null) continue;
    const px = { x: (inL.x - left) * kx, y: (inL.y - top) * ky, w: inL.w * kx, h: inL.h * ky };
    // A bar wholly off the window is no part of it.
    if (px.x >= lay.widthPx || px.y >= lay.heightPx || px.x + px.w <= 0 || px.y + px.h <= 0) continue;
    out.push({ name: smallBarName(bar.id), box: boxAt(lay, px, SMALL_BAR_PIN), pin: SMALL_BAR_PIN });
  }
  return out;
}
