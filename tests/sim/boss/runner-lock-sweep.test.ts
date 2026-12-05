// THE LOCK OF A RUNNER'S RING, MEASURED (the manager's BUILD-57, point 1 (d), work/manager/BUILD-57.md l.11:
// "MEASURED as rule 9 of addendum 007, one line each when they exist: the locks of a Runner's ring that find
// no such spot, by field shape"). The other line of (d), the hunt with the drawn gap, is the roles' builder's.
//
// THE SWEEP: no ride. On every level of the data that holds a Runner's fight, its real field (the real
// modules, seed 1), a knight's place at every step of a lattice, and at each the spot the frame's own law
// gives a Runner's ring there with its two gates (ringSpot with ringGates, what lockSpot hands it) beside the
// spot rule 2 alone gave it (ringSpot with no gates). The places are the measure's own, not a player's.
//
// What is read at a place: whether a gate is shut at rule 2's spot; whether the ring slides for it; whether
// a spot with both gates open and no pocket is found; and where none is, what is left: a shut gate (by a
// solid that stands, or by a map's wall alone) or a pocket. A gate is shut by the roles' own word (runner.ts, runnerLeaves)
// and the frame's stand-in for the drawn gap (ringGates); a pocket is counted by the test's own reading of
// rule 2's two cases.
//
// The lines are printed (RUNNER LOCK ...). What the file holds as a test: the knight is never farther from
// the ring's middle than the radius less his body; and the gates never cost a pocket (rule 4's own count
// comes first): the spot with the gates has no more props that make a pocket than the spot without, and
// where it has as many, no more shut gates; and a map's own edge in the list of solids moves no ring (the
// walls' seam: the ring reads a map's wall by the bounds); and what the ruling on a gate left shut rests on:
// on the Open Field a free spot is found at every place, and on the Walled Courtyard a gate is left shut by
// the map's wall alone or, with a solid that stands, only where rule 5 has given way over a wall. The other
// counts are printed and not held.
//
// THE HUNT'S PLACES (the lead's order of Dec 4, 2026, 8:00 PM MT: "Pin what is true: your sweep made again on
// those places, and the pin worded as measured (the map's wall, or a prop at rule 5's own spot when rule 5
// has already given way over a wall), red first"). The riders' builder's gate hunt on the cut (its mail of
// 8:03 PM MT: the roles' builder's rides of runner-ring.test.ts, 24 levels by 100 seeds) found five places
// where a gate is shut by a solid that is not the map's wall, at seeds the lattice of seed 1 never sees: one
// on the Walled Courtyard, four on the Bridge. The sweep reads the same things at those places: the rider put
// on the field by the seed and ridden to the lock as the hunt did, the knight's place of the lock's tick.
// What the first form of this pin said, "on the Walled Courtyard a gate is left shut by the map's wall
// alone", was so on the lattice of seed 1 and is NOT SO at the hunt's place there.
//
// The sizes: the suite sweeps a coarse lattice; the whole measure runs with RUNNER_LOCK=all in the
// environment (`RUNNER_LOCK=all npx vitest run tests/sim/boss/runner-lock-sweep.test.ts`).
import { describe, expect, it } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId, State, Vec } from '../../../src/sim/index';
import { solidGap } from '../../../src/sim/contract/index';
import type { Solid, SolidShape } from '../../../src/sim/contract/index';
import { levels, proseNumber } from '../../../src/data/index';
import { ringGates, ringSpot } from '../../../src/sim/boss/index';
import type { RingGates, RingGround } from '../../../src/sim/boss/index';
import { runnerGatePoints, runnerLeaves } from '../../../src/sim/boss/runner';
import { BRIDGE, OPEN_FIELD, WALLED_COURTYARD, mapShape, wallsOf } from '../../../src/sim/field/maps';
import type { Walls } from '../../../src/sim/field/maps';
import { AwayRider } from '../integration/bed';

const data = buildData();

