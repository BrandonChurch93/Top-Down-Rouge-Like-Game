// The printed footprint of a hazard as the scene lays it (src/sim/contract/types.ts, Hazard.mark, H7): which
// hazards are ground, which are missiles, and the lane of a run with the part behind the body cleared.
// Pure: the state's hazard and the tick, nothing kept, no clock.
import { atan2, cos, sin } from '../../core/math';
import { PLATFORM_CREW } from '../../sim/boss/warlord-la5';
import { wholeOf } from '../../sim/contract/index';
import type { Hazard, HazardMark, HazardShape, State } from '../../sim/contract/index';

/** Open-field Stampedes enter the view at release, not the view at lock.
 * Keep the paint and HUD pin on that line even when the camera outruns
 * the original ends. A walled crossing has real, fixed ends. */
export function stampedeFootprint(h: Hazard, state: State): Hazard {
  if (h.own['event'] !== 'stampede' || h.phase !== 'tell' || h.mark?.kind !== 'stampede' ||
      h.mark.shape.kind !== 'box' || state.field.bounds != null) return h;
  const box = h.mark.shape;
  const half = Math.hypot(box.hx, box.hy);
  if (!half) return h;
  const ux = box.hx / half, uy = box.hy / half;
  const view = state.view;
  const offset = (view.x - box.x) * ux + (view.y - box.y) * uy;
  const reach = Math.abs(offset) + (view.w * Math.abs(ux) + view.h * Math.abs(uy)) / 2 + box.w;
  if (reach <= half) return h;
  const shape = { ...box, hx: ux * reach, hy: uy * reach };
  return { ...h, shape, mark: { ...h.mark, shape } };
}

/**
 * A lane as an item carries it: two ends on its middle line and its half width (a capsule's three), and for
 * a lane with square ends (a box) the two that say its rectangle: `half`, half its length from flat end to
 * flat end, and `way`, the direction of its length in radians (as atan2 of src/core/math.ts measures it).
 * The rectangle's middle is the place half way between the two ends, its half width is `r`.
 * `half` is 0, and `way` with it, for a lane with round ends (a capsule) and for a point (a box with no
 * length, or a lane of which nothing is left): there is no rectangle then. A lane written with neither (as
 * one was before the two were laid) is read the same way: round ends.
 */
export interface Lane { x0: number; y0: number; x1: number; y1: number; r: number; half?: number; way?: number }

/**
 * The kinds of a printed footprint whose hazard is ground AND a missile: the ground from `Hazard.mark.shape`
 * and, over the bodies, the shot from `Hazard.shape` as before the mark.
 * The lead's rulings of Dec 3, 2026 (7:59 AM MT, point 2: "a live `once` capsule with a mark is ground,
 * not a missile"; game-plan/ENEMIES-elites.md l.341 "launches 5 crystal shard disks ... along locked lines"):
 * the swept shot's disk still flies, so for `boltLine` the scene lists both; every other kind with a mark is
 * ground only (a giant's lunge: its body is the giant). So ruled at 8:09 AM MT: "The scene lists both: the
 * ground from Hazard.mark.shape and over it the shot from Hazard.shape; every other kind with a mark is
 * ground only."
 */
export const GROUND_AND_SHOT: readonly HazardMark['kind'][] = ['boltLine'];

/** How near two places or two widths lie to be one, in L: the arithmetic's own hair, no size of the game. */
const SAME_LINE_HAIR = 1e-6;

