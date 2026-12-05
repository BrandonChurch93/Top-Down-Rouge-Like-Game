// The Runner's ring at its lock, measured (kit/addenda/007-a-ring-and-the-solids.md, rule 8: "The Runner's
// ring follows rules 2 to 6 for its wall; whether one of its two gates may face a prop or a map wall after a
// slide is not ruled here ... When one is built, measure its locks as here and mail the manager the reading
// in one line").
//
// Three measures, on every level of the data that holds a Runner's fight, by its map shape:
// - THE LOCKS: the real loop with the real modules, ridden through the warning to the event `ringLocked`.
//   THE TEST'S HAND: the ride begins one tick before the Runner's mark on the wave clock with the fights
//   before it written down as done, and the rider is put somewhere on the field by the seed (inside the
//   walls on a walled map). His places are the measure's own, not a player's.
// - THE RIDES: such a lock ridden on to the fight's end by a rider who keeps as far from the Runner as the
//   ring lets him (the bed's AwayRider) and so never catches it: its escape time runs out, a gate unbars and
//   it rides for it (l.542). What is read: how the fight ends, which gate it takes, how long its ride to the
//   gate is, how long its body lies over a solid prop, and whether it ends beyond a map wall.
// - THE SWEEP: no ride. A knight's place at every step of a lattice over the field, and the spot the frame's
//   own law (ringSpot of src/sim/boss/index.ts, with what lockSpot hands it) gives a Runner's ring there.
//
// What is read at a lock: how far the ring slid from the knight; the solid props its wall crosses, those that
// make a pocket at its wall (rule 2's two cases), those that stand whole inside; a prop at each of the two
// gates (ENEMIES-bosses.md l.540: "two gates on opposite sides, at the top and the bottom of the ring
// (LR277)"), behind it on the Runner's way out and before it on the straight way from the ring's middle; and,
// on a walled map, how far the ring's outer edge passes a map wall and how much ground lies between each
// gate and the wall it faces. The plan names no width of a gate: the way through one is measured by the
// Runner's own body, as it stands in its ring.
//
// The lines are printed (RUNNER RING ...). The measure rules nothing; what it holds as a test is rule 2's own
// word of a lock: the ring is locked, at the Runner's radius, with the knight
// boss_arena_slide_keep_inside_L or more inside its wall.
//
// The sizes: the suite rides and sweeps a small share; the whole measure runs with RUNNER_RING=all in the
// environment (`RUNNER_RING=all npx vitest run tests/sim/boss/runner-ring.test.ts`).
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { Ctx, LevelId, Modules, State, Vec } from '../../../src/sim/index';
import { PROP_CLASSES, solidGap } from '../../../src/sim/contract/index';
import type { Bounds, Solid, SolidShape } from '../../../src/sim/contract/index';
import { levels, proseNumber } from '../../../src/data/index';
import { ringGates, ringSpot } from '../../../src/sim/boss/index';
import type { RingGround } from '../../../src/sim/boss/index';
import { runnerOwn } from '../../../src/sim/boss/runner';
import { mapShape, wallsOf } from '../../../src/sim/field/maps';
import type { Walls } from '../../../src/sim/field/maps';
import { AwayRider } from '../integration/bed';

const data = buildData();

/** The test's own choices, no numbers of the game. */
const ALL = process.env['RUNNER_RING'] === 'all';
/** The locks ridden a level, and how far over an open way of the field the rider is put for them. */
const LOCKS = ALL ? 50 : 4;
const SPREAD_L = 40;
/**
 * The fights ridden to their end a level. RUNNER_RING_RIDES in the environment names another count for one
 * measure (the lead's ask of Dec 4, 2026, 10:11 PM MT, the escapes by the nearer gate: 10 a level met none).
 */
const RIDES = Number(process.env['RUNNER_RING_RIDES'] ?? (ALL ? 10 : 1));
/**
 * The time limits, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of the
 * test's own, at least 240,000 for a test that rides the real loop, at least 60,000 for one that reads a
 * carried file).
 * The locks and the rides ride the real loop; the sweep asks ringSpot over a lattice of each level's field.
 */
const LOCKS_MS = 600_000;
const RIDES_MS = 900_000 * Math.max(1, Math.ceil(RIDES / 10));
const SWEEP_MS = 600_000;
/** The sweep: half the side of the lattice on an open way, its step there, and its step across a walled way. */
const SWEEP_HALF_L = 50;
const SWEEP_STEP_L = ALL ? 2 : 10;
const SWEEP_WALLED_STEP_L = ALL ? 1 / 2 : 3;
/** How finely the way through a gate is walked, and what counts as no slide. */
const LANE_STEP_L = 1 / 20;
const EDGE = 1e-6;

const R = data.number('boss_arena_radius_runner_L');
const BAND = proseNumber('boss_arena_band_L');
const CLEAR = data.number('way_out_clear_L');
const KEEP = data.number('boss_arena_slide_keep_inside_L');
const RIDER_R = data.number('rider_body_radius_L');

/**
 * The map's walls as the lock reads them (addendum 007, rule 5; src/sim/boss/index.ts, lockSpot): the
 * state's own bounds where the field wrote them, with the ring's band and the knight's body, each by its
 * name. Null on a map with no wall.
 */
