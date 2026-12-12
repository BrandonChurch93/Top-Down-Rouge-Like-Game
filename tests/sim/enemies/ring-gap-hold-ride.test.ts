/**
 * O2873, A MEASURE ON THE REAL LOOP: HOW FAR THE HOLD OF A RING'S OPEN LANE SETS A BODY IN ONE STEP (the
 * keeper's row O2873: "A BODY NEVER HELD, LAID IN PURSUIT INSIDE A RING'S LANE, IS SET TO ITS SIDE IN ONE STEP
 * BY holdGap", seen "on a bed set by hand ... in no ride"; the Land 8 builder's proposal of Dec 11, 2026,
 * 7:50 AM MT, the ruling by the lead's rule of the lots: "no cure stands; one measuring clause on a real
 * ring's ride first (the enemies' builder's)", "UNKNOWN until counted"). This file is that count, and what
 * it found is held of every ride. Nothing of src/ is touched.
 *
 * THE PLAN'S LINES:
 *   game-plan/BALANCE.md l.326: the ring "with a 2 L gap always open" (ev_ring_gap_L).
 *   game-plan/BALANCE-feel.md l.248: the separation's push, "capped at `enemy_sep_push_L_s`", the one cap the
 *     plan names for a shift that is not a body's own travel.
 * THE RULINGS (the lead, Dec 10, 2026; src/sim/enemies/index.ts, holdGap, has them whole): a body inside the
 * lane "leaves to the nearer side by its own travel, or by a shift no farther in a step than the cap of the
 * separation"; "a body NOT held can also come into the lane at its middle ... it takes the same cure".
 *
 * WHAT STANDS BESIDE THIS FILE: the cure of the hand-set fault on the enemies' driver bed, a body laid by
 * hand (./ring-lane-cap.test.ts). It rides no level: this file does.
 *
 * WHAT IS RIDDEN: the first Ride's level from its first step on the real loop and every real module
 * (createSim, buildModules), the cap row `computer`, to the level's first ring and on to the ring's last
 * body or to WINDOW_S after its landing, beside three riders of the integration bed's own
 * (tests/sim/integration/bed.ts, read and not changed): the knight who stands, the bed's fighter and the
 * bed's kiter, each on the bed's two seeds. THE ONE SWITCH OF A TEST: RunStart.keptAlive, so that every ride
 * outlasts the ring.
 * THE VIEW: the hold reads no view, but where a ring lands does (off the screen, round the knight). So the
 * rides stand at the view of 1 BY NAME (./driver VIEW_OF_ONE) and at every closer view the data names
 * (./driver closerViews): the file holds whatever the setting `field_zoom_start` is.
 *
 * HOW THE HOLD IS READ, with no change of src: the hold is the one asker of `ev_ring_gap_L` inside the
 * enemies' move (src/sim/enemies/index.ts, holdGap's first line; the director asks the name too, in its
 * own step). The ride is given the data with that one asking watched (SimOptions.data): on it, inside the
 * enemies' move, every body of the ring is written down where it stands, which is where the hold finds it,
 * after its walk and the crowd's push. At the move's end each is read again. Between the two stand the hold
 * and the put-out of a solid (the lines after the hold in `move`, BALANCE-feel.md l.326). The hold shifts a
 * body in pursuit that stands in the lane straight at the lane's nearest edge; a body the put-out moved
 * stands against a solid at the move's end. So a shift that is not the hold's by those words, of a body
 * that stands against a solid, is the solid's and is counted apart; A SHIFT THAT IS NEITHER IS A FAULT of
 * clause 2 (no hand this file knows moved the body after the hold found it).
 * THE WATCH CHANGES NO RIDE: one ride is ridden again with no watch and ends on the same hash (clause 4).
 *
 * WHAT IS HELD, each ride:
 * 1. the ride is whole: no end of the run, a ring landed, the hold was asked of its bodies and found bodies
 *    in the lane;
 * 2. THE ROW'S CLAUSE: the hold sets no body farther in one step than the separation's cap and what the
 *    body's own step of that tick took it deeper into the lane. Net of its step such a body leaves the lane
 *    by the cap and no more; one that stood out of the lane before its step is set back by no more than it
 *    came in.
 *    PICK (BALANCE.md l.326 and the ruling's "by its own travel, or by a shift no farther in a step than the
 *    cap" do not say how the two meet where a body's own step takes it deeper; holdGap's PICK reads it so:
 *    "After the hold a body stands no deeper than it stood before its step ... less the cap"): the bound is
 *    the cap beside the step's own deepening, as built. To undo: `bound` below is CAP alone, and the count
 *    this file prints ("sets past the cap alone") is the count of its reds.
 * 3. WHAT A PLAYER SEES OF IT: no body of a ring that walks (in no part of a card, not held) stands farther
 *    from where it stood at the top of its tick, at the end of the enemies' move, than its stride and the
 *    two caps: the separation's push and the hold's shift. The stride is the fastest a walking body goes: its
 *    own gait or Run, the greater (src/sim/enemies/index.ts, gaitOf: a rally takes a body no higher than Run).
 * 4. the watch changes no ride (one ride, the first of the list).
 * PRINTED and not held: the tick the ring landed and its bodies; the steps the hold was asked of a body; the
 * steps it found one in the lane and the steps it set one; THE SETS PAST THE CAP ALONE and how many of those
 * bodies stood out of the lane before their step; the greatest set, in L and in caps; the greatest net move
 * of a walking body's step; the steps a body was held (a Freeze, a stun) as the hold found it; the steps a
 * solid's put-out moved a body after the hold.
 * THE COUNT (MEASURED by this file on the src of 60c9dc4c, Dec 11, 2026, 5:41 to 5:48 PM MT, the 24 rides
 * together; the file prints each ride's anew at every run): the first ring lands at tick 14,520 with 34 or
 * 43 bodies and its last body is gone inside the window on every ride; the hold was asked 478,695
 * body-steps, found a body in the lane in pursuit on 24,121 and set it on 23,910; no body was held as the
 * hold found it; 221 body-steps were a solid's put-out.
 *   THE ROW'S QUESTION, ANSWERED: YES, THE SET OF ONE STEP IS PAST THE CAP ALONE, on 9,671 body-steps, in 17
 *   of the 24 rides (in none where the knight stands, but for 1 body-step), the greatest 0.1384 L, 2.77
 *   caps: each a body that stood in the lane before its step and whose own stride and the crowd's push of
 *   that tick took it deeper (1 of them stood out of the lane before its step). The set is the cap and that
 *   step's deepening on every one: past that bound, 0. Net of its step no body moved more than 0.1439 L.
 *   The 1.1 L of the row, a body set from the lane's middle to its side in one step, is met in no ride.
 * SHOWN RED, each by a throwaway change of holdGap restored at once (Dec 11, 2026, 5:52 to 5:55 PM MT):
 *   the shift made the body's whole depth (the hold as it stood before the ruling's cure: set out whole):
 *     clause 2 red in 8 of the 8 rides of the fighter, 23 to 341 body-steps a ride; clause 3 not red (the
 *     greatest net move 0.1531 L: on these rides the old hold set no body far);
 *   the shift made the depth and the lane's half width with the body's radius more (the size of the row's
 *     fault): clause 2 and clause 3 both red on the one ride tried (the knight who stands, the first seed,
 *     the view of 1: 26 and 28 body-steps, a set of 1.2248 L).
 * No number of the game is typed: the cap, the lane's width, the gaits and the level are the data's; the
 * seeds are the bed's.
 */
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { buildData, firstRideStart, hashState, nearestSolid, solidsOf } from '../../../src/sim/contract/index';
import type { Enemy, Modules, RunStart, SimData, State, Vec } from '../../../src/sim/contract/index';
import { GAITS, bodyDef, gaitSpeed } from '../../../src/sim/enemies/bodies';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, FightRider, StandRider } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, closerViews } from './driver';