/**
 * Whether the shape that hurts is the WHOLE told line of the hazard's printed footprint: a capsule that is
 * the lane of the mark's shape end to end (laneOf: a capsule's own, a box's the capsule that lies in it),
 * either end first. Such a hazard has no disk that flies: the whole line hurts at once and stands, so of
 * the kinds of GROUND_AND_SHOT it is ground alone and no missile (isShot).
 * The keeper's row O825 (the lords' builder: "its Hazard.shape is no swept shot: the scene's to look at";
 * "V3, B6, D1, D5, D7 the whole lane"), lent with its cure by the scene's builder on Dec 10, 2026, 8:59 AM MT.
 * THE PLAN'S LINES it rests on: game-plan/ENEMIES-lords.md l.31, "Marks that outlast the wind-up remain as an
 * active outline until the last damaging frame", and the cards whose line stands, each by its own Strike:
 * l.300 (D1) "two fixed parallel floor beams light and stay live to cutoff", l.277 (B6) "the whole marked T
 * upwells and remains live", l.433 (F5) "Both fixed ridges rise and turn live", l.622 (G6) "the full line of
 * thorns snaps upright", l.678 (R2) "all four center-to-rim rays light together and stay live within the
 * warned lines". A shot is a thing in flight (game-plan/SPINE.md l.108, "a thin line from a shooter to where
 * the shot will go"; game-plan/ENEMIES-animation.md l.92, of a travelling strike: "The leading body or object
 * is the hurt shape, never the whole lane at once"); the ruling above gives the shot its reason, "the swept
 * shot's disk still flies". Where the whole lane hurts at once nothing flies.
 * MEASURED on the lords' fixture (tests/scenes/level/lord-bolt-line-listed.test.ts): every line of a lord
 * whose shape stands still for its whole live window is the whole told line on every live tick, and a line
 * that moves is the whole told line on none of the ticks it moves (G2, l.578: "stays live until 0.45 s after
 * the strike ends", is the whole line on those last ticks, the ribbon's run over: no shot then either).
 * PICK (the ruling of 8:09 AM MT names the kind and no word of a line that stands; the state says of a
 * hazard no word of whether it will move): the scene reads it from the two shapes of this tick alone, with
 * no memory. A true shot whose whole line is flown in one tick (a line no longer than a tick's flight and
 * the disk's width) is the whole line on that tick and is listed as ground alone for it. To undo: isShot
 * asks GROUND_AND_SHOT alone, and a line that stands is listed with a shot at its first end again.
 */
export function isWholeLine(h: Hazard): boolean {
  const m = h.mark;
  if (m === undefined) return false;
  // A BOX THAT HURTS (a lord's lane since the keeper's row O823, src/sim/boss/lords/geometry.ts, laneBox and
  // head; lent to the lords' builder by the scene's builder, Dec 10, 2026, 8:59 PM MT): it is the whole told
  // line where it is the told box itself, its middle, its half length and its width the same, either end first.
  if (h.shape.kind === 'box') {
    const told = wholeOf(m.shape);
    if (told.kind !== 'box') return false;
    const b = h.shape;
    const far = (ax: number, ay: number, bx: number, by: number): number => Math.hypot(ax - bx, ay - by);
    const sameHalf = far(told.hx, told.hy, b.hx, b.hy) <= SAME_LINE_HAIR || far(told.hx, told.hy, -b.hx, -b.hy) <= SAME_LINE_HAIR;
    return sameHalf && far(told.x, told.y, b.x, b.y) <= SAME_LINE_HAIR && Math.abs(told.w - b.w) <= SAME_LINE_HAIR;
  }
  if (h.shape.kind !== 'capsule') return false;
  const lane = laneOf(m.shape);
  if (lane === null) return false;
  const s = h.shape;
  if (Math.abs(lane.r - s.r) > SAME_LINE_HAIR) return false;
  const off = (ax: number, ay: number, bx: number, by: number): number => Math.hypot(ax - bx, ay - by);
  const asLaid = off(lane.x0, lane.y0, s.x0, s.y0) <= SAME_LINE_HAIR && off(lane.x1, lane.y1, s.x1, s.y1) <= SAME_LINE_HAIR;
  const turned = off(lane.x0, lane.y0, s.x1, s.y1) <= SAME_LINE_HAIR && off(lane.x1, lane.y1, s.x0, s.y0) <= SAME_LINE_HAIR;
  return asLaid || turned;
}

/**
 * The kinds of a printed footprint that are a lane of a run, cleared behind the body that runs it while the
 * hazard is live (keptLane). `lane`: the lead's order of Dec 3, 2026, 7:21 AM MT. `stampede`: his ruling of
 * 8:14 AM MT, "a preview is drawn whole; once its key clears it is cut by your same rule, from the back of
 * the hurt shape; where the hurt shape is the whole lane nothing is cut" (it stands until the lords' builder
 * says what the Stampede's live hurt shape is). `chevrons`: the lead's order of Dec 5, 2026, 8:05 PM MT ("a
 * lane that says chevrons is cut behind as a lane is"; the contract's word, last of DANGER_MARK_KINDS: a
 * lane told the plan's way A, its shape a lane's). The word is said here beside the type so that the list
 * holds on a tree whose contract does not name it yet; where the contract names it the two are one.
 */
export const CUT_BEHIND: readonly (HazardMark['kind'] | 'chevrons')[] = ['lane', 'stampede', 'chevrons'];

/** The printed footprint a hazard carries, or null: absent, or `none` ("no mark at all", types.ts l.653). */
export function printedOf(h: Hazard): HazardMark | null {
  const m = h.mark;
  return m !== undefined && m.kind !== 'none' ? m : null;
}

