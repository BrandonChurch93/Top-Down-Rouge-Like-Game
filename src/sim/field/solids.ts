// The solids of the Open Field (game-plan/BALANCE-feel.md l.310 to l.332): where they stand, the list near
// the view, the two calls of the other modules. Where a solid stands is a pure function of the run's seed,
// the level and the place: no stream is drawn, and nothing that an answer hangs on is kept between two
// calls. R125: a Walled Courtyard's walls, gates and pillars, the same at every place asked, are built once
// a level and kept beside the state (keptOf), never in it: no hash, no save and no replay holds them.
//
// The shapes, the list's one reader and the geometry are CONTRACT 2's (src/sim/contract/solids.ts, state.ts,
// types.ts); the three calls of the field module are its FieldModule's (solidsWindow, solidsNear, freePlace).
import { GATE_PASSER, liesInSolid, planPoint, PROP_CLASSES, pushOut, solidCapsule, solidCircle, solidGap } from '../contract/index';
import type { Ctx, FieldGate, Solid, SolidClass, SolidShape, State, Vec } from '../contract/index';
import { hypot, PI } from '../../core/math';
import { hashString, hashUnit } from '../../core/rng';
import { courtyardPillars, proseNumber } from '../../data/index';
import type { SettingName } from '../../data/index';
import { boundsOf, BRIDGE, bridgeGateX, gatesOf, heldIn, mapShape, OPEN_FIELD, WALLED_COURTYARD, wallsOf } from './maps';
import type { Gate } from './maps';

export { mapShape, OPEN_FIELD };

// ---------------------------------------------------------------------------------------------------
// The plan's rows

const CLASSES: readonly SolidClass[] = ['small', 'medium', 'long'];

const DENSITY: SettingName = 'prop_density_per_100L2';

/** The ground the density is counted over, in L^2: the number in the setting's own name. */
const DENSITY_GROUND_L2 = Number(/_per_(\d+)L2$/.exec(DENSITY)?.[1]);

/** The Bridge's density, per the same ground: the data's own reading of the row (BALANCE-feel.md l.323). */
const DENSITY_BRIDGE = proseNumber('prop_density_per_100L2_bridge');

/**
 * The Long solid's length and depth, in L (BALANCE-feel.md l.318, "`2.60 L` long x `1.00 L` deep"), by the
 * data's own reading of that row (the data views' prop_long_length_L and prop_long_depth_L).
 */
const LONG: { length: number; depth: number } = {
  length: proseNumber('prop_long_length_L'),
  depth: proseNumber('prop_long_depth_L'),
};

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
 * PICK (BALANCE-feel.md l.323 gives a density and l.324 a least gap, and no line says where a solid stands):
 * the ground is a square grid of such cells and each holds one solid, but a cell whose solid would stand
 * within prop_start_clear_L of the start (l.325); its place is hashed in the cell's middle part (solidOfCell).
 * So the density is the plan's over whole cells and the gap is held by where the solids stand. To undo:
 * another laying that meets l.323 and l.324, in solidOfCell alone.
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
  rail: hashString('field.solids/rail'),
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

/**
 * The length along x of a cell of the Bridge, in L: one solid stands in each stretch of the bridge of
 * 100 / (the Bridge's density) L^2, the bridge's whole width across (BALANCE-feel.md l.323, "0.40 per
 * 100 L^2 on Bridge"; l.306, bridge_width_L). The start (0, 0) is the middle of cell 0.
 * PICK (the same two lines, for the Bridge; the survivor O26 of the sweep in this builder's record): one solid
 * a cell along x, its place along x hashed in the cell's middle part as on the Open Field and not laid on
 * the cell's middle. To undo: another laying that meets l.323 and l.324, in solidOfBridgeCell alone.
 */
export function bridgeCell(ctx: Ctx): number {
  return DENSITY_GROUND_L2 / (DENSITY_BRIDGE * ctx.data.number('bridge_width_L'));
}

/**
 * The solid of one cell of the Bridge, or null where the cell holds none (BALANCE-feel.md l.323, "placed
 * near rails so the central lane stays wide").
 *  - Its class and a Long solid's angle: as on the Open Field (solidOfCell, PICK 44).
 *  - Its place along x: hashed in the cell's middle part, as on the Open Field, so two solids of one rail
 *    are never nearer than prop_min_gap_L (l.324).
 *  - Its rail: PICK (l.323 says "near rails" and gives no distance and no rail; l.324 gives the least gap between a
 *    solid and a map wall): the solid stands at one rail, by the cell's hash each rail as likely, its edge
 *    prop_min_gap_L from the rail's face, which is the nearest the plan lets it stand. So the knight rides
 *    between it and the rail, an escape gate on the rail is as clear of it (l.307), and the lane between
 *    the solids of the two rails is the bridge's width less twice that gap and twice the longest solid.
 *  - None whose edge is within prop_start_clear_L of the start (l.325).
 */
