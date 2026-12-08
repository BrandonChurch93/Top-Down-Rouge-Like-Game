// THE LOCKS OF REAL RIDES, LAND 1 (work/OWED.md, row O108, with the boss's half of O94 and O190; the lead's
// yes of Dec 8, 2026, 12:17 AM MT: "a measure held by a test, it moves no rule").
//
// The plan: kit/addenda/007-a-ring-and-the-solids.md, rule 9: "The measures owed to the manager, one line
// each when they exist, whichever way they speak: ... the locks that find no spot free of pockets, counted
// by field shape; on the walled fields, the locks counted by the cases of rule 5; the largest gap at a lock
// between the faint ring as drawn and the locked wall." Rules 2, 4 and 5 say where a ring locks;
// game-plan/ENEMIES-bosses.md l.78 is the line they rule on. (The manager's seat has ended: the measures
// are the lead's.)
//
// What stood before this file: tests/sim/boss/field-walls.test.ts counts the cases from a LATTICE of the
// knight's places on the boss's own fixture. No lock of a ride was counted.
//
// WHAT IS RIDDEN. A level of land 1 in the real loop with the registry's own modules (buildModules), by the
// bed's own kiter (EveryTickRider), from the level's first tick to the tick the ring of one fight locks.
// The knight's health is kept by the test's hand (he is to reach the fight; what he dies of is no matter
// here), and the fights of the level before the one ridden to are not fought: where the loop asks the boss
// module for the warning of an earlier fight (BossModule.warning, the one seam), the test's module writes
// that fight into state.fightsDone, as the frame does at a fight's end, and begins none; every other call
// is the registry's own. The waves and the clock run as they do, the knight is where his ride of so many
// seconds has brought him, and no ring before this one has held him. That is the one thing a player's ride
// has and this ride has not, and the header says it so that no line of the measure is read as more.
// A lord's fight is not ridden: its ring is the lords' builder's (kit/addenda/009-a-lords-ring.md).
//
// WHAT IS HELD at every lock, by the rules' own words, each from numbers read by name:
//  - rule 5, kept always: the knight's whole body is inside the ring's wall;
//  - rule 5, kept next: the ring lies whole inside the map's walls, at its band's outer edge, wherever a
//    spot inside the walls holds his whole body, and only there (both ways: the rule says "it gives way only
//    where no such spot holds the knight's whole body");
//  - rule 5, "and then by the least that holds him": where the walls yield, his body's edge is on the ring's
//    wall and the ring's middle lies on the straight way from him to the nearest spot inside the walls;
//  - rule 5, kept after those: the 2 L is kept wherever a spot inside the walls gives it, and only there;
//    on a field with no wall it is kept always (rules 2 and 4 search "in the slide's reach");
//  - rule 4: a lock that leaves a prop making a pocket at its wall, where the walls did not force the spot,
//    had no spot free of pockets in the slide's reach: a lattice of the test's own finds none either;
//  - rule 2, "the shortest way to the nearest spot": where the lock left no pocket and the walls did not
//    force its spot, the same lattice finds no spot free of pockets nearer the knight (not a Runner's);
//  - rule 2: the ring stays round the knight where no prop makes a pocket at its wall there (and, on a
//    walled field, the ring round him lies whole inside the walls), and slides only where one does. Not held
//    for a Runner's ring, which a shut gate slides as well (work/manager/BUILD-57.md l.10).
// Where a spot inside the walls lies is the test's own arithmetic (the ground the ring's middle may lie on
// is the walls drawn in by the radius and the band; the knight's distance to that ground), not the code's.
//
// WHAT IS COUNTED (printed, `READING ...`): by field shape, the locks, those that slid, those with a prop
// that makes a pocket at the locked wall (rule 4: no spot free; counted apart where the walls yield, since
// there the rule takes the one spot that holds him and no prop moves it), on the walled fields the three
// cases of rule 5, and the largest gap on the lock's tick between the faint ring as shown and the locked
// ring.
//
// THE DRAWN RING AFTER THE LOCK (the measure alone; the lead's reading asked on Dec 8, 2026, 2:13 AM MT; no
// rule is held on it but the pick's own word that the shown spot rests on the locked centre): each ride of the
// measure goes on past the lock until the shown spot rests, and its line says how far the knight's middle
// was inside the drawn wall on the lock's tick, how many ticks the glide took, and the least through them.
// He rides on as the kiter, or, with RING_LOCK_AT_THE_WALL=1, straight at the nearest drawn wall at full tilt.
//
// With every `npm test`: the soonest first fight of each field shape of land 1, and one first fight the
// measure found to slide off a prop on a field with no wall, the bed's first seed. THE MEASURE, asked
// for by RING_LOCK_RIDES=1: every fight of land 1 that is no lord's, RING_LOCK_SEEDS seeds (one where the
// word is not given) beginning RING_LOCK_SEEDS_ON after the bed's first (at it where not given), a ride for
// each: many minutes.
//
// Every number of the game is read by name; the seeds, the tolerance and the time limits are the test's.
import { describe, expect, it, vi } from 'vitest';
import { levels, proseNumber } from '../../../src/data/index';
import { STEER_GRID, solidGap, ticksOf } from '../../../src/sim/contract/index';
import type { Bounds, InputBody, LevelId, Modules, Solid, Vec } from '../../../src/sim/contract/index';
import { OPEN_FIELD, mapShape } from '../../../src/sim/field/maps';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';

