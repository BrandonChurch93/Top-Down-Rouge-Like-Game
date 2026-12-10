// Contract 2: the solid props (game-plan/BALANCE-feel.md l.316 to l.332) and the one shared helper for all
// who must not pass through one: the knight's slide, the enemies' way round, separation, pushes, spawns, the
// boss's way out, the riders. Pure functions over the list of the state (solidsOf(state)); nothing here
// writes the state, draws a random number or reads a clock. core/math only.
//
// Who is stopped by a PROP (l.326): ground bodies only: the knight, ground enemies and bosses. Never a shot,
// a danger mark, a weapon of the player or a flier. A body's owner knows its fliers and asks nothing for them.
// Who is stopped by each class, a map's wall among them: SOLID_STOPS below, the walls' seam (the lead's order
// of Dec 3, 2026, 10:42 PM MT), and its words stopsGround, stopsFlier, stopsShot, stopsWeapon, fliersSolids.
// A body in the air is said by its owner in Enemy.pose, 'air' (contract 3, E3 of types.ts: "a Flier, a boss
// aloft: a body in the air passes over solids and over the ring wall"); absent = the ground. That is the
// word a reader takes that must know a flier (the scene, for BUILD-57 9 (e): a flier is drawn over every
// solid, GAME-PLAN-systems.md l.451); no second flag stands on a body. Nothing here reads it: only a body's
// owner moves it, and a push is applied by its owner, so the helpers below ask nothing of a pose.
//
// One reading runs through the file: every solid is a spine thickened by a radius. A circle's spine is a
// point; a capsule's runs from its centre less (hx, hy) to its centre plus (hx, hy). No function here works
// an angle but solidCapsule, which is called once, when a solid is placed.
import { cos, hypot, sin } from '../../core/math';
import type { SimData } from './data';
import type { Barrier, Solid, SolidClass, SolidShape, Vec } from './types';

/**
 * The setting that says how far past the view's edge the window of state.field.solids reaches.
 * PICK (BALANCE-feel.md l.400, the far removal): an ordinary body that lies despawn_far_margin_L past the
 * edge leaves, so no ordinary ground body stands for long where the window does not reach, and a spawn of
 * spawn_ring_margin_L past the edge is inside it. To undo: name another setting here.
 */
export const SOLIDS_REACH_SETTING = 'despawn_far_margin_L';

/** How far past each side of the view's rectangle the window of state.field.solids reaches, in L. */
export function solidsReach(data: SimData): number {
  return data.number(SOLIDS_REACH_SETTING);
}

/** The walls' seam: what one class of solid stops. */
export interface SolidStops {
  /** A ground body: the knight, a ground enemy, a boss on the ground. */
  ground: boolean;
  /** A body that flies: a Crow, a Bat, a boss aloft. */
  fliers: boolean;
  /** An enemy's shot: it ends at the solid's near edge. */
  shots: boolean;
  /** A mark that carries `Hazard.clip`: it is cut at the solid (clip.ts). A mark with no key is cut by none. */
  clips: boolean;
  /** A thing of the player's weapon that flies or is laid along the floor: it stops at the solid's face (T53, below). */
  weapons: boolean;
}