/** The test's own choices, no numbers of the game. */
const ALL = process.env['RUNNER_LOCK'] === 'all';
/** The sweep: half the side of the lattice on an open way, its step there, and its step across a walled way. */
const SWEEP_HALF_L = 50;
const SWEEP_STEP_L = ALL ? 1 : 10;
const SWEEP_WALLED_STEP_L = ALL ? 1 / 2 : 3;
/**
 * The time limit, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of the test's
 * own). The sweep asks ringSpot over a lattice of each level's field and rides nothing.
 */
const SWEEP_MS = 600_000;
/**
 * The hunt's seeds by map shape (the riders' builder's mail of Dec 4, 2026, 8:03 PM MT), and the half side of
 * the ground its hand strews a rider over along a way with no wall (the roles' builder's SPREAD_L of
 * runner-ring.test.ts). Seeds and a measure's reach, no numbers of the game.
 */
const HUNT_SEEDS: Record<string, readonly number[]> = { [WALLED_COURTYARD]: [88], [BRIDGE]: [26, 30, 34, 36] };
const HUNT_SPREAD_L = 40;
/** What counts as no slide and as a place on an edge: the test's own. */
const EDGE = 1e-6;

const R = data.number('boss_arena_radius_runner_L');
const BAND = proseNumber('boss_arena_band_L');
const CLEAR = data.number('way_out_clear_L');
const KEEP = data.number('boss_arena_slide_keep_inside_L');
const RIDER_R = data.number('rider_body_radius_L');

/** Every level that holds a Runner's fight: its id and the fight's place in the level. */
const RUNNER_LEVELS: { id: LevelId; fight: number; land: number }[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Runner');
    if (fight >= 0) RUNNER_LEVELS.push({ id: `LA${land.number}.${lv.level}` as LevelId, fight, land: land.number });
  }
}

/** A sim of a level one tick before its Runner's warning, the fights before it written down as done. */
function simAt(level: { id: LevelId; fight: number }, seed = 1) {
  const row = data.level(level.id);
  const modules = buildModules();
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, seed, 'computer', modules);
  sim.state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  sim.state.clock.wave = sim.ctx.ticks(row.fights[level.fight]!.atS) - 1;
  return { sim, modules };
}

/** The Runner's body as it stands in its ring, read from a fight of the real loop begun on the first of those levels. */
function runnerR(): number {
  const { sim } = simAt(RUNNER_LEVELS[0]!);
  const cap = 4 * sim.ctx.ticks(data.number('boss_warning_s'));
  const rider = new AwayRider(1, 'far');
  for (let i = 0; i < cap; i += 1) {
    sim.state.rider.hp = sim.state.rider.maxHp;
    sim.step(rider.inputs(sim.state));
    const body = sim.state.enemies.find((e) => e.id === sim.state.boss?.enemyId);
    if (body) return body.radius;
  }
  throw new Error('the Runner never stood in its ring');
}

/**
 * THE HUNT'S HAND, the roles' builder's own (tests/sim/boss/runner-ring.test.ts, share, putRider and toLock),
 * copied mark for mark so that the place is the hunt's and not one of mine: the rider somewhere on a walled
 * field by the seed, where the field says a rider can stand, then ridden through the warning by the bed's
 * rider who keeps away. True when the ring locked.
 */
function huntToLock({ sim, modules }: ReturnType<typeof simAt>, seed: number, walls: Walls): boolean {
  const state = sim.state;
  const share = (salt: number): number => ((seed * salt) % 1000) / 1000;
  const at = {
    x: (share(2654435761) * 2 - 1) * (walls.halfX === null ? HUNT_SPREAD_L : walls.halfX - RIDER_R),
    y: (share(40503) * 2 - 1) * (walls.halfY === null ? HUNT_SPREAD_L : walls.halfY - RIDER_R),
  };
  const free = modules.field.freePlace?.(state, sim.ctx, at, RIDER_R) ?? at;
  state.rider.pos = { x: free.x, y: free.y };
  state.rider.prev = { x: free.x, y: free.y };
  const rider = new AwayRider(seed, 'far');
  const cap = 2 * sim.ctx.ticks(data.number('boss_warning_s'));
  for (let i = 0; i < cap; i += 1) {
    state.rider.hp = state.rider.maxHp;
    if (sim.step(rider.inputs(state)).events.some((e) => e.type === 'ringLocked')) return true;
  }
  return false;
}