const data = buildData();
/** The most the crowd shifts a body in one step (BALANCE-feel.md l.248). */
const CAP = data.number('enemy_sep_push_L_s') / data.stepHz;
/** Half the width of a ring's open lane (BALANCE.md l.326). */
const HALF = data.number('ev_ring_gap_L') / 2;
/** The setting the hold asks first, and no other line of the enemies' move asks. */
const HOLD_ASKS = 'ev_ring_gap_L';
const ROUND = 1e-9; // a rounding of the sums, as ring-lane-cap.test.ts has it: no figure of the game
const WINDOW_S = 30; // how long after its landing a ring is watched at most: the bound of this test
const PLACES = 4; // the digits a figure is printed to: the print's, not the game's
const SHOWN = 5; // how many faults of a ride are written out: the print's

const RIDERS: readonly { who: string; rider: (seed: number) => BedRider }[] = [
  { who: 'stands', rider: () => new StandRider() },
  { who: 'fights as the bed\'s fighter', rider: () => new FightRider() },
  { who: 'steers as the bed\'s kiter', rider: (seed) => new EveryTickRider(seed) },
];
const VIEWS: readonly number[] = [VIEW_OF_ONE, ...closerViews(data)];

interface Found {
  end: unknown; last: number; hash: string;
  /** The tick the ring's first bodies stood on the field, -1 where none did; how many they were. */
  landed: number; bodies: number;
  asks: number; inLane: number; sets: number; pastCap: number; pastCapFromOut: number; held: number; bySolid: number;
  most: number; mostOf: string; mostNet: number;
  /** Clause 2 and clause 3: every fault counted, the first SHOWN written out. */
  overSet: number; overNet: number; faults: string[];
}

