// The walled maps (game-plan/BALANCE-feel.md l.302 to l.307, LR71, LR91; GAME-PLAN-systems.md l.437 to
// l.451): the Walled Courtyard's square and the Bridge's corridor, their walls and their gates, as pure
// functions of the level and the data. Nothing is kept and no stream is drawn.
//
// The contract carries no wall yet (asked as L1 of CONTRACT 3, Dec 3, 2026, 12:32 AM MT: a place for the
// bounds in the state, and the classes wall, pillar and gate). Until it does, the field's object carries
// two calls of its own, walls and gates, which the rider reads as it reads solidsNear, and every other
// module reads nothing: the enemies are not held by the walls yet.
//
// The Courtyard's eight pillars (l.305) are solids of the field: solids.ts, courtyardSolids.
//
// Which way y grows (src/sim/contract/README.md, "Which way y grows"; ground.ts): the plan's y grows north,
// the state's y grows down the screen, and every point the plan gives in L goes through planPoint. So the
// gate G1 North stands at (0, -18) in the state, at the top of the screen.
import { planPoint } from '../contract/index';
import type { Bounds, Ctx, State, Vec } from '../contract/index';
import type { SettingName } from '../../data/index';
import { planTable } from '../../data/index';

/** The plan's word for the map shape with no wall, which holds the hashed solids (GAME-PLAN-systems.md l.437; BALANCE-feel.md l.303). */
export const OPEN_FIELD = 'Open Field';

/** The map shape of each level of a land, by the level's number (GAME-PLAN-systems.md l.437 to l.449). */
const MAP_SHAPE: ReadonlyMap<number, string> = (() => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'));
  if (!table) throw new Error('the plan has no table of the map shapes (GAME-PLAN-systems.md, How the ten levels differ)');
  const level = table.header.indexOf('Level');
  const shape = table.header.indexOf('Map shape');
  return new Map(table.rows.map((row) => [Number(row[level]), row[shape] as string]));
})();

/** The map shape of a level by its number in its land, in the plan's words: the same in every land. */
export function shapeOfLevel(level: number): string {
  const shape = MAP_SHAPE.get(level);
  if (shape === undefined) throw new Error(`the plan gives level ${level} no map shape`);
  return shape;
}

/** The map shape of the run's level, in the plan's words. */
export function mapShape(state: State): string {
  return shapeOfLevel(state.meta.level.level);
}

/**
 * True where a level's map has a wall, by the level's number in its land alone: every shape but the Open
 * Field. For a reader that builds no field (the lead's word of Dec 4, 2026, 12:18 AM MT: the enemies' own
 * read of the walled levels is held equal to this). The same answer as `boundsOf(state, ctx) !== null`
 * (tests/sim/field/map-walls.test.ts holds the two equal on every level of every land).
 */
export function walledLevel(level: number): boolean {
  return shapeOfLevel(level) !== OPEN_FIELD;
}

/** The plan's words for the two walled shapes (GAME-PLAN-systems.md l.437 to l.449; BALANCE-feel.md l.303). */
export const WALLED_COURTYARD = 'Walled Courtyard';
export const BRIDGE = 'Bridge';

/**
 * The walls of a map about the start (0, 0), by the clear ground inside them: how far it reaches from the
 * start each way along x and along y. Null along a way that has no wall (the Bridge is "endless along X").
 */
export interface Walls {
  halfX: number | null;
  halfY: number | null;
}

/**
 * The walls of the run's level, or null on an Open Field ("no edge in any direction", SYS l.451).
 *  - Walled Courtyard: "closed square of clear interior width courtyard_size_L ... with interior walls at
 *    x = +/- 18.0 L and y = +/- 18.0 L around player start (0, 0)" (BALANCE-feel.md l.304).
 *  - Bridge: "endless along X, walled top and bottom at clear interior width bridge_width_L" (l.306).
 * A shape the plan adds is an error here until it is built.
 */
export function wallsOf(state: State, ctx: Ctx): Walls | null {
  const shape = mapShape(state);
  if (shape === OPEN_FIELD) return null;
  if (shape === WALLED_COURTYARD) {
    const half = ctx.data.number('courtyard_size_L') / 2;
    return { halfX: half, halfY: half };
  }
  if (shape === BRIDGE) return { halfX: null, halfY: ctx.data.number('bridge_width_L') / 2 };
  throw new Error(`the field knows no walls for the map shape "${shape}"`);
}

/**
 * Contract 3 (S3): the legal ground of the run's level by its walls' inner faces about the start (0, 0), as
 * the field writes it to state.field.bounds at init; null on an Open Field. A way with no wall is open
 * (null): the Bridge along x.
 */
