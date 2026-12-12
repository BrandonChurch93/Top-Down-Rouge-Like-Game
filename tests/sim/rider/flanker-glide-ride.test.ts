// THE LEAD POINT OF A GLIDING KNIGHT IN A PACK FLANKER'S PURSUIT, ON THE REAL LOOP (row O1940 of the
// keeper's list, its open clause "the lead point of a gliding knight", named NOT HELD by the contract's
// builder in tests/sim/integration/flanker-lift-ride.test.ts, "the steps between his let-go and his rest are
// not read", and in flanker-lock-ride.test.ts; his YES of Dec 10, 2026, 7:58 AM MT: "one test file of your
// own under tests/sim/rider/, tests alone").
//
// THE PLAN'S LINE, game-plan/ENEMIES-behaviours.md l.125: "Use the rider's velocity over `flanker_lead_time_s`
// ..., with lead capped at `flanker_lead_cap_L` ... Approach that point from a `flanker_side_offset_L` ... on
// the side assigned at spawn ... With the rider still, use its last facing to pick sides; within
// `flank_near_L` seek the attack or continue at Run toward that side".
// THE GLIDE, game-plan/BALANCE-feel.md l.262: "`rider_stop_s` ... to halt": from the step the steering falls
// silent the knight still moves, slower each step, and stands on the last step of that time. In those steps
// he HAS a velocity, so "that point" is ahead of him by his velocity of that step over the lead time: nearer
// each step, and not the point of his full ride, and not the knight himself.
// THE WAY OF THE GLIDE, kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule 4: "He comes to rest
// along the way he keeps ... his speed through the stop ... So no reader hears two ways. The cost: the glide
// of his stop after a roll, `rider_stop_s` at most, goes the kept way."
// THE ORDER OF A STEP (src/sim/contract/steps.ts): the rider moves before the enemies do, so a Pack Flanker
// reads the knight as he is AFTER his own move of the same step; the test reads him so.
//
// THE RIDES, the model of flanker-lift-ride.test.ts on the bed's first level at a view of 1 BY NAME
// (ZOOM_NONE: no clause here is of the view). The knight stands (he is kept alive) until two Pack Flankers
// have come on the screen; then he rides a way, rolls a quarter turn or does not, lets go, and stands. A
// step of the world is read where a Pack Flanker stood FARTHER than flank_near_L from the knight before it
// (inside that the plan gives it the knight himself, the enemies' builder's own reading: not read here).
// A step that heads STRAIGHT for a place is a step of the rule; a step round a solid, round another body, of
// a push or of an attack heads elsewhere and says nothing here.
// ROUND THE KNIGHT (the keeper's row O2802; the lead's ruling wh21 of Dec 10, 2026, 1:16 PM MT, on l.26 and
// l.125: "a body that crosses his centre and comes out behind him is a fault ... Where a flanker built today
// walks on to the centre of a standing knight, that is against l.125 itself"; the enemies' builder's head of
// that row, his mail of 6:56 PM MT): a Pack Flanker whose straight way to its side of the point would cross
// the knight walks round him to it, along the tangent to the circle of the two body radii about him. Such a
// step is a step of the rule as much as a straight one: it is read (roundFor), counted apart, and the
// clauses below say "straight, or round him". Before that row a body behind him walked through him and its
// step was straight; the turn of this file is of the reading alone, no expected count is taken down: on the
// rides of the turn (Dec 10, 2026, 7:42 PM MT) NOT ONE step of a ride or a glide heads elsewhere.
// A way round him names its place less sharply than a straight one: two places behind him on one side of him
// have one tangent. So the two wrong points and the two ways of a roll are still told apart by the straight
// steps alone, and a step round him is asked only whether it goes for the point it should.
// One clause a test:
//   the rides are whole, and the glide is as long as the plan says: rider_stop_s less the step he stands on;
//   l.125, "Use the rider's velocity over flanker_lead_time_s": in every glide there is a Pack Flanker in
//     CLEAR PURSUIT (it headed for a side of the point, straight or round him, on his last step before any
//     turn), and every such body heads so for a side of the point his velocity of THAT step lays ahead of him, at every
//     step of the glide; so every step of a glide that heads elsewhere is of a body that was turned aside
//     before the glide began (MEASURED Dec 10, 2026, by a probe that is not kept: one Gargoyle Hound with a
//     Boar Raider 0.40 L off it, round which it stepped), and over all the rides more steps of the glide
//     head for the point than elsewhere;
//   the same line, the two wrong points: not one step of the glide heads straight for a side of the point of
//     his full ride (the lead he had before the let-go), and not one for a side of the knight himself;
//   the lead grows shorter with him: each step of the glide lays the point nearer him than the step before,
//     and none is over the cap;
//   addendum 046, rule 4: after a roll that is not kept the glide's point lies along the way he RODE, and
//     not one step heads for a side of the point along the roll's way;
//   THE RED CONTROL of that clause: after a turn that is kept the glide's point lies along the TURN's way,
//     and not one step heads for a side of the point along the ride's;
//   THE CONTROL of the reading: while he rides, before any turn, the same reading holds of his velocity of
//     each step, the cap met at his full speed;
//   THE RED CONTROL of the reading: one ride again with the enemies' move made DEAF to his velocity (the real
//     move, handed a knight of no velocity, who has his own again after it): in the glide not one step heads
//     for a side of the point and steps head for a side of the knight himself; so the clauses above are held
//     by the rule and not by the reading;
//   l.125, "on the side assigned at spawn": no Pack Flanker heads for one side at one step of a ride and for
//     the other at another, ride, glide and rest together;
//   and the bed's guards on every such ride.
// NOT HELD HERE: a Pack Flanker inside flank_near_L; a tougher Pack Flanker's lead time (ENEMIES-behaviours.md
// l.137: none came in these rides; one that comes is not read and is counted); the cap inside a glide (his
// first step of the glide is under it already); "alternating members by arrival order" and the Cut-in's lock
// (the contract's builder's, on the row); a real thumb, which no test can hold.
// No number of the game is typed: the times, the cap, the offset and the near range are the plan's, read
// from the data; the knight's velocity is the state's own; the ways are sums of the steer's own grid; the
// seed is the bed's first; every count is of what the rides met.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, buildModules, stepNumber, ticksOf } from '../../../src/sim/index';
import type { InputBody, Modules, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, StandRider, bedRun, start } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { RIDE_LIMIT_MS } from './ride-limit';