/**
 * The time limits, in the machine's milliseconds (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: a named
 * number of the test's own, at least 240,000 for a test that rides the real loop). A ride of the measure
 * runs to a level's last fight. No number of the game.
 */
const REAL_RIDE_MS = 240_000;
const MEASURED_RIDE_MS = 900_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

const ASKED = process.env['RING_LOCK_RIDES'] === '1';
/** How many seeds the measure rides: the asker's, one where it is not given. */
const SEEDS = Math.max(1, Math.trunc(Number(process.env['RING_LOCK_SEEDS'] ?? 1)) || 1);
/** The first of them, so many on from the bed's first: the asker's, the bed's first where it is not given. */
const SEEDS_ON = Math.max([].length, Math.trunc(Number(process.env['RING_LOCK_SEEDS_ON'] ?? [].length)) || [].length);
/** The land ridden (the lead's word: land 1 first). The first land of the data, no number typed. */
const LAND = levels[[].length]!;

const BAND = proseNumber('boss_arena_band_L');
const BODY = data.number('rider_body_radius_L');
const CLEAR = data.number('way_out_clear_L');
const KEEP = data.number('boss_arena_slide_keep_inside_L');
/** The width of the arithmetic: the test's own, no number of the game. */
const EPS_L = 1 / 1_000_000;
/** The places after the point a length near nothing is printed with: the test's own. */
const SMALL_PLACES = 9;
/** The grain of the spots looked at where a lock found none free of pockets: the test's own, so many to an L. */
const SPOTS_TO_THE_L = 20;

/**
 * A level whose first fight locks a ring that slides off a prop on the bed's first seed: found by the
 * measure below (the test's own pick of a ride, as a seed is; no number of the game).
 */
const SLIDES_OFF_A_PROP: LevelId = 'LA1.7';

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** A fight of the land that is no lord's: its level, its place in the level, what it is, the second its warning begins. */
interface Fight { level: LevelId; fight: number; kind: string; atS: number }
const FIGHTS: Fight[] = LAND.levels.flatMap((lv) => {
  const level: LevelId = `LA${LAND.number}.${lv.level}`;
  return data.level(level).fights
    .map((x, fight): Fight => ({ level, fight, kind: x.row.lord === true ? 'lord' : x.row.role ?? 'giant', atS: x.atS }))
    .filter((x) => x.kind !== 'lord');
});

