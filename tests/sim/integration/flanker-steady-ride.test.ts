// "CUTS OFF A STEADY RIDING LINE", ON THE REAL LOOP (row O2236 of work/OWED.md; the half of the Cut-in's
// lesson that the sibling flanker-miss-ride.test.ts names NOT HELD and a fault mailed to the lead on Dec 9,
// 2026, 3:31 AM MT). THE PLAN'S LINES, game-plan/ENEMIES-behaviours.md:
//   l.125, the Pack Flanker: "Cuts off a steady riding line, then misses cleanly if the rider changes course.";
//   l.135, the Cut-in's Rider answer: "A long straight ride is easier for the pack to cut off."
// THE FAULT, as the row gives it (the lead's ruling of Dec 9, 2026, 3:57 AM MT): "The code holds the plan's
// letter; the plan's numbers do not give its sentences": a Cut-in does not reach the knight who rides on.
// The row is the lead's, its cure a tuning he owes; no cure is ordered. This file is the measure of the
// fault on main, and the guard of the cure when it comes.
// WHAT IS ASKED, the least the sentence can mean (PICK; l.125 says "cuts off" and names no share): of the
// Cut-ins that began, ran and struck while the knight held ONE way at one speed, SOME reached him. A pack
// that cuts off a steady line and reaches the rider who holds it not once in eight rides does not cut him
// off. To undo, should the ruling read "cuts off" as something other than the blow landing (the lane laid
// across his road, say): replace the two clauses named "by the shape" and "by the hit". A share (most of
// them, more than of the knight who turns) is not asked here: it is the tuning's, and the lead's.
// THE RIDES, as the sibling's: the bed's first level at a view of 1 BY NAME (ZOOM_NONE), every module the
// real one but for the watch below, the bed's first seed. The knight stands (he is kept alive) until two
// Pack Flankers have come on the screen and rides one way of the grid, each of the eight in a ride of its
// own, and NEVER TURNS. A ride lasts the sibling's bound after the scout's step.
// A STEADY CUT-IN: one whose wind-up he saw begin after he had ridden longer than his time to full ride and
// to a halt, twice, and through whose every step, to the end of its strike, his velocity was the very same
// (no overlay stood over it, no blow threw him, no wall stopped him). The others are counted and left out.
// THE WATCH is the sibling's manner, written anew here: the rider's own takeHits of the loop is called
// through a watch that changes nothing; before the call it reads every hazard of the Cut-in that is live
// and hurting and measures the gap from its shape to his hurt circle over the step he took; after it, it
// reads whether a hit was counted and such a hazard was spent by it.
// One clause a test:
//   the rides are whole: each started on the scout's step, every Cut-in and every hazard of one was
//     watched, and steady Cut-ins ran to their strike;
//   l.125, "cuts off a steady riding line", by the shape: the hurting shape of some steady Cut-in reached
//     his hurt circle;
//   l.125, "cuts off a steady riding line", by the hit: a hit was counted on a step that spent a steady
//     Cut-in;
//   and the bed's guards on every such ride.
// NOT HELD HERE: any share of the Cut-ins; the body's own touch in its strike (the rider's contact, another
// clock); the approach that puts the pack in his road; other levels, seeds and the tougher tier; an
// elite's, a giant's or a lord's Cut-in; a knight who weaves; a real thumb.
// No number of the game is typed: the times and the hurt circle are the plan's, read from the data; the
// card is named by its data id and the attack by the card's name; the ways are sums of the steer's own
// grid; the seed is the bed's first; every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, buildModules, seenSpent, ticksOf } from '../../../src/sim/index';
import type { Ctx, InputBody, Modules, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, StandRider, bedRun, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };
type Pair = readonly [number, number];

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The role's word of the plan (ENEMIES-behaviours.md l.123). */
const FLANKER = 'Pack Flanker';
/** The card, by its data id (ENEMIES-behaviours.md l.127), and the attack's name: the card's, before its role. */
const CUT_IN = 'Cut-in, Pack Flanker';
const ATTACK = CUT_IN.slice(NONE, CUT_IN.indexOf(','));
/** The knight's hurt circle. */
const HURT = settingNumber('rider_hurt_radius_L');
/** The askings he rides before a Cut-in may count as steady: twice his time to full ride and to a halt. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + ticksOf(settingNumber('rider_stop_s')));
/** The steps of a ride after the scout's: four times the first caption. A bound, not a figure of the rule. */
const WATCH = TWO * TWO * ticksOf(settingNumber('teach_ride_caption_s'));
/** The eight ways of the grid: each a sum of whole parts of STEER_GRID. */
const WAYS: readonly Steer[] = [-STEER_GRID, NONE, STEER_GRID]
  .flatMap((x) => [-STEER_GRID, NONE, STEER_GRID].map((y): Steer => ({ type: 'steer', x, y })))
  .filter((s) => s.x !== NONE || s.y !== NONE);
