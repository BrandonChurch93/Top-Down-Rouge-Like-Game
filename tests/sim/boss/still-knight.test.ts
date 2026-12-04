/**
 * THE KNIGHT WHO STANDS STILL (the manager's BUILD-55, point 3, Dec 4, 2026, 9:44 AM MT, ruled in Brandon's
 * place: "ON NO FIELD IS THERE A PLACE WHERE A KNIGHT WHO STANDS STILL IS NEVER ATTACKED." "It is the boss's
 * place: a boss whose own body, with a wall or a corner, leaves its attacks no way out does not stand there
 * for a whole loop."; ENEMIES-bosses.md l.144, which stays whole: no tell without its way out, and l.145, the
 * rest in an attack's place, which is the plan's answer at one tell and not for a whole fight).
 *
 * THE MEASURE (the same point, c): the knight who stands still, on a lattice of 1 L over the walled fields'
 * corners and walls (the Walled Courtyard, the Bridge's rails), for the bodies of this frame in land 1 (the
 * Breaker, plain and stronger; the five roles are the roles' builder's and a lord the lords' builder's), and,
 * for its point d, for the giants of land 1 on their own fields, which have no map wall: the longest time
 * between two attacks, and no tell without its counted way out.
 *
 * The walls and the props are none of the test's: the field's own functions lay them (src/sim/field/solids.ts,
 * solidsWindow, solidsNear, freePlace; src/sim/field/maps.ts, boundsOf) in the state's list, the view set on
 * the knight (the camera's stand-in). The fights are the boss's own fixture, not the real loop: its knight is
 * moved by nothing, which is the knight of the measure.
 *
 * What is held, at every place of the lattice:
 *  - in each whole loop of the fight (from one opening's end to the next) one attack or more is told;
 *  - each tell begins with a way out that its check counted (the bag's `way`), and the place that counted
 *    lies clear of every solid of the list, of the boss's own body, of the map's walls and of the ring's wall
 *    by half of way_out_clear_L (l.144);
 *  - the knight is moved by nothing.
 *
 * Every number of the game is read by name; the grain, the count of loops and the tolerance are the test's.
 */
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { Bounds, LevelId, Vec } from '../../../src/sim/contract/index';
import { boundsOf, mapShape } from '../../../src/sim/field/maps';
import { freePlace, solidsNear, solidsWindow } from '../../../src/sim/field/solids';
import { bossBody, bossFixture, own, tick, warn } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture
 * from many places, not the real loop. No number of the game.
 */
const LATTICE_TEST_MS = 240_000;
vi.setConfig({ testTimeout: LATTICE_TEST_MS });

const DATA = bossFixture().data;
const BODY = DATA.number('rider_body_radius_L');
const CLEAR = DATA.number('way_out_clear_L');
const RING = DATA.number('boss_arena_radius_L');
/** The width of the arithmetic: the test's own, no number of the game. */
const EPS_L = 1 / 1_000_000;
/** The grain the lattice of the knight's places is laid by (the manager's "a lattice of 1 L"). */
const GRAIN_L = 1;
/** How many whole loops a fight is ridden from each place: the test's own count, no number of the game. */
const LOOPS = 3;
/** The land of the measure (the manager's "for each role of land 1 and its giants"). */
const LAND = 1;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

interface Field { level: LevelId; shape: string; bounds: Bounds | null; fight: number; what: string }

/** The fights of this frame in the land of the measure: a Breaker's (plain or stronger) or a giant's. */
function fields(kind: 'Breaker' | 'giant'): Field[] {
  const out: Field[] = [];
  for (const land of levels) {
    if (land.number !== LAND) continue;
    for (const lv of land.levels) lv.fights.forEach((x, fight) => {
      if (x.lord === true) return;
      const is = x.giantOf !== undefined ? 'giant' : x.role === 'Breaker' ? 'Breaker' : '';
      if (is !== kind) return;
      const level: LevelId = `LA${land.number}.${lv.level}`;
      const f = bossFixture({ level });
      const what = kind === 'giant' ? `the giant of ${String(x.giantOf)}` : x.strongerForm === true ? 'the stronger Breaker' : 'the Breaker';
      out.push({ level, shape: mapShape(f.state), bounds: boundsOf(f.state, f.ctx), fight, what });
    });
  }
  return out;
}