/**
 * Where the printed line a missile flies over ends (row O3844; src/contracts/world.ts, WorldItem.lineEnd; the
 * effects painter's ask for row O2569, the lead's scene250 of Dec 13, 2026, 5:52 PM MT): the farthest place of
 * the hazard's printed footprint along the missile's way `way` (radians, as an item's `angle`), in L, or
 * undefined where there is no warned lane (laneOf).
 * PICK (the ask names "the farthest place of the printed line along the missile's way" and no more): the line
 * is read as the scene reads every lane, a box as the capsule that lies in it (laneOf); of its two ends the one
 * that lies farther along `way` is taken, the second where neither does; and the round end is added along the
 * line's own way, outward from that end, so that a box gives the middle of its far end. A line of no length
 * has no way of its own: its round end is added along `way`. To undo: this function, its two calls in
 * model.ts (hazard), the word in kinds.ts (DrawItem.lineEnd) and in src/contracts/world.ts, and
 * tests/scenes/level/shot-line-end.test.ts.
 */
export function lineEndOf(h: Hazard, way: number): { x: number; y: number } | undefined {
  const told = printedOf(h);
  // Each crew throw sweeps its entire warned capsule in one tick. It
  // keeps no separate mark, but the javelin tip still stops at its cap.
  const lane = told !== null ? laneOf(told.shape) :
    h.owner === 'boss' && h.attack === PLATFORM_CREW && h.shape.kind === 'capsule' ? h.shape : null;
  if (lane === null) return undefined;
  const wx = cos(way);
  const wy = sin(way);
  const first = (lane.x0 - lane.x1) * wx + (lane.y0 - lane.y1) * wy > 0;
  const endX = first ? lane.x0 : lane.x1;
  const endY = first ? lane.y0 : lane.y1;
  const outX = first ? lane.x0 - lane.x1 : lane.x1 - lane.x0;
  const outY = first ? lane.y0 - lane.y1 : lane.y1 - lane.y0;
  const len = Math.hypot(outX, outY);
  if (len === 0) return { x: endX + wx * lane.r, y: endY + wy * lane.r };
  return { x: endX + (outX / len) * lane.r, y: endY + (outY / len) * lane.r };
}

/**
 * A missile: a live hazard spent by its first hit whose shape is a capsule, the place it was and the place it
 * is (types.ts, Hazard.once, Hazard.prev). One that carries a printed footprint is ground and no missile (the
 * lead's ruling above), but for the kinds of GROUND_AND_SHOT; and of those kinds one whose shape that hurts
 * is its whole told line is ground alone (isWholeLine, above: nothing of it flies).
 * One of the kind `none` is no missile either: it is a body's own blow (a regular's Hook, Cut-in, Shield
 * Shove, Shell Snap, Back Kick; game-plan/ENEMIES-behaviours.md l.40, l.81, l.84), which the body's wind-up
 * and strike picture show, and nothing of it is listed at all. A missile in flight carries no mark. So
 * ruled by the lead on Dec 3, 2026, 12:10 PM MT: "a hazard of mark kind none is listed as nothing at all, a
 * missile neither".
 * A shape with a hole (HazardShape) is no missile, whatever its whole: a hole is cut out of ground (the
 * plan's one hole is a strip of floor, LA7-gloaming-glade.md l.53), so it is listed on the ground.
 */
export function isShot(h: Hazard): boolean {
  if (h.phase !== 'live' || !h.once) return false;
  // A BOX (the lead's ruling of Dec 10, 2026, 8:58 PM MT: "a lord's travelling front hurts and is not listed
  // as a shot", a true fault; game-plan/ENEMIES-lords.md l.188 "Only its moving front hits", l.667 "only the
  // moving head ... hurts"): a box stands and is ground, but for the one case a capsule has too: under a
  // printed footprint of the kinds of GROUND_AND_SHOT, where it is not its whole told line, it is the front
  // that travels and is listed over the bodies as well. A box with no mark, or under any other, is no missile.
  if (h.shape.kind === 'box') {
    const told = printedOf(h);
    return told !== null && GROUND_AND_SHOT.includes(told.kind) && !isWholeLine(h);
  }
  if (h.shape.kind !== 'capsule') return false;
  if (h.mark !== undefined && h.mark.kind === 'none') return false;
  const m = printedOf(h);
  return m === null || (GROUND_AND_SHOT.includes(m.kind) && !isWholeLine(h));
}

/**
 * Whether a hazard that is not spent is laid on the ground in the picture of the tick `now`.
 *  - With no `mark`: as before it, every hazard that is no missile.
 *  - `mark.kind` 'none': never ("no mark at all": a regular's card; the body's own wind-up tells it).
 *  - Any other kind: from the tick `mark.from` ("the tick it shows from").
 */