/** The bed's start at a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };
/** The scout's word when he has seen what he came for. */
const SEEN_TWO = 'the scout of the steady ride has seen two Pack Flankers on the screen';

/**
 * One Cut-in: its body; the first tick of its wind-up, as the act said it; the tick it was first seen; the
 * knight's velocity on that step; whether he had ridden his way long enough by then and held that velocity
 * on every step of it since; the steps of its strike that were seen; the steps the watch saw its hazard
 * live and hurting; the least gap of that hazard to his hurt circle; the tick a hit of it was counted.
 */
interface CutIn { id: number; since: number; firstSeen: number; vx: number; vy: number; steady: boolean; strikes: number; live: number; gap: number; hitAt: number }

/** The least distance from the point `p` to the stretch from `a` to `b`. */
function fromPoint(p: Pair, a: Pair, b: Pair): number {
  const ax = b[NONE] - a[NONE];
  const ay = b[ONCE] - a[ONCE];
  const len2 = ax * ax + ay * ay;
  const t = len2 === NONE ? NONE : Math.max(NONE, Math.min(ONCE, ((p[NONE] - a[NONE]) * ax + (p[ONCE] - a[ONCE]) * ay) / len2));
  return hypot(p[NONE] - a[NONE] - t * ax, p[ONCE] - a[ONCE] - t * ay);
}
/** Which side of the line from `a` to `b` the point `p` lies on, by its sign. */
const sideOf = (p: Pair, a: Pair, b: Pair): number => (b[NONE] - a[NONE]) * (p[ONCE] - a[ONCE]) - (b[ONCE] - a[ONCE]) * (p[NONE] - a[NONE]);
/** The least distance between two stretches: nought where they cross. */
function between(a: Pair, b: Pair, c: Pair, d: Pair): number {
  if (sideOf(c, a, b) * sideOf(d, a, b) < NONE && sideOf(a, c, d) * sideOf(b, c, d) < NONE) return NONE;
  return Math.min(fromPoint(a, c, d), fromPoint(b, c, d), fromPoint(c, a, b), fromPoint(d, a, b));
}

/**
 * The knight of this file. He stands until two Pack Flankers have come on the screen and no overlay is
 * open, then sends his ONE way at every asking with no overlay open, to the ride's end. He answers a hand,
 * a chest and the prompt as the bed's rider who stands does. The SCOUT (no way) gives up in so many words
 * where the others start to ride. The watch of the hits (watched, below) writes into his Cut-ins.
 */
class SteadyRider implements BedRider {
  private readonly stand = new StandRider();
  private readonly open = new Map<number, CutIn>();
  private asked = NONE;
  private lastTick: number = NO_TICK;
  startAt: number = NO_TICK;
  readonly cutIns: CutIn[] = [];
  /** The steps of a Cut-in's strike or recovery seen with no wind-up before them; the hazards of no watched body; those of a shape the watch does not read. */
  orphans = NONE;
  strays = NONE;
  unread = NONE;