/** The bodies of a ring on the field: those that carry the ring's word (src/sim/enemies/index.ts, Ai: `gap`). */
const ringOf = (state: State): Enemy[] => state.enemies.filter((e) => !e.gone && e.ai['gap'] === 1);

/** A body's place in a ring's lane: how far along the lane's bearing from the knight, and how far to its side. */
function inLane(at: Vec, knight: Vec, e: Enemy): { ahead: number; lat: number } {
  const gx = e.ai['gx'] as number;
  const gy = e.ai['gy'] as number;
  const rx = at.x - knight.x;
  const ry = at.y - knight.y;
  return { ahead: rx * gx + ry * gy, lat: ry * gx - rx * gy };
}

/** How deep a place of a body lies in the lane: how far from its nearest edge, a side or its start at the knight; 0 out of it. */
function depth(at: Vec, knight: Vec, e: Enemy): number {
  const { ahead, lat } = inLane(at, knight, e);
  return Math.max(0, Math.min(HALF + e.radius - Math.abs(lat), ahead));
}

/** The fastest a walking body of this kind goes in one step: its own gait or Run, the greater. */
const stride = (e: Enemy): number => gaitSpeed(data, Math.max(bodyDef(data, e.body, e.form).gait, GAITS.indexOf('Run'))) / data.stepHz;

const fixed = (n: number): string => n.toFixed(PLACES);

