// The edge marker of a boss out of view (work/CAMERA.md, "Who builds what", G; point 5: in a window where the
// ring does not fit, the view follows the knight and the HUD pins the marker). The rule is the plan's
// (game-plan/BALANCE-feel.md l.405): "an inner rectangle inset 0.50 L from left, right, and bottom edges and
// 0.30 L below the bottom of the top HUD strip. Any tracked boss ... whose centre lies outside this HUD-safe
// rectangle pins its marker cleanly along that border." The two numbers are the data's views; the strip is
// the view's own hudTop (src/ui/hud-top.ts sends it). The form is the composed marker's, `boss edge marker,
// right` of boss_warning (a dark backing with the guide arrow): no new form. Pure: no Pixi, no page.
import { cos, sin } from '../core/math';
import { proseNumber, settingNumber } from '../data/index';
import { drawnHeightL } from '../scenes/level/bodies';
import { stampedeFootprint } from '../scenes/level/footprint';
import { enemyById, hudOverGround } from '../sim/contract/index';
import type { Hazard, State } from '../sim/contract/index';
import { bossStands } from './bind';
import { DIMMED_STATE } from './compose';
import type { LayoutElement, LayoutFile } from './layouts';
import { TOP_PINS } from './hud-top';
import { bossLaneEntry } from './lane-entry';
import { designBox, pinnedRect } from './window-rule';
import type { Pin, WindowLayout } from './window-rule';

/** The composed files that hold the boss's marker: the warning of the fight that stands. */
export const markerSource = (state: State): { id: string; moment: string } | null =>
  state.boss !== null && bossStands(state) ? { id: 'boss_warning', moment: state.boss.last ? 'warning_boss' : 'warning_giant' } : null;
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
 * `stripL` is the strip in L at 1.00x: the view's own hudTop (the boss's block), or the row alone, which the app knows of.
 */