function groundOf(state: State): RingGround | null {
  const bounds = state.field.bounds;
  return bounds === undefined ? null : { bounds, bandL: BAND, bodyR: RIDER_R };
}

/**
 * How far a place is from the ground in which a Runner's ring lies whole inside the map's walls, "measured
 * at the outer edge of its band" (rule 5, the second line): along each way the ring's middle keeps its
 * radius and its band from both walls. Where a way's two walls stand nearer than that (the Bridge), the
 * ground of that way is the line midway between them (the PICK of ringSpot, read here as the law has it).
 * Nothing for a place in that ground.
 */
function fromWalledGround(b: Bounds, p: Vec): number {
  const margin = R + BAND;
  const over = (lo: number | null, hi: number | null, v: number): number => {
    const least = lo === null ? -Infinity : lo + margin;
    const most = hi === null ? Infinity : hi - margin;
    if (least > most) return Math.abs(v - (lo! + hi!) / 2);
    return Math.max(least - v, v - most, 0);
  };
  return Math.hypot(over(b.x0, b.x1, p.x), over(b.y0, b.y1, p.y));
}

/**
 * What a lock owes the knight, held on a ring (the real loop's or ringSpot's) with the conditions set here
 * from the rules' own words and not from the law's answer:
 * - rule 5, "Kept always: the knight is not moved, and his whole body is inside the ring's wall at the lock":
 *   on every map and at every lock he is his body's radius or more inside the wall;
 * - rule 5, "Kept next: the ring lies whole inside the map's walls ... It gives way only where no such spot
 *   holds the knight's whole body": where a spot of the walled ground is near enough to hold his body, the
 *   ring's middle is in that ground;
 * - rule 2, "the knight is boss_arena_slide_keep_inside_L or more inside its wall" where the ring slid, and
 *   rule 5, "Kept after those: the 2 L. It holds wherever a spot inside the walls gives it": owed on a map
 *   with no wall, and on a walled one where a spot of the walled ground is no farther from him than the
 *   radius less the keep-inside. Where the map wall leaves none, the first line is what is owed.
 */
function holdsTheKnight(ground: RingGround | null, ring: Vec, knight: Vec, lock: Lock, where: string): void {
  expect(lock.keepIn, `${where}: his whole body inside the wall`).toBeGreaterThanOrEqual(RIDER_R - EDGE);
  const away = ground === null ? 0 : fromWalledGround(ground.bounds, knight);
  if (ground !== null && away <= R - RIDER_R) expect(fromWalledGround(ground.bounds, ring), `${where}: the ring whole inside the map's walls`).toBeLessThanOrEqual(EDGE);
  if (lock.slide > EDGE && away <= R - KEEP) expect(lock.keepIn, `${where}: the keep-inside`).toBeGreaterThanOrEqual(KEEP - EDGE);
}

/**
 * The props lockSpot asks the field for (src/sim/boss/index.ts): those a ring in reach can touch. At a map
 * wall the reach is the radius less his body's (rule 5), so the least he is kept inside is the smaller of the two.
 */
function reachOf(ground: RingGround | null): number {
  return R + R - (ground === null ? KEEP : Math.min(KEEP, ground.bodyR));
}

/** Every level that holds a Runner's fight: its id and the fight's place in the level. */
const RUNNER_LEVELS: { id: LevelId; fight: number }[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Runner');
    if (fight >= 0) RUNNER_LEVELS.push({ id: `LA${land.number}.${lv.level}` as LevelId, fight });
  }
}

/** One lock, read. */
interface Lock {
  shape: string;
  /** How far the ring's centre is from the knight. */
  slide: number;
  /** How far the knight is inside the wall. */
  keepIn: number;
  /** The solid props the wall crosses, those that make a pocket (rule 2), those whole inside, those with any part inside. */
  cross: number;
  pockets: number;
  inside: number;
  anyIn: number;
  /** For the top gate and the bottom gate: the least gap between a solid prop and the middle line of the way out behind it, from the wall to a body beyond the outer edge. */
  gateOut: [number, number];
  /** For each gate: the least gap between a solid prop and the straight line from the ring's middle to it. */
  gateIn: [number, number];
  /** On a walled map: how far the outer edge passes a map wall (0: it lies inside), and the ground between each gate and the wall it faces (below 0: the gate lies beyond the wall); null where no wall faces it. */
  overWall: number;
  gateWall: [number | null, number | null];
}

function ends(shape: SolidShape): { x: number; y: number; r: number }[] {
  if (shape.kind === 'circle') return [{ x: shape.x, y: shape.y, r: shape.r }];
  return [
    { x: shape.x - shape.hx, y: shape.y - shape.hy, r: shape.r },
    { x: shape.x + shape.hx, y: shape.y + shape.hy, r: shape.r },
  ];
}

/** The farthest point of a solid from a place. */
function farOf(shape: SolidShape, c: Vec): number {
  let far = 0;
  for (const e of ends(shape)) far = Math.max(far, Math.hypot(e.x - c.x, e.y - c.y) + e.r);
  return far;
}

function isProp(s: Solid): boolean {
  return (PROP_CLASSES as readonly string[]).includes(s.class);
}

/** The solid props about a place, each once. */
function propsAbout(state: State, ctx: Ctx, field: Modules['field'], at: Vec, reach: number): Solid[] {
  const seen = new Set<number>();
  return (field.solidsNear?.(state, ctx, at, reach) ?? []).filter((s) => isProp(s) && !seen.has(s.id) && seen.add(s.id) !== undefined);
}