/** How far a place is inside the nearest wall of the map (less than 0: past it); no wall, no end. */
function insideWalls(b: Bounds | null, p: Vec): number {
  if (b === null) return Infinity;
  let least = Infinity;
  if (b.x0 !== null) least = Math.min(least, p.x - b.x0);
  if (b.x1 !== null) least = Math.min(least, b.x1 - p.x);
  if (b.y0 !== null) least = Math.min(least, p.y - b.y0);
  if (b.y1 !== null) least = Math.min(least, b.y1 - p.y);
  return least;
}

/** A fixture of a level whose field answers as the real field does for the solids. */
function fieldFixture(w: Field): BossFixture {
  const f = bossFixture({ level: w.level });
  if (w.bounds !== null) f.state.field.bounds = w.bounds;
  f.ctx.modules.field.freePlace = freePlace;
  f.ctx.modules.field.solidsNear = solidsNear;
  return f;
}

/** The field's window of the solids for a view set on the knight, as the field writes it each tick. */
function sight(f: BossFixture): void {
  f.state.view.x = f.state.rider.pos.x;
  f.state.view.y = f.state.rider.pos.y;
  solidsWindow(f.state, f.ctx);
}

interface Ride {
  /** The tells begun in each whole loop ridden. */
  tells: number[];
  /** The longest time between two attacks, in seconds: no tell, strike or recovery of the boss in it. */
  idleS: number;
  /** What a tell began without, in words; none where every tell had its counted way out. */
  faults: string[];
  /** How far the knight was moved. */
  moved: number;
}

/** The phases of the frame in which no attack of the boss is under way: it rests, stands open or walks up. */
const BETWEEN: ReadonlySet<string> = new Set(['rest', 'opening', 'approach', 'earned']);

/** One fight ridden from a place by a knight who stands still, LOOPS whole loops long. Null where the place is in a solid: no place of a ride. */
function still(w: Field, knight: Vec): Ride | null {
  const f = fieldFixture(w);
  f.state.rider.pos = { ...knight };
  f.state.rider.prev = { ...knight };
  sight(f);
  if (solidsOf(f.state).some((s) => solidGap(s.shape, knight.x, knight.y, BODY) < -EPS_L)) return null;
  warn(f, w.fight);
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && f.state.boss!.stage !== 'fight'; i++) {
    sight(f);
    tick(f);
  }
  if (f.state.boss!.stage !== 'fight') throw new Error(`${w.level}: the fight never started`);
  const ride: Ride = { tells: [], idleS: 0, faults: [], moved: 0 };
  const first = own(f).loop;
  let idle = 0;
  let before = own(f).phase;
  for (let i = 0; i < limit && own(f).loop < first + LOOPS; i++) {
    sight(f);
    tick(f);
    const o = own(f);
    const loop = o.loop - first;
    if (loop >= LOOPS) break;
    if (BETWEEN.has(o.phase)) idle += 1;
    else if (o.phase !== 'entry') idle = 0;
    ride.idleS = Math.max(ride.idleS, idle / f.data.stepHz);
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
  if (own(f).loop < first + LOOPS) throw new Error(`${w.level}: ${LOOPS} loops never ended`);
  for (let l = 0; l < LOOPS; l++) ride.tells[l] = ride.tells[l] ?? 0;
  ride.moved = away(f.state.rider.pos, knight);
  return ride;
}

/** The lattice of the knight's places on a field: every GRAIN_L from his edge on a wall; an open way is cut at a ring's width each side of the start. */
function lattice(b: Bounds | null): Vec[] {
  const span = (lo: number | null, hi: number | null): number[] => {
    const from = lo === null ? -RING : lo + BODY;
    const to = hi === null ? RING : hi - BODY;
    const out: number[] = [];
    for (let v = from; v < to; v += GRAIN_L) out.push(v);
    out.push(to);
    return out;
  };
  const out: Vec[] = [];
  for (const x of span(b?.x0 ?? null, b?.x1 ?? null)) for (const y of span(b?.y0 ?? null, b?.y1 ?? null)) out.push({ x, y });
  return out;
}

interface Tally { places: number; bare: number; faults: number; moved: number; idleS: number; at: Vec | null; worst: string }