function groundOf(state: State): RingGround | null {
  const bounds = state.field.bounds;
  return bounds === undefined ? null : { bounds, bandL: BAND, bodyR: RIDER_R };
}

function ends(shape: SolidShape): { x: number; y: number; r: number }[] {
  if (shape.kind === 'circle') return [{ x: shape.x, y: shape.y, r: shape.r }];
  return [
    { x: shape.x - shape.hx, y: shape.y - shape.hy, r: shape.r },
    { x: shape.x + shape.hx, y: shape.y + shape.hy, r: shape.r },
  ];
}

/** A solid that stands on the ground: every one but the map's own edge (the walls' seam: a wall and a gate in its line). */
const stands = (s: Solid): boolean => s.class !== 'wall' && s.class !== 'gate';

/** The props that make a pocket at the wall of a ring round `c` (rule 2's two cases): the test's own reading. */
function pockets(props: readonly Solid[], c: Vec): number {
  let count = 0;
  for (const s of props) {
    if (solidGap(s.shape, c.x, c.y) >= R - EDGE) continue;
    let far = 0;
    for (const e of ends(s.shape)) far = Math.max(far, Math.hypot(e.x - c.x, e.y - c.y) + e.r);
    if (far > R - CLEAR + EDGE) count += 1;
  }
  return count;
}

/**
 * How far from its place on bare ground the Runner passes the wall of a ring round `c` at each gate (the top,
 * the bottom) on a ground with these solids, with the map's walls or with none: the roles' own word.
 */
function passes(gates: RingGates, solids: readonly Solid[], c: Vec, walls: 'the walls' | 'no wall' = 'the walls'): [number, number] {
  const ring = { x: c.x, y: c.y, r: R };
  const points = runnerGatePoints(ring);
  const by = (gate: Vec): number => {
    const open = runnerLeaves({ ...gates.footing, solids: [], bounds: null }, ring, gates.bodyR, gate);
    const leaves = runnerLeaves(walls === 'the walls' ? { ...gates.footing, solids } : { ...gates.footing, solids, bounds: null }, ring, gates.bodyR, gate);
    return Math.hypot(leaves.x - open.x, leaves.y - open.y);
  };
  return [by(points.top), by(points.bottom)];
}

/** The gates of a ring round `c` that are shut on a ground with these solids: by the roles' own word and the frame's stand-in for the gap. */
function shut(gates: RingGates, solids: readonly Solid[], c: Vec, walls: 'the walls' | 'no wall' = 'the walls'): number {
  return passes(gates, solids, c, walls).filter((by) => by > gates.halfGapL - gates.bodyR + EDGE).length;
}

/**
 * How far the outer edge of a ring round `c` lies beyond a map's wall, the test's own reading of the bounds:
 * more than nothing where rule 5 has given way (addendum 007, rule 5: the knight so near a wall that no spot
 * in reach holds the ring whole inside the walls; there the frame reads neither prop nor gate).
 */
function overWall(ground: RingGround | null, c: Vec): number {
  if (ground === null) return 0;
  const outer = R + ground.bandL;
  // An edge the map does not wall is null (contract 3, S3): nothing lies beyond it.
  const past = (lo: number | null, hi: number | null, at: number): number => Math.max(lo === null ? 0 : lo - (at - outer), hi === null ? 0 : at + outer - hi);
  return Math.max(0, past(ground.bounds.x0, ground.bounds.x1, c.x), past(ground.bounds.y0, ground.bounds.y1, c.y));
}

/**
 * How far the knight is from the nearest spot where a ring lies whole inside the map's walls, the test's own
 * reading of the bounds. Farther than the radius less boss_arena_slide_keep_inside_L, the walls leave no spot
 * that keeps him that far inside (rule 5 gives the keep-inside up); farther than the radius less his body,
 * none that is whole inside them (rule 5 gives way).
 */
