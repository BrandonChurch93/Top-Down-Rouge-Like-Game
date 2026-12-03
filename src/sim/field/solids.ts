// The solids of the Open Field (game-plan/BALANCE-feel.md l.310 to l.332): where they stand, the list near
// the view, the two calls of the other modules. Where a solid stands is a pure function of the run's seed,
// the level and the place: no stream is drawn and nothing is kept between two calls.
//
// STAND-IN, until CONTRACT 2 is on main (A's draft of Dec 2, 2026, 10:05 PM MT, branch agent/contract-2):
// the part marked so below wears the draft's own names and readings (Solid, SolidShape, solidCircle,
// solidCapsule, solidTouch, solidGap, solidsOf, FieldModule.solidsWindow, solidsNear, freePlace), so that
// the change is the import alone.
import type { Ctx, FieldModule, State, Vec } from '../contract/index';
import { cos, hypot, sin, PI } from '../../core/math';
import { hashString, hashUnit } from '../../core/rng';
import { planTable } from '../../data/index';
import type { SettingName } from '../../data/index';

// ---------------------------------------------------------------------------------------------------
// STAND-IN for src/sim/contract/solids.ts and the contract's types

export type SolidClass = 'small' | 'medium' | 'long';

/**
 * A circle, or a capsule by its middle line: (x, y) the centre, (hx, hy) from the centre to one end of the
 * spine, r the half depth. No reader works an angle.
 */
export type SolidShape =
  | { kind: 'circle'; x: number; y: number; r: number }
  | { kind: 'capsule'; x: number; y: number; hx: number; hy: number; r: number };

export interface Solid {
  id: number;
  class: SolidClass;
  shape: SolidShape;
}

export function solidCircle(x: number, y: number, r: number): SolidShape {
  return { kind: 'circle', x, y, r };
}

/**
 * PICK (BALANCE-feel.md l.318 gives the Long solid as "`2.60 L` long x `1.00 L` deep" and its shape as a
 * capsule; it does not say whether the round ends are in the length): they are. The spine is the length
 * less the depth, and the half depth is the radius, so the whole shape is `length` long and `depth` deep.
 */
export function solidCapsule(x: number, y: number, length: number, depth: number, angle: number): SolidShape {
  const half = Math.max(0, (length - depth) / 2);
  return { kind: 'capsule', x, y, hx: cos(angle) * half, hy: sin(angle) * half, r: depth / 2 };
}

/** The point of the shape's middle (a circle's centre, a capsule's spine) nearest to (x, y). */
function spinePoint(shape: SolidShape, x: number, y: number): Vec {
  if (shape.kind === 'circle') return { x: shape.x, y: shape.y };
  const lenSq = shape.hx * shape.hx + shape.hy * shape.hy;
  if (lenSq === 0) return { x: shape.x, y: shape.y };
  const along = ((x - shape.x) * shape.hx + (y - shape.y) * shape.hy) / lenSq;
  const t = Math.max(-1, Math.min(1, along));
  return { x: shape.x + shape.hx * t, y: shape.y + shape.hy * t };
}

/** The clear ground between the shape's edge and a circle of radius r at (x, y); under zero they overlap. */
export function solidGap(shape: SolidShape, x: number, y: number, r: number): number {
  const q = spinePoint(shape, x, y);
  return hypot(x - q.x, y - q.y) - shape.r - r;
}

/**
 * Where a circle of radius r at (x, y) that overlaps the shape must go: the way straight out (x, y: the
 * move; nx, ny: the unit normal off the shape), or null when the two are clear of each other. On the
 * spine itself there is no way out by the place: the normal is square to the spine (a circle: along y).
 */
