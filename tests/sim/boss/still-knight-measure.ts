/**
 * THE MEASURE OF THE KNIGHT WHO STANDS STILL (the manager's BUILD-55, point 3 c), shared by the tests that
 * hold it: still-knight.test.ts (land 1, whose words head this measure) and still-knight-lands.test.ts (every
 * other land). No test of its own: what is held is said in those two files.
 *
 * A LOW SOLID OF THE BREAKER'S OWN (breaker.ts, BreakerSeams.low: the Titan's drum of the last land) is
 * read beside the tells: the ticks of each loop in which one lay on the knight's body, so that a loop with
 * nothing told can be held to its cause (still-knight-lands.test.ts, the known finding, ruled).
 *
 * Every number of the game is read by name; the grain, the count of loops and the tolerances are the tests'.
 */
import { levels } from '../../../src/data/index';
import { solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { Bounds, LevelId, Vec } from '../../../src/sim/contract/index';
import { boundsOf, mapShape } from '../../../src/sim/field/maps';
import { freePlace, solidsNear, solidsWindow } from '../../../src/sim/field/solids';
import { breakerSign } from '../../../src/sim/boss/breaker';
import { breakerSigns } from '../../../src/sim/boss/roles';
import { bossBody, bossFixture, own, tickWithHits, warn } from './helpers';
import type { BossFixture } from './helpers';

export const DATA = bossFixture().data;
export const BODY = DATA.number('rider_body_radius_L');
export const CLEAR = DATA.number('way_out_clear_L');
export const RING = DATA.number('boss_arena_radius_L');
/** The width of the arithmetic: the test's own, no number of the game. */
export const EPS_L = 1 / 1_000_000;
/** A distance that is nothing to the game: the test's own. */
export const NEAR_L = 1 / 1_000;
/** A share of a body's speed a test slows it to: the test's own, no number of the game. */
export const HALF = 1 / 2;
/** The digits two lengths are compared to: the test's own. */
export const DIGITS = 9;
/** How many strides from the knight's body a boss is set that walks up to it: the test's own count. */
export const STRIDES = 4;
/** The stride of a tick at Walk, in L. */
export const WALK_STRIDE = (DATA.number('speed_walk') * DATA.number('knight_ride_speed_L_s')) / DATA.stepHz;
/** The grain the lattice of the knight's places is laid by (the manager's "a lattice of 1 L"). */
export const GRAIN_L = 1;
/**
 * The whole lattice of every land is asked for by STILL_KNIGHT=all, run alone on a hand-in and named
 * there with its counts (the lead's order of Dec 4, 2026, 1:01 PM MT: the two scans of the other lands
 * together under 120 s in a whole run, "the full lattice behind a flag"; his word of 2:36 PM MT: land 1's
 * whole lattice behind the same flag). Without it the three files ride a thinner lattice, laid by the
 * grains below and by the rule each file's head writes.
 */
export const ALL = process.env['STILL_KNIGHT'] === 'all';
/** The grain of the thinner lattice of an open field, in L: the test's own, no number of the game. */
export const THIN_OPEN_L = 3;
/** The grain of the thinner lattice along a map's walls, in L: the test's own, no number of the game. */
export const THIN_WALL_L = 4;
/** How many whole loops a fight is ridden from each place: the test's own count, no number of the game. */
export const LOOPS = 3;
/** The land of the measure (the manager's "for each role of land 1 and its giants"). */
export const LAND = 1;

export const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

export interface Field { level: LevelId; land: number; shape: string; bounds: Bounds | null; fight: number; what: string }

/** The fights of this frame in the land of the measure: a Breaker's (plain or stronger) or a giant's. */
export function fields(kind: 'Breaker' | 'giant', of: number = LAND): Field[] {
  const out: Field[] = [];
  for (const land of levels) {
    if (land.number !== of) continue;
    for (const lv of land.levels) lv.fights.forEach((x, fight) => {
      if (x.lord === true) return;
      const is = x.giantOf !== undefined ? 'giant' : x.role === 'Breaker' ? 'Breaker' : '';
      if (is !== kind) return;
      const level: LevelId = `LA${land.number}.${lv.level}`;
      const f = bossFixture({ level });
      const what = kind === 'giant' ? `the giant of ${String(x.giantOf)}` : x.strongerForm === true ? 'the stronger Breaker' : 'the Breaker';
      out.push({ level, land: land.number, shape: mapShape(f.state), bounds: boundsOf(f.state, f.ctx), fight, what });
    });
  }
  return out;
}

/** How far a place is inside the nearest wall of the map (less than 0: past it); no wall, no end. */
export function insideWalls(b: Bounds | null, p: Vec): number {
  if (b === null) return Infinity;
  let least = Infinity;
  if (b.x0 !== null) least = Math.min(least, p.x - b.x0);
  if (b.x1 !== null) least = Math.min(least, b.x1 - p.x);
  if (b.y0 !== null) least = Math.min(least, p.y - b.y0);
  if (b.y1 !== null) least = Math.min(least, b.y1 - p.y);
  return least;
}

/** A fixture of a level whose field answers as the real field does for the solids, with the game's own rider. */
export function fieldFixture(w: Field): BossFixture {
  const f = bossFixture({ level: w.level, rider: true });
  if (w.bounds !== null) f.state.field.bounds = w.bounds;
  f.ctx.modules.field.freePlace = freePlace;
  f.ctx.modules.field.solidsNear = solidsNear;
  return f;
}

/** The field's window of the solids for a view set on the knight, as the field writes it each tick. */
export function sight(f: BossFixture): void {
  f.state.view.x = f.state.rider.pos.x;
  f.state.view.y = f.state.rider.pos.y;
  solidsWindow(f.state, f.ctx);
}

export interface Ride {
  /** The tells begun in each whole loop ridden. */
  tells: number[];
  /**
   * The ticks of each whole loop ridden in which a low solid of the Breaker's own lay on the knight's body
   * (breaker.ts, BreakerSeams.low); 0 in a fight that lays none.
   */
  under: number[];
  /** The longest time between two attacks, in seconds: no tell, strike or recovery of the boss in it. */
  idleS: number;
  /** The places of the boss's loop, counted on the ride: the bag's step at its most, and one. */
  steps: number;
  /**
   * Of one time between two attacks, the ticks in which a low solid of the Breaker's own lay in the field,
   * at the most; and the ticks in which none lay, at the most: once it was gone, or with none laid.
   */
  lowTicks: number;
  clearTicks: number;
  /** What a tell began without, in words; none where every tell had its counted way out. */
  faults: string[];
  /** How far from his place the game's shove and its hits had him at the most. */
  moved: number;
}

/** The phases of the frame in which no attack of the boss is under way: it rests, stands open or walks up. */
export const BETWEEN: ReadonlySet<string> = new Set(['rest', 'opening', 'approach', 'earned']);

/**
 * One fight ridden from a place by a knight who stands still, LOOPS whole loops long. Null where the place is
 * in a solid: no place of a ride. `recast`: a test's own hand on the window of the solids, after the field
 * wrote it and before the tick reads it.
 * `after`: where the last of the LOOPS loops told nothing, the ride goes on through ONE loop more, so that
 * the loop after a loop with nothing told is always ridden and the time between two attacks is not cut off
 * by the ride's end (still-knight-lands.test.ts, the land whose Breaker lays a low solid).
 */
export function still(w: Field, knight: Vec, recast?: (f: BossFixture) => void, after = false): Ride | null {
  const f = fieldFixture(w);
  const look = (): void => {
    sight(f);
    recast?.(f);
  };
  f.state.rider.pos = { ...knight };
  f.state.rider.prev = { ...knight };
  look();
  if (solidsOf(f.state).some((s) => solidGap(s.shape, knight.x, knight.y, BODY) < -EPS_L)) return null;
  warn(f, w.fight);
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && f.state.boss!.stage !== 'fight'; i++) {
    look();
    tickWithHits(f);
  }
  if (f.state.boss!.stage !== 'fight') throw new Error(`${w.level}: the fight never started`);
  const ride: Ride = { tells: [], under: [], idleS: 0, steps: 0, lowTicks: 0, clearTicks: 0, faults: [], moved: 0 };
  // The low solids are a Breaker's signature's own: a giant's fight of the same land has none.
  const sign = own(f).kind === 'breaker' ? breakerSign(breakerSigns(), w.land) : null;
  const first = own(f).loop;
  let loops = LOOPS;
  let idle = 0;
  let idleLow = 0;
  let idleClear = 0;
  let before = own(f).phase;
  for (let i = 0; i < limit && own(f).loop < first + loops; i++) {
    look();
    tickWithHits(f);
    ride.moved = Math.max(ride.moved, away(f.state.rider.pos, knight));
    const o = own(f);
    const loop = o.loop - first;
    // The last loop of the count told nothing: one loop more is ridden, once (`after`).
    if (after && loop === LOOPS && loops === LOOPS && (ride.tells[LOOPS - 1] ?? 0) === 0) loops += 1;
    if (loop >= loops) break;
    const low = sign?.seams.low?.(f.state.boss!) ?? [];
    const at = f.state.rider.pos;
    if ((f.state.field.barriers ?? []).some((b) => low.includes(b.id) && solidGap(b.shape, at.x, at.y, BODY) < 0)) ride.under[loop] = (ride.under[loop] ?? 0) + 1;
    if (BETWEEN.has(o.phase)) {
      idle += 1;
      if ((f.state.field.barriers ?? []).some((b) => low.includes(b.id))) idleLow += 1;
      else idleClear += 1;
    } else if (o.phase !== 'entry') {
      idle = 0;
      idleLow = 0;
      idleClear = 0;
    }
    ride.idleS = Math.max(ride.idleS, idle / f.data.stepHz);
    ride.lowTicks = Math.max(ride.lowTicks, idleLow);
    ride.clearTicks = Math.max(ride.clearTicks, idleClear);
    ride.steps = Math.max(ride.steps, o.step + 1);
    if (o.phase === 'tell' && before !== 'tell') {
      ride.tells[loop] = (ride.tells[loop] ?? 0) + 1;
      // The way out its check counted, and where it lies.
      const way = o.way;
      const ring = f.state.boss!.ring!;
      const body = bossBody(f);
      if (way === null) ride.faults.push(`the ${o.attack} was told with no way out counted`);
      else {
        const p = way.place;
        if (solidsOf(f.state).some((s) => solidGap(s.shape, p.x, p.y) < CLEAR / 2 - EPS_L)) ride.faults.push(`the ${o.attack}'s way out lies on a solid`);
        if (away(p, body.pos) < body.radius + CLEAR / 2 - EPS_L) ride.faults.push(`the ${o.attack}'s way out lies on the boss's body`);
        if (insideWalls(w.bounds, p) < CLEAR / 2 - EPS_L) ride.faults.push(`the ${o.attack}'s way out lies on a map's wall`);
        if (away(p, ring) > ring.r - CLEAR / 2 + EPS_L) ride.faults.push(`the ${o.attack}'s way out lies on the ring's wall`);
      }
    }
    before = o.phase;
  }
  if (own(f).loop < first + loops) throw new Error(`${w.level}: ${loops} loops never ended`);
  for (let l = 0; l < loops; l++) {
    ride.tells[l] = ride.tells[l] ?? 0;
    ride.under[l] = ride.under[l] ?? 0;
  }
  return ride;
}