function fromRoom(ground: RingGround | null, k: Vec): number {
  if (ground === null) return 0;
  const outer = R + ground.bandL;
  const held = (lo: number | null, hi: number | null, at: number): number => Math.min(hi === null ? at : hi - outer, Math.max(lo === null ? at : lo + outer, at));
  return Math.hypot(held(ground.bounds.x0, ground.bounds.x1, k.x) - k.x, held(ground.bounds.y0, ground.bounds.y1, k.y) - k.y);
}

const shapeWord = (shape: SolidShape): string =>
  shape.kind === 'circle'
    ? `a circle of ${shape.r.toFixed(3)} L at ${shape.x.toFixed(3)}, ${shape.y.toFixed(3)}`
    : `a bar of ${shape.r.toFixed(3)} L from ${(shape.x - shape.hx).toFixed(3)}, ${(shape.y - shape.hy).toFixed(3)} to ${(shape.x + shape.hx).toFixed(3)}, ${(shape.y + shape.hy).toFixed(3)}`;

/** One map shape's count. */
interface Tally {
  places: number;
  /** A gate is shut at rule 2's own spot. */
  shutBefore: number;
  /** The ring slides for a gate: the spot with the gates is not rule 2's. */
  slid: number;
  slides: number[];
  /** No spot in reach with both gates open and no pocket. */
  none: number;
  /** Of those: a gate is left shut; by a map's wall alone; a pocket is left. */
  shutLeft: number;
  byWall: number;
  pocketLeft: number;
  /**
   * Of the gates left shut and not by a map's wall alone (a solid that stands has a part in it): at a spot
   * where rule 5 has given way (the ring's edge beyond a map's wall); at a spot whole inside the walls where
   * rule 5 has given the keep-inside up (the knight too near a wall for any spot to keep it); and at a spot
   * where rule 5 has given nothing up (rule 4's way alone: no free spot in the reach).
   */
  propGaveWay: number;
  propNoKeep: number;
  propInside: number;
  /**
   * Of the gates left shut: the places where NO gate stays open (both are shut), by the same four kinds (the
   * lead's ruling of Dec 4, 2026, 8:21 PM MT, as his mail of 8:31 PM MT words it: "a gate at a pillar or prop
   * stays shut so long as one gate stays open"), and where they are.
   */
  both: { byWall: number; propGaveWay: number; propNoKeep: number; propInside: number };
  bothAt: string[];
}
const noTally = (): Tally => ({
  places: 0, shutBefore: 0, slid: 0, slides: [], none: 0, shutLeft: 0, byWall: 0, pocketLeft: 0, propGaveWay: 0, propNoKeep: 0, propInside: 0,
  both: { byWall: 0, propGaveWay: 0, propNoKeep: 0, propInside: 0 }, bothAt: [],
});

/** A gate left shut at `spot` for a knight at `knight` is written down by what left it shut. */
function leftShut(t: Tally, gates: RingGates, ground: RingGround | null, knight: Vec, spot: Vec, left: number, where: string): 'the wall' | 'a solid' {
  t.shutLeft += 1;
  const kind = shut(gates, [], spot) >= left ? 'byWall' : overWall(ground, spot) > EDGE ? 'propGaveWay' : fromRoom(ground, knight) > R - KEEP + EDGE ? 'propNoKeep' : 'propInside';
  t[kind] += 1;
  if (left >= passes(gates, [], spot).length) {
    t.both[kind] += 1;
    t.bothAt.push(`${where} (${kind}; the ring at ${spot.x.toFixed(3)}, ${spot.y.toFixed(3)})`);
  }
  return kind === 'byWall' ? 'the wall' : 'a solid';
}
const bothWord = (t: Tally): string =>
  `NO gate stays open at ${t.bothAt.length}: by a map's wall alone at ${t.both.byWall}; with a solid that stands at ${t.both.propGaveWay} where rule 5 has given way, ${t.both.propNoKeep} where it has given the keep-inside up, ${t.both.propInside} where it has given nothing up`
  + (t.bothAt.length === 0 ? '' : `; the first: ${t.bothAt.slice(0, 6).join('; ')}`);