/**
 * The least gap between a solid prop and the line of a gate, walked from `from` to `to` L of the ring's
 * middle. `sign` is -1 for the top gate (the top of the screen is where y is least) and +1 for the bottom one.
 */
function gateGap(props: readonly Solid[], ring: Vec, sign: number, from: number, to: number): number {
  let least = Infinity;
  for (let d = from; d <= to; d += LANE_STEP_L) {
    for (const s of props) least = Math.min(least, solidGap(s.shape, ring.x, ring.y + sign * d));
  }
  return least;
}

function read(state: State, ctx: Ctx, field: Modules['field'], ring: Vec, knight: Vec, walls: Walls | null, bodyR: number): Lock {
  const props = propsAbout(state, ctx, field, ring, R + R);
  const lock: Lock = {
    shape: mapShape(state),
    slide: Math.hypot(ring.x - knight.x, ring.y - knight.y),
    keepIn: R - Math.hypot(ring.x - knight.x, ring.y - knight.y),
    cross: 0, pockets: 0, inside: 0, anyIn: 0,
    gateOut: [gateGap(props, ring, -1, R, R + BAND + bodyR + bodyR), gateGap(props, ring, 1, R, R + BAND + bodyR + bodyR)],
    gateIn: [gateGap(props, ring, -1, 0, R), gateGap(props, ring, 1, 0, R)],
    overWall: 0,
    gateWall: [null, null],
  };
  for (const s of props) {
    const gap = solidGap(s.shape, ring.x, ring.y);
    if (gap >= R - EDGE) continue;
    const far = farOf(s.shape, ring);
    lock.anyIn += 1;
    if (far > R + EDGE) lock.cross += 1;
    else lock.inside += 1;
    if (far > R - CLEAR + EDGE) lock.pockets += 1;
  }
  if (walls !== null) {
    const outer = R + BAND;
    if (walls.halfX !== null) lock.overWall = Math.max(lock.overWall, Math.abs(ring.x) + outer - walls.halfX);
    if (walls.halfY !== null) {
      lock.overWall = Math.max(lock.overWall, Math.abs(ring.y) + outer - walls.halfY);
      lock.gateWall = [walls.halfY + (ring.y - R), walls.halfY - (ring.y + R)];
    }
  }
  return lock;
}

/** A sim of a level one tick before its Runner's warning, the fights before it written down as done. */
function simAt(level: { id: LevelId; fight: number }, seed: number) {
  const row = data.level(level.id);
  const modules = buildModules();
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, seed, 'computer', modules);
  sim.state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  sim.state.clock.wave = sim.ctx.ticks(row.fights[level.fight]!.atS) - 1;
  return { sim, modules };
}

/** A share of the seed, from 0 to 1, by a mixing the test owns. */
function share(seed: number, salt: number): number {
  return ((seed * salt) % 1000) / 1000;
}

type Sim = ReturnType<typeof simAt>;

/** THE TEST'S HAND: the rider somewhere on the field, by the seed, where the field says a rider can stand. */
function putRider({ sim, modules }: Sim, seed: number, walls: Walls | null): void {
  const state = sim.state;
  const u = share(seed, 2654435761);
  const v = share(seed, 40503);
  let at: Vec;
  if (walls === null) {
    const a = u * Math.PI * 2;
    at = { x: state.rider.pos.x + Math.cos(a) * v * SPREAD_L, y: state.rider.pos.y + Math.sin(a) * v * SPREAD_L };
  } else {
    at = {
      x: (u * 2 - 1) * (walls.halfX === null ? SPREAD_L : walls.halfX - RIDER_R),
      y: (v * 2 - 1) * (walls.halfY === null ? SPREAD_L : walls.halfY - RIDER_R),
    };
  }
  const free = modules.field.freePlace?.(state, sim.ctx, at, RIDER_R) ?? at;
  state.rider.pos = { x: free.x, y: free.y };
  state.rider.prev = { x: free.x, y: free.y };
}

/** Ridden through the warning: true when the ring locked. */
function toLock({ sim }: Sim, kiter: AwayRider): boolean {
  const state = sim.state;
  const cap = 2 * sim.ctx.ticks(data.number('boss_warning_s'));
  for (let i = 0; i < cap; i += 1) {
    state.rider.hp = state.rider.maxHp;
    if (sim.step(kiter.inputs(state)).events.some((e) => e.type === 'ringLocked')) return true;
  }
  return false;
}