export function isGround(h: Hazard, now: number): boolean {
  const m = h.mark;
  if (m === undefined) return !isShot(h);
  if (m.kind === 'none') return false;
  return now >= m.from;
}

/**
 * A capsule or a box as a lane. A box (a lane with square ends, types.ts l.619 to l.638) is given as the
 * capsule that lies in it end to end: its ends drawn in by its half width, so that the rectangle that holds
 * the capsule is the box itself (the marks' painter squares a lane by that rectangle,
 * src/world/marks/shapes.ts l.72 to l.76), and with it the box's own half length and way (Lane, `half` and
 * `way`), so that a reader of the lane has the rectangle whole. Null for every other shape.
 * A box not longer than it is wide holds no such capsule (the box readers' table, the lead's mail of Dec 3,
 * 2026, 5:27 PM MT: "laneOf for a box not longer than wide loses the turn"; his request of 5:05 PM MT for
 * the marks' painter: "a lane shorter than it is wide: the two ends are one place, `size2` the half length
 * and `angle` its way"): its two ends are one place, the box's middle, and `half` and `way` say its
 * rectangle. A reader that takes the two ends alone reads a square as wide as the box, not turned: no less
 * than the box across it, more than it along it.
 * A box with no length (hx = hy = 0) is its own middle only, and nothing as wide as the box is given for it
 * (the manager's word in the lead's order of Dec 3, 2026, 4:12 PM MT: "V1's box with no length: yes, if
 * every reader of the box reads it so"; the rider reads it so, src/sim/rider/geometry.ts l.63, "it is its
 * middle point alone, with no width, since its width has no way to lie"): both ends at its middle and no
 * half width, so what is drawn is what hurts.
 * PICK (src/sim/contract/types.ts l.622 to l.624 does not say what a box with no length is, and the order
 * names no mark for a point): the row is laid, with no size, and not left out, so that a painter who has a
 * mark for a point finds it; the marks' painter lays the plan's outset about it (`mark_paint_outset_L`), as
 * about every mark, and the stand-in lays nothing. To undo: skip it in model.ts.
 * A shape with a hole (HazardShape) is read as its whole, the hole filled (the contract's wholeOf; the
 * contract owner's mail of Dec 4, 2026, 1:55 AM MT: "a centre, a lane, a cull fills"): a lane is where the
 * shape lies, and its hole is no part of that question.
 */
export function laneOf(shape: HazardShape): Lane | null {
  const s = wholeOf(shape);
  if (s.kind === 'capsule') return { x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, r: s.r, half: 0, way: 0 };
  if (s.kind !== 'box') return null;
  const half = Math.hypot(s.hx, s.hy);
  if (half === 0) return { x0: s.x, y0: s.y, x1: s.x, y1: s.y, r: 0, half: 0, way: 0 };
  const inner = Math.max(0, half - s.w);
  const ux = s.hx / half;
  const uy = s.hy / half;
  return { x0: s.x - ux * inner, y0: s.y - uy * inner, x1: s.x + ux * inner, y1: s.y + uy * inner, r: s.w, half, way: atan2(s.hy, s.hx) };
}

/** The circle of a body in the picture: its drawn middle and its radius. */
export interface BodyCircle { x: number; y: number; r: number }