/** A lock as a ride met it. */
interface Lock {
  of: Fight;
  seed: number;
  shape: string;
  tick: number;
  knight: Vec;
  ring: { x: number; y: number; r: number };
  /** How far the ring's middle lies from the knight. */
  slid: number;
  /** The props that make a pocket at the locked wall, and at the wall of a ring round the knight. */
  pockets: number;
  pocketsRound: number;
  /** On a walled field: the knight's distance to the ground the ring's middle may lie on, whole inside the walls. Else null. */
  toRoom: number | null;
  /** The same of the ring's middle: nothing where the ring lies whole inside the walls. */
  ringToRoom: number;
  whole: boolean;
  kept: boolean;
  /** The gap on the lock's tick between the faint ring as shown and the locked ring. */
  shownGap: number;
  /** The solids near him and the map's walls, as the lock read them. */
  near: readonly Solid[];
  bounds: Bounds | undefined;
  /** Where the ride went on past the lock: the drawn ring until its shown spot rests on the locked centre. */
  glide?: Glide;
}

/**
 * How the knight rides from the lock's tick until the shown spot rests: as the bed's kiter rides on, or
 * straight at the nearest drawn wall at full tilt (away from the shown spot of each tick), the worst a
 * rider can do to it by steering alone. An answer the loop waits for is the kiter's in both.
 */
type After = 'as the kiter rides on' | 'straight at the nearest drawn wall, full tilt';
const AT_THE_WALL: After = 'straight at the nearest drawn wall, full tilt';
/** Which of the two the measure rides: the asker's word RING_LOCK_AT_THE_WALL=1 for the second. */
const AFTER: After = process.env['RING_LOCK_AT_THE_WALL'] === '1' ? AT_THE_WALL : 'as the kiter rides on';

/**
 * The drawn ring from the lock's tick to the tick its shown spot rests on the locked centre (addendum 007,
 * rule 6: "the drawn ring glides to it"; the lead's reading asked on Dec 8, 2026, 2:13 AM MT). Every length is
 * from the knight's middle to the drawn wall, the ring's radius round the shown spot: what is left of it
 * inside the wall, less than nothing where he is outside. His body's edge is his body's radius nearer.
 */
interface Glide {
  how: After;
  /** On the lock's tick. */
  insideAtLock: number;
  /** The ticks of the world's clock from the lock to the rest. */
  ticks: number;
  /** The least through those ticks, the lock's and the rest's among them, and how many ticks after the lock it was. */
  least: number;
  leastAfter: number;
}

/**
 * The props of a list that make a pocket at a ring's wall (addendum 007, rule 2): the wall crosses it, or it
 * stands inside nearer the wall than way_out_clear_L. A map's wall is no prop. `width` is the arithmetic's
 * width a prop on the very edge is forgiven by; with none, a spot is free only where it is free outright.
 */
function pockets(solids: readonly Solid[], c: Vec, r: number, width: number = EPS_L): number {
  let count = [].length;
  for (const s of solids) {
    if (s.class === 'wall' || s.class === 'gate') continue;
    if (solidGap(s.shape, c.x, c.y) >= r - width) continue;
    const ends: Vec[] = s.shape.kind === 'circle' ? [{ x: s.shape.x, y: s.shape.y }] : [{ x: s.shape.x - s.shape.hx, y: s.shape.y - s.shape.hy }, { x: s.shape.x + s.shape.hx, y: s.shape.y + s.shape.hy }];
    const far = Math.max(...ends.map((e) => away(e, c) + s.shape.r));
    if (far <= r - CLEAR + width) continue;
    count += 1;
  }
  return count;
}

/**
 * How far a place is from the ground a ring's middle may lie on with the ring whole inside the walls at its
 * band's outer edge (rule 5): the walls drawn in by the radius and the band. Nothing where he stands on it.
 */
function toRoom(b: Bounds, p: Vec, r: number): number {
  const along = (lo: number | null, hi: number | null, v: number): number => {
    const from = lo === null ? -Infinity : lo + r + BAND;
    const to = hi === null ? Infinity : hi - r - BAND;
    return v < from ? from - v : v > to ? v - to : [].length;
  };
  return Math.hypot(along(b.x0, b.x1, p.x), along(b.y0, b.y1, p.y));
}

/** The registry's modules with the one seam turned: the warning of a fight before `fight` begins no fight and leaves it done. */
function unfoughtBefore(fight: number): Modules {
  const real = buildModules();
  return {
    ...real,
    boss: {
      ...real.boss,
      warning(state, ctx) {
        const due = state.due.bossWarning;
        if (due === null || due >= fight) return real.boss.warning(state, ctx);
        state.due.bossWarning = null;
        state.fightsDone.push(due);
      },
    },
  };
}