function solidOfBridgeCell(ctx: Ctx, seed: number, len: number, i: number): Solid | null {
  const cls = CLASSES[Math.floor(hashUnit(seed, i, 0, DRAW.class) * CLASSES.length)] as SolidClass;
  const gap = ctx.data.number('prop_min_gap_L');
  const reach = reachOf(ctx, cls);
  const room = Math.max(0, len / 2 - gap / 2 - reach);
  const x = i * len + (2 * hashUnit(seed, i, 0, DRAW.x) - 1) * room;
  const rail = 2 * hashUnit(seed, i, 0, DRAW.rail) < 1 ? -1 : 1;
  const face = ctx.data.number('bridge_width_L') / 2 - gap;
  let shape: SolidShape;
  if (cls === 'long') {
    const angle = hashUnit(seed, i, 0, DRAW.angle) * PI;
    // How far the capsule reaches toward the rail: its spine's part across the bridge and its radius.
    const lying = solidCapsule(x, 0, LONG.length, LONG.depth, angle);
    const across = lying.kind === 'capsule' ? Math.abs(lying.hy) + lying.r : reach;
    shape = solidCapsule(x, rail * (face - across), LONG.length, LONG.depth, angle);
  } else {
    shape = solidCircle(x, rail * (face - reach), reach);
  }
  if (solidGap(shape, 0, 0, 0) < ctx.data.number('prop_start_clear_L')) return null;
  return { id: cellId(i, 0), class: cls, shape };
}

const PILLAR_COUNT: SettingName = 'courtyard_pillar_count';

/**
 * R125 (the lead's row of Dec 4, 2026, 5:38 PM MT): how many times the builders of a walled yard's solids
 * have run since the module was loaded: the pillars' (courtyardSolids) and the walls' and gates'
 * (courtyardEdges). A count for a test alone ("the builders of the walls and of the pillars are called once a
 * level and not again over a ride (a counter)"): no rule and no picture reads it, and no answer hangs on it.
 */
export const BUILDS = { pillars: 0, walls: 0 };

/**
 * The pinned pillars of the Walled Courtyard (BALANCE-feel.md l.305, `LR91`: "every Walled Courtyard level
 * places exactly courtyard_pillar_count = 8 pillars using the named Small solid size class ... arranged
 * symmetrically in two diagonal rings measured in L from centre (0, 0)"). Their places are the plan's own
 * pairs, read by the data (courtyardPillars: the inner ring, then the outer, each in the plan's order);
 * the centre is the start, (0, 0), and each pair goes to the state through planPoint, as the gates do
 * (maps.ts; src/sim/contract/README.md, "Which way y grows"). No seed moves them: every Courtyard of every
 * run has the same eight. A pillar's id is its number in that order, from 0. On a Courtyard no solid
 * stands in a cell, so no id is met twice on a level.
 * A pillar's class is the contract's 'pillar' (src/sim/contract/types.ts l.869, "the walled maps add 'wall',
 * 'pillar' and 'gate'"), and its size is the plan's Small (BALANCE-feel.md l.305, "using the named Small
 * solid size class": prop_small_radius_L). The lead's order of Dec 3, 2026, 8:26 AM MT: until then it was
 * 'small', while the scene had no row for a 'pillar'; the scene has drawn one since SCENE 19
 * (src/scenes/level/table.ts, SOLID_ROW). A pillar is no prop (PROP_CLASSES): a lord's ring does not clear
 * it (clearSolids).
 */
function courtyardSolids(ctx: Ctx): Solid[] {
  BUILDS.pillars += 1;
  const points = courtyardPillars();
  if (points.length !== ctx.data.number(PILLAR_COUNT)) {
    throw new Error(`the plan places ${points.length} pillars in the Courtyard (BALANCE-feel.md l.305) and ${PILLAR_COUNT} is ${ctx.data.number(PILLAR_COUNT)}`);
  }
  const r = reachOf(ctx, 'small');
  return points.map((p, id) => {
    const at = planPoint(p.x_L, p.y_L);
    return { id, class: 'pillar', shape: solidCircle(at.x, at.y, r) };
  });
}

// ---------------------------------------------------------------------------------------------------
// The map's walls as solids (the walls' seam: the contract's words of Dec 3, 2026, 10:48 and 10:49 PM MT;
// the lead's rulings of 10:49 and 10:51 PM MT)