/**
 * The lane of a run while the body runs it (game-plan/ENEMIES-animation.md l.113: "the lane behind it is
 * cleared"; the lead's order of Dec 3, 2026, 7:21 AM MT: "the part behind the body cleared, the part ahead
 * kept"): the lane from the back of what hurts in this tick to its far end. `hurt` is the hazard's own shape,
 * the leading body.
 * PICK (l.113 names no place where "behind" begins, and the state gives the scene the shape that hurts and
 * no other place of the body on the hazard): behind is behind the hindmost point of the shape that hurts
 * now, along the lane, so the ground being struck and the ground still to be struck stay drawn. A box
 * (the contract's owner, for all, Dec 3, 2026, 9:13 AM MT: "a reader of Hazard.shape takes AnyShape") is
 * read by the same rule: its hindmost point along the lane is its hindmost corner, its middle less the
 * reach of its half vector and of its half width along the lane; a box with no length is its middle only
 * (laneOf, above), so nothing of its half width is taken. A shape that is none of the three (a sector, a
 * ring) clears nothing.
 * To undo: this function gives the lane back whole.
 * A lane with round ends (a capsule): where less of it is left than it is wide the two ends are one place,
 * the far end.
 * A lane with square ends (a box; Lane, `half`): what is kept is the rectangle from the cut to its far flat
 * end, said as laneOf says a box: the capsule that lies in it with its half length and its way, and where
 * less is left than the lane is wide the two ends are one place, the middle of what is left (the request of
 * the marks' painter, the lead's mail of Dec 3, 2026, 5:05 PM MT). A lane not longer than wide is cut along
 * its own way, which its two ends do not say. Where nothing is left (the cut at the far flat end or past
 * it) it is that end's middle only, with no width, as a box with no length is.
 * `body` (the lead's ruling of Dec 3, 2026, 8:41 AM MT: "the lane's cut lies at the back of the body's
 * circle where that is farther back than the hurt shape's back, so it never crosses the painted body"): the
 * circle of the body that owns the hazard, or null where it has none. The cut is the farther back of the two.
 * PICK (the ruling says nothing of a body that stands off its lane: a lord beside the herd he sends): a
 * body whose circle does not touch the lane's band, or lies past either of its ends, cannot be crossed by a
 * cut of it and is not read. To undo: drop the test of `onLane`.
 * A shape that hurts with a hole in it (HazardShape) is read as its whole (wholeOf): its hindmost point is
 * the whole's, so no more of the lane is cleared than with no hole.
 */
export function keptLane(lane: Lane, hurts: HazardShape, body: BodyCircle | null = null): Lane {
  const hurt = wholeOf(hurts);
  const dx = lane.x1 - lane.x0;
  const dy = lane.y1 - lane.y0;
  const len = Math.hypot(dx, dy);
  const half0 = lane.half ?? 0;
  const way = lane.way ?? 0;
  const square = half0 > 0;
  if (len === 0 && !square) return lane;
  // The way along the lane: a box's own way (its two ends may be one place, or a rounding apart, and say
  // none), a capsule's by its two ends.
  const ux = square ? cos(way) : dx / len;
  const uy = square ? sin(way) : dy / len;
  const along = (x: number, y: number): number => (x - lane.x0) * ux + (y - lane.y0) * uy;
  // The lane's back edge and its far edge along it, from its first end: a capsule's lie its half width past
  // its two ends, a box's its half length either way from its middle.
  const reach = square ? half0 : len / 2 + lane.r;
  const edge0 = len / 2 - reach;
  const edge1 = len / 2 + reach;
  let back: number;
  if (hurt.kind === 'capsule') back = Math.min(along(hurt.x0, hurt.y0), along(hurt.x1, hurt.y1)) - hurt.r;
  else if (hurt.kind === 'circle') back = along(hurt.x, hurt.y) - hurt.r;
  else if (hurt.kind === 'box') {
    const half = Math.hypot(hurt.hx, hurt.hy);
    const far = Math.abs(hurt.hx * ux + hurt.hy * uy);
    const side = half > 0 ? Math.abs((-hurt.hy * ux + hurt.hx * uy) / half) : 0;
    back = along(hurt.x, hurt.y) - far - hurt.w * side;
  } else return lane;
  if (body) {
    const at = along(body.x, body.y);
    const off = Math.abs((body.x - lane.x0) * -uy + (body.y - lane.y0) * ux);
    const onLane = off < lane.r + body.r && at + body.r > edge0 && at - body.r < edge1;
    if (onLane) back = Math.min(back, at - body.r);
  }
  if (!square) {
    // The lane's own back edge lies its half width behind its first end.
    const start = Math.max(0, Math.min(len, back + lane.r));
    return { x0: lane.x0 + ux * start, y0: lane.y0 + uy * start, x1: lane.x1, y1: lane.y1, r: lane.r, half: 0, way: 0 };
  }
  if (back <= edge0) return lane;
  if (back >= edge1) {
    // Nothing is left: the middle of the far flat end, with no width.
    const fx = lane.x0 + ux * edge1;
    const fy = lane.y0 + uy * edge1;
    return { x0: fx, y0: fy, x1: fx, y1: fy, r: 0, half: 0, way: 0 };
  }
  const half = (edge1 - back) / 2;
  if (half >= lane.r) {
    // Longer than wide still: the capsule that lies in what is left, its far end where it was.
    const start = back + lane.r;
    return { x0: lane.x0 + ux * start, y0: lane.y0 + uy * start, x1: lane.x1, y1: lane.y1, r: lane.r, half, way };
  }
  const mid = (edge1 + back) / 2;
  const mx = lane.x0 + ux * mid;
  const my = lane.y0 + uy * mid;
  return { x0: mx, y0: my, x1: mx, y1: my, r: lane.r, half, way };
}