function ride(rider: BedRider, seed: number, view: number, watch: boolean): Found {
  const start: RunStart = { ...firstRideStart(data), keptAlive: true, fieldZoomStart: view };
  const found: Found = {
    end: null, last: 0, hash: '', landed: -1, bodies: 0, asks: 0, inLane: 0, sets: 0, pastCap: 0, pastCapFromOut: 0, held: 0, bySolid: 0,
    most: 0, mostOf: 'none', mostNet: 0, overSet: 0, overNet: 0, faults: [],
  };
  const fault = (line: string): void => { if (found.faults.length < SHOWN) found.faults.push(line); };
  let inMove: State | null = null;
  /** Where the hold found each body of the ring, and what each was at the top of the enemies' move. */
  const at = new Map<number, Vec>();
  const top = new Map<number, unknown>();
  const watched: SimData = {
    ...data,
    number: (name) => {
      if (inMove !== null && name === HOLD_ASKS) {
        at.clear();
        for (const e of ringOf(inMove)) at.set(e.id, { x: e.pos.x, y: e.pos.y });
      }
      return data.number(name);
    },
  };
  const real = buildModules();
  const enemies: Modules['enemies'] = { ...real.enemies };
  enemies.move = (state, ctx) => {
    at.clear();
    top.clear();
    for (const e of ringOf(state)) top.set(e.id, e.ai['st']);
    inMove = state;
    try {
      real.enemies.move(state, ctx);
    } finally {
      inMove = null;
    }
    const tick = state.clock.tick;
    const knight = state.rider.pos;
    for (const e of ringOf(state)) {
      const from = at.get(e.id);
      if (from === undefined) continue;
      found.asks += 1;
      const isHeld = tick < e.stunUntil;
      if (isHeld) found.held += 1;
      // The hold's hand: in pursuit and not held (holdGap's first lines). A body in a card is not the hold's.
      const pursues = e.ai['st'] === 'move' && !isHeld;
      const deep = depth(from, knight, e);
      const was = depth(e.prev, knight, e);
      const dx = e.pos.x - from.x;
      const dy = e.pos.y - from.y;
      const set = hypot(dx, dy);
      if (deep > 0 && pursues) found.inLane += 1;
      if (set > ROUND) {
        // The hold shifts straight at the lane's nearest edge: to the side, or back along the bearing.
        const { ahead, lat } = inLane(from, knight, e);
        const toSide = HALF + e.radius - Math.abs(lat) <= ahead;
        const gx = e.ai['gx'] as number;
        const gy = e.ai['gy'] as number;
        const across = toSide ? dx * gx + dy * gy : dy * gx - dx * gy;
        const holds = deep > 0 && pursues && !(Math.abs(across) > ROUND);
        const solid = nearestSolid(solidsOf(state), e.pos.x, e.pos.y, e.radius);
        if (!holds && solid !== null && !(solid.gap > ROUND)) found.bySolid += 1;
        else if (!holds) {
          found.overSet += 1;
          fault(`THE HOLD: body ${e.id} (${e.body}) at tick ${tick} was moved ${fixed(set)} L after the hold found it, ${fixed(Math.abs(across))} L of it across the hold's way, ${fixed(deep)} L deep in the lane, in the state "${String(e.ai['st'])}", against no solid: by no hand this file knows`);
        } else {
          found.sets += 1;
          const what = `body ${e.id} (${e.body}) at tick ${tick}, set ${fixed(set)} L, ${fixed(deep)} L deep in the lane as the hold found it and ${fixed(was)} L deep at the top of its tick`;
          if (set > found.most) { found.most = set; found.mostOf = what; }
          if (set > CAP + ROUND) {
            found.pastCap += 1;
            if (was === 0) found.pastCapFromOut += 1;
          }
          const bound = CAP + Math.max(0, deep - was);
          if (set > bound + ROUND) {
            found.overSet += 1;
            fault(`THE HOLD: ${what}: farther than the cap (${fixed(CAP)} L) and its step's own deepening, ${fixed(bound)} L`);
          }
        }
      }
      if (top.get(e.id) === 'move' && pursues) {
        const net = hypot(e.pos.x - e.prev.x, e.pos.y - e.prev.y);
        found.mostNet = Math.max(found.mostNet, net);
        const most = stride(e) + CAP + CAP;
        if (net > most + ROUND) {
          found.overNet += 1;
          fault(`THE STEP: body ${e.id} (${e.body}) at tick ${tick} stands ${fixed(net)} L from where it stood at the top of its tick: more than its stride and the two caps, ${fixed(most)} L`);
        }
      }
    }
  };
  const modules: Modules = watch ? { ...real, enemies } : real;
  const sim = createSim(start, seed, 'computer', modules, watch ? { data: watched } : {});
  const state = sim.state;
  const level = data.level(start.level);
  const lastTick = Math.ceil(level.lengthS * data.stepHz);
  const window = Math.ceil(WINDOW_S * data.stepHz);
  // The loop's bound: four calls a step of the level (a hand holds the clock, never so long).
  const most = 4 * lastTick;
  let calls = 0;
  let until = lastTick;
  while (state.run.end === null && state.clock.tick < until && calls < most) {
    sim.step(rider.inputs(state));
    calls += 1;
    const ring = ringOf(state);
    if (found.landed < 0 && ring.length > 0) {
      found.landed = state.clock.tick;
      found.bodies = ring.length;
      until = Math.min(lastTick, found.landed + window);
    } else if (found.landed >= 0 && ring.length === 0) break;
  }
  found.end = state.run.end;
  found.last = state.clock.tick;
  found.hash = hashState(state);
  return found;
}