/**
 * How deep a wall of the map is, in L.
 * PICK (game-plan/BALANCE-feel.md l.304 and l.306 give the walls' inner faces and no depth; l.175, "the
 * outer wall stops at camera_wall_overscan_L = 1.5 L inside the screen edge so the player sees the wall"):
 * the wall is as deep as the most of it the camera ever shows, so no ground past it is ever on the screen.
 * Taken by the lead (Dec 3, 2026, 10:51 PM MT). To undo: name another setting here.
 */
const WALL_DEPTH: SettingName = 'camera_wall_overscan_L';
/** How wide a gate's opening is along its wall (BALANCE-feel.md l.307). */
const GATE_WIDTH: SettingName = 'escape_gate_width_L';

/** True where the box of a shape touches the rectangle: a long shape by its nearest part, not by its middle. */
function touches(shape: SolidShape, x0: number, y0: number, x1: number, y1: number): boolean {
  const hx = shape.kind === 'capsule' ? Math.abs(shape.hx) : 0;
  const hy = shape.kind === 'capsule' ? Math.abs(shape.hy) : 0;
  return shape.x + hx + shape.r >= x0 && shape.x - hx - shape.r <= x1 && shape.y + hy + shape.r >= y0 && shape.y - hy - shape.r <= y1;
}

/**
 * One solid of the map's edge, a wall or a gate: a capsule that lies past the bound's line with its flat
 * face on it (the contract's words: "a capsule whose flat inner face lies exactly on the bound's line").
 * `face` is the bound; `out` is the way from the ground to the wall along the bound's own axis (-1 or 1);
 * the spine runs from `a` to `b` along the other axis. `alongX`: it runs along x (a bound along y). A gate
 * names its one passer (the contract's GATE_PASSER: BALANCE-feel.md l.307, "passable only by an escaping
 * Plunderer once its chase timer ends").
 */
function edgeOf(cls: 'wall' | 'gate', id: number, alongX: boolean, face: number, out: number, a: number, b: number, r: number): Solid {
  const mid = (a + b) / 2;
  const half = (b - a) / 2;
  const off = face + out * r;
  const shape: SolidShape = alongX ? { kind: 'capsule', x: mid, y: off, hx: half, hy: 0, r } : { kind: 'capsule', x: off, y: mid, hx: 0, hy: half, r };
  return cls === 'gate' ? { id, class: cls, shape, passableBy: GATE_PASSER } : { id, class: cls, shape };
}

/** The order of the Courtyard's sides, as the bounds name them: the walls' ids follow it. */
const SIDES = ['x0', 'x1', 'y0', 'y1'] as const;
type Side = (typeof SIDES)[number];

/** The side of the Courtyard a gate stands in: the bound of its way that its middle lies nearest. */
function sideOfGate(b: { x0: number; x1: number; y0: number; y1: number }, g: Gate): Side {
  if (g.along === 'x') return Math.abs(g.y - b.y0) <= Math.abs(g.y - b.y1) ? 'y0' : 'y1';
  return Math.abs(g.x - b.x0) <= Math.abs(g.x - b.x1) ? 'x0' : 'x1';
}

/**
 * The id of the solid of the Courtyard's gate `n` (its place in gatesOf's order, the plan's G1 to G4): after
 * the pillars and after the walls' pieces, of which each side has one more than it has gates.
 */
function courtGateId(ctx: Ctx, gates: number, n: number): number {
  return ctx.data.number(PILLAR_COUNT) + SIDES.length + gates + n;
}

/** The parapet's own row of the cell numbers: the stretch `k` of a parapet (north -1, south 1). */
const STRETCH_ROW = 1;
/** The row of the gate `k` of a parapet: the next out from the stretches' (north -2, south 2). */
const GATE_ROW = STRETCH_ROW + STRETCH_ROW;

/**
 * The id of the solid of the Bridge's gate `k` of a parapet: its own by its place, as a stretch's (cellId:
 * no two pairs share a number, and a solid of a cell of the Bridge has the row 0).
 */
function bridgeGateId(k: number, south: boolean): number {
  return cellId(k, south ? GATE_ROW : -GATE_ROW);
}

/**
 * Every wall and gate of a Walled Courtyard, whole, in id order: the builder of the yard's edge (the rule is
 * told under wallsOfMap, below). It reads the level's shape and the data and no place: the same list at
 * every ask of a level. R125: it runs once a level (keptOf).
 */