/**
 * THE WALLS' SEAM (the lead's order of Dec 3, 2026, 10:42 PM MT, on a fault of the build: the bodies of a
 * walled level were not held by its walls; his yes of 10:49 and 10:52 PM MT; README.md, "The walls' seam"):
 * what each class of solid stops, ONE table, read by the words below, so that steering, spawns, shots, the
 * clip and the scene read one thing and no reader types a class.
 *  - small, medium, long, pillar: a ground body alone (game-plan/BALANCE-feel.md l.305 and l.326, the
 *    collider flags `blocks_ground_bodies = true`, `blocks_flyers = false`, `blocks_shots_and_marks = false`:
 *    "they stop ground bodies only ... and never block shots, danger marks, player weapons, or flyers").
 *  - wall: a ground body (ENEMIES-behaviours.md l.25, "Walled Courtyard and Bridge have solid boundary
 *    walls"), a flier (BALANCE-feel.md l.332, flyers are "blocked only by outer map walls on Walled Courtyard
 *    and Bridge and by active arena rings") and an enemy's shot (ENEMIES-behaviours.md l.246, "stopped at
 *    first wall").
 *  - gate: PICK (the lead's, of Dec 3, 2026, 10:49 PM MT, and the manager's BUILD-39 3 (c);
 *    BALANCE-feel.md l.307 says only "solid to the knight and ordinary enemies, passable only by an
 *    escaping Plunderer" and nothing of a flier, a shot or a mark): the reading is the wall's row, the
 *    clip of a mark with it, else 2.0 L of the perimeter leaks a shot, a Crow and a mark's picture. To
 *    undo: the row of a prop.
 *  - barrier: a ground body; a shot by the barrier's OWN word alone (`Barrier.stopsShots`, the Sand Ridge of
 *    ENEMIES-behaviours.md l.564), which stopsShot reads; never a mark's clip.
 * A MARK with no key is stopped by none: only a hazard that carries `Hazard.clip` is cut, by the cards' own
 * words (ENEMIES-elites.md l.20), at the solids whose row says `clips` (clip.ts reads clipsMark): a map's
 * wall, and a gate as the wall; "never at field pillars", a prop or a barrier.
 * A WEAPON OF THE PLAYER (T53; the lead's ruling of Dec 6, 2026, 9:58 AM MT on the weapons' helper's list;
 * the plan is silent: no card names a wall for a weapon, and until this ruling the table said a weapon was
 * stopped by none): the column `weapons`, read by stopsWeapon. What stops a thing of a weapon that flies or
 * is laid along the floor: a map's wall, and a gate as the wall (the gate's row is the wall's, its PICK
 * above: else 2.0 L of the perimeter lets an arrow out); a prop and a pillar never (the plan's own words,
 * BALANCE-feel.md l.326, "never block shots, danger marks, player weapons, or flyers"); a barrier by its
 * own word alone (`Barrier.stopsShots`), the word that ends an enemy's shot and, since the weapons read it
 * (src/sim/weapons/frame.ts, shotStop; ENEMIES-behaviours.md l.564, "including the rider's arrows"), the
 * rider's floor shots too. The table says WHAT is stopped and nothing of how: by the ruling a snare's jaw
 * is laid at the wall's face, an arrow and a hatchet end at it, the glaive turns back; a beam, a swing and
 * a falcon stay as they were, and the scene cuts their picture. Which thing does which is the weapons'
 * own, by the weapons' helper's list as he sent it (Dec 6, 2026, 10:30 AM MT), and no word of this table:
 * "A weapon of the player is stopped by a map's wall as listed here, by the lead's ruling of Dec 6, 2026,
 * 9:58 AM MT, the plan silent (BALANCE-weapons.md has no word of a map's wall): (1) a Rune Stone turns at
 * the wall's inner face, its rim on it; (2) an arrow of the Longbow or of The Wild Hunt and a Cinder
 * Hatchet end where the shot's MIDDLE meets the face; (3) a Rime Glaive on its way out turns back there;
 * (4) a snare of the Iron Snares or the Stormward Snares that would lie past the face is laid at it, its
 * trigger circle's rim inside. A gate is the wall to each. No place is excepted. Every other weapon (a
 * beam, a swing, what the knight carries, what falls from above, a falcon) reads no wall. A prop and a
 * boss's ring stop none of them (a ring turns no stone: the lead, 5:29 AM)." His readers:
 * src/sim/weapons/frame.ts (`wallStop`, the shots), iron_snares.ts (`laid`), rune_stones.ts (its own).
 * THE WALL'S FACE FOR A THING THAT FLIES FAR: state.field.solids is a window about the view (solidsReach),
 * so a thing that outflies the window meets no solid of the wall there; state.field.bounds is the ONE
 * statement of the inner faces (types.ts, Field), whole on every side that has a wall, and a weapon reads
 * the face from it, as the Rune Stones do. A reader stops a thing by the solid or by the bounds, never by
 * both.
 * PICK (the ruling names the wall and three weapons, and no row for a gate, a barrier or a prop): the rows
 * as said above, each the reading that moves least: the gate as the wall it stands in, the barrier as the
 * weapons read it today, the props as the plan says. To undo: turn a row's `weapons`.
 */
export const SOLID_STOPS = {
  small: { ground: true, fliers: false, shots: false, clips: false, weapons: false },
  medium: { ground: true, fliers: false, shots: false, clips: false, weapons: false },
  long: { ground: true, fliers: false, shots: false, clips: false, weapons: false },
  pillar: { ground: true, fliers: false, shots: false, clips: false, weapons: false },
  wall: { ground: true, fliers: true, shots: true, clips: true, weapons: true },
  gate: { ground: true, fliers: true, shots: true, clips: true, weapons: true },
  barrier: { ground: true, fliers: false, shots: false, clips: false, weapons: false },
} as const satisfies Record<SolidClass, SolidStops>;

