// The solid props of the Open Field in a boss's ring (game-plan/BALANCE-feel.md l.316 to l.332; l.326 "It blocks
// the rider and ground enemies", "A Breaker boss whose charge hits a pillar is stunned just as on the ring
// wall", "boss way-out checks treat pillars as solid so an attack's only safe gap never hides behind one"; lead
// rulings LR29 and LR71; ENEMIES-bosses.md l.144, l.145, l.263; the manager's rulings of Dec 2, 2026, 10:43 PM
// MT, Part 1 point 3 and B2). The solids are read from the state's list (the contract's solidsOf); a test
// stands its own there. Every size is the plan's: the settings prop_small_radius_L and prop_medium_radius_L,
// and the Long solid's length and depth of the data's views.
// The way out is found here by a search over a grid of places, not by the module's own arithmetic.
import { describe, expect, it } from 'vitest';
import { NEAR, TEST_WEAPON, at, bossBody, bossFixture, enter, events, hazard, hit, hookMeasure, own, phaseLog, planNumber, radians, rideTo, tick, until, untilPhase } from './helpers';
import { boss, ringSpot } from '../../../src/sim/boss/index';
import { proseNumber } from '../../../src/data/index';
import { moveRound, placeFree, pushOut, sharedStatus, solidCapsule, solidCircle, solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { BossFixture } from './helpers';
import type { Solid, Vec } from '../../../src/sim/contract/index';

/** The grid of the search: the step of a test between two places; no number of the game. */
const GRID_L = 1 / 32;
/** What the search may be off by: a few steps of its grid. */
const SLACK_L = GRID_L * 4;
/** The limit of a test that searches the grid many times, in ms: a loaded machine's, no number of the game. */
const SEARCH_LIMIT_MS = 120 * 1000;

const turn = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

function ringOf(f: BossFixture): { x: number; y: number; r: number } {
  return f.state.boss!.ring!;
}

function small(f: BossFixture, c: Vec, id = 1): Solid {
  return { id, class: 'small', shape: solidCircle(c.x, c.y, f.data.number('prop_small_radius_L')) };
}

function medium(f: BossFixture, c: Vec, id = 1): Solid {
  return { id, class: 'medium', shape: solidCircle(c.x, c.y, f.data.number('prop_medium_radius_L')) };
}

/** The Long solid, its length along an angle. */
function long(c: Vec, angle: number, id = 1): Solid {
  return { id, class: 'long', shape: solidCapsule(c.x, c.y, proseNumber('prop_long_length_L'), proseNumber('prop_long_depth_L'), angle) };
}

function stand(f: BossFixture, ...solids: Solid[]): void {
  f.state.field.solids = solids;
}

/** The clear ground between a body and the nearest solid of the list; Infinity with none. */
function clearOf(f: BossFixture, pos: Vec, radius: number): number {
  return Math.min(Infinity, ...solidsOf(f.state).map((s) => solidGap(s.shape, pos.x, pos.y, radius)));
}

/** Run to the last tick of the rest under way. */
function lastOfRest(f: BossFixture): void {
  until(f, () => own(f).phase === 'rest' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest');
}

/** Place the boss and the rider, and take one tick: the tick the next place of the loop is tried on. */
function lock(f: BossFixture, bossAt: Vec, riderAt: Vec): void {
  const b = bossBody(f);
  b.pos = { ...bossAt };
  b.prev = { ...bossAt };
  rideTo(f, riderAt);
  rideTo(f, riderAt);
  tick(f);
}

/** The giant on the last tick of the rest before a place of its second loop (plain tells). */
function giantBefore(step: number): BossFixture {
  const f = bossFixture();
  enter(f, 0);
  until(f, () => own(f).loop === 1 && own(f).phase === 'rest' && own(f).step === step - 1, 'the rest before the place');
  lastOfRest(f);
  return f;
}

/** The Ogre on the last tick of the rest before the Quake of its second loop (plain tells). */
function ogreBeforeQuake(): BossFixture {
  const f = bossFixture();
  enter(f, 1);
  until(f, () => own(f).loop === 1 && own(f).phase === 'recovery' && own(f).attack !== 'quake' && own(f).step > 0, 'the recovery before the Quake');
  untilPhase(f, 'rest');
  lastOfRest(f);
  return f;
}

/** The Ogre on the last tick of a rest after which its loop starts again at the Charge, with plain tells (the rest of a Rise again). */
function ogreBeforeCharge(): BossFixture {
  const f = bossFixture();
  enter(f, 1);
  untilPhase(f, 'tell');
  boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
  lastOfRest(f);
  return f;
}

/** The ticks of the land's rest and of the opening. */
const restTicks = (f: BossFixture): number => f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
const openTicks = (f: BossFixture): number => f.ctx.ticks(f.data.number('boss_opening_s'));

// ---------------------------------------------------------------------------------------------------
// The way out, by a search

/** How far the rider may ride in a tell before its strike. */
function reach(f: BossFixture, tellS: number): number {
  return (tellS - f.data.number('boss_reach_margin_s')) * f.data.number('knight_ride_speed_L_s');
}

/** True when the straight line between two places is clear of every solid for a body: a walk along it in steps of the grid. */
function lineClear(f: BossFixture, from: Vec, to: Vec, body: number): boolean {
  const n = Math.ceil(away(from, to) / (GRID_L / 2));
  for (let i = 0; i <= n; i++) {
    const p = { x: from.x + ((to.x - from.x) * i) / Math.max(1, n), y: from.y + ((to.y - from.y) * i) / Math.max(1, n) };
    // The line may graze a solid he leans on: the search's own width is forgiven.
    if (clearOf(f, p, body) < -NEAR * NEAR) return false;
  }
  return true;
}

/**
 * True when a knight steered straight at a place gets within `near` of it in so many ticks, slid along the
 * solids as the field slides him (the contract's moveRound) and held by the ring's wall: the module's PICK on
 * the path of l.144, written again.
 */
function rideGets(f: BossFixture, from: Vec, to: Vec, near: number, ticks: number): boolean {
  const ring = ringOf(f);
  const body = f.data.number('rider_body_radius_L');
  const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  const solids = solidsOf(f.state);
  let p = { ...from };
  for (let i = 0; i <= ticks; i++) {
    const d = away(p, to);
    if (d <= near) return true;
    if (i === ticks) return false;
    const step = Math.min(stride, d);
    const next = moveRound(solids, p.x, p.y, body, ((to.x - p.x) / d) * step, ((to.y - p.y) / d) * step);
    const out = away(next, ring);
    if (out > ring.r - body) {
      next.x = ring.x + ((next.x - ring.x) / out) * (ring.r - body);
      next.y = ring.y + ((next.y - ring.y) / out) * (ring.r - body);
    }
    if (clearOf(f, next, body) < -NEAR * NEAR || away(next, p) === 0) return false;
    p = next;
  }
  return false;
}

/**
 * True when the grid holds a way out for a rider: a place clear of the mark (the centre of a clear disk
 * boss_safe_gap_L / 2 or more from it), on the floor (way_out_clear_L / 2 or more from the ring's wall),
 * way_out_clear_L / 2 or more from every solid's edge, that his pivot gets within way_out_clear_L / 2 of in the
 * tell less boss_reach_margin_s: by the straight line, clear for his body, or by the ride. `slack` makes the
 * search more willing (above nothing) or less (below): the reach longer or shorter by it.
 */
function wayOutOnGrid(f: BossFixture, from: Vec, tellS: number, clearOfMark: (p: Vec) => boolean, slack: number): boolean {
  const ring = ringOf(f);
  const half = f.data.number('way_out_clear_L') / 2;
  const body = f.data.number('rider_body_radius_L');
  const can = reach(f, tellS) + slack;
  const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  const ticks = Math.floor(can / stride);
  const span = Math.ceil((can + half) / GRID_L);
  const rides: Vec[] = [];
  for (let i = -span; i <= span; i++) {
    for (let k = -span; k <= span; k++) {
      const p = { x: from.x + i * GRID_L, y: from.y + k * GRID_L };
      if (away(p, from) - half > can) continue;
      if (away(p, ring) > ring.r - half) continue;
      if (!clearOfMark(p)) continue;
      if (clearOf(f, p, 0) < half) continue;
      if (lineClear(f, from, p, body)) return true;
      rides.push(p);
    }
  }
  // The places a solid stands before: the ride is tried on a thinner grid of them (a ride is many steps).
  const THIN = 4;
  return rides.some((p, i) => i % THIN === 0 && rideGets(f, from, p, half, ticks));
}

/** What the search says: true or false when it says so by more than its own width, null on the edge between the two. */
function seen(f: BossFixture, from: Vec, tellS: number, clearOfMark: (p: Vec) => boolean): boolean | null {
  const willing = wayOutOnGrid(f, from, tellS, clearOfMark, SLACK_L);
  const strict = wayOutOnGrid(f, from, tellS, clearOfMark, -SLACK_L);
  return willing === strict ? willing : null;
}

describe('the way-out check counts a solid prop as a solid (BALANCE-feel.md l.326; LR29, LR71)', () => {
  it("the giant's Warcry is told where the search finds a way out past the solids and is swapped where it finds none: solids of the three classes, before the rider, beside him and behind", () => {
    const f = giantBefore(2);
    const ring = ringOf(f);
    const centre = { x: ring.x, y: ring.y };
    const cry = planNumber('giant.warcry.radius_L');
    const tellS = planNumber('giant.warcry.tell_s');
    const fromDamage = f.data.number('boss_safe_gap_L') / 2;
    const half = f.data.number('way_out_clear_L') / 2;
    const clearOfCry = (p: Vec): boolean => away(p, centre) >= cry + fromDamage;
    // From this far out the rider gets clear of the cry in an open ring (wayout.test.ts).
    const least = cry + fromDamage - reach(f, tellS) - half;
    expect(least).toBeGreaterThan(0);
    const snap = structuredClone(f.state);
    const said = { told: 0, swapped: 0, edge: 0, shut: 0 };
    const STEPS = 3;
    for (let i = 1; i <= STEPS; i++) {
      // The rider between the nearest place that gets him out in the open ring and the cry's edge.
      const riderAt = at(centre, 0, least + ((cry - least) * i) / (STEPS + 1));
      const out = cry + fromDamage;
      const blocks: Solid[][] = [
        [],
        // On his line out, where his clear disk would stand; nearer; and behind him.
        [small(f, at(centre, 0, out))],
        [medium(f, at(centre, 0, out))],
        [long(at(centre, 0, out), Math.PI / 2)],
        [long(at(centre, 0, out), 0)],
        [medium(f, at(riderAt, 0, f.data.number('rider_body_radius_L') + f.data.number('prop_medium_radius_L')))],
        [long(at(riderAt, 0, f.data.number('rider_body_radius_L') + proseNumber('prop_long_depth_L') / 2), Math.PI / 2)],
        [small(f, at(riderAt, Math.PI / 2, f.data.number('rider_body_radius_L') + f.data.number('prop_small_radius_L')))],
        [medium(f, at(centre, Math.PI, out))],
        // Two: one on his line out and one beside it.
        [medium(f, at(centre, 0, out)), medium(f, at(at(centre, 0, out), Math.PI / 2, f.data.number('prop_min_gap_L')), 2)],
      ];
      let open: boolean | null = null;
      for (const solids of blocks) {
        f.state = structuredClone(snap);
        stand(f, ...solids);
        const way = seen(f, riderAt, tellS, clearOfCry);
        lock(f, centre, riderAt);
        expect(own(f).phase).toBe('tell');
        if (solids.length === 0) open = way;
        if (way === null) {
          said.edge += 1;
          continue;
        }
        expect(own(f).attack, `rider ${i}, solids ${JSON.stringify(solids)}`).toBe(way ? 'warcry' : 'hook');
        if (way) said.told += 1;
        else said.swapped += 1;
        if (open === true && !way) said.shut += 1;
      }
    }
    // Both were seen, and a solid that shut a way out the open ring had.
    expect(said.told).toBeGreaterThan(0);
    expect(said.swapped).toBeGreaterThan(0);
    expect(said.shut).toBeGreaterThan(0);
    // The search itself said so nearly every time.
    expect(said.edge).toBeLessThan((said.told + said.swapped) / 4);
  }, SEARCH_LIMIT_MS);

  it("the Quake's gap is not told onto a place a solid hides: with a solid where the card puts the way out, the gap turns to the first the search finds one in, or the Ogre plays its Charge", () => {
    const f = ogreBeforeQuake();
    const ring = ringOf(f);
    const centre = { x: ring.x, y: ring.y };
    const tellS = f.data.number('breaker.quake.tell_s');
    const halfGap = radians(f.data.number('breaker.quake.gap_deg')) / 2;
    const offset = radians(f.data.number('breaker.quake.gap_offset_deg'));
    const step = radians(planNumber('breaker.quake.gap_turn_step_deg'));
    const fromDamage = f.data.number('boss_safe_gap_L') / 2;
    /** Clear of the band whose gap has its middle at an angle from the Ogre: boss_safe_gap_L / 2 from both of the gap's edges. */
    const inGap = (mid: number) => (p: Vec): boolean => {
      const a = Math.abs(turn(Math.atan2(p.y - centre.y, p.x - centre.x) - mid));
      return a <= halfGap && away(p, centre) * Math.sin(halfGap - a) >= fromDamage;
    };
    const snap = structuredClone(f.state);
    const said = { stayed: 0, turned: 0, charged: 0, bySolid: 0, bent: 0 };
    // The rider on a line from the Ogre at the ring's middle; the second loop's gap starts a quarter turn to his left.
    for (const out of [planNumber('breaker.quake.gap_from_L') / 2, planNumber('breaker.quake.gap_from_L'), ring.r / 2]) {
      const riderAt = at(centre, 0, out);
      // Where the card's gap starts to count, on its middle line: the nearest of its places to an Ogre.
      const first = at(centre, offset, planNumber('breaker.quake.gap_from_L'));
      // The gap's turn in the open ring, in steps of its card.
      let plain = -1;
      for (const solids of [[], [medium(f, first)], [long(first, 0)], [long(at(centre, offset / 2, ring.r / 2), offset / 2 + Math.PI / 2)]] as Solid[][]) {
        f.state = structuredClone(snap);
        stand(f, ...solids);
        // What the search says of each gap, from the card's own toward the rider.
        const ways: (boolean | null)[] = [];
        for (let k = 0; offset - k * step > -step; k++) ways.push(seen(f, riderAt, tellS, inGap(Math.max(0, offset - k * step))));
        lock(f, centre, riderAt);
        expect(own(f).phase).toBe('tell');
        const firstSure = ways.findIndex((w) => w !== false);
        if (own(f).attack === 'charge') {
          // No gap had a way out the search is sure of.
          expect(ways.every((w) => w !== true), `rider ${out}, solids ${JSON.stringify(solids)}: ${ways}`).toBe(true);
          said.charged += 1;
          expect(solids.length).toBeGreaterThan(0);
          said.bySolid += 1;
          continue;
        }
        expect(own(f).attack).toBe('quake');
        const s = hazard(f).shape as { kind: 'sector'; dir: number };
        const k = Math.round((offset - turn(s.dir + Math.PI - 0)) / step);
        expect(turn(s.dir + Math.PI)).toBeCloseTo(Math.max(0, offset - k * step));
        // The gap it locked has a way out by the search, and no gap of a smaller turn had one. Or the way
        // kept at the lock is a bent one: a ride round a solid, which this file's search of straight lines
        // does not read (the keeper's row O3090, the lead's ruling of Dec 11, 2026, 4:24 AM MT, "A path is any
        // path"; wayout-bent-ride.test.ts rides every such way again). Only a solid bends a way.
        if (ways[k] === false) {
          expect(own(f).way?.turn, `rider ${out}, solids ${JSON.stringify(solids)}: ${ways}`).toBeDefined();
          expect(solids.length).toBeGreaterThan(0);
          said.bent += 1;
        } else expect(firstSure).toBeGreaterThanOrEqual(0);
        for (let j = 0; j < k; j++) expect(ways[j], `rider ${out}, gap ${j} of ${ways}`).not.toBe(true);
        if (k === 0) said.stayed += 1;
        else said.turned += 1;
        // A turn past the open ring's is the solid's.
        if (solids.length === 0) plain = k;
        else if (k > plain) said.bySolid += 1;
        expect(k).toBeGreaterThanOrEqual(plain);
      }
    }
    expect(said.stayed).toBeGreaterThan(0);
    expect(said.turned + said.charged).toBeGreaterThan(0);
    expect(said.bySolid).toBeGreaterThan(0);
    // A gap kept by a bent way was seen.
    expect(said.bent).toBeGreaterThan(0);
  }, SEARCH_LIMIT_MS);

  it('a knight who leans on a solid that stands by the ring wall has a way out along the wall: the Charge is told at him', () => {
    const f = ogreBeforeCharge();
    const ring = ringOf(f);
    const body = f.data.number('rider_body_radius_L');
    // The rider on the wall, a small solid against him on the ring's side: the slot is his body wide.
    const riderAt = at(ring, 0, ring.r - body);
    stand(f, small(f, at(ring, 0, ring.r - 2 * body - f.data.number('prop_small_radius_L'))));
    expect(clearOf(f, riderAt, body)).toBeCloseTo(0);
    // No straight line from him to a place a clear disk fits leaves the solid alone ...
    lock(f, at(ring, Math.PI / 2, ring.r / 2), riderAt);
    // ... and steered at one he slides along the solid and out.
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('charge');
  });
});

describe("a rest in an attack's place, the knight pinned against the ring wall by a block (ENEMIES-bosses.md l.145; the manager's ruling of Dec 2, 2026, 10:43 PM MT, Part 1 point 3)", () => {
  /**
   * The knight wedged: on the ring's wall, a Long solid lying along the wall against him. The slot between the
   * two is his body wide where he stands and narrower to both sides, so he rides nowhere.
   */
  function wedge(f: BossFixture): Vec {
    const ring = ringOf(f);
    const body = f.data.number('rider_body_radius_L');
    stand(f, long(at(ring, 0, ring.r - 2 * body - proseNumber('prop_long_depth_L') / 2), Math.PI / 2));
    const riderAt = at(ring, 0, ring.r - body);
    expect(clearOf(f, riderAt, body)).toBeCloseTo(0);
    return riderAt;
  }

  it('a named boss: the rest takes the place of each attack and the loop goes on as written, its own rest after it; through a whole loop five rests and the opening, and no mark is laid', () => {
    const f = ogreBeforeQuake();
    const ring = ringOf(f);
    const riderAt = wedge(f);
    const marks = f.state.hazards.length;
    // The Quake's place: no gap in reach, its swap the Charge has no way out, the rest takes the place.
    lock(f, { x: ring.x, y: ring.y }, riderAt);
    expect(own(f).phase).toBe('rest');
    expect(own(f).attack).toBe('');
    const loop = own(f).loop;
    const rest = restTicks(f);
    const open = openTicks(f);
    const log = phaseLog(f, () => own(f).loop === loop + 2);
    expect(log.map((p) => [p.phase, p.attack, p.loop, p.ticks])).toEqual([
      ['rest', '', loop, rest],
      ['opening', 'charge', loop, open],
      // The whole loop after it: the Charge's place and its rest, the second place and its rest, the Quake's place.
      ['rest', '', loop + 1, rest],
      ['rest', 'charge', loop + 1, rest],
      ['rest', '', loop + 1, rest],
      ['rest', 'charge', loop + 1, rest],
      ['rest', '', loop + 1, rest],
      ['opening', 'charge', loop + 1, open],
    ]);
    expect(f.state.hazards.length).toBe(marks);
    // The Ogre gave ground through its rests (index.ts, giveGround; the manager's BUILD-55, point 3): set on
    // the ring's middle, it stands there, and walks at him in none of them. Never in the block. He is pinned
    // by the block and the ring's wall and not by its body, so no way opens: the rests go on (l.145).
    expect(away(bossBody(f).pos, ring)).toBeLessThanOrEqual(NEAR);
    expect(clearOf(f, bossBody(f).pos, bossBody(f).radius)).toBeGreaterThan(-NEAR);
  });

  it("a giant's inherited slot: the Hook that fails the check is a When that does not hold; the slot stays open for its move's length with no rest laid in it, and the Hook is told on the first tick the knight is out", () => {
    const f = giantBefore(1);
    const ring = ringOf(f);
    const riderAt = wedge(f);
    const b = bossBody(f);
    // The giant on the ring's side of the block, against it: the rider is in the Hook's range.
    const giantAt = at(ring, 0, ring.r - 2 * f.data.number('rider_body_radius_L') - proseNumber('prop_long_depth_L') - b.radius - NEAR);
    expect(away(giantAt, riderAt)).toBeLessThan(hookMeasure('When', 'L'));
    const marks = f.state.hazards.length;
    lock(f, giantAt, riderAt);
    expect(own(f).phase).toBe('approach');
    expect(own(f).attack).toBe('hook');
    const slot = f.ctx.ticks(hookMeasure('Tell', 's')) + f.ctx.ticks(hookMeasure('Strike', 's')) + f.ctx.ticks(hookMeasure('Recovery', 's'));
    expect(own(f).until - f.state.clock.tick).toBe(slot);
    // Some of the slot goes by: the giant walks at him, the block in its way, and tells nothing.
    const waited = Math.floor(slot / 2);
    for (let i = 0; i < waited; i++) {
      tick(f);
      expect(own(f).phase).toBe('approach');
      expect(clearOf(f, b.pos, b.radius)).toBeGreaterThan(-NEAR);
    }
    expect(f.state.hazards.length).toBe(marks);
    // The knight out of the wedge, on open floor in the Hook's range.
    rideTo(f, at(b.pos, Math.PI, hookMeasure('When', 'L') / 2));
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('hook');
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(hookMeasure('Tell', 's')));
  });

  it("a giant's slot that closes on a wedged knight is passed to the land's rest; at the last place the rest takes the Warcry's place and the opening follows", () => {
    const f = giantBefore(1);
    const ring = ringOf(f);
    const riderAt = wedge(f);
    const b = bossBody(f);
    const giantAt = at(ring, 0, ring.r - 2 * f.data.number('rider_body_radius_L') - proseNumber('prop_long_depth_L') - b.radius - NEAR);
    lock(f, giantAt, riderAt);
    const loop = own(f).loop;
    const slot = f.ctx.ticks(hookMeasure('Tell', 's')) + f.ctx.ticks(hookMeasure('Strike', 's')) + f.ctx.ticks(hookMeasure('Recovery', 's'));
    const log = phaseLog(f, () => own(f).loop === loop + 1);
    expect(log.map((p) => [p.phase, p.attack, p.ticks])).toEqual([
      ['approach', 'hook', slot],
      ['rest', 'hook', restTicks(f)],
      ['rest', '', restTicks(f)],
      ['opening', 'hook', openTicks(f)],
    ]);
  });
});

describe("the Breaker's Charge and a solid (BALANCE-feel.md l.326; ENEMIES-bosses.md l.263)", () => {
  /** The Ogre half-way out to one side, the rider at the ring's middle: the lane runs along the line through the two. */
  function charge(solids: (f: BossFixture, ogreAt: Vec) => Solid[]): BossFixture {
    const f = ogreBeforeCharge();
    const ring = ringOf(f);
    const ogreAt = at(ring, Math.PI, ring.r / 2);
    stand(f, ...solids(f, ogreAt));
    lock(f, ogreAt, { x: ring.x, y: ring.y });
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('charge');
    return f;
  }

  it('a lane that meets a solid ends where the body meets it; the run takes less time, and the Wall Stun follows as at the ring wall', () => {
    const open = charge(() => []);
    const f = charge((g) => [medium(g, at(ringOf(g), 0, ringOf(g).r / 2))]);
    const b = bossBody(f);
    const ring = ringOf(f);
    // From the Ogre's place to the solid's edge, less the body.
    const lane = ring.r - f.data.number('prop_medium_radius_L') - b.radius;
    expect(own(f).lane).toBeCloseTo(lane);
    expect(own(f).toWall).toBe(true);
    expect(lane).toBeLessThan(own(open).lane);
    const h = hazard(f);
    expect(h.endAt - h.liveAt).toBe(f.ctx.ticks(lane / f.data.number('breaker.charge.pace_L_per_s')));
    const log = phaseLog(f, () => own(f).step > 0);
    expect(log.map((p) => p.phase)).toEqual(['tell', 'strike', 'wallStun']);
    expect(log[log.length - 1]!.ticks).toBe(f.ctx.ticks(f.data.number('breaker.wall_stun_s')));
  });

  it('the stunned Ogre stands against the solid, open for breaker.wall_stun_s', () => {
    const f = charge((g) => [medium(g, at(ringOf(g), 0, ringOf(g).r / 2))]);
    const b = bossBody(f);
    untilPhase(f, 'wallStun');
    expect(clearOf(f, b.pos, b.radius)).toBeCloseTo(0);
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.boss!.openUntil).toBe(f.state.clock.tick + f.ctx.ticks(f.data.number('breaker.wall_stun_s')));
  });

  it('a solid the body passes clear of does not end the lane; one it brushes does', () => {
    const open = charge(() => []);
    for (const [more, ends] of [[NEAR, false], [-NEAR, true]] as const) {
      // Beside the lane's line, the body's radius and a little more or less from the solid's edge.
      const f = charge((g, ogreAt) => [medium(g, at(at(ogreAt, 0, ringOf(g).r), Math.PI / 2, g.data.number('prop_medium_radius_L') + bossBody(g).radius + more))]);
      if (ends) {
        expect(own(f).toWall).toBe(true);
        expect(own(f).lane).toBeLessThan(own(open).lane);
      } else {
        expect(own(f).toWall).toBe(own(open).toWall);
        expect(own(f).lane).toBe(own(open).lane);
      }
    }
  });

  it('an Ogre that leans on a solid behind it or beside it charges away as in the open ring', () => {
    const open = charge(() => []);
    for (const side of [Math.PI, Math.PI / 2, -Math.PI / 2]) {
      const f = charge((g, ogreAt) => [medium(g, at(ogreAt, side, g.data.number('prop_medium_radius_L') + bossBody(g).radius))]);
      expect(clearOf(f, bossBody(f).pos, bossBody(f).radius)).toBeCloseTo(0);
      expect(own(f).toWall).toBe(own(open).toWall);
      expect(own(f).lane).toBe(own(open).lane);
    }
  });
});