// Every test here rides the real loop, or reads rides that the first of them rode: its limit is the ride's,
// named (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS, hookTimeout: RIDE_LIMIT_MS });

type Steer = InputBody & { type: 'steer' };
interface Vec { x: number; y: number }

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The two sides of a line. */
const SIDES: readonly number[] = [ONCE, -ONCE];
/** The role's word of the plan (ENEMIES-behaviours.md l.123). */
const FLANKER = 'Pack Flanker';
/** The look back of addendum 046 and the time of his halt, in his steps (BALANCE-feel.md l.262). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The steps of a glide in which he still moves: his halt, less the step he stands on. */
const GLIDE = STOP - ONCE;
/** The steps he rides before the turn: twice his time to full ride and to a halt, so he rode at full speed for more than the look back. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
/** The steps the Pack Flankers are watched after his let-go: the time of the first caption. A bound, not a figure of the rule. */
const WATCH = ticksOf(settingNumber('teach_ride_caption_s'));
/** l.125: the time his velocity is read over, the most the point lies ahead, how far off the line a Pack Flanker's place lies, and the range inside which the plan gives it the knight himself. */
const LEAD_S = proseNumber('flanker_lead_time_s');
const LEAD_CAP = proseNumber('flanker_lead_cap_L');
const OFFSET = proseNumber('flanker_side_offset_L');
const NEAR = proseNumber('flank_near_L');
/** The knight's body circle, which a body that heads past him keeps its own circle off (ENEMIES-behaviours.md l.26; the lead's wh21). */
const BODY = settingNumber('rider_body_radius_L');
/** The room of a float's sum: the root of the least step of a number near one. A step heads straight for a place where the sine of the angle between them is under it. */
const ROOM = Math.sqrt(Number.EPSILON);
/** The eight ways of the grid: each a sum of whole parts of STEER_GRID. */
const WAYS: readonly Steer[] = [-STEER_GRID, NONE, STEER_GRID]
  .flatMap((x) => [-STEER_GRID, NONE, STEER_GRID].map((y): Steer => ({ type: 'steer', x, y })))
  .filter((s) => s.x !== NONE || s.y !== NONE);
/** A quarter turn of a way: a thumb's roll. */
function quarter(way: Steer): Steer {
  return { type: 'steer', x: -way.y + NONE, y: way.x };
}
/** The samples of a roll: none (a plain let-go); the least, one, which is not kept; and the look back and one more, which is kept. */
const ROLLS: readonly number[] = [NONE, ONCE, STOP + ONCE];
/** The bed's start at a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };
/** The scout's word when he has seen what he came for. */
const SEEN_TWO = 'the scout has seen two Pack Flankers on the screen';