/**
 * THE GATE (BALANCE-feel.md l.307, "passable only by an escaping Plunderer once its chase timer ends"): the
 * one word `Solid.passableBy` holds, by its name, for whoever asks stopsGround on a Plunderer's behalf. Its
 * asker hands it ONLY for a Plunderer whose escape clock has run out (gold_runner_escape_s,
 * ENEMIES-behaviours.md l.488, "Do not escape before that clock expires"); until then he is asked as any
 * ground body and the gate stops him as it stops all. The clock is his owner's; the contract keeps none.
 */
export const GATE_PASSER = 'plunderer' as const satisfies NonNullable<Solid['passableBy']>;

/**
 * True when the solid stops a ground body. `passer` is the one word `Solid.passableBy` may hold: a body that
 * is it passes a solid that names it (BALANCE-feel.md l.307, the escaping Plunderer at its gate), and every
 * other solid stops it as it stops all. A barrier's `passing` (a body that stood in it at the raise) is its
 * reader's, as before.
 */
export function stopsGround(solid: Solid, passer?: Solid['passableBy']): boolean {
  if (!SOLID_STOPS[solid.class].ground) return false;
  return solid.passableBy === undefined || solid.passableBy !== passer;
}

/** True when the solid stops a body that flies (BALANCE-feel.md l.332): a map's wall, and no prop or pillar. */
export function stopsFlier(solid: Solid): boolean {
  return SOLID_STOPS[solid.class].fliers;
}

/**
 * True when an enemy's shot ends at the solid: its class's row, or a barrier that says so itself. What the
 * three readers of the enemies asked by hand (`class === 'wall'`, or a barrier whose stopsShots is true).
 */
export function stopsShot(solid: Solid): boolean {
  return SOLID_STOPS[solid.class].shots || (solid.class === 'barrier' && (solid as Barrier).stopsShots === true);
}

/**
 * True when a thing of the player's weapon that flies or is laid along the floor stops at the solid (T53,
 * the lead's ruling of Dec 6, 2026, 9:58 AM MT): its class's row, or a barrier that stops shots by its own
 * word. What it does there (ends, turns back, is laid at the face) is its weapon's own.
 */
export function stopsWeapon(solid: Solid): boolean {
  return SOLID_STOPS[solid.class].weapons || (solid.class === 'barrier' && (solid as Barrier).stopsShots === true);
}

/** True when a mark that carries `Hazard.clip` is cut at the solid: a map's wall, and a gate as the wall. */
export function clipsMark(solid: Solid): boolean {
  return SOLID_STOPS[solid.class].clips;
}

/**
 * The solids of a list that stop a flier, in their order: what a body that flies is held by (the same
 * moveRound, pushOut and firstHit as a ground body's, over this list in place of none). The list itself
 * comes back when every solid of it does, so a walled level with no prop in the window makes nothing.
 */
export function fliersSolids(solids: readonly Solid[]): readonly Solid[] {
  let kept = 0;
  for (let i = 0; i < solids.length; i++) if (stopsFlier(solids[i]!)) kept++;
  return kept === solids.length ? solids : solids.filter(stopsFlier);
}

/** A circle solid's shape. */
export function solidCircle(x: number, y: number, r: number): SolidShape {
  return { kind: 'circle', x, y, r };
}

/**
 * A capsule solid's shape from the plan's two sizes (l.318, "2.60 L long x 1.00 L deep").
 * PICK (l.318 gives a capsule by its length and its depth and does not say whether the round ends lie
 * inside the length): `length` is the whole length, the round ends included, so the spine's half-length is
 * (length - depth) / 2 and the radius depth / 2. To undo: change this one function.
 * `angle` is the spine's direction in radians, atan2(y, x) on the state's ground.
 */
export function solidCapsule(x: number, y: number, length: number, depth: number, angle: number): SolidShape {
  if (!(depth > 0) || !(length >= depth)) throw new Error(`A capsule of length ${length} and depth ${depth} is no capsule`);
  const half = (length - depth) / 2;
  return { kind: 'capsule', x, y, hx: half * cos(angle), hy: half * sin(angle), r: depth / 2 };
}

