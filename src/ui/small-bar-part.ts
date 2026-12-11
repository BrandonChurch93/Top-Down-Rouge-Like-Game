// THE SMALL BAR AS A PART OF THE WINDOW'S FOOT (the keeper's row O1829: on LA1.1 the interface's edge marker
// lies across the Ironclad Captain's small bar; the lead's order on the row: "the edge marker gives way to its
// own body"). The app lays a marker on the HUD-safe border and clears it of the HUD's parts (src/ui/edge-marker.ts,
// clearOfHud); the scene lays a body's small bar over its head (src/scenes/level/model.ts, list(): an item of
// the kind `health`, its x and y the bar's middle, its size the body's radius). The two hands did not read each
// other. Here the bars the scene lists are turned into parts pinned to the window's foot, which clearOfHud
// already goes over (its FOOT_PINS), or to its top, which clearOfHud goes under (TOP_PINS), by the half of the
// window the bar stands in (smallBarPin): a marker that would lie on its own body's bar stands clear of the bar,
// to the field's side.
//
// PURE: what is listed, the bar's frame, the part's unit, the camera and the window in; elements out. Nothing
// is drawn of them (no fill, no part, no word): they are handed to clearOfHud beside the HUD's elements, and
// to nothing else. No number of the game is typed: the bar's size is its painter's own sum
// (src/world/marks/field.ts, paintHealth: the track's frame about the bar's middle, at the body's radius over
// the part's unit; the rim is the track's size and the fill lies inside), with the frame and the unit handed
// in by the page (no file of src/ui reads src/world: the screens app builder's word of Dec 10, 2026, 3:38 AM MT,
// "TAKE IT AS AN ARGUMENT ... the page hands it in").
import { enemyById } from '../sim/contract/index';
import type { State } from '../sim/contract/index';
import { bossStands } from './bind';
import { elitesToFind, hudSafe, inSight, pinOnBorder } from './edge-marker';
import type { LayoutElement } from './layouts';
import { boxAt } from './status-row';
import type { Pin, WindowLayout } from './window-rule';

/** A small bar as the scene lists it: the body's id, the bar's middle and the body's radius, in L. */
export interface ListedBar { readonly id: number; readonly x: number; readonly y: number; readonly size: number }
/** The bar's frame (the pack's track): what it stands for on the ground at the part's unit, and its anchor as shares. */
export interface BarFrame { readonly wL: number; readonly hL: number; readonly ax: number; readonly ay: number }
/** What the window shows of the ground, in L: a middle, a width and a height (the scene's camera of the picture, or the rules' view). */
export interface Shown { readonly x: number; readonly y: number; readonly w: number; readonly h: number }
/** A box, its left top corner first. */
export interface BarBox { readonly x: number; readonly y: number; readonly w: number; readonly h: number }

/** The name of a bar's part: the words, then the body's id. */
export const SMALL_BAR = 'small bar';
export const smallBarName = (id: number): string => `${SMALL_BAR}, ${id}`;
/**
 * The pins of a bar's part. A bar whose middle stands in the window's lower half is a part of the window's foot
 * (src/ui/edge-marker.ts, FOOT_PINS): a marker over it goes OVER it. A bar whose middle stands in the upper half
 * is a part of the window's top (src/ui/hud-top.ts, TOP_PINS): a marker over it goes UNDER it, with the HUD's own
 * top parts in the same passes of clearOfHud. Either way the marker goes to the field's side and stays in the
 * window.
 * PICK (game-plan/BALANCE-feel.md l.405 keeps an inset under the top strip and from the edges, and says nothing
 * of a body's bar; the lead's rulings in clearOfHud: under a part of the top, over a part of the foot, "to the
 * field's side"): the half of the window the bar's middle stands in.
 * MEASURED Dec 10, 2026: as a part of the top a bar by the foot sends the marker out of the window (floor reader
 * 2, tests/app/marker-off-small-bar.test.ts, its control); as a part of the foot a bar by the top or high on a
 * side sent the marker up onto the HUD's top (tests/app/small-bar-ride.test.ts: 7 marker-steps of the iPad's
 * stored ride, 22 of the upright phone's).
 * SAID: a marker on a side's border whose body's bar crosses the window's middle height goes from over the bar
 * to under it at that step. To undo (the foot alone, as it stood): smallBarPin gives SMALL_BAR_PIN.
 */
export const SMALL_BAR_PIN: Pin = 'bottom_left';
export const SMALL_BAR_TOP_PIN: Pin = 'top_left';
/** The pin of a bar's part whose middle stands `middlePx` down the window. */
export function smallBarPin(middlePx: number, lay: WindowLayout): Pin {
  const HALF = 2; // the window's middle height: half its height
  return middlePx < lay.heightPx / HALF ? SMALL_BAR_TOP_PIN : SMALL_BAR_PIN;
}