/** The Pack Flankers of a state that live. */
function flankers(state: State): State['enemies'] {
  return state.enemies.filter((e) => e.role === FLANKER && !e.gone);
}

/**
 * The knight who stands until two Pack Flankers have come on the screen and no overlay is open, and then
 * lifts: at his askings with no overlay open he sends `way` for RIDE of them, its quarter turn for `roll`
 * more, a steer of nought at the next, and nothing ever after. He answers a hand, a chest and the prompt as
 * the other riders of the bed do (the bed's StandRider answers them), and sends nothing else under one.
 * `startAt`, `turnAt` and `letGoAt` are the world's ticks he was asked on at his first sample of the ride,
 * his first of the turn and his nought, NO_TICK until then. `seen`, where it is given, is handed the state
 * at every asking, before anything is answered. The SCOUT (no `way`) gives up in so many words where the
 * others start to ride, and the bed ends his ride: his calls are their bound.
 */
class LateLift implements BedRider {
  private readonly stand = new StandRider();
  private asked = NONE;
  startAt: number = NO_TICK;
  turnAt: number = NO_TICK;
  letGoAt: number = NO_TICK;

  constructor(private readonly way: Steer | null, private readonly roll: number = NONE, private readonly seen: ((state: State) => void) | null = null) {}

  inputs(state: State): InputBody[] {
    this.seen?.(state);
    if (state.run.overlay !== null) return this.stand.inputs(state);
    if (this.startAt === NO_TICK) {
      if (flankers(state).filter((e) => e.onScreenTick !== NO_TICK).length < TWO) return [];
      this.startAt = state.clock.tick;
      if (this.way === null) throw new Error(SEEN_TWO);
    }
    if (this.way === null) return [];
    this.asked += ONCE;
    if (this.asked <= RIDE) return [this.way];
    if (this.asked <= RIDE + this.roll) {
      if (this.turnAt === NO_TICK) this.turnAt = state.clock.tick;
      return [quarter(this.way)];
    }
    if (this.asked > RIDE + this.roll + ONCE) return [];
    this.letGoAt = state.clock.tick;
    return [{ type: 'steer', x: NONE, y: NONE }];
  }
}

/** The unit of a way. */
function unit(s: Vec): Vec {
  const len = hypot(s.x, s.y);
  return { x: s.x / len, y: s.y / len };
}

/** True where a step `d` from `p` heads straight for the place `g`. */
function headsFor(p: Vec, d: Vec, g: Vec): boolean {
  const tx = g.x - p.x;
  const ty = g.y - p.y;
  const far = hypot(tx, ty);
  const len = hypot(d.x, d.y);
  if (far === NONE || len === NONE) return false;
  return Math.abs(d.x * ty - d.y * tx) / (far * len) < ROOM && d.x * tx + d.y * ty > NONE;
}

/**
 * The side of the line of `way` through the point `at` whose place a step `d` from `p` heads straight for;
 * NONE where it heads for neither, and where it heads straight at the point itself (a body in line with the
 * two places heads for the far one as it heads for the point). Where it heads for both, the nearer.
 */
function sideOf(at: Vec, way: Vec, p: Vec, d: Vec): number {
  if (headsFor(p, d, at)) return NONE;
  const hit = SIDES
    .map((side) => ({ side, g: { x: at.x - way.y * OFFSET * side, y: at.y + way.x * OFFSET * side } }))
    .filter(({ g }) => headsFor(p, d, g))
    .sort((a, b) => hypot(a.g.x - p.x, a.g.y - p.y) - hypot(b.g.x - p.x, b.g.y - p.y));
  return hit[NONE]?.side ?? NONE;
}

/**
 * True where a step `d` from `p` is the way ROUND THE KNIGHT to the place `g` (the keeper's row O2802; the
 * lead's ruling wh21 of Dec 10, 2026, 1:16 PM MT on ENEMIES-behaviours.md l.26 and l.125: "a body that
 * crosses his centre and comes out behind him is a fault"; the enemies' builder's reading of it, held by his
 * own tests/sim/enemies/flanker-round-knight.test.ts): the straight way to `g` would bring the body's circle
 * on to his body circle, he ahead on it and `g` beyond him, and the step is the tangent from the body to the
 * circle of the two radii about him, on the side of him `g` lies on; a body inside that circle steps square
 * to the line to him. The circle is no wider than `g` stands from him. Where the straight way is clear of
 * him there is no way round, and this is false.
 */