  constructor(private readonly way: Steer | null) {}

  /** The Cut-in of a body that is under way, for the watch. */
  cutInOf(id: number): CutIn | undefined {
    return this.open.get(id);
  }

  private read(state: State): void {
    const tick = state.clock.tick;
    if (tick === this.lastTick) return;
    this.lastTick = tick;
    const { x: vx, y: vy } = state.rider.vel;
    const seen = new Set<number>();
    for (const e of state.enemies) {
      const act = e.act;
      if (e.role !== FLANKER || e.gone || act === undefined || act.state === 'move' || act.card !== CUT_IN) continue;
      seen.add(e.id);
      let c = this.open.get(e.id);
      if (act.state === 'tell' && (c === undefined || c.since !== act.since)) {
        c = { id: e.id, since: act.since, firstSeen: tick, vx, vy, steady: this.asked >= RIDE && state.run.overlay === null && hypot(vx, vy) > NONE, strikes: NONE, live: NONE, gap: Infinity, hitAt: NO_TICK };
        this.open.set(e.id, c);
        this.cutIns.push(c);
      }
      if (c === undefined) {
        this.orphans += ONCE;
        continue;
      }
      // Steady to the end of its strike: the same velocity on every step, and no overlay over one.
      if (act.state !== 'recover' && (vx !== c.vx || vy !== c.vy || state.run.overlay !== null)) c.steady = false;
      if (act.state === 'strike') c.strikes += ONCE;
    }
    for (const id of [...this.open.keys()]) if (!seen.has(id)) this.open.delete(id);
  }

  inputs(state: State): InputBody[] {
    this.read(state);
    if (state.run.overlay !== null) return this.stand.inputs(state);
    if (this.startAt === NO_TICK) {
      if (state.enemies.filter((e) => e.role === FLANKER && !e.gone && e.onScreenTick !== NO_TICK).length < TWO) return [];
      this.startAt = state.clock.tick;
      if (this.way === null) throw new Error(SEEN_TWO);
    }
    if (this.way === null) return [];
    this.asked += ONCE;
    return [this.way];
  }
}

/**
 * The real modules with the watch on the rider's takeHits. The watch calls the real one with what it was
 * given and writes nothing of the state: it reads the hazards before the call and the count after it.
 */
function watched(rider: SteadyRider): Modules {
  const modules = buildModules();
  const real = modules.rider;
  return {
    ...modules,
    rider: {
      ...real,
      takeHits(state: State, ctx: Ctx): void {
        const him = state.rider;
        const hurting = state.hazards.filter((h) => h.attack === ATTACK && h.phase === 'live' && !seenSpent(h));
        for (const h of hurting) {
          const c = rider.cutInOf(h.ownerId);
          if (c === undefined) { rider.strays += ONCE; continue; }
          const shape = h.shape;
          if (shape.kind !== 'capsule') { rider.unread += ONCE; continue; }
          c.live += ONCE;
          const gap = between([him.prev.x, him.prev.y], [him.pos.x, him.pos.y], [shape.x0, shape.y0], [shape.x1, shape.y1]) - shape.r - HURT;
          if (gap < c.gap) c.gap = gap;
        }
        const before = state.stats.hitsTaken;
        real.takeHits(state, ctx);
        if (state.stats.hitsTaken === before) return;
        for (const h of hurting) {
          if (h.phase === 'live' && !seenSpent(h)) continue;
          const c = rider.cutInOf(h.ownerId);
          if (c !== undefined && c.hitAt === NO_TICK) c.hitAt = state.clock.tick;
        }
      },
    },
  };
}

/** What a ride of this file met. */
interface Met { name: string; startAt: number; cutIns: CutIn[]; orphans: number; strays: number; unread: number; faults: number; firstFault: string }