function courtyardEdges(state: State, ctx: Ctx): Solid[] {
  BUILDS.walls += 1;
  const b = boundsOf(state, ctx) as { x0: number; x1: number; y0: number; y1: number };
  const r = ctx.data.number(WALL_DEPTH) / 2;
  const reach = ctx.data.number(GATE_WIDTH) / 2 + r;
  const out: Solid[] = [];
  const gates = gatesOf(state, ctx);
  const past = r + r;
  let id = ctx.data.number(PILLAR_COUNT);
  for (const side of SIDES) {
    const alongX = side === 'y0' || side === 'y1';
    const way = side === 'x0' || side === 'y0' ? -1 : 1;
    const mids = gates
      .map((g, n) => ({ n, mid: alongX ? g.x : g.y, side: sideOfGate(b, g) }))
      .filter((g) => g.side === side)
      .sort((p, q) => p.mid - q.mid);
    let from = (alongX ? b.x0 : b.y0) - past;
    for (const g of mids) {
      out.push(edgeOf('wall', id, alongX, b[side], way, from, g.mid - reach, r));
      id += 1;
      out.push(edgeOf('gate', courtGateId(ctx, gates.length, g.n), alongX, b[side], way, g.mid - reach, g.mid + reach, r));
      from = g.mid + reach;
    }
    out.push(edgeOf('wall', id, alongX, b[side], way, from, (alongX ? b.x1 : b.y1) + past, r));
    id += 1;
  }
  return out.sort((p, q) => p.id - q.id);
}

// ---------------------------------------------------------------------------------------------------
// The solids of a yard, built once a level and kept (R125)

/**
 * What is kept of a Walled Courtyard's solids: its pillars and its walls and gates, each list whole and in
 * id order, with the data they were built from.
 */
interface Kept {
  data: Ctx['data'];
  pillars: readonly Solid[];
  edges: readonly Solid[];
}

/**
 * R125 (the lead's row of Dec 4, 2026, 5:38 PM MT, his and not a pick: "THE SOLIDS OF A MAP ARE BUILT ONCE A
 * LEVEL AND KEPT. The map's walls and a Courtyard's pillars are built when the level's field is made and read
 * from then on; solidsNear and every other reader take the kept list, never a fresh build. A PURE SPEED-UP:
 * no result may move"). Kept by the run's state and beside it, never in it: the state, its hash, a save and
 * a replay are as they were, and a state that is taken up from a save builds its own at its first ask. A
 * level is one state from its start to its end, so the builders run once a level: at the field's init,
 * which lays the list near the view (solidsWindow).
 * What a yard's solids are built from is the level's shape and the data alone (wallsOf, gatesOf, the plan's
 * pillars): every yard's are the same, whatever its level's number, and the shape is read at every ask and
 * never kept. Nothing of it changes inside a level: a lord's ring clears props, and a yard has none (its
 * pillars stay, clearSolids); a breakable is no solid; a gate's solid is the same barred or open (who may
 * pass reads `passableBy`); a barrier is the state's own and is read from it at every ask (solidsNear). So
 * the list is made anew at one change alone: asked with another data than it was built from.
 * PICK (R125 names "the map's walls and a Courtyard's pillars"; BALANCE-feel.md l.306, the Bridge is
 * "endless along X", and l.323 lays the Open Field's and the Bridge's props by a density of the ground):
 * a map with no whole list is not kept: the Bridge's stretches, gates and cells and the Open Field's cells
 * are made from the place asked, as before. To undo: keep them piece by piece in this same record.
 */
const KEPT = new WeakMap<State, Kept>();

/** A solid nobody can write on: the kept ones are handed out as copies and stay as they were built. */
function fixed(s: Solid): Solid {
  Object.freeze(s.shape);
  return Object.freeze(s);
}

function keptOf(state: State, ctx: Ctx): Kept {
  const had = KEPT.get(state);
  if (had !== undefined && had.data === ctx.data) return had;
  const kept: Kept = { data: ctx.data, pillars: courtyardSolids(ctx).map(fixed), edges: courtyardEdges(state, ctx).map(fixed) };
  KEPT.set(state, kept);
  return kept;
}

/**
 * R125: let go of what is kept of the level's solids, so that the next ask builds them anew. For a test that
 * holds the kept reading against a fresh build; no rule calls it.
 */
export function forgetSolids(state: State): void {
  KEPT.delete(state);
}

/**
 * Those of a kept list that the rectangle touches, in the list's order, each a copy that is the reader's
 * own (its shape too), key for key as it was built: what a reader writes on it reaches nothing kept, and
 * the state's own list (solidsWindow) holds no kept object.
 */
function handed(kept: readonly Solid[], x0: number, y0: number, x1: number, y1: number): Solid[] {
  const out: Solid[] = [];
  for (const s of kept) if (touches(s.shape, x0, y0, x1, y1)) out.push({ ...s, shape: { ...s.shape } });
  return out;
}