export function solidTouch(shape: SolidShape, x: number, y: number, r: number): { x: number; y: number; nx: number; ny: number } | null {
  const q = spinePoint(shape, x, y);
  const dx = x - q.x;
  const dy = y - q.y;
  const reach = shape.r + r;
  const dSq = dx * dx + dy * dy;
  if (dSq >= reach * reach) return null;
  const d = Math.sqrt(dSq);
  let nx: number;
  let ny: number;
  if (d > 0) {
    nx = dx / d;
    ny = dy / d;
  } else {
    const len = shape.kind === 'capsule' ? hypot(shape.hx, shape.hy) : 0;
    nx = len > 0 && shape.kind === 'capsule' ? -shape.hy / len : 0;
    ny = len > 0 && shape.kind === 'capsule' ? shape.hx / len : 1;
  }
  return { x: nx * (reach - d), y: ny * (reach - d), nx, ny };
}

/** What CONTRACT 2 adds to the field module. Optional there, as every new call of a revision. */
export interface SolidsPart {
  /** Make state.field.solids again for the view as it stands. */
  solidsWindow(state: State, ctx: Ctx): void;
  /** Every solid whose edge is within `reach` of `pos`, in id order. Reads no list: the same on every tick. */
  solidsNear(state: State, ctx: Ctx, pos: Vec, reach: number): Solid[];
  /** The place nearest to `pos` where a thing of that radius is free of every solid by the knight's way. */
  freePlace(state: State, ctx: Ctx, pos: Vec, radius: number): Vec;
}

/** The field module as another module reads it until the contract holds the three calls. */
export type FieldWithSolids = FieldModule & Partial<SolidsPart>;

/** state.field.solids: the solids near the view, in id order. Never read bare. */
export function solidsOf(state: State): Solid[] {
  return (state.field as { solids?: Solid[] }).solids ?? [];
}

function writeSolids(state: State, list: Solid[]): void {
  (state.field as { solids?: Solid[] }).solids = list;
}

// ---------------------------------------------------------------------------------------------------
// The plan's rows

const CLASSES: readonly SolidClass[] = ['small', 'medium', 'long'];

const DENSITY: SettingName = 'prop_density_per_100L2';

/** The ground the density is counted over, in L^2: the number in the setting's own name. */
const DENSITY_GROUND_L2 = Number(/_per_(\d+)L2$/.exec(DENSITY)?.[1]);

/** The plan's word for the map shape that holds these solids (GAME-PLAN-systems.md l.437; BALANCE-feel.md l.303). */
export const OPEN_FIELD = 'Open Field';

/** The map shape of each level of a land, by the level's number (GAME-PLAN-systems.md l.437 to l.449). */
const MAP_SHAPE: ReadonlyMap<number, string> = (() => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'));
  if (!table) throw new Error('the plan has no table of the map shapes (GAME-PLAN-systems.md, How the ten levels differ)');
  const level = table.header.indexOf('Level');
  const shape = table.header.indexOf('Map shape');
  return new Map(table.rows.map((row) => [Number(row[level]), row[shape] as string]));
})();

/** The map shape of the run's level, in the plan's words. */
export function mapShape(state: State): string {
  const shape = MAP_SHAPE.get(state.meta.level.level);
  if (shape === undefined) throw new Error(`the plan gives level ${state.meta.level.level} no map shape`);
  return shape;
}

/**
 * The Long solid's length and depth, in L (BALANCE-feel.md l.318, "`2.60 L` long x `1.00 L` deep"), read from
 * the plan's own row: no setting holds them on main. OWED: proseNumber('prop_long_length_L') and
 * proseNumber('prop_long_depth_L') of the data views (DV11) once they are on main.
 */
const LONG: { length: number; depth: number } = (() => {
  const table = planTable('BALANCE-feel').tables.find((t) => t.header[0] === 'Prop class');
  const row = table?.rows.find((r) => r[0] === 'Long solid');
  const cell = row?.[table?.header.indexOf('Start size (L)') ?? -1] ?? '';
  const length = /`([0-9.]+) L` long/.exec(cell)?.[1];
  const depth = /`([0-9.]+) L` deep/.exec(cell)?.[1];
  if (length === undefined || depth === undefined) throw new Error('the plan gives the Long solid no size (BALANCE-feel.md l.318)');
  return { length: Number(length), depth: Number(depth) };
})();

