// "MISSES CLEANLY IF THE RIDER CHANGES COURSE", ON THE REAL LOOP (row O1940 of work/OWED.md, the player's
// half of the Cut-in's lesson, named NOT HELD in the sibling flanker-lock-ride.test.ts). The Pack Flanker
// is the first new role a player is taught (game-plan/ENEMIES-behaviours.md l.646, "Pack Flanker on level
// 1, because minute zero teaches Swarmer"). THE PLAN'S LINES, game-plan/ENEMIES-behaviours.md:
//   l.125: "Cuts off a steady riding line, then misses cleanly if the rider changes course.";
//   l.129: "Lock toward the predicted intercept, clipped to the lane length, when the tell starts";
//   l.133: "Move the front of a ... L deep hurtbox along the lane, using the full width";
//   l.136: "Turn when it crouches, across the line its head points along, then use the skid to ride away
//     or counterattack".
// The sibling holds the lock: what is fixed at the crouch does not follow him. THIS FILE HOLDS WHAT THE
// PLAYER GETS FOR IT: the knight who turns at the crouch is not touched by that Cut-in.
// THE RIDES, on the bed's first level at a view of 1 BY NAME (ZOOM_NONE: no clause here is of the view; the
// lead's rule of Dec 5, 2026, 7:56 PM MT), every module the real one but for the watch below. The knight
// stands (he is kept alive) until two Pack Flankers have come on the screen, as the sibling's does, and
// rides a way of the grid. Once he has ridden for longer than the sibling's look back, at EVERY Cut-in
// whose wind-up he sees begin, THE CROUCH, he gives his TURN at that very sample, inside that wind-up, and
// rides the new way until the next crouch:
//   he turns a quarter turn (l.125, "changes course");
//   he turns square across the line its head points along, to the side he leans to (l.136, the rider's
//     answer; the head's line is the contract's word of the act, src/sim/contract/types.ts, EnemyAct:
//     "`dir` is the locked bearing of the attack, a unit vector").
// THE WATCH: the bed hands its riders no event, so the hit is read where it lands. The rider's own
// takeHits of the loop's step 10 is called through a watch that changes nothing: before the call it reads
// every hazard of the Cut-in that is live and hurting (the contract's reading of spent, seenSpent) and
// measures the gap from its shape to the knight's hurt circle over the step he took (his place before the
// step to his place after it; a lane is read as a capsule or as a box, whichever the tree lays: the
// enemies' builder's O778 made it a box, his mail of Dec 10, 2026, 3:33 PM MT); after the call it reads
// whether a hit was counted (State.stats.hitsTaken) and such a hazard was spent by it. So a Cut-in is read twice, by its shape and by the hit, and the
// first reading stands where one of the knight's safety timers would hide the second.
// One clause a test, and each block of tests is one turn:
//   the rides are whole: each started on the scout's step and met a crouch; every turn was given inside its
//     crouch's wind-up, on a knight who rode; every Cut-in seen was seen from the first step of its
//     wind-up; every hazard of the Cut-in was a watched body's and of a shape the watch reads; every Cut-in
//     that ran to its strike was watched while it could hurt; and some ran to a strike;
//   l.125, "misses cleanly", by the shape: on no step did the hurting shape of a Cut-in he turned at reach
//     his hurt circle;
//   l.125, "misses cleanly", by the hit: no hit was counted on a step that spent a Cut-in he turned at;
//   and the bed's guards on every such ride.
// NOT HELD HERE, AND A FAULT MAILED TO THE LEAD ON DEC 9, 2026, 3:31 AM MT: "Cuts off a steady riding line"
// (l.125) and "A long straight ride is easier for the pack to cut off" (l.136). No clause of this file
// reads the knight who rides on: the file stands whatever is ruled of him, and guards the cure. ALSO NOT
// HELD: the body's own touch in its strike (the rider's contact, another clock); "then use the skid to
// ride away or counterattack" (l.136); a turn later in the wind-up than its first sample; a turn of less
// than a quarter; the roll; other levels, seeds and the tougher tier; an elite's, a giant's or a lord's
// Cut-in; a real thumb.
// No number of the game is typed: the times and the hurt circle are the plan's, read from the data; the
// card is named by its data id and the attack by the card's name; the ways are sums of the steer's own
// grid; the seed is the bed's first; every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, buildModules, seenSpent, ticksOf } from '../../../src/sim/index';
import type { BoxShape, Ctx, InputBody, Modules, RunStart, State } from '../../../src/sim/index';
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
/** The steps he rides before a crouch counts: the sibling's, twice his time to full ride and to a halt. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + ticksOf(settingNumber('rider_stop_s')));
/** The steps of a ride after the scout's: four times the first caption. A bound, not a figure of the rule. */
const WATCH = TWO * TWO * ticksOf(settingNumber('teach_ride_caption_s'));
/** The eight ways of the grid: each a sum of whole parts of STEER_GRID. */
const WAYS: readonly Steer[] = [-STEER_GRID, NONE, STEER_GRID]
  .flatMap((x) => [-STEER_GRID, NONE, STEER_GRID].map((y): Steer => ({ type: 'steer', x, y })))
  .filter((s) => s.x !== NONE || s.y !== NONE);