/** The painted bar's box on the ground, in L: the track's frame about the bar's middle. Null where nothing is painted. */
export function smallBarBoxL(bar: ListedBar, track: BarFrame, unitL: number): BarBox | null {
  if (!(bar.size > 0) || !(unitL > 0) || !(track.wL > 0) || !(track.hL > 0)) return null;
  const scale = bar.size / unitL;
  const w = track.wL * scale;
  const h = track.hL * scale;
  return { x: bar.x - w * track.ax, y: bar.y - h * track.ay, w, h };
}

/**
 * The bodies whose marker of the border the page lays NOW: the elites out of sight whose coming the scene does
 * not cue itself (the arrow's own rule, src/ui/edge-marker.ts guideMarkers: "one for each whose centre is off the
 * screen", with the row's share of the window and the scene's cued bodies, as the page hands them to it), and
 * the boss while he stands with his ground point off the HUD-safe rectangle of the view's own strip (the place
 * his marker is pinned by, src/ui/edge-marker.ts bossMarker). An elite who stands in sight carries no arrow and
 * is not named.
 * WIDER THAN THE BOSS'S MARKER, SAID: his marker is laid only while no part of his picture lies inside that
 * rectangle (R118) and only beside his block (src/ui/border-danger.ts); the picture's box is not exported, so he
 * is named here by his ground point alone. NOT MEASURED in a ride: on the stored ride of the wide window a boss
 * is in the state on 10,897 steps, he is named on none and no marker of his is laid.
 * PICK (the keeper's row O1829, work/OWED.md; the lead's order: "the edge marker gives way to its own body"; the
 * screens app builder's word of Dec 10, 2026, 3:38 AM MT: "only the bars of the bodies that carry a marker
 * (elitesToFind and the boss)"; game-plan/BALANCE-feel.md l.127 and l.128 name the markers and no bar): a marker
 * gives way to the bars of these bodies alone.
 * WHY NOT EVERY ELITE (MEASURED Dec 10, 2026, on the stored ride judged/la1-1-none-seed-20261202-wide.json played
 * whole, tests/app/small-bar-ride.test.ts): with the bar of every elite a part, an arrow at the window's top or
 * left went UP over the bar of another elite who stood in sight, and so onto the HUD's top, on 170 marker-steps
 * of the ride.
 * To undo (every listed bar a part): hand smallBarParts the ids of all the enemies' bars listed (the scene's list
 * holds the mount's own bar as an item of the kind `health` too: MEASURED in tests/ui/small-bar-part.test.ts).
 */
export function markerBodies(state: State, stripShare?: number, cued: readonly number[] = []): number[] {
  const view = state.view;
  const shown = inSight(view, stripShare === undefined ? view.base.hudTop : stripShare * view.base.h);
  const out = elitesToFind(state).filter((e) => !cued.includes(e.id) && pinOnBorder(shown, e.pos) !== null).map((e) => e.id);
  if (state.boss !== null && bossStands(state)) {
    const body = enemyById(state, state.boss.enemyId);
    if (body !== undefined && !body.gone && !out.includes(body.id) && pinOnBorder(hudSafe(view), body.pos) !== null) out.push(body.id);
  }
  return out;
}

/**
 * The listed bars of the bodies `carries` names, as parts of the window's foot or of its top (smallBarPin): one
 * element a bar that is painted and shows in the window, its box the painted bar's, by its pin. `shown` is what
 * the bars are drawn by.
 */
export function smallBarParts(bars: readonly ListedBar[], carries: readonly number[], track: BarFrame | null | undefined, unitL: number, shown: Shown, lay: WindowLayout): LayoutElement[] {
  if (track === null || track === undefined || !(shown.w > 0) || !(shown.h > 0)) return [];
  const HALF = 2; // the middle of the window: half its side
  // The scene's own rule of a place in the window (src/scenes/level/view.ts, pictureCamera): the window's middle
  // plus the place's distance from the camera's middle times the larger of width / w and height / h.
  const k = Math.max(lay.widthPx / shown.w, lay.heightPx / shown.h);
  const out: LayoutElement[] = [];
  for (const bar of bars) {
    if (!carries.includes(bar.id)) continue;
    const inL = smallBarBoxL(bar, track, unitL);
    if (inL === null) continue;
    const px = { x: lay.widthPx / HALF + (inL.x - shown.x) * k, y: lay.heightPx / HALF + (inL.y - shown.y) * k, w: inL.w * k, h: inL.h * k };
    // A bar wholly off the window is no part of it.
    if (px.x >= lay.widthPx || px.y >= lay.heightPx || px.x + px.w <= 0 || px.y + px.h <= 0) continue;
    const pin = smallBarPin(px.y + px.h / HALF, lay);
    out.push({ name: smallBarName(bar.id), box: boxAt(lay, px, pin), pin });
  }
  return out;
}