export function longSize(): { length: number; depth: number } {
  return { length: LONG.length, depth: LONG.depth };
}

/** How far a solid of a class reaches from its centre at the most. */
function reachOf(ctx: Ctx, cls: SolidClass): number {
  if (cls === 'small') return ctx.data.number('prop_small_radius_L');
  if (cls === 'medium') return ctx.data.number('prop_medium_radius_L');
  return LONG.length / 2;
}

// ---------------------------------------------------------------------------------------------------
// Where they stand

/**
 * The side of a cell, in L: one solid stands in each cell of 100 / prop_density_per_100L2 L^2, which is the
 * plan's density (BALANCE-feel.md l.323). The start (0, 0) is the middle of cell (0, 0).
 */
export function cellSide(ctx: Ctx): number {
  return Math.sqrt(DENSITY_GROUND_L2 / ctx.data.number(DENSITY));
}

/** The cell that holds a coordinate. */
function cellOf(side: number, v: number): number {
  return Math.round(v / side);
}

/** One whole number for a cell, never the same for two cells: both indexes folded to 0, 1, 2 ... and paired. */
export function cellId(i: number, j: number): number {
  const a = i >= 0 ? 2 * i : -2 * i - 1;
  const b = j >= 0 ? 2 * j : -2 * j - 1;
  return ((a + b) * (a + b + 1)) / 2 + b;
}

const DRAW = {
  class: hashString('field.solids/class'),
  x: hashString('field.solids/x'),
  y: hashString('field.solids/y'),
  angle: hashString('field.solids/angle'),
} as const;

/** The seed of the level's solids: the run's seed and the level. */
function groundSeed(state: State): number {
  return hashString(`${state.meta.seed}/field.solids/${state.meta.level.land}.${state.meta.level.level}`);
}

/**
 * The solid of one cell, or null where the cell holds none.
 *  - Its class: PICK 44 (the plan gives the three classes and their sizes, BALANCE-feel.md l.316 to l.318,
 *    and no share of each: l.310 to l.332, l.544 to l.547, l.305; GAME-PLAN-systems.md l.131, l.473): one
 *    of the three by the cell's hash, each as likely as the others. How often each class is met is a lever
 *    for Brandon when the props are painted (the manager's word of Dec 2, 2026, 10:43 PM MT).
 *  - Its place: hashed in the cell's middle part, which is the cell less half of prop_min_gap_L and the
 *    solid's own reach on every side. So the edges of two solids are never nearer than prop_min_gap_L
 *    (l.324), whatever their classes and angles: held by where they stand, not by a second pass.
 *  - A Long solid's angle: hashed over the half turn (a capsule is the same turned half round).
 *  - None whose edge is within prop_start_clear_L of the start (l.325). The start is (0, 0) (SYS l.92; the
 *    rider's init), the middle of cell (0, 0).
 */
function solidOfCell(ctx: Ctx, seed: number, side: number, i: number, j: number): Solid | null {
  const cls = CLASSES[Math.floor(hashUnit(seed, i, j, DRAW.class) * CLASSES.length)] as SolidClass;
  const room = Math.max(0, side / 2 - ctx.data.number('prop_min_gap_L') / 2 - reachOf(ctx, cls));
  const x = i * side + (2 * hashUnit(seed, i, j, DRAW.x) - 1) * room;
  const y = j * side + (2 * hashUnit(seed, i, j, DRAW.y) - 1) * room;
  const shape = cls === 'long'
    ? solidCapsule(x, y, LONG.length, LONG.depth, hashUnit(seed, i, j, DRAW.angle) * PI)
    : solidCircle(x, y, reachOf(ctx, cls));
  if (solidGap(shape, 0, 0, 0) < ctx.data.number('prop_start_clear_L')) return null;
  return { id: cellId(i, j), class: cls, shape };
}