/** The turns: the way he rides from a crouch on, by the way he rode and the bearing of the Cut-in. */
const TURNS: readonly (readonly [string, (rode: Steer, dir: Pair) => Steer])[] = [
  ['turns a quarter turn', (rode) => ({ type: 'steer', x: -rode.y + NONE, y: rode.x })],
  ['turns square across the line its head points along', (rode, dir) => {
    // Square to the bearing, to the side his way leans to; where he rode along the line, the first side.
    const lean = -dir[ONCE] * rode.x + dir[NONE] * rode.y;
    const side = lean < NONE ? -STEER_GRID : STEER_GRID;
    return { type: 'steer', x: Math.round(-dir[ONCE] * side) + NONE, y: Math.round(dir[NONE] * side) + NONE };
  }],
];
/** The bed's start at a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };
/** The scout's word when he has seen what he came for. */
const SEEN_TWO = 'the scout has seen two Pack Flankers on the screen';

/**
 * One Cut-in: its body; the first tick of its wind-up and the tick that ends it, as the act said them; the
 * tick it was first seen; the knight's speed on that step; the tick of the turn he gave it (NO_TICK: none,
 * it began before he had ridden his way); the steps of its strike that an asking saw; the steps the watch
 * saw its hazard live and hurting; the least gap of that hazard to his hurt circle; the tick a hit of it
 * was counted.
 */
interface CutIn { id: number; since: number; until: number; firstSeen: number; speed: number; turnedAt: number; strikes: number; live: number; gap: number; hitAt: number }

/** The least distance from the point `p` to the stretch from `a` to `b`. */
function pointToStretch(p: Pair, a: Pair, b: Pair): number {
  const ax = b[NONE] - a[NONE];
  const ay = b[ONCE] - a[ONCE];
  const len2 = ax * ax + ay * ay;
  const along = len2 === NONE ? NONE : ((p[NONE] - a[NONE]) * ax + (p[ONCE] - a[ONCE]) * ay) / len2;
  const t = Math.max(NONE, Math.min(ONCE, along));
  return hypot(p[NONE] - a[NONE] - t * ax, p[ONCE] - a[ONCE] - t * ay);
}
/** The side of the line from `a` to `b` that `p` lies on, by its sign. */
function sideOf(p: Pair, a: Pair, b: Pair): number {
  return (b[NONE] - a[NONE]) * (p[ONCE] - a[ONCE]) - (b[ONCE] - a[ONCE]) * (p[NONE] - a[NONE]);
}
/** The least distance between two stretches: nought where they cross, else the least of an end to the other. */
function stretchToStretch(a: Pair, b: Pair, c: Pair, d: Pair): number {
  const crossed = sideOf(c, a, b) * sideOf(d, a, b) < NONE && sideOf(a, c, d) * sideOf(b, c, d) < NONE;
  if (crossed) return NONE;
  return Math.min(pointToStretch(a, c, d), pointToStretch(b, c, d), pointToStretch(c, a, b), pointToStretch(d, a, b));
}
/**
 * The least distance from the stretch from `a` to `b` to a box (the contract's BoxShape: a middle, half its
 * length as a vector along its way, `w` half its width): nought where an end of the stretch lies in the box
 * or the stretch crosses an edge of it, else the least to one of its four edges. A box of no length is its
 * middle point alone, as the rider's own readers read it (src/sim/rider/geometry.ts, boxTouchesRider).
 */
function stretchToBox(a: Pair, b: Pair, box: BoxShape): number {
  const len = hypot(box.hx, box.hy);
  if (len === NONE) return pointToStretch([box.x, box.y], a, b);
  const within = (p: Pair): boolean => {
    const dx = p[NONE] - box.x;
    const dy = p[ONCE] - box.y;
    return Math.abs(dx * box.hx + dy * box.hy) / len <= len && Math.abs(dy * box.hx - dx * box.hy) / len <= box.w;
  };
  if (within(a) || within(b)) return NONE;
  const nx = (-box.hy / len) * box.w;
  const ny = (box.hx / len) * box.w;
  const corners: Pair[] = [
    [box.x - box.hx + nx, box.y - box.hy + ny],
    [box.x + box.hx + nx, box.y + box.hy + ny],
    [box.x + box.hx - nx, box.y + box.hy - ny],
    [box.x - box.hx - nx, box.y - box.hy - ny],
  ];
  return Math.min(...corners.map((corner, i) => stretchToStretch(a, b, corner, corners[(i + ONCE) % corners.length]!)));
}