/**
 * Rides a level from its first tick to the lock of one fight's ring, the fights before it not fought. With
 * `on`, the ride goes on in the fight that way (After), the knight's health kept as before, until the shown
 * spot rests on the locked centre, and what the drawn ring did is written down (Glide).
 */
function rideToLock(of: Fight, seed: number, on: After | null = null): Lock {
  const row = data.level(of.level);
  const sim = createSim({ ...start, level: of.level, firstRun: false }, seed, 'computer', unfoughtBefore(of.fight));
  const rider = new EveryTickRider(seed);
  const state = sim.state;
  const what = `${of.level} fight ${of.fight + 1} (${of.kind}), seed ${seed}`;
  // The guard: the level's waves twice over in steps (a reward's pause is a step and no tick), as the bed has it.
  const cap = 2 * ticksOf(row.lengthS);
  for (let steps = [].length; steps < cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    sim.step(rider.inputs(state));
    expect(state.run.end, `${what}: the ride ended before the lock`).toBeNull();
    const fight = state.boss;
    if (fight === null || fight.ring === undefined || fight.ring === null || fight.ring.locked !== true) continue;
    expect(fight.fight, `${what}: the fight whose ring locked`).toBe(of.fight);
    // The lock comes with the end of the warning that began on the fight's own second.
    expect(state.clock.wave, `${what}: the wave's clock at the lock`).toBeGreaterThanOrEqual(ticksOf(of.atS));
    const ring = { x: fight.ring.x, y: fight.ring.y, r: fight.ring.r };
    const knight = { x: state.rider.pos.x, y: state.rider.pos.y };
    // The solids a ring in the slide's reach can touch: the field's own list near the knight (index.ts, lockSpot).
    const near = sim.modules.field.solidsNear?.(state, sim.ctx, knight, ring.r + ring.r) ?? [];
    const bounds = state.field.bounds;
    const room = bounds === undefined ? null : toRoom(bounds, knight, ring.r);
    const ringToRoom = bounds === undefined ? [].length : toRoom(bounds, ring, ring.r);
    const shown = fight.ringShown ?? ring;
    const lock: Lock = {
      of, seed, shape: mapShape(state), tick: state.clock.tick, knight, ring,
      slid: away(ring, knight),
      pockets: pockets(near, ring, ring.r),
      pocketsRound: pockets(near, knight, ring.r),
      toRoom: room,
      ringToRoom,
      whole: ringToRoom <= EPS_L,
      kept: ring.r - away(ring, knight) >= KEEP - EPS_L,
      shownGap: away(shown, ring),
      near, bounds,
    };
    if (on === null) return lock;
    const inside = (): number => ring.r - away(state.rider.pos, state.boss?.ringShown ?? ring);
    const glide: Glide = { how: on, insideAtLock: inside(), ticks: [].length, least: inside(), leastAfter: [].length };
    const atTheWall = (): InputBody[] => {
      const from = state.boss?.ringShown ?? ring;
      const d = away(state.rider.pos, from);
      // On the shown spot itself every way is as near the wall: the grid's first.
      const way = d > [].length ? { x: (state.rider.pos.x - from.x) / d, y: (state.rider.pos.y - from.y) / d } : { x: 1, y: [].length };
      return [{ type: 'steer', x: Math.round(way.x * STEER_GRID) + [].length, y: Math.round(way.y * STEER_GRID) + [].length }];
    };
    for (; steps < cap && away(state.boss?.ringShown ?? ring, ring) > [].length; steps++) {
      state.rider.hp = state.rider.maxHp;
      const asked = rider.inputs(state);
      sim.step(on === AT_THE_WALL && asked.every((x) => x.type === 'steer') ? atTheWall() : asked);
      expect(state.run.end, `${what}: the ride ended before the shown spot rested`).toBeNull();
      expect(state.boss?.fight, `${what}: the fight ended before the shown spot rested`).toBe(of.fight);
      glide.ticks = state.clock.tick - lock.tick;
      if (inside() < glide.least) {
        glide.least = inside();
        glide.leastAfter = glide.ticks;
      }
    }
    // The pick's own word (index.ts, glideRing): from the lock on the shown spot moves toward the locked centre "and rests on it".
    expect(away(state.boss?.ringShown ?? ring, ring), `${what}: the shown spot rests on the locked centre`).toBe([].length);
    return { ...lock, glide };
  }
  throw new Error(`${what}: no ring locked in ${cap} steps`);
}