/**
 * A centre nearer to a spine than this, in L, is on it: what is left of its distance is the rounding's and
 * points nowhere. A bound of the arithmetic, far under any size of the game; no setting.
 */
const ON_SPINE = 1e-9;

/** The unit vector from the spine out to (x, y), and how far (x, y) is from the spine. */
function outFrom(shape: SolidShape, x: number, y: number): { nx: number; ny: number; d: number } {
  let dx = x - shape.x;
  let dy = y - shape.y;
  if (shape.kind === 'capsule') {
    const hh = shape.hx * shape.hx + shape.hy * shape.hy;
    if (hh > 0) {
      // The nearest point of the spine: the centre plus t times (hx, hy), t held between -1 and 1.
      const along = (dx * shape.hx + dy * shape.hy) / hh;
      const t = along < -1 ? -1 : along > 1 ? 1 : along;
      dx -= shape.hx * t;
      dy -= shape.hy * t;
    }
  }
  const d = hypot(dx, dy);
  if (d > ON_SPINE) return { nx: dx / d, ny: dy / d, d };
  // A point on the spine itself has no way out of its own: it goes square to the spine, to the side
  // (-hy, hx); from a circle's centre along +y. A tie-break, the same on every machine.
  const half = shape.kind === 'capsule' ? hypot(shape.hx, shape.hy) : 0;
  if (shape.kind === 'capsule' && half > 0) return { nx: (0 - shape.hy) / half, ny: shape.hx / half, d: 0 };
  return { nx: 0, ny: 1, d: 0 };
}

/**
 * How far (x, y) is from the spine: outFrom's `d` and nothing more, by the same sums in the same order, so
 * the two agree to the last bit. It makes no object: the ways round ask it for every solid of the window at
 * every step, and nearly every answer is "far".
 */
function fromSpine(shape: SolidShape, x: number, y: number): number {
  let dx = x - shape.x;
  let dy = y - shape.y;
  if (shape.kind === 'capsule') {
    const hh = shape.hx * shape.hx + shape.hy * shape.hy;
    if (hh > 0) {
      const along = (dx * shape.hx + dy * shape.hy) / hh;
      const t = along < -1 ? -1 : along > 1 ? 1 : along;
      dx -= shape.hx * t;
      dy -= shape.hy * t;
    }
  }
  const d = hypot(dx, dy);
  return d > ON_SPINE ? d : 0;
}

/**
 * The distance from a circle to a solid: from the edge of a circle of radius `r` at (x, y) to the solid's
 * edge, in L. Zero when they touch, under zero by the depth when they overlap. With `r` 0: a point.
 */
export function solidGap(shape: SolidShape, x: number, y: number, r = 0): number {
  return fromSpine(shape, x, y) - shape.r - r;
}

/**
 * Contract 3 (S1; types.ts, Barrier, "a body or the knight that overlaps it at the raise passes it until he
 * is once clear of it"): true where a circle of radius `r` at (x, y) lies IN the solid: over it by more
 * than the rounding of the sums that put a body on an edge (the machine's own step of a number, on the
 * size of the places summed). A body that rests on the edge to the last digit does not lie in it.
 * THE MEASURE WAS THE FIELD'S FIRST (src/sim/field/barriers.ts, `within`, with its fault and its pick: a
 * knight held against the round end of a row rested on its edge but for the last digit, was noted as
 * passing a second row raised there and rode through its tip); it stands here so that the contract's stub
 * field notes who passes by the same measure and no helper of a test keeps a looser copy of it (THE READ,
 * F2; tests/sim/integration/stub-beside-real.test.ts holds the stub beside the real field). The field's
 * `within` reads this one and keeps no copy of the sum (tests/sim/field/barrier-one-measure.test.ts).
 */
export function liesInSolid(shape: SolidShape, x: number, y: number, r = 0): boolean {
  const size = Math.abs(x) + Math.abs(y) + shape.r + r;
  return solidGap(shape, x, y, r) < -(Number.EPSILON * (1 + size) * (1 + size));
}

/** The unit vector that points from the solid out to (x, y): the way a body there is pushed out. */
export function solidNormal(shape: SolidShape, x: number, y: number): Vec {
  const o = outFrom(shape, x, y);
  return { x: o.nx, y: o.ny };
}

