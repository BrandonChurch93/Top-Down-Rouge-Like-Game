// R126 (the lead's ruling of Dec 4, 2026, 7:56 PM MT, on the measures of 7:55 PM MT): "R126 is the exact cut of
// the march; the beat and its row ev_no_place_retry_s are not built". The march is freeOutward of the director:
// a place a solid blocks is walked outward, a body's radius a step, and the field asked at each (the PICK at
// freeOutward: ENEMIES-behaviours.md l.29, "Skip blocked or unsafe points"). On a level with walls a place whose
// centre is past a wall, walked on away from it, is never free: the field holds a thing inside the walls
// (contract types.ts, Field.bounds: "The camera's clamp, the director's spawn points, the ring's slide and
// freePlace read it"). So the field is not asked there, and the march ends where it ended, by the same sums.
// The clauses, one test each:
//  (a) "the asks of field.freePlace counted in a waiting step at a Courtyard's top wall, under a bound made
//      from bodies x arcs x lays"; the lead's (ii): "written from the counts it is made of ... with no typed
//      number". The bound is held by a second of waiting steps together (one ask for each body of each lay of
//      each arc of each step), not by each step alone: a body whose place a wall holds, on a way along that
//      wall, is still asked at each point of its march, so a step may ask more (MEASURED Dec 4, 2026, 8:01 PM
//      MT at the middle of the top wall: 24 to 211 asks a step after the cut, 432 to 630 before it). The rider
//      stands in the corner of the top wall and the left, where the wait does not end (at the wall's middle a
//      lane along the wall is found within the second). MEASURED 8:04 PM MT in this test's second: 1,296 asks
//      after the cut, 53,659 before it, the bound 9,600;
//  (a1) a place whose centre is past a wall, walked away from it: the field is not asked once;
//  (a2) a place inside that a wall holds, walked out through the wall: asked while its centre is not past it;
//  (b) "freeOutward equal to the plain march over places and ways"; the lead's (i): "the plain march stays, in
//      the tests alone, as the judge of test (b) ... on every walled level of the game and not of land 1 alone";
//  (c) "on the real field a centre past a bound is never given back unmoved (what the cut stands on; reds if
//      the field moves)";
//  (d) a field with no such word is asked nothing and every place is free, with walls as without (as before).
// No number of the game is typed: every length is a setting's, every count a list's.
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { cos, sin } from '../../../src/core/math';
import { buildModules, createSim, levelId, solidsReach } from '../../../src/sim/index';
import type { Bounds, InputBody, Modules, RunStart, State, Vec } from '../../../src/sim/index';
import { STEER_GRID } from '../../../src/sim/contract/index';
import { EDGES_CLOCKWISE, EVENT_KINDS, freeOutward } from '../../../src/sim/director/index';
import { BED_SEEDS, start } from '../integration/bed';
import { RIDE_LIMIT_MS, makeBed } from './driver';

type Sim = ReturnType<typeof createSim>;
/** The director's own book, as far as these tests read it. */
interface Own { next: Record<string, number>; noPlace?: string[] }
const ownOf = (state: State): Own => state.director.own as unknown as Own;

const SEED = BED_SEEDS[0]!;
const TWO = 1 + 1;
const TURN = TWO * Math.PI;
/** The ways of the grid: this many bearings round the whole turn, the four straight ways among them. */
const WAYS = EDGES_CLOCKWISE.length * TWO;
/** How far from a wall's face a place of the grid lies, in the body's radii: under nought is inside. */
const OFF = [-(TWO + 1), -1, -1 / TWO, 0, 1 / TWO, 1, TWO + 1];
/** The four walls a map may have: the edge of the bounds, the axis it lies across, and the way out of it. */
const WALLS = [
  { edge: 'x0', axis: 'x', out: -1 },
  { edge: 'x1', axis: 'x', out: 1 },
  { edge: 'y0', axis: 'y', out: -1 },
  { edge: 'y1', axis: 'y', out: 1 },
] as const;

/** Every level of the game. */
const ALL = levels.flatMap((land) => land.levels.map((l) => ({ land: land.number, level: l.level })));

/** A level's run on the real modules, the asks of field.freePlace counted. */
function simOf(ref: { land: number; level: number }, more: Partial<RunStart> = {}): { sim: Sim; asks: { n: number }; real: NonNullable<Modules['field']['freePlace']> } {
  const modules = buildModules();
  const real = modules.field.freePlace!.bind(modules.field);
  const asks = { n: 0 };
  modules.field = { ...modules.field, freePlace: (state, ctx, pos, radius) => { asks.n += 1; return real(state, ctx, pos, radius); } };
  const sim = createSim({ ...start, level: levelId(ref), ...more } as RunStart, SEED, 'computer', modules);
  return { sim, asks, real };
}

