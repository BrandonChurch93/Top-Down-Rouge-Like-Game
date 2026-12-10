// Where a boss's or a lord's lane comes into the screen (O877): the line the lane is run along, read from its
// card's rectangle, and the attack-entry chevron on the HUD-safe border where that line comes in.
//
// The plan: game-plan/BALANCE-feel.md l.105 ("Only bosses, lords, and authored cross-screen events ... can
// originate off screen, and every off-screen attack MUST paint an always-on HUD-safe attack-entry chevron plus
// its lane/line danger mark for the full tell duration"), l.127 ("where any off-screen telegraphed lane enters
// the screen"), l.405 (the HUD-safe rectangle); game-plan/ENEMIES-bosses.md l.127.
//
// WHY THE RECTANGLE AND NOT THE SHAPE. A lane's hazard is told by a STAND-IN (the manager's ruling BUILD-36;
// src/sim/boss/lane.ts, laneTold; src/sim/boss/lords/geometry.ts, lane): a capsule as wide as the lane, drawn in
// by its half width at both ends, and laid ACROSS the lane where the lane is shorter than it is wide. The card's
// rectangle itself rides in the hazard's mark as the contract's box (lane.ts, laneBox; lords/frame.ts,
// printLane), from the lane's first end to its far end. Read from the shape, a lane whose rectangle begins off
// the screen by less than its half width had no chevron (what is told begins on the screen), and a short lane
// was run across itself. The mark is what is painted on the ground, so the chevron stands where the paint comes in.
//
// Pure: a hazard, the view and the composed marker's form in; a place on the border or the chevrons out. No
// Pixi, no page, no clock. The form, the border and the placing are src/ui/edge-marker.ts's own.
import { cos, hypot, sin } from '../core/math';
import type { BoxShape, Hazard, State } from '../sim/contract/index';
import { CHEVRON, entryOf, hudSafe, isChevronPart, OPPOSITE, place } from './edge-marker';
import type { SafeRect, Side } from './edge-marker';
import type { LayoutElement } from './layouts';
import type { WindowLayout } from './window-rule';

type Point = { x: number; y: number };
type LaneShape = Extract<Hazard['shape'], { kind: 'capsule' | 'box' }>;
/** The middle line of a lane, from the end it begins at to its far end. */
export interface LaneLine { from: Point; to: Point }

/** The contract's word of a mark that draws nothing (src/sim/contract/types.ts, HAZARD_MARK_KINDS, the first). */
const NO_MARK = 'none';
/** The word of the director's stampede on its mark's bag (src/sim/director/index.ts, markEvent; edge-marker.ts reads the same). */
const DIRECTORS_LANE = 'stampede';

/**
 * True for a lane or a line of a boss or of a lord: the contract's Hazard.owner 'boss' (the module that moves a
 * boss and a lord alike: src/sim/boss/, src/sim/boss/lords/frame.ts) on a capsule or a box. A disc, a ring or a
 * cone enters by no one line. The same answer as src/ui/edge-marker.ts gives (its `bossLane`).
 */
export const isBossLane = (h: Hazard): h is Hazard & { shape: LaneShape } => h.owner === 'boss' && (h.shape.kind === 'capsule' || h.shape.kind === 'box');

/**
 * The two ends of a shape's middle line, in the order it is run. A capsule's are its own two ends. A box stands
 * on a middle and a half vector, which names no way round: it is run the way of `dir` where one is given (the
 * hazard's own `own.dir`, radians), else as its half vector is given. As src/ui/edge-marker.ts reads a lane
 * (its `laneEnds`), so that a lane with no rectangle in its mark is read as it was.
 */
function endsOf(shape: LaneShape, dir: number | null): LaneLine {
  if (shape.kind === 'capsule') return { from: { x: shape.x0, y: shape.y0 }, to: { x: shape.x1, y: shape.y1 } };
  const way = dir !== null && shape.hx * cos(dir) + shape.hy * sin(dir) < 0 ? -1 : 1;
  return { from: { x: shape.x - way * shape.hx, y: shape.y - way * shape.hy }, to: { x: shape.x + way * shape.hx, y: shape.y + way * shape.hy } };
}

/** What a sum of floats may stand over its whole by: the arithmetic's hair, in L. Not a value of the game. */
const HAIR = 1e-9;

/**
 * True where a point lies in a box's rectangle, its border with it: no further along its half vector than the
 * half vector is long, no further across than its half width. A box of no length holds no line and is asked nothing.
 */