function roundFor(p: Vec, d: Vec, g: Vec, knight: Vec, radius: number): boolean {
  const far = hypot(g.x - p.x, g.y - p.y);
  const len = hypot(d.x, d.y);
  if (far === NONE || len === NONE) return false;
  const sx = (g.x - p.x) / far;
  const sy = (g.y - p.y) / far;
  const keep = Math.min(radius + BODY, hypot(g.x - knight.x, g.y - knight.y));
  const cx = knight.x - p.x;
  const cy = knight.y - p.y;
  const along = cx * sx + cy * sy;
  const aside = cx * sy - cy * sx;
  if (!(keep > NONE) || along <= NONE || along >= far || Math.abs(aside) >= keep) return false;
  const dc = hypot(cx, cy);
  const sine = dc > keep ? keep / dc : ONCE;
  const cosine = Math.sqrt(ONCE - sine * sine);
  // Dead on him the side is the body's own, which the state does not tell: either.
  return SIDES.filter((turn) => aside === NONE || aside > NONE === turn > NONE).some((turn) => {
    const wx = (cx / dc) * cosine - (cy / dc) * sine * turn;
    const wy = (cy / dc) * cosine + (cx / dc) * sine * turn;
    return Math.abs(d.x * wy - d.y * wx) / len < ROOM && d.x * wx + d.y * wy > NONE;
  });
}

/** True where a step `d` from `p` is the way round the knight to a place on either side of the line of `way` through the point `at` (roundFor). */
function roundSide(at: Vec, way: Vec, p: Vec, d: Vec, knight: Vec, radius: number): boolean {
  return SIDES.some((side) => roundFor(p, d, { x: at.x - way.y * OFFSET * side, y: at.y + way.x * OFFSET * side }, knight, radius));
}

/** The point `far` along `way` from `at`. */
function ahead(at: Vec, way: Vec, far: number): Vec {
  return { x: at.x + way.x * far, y: at.y + way.y * far };
}

/** The steps of Pack Flankers read in one part of a ride. */
interface Part {
  /** The world's steps of the part, and how far ahead of him the point lay at each (l.125: his speed of the step over the lead time, the cap at the most). */
  ticks: number;
  leads: number[];
  /** The steps in which his speed over the lead time was over the cap. */
  capped: number;
  /** The Pack Flankers' steps: all; those of a body inside flank_near_L, of a tougher body, and those that did not move (none of them read). */
  steps: number;
  near: number;
  tougher: number;
  still: number;
  /** Of the rest: straight for a side of the point his velocity of that step lays ahead of him. */
  forLead: number;
  /** Straight for a side of the knight himself, the point of no lead. */
  forSelf: number;
  /** Straight for a side of the point of his full ride, the lead he had before the let-go. */
  forFull: number;
  /** Straight for a side of the point that far ahead along the way he rode, and along the turn's way. */
  forRideWay: number;
  forTurnWay: number;
  /** Not straight for it: round the knight to a side of the point of his velocity (roundFor); and so to a side of the point that far ahead along the way he rode, and along the turn's way. */
  roundLead: number;
  roundRideWay: number;
  roundTurnWay: number;
  /** Anywhere else than the point of his velocity. */
  other: number;
  /** The steps of the bodies in clear pursuit (those that headed for a side of the point, straight or round him, on his last step before any turn): straight for a side of the point, round him to one, and all else (elsewhere, still, or inside flank_near_L). */
  clearFor: number;
  clearRound: number;
  clearElse: number;
}
function part(): Part {
  return { ticks: NONE, leads: [], capped: NONE, steps: NONE, near: NONE, tougher: NONE, still: NONE, forLead: NONE, forSelf: NONE, forFull: NONE, forRideWay: NONE, forTurnWay: NONE, roundLead: NONE, roundRideWay: NONE, roundTurnWay: NONE, other: NONE, clearFor: NONE, clearRound: NONE, clearElse: NONE };
}