/** The scout's ride, ridden once: the tick he saw two Pack Flankers on the screen, his faults, and the calls he took. */
interface Scout { at: number; faults: string[]; steps: number }
let scouted: Scout | null = null;
function scout(): Scout {
  if (scouted === null) {
    const rider = new SteadyRider(null);
    const run = bedRun('the scout of the steady ride', BED_SEEDS[NONE], rider, { start: START });
    scouted = { at: rider.startAt, faults: run.faults, steps: run.steps };
  }
  return scouted;
}

/** The rides, one a way of the grid, ridden once at the first asking. */
let ridden: Met[] | null = null;
function rides(): Met[] {
  if (ridden === null) {
    const cap = scout().steps + WATCH;
    ridden = WAYS.map((way) => {
      const name = `he rides the one way ${way.x},${way.y}`;
      const rider = new SteadyRider(way);
      const run = bedRun(name, BED_SEEDS[NONE], rider, { start: START, capSteps: cap, modules: watched(rider) });
      return { name, startAt: rider.startAt, cutIns: rider.cutIns, orphans: rider.orphans, strays: rider.strays, unread: rider.unread, faults: run.faultCount, firstFault: run.faults[NONE] ?? '' };
    });
  }
  return ridden;
}

/** The steady Cut-ins of a ride that ran to their strike. */
const struck = (m: Met): CutIn[] => m.cutIns.filter((c) => c.steady && c.strikes > NONE);

describe('the Cut-in cuts off the knight who rides one steady line, on the real loop', () => {
  it('the rides are whole: each started on the scout\'s step, every Cut-in and every hazard of one was watched, and steady Cut-ins ran to their strike', () => {
    const { at, faults } = scout();
    expect(at).not.toBe(NO_TICK);
    // The scout's one fault is his own word: he gave up on purpose, and the bed ended his ride there.
    expect(faults.length).toBe(ONCE);
    expect(faults[NONE]).toContain(SEEN_TWO);
    expect(rides().length).toBe(WAYS.length);
    let all = NONE;
    for (const m of rides()) {
      expect(m.startAt, m.name).toBe(at);
      expect(m.orphans, m.name).toBe(NONE);
      expect(m.strays, m.name).toBe(NONE);
      expect(m.unread, m.name).toBe(NONE);
      for (const c of m.cutIns) {
        const what = `${m.name}, the Cut-in of body ${c.id} from tick ${c.since}`;
        expect(c.firstSeen, what).toBe(c.since);
        if (c.strikes > NONE) expect(c.live, what).toBeGreaterThan(NONE);
      }
      const s = struck(m);
      all += s.length;
      console.log(`flanker-steady-ride: ${m.name}: ${m.cutIns.length} Cut-ins, ${m.cutIns.filter((c) => c.strikes > NONE).length} struck, ${s.length} of them steady; of the steady: ${s.filter((c) => c.gap <= NONE).length} reached his hurt circle, ${s.filter((c) => c.hitAt !== NO_TICK).length} hit; the nearest ${Math.min(...s.map((c) => c.gap))} L off`);
    }
    expect(all).toBeGreaterThan(NONE);
  });

  it('l.125, "cuts off a steady riding line", by the shape: the hurting shape of some steady Cut-in reaches his hurt circle', () => {
    const reached = rides().flatMap((m) => struck(m).filter((c) => c.gap <= NONE));
    const all = rides().flatMap(struck);
    expect(reached.length, `of ${all.length} steady Cut-ins that ran to their strike in ${rides().length} rides, the nearest came to ${Math.min(...all.map((c) => c.gap))} L of his hurt circle`).toBeGreaterThan(NONE);
  });

  it('l.125, "cuts off a steady riding line", by the hit: a hit is counted on a step that spends a steady Cut-in', () => {
    const hits = rides().flatMap((m) => struck(m).filter((c) => c.hitAt !== NO_TICK));
    expect(hits.length, `of ${rides().flatMap(struck).length} steady Cut-ins that ran to their strike in ${rides().length} rides`).toBeGreaterThan(NONE);
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    for (const m of rides()) expect(m.faults, `${m.name}: ${m.firstFault}`).toBe(NONE);
  });
});