function holds(box: BoxShape, p: Point): boolean {
  const long = hypot(box.hx, box.hy);
  if (!(long > 0)) return false;
  const dx = p.x - box.x;
  const dy = p.y - box.y;
  return Math.abs(dx * box.hx + dy * box.hy) / long <= long + HAIR && Math.abs(dy * box.hx - dx * box.hy) / long <= box.w + HAIR;
}

/**
 * The card's rectangle of a lane, where its hazard's mark carries it: a box under a word that draws, with what
 * is told lying inside it. That is the STAND-IN's own bond (src/sim/boss/lane.ts, laneTold: "it lies in the
 * rectangle end to end"; lords/geometry.ts, boxRound: "Each capsule lies wholly inside it"), so a box that does
 * not hold the two ends of the hazard's shape is not this lane's rectangle and is not read. Null where the mark
 * carries none: no mark, the word 'none', a mark that is no box, a box of no length.
 */
function cardBox(h: Hazard & { shape: LaneShape }): BoxShape | null {
  const mark = h.mark;
  if (mark === undefined || mark.kind === NO_MARK || mark.shape.kind !== 'box') return null;
  const told = endsOf(h.shape, null);
  return holds(mark.shape, told.from) && holds(mark.shape, told.to) ? mark.shape : null;
}

/**
 * The line a boss's or a lord's lane is run along; null for a hazard that is no such lane.
 * PICK (BALANCE-feel.md l.105 "attack-entry chevron plus its lane/line danger mark", l.127 "where any off-screen
 * telegraphed lane enters the screen": the plan names the lane and not which of the hazard's two shapes is it):
 * where the hazard's mark carries the lane's rectangle (cardBox: under any word that draws; the bosses lay 'lane'
 * and their lunges' words, the lords their card's own family), that box is the lane, run from its first end as
 * the makers lay it (lane.ts, laneBox, from the lane's start; lords/geometry.ts, boxAlong, along the aim). A
 * hazard whose mark carries none is read from its shape, as before. To undo: return the shape's ends alone.
 */
export function bossLaneLine(h: Hazard): LaneLine | null {
  if (!isBossLane(h)) return null;
  const dir = typeof h.own['dir'] === 'number' ? (h.own['dir'] as number) : null;
  return endsOf(cardBox(h) ?? h.shape, dir);
}

/**
 * Where a boss's or a lord's lane in its tell comes into the HUD-safe rectangle, and through which side; null
 * for a hazard that is no such lane, is not in its tell, begins on the screen, or never comes in.
 * PICK, as it stood (BALANCE-feel.md l.127, "where any off-screen telegraphed lane enters the screen"; the
 * lead's order of Dec 3, 2026, 8:49 PM MT, "whose origin lies off the screen"; src/ui/edge-marker.ts,
 * entryChevrons): off the screen is outside the view's own rectangle, so a lane begun on the screen under the
 * HUD's inset has none. The origin is the first end of the lane's line (bossLaneLine).
 */
export function bossLaneEntry(h: Hazard, view: State['view'], safe: SafeRect): { x: number; y: number; side: Side } | null {
  if (h.phase !== 'tell') return null;
  // One chevron a hazard: a lane that is the director's own event has its chevron from that reading (edge-marker.ts, entryChevrons, its first branch).
  if (h.own['event'] === DIRECTORS_LANE) return null;
  const line = bossLaneLine(h);
  if (line === null) return null;
  const HALF = 2; // the middle of the view: half its side
  if (Math.abs(line.from.x - view.x) <= view.w / HALF && Math.abs(line.from.y - view.y) <= view.h / HALF) return null;
  return entryOf(safe, line.from, line.to);
}

/**
 * The chevrons of the bosses' and the lords' lanes that stand in their tell, as elements to lay over the HUD:
 * one a lane, the composed marker's backing and guide arrow pointing the way the lane comes in, as every
 * attack-entry chevron is laid (src/ui/edge-marker.ts, entryChevrons: the same name, the same form, the same
 * border). `stripShare` as there: the top row's share of the window's height where no boss's block stands;
 * with none given the border is laid from the view's own strip.
 */
export function bossLaneChevrons(form: LayoutElement, state: State, lay: WindowLayout, stripShare?: number): LayoutElement[] {
  const view = state.view;
  const safe = hudSafe(view, stripShare === undefined ? view.base.hudTop : stripShare * view.base.h);
  const out: LayoutElement[] = [];
  for (const h of state.hazards) {
    const pin = bossLaneEntry(h, view, safe);
    if (pin !== null) out.push(place(form, `${CHEVRON}, ${pin.side}`, pin, OPPOSITE[pin.side], view, lay, isChevronPart, safe));
  }
  return out;
}