/** What the rules hold at every lock (the header). */
function hold(lock: Lock): void {
  const { of, ring, knight } = lock;
  const what = `${of.level} fight ${of.fight + 1} (${of.kind}), ${lock.shape}, seed ${lock.seed}, tick ${lock.tick}: knight (${knight.x}, ${knight.y}), ring (${ring.x}, ${ring.y}, ${ring.r})`;
  // Kept always.
  expect(lock.slid + BODY, `${what}: his whole body inside the ring`).toBeLessThanOrEqual(ring.r + EPS_L);
  // Rule 4: a lock that left a prop making a pocket, where the walls did not force its spot, found no spot
  // free of pockets in the slide's reach: the test's own lattice finds none either.
  if (lock.pockets > [].length && lock.whole) {
    const free = freeSpots(lock);
    expect(free.length, `${what}: a pocket was left at the locked wall, and the lattice finds a spot free of pockets in reach${free.length > [].length ? `, the first at (${free[[].length]!.x}, ${free[[].length]!.y})` : ''}`).toBe([].length);
  }
  const runner = of.kind === 'Runner';
  // Rule 2: "the ring slides the shortest way to the nearest spot where no prop makes a pocket": where the
  // lock left none and the walls did not force its spot, the lattice finds no free spot nearer the knight.
  // Not held for a Runner's ring, which a shut gate sends farther (work/manager/BUILD-57.md l.10).
  if (!runner && lock.pockets === [].length && lock.whole && lock.slid > EPS_L) {
    const nearer = freeSpots(lock).filter((spot) => away(spot, knight) < lock.slid - EPS_L);
    expect(nearer.length, `${what}: the ring slid ${lock.slid} L, and the lattice finds a spot free of pockets nearer the knight${nearer.length > [].length ? `, the first at (${nearer[[].length]!.x}, ${nearer[[].length]!.y})` : ''}`).toBe([].length);
  }
  if (lock.toRoom === null) {
    // No wall: the 2 L is kept at every spot the search may take.
    expect(lock.kept, `${what}: the 2 L kept on a field with no wall`).toBe(true);
    if (!runner) expect(lock.slid > EPS_L, `${what}: the ring slid, and a prop makes a pocket round the knight`).toBe(lock.pocketsRound > [].length);
    return;
  }
  // Kept next, both ways; a place within the arithmetic's width of the edge is held by neither.
  const holdsHim = ring.r - BODY;
  if (lock.toRoom < holdsHim - EPS_L) expect(lock.whole, `${what}: a spot inside the walls holds him, the ring lies whole inside`).toBe(true);
  if (lock.toRoom > holdsHim + EPS_L) expect(lock.whole, `${what}: no spot inside the walls holds him, the ring gives way`).toBe(false);
  // Kept after those, both ways.
  const givesKeep = ring.r - KEEP;
  if (lock.toRoom < givesKeep - EPS_L) expect(lock.kept, `${what}: a spot inside the walls gives the 2 L, it is kept`).toBe(true);
  if (lock.toRoom > givesKeep + EPS_L) expect(lock.kept, `${what}: no spot inside the walls gives the 2 L`).toBe(false);
  // The walls yield only after the 2 L has, "and then by the least that holds him": his body's edge on the
  // ring's wall, the ring's middle on the straight way from him to the nearest spot inside the walls.
  if (!lock.whole) {
    expect(lock.kept, `${what}: the walls yield after the 2 L`).toBe(false);
    expect(Math.abs(lock.slid - holdsHim), `${what}: the ring gives way by the least that holds him`).toBeLessThanOrEqual(EPS_L);
    expect(Math.abs(lock.ringToRoom - (lock.toRoom - holdsHim)), `${what}: the ring's middle on the way to the nearest spot inside the walls`).toBeLessThanOrEqual(EPS_L);
  }
  // Rule 2: round the knight where the ring round him lies whole inside the walls and no prop makes a pocket.
  if (!runner) expect(lock.slid > EPS_L, `${what}: the ring slid, and the walls or a prop forbid the spot round the knight`).toBe(lock.toRoom > EPS_L || lock.pocketsRound > [].length);
}