/**
 * The lattice of the knight's places on a field: every `grain` from his edge on a wall, and his edge on the
 * far wall; an open way is cut at a ring's width each side of the start. With a band: only the places whose
 * body's edge is within it of a wall.
 */
export function lattice(b: Bounds | null, band: number = Infinity, grain: number = GRAIN_L): Vec[] {
  const span = (lo: number | null, hi: number | null): number[] => {
    const from = lo === null ? -RING : lo + BODY;
    const to = hi === null ? RING : hi - BODY;
    const out: number[] = [];
    for (let v = from; v < to; v += grain) out.push(v);
    out.push(to);
    return out;
  };
  const out: Vec[] = [];
  for (const x of span(b?.x0 ?? null, b?.x1 ?? null)) for (const y of span(b?.y0 ?? null, b?.y1 ?? null)) {
    // A band: only the places whose body's edge is within it of a map's wall.
    if (insideWalls(b, { x, y }) - BODY <= band + EPS_L) out.push({ x, y });
  }
  return out;
}

export interface Tally {
  places: number; bare: number; mute: number; faults: number; moved: number; farthest: number; idleS: number; at: Vec | null; worst: string;
  /** The places where a low solid of the Breaker's own lay on the knight in a loop ridden. */
  under: number;
  /** The loops with nothing told in which no low solid of the Breaker's own lay on the knight at any tick. */
  bareClear: number;
  /** The places with two loops running in which nothing was told. */
  twice: number;
  /** The places whose ride went on through one loop more, the last loop of the count having told nothing (still's `after`). */
  more: number;
  /** The first place of a loop counted in `bareClear` or of a place counted in `twice`, in words. */
  cause: string;
  /** The places of the boss's loop, counted on the rides (Ride.steps), at the most. */
  steps: number;
  /** Ride.lowTicks and Ride.clearTicks at the most, and the knight's place of each. */
  lowTicks: number;
  clearTicks: number;
  lowAt: Vec | null;
  clearAt: Vec | null;
}