/** One fight ridden to its end by a rider who never catches the Runner. */
interface Ride {
  shape: string;
  end: 'away' | 'killed' | 'none';
  /** The gate it took: -1 the top, +1 the bottom, 0 none. */
  gate: number;
  /** The ticks from the tick it turned for its gate to the fight's end. */
  gateTicks: number;
  /** The ticks its body lay over a solid prop, and the deepest it lay. */
  overProp: number;
  deepest: number;
  /** The gaps of the gate it took, read at the lock: behind it and before it. */
  out: number;
  in: number;
  /** The most its body's edge was beyond a map wall. */
  beyondWall: number;
  /** The ticks its edge was beyond one, and where the fight stood on the first of them. */
  beyondTicks: number;
  beyondAt: string;
  /**
   * THE DRAWN GAP (the manager's BUILD-57, point 1 (d), work/manager/BUILD-57.md l.11: "the rides in which any
   * part of the Runner is outside the gap as it passes the wall (0 wanted wherever a spot exists)"): how far
   * from its gate's own place it stood as it passed the wall (the frame's event `bossEscaped`, its `pos`);
   * null where it did not get away. And whether the gate it took was open at the lock, read by the test's
   * own way: the gate's place (its point on the wall drawn in by the body) is clear of every solid prop and
   * inside the map's walls by the body.
   */
  passOff: number | null;
  gateOpen: boolean;
  /**
   * THE OTHER GATE (the lead's ruling of Dec 4, 2026, 10:11 PM MT: "where the gate farthest from the knight
   * lies beyond a wall of the map, or a solid stands on its place, THE OTHER GATE UNBARS"; owed with it: "the
   * count of escapes by the nearer gate, and for those the ticks from the unbarring to the wall beside the
   * same number for the far gate"): read on the tick a gate unbars. Was the gate it took the nearer one to
   * the knight; and each gate's own place then, open or shut, by the test's own reading (gateIsOpen), the top
   * first. Null where no gate unbarred.
   */
  nearer: boolean | null;
  openAtUnbar: [boolean, boolean] | null;
  /** The level and the seed, for the line of the one ride. */
  name: string;
}

/** Is a gate's own place clear at a lock: of every solid prop about the ring, and inside the map's walls, by the Runner's body. */
function gateIsOpen(props: readonly Solid[], bounds: Bounds | undefined, ring: Vec, sign: number, bodyR: number): boolean {
  const at = { x: ring.x, y: ring.y + sign * (R - bodyR) };
  for (const s of props) if (solidGap(s.shape, at.x, at.y, bodyR) < -EDGE) return false;
  if (bounds === undefined) return true;
  if (bounds.x0 !== null && at.x - bodyR < bounds.x0 - EDGE) return false;
  if (bounds.x1 !== null && at.x + bodyR > bounds.x1 + EDGE) return false;
  if (bounds.y0 !== null && at.y - bodyR < bounds.y0 - EDGE) return false;
  if (bounds.y1 !== null && at.y + bodyR > bounds.y1 + EDGE) return false;
  return true;
}

const quantile = (sorted: number[], q: number): number => (sorted.length === 0 ? 0 : sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]!);
const f2 = (n: number): string => n.toFixed(2);
const pct = (n: number, of: number): string => (of === 0 ? 'none' : `${((100 * n) / of).toFixed(1)}%`);

/** The line of one map shape. */
function line(what: string, shape: string, locks: Lock[], bodyR: number): string {
  const n = locks.length;
  const slides = locks.map((l) => l.slide).filter((s) => s > EDGE).sort((a, b) => a - b);
  const count = (is: (l: Lock) => boolean): number => locks.filter(is).length;
  const behind = count((l) => Math.min(...l.gateOut) < bodyR);
  const behindBoth = count((l) => Math.max(...l.gateOut) < bodyR);
  const before = count((l) => Math.min(...l.gateIn) < bodyR);
  const beforeBoth = count((l) => Math.max(...l.gateIn) < bodyR);
  const either = count((l) => Math.min(...l.gateOut, ...l.gateIn) < bodyR);
  let s = `RUNNER RING ${what}, ${shape}: ${n} locks; the ring slides at ${slides.length} (${pct(slides.length, n)}), median ${f2(quantile(slides, 1 / 2))} L, nine in ten within ${f2(quantile(slides, 9 / 10))} L, the farthest ${f2(slides[slides.length - 1] ?? 0)} L`
    + `; a pocket is left at ${count((l) => l.pockets > 0)}; the wall crosses a prop at ${count((l) => l.cross > 0)}; a prop stands whole inside at ${count((l) => l.inside > 0)} (${pct(count((l) => l.inside > 0), n)}), ${Math.max(0, ...locks.map((l) => l.inside))} at the most`
    + `; a prop stands behind a gate, on the way out from the wall to a body beyond the outer edge (nearer its middle line than the Runner's ${f2(bodyR)} L), at ${behind} (${pct(behind, n)}), behind both gates at ${behindBoth}`
    + `; a prop stands on the straight way from the ring's middle to a gate at ${before} (${pct(before, n)}), to both at ${beforeBoth}; either of the two at ${either} (${pct(either, n)})`;
  if (locks.some((l) => l.gateWall[0] !== null || l.overWall > 0)) {
    const over = locks.map((l) => l.overWall).filter((o) => o > EDGE).sort((a, b) => a - b);
    const ground = locks.flatMap((l) => l.gateWall.filter((g): g is number => g !== null)).sort((a, b) => a - b);
    const nearer = locks.map((l) => Math.min(...l.gateWall.filter((g): g is number => g !== null))).filter((g) => Number.isFinite(g));
    const beyond = nearer.filter((g) => g < 0).length;
    const tight = nearer.filter((g) => g < BAND + bodyR + bodyR).length;
    s += `; the outer edge passes a map wall at ${over.length} (${pct(over.length, n)}), by ${f2(quantile(over, 1 / 2))} L at the median and ${f2(over[over.length - 1] ?? 0)} L at the most`;
    if (ground.length > 0) {
      s += `; a gate lies beyond the map wall at ${beyond} (${pct(beyond, n)}); a gate has less ground before the map wall than the band and one body (${f2(BAND + bodyR + bodyR)} L) at ${tight} (${pct(tight, n)}); the ground between a gate and the wall it faces is ${f2(ground[0]!)} L at the least, ${f2(quantile(ground, 1 / 2))} L at the median, ${f2(ground[ground.length - 1]!)} L at the most`;
    }
  }
  return s;
}