/**
 * The walls and the gates of the run's level that the rectangle touches, in id order (BALANCE-feel.md l.304,
 * l.306, l.307; l.326 and l.332: what a wall stops is the reader's, by the contract's table of the
 * classes). None on an Open Field. Each bound of state.field.bounds is covered whole, and the bounds stay as
 * they are: who holds a body by the bounds reads no wall, and who holds it by the wall reads no bounds.
 * THE GATE'S REV (the lead's order of Dec 4, 2026, 12:18 AM MT; the contract's words of 12:38 AM MT, FieldGate
 * of types.ts): a wall is CUT at each gate. The gate is ONE solid of class 'gate' in the wall's line, as deep
 * as the wall, its flat face on the bound's line across the whole opening; a wall's spine ends its own
 * radius short of the opening, so that none of its round end reaches into the band of the opening behind
 * the line, and the gate's spine runs that far past the opening on each side, so that the face the wall
 * leaves bare is the gate's and the side stays covered whole for everybody the gate stops.
 *  - Walled Courtyard: each side is its wall's pieces and its gates, end to end; the first and the last
 *    piece run past the corners by the wall's depth, so the square of each corner is wall too (the
 *    contract: "runs past a corner by its r or more"). The ids: the pillars have 0 to their count less one;
 *    then the walls' pieces, side by side in the order of the bounds (x0, x1, y0, y1), along each side from
 *    the lesser end; then the gates in the plan's order (G1 to G4, gatesOf).
 *  - Bridge: none across it (ENEMIES-behaviours.md l.25, "endless along X"). Each parapet is laid by
 *    stretches between one gate and the next of that parapet, bridge_escape_gate_spacing_L from middle to
 *    middle, so the list near the view is short on an endless wall. The stretch `k` runs from the gate
 *    `k` to the gate `k + 1`; its id is the cell number of its place, cellId(k, -1) on the north parapet
 *    and cellId(k, 1) on the south; the gate `k` has cellId(k, -2) or cellId(k, 2); a solid of a cell of
 *    the Bridge has cellId(i, 0), and no two pairs share a number.
 */
function wallsOfMap(state: State, ctx: Ctx, x0: number, y0: number, x1: number, y1: number): Solid[] {
  const bounds = boundsOf(state, ctx);
  if (bounds === null) return [];
  // R125: a yard's walls and gates are the kept ones, never built here.
  if (mapShape(state) === WALLED_COURTYARD) return handed(keptOf(state, ctx).edges, x0, y0, x1, y1);
  const r = ctx.data.number(WALL_DEPTH) / 2;
  const reach = ctx.data.number(GATE_WIDTH) / 2 + r;
  const out: Solid[] = [];
  const take = (s: Solid): void => {
    if (touches(s.shape, x0, y0, x1, y1)) out.push(s);
  };
  const spacing = ctx.data.number('bridge_escape_gate_spacing_L');
  for (const south of [false, true]) {
    const face = south ? bounds.y1 : bounds.y0;
    if (face === null) continue;
    const way = south ? 1 : -1;
    // The gate k and, after it, the stretch k: from the gate k's far edge to the gate k + 1's near one.
    const k0 = Math.floor((x0 - r - bridgeGateX(spacing, 0, south)) / spacing) - 1;
    const k1 = Math.floor((x1 + r - bridgeGateX(spacing, 0, south)) / spacing) + 1;
    for (let k = k0; k <= k1; k++) {
      const mid = bridgeGateX(spacing, k, south);
      take(edgeOf('gate', bridgeGateId(k, south), true, face, way, mid - reach, mid + reach, r));
      take(edgeOf('wall', cellId(k, south ? STRETCH_ROW : -STRETCH_ROW), true, face, way, mid + reach, bridgeGateX(spacing, k + 1, south) - reach, r));
    }
  }
  return out.sort((a, b) => a.id - b.id);
}

/**
 * The gate's rev: the escape gates of the level whose middle lies within `reach` L of `pos`, in the
 * authoring order (gatesOf: the Courtyard's by the plan's IDs; the Bridge's by their place along it, the
 * north wall's before the south wall's), each with the id of its one solid (wallsOfMap) and its middle
 * exactly on the line of its bound. None on an Open Field. Pure: it reads the level's map and writes nothing.
 * The gate is the map's and the list is the window's: a gate named here has its solid in state.field.solids
 * only while the window touches it; solidsNear gives it at any place.
 */