/** The measure over a field's lattice: the places with a loop in which nothing was told, the tells without their way out, the longest time between two attacks. */
function measure(w: Field, places: readonly Vec[]): Tally {
  const tally: Tally = { places: 0, bare: 0, faults: 0, moved: 0, idleS: 0, at: null, worst: '' };
  for (const knight of places) {
    const ride = still(w, knight);
    if (ride === null) continue;
    tally.places += 1;
    if (ride.tells.some((n) => n === 0)) {
      tally.bare += 1;
      if (tally.worst === '') tally.worst = `the knight at (${knight.x}, ${knight.y}): tells by loop ${ride.tells.join(', ')}`;
    }
    if (ride.faults.length > 0) {
      tally.faults += ride.faults.length;
      if (tally.worst === '') tally.worst = `the knight at (${knight.x}, ${knight.y}): ${ride.faults[0]}`;
    }
    if (ride.moved > EPS_L) tally.moved += 1;
    if (ride.idleS > tally.idleS) {
      tally.idleS = ride.idleS;
      tally.at = knight;
    }
  }
  return tally;
}

const say = (w: Field, t: Tally): string =>
  `READING the knight who stands still, ${w.shape} (${w.level}, ${w.what}, a lattice of ${GRAIN_L} L, ${LOOPS} loops a place): ${t.places} places; `
  + `with a loop in which nothing was told ${t.bare}; tells without their counted way out ${t.faults}; `
  + `the longest time between two attacks ${t.idleS.toFixed(2)} s${t.at ? ` (the knight at (${t.at.x.toFixed(2)}, ${t.at.y.toFixed(2)}))` : ''}`;

describe('BUILD-55, point 3: on no field is there a place where a knight who stands still is never attacked', () => {
  const walled = fields('Breaker').filter((w) => w.bounds !== null);

  it('land 1 holds a Breaker on a Walled Courtyard and on a Bridge', () => {
    expect(walled.some((w) => w.bounds!.x0 !== null && w.bounds!.x1 !== null && w.bounds!.y0 !== null && w.bounds!.y1 !== null)).toBe(true);
    expect(walled.some((w) => (w.bounds!.x0 === null) !== (w.bounds!.y0 === null))).toBe(true);
  });

  it('the knight tucked in a Courtyard\'s corner is told at in every loop, each tell with its way out', () => {
    const w = walled.find((x) => x.bounds!.x0 !== null && x.bounds!.x1 !== null && x.bounds!.y0 !== null && x.bounds!.y1 !== null)!;
    const b = w.bounds!;
    for (const knight of [{ x: b.x1! - BODY, y: b.y1! - BODY }, { x: b.x0! + BODY, y: b.y1! - BODY }, { x: b.x1! - BODY, y: b.y0! + BODY }, { x: b.x0! + BODY, y: b.y0! + BODY }]) {
      const ride = still(w, knight)!;
      const what = `${w.level}, the knight in the corner (${knight.x}, ${knight.y})`;
      expect(ride.moved, `${what}: he is moved by nothing`).toBeLessThanOrEqual(EPS_L);
      expect(ride.faults, `${what}: no tell without its counted way out`).toEqual([]);
      for (let l = 0; l < LOOPS; l++) expect(ride.tells[l], `${what}: an attack is told in loop ${l + 1}`).toBeGreaterThan(0);
    }
  });

  for (const w of walled) {
    it(`${w.what} of ${w.level} (${w.shape}): from every place of the lattice an attack is told in every loop, each tell with its way out`, () => {
      const t = measure(w, lattice(w.bounds));
      console.log(say(w, t));
      expect(t.places).toBeGreaterThan(0);
      expect(t.moved, 'the knight is moved by nothing').toBe(0);
      expect(t.faults, `no tell without its counted way out (${t.worst})`).toBe(0);
      expect(t.bare, `no loop without an attack told (${t.worst})`).toBe(0);
    });
  }
});

describe('BUILD-55, point 3 d: a giant of land 1 on its own field, the knight standing still', () => {
  const giants = fields('giant');

  it('land 1 holds a giant, and none on a field with a map\'s wall', () => {
    expect(giants.length).toBeGreaterThan(0);
    expect(giants.filter((w) => w.bounds !== null)).toEqual([]);
  });

  for (const w of giants) {
    it(`${w.what} of ${w.level} fight ${w.fight} (${w.shape}): from every place of the lattice an attack is told in every loop, each tell with its way out`, () => {
      const t = measure(w, lattice(w.bounds));
      console.log(say(w, t));
      expect(t.places).toBeGreaterThan(0);
      expect(t.moved, 'the knight is moved by nothing').toBe(0);
      expect(t.faults, `no tell without its counted way out (${t.worst})`).toBe(0);
      expect(t.bare, `no loop without an attack told (${t.worst})`).toBe(0);
    });
  }
});