/** Every solid of the cells that the rectangle touches, in id order. A solid never leaves its own cell. */
function solidsOfCells(state: State, ctx: Ctx, x0: number, y0: number, x1: number, y1: number): Solid[] {
  if (mapShape(state) !== OPEN_FIELD) return [];
  const side = cellSide(ctx);
  const seed = groundSeed(state);
  const out: Solid[] = [];
  const i1 = cellOf(side, x1);
  const j1 = cellOf(side, y1);
  for (let j = cellOf(side, y0); j <= j1; j++) {
    for (let i = cellOf(side, x0); i <= i1; i++) {
      const s = solidOfCell(ctx, seed, side, i, j);
      if (s) out.push(s);
    }
  }
  return out.sort((a, b) => a.id - b.id);
}

/**
 * Every solid whose edge is within `reach` of `pos`, in id order (GAME-PLAN: l.326, the solids stop ground
 * bodies only). OWED with the first walled level: the Walled Courtyard's eight pillars (l.305) and the
 * Bridge's solids near its rails (l.323); on those shapes this gives none.
 */
export function solidsNear(state: State, ctx: Ctx, pos: Vec, reach: number): Solid[] {
  return solidsOfCells(state, ctx, pos.x - reach, pos.y - reach, pos.x + reach, pos.y + reach)
    .filter((s) => solidGap(s.shape, pos.x, pos.y, 0) <= reach);
}

/**
 * state.field.solids: the solids of every cell within one cell's side of the rectangle shown, in id order.
 * That is more than the contract promises its readers (despawn_far_margin_L off the rectangle). The list is
 * made from the place alone, so a ring that forms takes none away (l.326).
 */
export function solidsWindow(state: State, ctx: Ctx): void {
  const v = state.view;
  const far = cellSide(ctx);
  writeSolids(state, solidsOfCells(state, ctx, v.x - v.w / 2 - far, v.y - v.h / 2 - far, v.x + v.w / 2 + far, v.y + v.h / 2 + far));
}

/**
 * The knight's way round a thing: PICK 45 (the lead's frame, "free of solids by his radius and pad"; the
 * pad of BALANCE-feel.md l.191, `ClearancePad = 0.15 L`, has no setting): half of way_out_clear_L, "the
 * least width between two solids" he is promised to pass (l.191), which is no less than his radius and pad.
 * It is added to the radius the caller hands and nothing caps the sum, so a thing's edge stands off every
 * solid's edge by the whole of it, whatever the thing's size. What is placed by it today: by the field, a
 * gem, a coin and a pickup (marks, of no radius) and a breakable (its own radius); by another module,
 * nothing yet. No giant, boss or lord is placed by it today. A caller that places a body hands the body's
 * own radius (a giant's and a boss's enemy_giant_body_radius_L and enemy_boss_body_radius_L, a lord's
 * enemy_lord_body_radius_L: BALANCE-feel.md l.497 to l.501), and the place then keeps that radius and
 * this way, which is more than the pad, from every solid: no body is born in a solid
 * (ENEMIES-behaviours.md l.29, "Skip blocked or unsafe points"; the manager's word of Dec 2, 2026,
 * 10:43 PM MT). A body handed as a mark, with no radius, keeps this way only, which leaves the pad to
 * every body up to the elite's (enemy_elite_body_radius_L) and to none wider.
 */
export function wayClear(ctx: Ctx): number {
  return ctx.data.number('way_out_clear_L') / 2;
}

/**
 * The place nearest to `pos` where a thing of that radius is free of every solid: its edge stands off the
 * solid's edge by wayClear, so the knight can ride to it and round it. A place that is free already comes
 * back as it is. Two solids are prop_min_gap_L apart, more than twice the radius and the clear of the widest
 * thing there is to place (a lord's body), so the way out of one never ends in another; the loop below holds
 * it all the same.
 */