/**
 * Rule 4, looked at from outside: the spots of a lattice in the slide's reach (round the knight, as deep as
 * the 2 L where it is kept, as his body where it yields; inside the walls) where no prop makes a pocket.
 * The test's own search; the frame's is a list of feet and crossings (index.ts, ringSpot).
 */
function freeSpots(lock: Lock): Vec[] {
  const { knight, ring } = lock;
  const reach = ring.r - (lock.kept ? KEEP : BODY);
  const steps = Math.ceil(reach * SPOTS_TO_THE_L);
  const out: Vec[] = [];
  for (let i = -steps; i <= steps; i++) for (let k = -steps; k <= steps; k++) {
    const spot = { x: knight.x + i / SPOTS_TO_THE_L, y: knight.y + k / SPOTS_TO_THE_L };
    if (away(spot, knight) > reach) continue;
    if (lock.bounds !== undefined && toRoom(lock.bounds, spot, ring.r) > [].length) continue;
    if (pockets(lock.near, spot, ring.r, [].length) === [].length) out.push(spot);
  }
  return out;
}

/** The case of rule 5 a lock of a walled field is counted under. */
function caseOf(lock: Lock): string {
  return lock.toRoom === null ? 'no wall' : lock.whole && lock.kept ? 'the walls and the 2 L both kept' : lock.whole ? 'the 2 L yields' : 'the walls yield';
}

function lineOf(lock: Lock): string {
  const at = (p: Vec) => `(${p.x.toFixed(2)}, ${p.y.toFixed(2)})`;
  const g = lock.glide;
  const glide = g === undefined ? '' : `; THE DRAWN RING, the knight riding ${g.how} from the lock: on the lock's tick the knight's middle ${g.insideAtLock.toFixed(3)} L inside its wall; the shown spot rests on the locked centre ${g.ticks} ticks after the lock; `
    + `through them his middle is at the least ${g.least.toFixed(3)} L inside the drawn wall (${g.leastAfter} ticks after the lock), his body's edge ${(g.least - BODY).toFixed(SMALL_PLACES)} L`;
  return `${lock.of.level} fight ${lock.of.fight + 1} (${lock.of.kind}), ${lock.shape}, seed ${lock.seed}: knight ${at(lock.knight)}, ring ${at(lock.ring)} r ${lock.ring.r}; ${caseOf(lock)}; `
    + `slid ${lock.slid.toFixed(3)} L; props that make a pocket at the locked wall ${lock.pockets}, round the knight ${lock.pocketsRound}; the faint ring ${lock.shownGap.toFixed(3)} L from the locked${glide}`;
}

/** The counts of rule 9, by field shape, one line each. */
function readings(locks: readonly Lock[]): string[] {
  const shapes = [...new Set(locks.map((l) => l.shape))];
  return shapes.map((shape) => {
    const of = locks.filter((l) => l.shape === shape);
    const count = (ok: (l: Lock) => boolean): number => of.filter(ok).length;
    const walled = of.some((l) => l.toRoom !== null);
    const cases = walled
      ? `; by rule 5's cases: the walls and the 2 L both kept ${count((l) => l.whole && l.kept)}, the 2 L yields ${count((l) => l.whole && !l.kept)}, the walls yield ${count((l) => !l.whole)}`
      : '';
    return `${shape}: ${of.length} locks; the ring slid ${count((l) => l.slid > EPS_L)} (the farthest ${Math.max(...of.map((l) => l.slid)).toFixed(3)} L); `
      + `a prop makes a pocket at the locked wall ${count((l) => l.pockets > [].length)} (no spot free of pockets ${count((l) => l.pockets > [].length && l.whole)}, the walls yield ${count((l) => l.pockets > [].length && !l.whole)}); `
      + `a prop makes a pocket round the knight ${count((l) => l.pocketsRound > [].length)}${cases}; the largest gap between the faint ring and the locked ${Math.max(...of.map((l) => l.shownGap)).toFixed(3)} L`;
  });
}