const leftWord = (t: Tally): string =>
  `a gate is left shut at ${t.shutLeft}: by a map's wall alone at ${t.byWall}; with a solid that stands at ${t.propGaveWay + t.propNoKeep + t.propInside}: ${t.propGaveWay} where rule 5 has given way (the ring's edge beyond a wall), ${t.propNoKeep} at a spot whole inside the walls where it has given the keep-inside up, ${t.propInside} at one where it has given nothing up (rule 4's way)`;

const f2 = (n: number): string => n.toFixed(2);
const pct = (n: number, of: number): string => (of === 0 ? 'none' : `${((100 * n) / of).toFixed(1)}%`);

describe('BUILD-57 1 (d): the locks of a Runner\'s ring that find no spot with both gates open, by field shape', () => {
  it('the sweep: at every place of a lattice over each Runner level\'s field the ring holds the knight, and the gates never cost a pocket', () => {
    const bodyR = runnerR();
    const byShape = new Map<string, Tally>();
    /** The hunt's places, counted apart so that the lattice's lines stay what they were. */
    const hunt = new Map<string, Tally>();
    let asked = 0;
    for (const level of RUNNER_LEVELS) {
      const { sim, modules } = simAt(level);
      const state = sim.state;
      const walls = wallsOf(state, sim.ctx);
      const ground = groundOf(state);
      const gates = ringGates(state, bodyR);
      const shape = mapShape(state);
      const tally = byShape.get(shape) ?? noTally();
      byShape.set(shape, tally);
      const way = (half: number | null): { half: number; step: number } =>
        half === null ? { half: SWEEP_HALF_L, step: SWEEP_STEP_L } : { half: half - RIDER_R, step: SWEEP_WALLED_STEP_L };
      const wx = way(walls?.halfX ?? null);
      const wy = way(walls?.halfY ?? null);
      // The props lockSpot asks the field for: those a ring in reach can touch.
      const reach = R + R - (ground === null ? KEEP : Math.min(KEEP, ground.bodyR));
      for (let x = -wx.half; x <= wx.half; x += wx.step) {
        for (let y = -wy.half; y <= wy.half; y += wy.step) {
          const knight = { x, y };
          const near = modules.field.solidsNear?.(state, sim.ctx, knight, reach) ?? [];
          // A place inside a solid is no place of a knight.
          if (near.some((s) => solidGap(s.shape, x, y) < RIDER_R)) continue;
          const props = near.filter(stands);
          const where = `${level.id} at ${x}, ${y}`;
          const plain = ringSpot(near, knight, R, CLEAR, KEEP, ground);
          const spot = ringSpot(near, knight, R, CLEAR, KEEP, ground, gates);
          asked += 1;
          // The walls' seam: a map's own edge in the list of solids moves no ring (the ring reads it by the bounds).
          expect(ringSpot(props, knight, R, CLEAR, KEEP, ground, gates), where).toEqual(spot);
          // Kept always: the knight's whole body inside the wall.
          expect(Math.hypot(spot.x - knight.x, spot.y - knight.y), where).toBeLessThanOrEqual(R - RIDER_R + EDGE);
          const before = [pockets(props, plain), shut(gates, props, plain)] as const;
          const after = [pockets(props, spot), shut(gates, props, spot)] as const;
          // The gates never cost a pocket, and where the pockets are as many, never a gate.
          expect(after[0], where).toBeLessThanOrEqual(before[0]);
          if (after[0] === before[0]) expect(after[1], where).toBeLessThanOrEqual(before[1]);
          tally.places += 1;
          if (before[1] > 0) tally.shutBefore += 1;
          const moved = Math.hypot(spot.x - plain.x, spot.y - plain.y);
          if (moved > EDGE) {
            tally.slid += 1;
            tally.slides.push(Math.hypot(spot.x - knight.x, spot.y - knight.y));
          }
          if (after[0] > 0 || after[1] > 0) {
            tally.none += 1;
            if (after[1] > 0) leftShut(tally, gates, ground, knight, spot, after[1], where);
            if (after[0] > 0) tally.pocketLeft += 1;
          }
        }
      }
      // THE HUNT'S PLACES on this level: the same reading at the knight's place of the lock's tick.
      for (const seed of HUNT_SEEDS[shape] ?? []) {
        const made = simAt(level, seed);
        const at = made.sim.state;
        const where = `${level.id}, seed ${seed}`;
        expect(walls, where).not.toBeNull();
        expect(huntToLock(made, seed, walls!), `${where}: the ring locks`).toBe(true);
        const knight = { x: at.rider.pos.x, y: at.rider.pos.y };
        const ring = at.boss!.ring!;
        const near = made.modules.field.solidsNear?.(at, made.sim.ctx, knight, reach) ?? [];
        const props = near.filter(stands);
        const huntGates = ringGates(at, bodyR);
        const spot = ringSpot(near, knight, R, CLEAR, KEEP, groundOf(at), huntGates);
        asked += 1;
        // The sweep's law is the lock's: the spot it gives at the knight's place is the locked ring's own.
        expect(Math.hypot(spot.x - ring.x, spot.y - ring.y), where).toBeLessThanOrEqual(EDGE);
        const t = hunt.get(shape) ?? noTally();
        hunt.set(shape, t);
        t.places += 1;
        const left = shut(huntGates, props, spot);
        if (left === 0) continue;
        t.none += 1;
        if (leftShut(t, huntGates, groundOf(at), knight, spot, left, where) === 'the wall') continue;
        const over = overWall(groundOf(at), spot);
        // One line a place where a solid that stands has a part in the shut gate: what the hunt read, and the solid.
        const alone = passes(huntGates, props, spot, 'no wall');
        const withWall = passes(huntGates, props, spot);
        const slack = huntGates.halfGapL - huntGates.bodyR;
        const which = props.filter((s) => shut(huntGates, [s], spot, 'no wall') > 0);
        console.log(
          `RUNNER LOCK THE HUNT'S PLACE ${where} (${shape}): the knight at ${knight.x.toFixed(3)}, ${knight.y.toFixed(3)}; the ring at ${spot.x.toFixed(3)}, ${spot.y.toFixed(3)}, the locked ring's own, ${Math.hypot(spot.x - knight.x, spot.y - knight.y).toFixed(3)} L from him, its edge ${over.toFixed(3)} L beyond a map's wall`
          + `; the top gate ${alone[0] > slack + EDGE ? `shut by ${alone[0].toFixed(3)} L` : 'open'} with no wall read (${withWall[0].toFixed(3)} L with the walls)`
          + `, the bottom ${alone[1] > slack + EDGE ? `shut by ${alone[1].toFixed(3)} L` : 'open'} (${withWall[1].toFixed(3)} L with the walls)`
          + `; by ${which.length === 0 ? 'no one solid alone' : which.map((s) => `a solid of class ${s.class}, ${shapeWord(s.shape)}`).join(' and ')}`,
        );
      }
    }
    for (const [shape, t] of byShape) {
      const s = t.slides.sort((a, b) => a - b);
      console.log(
        `RUNNER LOCK THE SWEEP (ringSpot with the gates at a lattice of places, seed 1 a level; the Runner's body ${f2(bodyR)} L, half the gap ${f2(ringGates(simAt(RUNNER_LEVELS[0]!).sim.state, bodyR).halfGapL)} L), ${shape}: ${t.places} places`
        + `; a gate is shut at rule 2's own spot at ${t.shutBefore} (${pct(t.shutBefore, t.places)})`
        + `; the ring slides for a gate at ${t.slid} (${pct(t.slid, t.places)}), from the knight ${f2(s[Math.floor(s.length / 2)] ?? 0)} L at the median and ${f2(s[s.length - 1] ?? 0)} L at the most`
        + `; NO SPOT in reach with both gates open and no pocket at ${t.none} (${pct(t.none, t.places)}): a gate is left shut at ${t.shutLeft} (by a map's wall alone at ${t.byWall}), a pocket is left at ${t.pocketLeft}`,
      );
    }
    for (const [shape, t] of hunt) {
      console.log(
        `RUNNER LOCK THE HUNT'S PLACES (the hunt's seeds ${(HUNT_SEEDS[shape] ?? []).join(', ')} on every Runner level of the shape, the knight's place of the lock's tick), ${shape}: ${t.places} locks`
        + `; ${leftWord(t)}; ${bothWord(t)}`,
      );
    }
    for (const [shape, t] of byShape) {
      console.log(`RUNNER LOCK THE SWEEP, the gates left shut on the lattice, ${shape}: ${leftWord(t)}; ${bothWord(t)}`);
    }
    expect(asked).toBeGreaterThan(0);
    // What the rulings on a gate left shut rest on (the lead, Dec 4, 2026, 6:52 PM MT: "A gate left shut by a
    // map's wall alone stands as rule 5 has it, the walls first; nothing built"; and 8:00 PM MT, of the hunt's
    // places: "the same ruling holds there (No prop moves that spot, BUILD-57 1 (c)); those locks count as no
    // such spot"). Held at every size of the sweep, with no count typed:
    // - the Open Field has no wall: a spot with both gates open and no pocket is found at every place;
    // - on the Walled Courtyard, at the lattice's places and the hunt's, a gate is left shut by the map's wall
    //   alone, or with a solid that stands at rule 5's own spot where rule 5 has given way over a wall (the
    //   ring's edge beyond it: there the frame reads neither prop nor gate), and nowhere else;
    // - the hunt's places hold such a spot on the Walled Courtyard and on the Bridge, and each gate the hunt
    //   found shut by a solid that stands is left shut at such a spot.
    // NOT HELD, printed: on the Bridge the lattice has gates left shut with a solid that stands at spots whole
    // inside the walls as well (rule 4's way: no spot in the reach is free).
    const open = byShape.get(OPEN_FIELD);
    const yard = byShape.get(WALLED_COURTYARD);
    expect(open?.places ?? 0, 'the data holds a Runner on an Open Field').toBeGreaterThan(0);
    expect(yard?.places ?? 0, 'the data holds a Runner on a Walled Courtyard').toBeGreaterThan(0);
    expect(open!.none, 'Open Field: places with no free spot').toBe(0);
    expect(yard!.shutLeft, 'Walled Courtyard: a gate is left shut somewhere, or the pin holds nothing').toBeGreaterThan(0);
    // - and what the ruling of 8:21 PM MT rests on (the lead's mail of 8:31 PM MT: "a gate at a pillar or prop
    //   stays shut so long as one gate stays open"): at no place, of the lattice or of the hunt, on any map
    //   shape, are both gates left shut.
    for (const [shape, t] of [...byShape, ...hunt]) expect(t.bothAt, `${shape}: the places where no gate stays open`).toEqual([]);
    expect(yard!.propNoKeep + yard!.propInside, 'Walled Courtyard, the lattice: gates left shut with a solid that stands at a spot whole inside the walls').toBe(0);
    for (const shape of [WALLED_COURTYARD, BRIDGE]) {
      const found = hunt.get(shape);
      expect(found?.places ?? 0, `the hunt has a place on a ${shape}`).toBeGreaterThan(0);
      expect(found!.propGaveWay, `${shape}, the hunt's places: a gate left shut with a solid that stands where rule 5 has given way, or the pin holds nothing`).toBeGreaterThan(0);
      expect(found!.propNoKeep + found!.propInside, `${shape}, the hunt's places: gates left shut with a solid that stands at a spot whole inside the walls`).toBe(0);
    }
  }, SWEEP_MS);
});