export function boundsOf(state: State, ctx: Ctx): Bounds | null {
  const walls = wallsOf(state, ctx);
  if (walls === null) return null;
  return {
    x0: walls.halfX === null ? null : -walls.halfX, y0: walls.halfY === null ? null : -walls.halfY,
    x1: walls.halfX, y1: walls.halfY,
  };
}

/**
 * The clear ground between a circle's edge and the nearest wall, in L: zero where it touches a wall, under
 * zero by the depth where it is through one. Infinity where the map has no wall.
 */
export function wallGap(walls: Walls | null, x: number, y: number, r = 0): number {
  if (walls === null) return Infinity;
  const gx = walls.halfX === null ? Infinity : walls.halfX - r - Math.abs(x);
  const gy = walls.halfY === null ? Infinity : walls.halfY - r - Math.abs(y);
  return Math.min(gx, gy);
}

/**
 * A circle held inside the walls, its edge `clear` L off them at the least: the place nearest to (x, y)
 * that is so, and the unit ways the walls pushed it (nx along x, ny along y: -1, 0 or 1 each; in a corner
 * both). A place that is inside already comes back as it is, with no push. Each wall is straight, so the
 * push is square to it and the part of a step along it is whole (BALANCE-feel.md l.330, the tangent slide).
 * A thing wider than the ground between two walls is put on the middle line.
 */
export function heldIn(walls: Walls | null, x: number, y: number, r = 0, clear = 0): { x: number; y: number; nx: number; ny: number } {
  const out = { x, y, nx: 0, ny: 0 };
  if (walls === null) return out;
  if (walls.halfX !== null) {
    const most = Math.max(0, walls.halfX - r - clear);
    if (x > most) {
      out.x = most;
      out.nx = -1;
    } else if (x < -most) {
      out.x = -most;
      out.nx = 1;
    }
  }
  if (walls.halfY !== null) {
    const most = Math.max(0, walls.halfY - r - clear);
    if (y > most) {
      out.y = most;
      out.ny = -1;
    } else if (y < -most) {
      out.y = -most;
      out.ny = 1;
    }
  }
  return out;
}

/**
 * The parts of the border of a rectangle (its middle (cx, cy), its half sizes hw and hh) where a circle of
 * radius r lies whole inside the walls: its four sides, each cut to the walls' ground less the radius. A
 * side that lies outside the walls, or a ground narrower than the circle, gives none. In a fixed order:
 * the sides at -x, +x, -y, +y.
 */
export function borderInside(walls: Walls | null, cx: number, cy: number, hw: number, hh: number, r = 0): { x0: number; y0: number; x1: number; y1: number }[] {
  const mostX = walls === null || walls.halfX === null ? Infinity : walls.halfX - r;
  const mostY = walls === null || walls.halfY === null ? Infinity : walls.halfY - r;
  const out: { x0: number; y0: number; x1: number; y1: number }[] = [];
  if (mostX < 0 || mostY < 0) return out;
  const ya = Math.max(cy - hh, -mostY);
  const yb = Math.min(cy + hh, mostY);
  const xa = Math.max(cx - hw, -mostX);
  const xb = Math.min(cx + hw, mostX);
  for (const x of [cx - hw, cx + hw]) if (Math.abs(x) <= mostX && ya <= yb) out.push({ x0: x, y0: ya, x1: x, y1: yb });
  for (const y of [cy - hh, cy + hh]) if (Math.abs(y) <= mostY && xa <= xb) out.push({ x0: xa, y0: y, x1: xb, y1: y });
  return out;
}

/**
 * The point of those parts nearest to (x, y), or null where there is none. Of two as near, the one of the
 * part named first.
 */
export function nearestOnBorder(parts: readonly { x0: number; y0: number; x1: number; y1: number }[], x: number, y: number): Vec | null {
  let best: Vec | null = null;
  let bestSq = Infinity;
  for (const p of parts) {
    const qx = Math.min(Math.max(x, p.x0), p.x1);
    const qy = Math.min(Math.max(y, p.y0), p.y1);
    const sq = (qx - x) * (qx - x) + (qy - y) * (qy - y);
    if (sq < bestSq) {
      bestSq = sq;
      best = { x: qx, y: qy };
    }
  }
  return best;
}

/**
 * An escape gate of a walled map (BALANCE-feel.md l.307: "permanent NPC-only barred perimeter gates
 * (escape_gate_width_L = 2.0 L ...; solid to the knight and ordinary enemies, passable only by an escaping
 * Plunderer once its chase timer ends)"). Its middle lies on the wall's inner face; it runs along the wall,
 * half its width each way: along x where `along` is 'x' (a wall at y = +/- half), along y else.
 */
export interface Gate {
  id: string;
  x: number;
  y: number;
  along: 'x' | 'y';
  width: number;
}