/** Every body radius of the enemies' classes, each once. */
function radii(sim: Sim): number[] {
  const keys = Object.keys(sim.data.tables.settings).filter((k) => /^enemy_[a-z]+_body_radius_L$/.test(k)).sort();
  return [...new Set(keys.map((k) => sim.data.number(k as Parameters<Sim['data']['number']>[0])))];
}

/** How many points a march of this radius has at the most (the director's own count: the solids' window). */
const marchSteps = (sim: Sim, r: number): number => Math.ceil(solidsReach(sim.data) / r);

/**
 * THE PLAIN MARCH, the judge (the lead's (i)): the place asked when the field gives it back unmoved, else the
 * next one a radius on along the way, asked in its turn, as far as the solids' window reaches; the last where
 * none is free. The field is asked at every point.
 */
function plainMarch(w: { sim: Sim; real: NonNullable<Modules['field']['freePlace']> }, place: Vec, r: number, ux: number, uy: number): Vec {
  let at = place;
  const free = (p: Vec): boolean => { const got = w.real(w.sim.state, w.sim.ctx, p, r); return got.x === p.x && got.y === p.y; };
  for (let i = 0; i < marchSteps(w.sim, r) && !free(at); i++) at = { x: at.x + ux * r, y: at.y + uy * r };
  return at;
}

/** True when the centre is past a wall and the way does not lead back across it. */
function pastAWall(b: Bounds, at: Vec, ux: number, uy: number): boolean {
  return (b.x0 !== null && at.x < b.x0 && ux <= 0) || (b.x1 !== null && at.x > b.x1 && ux >= 0)
    || (b.y0 !== null && at.y < b.y0 && uy <= 0) || (b.y1 !== null && at.y > b.y1 && uy >= 0);
}

/** The places of the grid at one wall for one radius: across the wall's face by OFF, at two places along it. */
function placesAt(b: Bounds, wall: (typeof WALLS)[number], r: number): Vec[] {
  const face = b[wall.edge]!;
  const other = wall.axis === 'x' ? [b.y0, b.y1] : [b.x0, b.x1];
  // Along the wall: its middle, and half way to its far end; on a way with no end (a Bridge's length), the
  // middle of the map and a solids' window along it.
  const mid = other[0] !== null && other[1] !== null ? (other[0] + other[1]) / TWO : 0;
  const far = other[1] !== null ? (mid + other[1]) / TWO : mid + r * (TWO + 1) * (TWO + 1);
  const out: Vec[] = [];
  for (const along of [mid, far]) {
    for (const off of OFF) {
      const across = face + wall.out * off * r;
      out.push(wall.axis === 'x' ? { x: across, y: along } : { x: along, y: across });
    }
  }
  return out;
}

/** The ways of the grid, unit. */
const ways: Vec[] = Array.from({ length: WAYS }, (_v, n) => ({ x: cos((n * TURN) / WAYS), y: sin((n * TURN) / WAYS) }));

/** The levels with walls: those on whose state the field wrote bounds with an edge. */
const walled = ALL.filter((ref) => {
  const b = simOf(ref).sim.state.field.bounds;
  return b !== undefined && b !== null && WALLS.some((w) => b[w.edge] !== null);
});
/** The first level with a wall on every side: a Walled Courtyard. */
const court = walled.find((ref) => { const b = simOf(ref).sim.state.field.bounds!; return WALLS.every((w) => b[w.edge] !== null); })!;