describe("a solid stops the boss's walk as it stops a ground body's (BALANCE-feel.md l.326; LR71)", () => {
  /** The giant resting, for as long as a test walks it: its rest is laid again before it ends. */
  function walkOn(f: BossFixture, ticks: number, each: () => void): void {
    for (let i = 0; i < ticks; i++) {
      if (own(f).phase !== 'rest' || own(f).until - f.state.clock.tick <= 1) boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
      tick(f);
      expect(own(f).phase).toBe('rest');
      each();
    }
  }

  /** The ticks a body takes across the whole ring at the giant's walk: long enough for a walk round a solid. */
  function acrossTicks(f: BossFixture): number {
    return f.ctx.ticks((2 * ringOf(f).r) / (f.data.number('speed_walk') * f.data.number('knight_ride_speed_L_s')));
  }

  function resting(): BossFixture {
    const f = bossFixture();
    enter(f, 0);
    // The rest of a Rise again, laid in the fight: the giant walks at the knight through it.
    untilPhase(f, 'tell');
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    return f;
  }

  // The walk has a ground body's feelers (BALANCE-feel.md l.331; ENEMIES-behaviours.md l.25; J STEER, the
  // lead's order of Dec 3, 2026, 1:15 AM MT): a solid felt in the way is walked round on its nearer free
  // side, the side kept until the way to the knight opens. Before J STEER the walk only slid along an edge,
  // and the flat side of a Long solid across its way stopped it: these tests then asked that it met the
  // solid, and of the Long solid across the way and of the corner no more than that it never stood in it.
  // They ask more now: it feels the solid, is never in it, and comes to the knight.
  it('the giant walks round a solid that stands in its way, never into it, and comes to the knight: the two round solids, and the Long solid end on', () => {
    for (const make of [(f: BossFixture, c: Vec) => small(f, c), (f: BossFixture, c: Vec) => medium(f, c), (_f: BossFixture, c: Vec) => long(c, 0)]) {
      const f = resting();
      const ring = ringOf(f);
      const b = bossBody(f);
      const from = at(ring, Math.PI, ring.r / 2);
      const riderAt = at(ring, 0, ring.r / 2);
      b.pos = { ...from };
      b.prev = { ...from };
      rideTo(f, riderAt);
      // A little off its line, so that one side is the nearer way round.
      stand(f, make(f, at(ring, Math.PI / 2, f.data.number('rider_body_radius_L'))));
      expect(clearOf(f, from, b.radius)).toBeGreaterThan(0);
      let felt = false;
      walkOn(f, acrossTicks(f), () => {
        expect(clearOf(f, b.pos, b.radius)).toBeGreaterThan(-NEAR);
        if (own(f).round !== 0) {
          felt = true;
          // The nearer free side: the solid's middle lies above its line, so it passes below.
          expect(b.pos.y).toBeLessThanOrEqual(from.y + NEAR);
        }
      });
      expect(felt).toBe(true);
      expect(own(f).round).toBe(0);
      expect(away(b.pos, riderAt)).toBeCloseTo(b.radius + f.data.number('rider_body_radius_L'));
    }
  });

  it('a Long solid that lies across its way is walked round by its nearer end: never in the solid, on any tick, and it comes to the knight', () => {
    for (const angle of [Math.PI / 2, Math.PI / 4]) {
      const f = resting();
      const ring = ringOf(f);
      const b = bossBody(f);
      const from = at(ring, Math.PI, ring.r / 2);
      const riderAt = at(ring, 0, ring.r / 2);
      b.pos = { ...from };
      b.prev = { ...from };
      rideTo(f, riderAt);
      stand(f, long(at(ring, Math.PI / 2, f.data.number('rider_body_radius_L')), angle));
      let felt = false;
      walkOn(f, acrossTicks(f), () => {
        expect(clearOf(f, b.pos, b.radius)).toBeGreaterThan(-NEAR);
        if (own(f).round !== 0) felt = true;
      });
      expect(felt).toBe(true);
      expect(away(b.pos, riderAt)).toBeCloseTo(b.radius + f.data.number('rider_body_radius_L'));
    }
  });

  it('a slot between a solid and the ring wall, narrower than its body: it stays in the ring and out of the solid on every tick, walks round the solid by the side away from the wall, and comes to the knight beyond', () => {
    const f = resting();
    const ring = ringOf(f);
    const b = bossBody(f);
    // A slot between the wall and a solid, narrower than the giant; the knight beyond it along the wall.
    stand(f, medium(f, at(ring, 0, ring.r - b.radius - f.data.number('prop_medium_radius_L'))));
    const from = at(ring, -Math.PI / 4, ring.r - b.radius);
    const riderAt = at(ring, Math.PI / 4, ring.r - f.data.number('rider_body_radius_L'));
    b.pos = { ...from };
    b.prev = { ...from };
    rideTo(f, riderAt);
    let felt = false;
    walkOn(f, acrossTicks(f), () => {
      expect(clearOf(f, b.pos, b.radius)).toBeGreaterThan(-NEAR);
      expect(away(b.pos, ring)).toBeLessThanOrEqual(ring.r - b.radius + NEAR);
      if (own(f).round !== 0) felt = true;
    });
    expect(felt).toBe(true);
    expect(away(b.pos, riderAt)).toBeCloseTo(b.radius + f.data.number('rider_body_radius_L'));
  });

  it('the kept side shut by the ring wall: with the solid\'s middle on the wall\'s side of a slot too narrow for it, it turns to the solid\'s other side, once, and comes to the knight', () => {
    const f = resting();
    const ring = ringOf(f);
    const b = bossBody(f);
    // The solid stands off the wall by less than the giant's width, its middle on the inner side of the
    // giant's line: the nearer free side is the slot at the wall, and the slot is shut.
    const prop = f.data.number('prop_medium_radius_L');
    stand(f, medium(f, at(ring, 0, ring.r - prop - b.radius)));
    const from = at(ring, -Math.PI / 8, ring.r - b.radius);
    const riderAt = at(ring, Math.PI / 8, ring.r - f.data.number('rider_body_radius_L'));
    b.pos = { ...from };
    b.prev = { ...from };
    rideTo(f, riderAt);
    let turned = false;
    walkOn(f, acrossTicks(f), () => {
      expect(clearOf(f, b.pos, b.radius)).toBeGreaterThan(-NEAR);
      expect(away(b.pos, ring)).toBeLessThanOrEqual(ring.r - b.radius + NEAR);
      if (own(f).roundTurned) turned = true;
    });
    expect(turned).toBe(true);
    expect(away(b.pos, riderAt)).toBeCloseTo(b.radius + f.data.number('rider_body_radius_L'));
  });

  it('with no solid on the list the walk is the walk of the open ring, to the bit', () => {
    const paths: Vec[][] = [];
    for (const far of [false, true]) {
      const f = resting();
      const ring = ringOf(f);
      const b = bossBody(f);
      // A solid the body never comes near, across the ring from its walk.
      if (far) stand(f, medium(f, at(ring, Math.PI / 2, ring.r)));
      const from = at(ring, Math.PI, ring.r / 2);
      b.pos = { ...from };
      b.prev = { ...from };
      rideTo(f, at(ring, 0, ring.r / 2));
      const path: Vec[] = [];
      walkOn(f, acrossTicks(f), () => path.push({ ...b.pos }));
      paths.push(path);
    }
    expect(paths[1]).toEqual(paths[0]);
  });
});