/**
 * The Courtyard's gates in the plan's order: "IDs G1 North at (0, +18), G2 East at (+18, 0), G3 South at
 * (0, -18), G4 West at (-18, 0)" (l.307), each "centred on its four walls". The places here are the plan's
 * coordinates as written, in units of the walls' half side; each goes to the state through planPoint (the
 * contract's ground.ts), so North is the top of the screen and the gate keeps its ID.
 */
const COURTYARD_GATES: readonly { id: string; x: -1 | 0 | 1; y: -1 | 0 | 1 }[] = [
  { id: 'G1', x: 0, y: 1 },
  { id: 'G2', x: 1, y: 0 },
  { id: 'G3', x: 0, y: -1 },
  { id: 'G4', x: -1, y: 0 },
];

const GATE_COUNT: SettingName = 'courtyard_escape_gate_count';

/**
 * Where the middle of the Bridge's gate `k` stands along x: the north wall's at `k` whole spacings from the
 * start's x, the south wall's half a spacing on (the PICK of gatesOf, below). The one reading of it: the
 * gates and the joints of the parapets' stretches (solids.ts) both come from here.
 */
export function bridgeGateX(spacing: number, k: number, south: boolean): number {
  return south ? k * spacing + spacing / 2 : k * spacing;
}

/**
 * The gates of the run's level whose middle lies within x0 to x1 along x, in a fixed order: the
 * Courtyard's by their IDs; the Bridge's by their place along it, the north wall's before the south wall's at
 * one place. None on an Open Field.
 *  - Bridge: "side-wall gates every bridge_escape_gate_spacing_L = 24.0 L along both parapets, staggered
 *    12.0 L between top and bottom walls" (l.307): half the spacing.
 *    PICK (l.307 does not say where the row starts, nor which wall is the staggered one, nor the gates'
 *    names): the north wall (the plan's +y, the top of the screen, the state's -y by planPoint) has a gate
 *    at every whole spacing from the start's x (one of them level with the start), the south wall half a
 *    spacing on; the IDs are N and S (as the Courtyard's North is the plan's +y) with the gate's whole
 *    number along the bridge, "N0", "S0", "N-1".
 */
export function gatesOf(state: State, ctx: Ctx, x0 = -Infinity, x1 = Infinity): Gate[] {
  const shape = mapShape(state);
  const walls = wallsOf(state, ctx);
  if (walls === null) return [];
  const width = ctx.data.number('escape_gate_width_L');
  if (shape === WALLED_COURTYARD) {
    const half = walls.halfX as number;
    if (ctx.data.number(GATE_COUNT) !== COURTYARD_GATES.length) {
      throw new Error(`the plan places ${COURTYARD_GATES.length} gates on the Courtyard's walls (BALANCE-feel.md l.307) and ${GATE_COUNT} is ${ctx.data.number(GATE_COUNT)}`);
    }
    return COURTYARD_GATES
      .map((g): Gate => ({ id: g.id, ...planPoint(g.x * half, g.y * half), along: g.x === 0 ? 'x' : 'y', width }))
      .filter((g) => g.x >= x0 && g.x <= x1);
  }
  if (!Number.isFinite(x0) || !Number.isFinite(x1)) throw new Error('the Bridge is endless along x: its gates are asked for between two places');
  const half = walls.halfY as number;
  const spacing = ctx.data.number('bridge_escape_gate_spacing_L');
  const out: Gate[] = [];
  for (let k = Math.ceil(x0 / spacing - 1); k <= Math.floor(x1 / spacing); k++) {
    const north = bridgeGateX(spacing, k, false);
    const south = bridgeGateX(spacing, k, true);
    if (north >= x0 && north <= x1) out.push({ id: `N${k}`, ...planPoint(north, half), along: 'x', width });
    if (south >= x0 && south <= x1) out.push({ id: `S${k}`, ...planPoint(south, -half), along: 'x', width });
  }
  return out;
}

/** The gate nearest to a place, by the way to its middle; null on an Open Field. Ties go to the first in gatesOf's order. */
export function nearestGate(state: State, ctx: Ctx, pos: Vec): Gate | null {
  const walls = wallsOf(state, ctx);
  if (walls === null) return null;
  const spacing = walls.halfX === null ? ctx.data.number('bridge_escape_gate_spacing_L') : 0;
  const gates = walls.halfX === null ? gatesOf(state, ctx, pos.x - spacing, pos.x + spacing) : gatesOf(state, ctx);
  let best: Gate | null = null;
  let least = Infinity;
  for (const g of gates) {
    const d = (g.x - pos.x) * (g.x - pos.x) + (g.y - pos.y) * (g.y - pos.y);
    if (d < least) {
      least = d;
      best = g;
    }
  }
  return best;
}