/**
 * The knight of this file. He stands until two Pack Flankers have come on the screen and no overlay is
 * open, then sends his way at every asking with no overlay open. Once he has asked RIDE times, a Cut-in
 * whose wind-up he sees begin is a crouch: at that asking, or his next with no overlay open, he turns by
 * the crouch's bearing and rides the new way. He answers a hand, a chest and the prompt as the other riders
 * of the bed do. The SCOUT (no way) gives up in so many words where the others start to ride, and the bed
 * ends his ride: his calls are their bound. The watch of the hits (watched, below) writes into his Cut-ins.
 */
class TurnRider implements BedRider {
  private readonly stand = new StandRider();
  private readonly open = new Map<number, CutIn>();
  private asked = NONE;
  private lastTick: number = NO_TICK;
  private way: Steer | null;
  /** The crouches he has not yet turned at, with the bearing of the first of them. */
  private owed: CutIn[] = [];
  private owedDir: Pair | null = null;
  startAt: number = NO_TICK;
  readonly cutIns: CutIn[] = [];
  /** The steps of a Cut-in's strike or recovery that were seen with no wind-up before them. */
  orphans = NONE;
  /** The hazards of the Cut-in the watch met that were no watched body's, and those of a shape it does not read. */
  strays = NONE;
  unread = NONE;

  constructor(way: Steer | null, private readonly turn: ((rode: Steer, dir: Pair) => Steer) | null = null) {
    this.way = way;
  }

  /** The Cut-in of a body that is under way, for the watch. */
  cutInOf(id: number): CutIn | undefined {
    return this.open.get(id);
  }

  private read(state: State): void {
    const tick = state.clock.tick;
    if (tick === this.lastTick) return;
    this.lastTick = tick;
    const seen = new Set<number>();
    for (const e of state.enemies) {
      const act = e.act;
      if (e.role !== FLANKER || e.gone || act === undefined || act.state === 'move' || act.card !== CUT_IN) continue;
      seen.add(e.id);
      let c = this.open.get(e.id);
      if (act.state === 'tell' && (c === undefined || c.since !== act.since)) {
        c = { id: e.id, since: act.since, until: act.until, firstSeen: tick, speed: hypot(state.rider.vel.x, state.rider.vel.y), turnedAt: NO_TICK, strikes: NONE, live: NONE, gap: Infinity, hitAt: NO_TICK };
        this.open.set(e.id, c);
        this.cutIns.push(c);
        if (this.asked >= RIDE) {
          this.owed.push(c);
          this.owedDir ??= [act.dir.x, act.dir.y];
        }
      }
      if (c === undefined) {
        this.orphans += ONCE;
        continue;
      }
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
    if (this.way === null || this.turn === null) return [];
    this.asked += ONCE;
    let way: Steer = this.way;
    if (this.owedDir !== null) {
      way = this.turn(way, this.owedDir);
      this.way = way;
      for (const c of this.owed) c.turnedAt = state.clock.tick;
      this.owed = [];
      this.owedDir = null;
    }
    return [way];
  }
}

/**
 * The real modules with the watch on the rider's takeHits. The watch calls the real one with what it was
 * given and writes nothing of the state: it reads the hazards before the call and the count after it.
 */
function watched(rider: TurnRider): Modules {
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
          if (c === undefined) {
            rider.strays += ONCE;
            continue;
          }
          const shape = h.shape;
          // A Cut-in's lane is a capsule on one tree and a box on another (the enemies' builder's O778): both are read.
          if (shape.kind !== 'capsule' && shape.kind !== 'box') {
            rider.unread += ONCE;
            continue;
          }
          c.live += ONCE;
          const was: Pair = [him.prev.x, him.prev.y];
          const is: Pair = [him.pos.x, him.pos.y];
          const gap = (shape.kind === 'box' ? stretchToBox(was, is, shape) : stretchToStretch(was, is, [shape.x0, shape.y0], [shape.x1, shape.y1]) - shape.r) - HURT;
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
    const rider = new TurnRider(null);
    const run = bedRun('the scout of the Pack Flankers', BED_SEEDS[NONE], rider, { start: START });
    scouted = { at: rider.startAt, faults: run.faults, steps: run.steps };
  }
  return scouted;
}