describe("where the boss stands as it enters (ENEMIES-bosses.md l.79; ENEMIES-behaviours.md l.29; the manager's B2 of Dec 2, 2026, 10:43 PM MT)", () => {
  /** A fixture whose field answers freePlace: the place pushed out of every solid of the list for that radius, and what it was asked. */
  function withFreePlace(): { f: BossFixture; asked: { pos: Vec; radius: number }[] } {
    const f = bossFixture();
    const asked: { pos: Vec; radius: number }[] = [];
    f.ctx.modules.field.freePlace = (state, _ctx, pos, radius) => {
      asked.push({ pos: { ...pos }, radius });
      let p = { x: pos.x, y: pos.y };
      for (const s of solidsOf(state)) p = pushOut(s.shape, p.x, p.y, radius);
      return p;
    };
    return { f, asked };
  }

  it("the field's freePlace is handed the body's own radius; with no solid there the boss stands at its marker's point of the wall", () => {
    for (const fight of [0, 1]) {
      const plain = bossFixture();
      const there = { ...enter(plain, fight).pos };
      const { f, asked } = withFreePlace();
      const b = enter(f, fight);
      expect(b.pos).toEqual(there);
      expect(asked).toEqual([{ pos: there, radius: b.radius }]);
      expect(b.radius).toBe(f.data.number(fight === 0 ? 'enemy_giant_body_radius_L' : 'enemy_boss_body_radius_L'));
    }
  });

  it("with a solid on its marker's point it stands at the nearest place round the wall that is free of it: inside the wall, clear of the solid by its body, boss_entry_min_L or more from the knight, on its marker's side", () => {
    for (const fight of [0, 1]) {
      for (const make of [(f: BossFixture, c: Vec) => small(f, c), (f: BossFixture, c: Vec) => medium(f, c), (_f: BossFixture, c: Vec) => long(c, 0)]) {
        const plain = bossFixture();
        const there = { ...enter(plain, fight).pos };
        const ringThere = ringOf(plain);
        const { f, asked } = withFreePlace();
        // The solid on the way from the ring's middle to the marker's point, as near the wall as it may stand
        // with no slide of the ring (ringSpot: way_out_clear_L inside the wall): the body's place at the wall is
        // then not free of it.
        const clear = f.data.number('way_out_clear_L');
        const keep = f.data.number('boss_arena_slide_keep_inside_L');
        const knight = f.state.rider.pos;
        let back = 0;
        let solid = make(f, there);
        while (away(ringSpot([solid], knight, ringThere.r, clear, keep), knight) > 0) {
          back += NEAR;
          solid = make(f, at(there, own(plain).side > 0 ? Math.PI : 0, back));
        }
        expect(back).toBeLessThan(ringThere.r / 2);
        expect(placeFree([solid], there.x, there.y, enter(bossFixture(), fight).radius)).toBe(false);
        stand(f, solid);
        const b = enter(f, fight);
        const ring = ringOf(f);
        expect({ x: ring.x, y: ring.y }).toEqual({ x: ringThere.x, y: ringThere.y });
        expect(b.pos).not.toEqual(there);
        expect(placeFree(solidsOf(f.state), b.pos.x, b.pos.y, b.radius, -NEAR)).toBe(true);
        expect(away(b.pos, ring)).toBeLessThanOrEqual(ring.r - b.radius + NEAR);
        expect(away(b.pos, f.state.rider.pos)).toBeGreaterThanOrEqual(f.data.number('boss_entry_min_L'));
        expect((b.pos.x - ring.x) * own(f).side).toBeGreaterThan(0);
        expect(asked[0]).toEqual({ pos: there, radius: b.radius });
        expect(asked.every((a) => a.radius === b.radius)).toBe(true);
        expect(b.prev).toEqual(b.pos);
      }
    }
  });
});