export function gatesNear(state: State, ctx: Ctx, pos: Vec, reach: number): FieldGate[] {
  const bounds = boundsOf(state, ctx);
  if (bounds === null) return [];
  const within = (g: { x: number; y: number }): boolean => Math.sqrt((g.x - pos.x) * (g.x - pos.x) + (g.y - pos.y) * (g.y - pos.y)) <= reach;
  if (mapShape(state) === WALLED_COURTYARD) {
    const b = bounds as { x0: number; x1: number; y0: number; y1: number };
    const gates = gatesOf(state, ctx);
    return gates
      .map((g, n): FieldGate => {
        const face = b[sideOfGate(b, g)];
        return { id: g.id, solid: courtGateId(ctx, gates.length, n), x: g.along === 'x' ? g.x : face, y: g.along === 'x' ? face : g.y, along: g.along, width: g.width };
      })
      .filter(within);
  }
  const spacing = ctx.data.number('bridge_escape_gate_spacing_L');
  const out: FieldGate[] = [];
  for (const g of gatesOf(state, ctx, pos.x - reach, pos.x + reach)) {
    const south = Math.abs(g.y - (bounds.y1 as number)) < Math.abs(g.y - (bounds.y0 as number));
    const face = (south ? bounds.y1 : bounds.y0) as number;
    const k = Math.round((g.x - bridgeGateX(spacing, 0, south)) / spacing);
    const gate: FieldGate = { id: g.id, solid: bridgeGateId(k, south), x: g.x, y: face, along: g.along, width: g.width };
    if (within(gate)) out.push(gate);
  }
  return out;
}

/** True for a solid that is the map's own edge: a wall or a gate (the contract's classes, types.ts SolidClass). */
function ofMapEdge(s: Solid): boolean {
  return s.class === 'wall' || s.class === 'gate';
}

/**
 * Every solid of the cells that the rectangle touches, in id order. A solid never leaves its own cell.
 * On a Walled Courtyard: those of its eight pinned pillars that the rectangle touches (courtyardSolids).
 * On a walled map, the walls the rectangle touches with them (wallsOfMap).
 */