/**
 * The measure over a field's lattice: the places with a loop in which nothing was told (bare), those where
 * nothing was told in any loop (mute), the tells without their way out, the longest time between two attacks;
 * and, for the land whose Breaker lays a low solid of its own, whether each loop with nothing told had that
 * solid lying on him (bareClear) and whether two such loops ran one after the other (twice). `after`: still's.
 */
export function measure(w: Field, places: readonly Vec[], after = false): Tally {
  const tally: Tally = { places: 0, bare: 0, mute: 0, faults: 0, moved: 0, farthest: 0, idleS: 0, at: null, worst: '', under: 0, bareClear: 0, twice: 0, more: 0, cause: '', steps: 0, lowTicks: 0, clearTicks: 0, lowAt: null, clearAt: null };
  for (const knight of places) {
    const ride = still(w, knight, undefined, after);
    if (ride === null) continue;
    tally.places += 1;
    const here = `the knight at (${knight.x}, ${knight.y}): tells by loop ${ride.tells.join(', ')}; ticks under its low solid by loop ${ride.under.join(', ')}`;
    if (ride.under.some((n) => n > 0)) tally.under += 1;
    const clear = ride.tells.filter((n, l) => n === 0 && ride.under[l] === 0).length;
    const twice = ride.tells.some((n, l) => l > 0 && n === 0 && ride.tells[l - 1] === 0);
    tally.bareClear += clear;
    if (ride.tells.length > LOOPS) tally.more += 1;
    if (twice) tally.twice += 1;
    if ((clear > 0 || twice) && tally.cause === '') tally.cause = here;
    if (ride.tells.some((n) => n === 0)) {
      tally.bare += 1;
      if (tally.worst === '') tally.worst = `the knight at (${knight.x}, ${knight.y}): tells by loop ${ride.tells.join(', ')}`;
    }
    if (ride.tells.every((n) => n === 0)) tally.mute += 1;
    if (ride.faults.length > 0) {
      tally.faults += ride.faults.length;
      if (tally.worst === '') tally.worst = `the knight at (${knight.x}, ${knight.y}): ${ride.faults[0]}`;
    }
    if (ride.moved > EPS_L) tally.moved += 1;
    tally.farthest = Math.max(tally.farthest, ride.moved);
    tally.steps = Math.max(tally.steps, ride.steps);
    if (ride.lowTicks > tally.lowTicks) {
      tally.lowTicks = ride.lowTicks;
      tally.lowAt = knight;
    }
    if (ride.clearTicks > tally.clearTicks) {
      tally.clearTicks = ride.clearTicks;
      tally.clearAt = knight;
    }
    if (ride.idleS > tally.idleS) {
      tally.idleS = ride.idleS;
      tally.at = knight;
    }
  }
  return tally;
}

export const say = (w: Field, t: Tally, grain: number = GRAIN_L): string =>
  `READING the knight who stands still, ${w.shape} (${w.level} fight ${w.fight}, ${w.what}, a lattice of ${grain} L, ${LOOPS} loops a place): ${t.places} places; `
  + `with a loop in which nothing was told ${t.bare}${t.mute > 0 ? ` (in no loop at all ${t.mute})` : ''}; tells without their counted way out ${t.faults}; `
  + `the longest time between two attacks ${t.idleS.toFixed(2)} s${t.at ? ` (the knight at (${t.at.x.toFixed(2)}, ${t.at.y.toFixed(2)}))` : ''}; `
  + `places where the game's shove or a hit moved him ${t.moved}, ${t.farthest.toFixed(2)} L at the most`;

/** The reading of the land whose Breaker lays a low solid of its own, said after `say`'s. */
export const sayLow = (t: Tally): string =>
  `a low solid of the Breaker's own lay on him at ${t.under} places; loops with nothing told and no such solid on him at any tick ${t.bareClear}; `
  + `places with two loops running in which nothing was told ${t.twice}; places ridden one loop more, their last loop having told nothing, ${t.more}`;