/**
 * The push-out: where a circle of radius `r` at (x, y) stands once it is clear of the solid by `clear` L (0:
 * it touches). The place itself when it is clear already. It moves straight out from the solid, by the
 * shortest way.
 */
export function pushOut(shape: SolidShape, x: number, y: number, r: number, clear = 0): Vec {
  const short = clear - (fromSpine(shape, x, y) - shape.r - r);
  if (!(short > 0)) return { x, y };
  const o = outFrom(shape, x, y);
  return { x: x + o.nx * short, y: y + o.ny * short };
}

/**
 * The push-out and the way out in one (B's frame of Dec 2, 2026, 10:06 PM MT): for a circle of radius `r` at
 * (x, y) that touches the solid or lies in it, the place it is put back to and the unit vector out of the
 * solid there; null when it is clear of it. The knight takes the part of his velocity along the edge from
 * the vector (l.330), in the hit grace too.
 */
export function solidTouch(shape: SolidShape, x: number, y: number, r: number): { x: number; y: number; nx: number; ny: number } | null {
  const short = 0 - (fromSpine(shape, x, y) - shape.r - r);
  if (!(short >= 0)) return null;
  const o = outFrom(shape, x, y);
  return { x: x + o.nx * short, y: y + o.ny * short, nx: o.nx, ny: o.ny };
}

/**
 * The tangent slide past one solid (l.330): the step a circle of radius `r` at (x, y) really takes when it
 * wants the step (dx, dy). When the step's end is clear it is the step. When the end lies in the solid the
 * part of the step that goes into the solid is taken off and the whole part along the solid's edge is kept:
 * the end is pushed straight out, so the body glides round and loses none of its speed along the edge.
 * For a step no longer than the solid is thick; a longer move (a push, a charge) asks firstHit first.
 */
export function slideStep(shape: SolidShape, x: number, y: number, r: number, dx: number, dy: number): Vec {
  const short = 0 - (fromSpine(shape, x + dx, y + dy) - shape.r - r);
  // A clear end gives the step back bit for bit, so a body that meets nothing moves as it did without solids.
  if (!(short > 0)) return { x: dx, y: dy };
  const o = outFrom(shape, x + dx, y + dy);
  return { x: dx + o.nx * short, y: dy + o.ny * short };
}

/**
 * The whole step of a ground body among the solids: where a circle of radius `r` at (x, y) stands after the
 * step (dx, dy), slid past every solid it would enter, in the list's order (id order). One pass: by
 * prop_min_gap_L no body of the game reaches two solids at once.
 */
export function moveRound(solids: readonly Solid[], x: number, y: number, r: number, dx: number, dy: number): Vec {
  let at: Vec = { x: x + dx, y: y + dy };
  for (let i = 0; i < solids.length; i++) {
    const shape = solids[i]!.shape;
    // pushOut's own test, asked first: a solid the body is clear of leaves the place as it is.
    if (!(0 - (fromSpine(shape, at.x, at.y) - shape.r - r) > 0)) continue;
    at = pushOut(shape, at.x, at.y, r);
  }
  return at;
}

/** Is this place free for a circle of radius `r`: clear of every solid by `clear` L or more (0: it may touch). */
export function placeFree(solids: readonly Solid[], x: number, y: number, r: number, clear = 0): boolean {
  for (const solid of solids) if (solidGap(solid.shape, x, y, r) < clear) return false;
  return true;
}

/** The solid nearest to a circle of radius `r` at (x, y) and its gap; null when the list is empty. On a tie the first in the list. */
export function nearestSolid(solids: readonly Solid[], x: number, y: number, r = 0): { solid: Solid; gap: number } | null {
  let best: { solid: Solid; gap: number } | null = null;
  for (const solid of solids) {
    const gap = solidGap(solid.shape, x, y, r);
    if (best === null || gap < best.gap) best = { solid, gap };
  }
  return best;
}

/** Where a path first meets a solid. */
export interface SolidHit {
  solid: Solid;
  /** The share of the path gone when it meets the solid, 0 to 1 (0: it starts inside). */
  t: number;
  /** Where the circle's centre is then. */
  x: number;
  y: number;
  /** The unit vector out of the solid there. */
  nx: number;
  ny: number;
}