describe('addendum 007, rules 2, 4 and 5 at the locks of real rides of land 1 (the real loop, every real module, the bed\'s kiter)', () => {
  // The soonest first fight of each field shape of the land, the first such level: found from the data.
  const first: Fight[] = [];
  const shapeOf = new Map<LevelId, string>();
  for (const f of FIGHTS) {
    if (!shapeOf.has(f.level)) shapeOf.set(f.level, mapShape(createSim({ ...start, level: f.level, firstRun: false }, BED_SEEDS[[].length]!, 'computer', buildModules()).state));
  }
  for (const shape of new Set(shapeOf.values())) {
    const of = FIGHTS.filter((f) => shapeOf.get(f.level) === shape && f.fight === [].length);
    first.push(of.reduce((a, b) => (b.atS < a.atS ? b : a)));
  }

  it('the data: land 1 holds fields with walls and one with none, and a fight on each', () => {
    expect(first.length).toBeGreaterThan(1);
    expect(FIGHTS.length).toBeGreaterThan(first.length);
  });

  for (const f of first) {
    it(`${shapeOf.get(f.level)}: the lock of ${f.level} fight ${f.fight + 1} (${f.kind}), ridden to from the level's first tick`, () => {
      const lock = rideToLock(f, BED_SEEDS[[].length]!);
      console.log(`READING lock of a ride: ${lineOf(lock)}`);
      expect(lock.shape).toBe(shapeOf.get(f.level));
      expect(lock.toRoom === null, 'a field with walls gives its bounds').toBe(lock.shape === OPEN_FIELD);
      hold(lock);
    });
  }
});

describe('addendum 007, rule 2 at the lock of a real ride: a prop makes a pocket round the knight, and the ring slides the shortest way off it', () => {
  const f = FIGHTS.find((x) => x.level === SLIDES_OFF_A_PROP && x.fight === [].length)!;

  it(`the lock of ${f.level} fight ${f.fight + 1} (${f.kind}), ridden to from the level's first tick`, () => {
    const lock = rideToLock(f, BED_SEEDS[[].length]!);
    console.log(`READING lock of a ride: ${lineOf(lock)}`);
    // The ride is the one the header names: no wall, and a prop that makes a pocket at a ring round him.
    expect(lock.toRoom, 'a field with no wall').toBeNull();
    expect(lock.pocketsRound, 'a prop makes a pocket at the wall of a ring round the knight').toBeGreaterThan([].length);
    // The rules first (rule 4's lattice among them: a pocket left here with a free spot in reach is its red),
    // then rule 2 by name: the ring slid, to a spot where no prop makes a pocket; hold() measured it the nearest.
    hold(lock);
    expect(lock.slid).toBeGreaterThan(EPS_L);
    expect(lock.pockets, 'no prop makes a pocket at the locked wall').toBe([].length);
  });
});

describe.skipIf(!ASKED)('MEASURE: addendum 007, rule 9, the locks of real rides of land 1, every fight that is no lord\'s', () => {
  const met: Lock[] = [];
  for (let n = [].length; n < SEEDS; n++) {
    const seed = BED_SEEDS[[].length]! + SEEDS_ON + n;
    for (const f of FIGHTS) {
      it(`seed ${seed}: ${f.level} fight ${f.fight + 1} (${f.kind})`, () => {
        const lock = rideToLock(f, seed, AFTER);
        console.log(`READING lock of a ride: ${lineOf(lock)}`);
        met.push(lock);
        hold(lock);
      }, MEASURED_RIDE_MS);
    }
  }

  it('the counts by field shape, one line each', () => {
    expect(met.length).toBe(SEEDS * FIGHTS.length);
    for (const line of readings(met)) console.log(`READING locks of rides, land ${LAND.number}, ${SEEDS} seed(s) from the bed's first and ${SEEDS_ON} on, ${met.length} rides in all: ${line}`);
  });
});