/** What a ride of this file met. */
interface Met {
  name: string;
  /** The samples of the turn he sent, and the steps the world took from his first of them to his let-go (none where he did not turn). */
  roll: number;
  rolled: number;
  startAt: number;
  letGoAt: number;
  /** The first tick he stood still after his let-go, NO_TICK where he never did. */
  restAt: number;
  /** How far ahead the point lay on his last step before the turn or the let-go: the point of his full ride. */
  fullLead: number;
  /** The steps before any turn, the steps of the glide, and the steps of his rest. */
  riding: Part;
  glide: Part;
  rest: Part;
  /** The bodies in clear pursuit on his last step before any turn. */
  clear: number;
  /** The bodies that headed for a side, and those that headed for both sides in the ride. */
  bodies: number;
  bothSides: number;
  faults: number;
  firstFault: string;
}

/**
 * The real modules with the enemies' move made deaf to the knight's velocity: the real move runs on a knight
 * whose velocity is nought for its length, and he has his own again after it. A twin for the red control
 * alone: no rule of the game is so.
 */
function deaf(): Modules {
  const real = buildModules();
  return {
    ...real,
    enemies: {
      ...real.enemies,
      move(state, ctx): void {
        const v = state.rider.vel;
        const own = { x: v.x, y: v.y };
        v.x = NONE;
        v.y = NONE;
        try {
          real.enemies.move(state, ctx);
        } finally {
          v.x = own.x;
          v.y = own.y;
        }
      },
    },
  };
}

/** One ride on the real modules (or on `modules`, the twin's): he stands for the Pack Flankers, rides `way`, turns a quarter for `roll` steps, lets go, and stands. */
function rideOf(way: Steer, roll: number, cap: number, modules: Modules = buildModules()): Met {
  const w = unit(way);
  const t = unit(quarter(way));
  const name = `the way ${way.x},${way.y}, a quarter turn of ${roll}`;
  const met: Met = { name, roll, rolled: NONE, startAt: NO_TICK, letGoAt: NO_TICK, restAt: NO_TICK, fullLead: NONE, riding: part(), glide: part(), rest: part(), clear: NONE, bodies: NONE, bothSides: NONE, faults: NONE, firstFault: '' };
  const sides = new Map<number, Set<number>>();
  // The bodies in clear pursuit: laid anew at every step before a turn, so that the last of them stands.
  let clear = new Set<number>();
  let before: { tick: number; places: Map<number, Vec> } | null = null;
  const rider: LateLift = new LateLift(way, roll, (state) => {
    const was = before;
    const tick = state.clock.tick;
    const r = state.rider;
    const speed = hypot(r.vel.x, r.vel.y);
    // A step of the world between the two askings, after he began to ride.
    if (was !== null && rider.startAt !== NO_TICK && was.tick >= rider.startAt && tick === was.tick + ONCE) {
      // Which part of the ride the step is of: before any turn; the glide (the nought is taken, he still moves); his rest. The steps of the roll are of no part.
      const of = rider.letGoAt !== NO_TICK && was.tick >= rider.letGoAt
        ? (speed > NONE ? met.glide : met.rest)
        : (rider.turnAt === NO_TICK && speed > NONE ? met.riding : null);
      if (of === met.rest && met.restAt === NO_TICK) met.restAt = tick;
      if (of !== null) {
        // The line he moves along: his velocity's, and where he stands the way he keeps (l.125, "its last facing").
        const line = speed > NONE ? { x: r.vel.x / speed, y: r.vel.y / speed } : { x: r.dir.x, y: r.dir.y };
        const lead = Math.min(LEAD_CAP, speed * LEAD_S);
        if (of === met.riding) {
          met.fullLead = lead;
          clear = new Set<number>();
        }
        of.ticks += ONCE;
        of.leads.push(lead);
        if (speed * LEAD_S > LEAD_CAP) of.capped += ONCE;
        for (const e of flankers(state)) {
          const p = was.places.get(e.id);
          if (p === undefined) continue;
          of.steps += ONCE;
          const inClear = of !== met.riding && clear.has(e.id);
          if (inClear) of.clearElse += ONCE;
          if (hypot(p.x - r.pos.x, p.y - r.pos.y) <= NEAR) {
            of.near += ONCE;
            continue;
          }
          if (e.tougher === true) {
            of.tougher += ONCE;
            continue;
          }
          const d = { x: e.pos.x - p.x, y: e.pos.y - p.y };
          if (d.x === NONE && d.y === NONE) {
            of.still += ONCE;
            continue;
          }
          const side = sideOf(ahead(r.pos, line, lead), line, p, d);
          if (side !== NONE) {
            of.forLead += ONCE;
            if (of === met.riding) clear.add(e.id);
            if (inClear) {
              of.clearElse -= ONCE;
              of.clearFor += ONCE;
            }
            const said = sides.get(e.id) ?? new Set<number>();
            said.add(side);
            sides.set(e.id, said);
          } else if (roundSide(ahead(r.pos, line, lead), line, p, d, r.pos, e.radius)) {
            of.roundLead += ONCE;
            if (of === met.riding) clear.add(e.id);
            if (inClear) {
              of.clearElse -= ONCE;
              of.clearRound += ONCE;
            }
            if (roundSide(ahead(r.pos, w, lead), w, p, d, r.pos, e.radius)) of.roundRideWay += ONCE;
            if (roundSide(ahead(r.pos, t, lead), t, p, d, r.pos, e.radius)) of.roundTurnWay += ONCE;
          } else {
            of.other += ONCE;
          }
          if (sideOf(r.pos, line, p, d) !== NONE) of.forSelf += ONCE;
          if (sideOf(ahead(r.pos, line, met.fullLead), line, p, d) !== NONE) of.forFull += ONCE;
          if (sideOf(ahead(r.pos, w, lead), w, p, d) !== NONE) of.forRideWay += ONCE;
          if (sideOf(ahead(r.pos, t, lead), t, p, d) !== NONE) of.forTurnWay += ONCE;
        }
      }
    }
    before = { tick, places: new Map(flankers(state).map((e) => [e.id, { x: e.pos.x, y: e.pos.y }])) };
  });
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: START, capSteps: cap, modules });
  met.startAt = rider.startAt;
  met.letGoAt = rider.letGoAt;
  met.rolled = rider.turnAt === NO_TICK ? NONE : rider.letGoAt - rider.turnAt;
  met.clear = clear.size;
  met.bodies = sides.size;
  met.bothSides = [...sides.values()].filter((said) => said.size > ONCE).length;
  met.faults = run.faultCount;
  met.firstFault = run.faults[NONE] ?? '';
  return met;
}