/** The share of the path p + t d (t from 0 to 1) at which it enters the circle of radius R about (cx, cy); -1 when it does not. */
function enterCircle(px: number, py: number, dx: number, dy: number, cx: number, cy: number, R: number): number {
  const ox = px - cx;
  const oy = py - cy;
  const a = dx * dx + dy * dy;
  const b = ox * dx + oy * dy;
  const c = ox * ox + oy * oy - R * R;
  // Going away or along the edge, or no path at all: no entry.
  if (!(a > 0) || !(b < 0)) return -1;
  const disc = b * b - a * c;
  if (!(disc > 0)) return -1;
  const t = (-b - Math.sqrt(disc)) / a;
  return t >= 0 && t <= 1 ? t : -1;
}

/** The same for the box of half-sides (hx, hy) about the origin; -1 when it does not enter. */
function enterBox(px: number, py: number, dx: number, dy: number, hx: number, hy: number): number {
  let enter = 0;
  let leave = 1;
  // The first axis, then the second: the same sums for each, written out so that no list is made.
  if (dx === 0) {
    if (px <= -hx || px >= hx) return -1;
  } else {
    const t0 = (-hx - px) / dx;
    const t1 = (hx - px) / dx;
    const lo = t0 < t1 ? t0 : t1;
    const hi = t0 < t1 ? t1 : t0;
    if (lo > enter) enter = lo;
    if (hi < leave) leave = hi;
  }
  if (dy === 0) {
    if (py <= -hy || py >= hy) return -1;
  } else {
    const t0 = (-hy - py) / dy;
    const t1 = (hy - py) / dy;
    const lo = t0 < t1 ? t0 : t1;
    const hi = t0 < t1 ? t1 : t0;
    if (lo > enter) enter = lo;
    if (hi < leave) leave = hi;
  }
  return enter < leave ? enter : -1;
}

/** The share of the path at which a circle of radius `r` first meets one solid; -1 when it does not. */
function enterShape(shape: SolidShape, x0: number, y0: number, x1: number, y1: number, r: number): number {
  const R = shape.r + r;
  if (fromSpine(shape, x0, y0) < R) return 0;
  if (shape.kind !== 'capsule') return enterCircle(x0, y0, x1 - x0, y1 - y0, shape.x, shape.y, R);
  const half = hypot(shape.hx, shape.hy);
  if (!(half > 0)) return enterCircle(x0, y0, x1 - x0, y1 - y0, shape.x, shape.y, R);
  const ux = shape.hx / half;
  const uy = shape.hy / half;
  // In the solid's own frame: the spine lies along the first axis, from -half to +half.
  const px = (x0 - shape.x) * ux + (y0 - shape.y) * uy;
  const py = (y0 - shape.y) * ux - (x0 - shape.x) * uy;
  const dx = (x1 - x0) * ux + (y1 - y0) * uy;
  const dy = (y1 - y0) * ux - (x1 - x0) * uy;
  // The thickened spine is two round ends and the box between them; the first entry into any is the first
  // entry into the whole.
  let first = enterCircle(px, py, dx, dy, half, 0, R);
  const far = enterCircle(px, py, dx, dy, 0 - half, 0, R);
  if (far >= 0 && (first < 0 || far < first)) first = far;
  const box = enterBox(px, py, dx, dy, half, R);
  if (box >= 0 && (first < 0 || box < first)) first = box;
  return first;
}

/**
 * The first hit of a segment: where a circle of radius `r` (0: a point, a feeler ray of l.331) that goes
 * straight from (x0, y0) to (x1, y1) first meets a solid; null when the way is clear. A path that starts
 * inside a solid meets it at once (t 0); one that passes clear of an edge, or starts clear and goes away,
 * does not meet it. A path that runs exactly along an edge is at the mercy of the rounding: who needs a
 * margin asks with it in `r`. On a tie the first in the list.
 */
export function firstHit(solids: readonly Solid[], x0: number, y0: number, x1: number, y1: number, r = 0): SolidHit | null {
  let best: Solid | null = null;
  let bestT = -1;
  for (let i = 0; i < solids.length; i++) {
    const solid = solids[i]!;
    const t = enterShape(solid.shape, x0, y0, x1, y1, r);
    if (t >= 0 && (best === null || t < bestT)) {
      best = solid;
      bestT = t;
    }
  }
  if (best === null) return null;
  const x = x0 + (x1 - x0) * bestT;
  const y = y0 + (y1 - y0) * bestT;
  const n = solidNormal(best.shape, x, y);
  return { solid: best, t: bestT, x, y, nx: n.x, ny: n.y };
}