describe('the Runner\'s ring at its lock, measured (addendum 007, rule 8; ENEMIES-bosses.md l.540)', () => {
  /** The radius of a Runner's body, as a ridden lock finds it standing in its ring. */
  let kept = 0;
  const runnerR = (): number => {
    if (kept > 0) return kept;
    const { sim } = simAt(RUNNER_LEVELS[0]!, 1);
    const cap = 2 * sim.ctx.ticks(data.number('boss_warning_s'));
    for (let i = 0; i < cap && kept === 0; i += 1) {
      sim.state.rider.hp = sim.state.rider.maxHp;
      sim.step([]);
      kept = sim.state.enemies.find((e) => e.id === sim.state.boss?.enemyId)?.radius ?? 0;
    }
    expect(kept).toBeGreaterThan(0);
    return kept;
  };

  it(`${LOCKS} locks a level on the ${RUNNER_LEVELS.length} levels that hold a Runner, the rider put on the field by the seed: the ring is locked at the Runner's radius with the knight boss_arena_slide_keep_inside_L or more inside its wall`, () => {
    const byShape = new Map<string, Lock[]>();
    const bodyR = runnerR();
    let same = 0;
    let all = 0;
    /** The locks by what the walls leave: no wall; a walled spot that gives the keep-inside; none that does. */
    let free = 0;
    let kept = 0;
    let atWall = 0;
    for (const level of RUNNER_LEVELS) {
      for (let seed = 1; seed <= LOCKS; seed += 1) {
        const made = simAt(level, seed);
        const { sim, modules } = made;
        const state = sim.state;
        const walls = wallsOf(state, sim.ctx);
        putRider(made, seed, walls);
        expect(toLock(made, new AwayRider(seed, 'far')), `${level.id}, seed ${seed}`).toBe(true);
        const ring = state.boss!.ring!;
        expect(ring.locked, `${level.id}, seed ${seed}`).toBe(true);
        expect(ring.r, `${level.id}, seed ${seed}`).toBe(R);
        expect(state.enemies.find((e) => e.id === state.boss!.enemyId)?.radius, `${level.id}, seed ${seed}`).toBe(bodyR);
        const knight = state.rider.pos;
        const lock = read(state, sim.ctx, modules.field, ring, knight, walls, bodyR);
        // Rules 2 and 5: what the lock owes the knight, by the map's walls as the state holds them.
        const ground = groundOf(state);
        holdsTheKnight(ground, ring, knight, lock, `${level.id}, seed ${seed}`);
        if (ground === null) free += 1;
        else if (fromWalledGround(ground.bounds, knight) <= R - KEEP) kept += 1;
        else atWall += 1;
        // The sweep's law is the lock's: the same spot from the knight's place of the lock's tick. The law of
        // a Runner's ring has the gates in it since THE LOCK (BUILD-57 1 (c): no ring is locked where a solid
        // shuts a gate), so the gates are handed as lockSpot hands them (ringGates, the boss agent's).
        const spot = ringSpot(modules.field.solidsNear?.(state, sim.ctx, knight, reachOf(ground)) ?? [], knight, R, CLEAR, KEEP, ground, ringGates(state, bodyR));
        all += 1;
        if (Math.hypot(spot.x - ring.x, spot.y - ring.y) <= EDGE) same += 1;
        byShape.set(lock.shape, [...(byShape.get(lock.shape) ?? []), lock]);
      }
    }
    for (const [shape, locks] of byShape) console.log(line(`THE LOCKS (the real loop, ${LOCKS} seeds a level)`, shape, locks, bodyR));
    console.log(`RUNNER RING THE LOCKS: ringSpot at the knight's place of the lock's tick gives the locked ring's own spot at ${same} of ${all} locks.`);
    console.log(`RUNNER RING THE LOCKS, by the map's walls (addendum 007, rule 5): ${free} on a map with no wall, ${kept} where a spot inside the walls gives the keep-inside, ${atWall} where the map wall leaves none.`);
    expect(same).toBe(all);
    expect(free + kept + atWall).toBe(all);
  }, LOCKS_MS);

  it(`${RIDES} fights a level ridden to their end by a rider who never catches the Runner: the fight ends, by its gate or by its death`, () => {
    const byShape = new Map<string, Ride[]>();
    const bodyR = runnerR();
    // Half the drawn gap, as the lock reads it (the frame's ringGates; a stand-in until its painter names the
    // width), and the room it leaves a body's middle to either side of the gate's own place.
    const halfGapL = ringGates(simAt(RUNNER_LEVELS[0]!, 1).sim.state, bodyR).halfGapL;
    const room = halfGapL - bodyR;
    /** The fights whose walls the measure wrote into the state itself. */
    let ownBounds = 0;
    /** THE OTHER GATE: the fights in which a gate with its own place shut unbarred while the other one's was open (none wanted). */
    const shutUnbarred: string[] = [];
    for (const level of RUNNER_LEVELS) {
      for (let seed = 1; seed <= RIDES; seed += 1) {
        const made = simAt(level, seed);
        const { sim, modules } = made;
        const state = sim.state;
        const walls = wallsOf(state, sim.ctx);
        putRider(made, seed, walls);
        const kiter = new AwayRider(seed, 'far');
        expect(toLock(made, kiter), `${level.id}, seed ${seed}`).toBe(true);
        const ring = { x: state.boss!.ring!.x, y: state.boss!.ring!.y };
        const lock = read(state, sim.ctx, modules.field, ring, state.rider.pos, walls, bodyR);
        // The walls of the map as the contract carries them (contract 3, S3: state.field.bounds, the field's
        // to write at init). Where the field of this tree has not written them the measure does, from the
        // same walls, so that the ride is read as it will be when the field does; with the field's own
        // bounds in the state this line does nothing.
        if (walls !== null && state.field.bounds === undefined) {
          state.field.bounds = { x0: walls.halfX === null ? null : -walls.halfX, x1: walls.halfX, y0: walls.halfY === null ? null : -walls.halfY, y1: walls.halfY };
          ownBounds += 1;
        }
        const ride: Ride = { shape: lock.shape, end: 'none', gate: 0, gateTicks: 0, overProp: 0, deepest: 0, out: Infinity, in: Infinity, beyondWall: 0, beyondTicks: 0, beyondAt: '', passOff: null, gateOpen: false, nearer: null, openAtUnbar: null, name: `${level.id}, seed ${seed}` };
        // The two gates at the lock (the props stay, LR71): open or shut, by the test's own reading.
        const lockProps = propsAbout(state, sim.ctx, modules.field, ring, R + R);
        const openAtLock = [gateIsOpen(lockProps, state.field.bounds, ring, -1, bodyR), gateIsOpen(lockProps, state.field.bounds, ring, 1, bodyR)];
        // Twice the escape time and the level's length are the ride's cap: a fight that outlives it has not ended.
        const cap = 2 * sim.ctx.ticks(data.number('runner.escape_s')) + sim.ctx.ticks(data.level(level.id).lengthS);
        let left: Vec | null = null;
        for (let i = 0; i < cap && state.boss !== null && state.run.end === null; i += 1) {
          state.rider.hp = state.rider.maxHp;
          const said = sim.step(kiter.inputs(state)).events;
          // Where it passed the wall: the frame's own word of the place its body left the ring at.
          for (const e of said) if (e.type === 'bossEscaped') left = { x: e.pos.x, y: e.pos.y };
          const fight = state.boss;
          if (fight === null) break;
          const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
          if (fight.stage !== 'fight' || body === undefined) continue;
          const own = runnerOwn(fight);
          if (own.gate !== null) {
            ride.gate = own.gate.y < ring.y ? -1 : 1;
            ride.gateTicks += 1;
            if (ride.nearer === null) {
              // The tick a gate unbars: which of the two is nearer the knight, and which places are open.
              const knight = state.rider.pos;
              const other = { x: ring.x, y: ring.y - ride.gate * R };
              ride.nearer = Math.hypot(own.gate.x - knight.x, own.gate.y - knight.y) < Math.hypot(other.x - knight.x, other.y - knight.y);
              const about = propsAbout(state, sim.ctx, modules.field, ring, R + R);
              ride.openAtUnbar = [gateIsOpen(about, state.field.bounds, ring, -1, bodyR), gateIsOpen(about, state.field.bounds, ring, 1, bodyR)];
            }
          }
          let gap = Infinity;
          for (const s of propsAbout(state, sim.ctx, modules.field, body.pos, R)) gap = Math.min(gap, solidGap(s.shape, body.pos.x, body.pos.y, body.radius));
          if (gap < -EDGE) ride.overProp += 1;
          ride.deepest = Math.max(ride.deepest, -gap);
          if (walls !== null) {
            const before = ride.beyondWall;
            if (walls.halfX !== null) ride.beyondWall = Math.max(ride.beyondWall, Math.abs(body.pos.x) + body.radius - walls.halfX);
            if (walls.halfY !== null) ride.beyondWall = Math.max(ride.beyondWall, Math.abs(body.pos.y) + body.radius - walls.halfY);
            if (ride.beyondWall > EDGE && !(before > EDGE)) ride.beyondAt = `${fight.stage}, ${own.phase} ${own.attack}, tick ${i}`;
            if (Math.max(walls.halfX === null ? 0 : Math.abs(body.pos.x) + body.radius - walls.halfX, walls.halfY === null ? 0 : Math.abs(body.pos.y) + body.radius - walls.halfY) > EDGE) ride.beyondTicks += 1;
          }
        }
        const died = state.stats.bossKillTicks[state.stats.bossKillTicks.length - 1];
        if (state.boss === null && state.fightsDone.includes(level.fight)) ride.end = died !== undefined && died >= 0 ? 'killed' : 'away';
        if (ride.gate !== 0) {
          ride.out = lock.gateOut[ride.gate < 0 ? 0 : 1];
          ride.in = lock.gateIn[ride.gate < 0 ? 0 : 1];
          ride.gateOpen = openAtLock[ride.gate < 0 ? 0 : 1]!;
          if (left !== null) ride.passOff = Math.hypot(left.x - ring.x, left.y - (ring.y + ride.gate * (R - bodyR)));
        }
        expect(ride.end, `${level.id}, seed ${seed}`).not.toBe('none');
        // The props stop its body (GAME-PLAN-systems.md l.449): it lies over none on any tick of its fight.
        expect(ride.overProp, `${level.id}, seed ${seed}: ticks over a solid prop, ${ride.deepest} L deep at the most`).toBe(0);
        // The walls of a map hold it (contract 3, S3): its edge is through none on any tick of its fight.
        expect(ride.beyondWall, `${level.id}, seed ${seed}: beyond a map's wall, first at ${ride.beyondAt}`).toBeLessThanOrEqual(EDGE);
        // THE DRAWN GAP (BUILD-57 1 (d)): where the gate it took was open at the lock, no part of its body is
        // outside the gap as it passes the wall. The gap's width is the frame's word (ringGates).
        if (ride.end === 'away') expect(ride.passOff, `${level.id}, seed ${seed}: it got away and the frame said no place`).not.toBeNull();
        if (ride.end === 'away' && ride.gateOpen) expect(ride.passOff, `${level.id}, seed ${seed}: the gate was open at the lock and it passed the wall this far from the gate's own place`).toBeLessThanOrEqual(room + EDGE);
        // THE OTHER GATE (the lead's ruling of 10:11 PM MT): where a gate's own place was open on the tick one
        // unbarred, the gate that unbarred was such a one.
        // Held after the lines are printed, so that a tree that fails it is read whole.
        if (ride.openAtUnbar !== null && ride.openAtUnbar.some((o) => o) && !ride.openAtUnbar[ride.gate < 0 ? 0 : 1]) shutUnbarred.push(`${level.id}, seed ${seed}: a gate's own place was open as one unbarred (the top ${ride.openAtUnbar[0] ? 'open' : 'shut'}, the bottom ${ride.openAtUnbar[1] ? 'open' : 'shut'}) and the ${ride.gate < 0 ? 'top' : 'bottom'} one unbarred`);
        byShape.set(ride.shape, [...(byShape.get(ride.shape) ?? []), ride]);
      }
    }
    for (const [shape, rides] of byShape) {
      const away = rides.filter((r) => r.passOff !== null);
      const outside = away.filter((r) => r.passOff! > room + EDGE);
      console.log(`RUNNER RING THE RIDES, THE DRAWN GAP (BUILD-57 1 (d); half the gap ${f2(halfGapL)} L, the frame's stand-in), ${shape}: ${away.length} rides through a gate; the gate it took was open at the lock at ${away.filter((r) => r.gateOpen).length} and shut at ${away.filter((r) => !r.gateOpen).length}`
        + `; a part of its body was outside the gap as it passed the wall at ${outside.length}, ${outside.filter((r) => r.gateOpen).length} of them where the gate was open (0 wanted), ${f2(Math.max(0, ...away.map((r) => r.passOff!)))} L from the gate's own place at the most`);
      {
        // THE OTHER GATE: the escapes by the nearer gate and by the far one, and the ticks from the unbarring to the wall of each.
        const through = rides.filter((r) => r.end === 'away' && r.nearer !== null);
        const ticksOf = (of: Ride[]): string => {
          const t = of.map((r) => r.gateTicks).sort((x, y) => x - y);
          return t.length === 0 ? 'none' : `${t[0]} ticks at the least, ${quantile(t, 1 / 2)} at the median, ${t[t.length - 1]} at the most`;
        };
        const near = through.filter((r) => r.nearer === true);
        const farther = through.filter((r) => r.nearer === false);
        const shutOf = (r: Ride): boolean => r.openAtUnbar !== null && !r.openAtUnbar[r.gate < 0 ? 1 : 0];
        console.log(`RUNNER RING THE RIDES, THE OTHER GATE (the lead's ruling of Dec 4, 2026, 10:11 PM MT), ${shape}: ${through.length} escapes; by the nearer gate ${near.length} (the far gate's own place was shut as it unbarred at ${near.filter(shutOf).length} of them), from the unbarring to the wall ${ticksOf(near)}`
          + `; by the far gate ${farther.length}, from the unbarring to the wall ${ticksOf(farther)}; the gate that unbarred had its own place shut at ${through.filter((r) => r.openAtUnbar !== null && !r.openAtUnbar[r.gate < 0 ? 0 : 1]).length}, ${through.filter((r) => r.openAtUnbar !== null && !r.openAtUnbar[r.gate < 0 ? 0 : 1] && r.openAtUnbar.some((o) => o)).length} of them with the other one open (0 wanted)`);
        // Each ride by itself, for the reading of one tree beside another (the whole measure alone).
        if (ALL) for (const r of rides) console.log(`RUNNER RING RIDE ${r.name}, ${shape}: ${r.end}; the ${r.gate < 0 ? 'top' : r.gate > 0 ? 'bottom' : 'no'} gate, ${r.nearer === null ? 'none unbarred' : r.nearer ? 'the nearer' : 'the far'}; the top ${r.openAtUnbar === null ? '-' : r.openAtUnbar[0] ? 'open' : 'shut'}, the bottom ${r.openAtUnbar === null ? '-' : r.openAtUnbar[1] ? 'open' : 'shut'}; ${r.gateTicks} ticks from the unbarring to the wall; through ${r.passOff === null ? '-' : f2(r.passOff)} L from the gate's own place`);
      }
      const n = rides.length;
      const count = (is: (r: Ride) => boolean): number => rides.filter(is).length;
      const gateTicks = rides.filter((r) => r.gate !== 0).map((r) => r.gateTicks).sort((a, b) => a - b);
      const over = rides.map((r) => r.overProp).filter((t) => t > 0).sort((a, b) => a - b);
      const faced = rides.filter((r) => r.out < bodyR || r.in < bodyR);
      const facedTicks = faced.map((r) => r.gateTicks).sort((a, b) => a - b);
      console.log(`RUNNER RING THE RIDES (the real loop, ${RIDES} seeds a level, a rider who never catches it), ${shape}: ${n} fights; the Runner got away at ${count((r) => r.end === 'away')}, was killed at ${count((r) => r.end === 'killed')}, the fight did not end at ${count((r) => r.end === 'none')}`
        + `; it took the top gate at ${count((r) => r.gate < 0)} and the bottom gate at ${count((r) => r.gate > 0)}; its ride to the gate took ${quantile(gateTicks, 1 / 2)} ticks at the median and ${gateTicks[gateTicks.length - 1] ?? 0} at the most`
        + `; the gate it took had a prop behind it at ${count((r) => r.out < bodyR)} and a prop on the straight way from the ring's middle at ${count((r) => r.in < bodyR)}: those ${faced.length} rides to the gate took ${quantile(facedTicks, 1 / 2)} ticks at the median and ${facedTicks[facedTicks.length - 1] ?? 0} at the most`
        + `; its body lay over a solid prop in ${over.length} fights (${pct(over.length, n)}), for ${quantile(over, 1 / 2)} ticks at the median and ${over[over.length - 1] ?? 0} at the most, ${f2(Math.max(0, ...rides.map((r) => r.deepest)))} L deep at the most`
        + (rides.some((r) => r.beyondWall > EDGE) ? `; its body's edge was beyond a map wall in ${count((r) => r.beyondWall > EDGE)} fights (${pct(count((r) => r.beyondWall > EDGE), n)}), ${f2(Math.max(...rides.map((r) => r.beyondWall)))} L at the most, for ${Math.max(...rides.map((r) => r.beyondTicks))} ticks at the most; the first such tick of the first three: ${rides.filter((r) => r.beyondAt !== '').slice(0, 3).map((r) => r.beyondAt).join(' | ')}` : shape === 'Open Field' ? '' : '; its body\'s edge was beyond a map wall on no tick of any fight'));
    }
    expect(shutUnbarred.slice(0, 4), `${shutUnbarred.length} fights in which a shut gate unbarred with the other one open`).toEqual([]);
    console.log(`RUNNER RING THE RIDES, the walls: the measure wrote the map's walls into state.field.bounds itself in ${ownBounds} fights (the field of this tree had written none there)`);
  }, RIDES_MS);

  it('the sweep: the spot ringSpot gives a Runner\'s ring at every place of a lattice over each of those levels\' fields keeps the knight that far inside wherever it slides', () => {
    const byShape = new Map<string, Lock[]>();
    const bodyR = runnerR();
    /** The places swept, and of them those where the map wall leaves no spot that gives the keep-inside. */
    let places = 0;
    let atWall = 0;
    for (const level of RUNNER_LEVELS) {
      const { sim, modules } = simAt(level, 1);
      const state = sim.state;
      const walls = wallsOf(state, sim.ctx);
      const way = (half: number | null): { half: number; step: number } =>
        half === null ? { half: SWEEP_HALF_L, step: SWEEP_STEP_L } : { half: half - RIDER_R, step: SWEEP_WALLED_STEP_L };
      const wx = way(walls?.halfX ?? null);
      const wy = way(walls?.halfY ?? null);
      for (let x = -wx.half; x <= wx.half; x += wx.step) {
        for (let y = -wy.half; y <= wy.half; y += wy.step) {
          const knight = { x, y };
          const ground = groundOf(state);
          const near = modules.field.solidsNear?.(state, sim.ctx, knight, reachOf(ground)) ?? [];
          // A place inside a solid is no place of a knight.
          if (near.some((s) => solidGap(s.shape, x, y) < RIDER_R)) continue;
          // The lock's own law, the gates in it (THE LOCK, BUILD-57 1 (c)): what it owes the knight is held
          // on the spot a lock there would take, a slide for a gate among them.
          const spot = ringSpot(near, knight, R, CLEAR, KEEP, ground, ringGates(state, bodyR));
          const lock = read(state, sim.ctx, modules.field, spot, knight, walls, bodyR);
          holdsTheKnight(ground, spot, knight, lock, `${level.id} at ${x}, ${y}`);
          if (ground !== null && fromWalledGround(ground.bounds, knight) > R - KEEP) atWall += 1;
          places += 1;
          byShape.set(lock.shape, [...(byShape.get(lock.shape) ?? []), lock]);
        }
      }
    }
    for (const [shape, locks] of byShape) console.log(line('THE SWEEP (ringSpot at a lattice of places, seed 1 a level)', shape, locks, bodyR));
    console.log(`RUNNER RING THE SWEEP, by the map's walls (addendum 007, rule 5): ${places} places, ${atWall} of them where the map wall leaves no spot that gives the keep-inside.`);
    expect(places).toBeGreaterThan(0);
  }, SWEEP_MS);
});