export function freePlace(state: State, ctx: Ctx, pos: Vec, radius: number): Vec {
  const clear = wayClear(ctx);
  const out = { x: pos.x, y: pos.y };
  const near = solidsNear(state, ctx, pos, radius + clear);
  for (let pass = 0; pass <= near.length; pass++) {
    let moved = false;
    for (const s of near) {
      const t = solidTouch(s.shape, out.x, out.y, radius + clear);
      if (!t) continue;
      out.x += t.x;
      out.y += t.y;
      moved = true;
    }
    if (!moved) break;
  }
  return out;
}

/** How far along a unit way from (px, py) the disc of radius `rho` about (qx, qy) ends; null where the way misses it. */
function discEnd(px: number, py: number, wx: number, wy: number, qx: number, qy: number, rho: number): number | null {
  const along = (qx - px) * wx + (qy - py) * wy;
  const offSq = (qx - px) * (qx - px) + (qy - py) * (qy - py) - along * along;
  return offSq > rho * rho ? null : along + Math.sqrt(Math.max(0, rho * rho - offSq));
}

/**
 * How far along a unit way (wx, wy) from (px, py) the shape grown by `rho` ends. A grown capsule is its two
 * end discs and the box between them; it bulges nowhere inward, so from a place inside it the way leaves it
 * once, where the last of the three ends. Null where the way misses the shape.
 */
function shapeEnd(shape: SolidShape, rho: number, px: number, py: number, wx: number, wy: number): number | null {
  if (shape.kind === 'circle') return discEnd(px, py, wx, wy, shape.x, shape.y, rho);
  const len = hypot(shape.hx, shape.hy);
  if (len === 0) return discEnd(px, py, wx, wy, shape.x, shape.y, rho);
  let end: number | null = null;
  const take = (t: number | null): void => {
    if (t !== null && (end === null || t > end)) end = t;
  };
  take(discEnd(px, py, wx, wy, shape.x + shape.hx, shape.y + shape.hy, rho));
  take(discEnd(px, py, wx, wy, shape.x - shape.hx, shape.y - shape.hy, rho));
  // The box, in the spine's own frame: along it by its half length, across it by rho.
  const ux = shape.hx / len;
  const uy = shape.hy / len;
  let from = -Infinity;
  let to = Infinity;
  let hit = true;
  for (const [at, way, most] of [
    [(px - shape.x) * ux + (py - shape.y) * uy, wx * ux + wy * uy, len],
    [(px - shape.x) * -uy + (py - shape.y) * ux, wx * -uy + wy * ux, rho],
  ] as const) {
    if (way === 0) {
      if (Math.abs(at) > most) hit = false;
      continue;
    }
    const a = (-most - at) / way;
    const b = (most - at) / way;
    from = Math.max(from, Math.min(a, b));
    to = Math.min(to, Math.max(a, b));
  }
  if (hit && from <= to) take(to);
  return end;
}

/**
 * The first place from `pos` along the unit way (wx, wy), never back, where a thing of that radius is free
 * of every solid by the knight's way: for a thing that must not come nearer the view than it was laid (a
 * breakable prop, BALANCE-feel.md l.404). A place that is free already comes back as it is.
 */
export function freePlaceAlong(state: State, ctx: Ctx, pos: Vec, radius: number, wx: number, wy: number): Vec {
  const rho = radius + wayClear(ctx);
  const out = { x: pos.x, y: pos.y };
  const far = cellSide(ctx);
  // Every solid the way can meet before it is past the first: those of the cells about the place.
  const near = solidsNear(state, ctx, pos, rho + far);
  for (let pass = 0; pass <= near.length; pass++) {
    let moved = false;
    for (const s of near) {
      if (solidGap(s.shape, out.x, out.y, rho) >= 0) continue;
      const end = shapeEnd(s.shape, s.shape.r + rho, out.x, out.y, wx, wy);
      if (end === null || !(end > 0)) continue;
      out.x += wx * end;
      out.y += wy * end;
      moved = true;
    }
    if (!moved) break;
  }
  return out;
}