export function hudSafe(view: State['view'], stripL: number = view.base.hudTop): SafeRect {
  const side = proseNumber('edge_marker_inset_sides_bottom_L');
  const below = proseNumber('edge_marker_inset_below_top_hud_L');
  const HALF = 2; // the centre of a rectangle: half its side
  return {
    left: view.x - view.w / HALF + side,
    right: view.x + view.w / HALF - side,
    top: view.y - view.h / HALF + stripL * view.zoom + below,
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

type Pinned = { x: number; y: number; side: Side };

/**
 * The two ends of a side of the rectangle along that side, in the design's units of a marker's own box (pin
 * top_left), as `place` below lays one: the ground's rectangle as the view fills the window. What is asked by
 * one who moves a laid marker along its border and must keep it between the border's ends (src/ui/border-danger.ts).
 */
export function borderSpan(safe: SafeRect, side: Side, view: State['view'], lay: WindowLayout): { low: number; high: number } {
  const HALF = 2; // the middle of a rectangle: half its side
  const design = designBox(lay.family);
  const k = lay.pxPerUnit;
  const lying = side === 'top' || side === 'bottom';
  const at = (ground: number): number => (lying
    ? design.x + (((ground - (view.x - view.w / HALF)) / view.w) * lay.widthPx - lay.safe.x) / k
    : design.y + (((ground - (view.y - view.h / HALF)) / view.h) * lay.heightPx - lay.safe.y) / k);
  return lying ? { low: at(safe.left), high: at(safe.right) } : { low: at(safe.top), high: at(safe.bottom) };
}
const SIDES = Object.keys(TURNS).length;
export const OPPOSITE: Record<Side, Side> = { left: 'right', right: 'left', top: 'bottom', bottom: 'top' };

/**
 * The composed marker laid at a pinned place of the border: it keeps the composed size and stands inside the
 * rectangle with its outer side on the border, as the composed marker of the right side stands at the design
 * box's edge; its guide arrow is turned to `pointing` by quarter turns. `keep` names the parts that stay.
 * THE WHOLE BOX LIES INSIDE THE RECTANGLE (`safe`, the rectangle the point was pinned on; the lead's order of
 * Dec 5, 2026, 8:01 AM MT; game-plan/BALANCE-feel.md l.405: "pins its marker cleanly along that border" of the
 * "HUD-safe" rectangle): along the border the box is centred on the pinned point, and where the point is nearer
 * a corner than half the marker it is held at the corner, its side on the next side of the rectangle. The point
 * alone was held before, so a marker near a corner hung over the next side by up to half its size (found by the
 * lords' builder on the upright phone, the top marker over the right side). A rectangle shorter than the marker
 * (no window of the plan) keeps the marker in its middle.
 */
export function place(form: LayoutElement, name: string, pin: Pinned, pointing: Side, view: State['view'], lay: WindowLayout, keep: (child: LayoutElement) => boolean, safe: SafeRect): LayoutElement {
  const HALF = 2;
  const [, , w, h] = (form.box ?? [0, 0, 0, 0]) as [number, number, number, number];
  // The arrow: the composed one points right and stands toward the right side; each side is a quarter turn on.
  const turns = (TURNS[pointing] - TURNS.right + SIDES) % SIDES;
  // A marker that is not square (the chest's plate) lies along the way it points: its box turns with it.
  const lying = turns % HALF === 1;
  const [mw, mh] = lying ? [h, w] : [w, h];
  // Ground to window: the view's rectangle fills the window.
  const k = lay.pxPerUnit;
  // The marker's box in the window: centred on the pinned point along the border, its outer side on it.
  // Along the border the box is held between the rectangle's two ends: no side of it hangs over the next side.
  const toX = (x: number): number => ((x - (view.x - view.w / HALF)) / view.w) * lay.widthPx;
  const toY = (y: number): number => ((y - (view.y - view.h / HALF)) / view.h) * lay.heightPx;
  const held = (at: number, low: number, high: number, size: number): number => (high - low < size ? (low + high - size) / HALF : Math.min(high - size, Math.max(low, at)));
  const px = toX(pin.x);
  const py = toY(pin.y);
  const left = pin.side === 'left' ? px : pin.side === 'right' ? px - mw * k : held(px - (mw * k) / HALF, toX(safe.left), toX(safe.right), mw * k);
  const top = pin.side === 'top' ? py : pin.side === 'bottom' ? py - mh * k : held(py - (mh * k) / HALF, toY(safe.top), toY(safe.bottom), mh * k);
  const design = designBox(lay.family);
  const marker = structuredClone(form);
  marker.name = name;
  marker.hidden = false;
  marker.pin = 'top_left';
  marker.box = [design.x + (left - lay.safe.x) / k, design.y + (top - lay.safe.y) / k, mw, mh];
  marker.children = (marker.children ?? []).filter(keep);
  for (const child of marker.children) {
    const [cx, cy, cw, ch] = (child.box ?? [0, 0, 0, 0]) as [number, number, number, number];
    let dx = cx + cw / HALF - w / HALF;
    let dy = cy + ch / HALF - h / HALF;
    for (let i = 0; i < turns; i++) [dx, dy] = [-dy, dx];
    // The part that fills the marker (its backing, its plate) turns with the box; the others keep their shape.
    const whole = cw === w && ch === h;
    const [kw, kh] = whole && lying ? [ch, cw] : [cw, ch];
    child.box = [mw / HALF + dx - kw / HALF, mh / HALF + dy - kh / HALF, kw, kh];
    // Every part goes round the middle with the side (the composed marker of the top, hud/hud_guide_arrows_off,
    // stands so); the arrow, and a plate cut to point, alone are turned: a mark (the skull, the chest) stays upright.
    if (child.icon !== undefined || (whole && child.part !== undefined)) child.rotate = ((child.rotate ?? 0) + turns * QUARTER) % (SIDES * QUARTER);
  }
  return marker;
}

/**
 * The picture box of a body on the ground, in L: as high over its feet as its class is drawn and as wide, the
 * feet (its ground point) in the middle of its foot. The box is the scene's (src/scenes/level/bodies.ts
 * `drawnHeightL`, by the body's radius; the scene's builder, Dec 4, 2026, 2:58 PM MT: "the width as wide as
 * high is a PICK of mine", marked in src/scenes/level/model.ts bodyBox; the plan's rows give a length and no width).
 */
export function pictureBox(body: { pos: { x: number; y: number }; radius: number }): SafeRect {
  const HALF = 2; // the middle of the foot: half the box's width
  const h = drawnHeightL(body.radius);
  return { left: body.pos.x - h / HALF, right: body.pos.x + h / HALF, top: body.pos.y - h, bottom: body.pos.y };
}
/** True where two rectangles share ground (a shared border is none). */
const overlap = (a: SafeRect, b: SafeRect): boolean => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/**
 * The marker of the boss that stands, as an element to lay over the HUD, or null while any part of his picture
 * lies inside the HUD-safe rectangle (or no boss stands). R118, the lead's ruling of Dec 4, 2026, 2:47 PM MT, a
 * marked reading of game-plan/BALANCE-feel.md l.405 (its "centre" read as the body): "the marker is laid only
 * while NO part of the body's picture box lies inside that same HUD-safe rectangle; where it is pinned stays as
 * today" (by the body's ground point). `barShare` is the top row with the boss's bar as a share of the
 * window's height (src/ui/hud-top.ts): while a bar shows, the marker at the top border stands below the bar
 * (the lead's ruling of Dec 2, 8:57 PM MT: "the app's own knowledge; the rules read only the row").
 */
export function bossMarker(form: LayoutElement, state: State, lay: WindowLayout, barShare?: number, bodyId?: number): LayoutElement | null {
  if (state.boss === null || !bossStands(state)) return null;
  const body = enemyById(state, bodyId ?? state.boss.enemyId);
  if (body === undefined || body.gone) return null;
  const view = state.view;
  const safe = bossSafe(view, barShare);
  if (overlap(pictureBox(body), safe)) return null;
  const pin = pinOnBorder(safe, body.pos);
  if (pin === null) return null;
  return place(form, `${FORM}, ${pin.side}`, pin, pin.side, view, lay, () => true, safe);
}
/** The HUD-safe rectangle the boss's marker is pinned on: the view's own strip (the boss's block), or another share when one is given. */
export const bossSafe = (view: State['view'], barShare?: number): SafeRect => hudSafe(view, barShare === undefined ? view.base.hudTop : barShare * view.base.h);

// The attack-entry chevrons of an event's warning (game-plan/BALANCE-feel.md l.105, l.127: "attack-entry
// chevrons at the HUD-safe edge where any off-screen telegraphed lane enters the screen"). The manager's ruling
// of Dec 2, 8:44 PM MT on the ring: "for the 2.0 s the border carries the same attack-entry chevron the
// stampede's lane has, along the bearings the ring comes from, and is bare over the gap's bearing; the screen
// reads it from the mark as it stands in the state (director l.198, its `gapDir` and `gapL`). No new form."
// The marks are the director's hazards in their tell (src/sim/director/index.ts, markEvent): `own.event` is
// 'stampede' with `own.dir` (radians, the way the lane runs) on a capsule from its entry end to its far end, or
// 'ring' with `own.gapDir` (radians, the bearing of the gap from the ring's centre), `own.gapL` (L, the gap's
// width) and `own.landR` (L, the radius the ring lands at) on a ring round the rider. They stand for the
// warning and no longer, so nothing here counts time.
// PICK (BALANCE-feel.md l.127 names the chevron and no form; no composed file holds one): the chevron is the
// composed marker's guide arrow on its backing, without the boss's mark, pointing the way the attack comes in.
export const CHEVRON = 'attack-entry chevron';
/** The composed file whose marker gives the chevron's form when no fight's warning stands. */
export const CHEVRON_SOURCE = { id: 'boss_warning', moment: 'warning_giant' } as const;
const EVENTS: readonly unknown[] = ['stampede', 'ring'];
/**
 * True for a lane or a line of a boss or of a lord (game-plan/BALANCE-feel.md l.105: "Only bosses, lords, and
 * authored cross-screen events ... can originate off screen, and every off-screen attack MUST paint an always-on
 * HUD-safe attack-entry chevron"; l.127). The field read is the contract's Hazard.owner: 'boss' is the module
 * that moves a boss and a lord alike (src/sim/contract/types.ts, Hazard; src/sim/boss/lords/frame.ts lays a
 * lord's with the same word). A lane is a capsule or a box; a disc, a ring or a cone enters by no one line.
 */
const bossLane = (h: Hazard): h is Hazard & { shape: Extract<Hazard['shape'], { kind: 'capsule' | 'box' }> } => h.owner === 'boss' && (h.shape.kind === 'capsule' || h.shape.kind === 'box');
/**
 * A cross-screen lane by the contract's own word, whatever its owner (the lead's ruling of Dec 3, 2026, 9:56 PM
 * MT: `HazardMark.kind` 'stampede', src/sim/contract/types.ts, DANGER_MARK_KINDS; the Crow Sweep's band lays it,
 * src/sim/enemies/crow.ts, lockSweep). The lane is the mark's own shape, the card's rectangle; null where the
 * hazard has no such mark or the mark is no lane.
 */
const STAMPEDE_MARK = 'stampede';
function markedLane(h: Hazard): Extract<Hazard['shape'], { kind: 'capsule' | 'box' }> | null {
  const mark = h.mark;
  if (mark === undefined || mark.kind !== STAMPEDE_MARK) return null;
  return mark.shape.kind === 'capsule' || mark.shape.kind === 'box' ? mark.shape : null;
}
/** True when a mark that may carry chevrons stands in the state: an event's, a boss's or a lord's lane, or a lane marked as a stampede's. */
export const eventMarks = (state: State): boolean => state.hazards.some((h) => h.phase === 'tell' && (EVENTS.includes(h.own['event']) || bossLane(h) || markedLane(h) !== null));
const CHEVRON_PARTS = /backing|arrow/;
export const isChevronPart = (child: LayoutElement): boolean => CHEVRON_PARTS.test(child.name);

/** Where the way from `a` to `b` first comes into the rectangle, and through which side; null when it never does or begins inside. */
export function entryOf(safe: SafeRect, a: { x: number; y: number }, b: { x: number; y: number }): Pinned | null {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  let t = 0;
  let side: Side | null = null;
  const walls: [Side, number, number][] = [['left', dx, safe.left - a.x], ['right', -dx, a.x - safe.right], ['top', dy, safe.top - a.y], ['bottom', -dy, a.y - safe.bottom]];
  let end = 1;
  for (const [name, speed, gap] of walls) {
    // `gap` is how far outside this wall the way begins; `speed` is how fast it closes on it.
    if (speed === 0) { if (gap > 0) return null; continue; }
    const at = gap / speed;
    if (speed > 0) { if (at > t) { t = at; side = name; } } else if (at < end) end = at;
  }
  if (side === null || t > end) return null;
  return { x: Math.min(safe.right, Math.max(safe.left, a.x + dx * t)), y: Math.min(safe.bottom, Math.max(safe.top, a.y + dy * t)), side };
}

/** Where a ray from a point inside the rectangle, at a bearing, leaves it. */
function exitOf(safe: SafeRect, from: { x: number; y: number }, bearing: number): Pinned {
  const ux = cos(bearing);
  const uy = sin(bearing);
  const reach = (safe.right - safe.left) + (safe.bottom - safe.top);
  // Walked backwards, the way in from beyond the border is the way out of the ray.
  const back = entryOf(safe, { x: from.x + ux * reach, y: from.y + uy * reach }, from);
  return back ?? { x: from.x, y: from.y, side: 'top' };
}

/**
 * The sides of the border a ring's mark is shown on: each side the ring comes over (the radius it lands at
 * lies beyond that side, from the ring's centre), but the side the gap's bearing leaves the border by.
 * PICK, ordered by the lead on Dec 3, 2026, 7:50 AM MT (the manager's ruling of Dec 2, 8:44 PM MT says "along
 * the bearings the ring comes from" and no count; one chevron for each width of the gap round the ring gave 43
 * to 44 at the wide window, which "read as clutter and hide the field's edge"): one chevron at the middle of
 * each side of the border the ring comes over, none on the side the gap's bearing leaves by.
 */
export function ringSides(safe: SafeRect, centre: { x: number; y: number }, gapDir: number, landR: number): Side[] {
  if (!(landR > 0)) return [];
  const from = { x: Math.min(safe.right, Math.max(safe.left, centre.x)), y: Math.min(safe.bottom, Math.max(safe.top, centre.y)) };
  const open = exitOf(safe, from, gapDir).side;
  const beyond: Record<Side, number> = { left: centre.x - safe.left, right: safe.right - centre.x, top: centre.y - safe.top, bottom: safe.bottom - centre.y };
  return (Object.keys(TURNS) as Side[]).filter((side) => side !== open && beyond[side] < landR);
}
/** The middle of a side of the rectangle. */
function middleOf(safe: SafeRect, side: Side): Pinned {
  const HALF = 2;
  const x = side === 'left' ? safe.left : side === 'right' ? safe.right : (safe.left + safe.right) / HALF;
  const y = side === 'top' ? safe.top : side === 'bottom' ? safe.bottom : (safe.top + safe.bottom) / HALF;
  return { x, y, side };
}

const num = (h: Hazard, key: string): number | null => (typeof h.own[key] === 'number' ? (h.own[key] as number) : null);

/**
 * The two ends of a lane's middle line, in the order it is run. A capsule's are its own two ends (what travels
 * is two ends: where it was, where it is). A box stands on a middle and a half vector (contract 3B: a hazard's
 * shape may be a box, src/sim/contract/types.ts, BoxShape), which names no way round: the lane is run the way of
 * the mark's own `dir` where the mark carries one (the director's, src/sim/director/index.ts), else as the half
 * vector is given.
 */
function laneEnds(shape: Extract<Hazard['shape'], { kind: 'capsule' | 'box' }>, dir: number | null): [{ x: number; y: number }, { x: number; y: number }] {
  if (shape.kind === 'capsule') return [{ x: shape.x0, y: shape.y0 }, { x: shape.x1, y: shape.y1 }];
  const way = dir !== null && shape.hx * cos(dir) + shape.hy * sin(dir) < 0 ? -1 : 1;
  return [{ x: shape.x - way * shape.hx, y: shape.y - way * shape.hy }, { x: shape.x + way * shape.hx, y: shape.y + way * shape.hy }];
}

/** The chevrons of the event marks and of the bosses' and lords' lanes that stand in the state, as elements to lay over the HUD. */
export function entryChevrons(form: LayoutElement, state: State, lay: WindowLayout, stripShare?: number): LayoutElement[] {
  const view = state.view;
  // The border is laid from the HUD as it stands on the screen: the row's share is given in the field, where no
  // boss's block stands; with none given it is the view's own strip (the boss's block).
  const safe = hudSafe(view, stripShare === undefined ? view.base.hudTop : stripShare * view.base.h);
  const out: LayoutElement[] = [];
  const add = (pin: Pinned): void => { out.push(place(form, `${CHEVRON}, ${pin.side}`, pin, OPPOSITE[pin.side], view, lay, isChevronPart, safe)); };
  for (const h of state.hazards) {
    if (h.phase !== 'tell') continue;
    const event = h.own['event'];
    if (event === 'stampede' && (h.shape.kind === 'capsule' || h.shape.kind === 'box')) {
      const lane = stampedeFootprint(h, state).shape;
      const [from, to] = laneEnds(lane.kind === 'box' ? lane : h.shape, num(h, 'dir'));
      const pin = entryOf(safe, from, to);
      if (pin !== null) add(pin);
    } else if (event === 'ring' && h.shape.kind === 'ring') {
      const gapDir = num(h, 'gapDir');
      const gapL = num(h, 'gapL');
      const landR = num(h, 'landR');
      if (gapDir === null || gapL === null || landR === null) continue;
      // Bare over the gap: the open lane is the strip gapL wide from the ring's centre along gapDir (D's mail of
      // Dec 2, 8:58 PM MT: "gapL / 2 to each side of that ray"); no chevron's place on the border lies in it.
      const ux = cos(gapDir);
      const uy = sin(gapDir);
      const HALF = 2;
      for (const side of ringSides(safe, h.shape, gapDir, landR)) {
        const pin = middleOf(safe, side);
        const along = (pin.x - h.shape.x) * ux + (pin.y - h.shape.y) * uy;
        const across = (pin.y - h.shape.y) * ux - (pin.x - h.shape.x) * uy;
        if (along > 0 && Math.abs(across) < gapL / HALF) continue;
        add(pin);
      }
    } else if (bossLane(h)) {
      // A boss's or a lord's lane, for the whole of its tell: the one chevron where its middle line comes into
      // the rectangle. The lane is run from its first end (a capsule's own; a box's as its half vector is given).
      // PICK (BALANCE-feel.md l.127, "where any off-screen telegraphed lane enters the screen"; the lead's order
      // of Dec 3, 2026, 8:49 PM MT, "whose origin lies off the screen"): off the screen is outside the view's
      // own rectangle, so a lane begun on the screen under the HUD's inset has none. To undo: drop the one line.
      // The lane is its card's rectangle where its mark carries it (src/ui/lane-entry.ts, bossLaneEntry; row
      // O877: what is told is a stand-in drawn in by the lane's half width, so read from the shape a lane
      // begun off the screen by less had no chevron).
      const pin = bossLaneEntry(h, view, safe);
      if (pin !== null) add(pin);
    } else {
      // A lane marked as a stampede's that is neither the director's nor a boss's (one chevron a hazard, never
      // two): the Crow Sweep's band. PICK (the lead's ruling of Dec 3, 2026, 9:56 PM MT, "by the same geometry as
      // the boss's (first end off the screen ...)"; READ src/sim/enemies/crow.ts, laneOf: the hand cuts the lane
      // at the view's own edge, so no band begins beyond the screen, and the capsule that hurts is drawn in by
      // half the lane's width): the lane is run along the mark's rectangle from its first end, and it is "from
      // off the screen" as the director's stampede is, where that end lies outside the HUD-safe rectangle; a band
      // locked by a flock already inside it has none. To undo: ask the boss's test of the view here.
      const lane = markedLane(h);
      if (lane === null) continue;
      const [from, to] = laneEnds(lane, num(h, 'dir'));
      const pin = entryOf(safe, from, to);
      if (pin !== null) add(pin);
    }
  }
  return out;
}

// The optional arrows to chests and elites (game-plan/BALANCE-feel.md l.128: "low-priority gold/white edge arrows
// for dropped chests and off-screen Elites only (dimmer than threat chevrons so threats always win visual
// hierarchy)"; l.405: a chest or an elite "whose centre lies outside this HUD-safe rectangle pins its marker
// cleanly along that border"). They show only while `offscreen_arrows` is on (game-plan/GAME-PLAN-settings.md
// l.39); the caller asks for them or not. The chest's form is the composed `chest edge marker, right` of
// hud/hud_chest_arrow.
// THE ELITE'S IS THE KIT'S GOLD ARROW ALONE (the lead's order sa22 (1) of Dec 9, 2026, 3:17 PM MT, the look
// sample's line hud.160: "the elites marker is that gold arrow alone, no box, dimmer than a threat chevron"). The
// plan stands over the compose rule it was built after ("a dark rounded square by code with the tool's
// icon.guide_arrow", research/round7/compose/look/hud/RULES.md l.160): game-plan/LEAD-RULINGS.md l.96, LR70 ("The
// elite's edge arrow is the same gold"); game-plan/ENEMIES-elites.md l.18 ("a gold edge arrow ... never danger
// crimson"); game-plan/GAME-PLAN-settings.md l.188 (a backing for the two danger families only). The picture is
// the kit's row `icon.guide_arrow.elite` (KIT 46, a working picture, not approved; ELITE_PIECE below), laid as
// that row says: whole, in its own colours, turned to the side it points to, in a square as high as the chest's
// marker, with no backing and never in the disabled look (eliteArrowForm).
// THE STAND-IN: where the kit holds no picture of the arrow (`cut` says no, or none is given), or the chest's
// marker is not given to take the height from, the marker is what it was, the composed boss's marker without the
// boss's mark at the composer's own dim (`off`, the half strength; src/ui/compose.ts).
// PICK (BALANCE-feel.md l.128 says "dimmer than threat chevrons" and no measure; the lead's order leaves the
// strength to this team): the gold arrow is laid WHOLE, at the strength every composed piece is laid at. The
// lead ruled it so on Dec 5, 2026, 4:08 PM MT, on the kit's sheet of KIT 45 ("the gold arrow alone reads on the
// darkest and the palest floor ...; laid off it is a ghost ... the arrow laid WHOLE, never off"). It is the
// quieter mark by what it lacks and where it lies: no dark backing (a threat's chevron stands on one), no pulse,
// in no window more room than a threat's chevron, and under every danger mark where the two meet (inDrawOrder).
// Easiest to undo: one line of eliteLook's `dim`.
// PICK, ruled by the lead on Dec 3, 2026, 12:14 PM MT (BALANCE-feel.md l.128 says "off-screen Elites only" and
// l.405 pins a marker for any centre outside the HUD-safe rectangle, so an elite or a chest seen in the band
// between the rectangle and the screen's edge would carry an arrow pointing off the screen at itself;
// GAME-PLAN-settings.md l.39 names the arrows "offscreen"): an elite's or a chest's arrow shows only while its
// centre is off the screen, and under the top strip counts as off; it is pinned on l.405's border as before.
// The danger marks (the boss's, the lanes' chevrons) stay as l.405 writes them.
export const CHEST_MARKER = 'chest edge marker';
export const ELITE_MARKER = 'elite edge marker';
/** The child of the chest's marker that is its picture of a chest, as the composed file names it. */
export const CHEST_MARK = 'chest mark';
/**
 * The kit's piece the chest's marker shows (the lead's order of Dec 5, 2026, 11:50 AM MT: "the chest's marker
 * shows a chest (the painted chest of the kit or of the cards builder's show, whichever the tree holds)"). The
 * composed file names `art/cache/chest_ordinary.webp`, a picture of the composing's own cache: no such file is in
 * the site and it names no item, so the composer laid its stand-in, an empty plate.
 * PICK (research/round7/compose/layouts/hud/hud_chest_arrow_upright_phone.json l.984, which names a picture and
 * no part; the kit's register holds two pictures of a chest): `chest.front.closed`, KIT 24, the painted chest
 * seen from the front, closed, held for the run (a working look, not approved); `icon.single.chest` is the
 * Upgrades' single with its arrow and says another thing. Easiest to undo: one name.
 */
export const CHEST_PIECE = 'chest.front.closed';
/** The composed file that holds the chest's marker. */
export const CHEST_SOURCE = { id: 'hud', moment: 'hud_chest_arrow' } as const;
export const chestMarkerForm = (file: LayoutFile): LayoutElement | null => file.elements.find((el) => el.name.startsWith(CHEST_MARKER)) ?? null;
/** The kit's picture of the elite's edge arrow: the guide arrow in the rim's gold with the dark line outside (the register's row, KIT 46). */
export const ELITE_PIECE = 'icon.guide_arrow.elite';
/** The one child of the elite's marker, by its name. */
export const ELITE_ARROW = 'elite guide arrow';
/**
 * The form of the elite's marker where the kit holds its picture, as the marker of the right side: a square as
 * high as the composed chest's marker (`chest`: its form; the lead's order of Dec 5, 2026, 2:51 PM MT, "at the
 * chest markers height", which the kit's row is cut for), filled by the gold arrow alone. The piece is cut
 * pointing up, as `icon.guide_arrow` is, so on the right side it stands a quarter turn on, as the composed
 * arrows do; `place` turns it on for each other side. No backing, no state: no new form, the kit's row laid as
 * the row says.
 */
export function eliteArrowForm(chest: LayoutElement): LayoutElement {
  const [, , , high] = (chest.box ?? [0, 0, 0, 0]) as [number, number, number, number];
  return { name: `${ELITE_MARKER}, right`, box: [0, 0, high, high], role: 'read', pin: 'right', children: [{ name: ELITE_ARROW, box: [0, 0, high, high], part: ELITE_PIECE, rotate: TURNS.right * QUARTER }] };
}
/**
 * How an elite's marker and his going cue are laid: the gold arrow alone, whole, where the kit holds its picture
 * and the chest's marker gives the height; else the stand-in, the composed boss's marker's backing and arrow at
 * the composer's dim (the PICKs above).
 */
function eliteLook(forms: { chest: LayoutElement | null; elite: LayoutElement | null }, cut?: (part: string) => boolean): { form: LayoutElement | null; keep: (child: LayoutElement) => boolean; dim: (marker: LayoutElement) => void } {
  if (forms.chest !== null && cut?.(ELITE_PIECE) === true) return { form: eliteArrowForm(forms.chest), keep: () => true, dim: () => undefined };
  return { form: forms.elite, keep: isChevronPart, dim: (marker) => { marker.off = true; } };
}
const ELITE_FORMS: readonly string[] = ['elite', 'namedElite'];
/** A locked ring stops the rider's body, but a chest just over the rim can still be touched. */
export function chestsToFind(state: State): { pos: { x: number; y: number } }[] {
  const ring = state.boss?.ring;
  if (!ring?.locked) return state.field.chests.filter((c) => !c.opened);
  const reach = Math.max(0, ring.r - settingNumber('rider_body_radius_L')) + settingNumber('pickup_collect_radius_L');
  return state.field.chests.filter((c) => !c.opened && Math.hypot(c.pos.x - ring.x, c.pos.y - ring.y) <= reach);
}
export const elitesToFind = (state: State): { id: number; pos: { x: number; y: number } }[] => state.enemies.filter((e) => !e.gone && ELITE_FORMS.includes(e.form));

/**
 * The ground the screen shows clear of the top strip, in L: the view's rectangle with the strip taken off its
 * top (the strip covers `stripL` at 1.00x times the zoom that stands, as in hudSafe). No inset.
 */
export function inSight(view: State['view'], stripL: number = view.base.hudTop): SafeRect {
  const HALF = 2;
  return { left: view.x - view.w / HALF, right: view.x + view.w / HALF, top: view.y - view.h / HALF + stripL * view.zoom, bottom: view.y + view.h / HALF };
}

/** BALANCE, Gold runner: an event glint, not a threat or a guide arrow.
 * sendGold records the actual body's id; carriesGold is a separate random drop. */
export function runnerGlint(state: State, lay: WindowLayout, hud: readonly LayoutElement[], stripShare?: number): LayoutElement | null {
  const book = state.director.own['gold'];
  if (!book || typeof book !== 'object' || Array.isArray(book)) return null;
  const id = book['id'];
  if (typeof id !== 'number' || id < 0) return null;
  const body = enemyById(state, id);
  if (!body || body.gone || body.hp <= 0 || body.form !== 'regular' || body.role !== 'Plunderer') return null;
  const view = state.view;
  const strip = stripShare === undefined ? view.base.hudTop : stripShare * view.base.h;
  if (overlap(pictureBox(body), inSight(view, strip))) return null;
  const safe = hudSafe(view, strip);
  const pin = pinOnBorder(safe, body.pos);
  // Reuse the live HUD's painted coins at their composed device scale.
  // The picture stays upright on every side, unlike a directional arrow.
  const coin = hud.find(el => el.part === 'icon.coin');
  if (!pin || !coin?.box) return null;
  const form = { name: 'gold runner glint', role: 'read', part: coin.part, box: coin.box };
  return place(form, form.name + ', ' + pin.side, pin, 'right', view, lay, () => true, safe);
}

/**
 * The arrows to the chests and the elites out of view, as elements to lay over the HUD: one for each whose
 * centre is off the screen (the PICK above), pinned on the HUD-safe rectangle's border and pointing off the
 * side it is pinned on. `stripShare` is the top strip as it stands on the screen (the row alone in the field);
 * with none given, the view's own. `cued` names the elites whose coming cue the scene draws itself (the level's
 * view, cuedBodies; the manager's BUILD-37, point 3 (c)): none of those has an arrow here, so that one cue stands
 * where both would say it. A chest's arrow is no cue of the scene's.
 * THE CHEST'S MARKER (the lead's order of Dec 5, 2026, 11:50 AM MT, a fault of the first ten minutes: "an empty
 * translucent gold plate"; the cure: "the chest's marker shows a chest ..., on the composed picture's plate,
 * dimmer than a threat's chevron"): its plate is laid whole, as composed, and its picture of a chest is the kit's
 * piece where the kit has cut it (`cut`: the page's own question of the register); the plate stands in the
 * styles' own `dimmed` state, whose filter darkens the picture and takes no strength off it.
 * PICK (game-plan/BALANCE-feel.md l.128, "dimmer than threat chevrons so threats always win visual hierarchy",
 * which names no measure of dimmer): the kit's own state of that name on the plate, no number typed; the chest
 * in it keeps its own colours, as the composed picture shows it, since a chest darkened with its plate was seen
 * not to read as a chest at the game's size (the still of Dec 5, 2026, 12:14 PM MT). The composer's `off`,
 * which halved the plate's strength and left it a pane of glass, stays on the elite's STAND-IN alone, where the
 * kit holds no picture of his gold arrow (eliteLook). Easiest to undo: one line of `add`.
 * THE ELITE'S MARKER takes its height from the chest's form, so `forms.chest` is given where an elite stands
 * out of view too, with no chest on the ground (the caller's; src/app/game.ts).
 */
export function guideMarkers(forms: { chest: LayoutElement | null; elite: LayoutElement | null }, state: State, lay: WindowLayout, stripShare?: number, cued: readonly number[] = [], cut?: (part: string) => boolean): LayoutElement[] {
  const view = state.view;
  const stripL = stripShare === undefined ? view.base.hudTop : stripShare * view.base.h;
  const safe = hudSafe(view, stripL);
  const shown = inSight(view, stripL);
  const out: LayoutElement[] = [];
  const add = (form: LayoutElement | null, name: string, things: { pos: { x: number; y: number } }[], keep: (child: LayoutElement) => boolean, dim: (marker: LayoutElement) => void): void => {
    if (form === null) return;
    const tray = name === CHEST_MARKER && things.length ? hudOverGround(state) : [];
    for (const thing of things) {
      // A chest behind the slots is as hidden as one behind the top strip.
      // Pin under the covering row; clearOfHud clears any lower row too.
      const { x, y } = thing.pos;
      const row = tray.find(p => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h);
      if (!row && pinOnBorder(shown, thing.pos) === null) continue;
      const border = row ? { ...safe, top: row.y + row.h + (safe.top - shown.top) } : safe;
      const pin = pinOnBorder(border, thing.pos);
      if (pin === null) continue;
      const marker = place(form, `${name}, ${pin.side}`, pin, pin.side, view, lay, keep, border);
      dim(marker);
      out.push(marker);
    }
  };
  const elite = eliteLook(forms, cut);
  add(elite.form, ELITE_MARKER, elitesToFind(state).filter((e) => !cued.includes(e.id)), elite.keep, elite.dim);
  add(forms.chest, CHEST_MARKER, chestsToFind(state), () => true, (marker) => {
    for (const child of marker.children ?? []) {
      if (child.name !== CHEST_MARK) { child.state = DIMMED_STATE; continue; }
      if (child.part !== undefined || cut?.(CHEST_PIECE) !== true) continue;
      child.part = CHEST_PIECE;
      delete child.picture;
      delete child.fit;
    }
  });
  return out;
}

// The cue of an elite that withdraws at a boss's warning (game-plan/ENEMIES-bosses.md l.71: an elite "withdraws
// off the screen with an edge cue"; game-plan/ENEMIES-elites.md l.19: it "withdraws cleanly off the nearest edge
// with a gold departure cue (LR70)"; LEAD-RULINGS.md l.96, LR70: "The elite's edge arrow is the same gold").
// The look names no piece and no moment for it (research/round7/compose/look/hud/RULES.md l.160, l.184), and no
// setting gives it a time. The lead's word of Dec 2, 10:31 PM MT: build it on the picks below; the three open
// points (how long, the form, the place along the edge) are with the manager.
// PICK (ENEMIES-elites.md l.19 names a cue and no form): the cue is the elite's own edge marker as guideMarkers
// draws it: the kit's gold arrow alone where the kit holds it ("a gold departure cue (LR70)"), else the stand-in,
// the backing and the guide arrow at the arrows' dim (eliteLook); no new form.
// PICK (ENEMIES-elites.md l.19 says "off the nearest edge" and no place along it): the side is the screen's edge
// with the least ground left to it from where the elite stood, as the director takes it for the return
// (src/sim/director/index.ts, nearestEdge: "the nearer edge is the one with less ground left to it"); on that
// side the cue stands at the HUD-safe border's point nearest that place, pointing off the edge.
// The manager's word, as the lead mailed it on Dec 2, 10:47 PM MT: "the cue stands where he went out as the
// screen showed it at the withdrawal's tick and does not slide along the border while the rider rides on and
// the ring's zoom moves the view (nothing is tracked)". So the side, and the place as a share of the view from
// its middle, are taken once, on the withdrawal's tick (leavingOf), and are not read from the ground again.
// PICK (ENEMIES-bosses.md l.71 gives the cue no time): it shows from the event eliteWithdrawn while the boss's
// warning stands (the state's own stage, which boss_warning_s ends), then it is gone; nothing here counts time.
// PICK (LEAD-RULINGS.md l.109, LR83: the elites' arrows are hidden by offscreen_arrows; the cue is not named):
// it goes with the setting, as the elite's standing arrow does; the caller asks for it or not.
export const WITHDRAW_CUE = 'elite withdrawal cue';
/**
 * An elite that withdrew: the id it had, the side of the screen it went out by, and where it stood on the screen
 * at that tick, as shares of the view's width and height from its middle. Remembered by the app
 * (src/app/elite-cue.ts): the state holds a body that left for one tick.
 */
export interface Leaving { id: number; side: Side; fx: number; fy: number }
/** True while a boss's warning stands in the state. */
export const warningStands = (state: State): boolean => state.boss !== null && state.boss.stage === 'warning';

/** What is kept of an elite that withdraws from `pos`, read from the state on the withdrawal's tick. */
export function leavingOf(state: State, id: number, pos: { x: number; y: number }): Leaving {
  const HALF = 2;
  const view = state.view;
  const rx = pos.x - view.x;
  const ry = pos.y - view.y;
  const sideways = view.w / HALF - Math.abs(rx) <= view.h / HALF - Math.abs(ry);
  // Straight above or below the middle the director takes the side the rider faces.
  const side: Side = sideways ? (rx > 0 || (rx === 0 && state.rider.facing > 0) ? 'right' : 'left') : ry > 0 ? 'bottom' : 'top';
  return { id, side, fx: rx / view.w, fy: ry / view.h };
}

/** Where a cue stands on the border of the view as it is now: on its own side, at its own share along it, inside the HUD-safe rectangle. */
export function leavingPin(view: State['view'], safe: SafeRect, left: Leaving): { x: number; y: number; side: Side } {
  const x = Math.min(safe.right, Math.max(safe.left, view.x + left.fx * view.w));
  const y = Math.min(safe.bottom, Math.max(safe.top, view.y + left.fy * view.h));
  return { x: left.side === 'left' ? safe.left : left.side === 'right' ? safe.right : x, y: left.side === 'top' ? safe.top : left.side === 'bottom' ? safe.bottom : y, side: left.side };
}

/**
 * The cues of the elites that withdrew at the warning that stands, as elements to lay over the HUD; none when no
 * warning stands. `form` is the composed boss's marker (the elite's is that without the boss's mark);
 * `stripShare` is the top strip as it stands on the screen, as guideMarkers takes it.
 * `cued` names the bodies the scene itself cues at the edge (the level's view, cuedBodies, as guideMarkers takes
 * it): an elite going off whose gold cue the scene lists has no square here while it does, and his square stands
 * again when the scene names him no more: one edge cue on a body at a time (row O1662; the lead's YES of Dec 4,
 * 2026, 12:30 AM MT, on the scene's ask (e): "the coming's rule mirrored for a going (the scene names goings in
 * cuedBodies, the app lays no square while it does)"; src/contracts/level-scene.ts, LevelScene.cuedBodies).
 * `chest` is the composed chest's marker's form and `cut` the page's question of the kit's register, as
 * guideMarkers takes them: with both, and the kit holding the picture, the cue is the gold arrow alone.
 */
export function withdrawCues(form: LayoutElement, state: State, lay: WindowLayout, leaving: readonly Leaving[], stripShare?: number, cued: readonly number[] = [], chest: LayoutElement | null = null, cut?: (part: string) => boolean): LayoutElement[] {
  if (!warningStands(state)) return [];
  const view = state.view;
  const safe = hudSafe(view, stripShare === undefined ? view.base.hudTop : stripShare * view.base.h);
  const look = eliteLook({ chest, elite: form }, cut);
  return leaving.filter((left) => !cued.includes(left.id)).map((left) => {
    const pin = leavingPin(view, safe, left);
    const cue = place(look.form ?? form, `${WITHDRAW_CUE}, ${pin.side}`, pin, pin.side, view, lay, look.keep, safe);
    look.dim(cue);
    return cue;
  });
}

/**
 * The marks of the border in the order they are drawn (a later element lies over an earlier one, src/ui/paint.ts):
 * the gold arrows and cues first, the danger marks after them, so that where the two meet the danger mark is on
 * top (game-plan/BALANCE-feel.md l.128: "dimmer than threat chevrons so threats always win visual hierarchy";
 * the manager's word of Dec 2, 10:47 PM MT: "where a gold arrow and a danger mark meet on the border, the danger
 * mark is on top").
 */
export const inDrawOrder = (danger: readonly LayoutElement[], gold: readonly LayoutElement[]): LayoutElement[] => [...gold, ...danger];

/** The pins of a piece that stands at the window's foot (src/ui/window-rule.ts `PINS`). */
export const FOOT_PINS: readonly Pin[] = ['span_bottom', 'bottom', 'bottom_left', 'bottom_right'];

/**
 * A marker stands on no part of the HUD: one whose box would lie over a piece pinned to the window's top (the
 * build's slots, the boss's block, the row) goes under that piece instead, by the inset the plan keeps under
 * the strip (BALANCE-feel.md l.405). The manager's reading, as the lead mailed it on Dec 2, 9:45 PM MT: "a
 * marker stands on no HUD part and goes under the part instead (beside the boss's block on the three wide
 * shapes, under it on the upright phone)"; game-plan/SCREENS-run.md l.277 and l.1296 keep the chest's arrow
 * under the boss's bar and clear of Pause. `hud` is the screen's own elements as they are shown.
 * AT THE FOOT TOO (the lead's ruling of Dec 5, 2026, 10:43 AM MT, on the first boss's lesson, which its files pin
 * to the foot on the sideways phone, the iPad and the computer: research/round7/compose/look/teach_captions/
 * RULES.md l.59 to l.68, P2C-101 (a)): "a marker whose box would lie over a part pinned to the window's foot goes
 * OVER that part, to the field's side, by the same inset the plan keeps under the top strip"; the part does not
 * move (its place is composed).
 * PICK (game-plan/BALANCE-feel.md l.405 names an inset under the top strip and from the left, right and bottom
 * edges, and none over a part of the foot): the inset over a foot part is `edge_marker_inset_below_top_hud_L`,
 * read by name, as the lead ruled it.
 */
export function clearOfHud(markers: LayoutElement[], hud: readonly LayoutElement[], lay: WindowLayout, view: State['view']): LayoutElement[] {
  type Box = [number, number, number, number];
  const rectOf = (el: LayoutElement): { x: number; y: number; width: number; height: number } => {
    const [x, y, width, height] = (el.box ?? [0, 0, 0, 0]) as Box;
    return pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
  };
  const shown = (pins: readonly Pin[]): ReturnType<typeof rectOf>[] => hud.filter((el) => el.hidden !== true && el.box !== undefined && el.pin !== undefined && pins.includes(el.pin as Pin)).map(rectOf);
  const parts = shown(TOP_PINS);
  const feet = shown(FOOT_PINS);
  // The inset under a part, in the window: the plan's L on the ground as the view shows it.
  const under = (proseNumber('edge_marker_inset_below_top_hud_L') / view.h) * lay.heightPx;
  return markers.map((marker) => {
    let rect = rectOf(marker);
    let moved = 0;
    // Each pass goes under every part the box lies over; a part can be met once, so the passes end.
    for (let pass = 0; pass <= parts.length; pass++) {
      const over = parts.filter((p) => rect.x < p.x + p.width && p.x < rect.x + rect.width && rect.y < p.y + p.height && p.y < rect.y + rect.height);
      if (over.length === 0) break;
      const top = Math.max(...over.map((p) => p.y + p.height)) + under;
      moved += top - rect.y;
      rect = { ...rect, y: top };
    }
    // Each pass goes over every part of the foot the box lies over; the same ending.
    for (let pass = 0; pass <= feet.length; pass++) {
      const over = feet.filter((p) => rect.x < p.x + p.width && p.x < rect.x + rect.width && rect.y < p.y + p.height && p.y < rect.y + rect.height);
      if (over.length === 0) break;
      const top = Math.min(...over.map((p) => p.y)) - under - rect.height;
      moved += top - rect.y;
      rect = { ...rect, y: top };
    }
    if (moved === 0) return marker;
    const [x, y, w, h] = marker.box as Box;
    return { ...marker, box: [x, y + moved / lay.pxPerUnit, w, h] };
  });
}