describe('R126: the march of a place past a wall asks the field no more', () => {
  it('the game has levels with walls in every land, a Courtyard among them', () => {
    expect(new Set(walled.map((ref) => ref.land)).size).toBe(levels.length);
    expect(court).toBeDefined();
  });

  it('(a1) a place whose centre is past a wall, walked on away from it: the field is not asked once, and the place is the plain march\'s', { timeout: RIDE_LIMIT_MS }, () => {
    let seen = 0;
    for (const ref of walled.filter((w) => w.land === walled[0]!.land)) {
      const w = simOf(ref);
      const b = w.sim.state.field.bounds!;
      for (const wall of WALLS.filter((x) => b[x.edge] !== null)) {
        for (const r of radii(w.sim)) {
          for (const place of placesAt(b, wall, r)) {
            for (const way of ways) {
              if (!pastAWall(b, place, way.x, way.y)) continue;
              const judge = plainMarch(w, place, r, way.x, way.y);
              const before = w.asks.n;
              const got = freeOutward(w.sim.state, w.sim.ctx, place, r, way.x, way.y);
              expect(w.asks.n - before).toBe(0);
              expect([got.x, got.y]).toEqual([judge.x, judge.y]);
              seen += 1;
            }
          }
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('(a2) a place inside that a wall holds, walked out through the wall: the field is asked only while its centre is not past the wall', { timeout: RIDE_LIMIT_MS }, () => {
    let seen = 0;
    for (const ref of walled.filter((w) => w.land === walled[0]!.land)) {
      const w = simOf(ref);
      const b = w.sim.state.field.bounds!;
      for (const wall of WALLS.filter((x) => b[x.edge] !== null)) {
        for (const r of radii(w.sim)) {
          const way = wall.axis === 'x' ? { x: wall.out, y: 0 } : { x: 0, y: wall.out };
          // Half a radius inside the face: the body's circle is through the wall, so the field moves it.
          const place = placesAt(b, wall, r)[OFF.indexOf(-1 / TWO)]!;
          expect(pastAWall(b, place, way.x, way.y)).toBe(false);
          // The points of the march whose centre is not yet past the wall, by the march's own sums.
          let inside = 0;
          let at = place;
          for (let i = 0; i < marchSteps(w.sim, r) && !pastAWall(b, at, way.x, way.y); i++) {
            inside += 1;
            at = { x: at.x + way.x * r, y: at.y + way.y * r };
          }
          expect(inside).toBeLessThan(marchSteps(w.sim, r));
          const judge = plainMarch(w, place, r, way.x, way.y);
          const before = w.asks.n;
          const got = freeOutward(w.sim.state, w.sim.ctx, place, r, way.x, way.y);
          expect(w.asks.n - before).toBeGreaterThan(0);
          expect(w.asks.n - before).toBeLessThanOrEqual(inside);
          expect([got.x, got.y]).toEqual([judge.x, judge.y]);
          seen += 1;
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('(b) on every level of the game with walls, over places at each wall, every way and every body\'s radius: the place is the plain march\'s, to the last bit', { timeout: RIDE_LIMIT_MS }, () => {
    let seen = 0;
    let cut = 0;
    for (const ref of walled) {
      const w = simOf(ref);
      const b = w.sim.state.field.bounds!;
      for (const wall of WALLS.filter((x) => b[x.edge] !== null)) {
        for (const r of radii(w.sim)) {
          for (const place of placesAt(b, wall, r)) {
            for (const way of ways) {
              const judge = plainMarch(w, place, r, way.x, way.y);
              const before = w.asks.n;
              const got = freeOutward(w.sim.state, w.sim.ctx, place, r, way.x, way.y);
              if (!Object.is(got.x, judge.x) || !Object.is(got.y, judge.y)) {
                expect({ ref, place, r, way, got }).toEqual({ ref, place, r, way, got: judge });
              }
              // A place the field gives back as it is, is given as it is.
              if (judge === place) expect(got).toBe(place);
              if (w.asks.n - before < marchSteps(w.sim, r) && judge !== place) cut += 1;
              seen += 1;
            }
          }
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(cut).toBeGreaterThan(0);
  });

  it('(c) on the real field of every level with walls, a place whose centre is past a wall is never given back unmoved', { timeout: RIDE_LIMIT_MS }, () => {
    let seen = 0;
    for (const ref of walled) {
      const w = simOf(ref);
      const b = w.sim.state.field.bounds!;
      for (const wall of WALLS.filter((x) => b[x.edge] !== null)) {
        for (const r of radii(w.sim)) {
          for (const place of placesAt(b, wall, r)) {
            const past = wall.out * ((wall.axis === 'x' ? place.x : place.y) - b[wall.edge]!) > 0;
            if (!past) continue;
            // The same place and the places a march would walk to from it, straight out.
            let at = place;
            for (let i = 0; i < marchSteps(w.sim, r); i++) {
              const got = w.real(w.sim.state, w.sim.ctx, at, r);
              expect(got.x === at.x && got.y === at.y).toBe(false);
              at = wall.axis === 'x' ? { x: at.x + wall.out * r, y: at.y } : { x: at.x, y: at.y + wall.out * r };
              seen += 1;
            }
          }
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('(d) a field with no such word: a place past a wall is given as it is, as every place is', () => {
    const bed = makeBed();
    const v = bed.state.view;
    const r = radii(bed.sim as unknown as Sim)[0]!;
    bed.state.field.bounds = { x0: v.x - v.w, y0: v.y - v.h, x1: v.x + v.w, y1: v.y + v.h };
    expect(bed.sim.ctx.modules.field.freePlace).toBeUndefined();
    const place = { x: v.x + v.w + r, y: v.y };
    expect(freeOutward(bed.state, bed.sim.ctx, place, r, 1, 0)).toBe(place);
  });
});

/** The first answer to whatever the run asks (a hand of cards, a chest, a revive), so that the ride goes on. */
function answer(state: State): InputBody[] {
  const o = state.run.overlay;
  if (o === null || state.run.gateTick < o.inputFrom) return [];
  if (o.kind === 'hand') return o.banishAsk !== null ? [{ type: 'cancel' }] : o.cards.length === 0 ? [{ type: 'skip' }] : [{ type: 'pick', position: 0 }];
  if (o.kind === 'chest') return o.stage === 'choice' ? [{ type: 'prompt', prompt: 'chestChoice', choice: o.choices[0] ?? null }] : [{ type: 'prompt', prompt: 'chestCollect' }];
  return [{ type: 'prompt', prompt: 'revive', rise: true }];
}

describe('R126: a waiting step at a Courtyard\'s top wall', () => {
  it('(a) a stampede that is due and finds no place is asked at every step, with a new draw, and over a second of such steps the field is asked no more than once for each body of each lay of each arc of a step', { timeout: RIDE_LIMIT_MS }, () => {
    const KIND = 'stampede';
    expect(EVENT_KINDS).toContain(KIND);
    // Two rides of the same level and seed, step for step: in the one the stampede is due, in the other no
    // event is. What the one asks of the field over the other is the waiting event's.
    const due = simOf(court, { keptAlive: true, firstRun: false });
    const none = simOf(court, { keptAlive: true, firstRun: false });
    const both = [due, none];
    // Into the corner of the top wall and the left: there no lane has both its ends inside the walls, along
    // the top wall or across it, so the event waits as long as the rider stands there.
    const up: InputBody = { type: 'steer', x: 0, y: -STEER_GRID };
    const left: InputBody = { type: 'steer', x: -STEER_GRID, y: 0 };
    const step = (steer: InputBody[]): void => {
      for (const w of both) w.sim.step([...steer, ...answer(w.sim.state)]);
    };
    const never = (w: { sim: Sim }): void => {
      const own = ownOf(w.sim.state);
      const far = w.sim.data.level(w.sim.state.meta.start.level).lengthS;
      for (const k of Object.keys(own.next)) own.next[k] = far + far;
    };
    const hz = due.sim.data.stepHz;
    const cap = due.sim.ctx.ticks(due.sim.data.level(due.sim.state.meta.start.level).lengthS);
    // No event on the way: the rider is ridden straight up until the top wall holds him for a second, then
    // left along it until the left wall does.
    for (const way of [up, left]) {
      step([way]);
      let rode = 1;
      let stood = 0;
      while (stood < hz && rode < cap) {
        for (const w of both) never(w);
        const was = { ...due.sim.state.rider.pos };
        step([]);
        rode += 1;
        stood = due.sim.state.rider.pos.x === was.x && due.sim.state.rider.pos.y === was.y ? stood + 1 : 0;
      }
      expect(stood).toBe(hz);
    }
    const b = due.sim.state.field.bounds!;
    const rider = due.sim.state.rider.pos;
    // At the top wall and the left: nearer to each than half the view.
    expect(rider.y - b.y0!).toBeLessThan(due.sim.state.view.h / TWO);
    expect(rider.x - b.x0!).toBeLessThan(due.sim.state.view.w / TWO);
    // The stampede falls due now in the one ride.
    ownOf(due.sim.state).next[KIND] = due.sim.state.clock.wave / hz;
    const range = due.sim.data.tables.settings[`ev_${KIND}_size`]!.value as { from: number; to: number };
    // THE BOUND, from the counts it is made of: the arcs a lane is tried on (a quarter turn each: the screen's
    // edges), the lays of an arc (the lane as drawn, and the lane slid inside the walls: eventFits), and the
    // bodies of the largest group; over the steps of a second.
    const ARCS = EDGES_CLOCKWISE.length;
    const LAYS = ['the lane as drawn', 'the lane slid inside the walls'].length;
    const bound = ARCS * LAYS * range.to * hz;
    const stream = due.sim.ctx.stream('spawn.event');
    let all = 0;
    for (let n = 0; n < hz; n++) {
      for (const w of both) never(w);
      ownOf(due.sim.state).next[KIND] = Math.min(ownOf(due.sim.state).next[KIND]!, due.sim.state.clock.wave / hz);
      const before = [due.asks.n, none.asks.n];
      const draws = stream.draws;
      step([]);
      // The two rides stand as one: the waiting moves nothing of the run.
      expect(due.sim.state.rider.pos).toEqual(none.sim.state.rider.pos);
      expect(due.sim.state.enemies.length).toBe(none.sim.state.enemies.length);
      // It waits, unsaid, and was asked on this step with a new draw.
      expect(ownOf(due.sim.state).noPlace).toEqual([KIND]);
      expect(ownOf(none.sim.state).noPlace).toBeUndefined();
      expect(stream.draws).toBeGreaterThan(draws);
      all += due.asks.n - before[0]! - (none.asks.n - before[1]!);
    }
    expect(all).toBeLessThanOrEqual(bound);
    // The field is still asked of the places inside the walls.
    expect(all).toBeGreaterThan(0);
  });
});