function solidsOfCells(state: State, ctx: Ctx, x0: number, y0: number, x1: number, y1: number): Solid[] {
  const map = mapShape(state);
  if (map === WALLED_COURTYARD) {
    // R125: the kept lists, the pillars and then the walls and gates, as a fresh build laid them.
    const kept = keptOf(state, ctx);
    return [...handed(kept.pillars, x0, y0, x1, y1), ...handed(kept.edges, x0, y0, x1, y1)];
  }
  if (map === BRIDGE) {
    const len = bridgeCell(ctx);
    const seed = groundSeed(state);
    const row: Solid[] = [];
    const last = cellOf(len, x1);
    for (let i = cellOf(len, x0); i <= last; i++) {
      const s = solidOfBridgeCell(ctx, seed, len, i);
      if (s) row.push(s);
    }
    row.push(...wallsOfMap(state, ctx, x0, y0, x1, y1));
    return row.sort((a, b) => a.id - b.id);
  }
  if (map !== OPEN_FIELD) return [];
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

// ---------------------------------------------------------------------------------------------------
// The solids a lord's ring cleared (kit/addenda/009-a-lords-ring.md)

const NONE_CLEARED: Readonly<Record<string, number>> = Object.freeze({});

/**
 * The solids cleared in this level, by id: the tick each was cleared. Kept in the field's own part of the
 * state (state.field.own.cleared), so a save and a replay carry it; made empty by the field's init, so it
 * lasts the level and no longer (addendum 009, rule 2: "it does not block again in that level").
 */
function clearedOf(state: State): Readonly<Record<string, number>> {
  return (state.field.own as { cleared?: Record<string, number> } | undefined)?.cleared ?? NONE_CLEARED;
}

/**
 * Addendum 009, rule 2: "At the tick of the lock, every solid prop of which any part lies inside the outer
 * edge of the locked ring stops blocking every body, and it does not block again in that level." Whoever
 * locks such a ring calls this with the ring's centre and its outer edge's radius. Every solid of the
 * level any part of which lies inside that circle is noted as cleared at this tick, in the window or out
 * of it; a solid that only touches the circle from outside has no part inside and stays (rule 4). Gives
 * what this call cleared, in id order, each with its tick; a solid cleared before is not given again and
 * keeps its first tick. state.field.solids is made again at once, so the list carries the marks from this
 * tick on.
 *
 * The solids' places are made from the seed on every tick and are not kept, so a mark on a list entry
 * alone would be gone by the next tick: the clearing is kept here and laid on what is made.
 *
 * Props only (rule 2, "every solid prop"; the contract's PROP_CLASSES, as its stub clears): a Walled
 * Courtyard's pillar stays (BALANCE-feel.md l.326, "pillars and solid props stay in place when a boss ring
 * forms"; LEAD-RULINGS.md l.97, LR71, "Pillars stay when a ring forms."; addendum 009 l.11: no lord fights
 * there).
 */
export function clearSolids(state: State, ctx: Ctx, x: number, y: number, r: number): Solid[] {
  const own = state.field.own as { cleared?: Record<string, number> };
  if (own.cleared === undefined) own.cleared = {};
  const out: Solid[] = [];
  for (const s of solidsOfCells(state, ctx, x - r, y - r, x + r, y + r)) {
    if (!PROP_CLASSES.some((c) => c === s.class)) continue;
    if (own.cleared[s.id] !== undefined || !(solidGap(s.shape, x, y, 0) < r)) continue;
    own.cleared[s.id] = state.clock.tick;
    out.push({ ...s, clearedAt: state.clock.tick });
  }
  solidsWindow(state, ctx);
  return out;
}

/**
 * Every solid that blocks whose edge is within `reach` of `pos`, in id order (BALANCE-feel.md l.326: the
 * solids stop ground bodies only). A cleared solid blocks nothing and is not given (addendum 009, rule 2:
 * "the way-out check, the placing of a card's shapes and every body's path count such a prop as not
 * there"); who wants it for its picture reads the list. On a Bridge these are its solids near the rails
 * (l.323), on a Walled Courtyard its eight pinned pillars (l.305). A barrier that is passed until clear
 * (Barrier.passing) is given too: who passes it reads that list himself.
 */
export function solidsNear(state: State, ctx: Ctx, pos: Vec, reach: number): Solid[] {
  const cleared = clearedOf(state);
  const near = solidsOfCells(state, ctx, pos.x - reach, pos.y - reach, pos.x + reach, pos.y + reach)
    .filter((s) => cleared[s.id] === undefined && solidGap(s.shape, pos.x, pos.y, 0) <= reach);
  // Contract 3 (S1): the live barriers with them, after the level's solids and in the order they stand
  // (as the contract's solidsOf gives them), so no reader reads twice.
  for (const b of state.field.barriers ?? []) if (solidGap(b.shape, pos.x, pos.y, 0) <= reach) near.push(b);
  return near;
}

/**
 * state.field.solids: the solids of every cell within one cell's side of the rectangle shown, in id order.
 * That is more than the contract promises its readers (solidsReach(data) off the rectangle). The list is
 * made from the place alone, so a ring that forms takes none away (l.326). A solid a lord's ring cleared
 * (clearSolids) stays in the list for its picture and carries the tick it was cleared, clearedAt: the
 * contract's reader of what blocks leaves it out.
 */
export function solidsWindow(state: State, ctx: Ctx): void {
  const v = state.view;
  const far = cellSide(ctx);
  const cleared = clearedOf(state);
  const list: Solid[] = solidsOfCells(state, ctx, v.x - v.w / 2 - far, v.y - v.h / 2 - far, v.x + v.w / 2 + far, v.y + v.h / 2 + far);
  for (const s of list) {
    const at = cleared[s.id];
    if (at !== undefined) s.clearedAt = at;
  }
  state.field.solids = list;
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
 * back as it is. Two solids of a level are prop_min_gap_L apart, more than twice the radius and the clear of
 * the widest thing there is to place (a lord's body), so the way out of one never ends in another; the loop
 * below holds it all the same, and reads the solids anew about each place it moves the thing to, for a solid
 * laid for a time (./barriers.ts) may stand nearer.
 * On a walled map the thing is first held whole inside the walls (./maps.ts; BALANCE-build.md l.132,
 * "Breakables exist only while legal on playable floor"; BALANCE-feel.md l.398, "strictly inside the map
 * walls"): its edge at the wall's face at the nearest, with no clear of the wall, for a wall has no far
 * side to ride round to and the knight reaches a thing that lies against it. A solid of a level is
 * prop_min_gap_L from a wall as from another solid (l.324), so the ground between the two holds the thing;
 * where it does not, the thing goes round (wayRound).
 */
export function freePlace(state: State, ctx: Ctx, pos: Vec, radius: number): Vec {
  const clear = wayClear(ctx);
  const walls = wallsOf(state, ctx);
  const held = heldIn(walls, pos.x, pos.y, radius);
  const out = { x: held.x, y: held.y };
  // The map's walls are left to heldIn, above and below: a thing lies against a wall's face with no clear.
  let near = solidsNear(state, ctx, out, radius + clear).filter((s) => !ofMapEdge(s));
  // A pass for each solid read and one more, as many as the most that were read about one place.
  let passes = near.length;
  for (let pass = 0; pass <= passes; pass++) {
    let moved = false;
    for (const s of near) {
      if (!(solidGap(s.shape, out.x, out.y, radius) < clear)) continue;
      const to = pushOut(s.shape, out.x, out.y, radius, clear);
      out.x = to.x;
      out.y = to.y;
      moved = true;
    }
    if (!moved) return out;
    const back = heldIn(walls, out.x, out.y, radius);
    out.x = back.x;
    out.y = back.y;
    // The solids about where it stands now: the way out of one may end in the pad of one not read before.
    near = solidsNear(state, ctx, out, radius + clear).filter((s) => !ofMapEdge(s));
    passes = Math.max(passes, near.length);
  }
  // The passes ran out: the nearest way out of one solid ends at a wall or in the next solid, and back.
  return wayRound(state, ctx, pos, out, radius);
}

/** The four ways square to the walls (./maps.ts: each wall is straight, along x or along y). */
const SQUARE_WAYS: readonly (readonly [number, number])[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/**
 * Where the nearest way out of a solid does not end free, the ground between the solid and a wall, or
 * between two solids, being narrower than the thing (a solid laid for a time may stand nearer a wall or a
 * solid than prop_min_gap_L: ENEMIES-behaviours.md l.561 asks of a Sand Ridge "at least one route around a
 * tip" and names no width at a wall; OWED O2267): the place free of every solid and whole inside the walls
 * that is nearest to where the thing lay, of those reached from `held`, where the passes left it, along a
 * wall either way or straight off it (freePlaceAlong, which goes on past every solid on its way). A way
 * that ends through a wall gives no place. Where none of the four gives one the thing stays as held: whole
 * inside the walls, on the solid. A thing the passes left on the pad's edge but for the rounding of a sum
 * is free and stays where it is.
 * PICK (BALANCE-feel.md l.326 and l.398 and BALANCE-build.md l.132 ask a thing on playable floor, off the
 * solids and inside the walls, and do not say where it goes when the nearest way out of a solid is shut):
 * the nearest of the four ways along the walls and off them. To undo: give `held` back.
 */
function wayRound(state: State, ctx: Ctx, pos: Vec, held: Vec, radius: number): Vec {
  const clear = wayClear(ctx);
  const walls = wallsOf(state, ctx);
  // On a solid: in its pad by more than the rounding of the sums that put a thing on the pad's edge (the
  // contract's own measure, liesInSolid).
  const on = (p: Vec): boolean => solidsNear(state, ctx, p, radius + clear).some((s) => !ofMapEdge(s) && liesInSolid(s.shape, p.x, p.y, radius + clear));
  if (!on(held)) return held;
  let best: Vec | null = null;
  let least = Infinity;
  for (const [wx, wy] of SQUARE_WAYS) {
    const to = freePlaceAlong(state, ctx, held, radius, wx, wy);
    const kept = heldIn(walls, to.x, to.y, radius);
    if (kept.nx !== 0 || kept.ny !== 0 || on(to)) continue;
    const far = (to.x - pos.x) * (to.x - pos.x) + (to.y - pos.y) * (to.y - pos.y);
    if (far < least) {
      least = far;
      best = to;
    }
  }
  return best ?? held;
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
 * breakable prop, BALANCE-feel.md l.404). A place that is free already comes back as it is. A way of no
 * length leads nowhere: the place comes back as it is, free or not.
 * The map's own edge, a wall or a gate, is not read, as freePlace does not read it for its pad: a thing lies
 * against a wall's face with no clear, and the contract leaves the walls to the caller (src/sim/contract/
 * modules.ts, FieldModule.freePlaceAlong: "It reads the laid solids and the live barriers within one cell's
 * side of `pos`, and NO wall, a map's or a ring's: its caller holds the place to those"; "a place it gives
 * is one freePlace leaves as it is"). The lead's ruling of Dec 4, 2026, 8:31 PM MT, on the boss builder's
 * finding (a gem beside a wall lay up to the pad farther in than the first place where one may, addendum
 * 012, rule 10): "freePlaceAlong leaves the maps edge to its caller as freePlace does". His, not a pick.
 */
export function freePlaceAlong(state: State, ctx: Ctx, pos: Vec, radius: number, wx: number, wy: number): Vec {
  const rho = radius + wayClear(ctx);
  const out = { x: pos.x, y: pos.y };
  if (wx === 0 && wy === 0) return out;
  const far = cellSide(ctx);
  // Every solid the way can meet before it is past the first: those of the cells about the place. The
  // map's walls and gates are left to the caller.
  const near = solidsNear(state, ctx, pos, rho + far).filter((s) => !ofMapEdge(s));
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