describe("the contract's revision 2 on the boss's own events", () => {
  it('a hit Smite acted on says so on enemyHit; every other hit carries no such key', () => {
    const f = bossFixture();
    const b = enter(f, 0);
    const part = b.maxHp / 4;
    hit(f, part);
    boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: part, weapon: TEST_WEAPON, crit: false, smite: true });
    const hits = events(f, 'enemyHit');
    expect(hits.length).toBe(2);
    expect('smite' in hits[0]!).toBe(false);
    expect(hits[1]).toMatchObject({ type: 'enemyHit', id: b.id, amount: part, smite: true });
  });

  it('a hit that spent a Shock says so on enemyHit, copied from the request (contract 3A2); every other hit carries no such key, and a hit that lowers no health sends none', () => {
    const f = bossFixture();
    const b = enter(f, 0);
    const part = b.maxHp / 4;
    hit(f, part);
    boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: part, weapon: TEST_WEAPON, crit: false, shockSpent: true });
    boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: part, weapon: TEST_WEAPON, crit: false, smite: true, shockSpent: true });
    boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: 0, weapon: TEST_WEAPON, crit: false, shockSpent: true });
    const hits = events(f, 'enemyHit');
    expect(hits.length).toBe(3);
    expect('shockSpent' in hits[0]!).toBe(false);
    expect(hits[1]).toMatchObject({ type: 'enemyHit', id: b.id, amount: part, shockSpent: true });
    expect('smite' in hits[1]!).toBe(false);
    expect(hits[2]).toMatchObject({ type: 'enemyHit', id: b.id, amount: part, smite: true, shockSpent: true });
  });

  it('a hit no weapon of the rider dealt says so on enemyHit, copied from the request (contract 3, H13; modules.ts EnemyHit.weapon: "the event enemyHit then carries `source: \'enemy\'` too"), with a data id in weapon as with a null; every other hit carries no such key', () => {
    // Every fight of the fixture's level that the boss's own frame plays: a giant and a Breaker (a role's and a
    // lord's bodies land their hits in files of their own builders).
    const level = bossFixture().data.level(bossFixture().state.meta.start.level);
    const kinds: string[] = [];
    for (let fight = 0; fight < level.fights.length; fight++) {
      if (level.fights[fight]!.row.lord === true) continue;
      const f = bossFixture();
      const b = enter(f, fight);
      const kind = own(f).kind;
      if (kind !== 'giant' && kind !== 'breaker') continue;
      kinds.push(kind);
      const part = b.maxHp / 8;
      hit(f, part);
      boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: part, weapon: TEST_WEAPON, crit: false, source: 'enemy' });
      boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: part, weapon: null, crit: false, source: 'enemy' });
      boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount: part, weapon: TEST_WEAPON, crit: false, source: 'enemy', smite: true, shockSpent: true });
      const hits = events(f, 'enemyHit');
      expect(hits.length).toBe(4);
      expect('source' in hits[0]!).toBe(false);
      expect(hits[1]).toMatchObject({ type: 'enemyHit', id: b.id, weapon: TEST_WEAPON, amount: part, source: 'enemy' });
      expect(hits[2]).toMatchObject({ type: 'enemyHit', id: b.id, weapon: null, amount: part, source: 'enemy' });
      expect(hits[3]).toMatchObject({ type: 'enemyHit', id: b.id, amount: part, source: 'enemy', smite: true, shockSpent: true });
    }
    expect([...new Set(kinds)].sort()).toEqual(['breaker', 'giant']);
  });

  it('the last boss that dies burning says so on enemyKilled, as its record does; one that did not burn carries no such key', () => {
    for (const burning of [false, true]) {
      const f = bossFixture();
      const b = enter(f, 1);
      expect(f.state.boss!.last).toBe(true);
      if (burning) sharedStatus(b).burning = true;
      hit(f, b.maxHp);
      const killed = events(f, 'enemyKilled');
      expect(killed.length).toBe(1);
      expect('burning' in killed[0]!).toBe(burning);
      expect(f.state.departed[0]!.burning === true).toBe(burning);
      if (burning) expect(killed[0]).toMatchObject({ id: b.id, burning: true });
    }
  });
});