/** The rides of a turn, one a way of the grid, ridden once at the first asking. */
const ridden = new Map<string, Met[]>();
function ridesOf(said: string): Met[] {
  if (!ridden.has(said)) {
    const turn = TURNS.find(([name]) => name === said)![ONCE];
    const cap = scout().steps + WATCH;
    ridden.set(said, WAYS.map((way) => {
      const name = `he ${said} at each crouch, the way ${way.x},${way.y}`;
      const rider = new TurnRider(way, turn);
      const run = bedRun(name, BED_SEEDS[NONE], rider, { start: START, capSteps: cap, modules: watched(rider) });
      return { name, startAt: rider.startAt, cutIns: rider.cutIns, orphans: rider.orphans, strays: rider.strays, unread: rider.unread, faults: run.faultCount, firstFault: run.faults[NONE] ?? '' };
    }));
  }
  return ridden.get(said)!;
}

/** The Cut-ins of a ride that he turned at. */
function turnedAt(m: Met): CutIn[] {
  return m.cutIns.filter((c) => c.turnedAt !== NO_TICK);
}

for (const [said] of TURNS) {
  describe(`the Cut-in misses the knight who ${said} at each crouch, on the real loop`, () => {
    it('the rides are whole: each started on the scout\'s step and met a crouch, every turn was given inside its crouch\'s wind-up on a knight who rode, every Cut-in and every hazard of one was watched, and some ran to a strike', () => {
      const { at, faults } = scout();
      expect(at).not.toBe(NO_TICK);
      // The scout's one fault is his own word: he gave up on purpose, and the bed ended his ride there.
      expect(faults.length).toBe(ONCE);
      expect(faults[NONE]).toContain(SEEN_TWO);
      const rides = ridesOf(said);
      expect(rides.length).toBe(WAYS.length);
      let struck = NONE;
      for (const m of rides) {
        expect(m.startAt, m.name).toBe(at);
        expect(m.orphans, m.name).toBe(NONE);
        expect(m.strays, m.name).toBe(NONE);
        expect(m.unread, m.name).toBe(NONE);
        const turned = turnedAt(m);
        expect(turned.length, m.name).toBeGreaterThan(NONE);
        for (const c of m.cutIns) {
          const what = `${m.name}, the Cut-in of body ${c.id} from tick ${c.since}`;
          // Seen from the first step of its wind-up.
          expect(c.firstSeen, what).toBe(c.since);
          // One that ran to its strike was watched while it could hurt.
          if (c.strikes > NONE) expect(c.live, what).toBeGreaterThan(NONE);
        }
        for (const c of turned) {
          const what = `${m.name}, the Cut-in of body ${c.id} from tick ${c.since}`;
          // He rode at the crouch, and his turn came on or after its first step and before its wind-up ended.
          expect(c.speed, what).toBeGreaterThan(NONE);
          expect(c.turnedAt, what).toBeGreaterThanOrEqual(c.since);
          expect(c.turnedAt, what).toBeLessThan(c.until);
          if (c.strikes > NONE) struck += ONCE;
        }
      }
      expect(struck).toBeGreaterThan(NONE);
    });

    it('l.125, "misses cleanly if the rider changes course", by the shape: on no step does the hurting shape of a Cut-in he turned at reach his hurt circle', () => {
      const touched: string[] = [];
      for (const m of ridesOf(said)) {
        for (const c of turnedAt(m)) {
          if (c.live > NONE && c.gap <= NONE) touched.push(`${m.name}: the Cut-in of body ${c.id} from tick ${c.since}, turned at on tick ${c.turnedAt}, came to ${c.gap} L of his hurt circle`);
        }
      }
      expect(touched).toEqual([]);
    });

    it('l.125, "misses cleanly if the rider changes course", by the hit: no hit is counted on a step that spends a Cut-in he turned at', () => {
      const hits: string[] = [];
      for (const m of ridesOf(said)) {
        for (const c of turnedAt(m)) {
          if (c.hitAt !== NO_TICK) hits.push(`${m.name}: the Cut-in of body ${c.id} from tick ${c.since}, turned at on tick ${c.turnedAt}, hit him on tick ${c.hitAt}`);
        }
      }
      expect(hits).toEqual([]);
    });

    it('the bed\'s guards find no fault on any of these rides', () => {
      for (const m of ridesOf(said)) expect(m.faults, `${m.name}: ${m.firstFault}`).toBe(NONE);
    });
  });
}
