// The edge marker of a boss out of view (work/CAMERA.md, "Who builds what", G; point 5: in a window where the
// ring does not fit, the view follows the knight and the HUD pins the marker). The rule is the plan's
// (game-plan/BALANCE-feel.md l.405): "an inner rectangle inset 0.50 L from left, right, and bottom edges and
// 0.30 L below the bottom of the top HUD strip. Any tracked boss ... whose centre lies outside this HUD-safe
// rectangle pins its marker cleanly along that border." The two numbers are the data's views; the strip is
// the view's own hudTop (src/ui/hud-top.ts sends it). The form is the composed marker's, `boss edge marker,
// right` of boss_warning (a dark backing with the guide arrow): no new form. Pure: no Pixi, no page.
import { proseNumber } from '../data/index';
import { enemyById } from '../sim/contract/index';
import type { State } from '../sim/contract/index';
import type { LayoutElement, LayoutFile } from './layouts';
import { designBox } from './window-rule';
import type { WindowLayout } from './window-rule';

/** The composed files that hold the boss's marker: the warning of the fight that stands. */
export const markerSource = (state: State): { id: string; moment: string } | null =>
  state.boss !== null && state.boss.stage === 'fight' ? { id: 'boss_warning', moment: state.boss.last ? 'warning_boss' : 'warning_giant' } : null;
const FORM = 'boss edge marker';
export const bossMarkerForm = (file: LayoutFile): LayoutElement | null => file.elements.find((el) => el.name.startsWith(FORM)) ?? null;

export type Side = 'left' | 'right' | 'top' | 'bottom';
/** The turn of the guide arrow for each side, by the composed marker of the right side and the quarter turns from it. */
const QUARTER = 90; // degrees: a unit of the turn
const TURNS: Record<Side, number> = { top: 0, right: 1, bottom: 2, left: 3 };

export interface SafeRect { left: number; right: number; top: number; bottom: number }
/**
 * The HUD-safe rectangle of the view, in L of the ground.
 * PICK (BALANCE-feel.md l.405 does not say what a zoom does to the insets): the strip is the window's at 1.00x
 * times the zoom that stands, as it covers that much ground; the two insets are L of the ground.
 */
export function hudSafe(view: State['view']): SafeRect {
  const side = proseNumber('edge_marker_inset_sides_bottom_L');
  const below = proseNumber('edge_marker_inset_below_top_hud_L');
  const HALF = 2; // the centre of a rectangle: half its side
  return {
    left: view.x - view.w / HALF + side,
    right: view.x + view.w / HALF - side,
    top: view.y - view.h / HALF + view.base.hudTop * view.zoom + below,
    bottom: view.y + view.h / HALF - side,
  };
}

/** Where a point outside the rectangle is pinned on its border, and on which side; null inside. */
export function pinOnBorder(safe: SafeRect, p: { x: number; y: number }): { x: number; y: number; side: Side } | null {
  const over: [Side, number][] = [['left', safe.left - p.x], ['right', p.x - safe.right], ['top', safe.top - p.y], ['bottom', p.y - safe.bottom]];
  const far = over.reduce((a, b) => (b[1] > a[1] ? b : a));
  if (far[1] <= 0) return null;
  return { x: Math.min(safe.right, Math.max(safe.left, p.x)), y: Math.min(safe.bottom, Math.max(safe.top, p.y)), side: far[0] };
}

/**
 * The marker of the boss that stands, as an element to lay over the HUD, or null when its centre is inside the
 * HUD-safe rectangle (or no boss stands). The marker keeps the composed size and stands inside the rectangle
 * with its outer side on the border, as the composed marker of the right side stands at the design box's edge.
 */
export function bossMarker(form: LayoutElement, state: State, lay: WindowLayout): LayoutElement | null {
  if (state.boss === null || state.boss.stage !== 'fight') return null;
  const body = enemyById(state, state.boss.enemyId);
  if (body === undefined || body.gone) return null;
  const view = state.view;
  const safe = hudSafe(view);
  const pin = pinOnBorder(safe, body.pos);
  if (pin === null) return null;
  const HALF = 2;
  const [, , w, h] = (form.box ?? [0, 0, 0, 0]) as [number, number, number, number];
  // Ground to window: the view's rectangle fills the window.
  const k = lay.pxPerUnit;
  const px = ((pin.x - (view.x - view.w / HALF)) / view.w) * lay.widthPx;
  const py = ((pin.y - (view.y - view.h / HALF)) / view.h) * lay.heightPx;
  // The marker's box in the window: centred on the pinned point along the border, its outer side on it.
  const left = pin.side === 'left' ? px : pin.side === 'right' ? px - w * k : px - (w * k) / HALF;
  const top = pin.side === 'top' ? py : pin.side === 'bottom' ? py - h * k : py - (h * k) / HALF;
  const design = designBox(lay.family);
  const marker = structuredClone(form);
  marker.name = `${FORM}, ${pin.side}`;
  marker.hidden = false;
  marker.pin = 'top_left';
  marker.box = [design.x + (left - lay.safe.x) / k, design.y + (top - lay.safe.y) / k, w, h];
  // The arrow: the composed one points right and stands toward the right side; each side is a quarter turn on.
  const turns = (TURNS[pin.side] - TURNS.right + Object.keys(TURNS).length) % Object.keys(TURNS).length;
  for (const child of marker.children ?? []) {
    if (child.icon === undefined) continue;
    const [cx, cy, cw, ch] = (child.box ?? [0, 0, 0, 0]) as [number, number, number, number];
    let dx = cx + cw / HALF - w / HALF;
    let dy = cy + ch / HALF - h / HALF;
    for (let i = 0; i < turns; i++) [dx, dy] = [-dy, dx];
    child.box = [w / HALF + dx - cw / HALF, h / HALF + dy - ch / HALF, cw, ch];
    child.rotate = ((child.rotate ?? 0) + turns * QUARTER) % (Object.keys(TURNS).length * QUARTER);
  }
  return marker;
}