/** The rides of this file, ridden once at the first asking: the scout, and every lift, parted by the steps the world took in its roll: no more than the look back (not kept: the plain let-go is one of them), or more (kept). */
interface Rides { scoutAt: number; scoutFaults: string[]; cap: number; all: Met[]; notKept: Met[]; kept: Met[] }
let ridden: Rides | null = null;
function rides(): Rides {
  if (ridden !== null) return ridden;
  const scout = new LateLift(null);
  const scouted = bedRun('the scout of the Pack Flankers', BED_SEEDS[NONE], scout, { start: START });
  // The scout's calls, and after them the ride, the longest turn, the let-go, and the watch.
  const cap = scouted.steps + RIDE + STOP + ONCE + ONCE + WATCH;
  const all = ROLLS.flatMap((roll) => WAYS.map((way) => rideOf(way, roll, cap)));
  ridden = { scoutAt: scout.startAt, scoutFaults: scouted.faults, cap, all, notKept: all.filter((m) => m.rolled <= STOP), kept: all.filter((m) => m.rolled > STOP) };
  return ridden;
}

/** The sum of a count over rides. */
function sum(list: readonly Met[], of: (m: Met) => number): number {
  return list.reduce((a, m) => a + of(m), NONE);
}

/** The line of a part's counts, for the test's own print. */
function lineOf(word: string, list: readonly Met[], of: (m: Met) => Part): string {
  const n = (count: (p: Part) => number): number => sum(list, (m) => count(of(m)));
  return `    ${word}: ${n((p) => p.ticks)} steps of the world, ${n((p) => p.capped)} at the cap; ${n((p) => p.steps)} steps of Pack Flankers, ${n((p) => p.near)} inside flank_near_L, ${n((p) => p.tougher)} of a tougher body, ${n((p) => p.still)} still; `
    + `${n((p) => p.forLead)} straight for a side of the point of his velocity, ${n((p) => p.other)} elsewhere; ${n((p) => p.roundLead)} round the knight to one (${n((p) => p.roundRideWay)} so along the ride's way, ${n((p) => p.roundTurnWay)} along the turn's); of the bodies in clear pursuit ${n((p) => p.clearFor)} straight, ${n((p) => p.clearRound)} round him and ${n((p) => p.clearElse)} else; ${n((p) => p.forSelf)} for a side of himself, ${n((p) => p.forFull)} of his full ride's point, ${n((p) => p.forRideWay)} along the ride's way, ${n((p) => p.forTurnWay)} along the turn's`;
}