/** A ride is ridden once, whichever of its clauses asks first. */
const ridden = new Map<string, Found>();
function rideOf(who: string, rider: (seed: number) => BedRider, seed: number, view: number): Found {
  const key = `${who}, seed ${seed}, view ${view}`;
  let found = ridden.get(key);
  if (found === undefined) {
    found = ride(rider(seed), seed, view, true);
    ridden.set(key, found);
    console.log(`O2873  ${key}: the ring landed at tick ${found.landed}, ${found.bodies} bodies, read to tick ${found.last}; the hold asked ${found.asks} body-steps, found ${found.inLane} in the lane in pursuit, set ${found.sets}; SETS PAST THE CAP ALONE (${fixed(CAP)} L) ${found.pastCap}, of bodies that stood out of the lane before their step ${found.pastCapFromOut}; the greatest set ${fixed(found.most)} L, ${fixed(found.most / CAP)} caps (${found.mostOf}); the greatest net move of a walking body's step ${fixed(found.mostNet)} L; held as the hold found them ${found.held} body-steps; moved after the hold by a solid's put-out ${found.bySolid} body-steps; past the bound of clause 2: ${found.overSet}, of clause 3: ${found.overNet}`);
  }
  return found;
}

describe('O2873: the hold of a ring\'s open lane on the first Ride\'s first ring, the real loop (BALANCE.md l.326; BALANCE-feel.md l.248; the lead\'s rulings of Dec 10, 2026)', () => {
  for (const view of VIEWS) {
    for (const { who, rider } of RIDERS) {
      for (const seed of BED_SEEDS) {
        const name = `the knight who ${who}, seed ${seed}, the view of ${view}`;
        it(`${name}: the ride is whole: a ring landed, and the hold found bodies of it in its lane`, { timeout: RIDE_LIMIT_MS }, () => {
          const f = rideOf(who, rider, seed, view);
          expect(f.end, 'no end of the run before the ring\'s window closed').toBe(null);
          expect(f.landed, 'a ring landed').toBeGreaterThan(0);
          expect(f.bodies, 'bodies of the ring stood on the field').toBeGreaterThan(0);
          expect(f.asks, 'the hold was asked of the ring\'s bodies').toBeGreaterThan(0);
          expect(f.inLane, 'the hold found bodies in the lane').toBeGreaterThan(0);
        });
        it(`${name}: the hold sets no body farther in a step than the separation's cap and what the body's own step took it deeper into the lane`, { timeout: RIDE_LIMIT_MS }, () => {
          const f = rideOf(who, rider, seed, view);
          expect(f.faults.filter((line) => line.startsWith('THE HOLD'))).toEqual([]);
          expect(f.overSet).toBe(0);
        });
        it(`${name}: no walking body of the ring ends its step farther from where it began it than its stride and the two caps`, { timeout: RIDE_LIMIT_MS }, () => {
          const f = rideOf(who, rider, seed, view);
          expect(f.faults.filter((line) => line.startsWith('THE STEP'))).toEqual([]);
          expect(f.overNet).toBe(0);
        });
      }
    }
  }

  it('the watch changes no ride: the first ride of the list ends on the same tick and the same hash with no watch', { timeout: RIDE_LIMIT_MS }, () => {
    const { who, rider } = RIDERS[0]!;
    const seed = BED_SEEDS[0];
    const watched = rideOf(who, rider, seed, VIEW_OF_ONE);
    const plain = ride(rider(seed), seed, VIEW_OF_ONE, false);
    expect(plain.landed).toBe(watched.landed);
    expect(plain.last).toBe(watched.last);
    expect(plain.hash).toBe(watched.hash);
  });
});