describe('ENEMIES-behaviours.md l.125 on the real loop: the lead point of a gliding knight in a Pack Flanker\'s pursuit', () => {
  it('the rides are whole: the scout saw two Pack Flankers; each lift started on his step, let go, glided rider_stop_s less the step he stands on, and came to rest; Pack Flankers far from him stepped in every glide; the rider moves before the enemies', () => {
    const { scoutAt, scoutFaults, cap, all: ALL, notKept: NOT_KEPT, kept: KEPT } = rides();
    expect(scoutAt).not.toBe(NO_TICK);
    // The scout's one fault is his own word: he gave up on purpose, and the bed ended his ride there.
    expect(scoutFaults.length).toBe(ONCE);
    expect(scoutFaults[NONE]).toContain(SEEN_TWO);
    expect(ALL.length).toBe(ROLLS.length * WAYS.length);
    // The reader reads him after his own move of the same step.
    expect(stepNumber('riderMoves')).toBeLessThan(stepNumber('enemiesMove'));
    for (const m of ALL) {
      expect(m.startAt, m.name).toBe(scoutAt);
      expect(m.letGoAt, m.name).toBeGreaterThan(scoutAt);
      expect(m.rolled, m.name).toBeGreaterThanOrEqual(m.roll);
      expect(m.glide.ticks, m.name).toBe(GLIDE);
      expect(m.restAt, m.name).toBe(m.letGoAt + GLIDE + ONCE);
      expect(m.glide.forLead + m.glide.roundLead + m.glide.other, m.name).toBeGreaterThan(NONE);
    }
    for (const m of ALL.filter((r) => r.roll <= ONCE)) expect(NOT_KEPT, m.name).toContain(m);
    for (const m of ALL.filter((r) => r.roll > STOP)) expect(KEPT, m.name).toContain(m);
    console.log(`  a Pack Flanker's step while the knight glides: the scout saw two on the screen at tick ${scoutAt}; ${ALL.length} lifts of ${ROLLS.join(', ')} samples of a quarter turn, each of at most ${cap} calls; a glide of ${GLIDE} steps, the point ahead by ${JSON.stringify(ALL[NONE]!.glide.leads)} L after ${ALL[NONE]!.fullLead} L of his full ride (the cap ${LEAD_CAP} L)`);
    for (const [word, list] of [['not kept', NOT_KEPT], ['kept', KEPT]] as const) {
      console.log(`   ${word}, ${list.length} rides:`);
      console.log(lineOf('riding', list, (m) => m.riding));
      console.log(lineOf('the glide', list, (m) => m.glide));
      console.log(lineOf('his rest', list, (m) => m.rest));
    }
  });

  it('l.125, "Use the rider\'s velocity over flanker_lead_time_s": in every glide a Pack Flanker is in clear pursuit, and every such body heads for a side of the point his velocity of that step lays ahead of him, straight or round the knight where the straight way would cross him (O2802), at every step of the glide; over all the rides more steps of the glide head for the point than elsewhere', () => {
    const { all: ALL } = rides();
    for (const m of ALL) {
      expect(m.clear, m.name).toBeGreaterThan(NONE);
      expect(m.glide.clearFor + m.glide.clearRound, m.name).toBe(m.clear * GLIDE);
      expect(m.glide.clearElse, m.name).toBe(NONE);
    }
    expect(sum(ALL, (m) => m.glide.forLead + m.glide.roundLead)).toBeGreaterThan(sum(ALL, (m) => m.glide.other));
    console.log(`  the bodies in clear pursuit, a ride: ${ALL.map((m) => m.clear).join(' ')}; their steps of the glide straight for the point: ${sum(ALL, (m) => m.glide.clearFor)}, round the knight to it: ${sum(ALL, (m) => m.glide.clearRound)}, else ${sum(ALL, (m) => m.glide.clearElse)}; the steps of a glide elsewhere, a ride: ${ALL.map((m) => m.glide.other).join(' ')}`);
  });

  it('the two wrong points: not one step of a glide heads straight for a side of the point of his full ride, and not one for a side of the knight himself', () => {
    for (const m of rides().all) {
      expect(m.glide.forFull, m.name).toBe(NONE);
      expect(m.glide.forSelf, m.name).toBe(NONE);
    }
  });

  it('the lead grows shorter with him: each step of a glide lays the point nearer him than the step before, the first nearer than his full ride\'s, the last still ahead of him, and none over the cap', () => {
    for (const m of rides().all) {
      const leads = [m.fullLead, ...m.glide.leads];
      for (let i = ONCE; i < leads.length; i += ONCE) expect(leads[i]!, `${m.name}, step ${i} of the glide`).toBeLessThan(leads[i - ONCE]!);
      expect(leads[leads.length - ONCE]!, m.name).toBeGreaterThan(NONE);
      expect(m.fullLead, m.name).toBeLessThanOrEqual(LEAD_CAP);
      expect(m.glide.capped, m.name).toBe(NONE);
    }
  });

  it('addendum 046, rule 4, "the glide of his stop after a roll ... goes the kept way": after a roll that is not kept the glide\'s point lies along the way he rode, and not one step heads for a side of the point along the roll\'s way', () => {
    for (const m of rides().notKept) {
      expect(m.glide.forRideWay, m.name).toBe(m.glide.forLead);
      expect(m.glide.roundRideWay, m.name).toBe(m.glide.roundLead);
      expect(m.glide.forTurnWay, m.name).toBe(NONE);
    }
  });

  it('THE RED CONTROL: after a turn of more than rider_stop_s the glide\'s point lies along the turn\'s way, and not one step heads for a side of the point along the ride\'s', () => {
    const { kept: KEPT } = rides();
    expect(KEPT.length).toBeGreaterThan(NONE);
    for (const m of KEPT) {
      expect(m.glide.forTurnWay, m.name).toBe(m.glide.forLead);
      expect(m.glide.roundTurnWay, m.name).toBe(m.glide.roundLead);
      expect(m.glide.forTurnWay + m.glide.roundTurnWay, m.name).toBeGreaterThan(NONE);
      expect(m.glide.forRideWay, m.name).toBe(NONE);
    }
  });

  it('THE CONTROL of the reading: while he rides, before any turn, more steps head for a side of the point of his velocity, straight or round him (O2802), than anywhere else, all of them along the way he rides, and his full speed is at the cap', () => {
    for (const m of rides().all) {
      expect(m.riding.forLead + m.riding.roundLead, m.name).toBeGreaterThan(m.riding.other);
      expect(m.riding.forRideWay, m.name).toBe(m.riding.forLead);
      expect(m.riding.roundRideWay, m.name).toBe(m.riding.roundLead);
      expect(m.riding.capped, m.name).toBeGreaterThan(NONE);
      expect(m.fullLead, m.name).toBe(LEAD_CAP);
    }
  });

  it('THE RED CONTROL of the reading: with the enemies\' move made deaf to his velocity, not one step of the glide heads for a side of the point, and steps head for a side of the knight himself', () => {
    const { cap, all: ALL } = rides();
    const twin = ALL[NONE]!;
    const m = rideOf(WAYS[NONE]!, ROLLS[NONE]!, cap, deaf());
    // The twin's ride is the same ride: the same start, the same let-go, the same glide of the knight.
    expect(m.startAt).toBe(twin.startAt);
    expect(m.letGoAt).toBe(twin.letGoAt);
    expect(m.glide.leads).toEqual(twin.glide.leads);
    expect(m.glide.forLead + m.glide.other).toBeGreaterThan(NONE);
    expect(m.glide.forLead).toBe(NONE);
    expect(m.glide.forSelf).toBeGreaterThan(NONE);
    expect(m.riding.forLead).toBe(NONE);
    expect(m.riding.forSelf).toBeGreaterThan(NONE);
    // And the hearing ride of the same way is the other way round.
    expect(twin.glide.forLead).toBeGreaterThan(NONE);
    expect(twin.glide.forSelf).toBe(NONE);
    console.log(`  the deaf twin, ${m.name}: in the glide ${m.glide.forLead} steps for a side of the point and ${m.glide.forSelf} for a side of himself (the hearing ride: ${twin.glide.forLead} and ${twin.glide.forSelf}); riding, ${m.riding.forLead} and ${m.riding.forSelf} (${twin.riding.forLead} and ${twin.riding.forSelf})`);
  });

  it('l.125, "on the side assigned at spawn": no Pack Flanker heads for one side at one step of a ride and for the other at another, ride, glide and rest together', () => {
    for (const m of rides().all) {
      expect(m.bodies, m.name).toBeGreaterThan(NONE);
      expect(m.bothSides, m.name).toBe(NONE);
    }
  });

  it('the bed\'s guards find no fault on any such ride', () => {
    for (const m of rides().all) expect(`${m.faults} ${m.firstFault}`, m.name).toBe(`${NONE} `);
  });
});
