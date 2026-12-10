// THE CUT-IN'S LOCK, ON THE REAL LOOP (row O1940 of work/OWED.md, its open clause "the Cut-in's lock", named
// not held in the sibling flanker-lift-ride.test.ts). The Pack Flanker is the first new role a player is
// taught (game-plan/ENEMIES-behaviours.md l.646, "Pack Flanker on level 1, because minute zero teaches
// Swarmer"), and a regular's one attack is the Cut-in. THE PLAN'S LINES, game-plan/ENEMIES-behaviours.md:
//   l.125: "Cuts off a steady riding line, then misses cleanly if the rider changes course."; "Use the
//     rider's velocity over `flanker_lead_time_s` ..., with lead capped at `flanker_lead_cap_L` ...";
//   l.129: "Lock toward the predicted intercept, clipped to the lane length, when the tell starts";
//   l.133: "**Strike**: ..., ... L long by ... L wide, Hit." and "A solid obstacle ends travel and starts
//     Recovery, without a second impact.";
//   l.135: "Turn when it crouches, across the line its head points along".
// The lesson of the role stands on the lock: what is fixed at the crouch cannot follow a knight who turns
// after it. THE CONTRACT'S WORD of it, src/sim/contract/types.ts, EnemyAct: "`dir` is the locked bearing of
// the attack, a unit vector." Every clause here reads that word and the places of the state, and no file of
// the enemies.
// THE RIDES, on the bed's first level at a view of 1 BY NAME (ZOOM_NONE: no clause here is of the view; the
// lead's rule of Dec 5, 2026, 7:56 PM MT), every module the real one. The knight stands (he is kept alive)
// until two Pack Flankers have come on the screen, as the sibling's does, and rides a way of the grid. At
// the first Cut-in whose wind-up begins once he has ridden his way for longer than the look back, THE
// CROUCH, he gives his ANSWER at his very next sample, inside that wind-up:
//   he rides on (the steady line of l.125);
//   he turns a quarter turn and rides it (l.135, the rider's answer);
//   he lets go and stands (kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule 1);
//   he rolls a quarter turn for one sample and lets go (the same rule: a roll that is not kept).
// Every Cut-in of every Pack Flanker is watched from the first step of its wind-up to the last of its
// recovery, the crouch and all that came after it in the ride: under the last two answers the later ones
// begin on a knight who stands.
// One clause a test, and each block of tests is one answer:
//   the rides are whole: each started on the scout's step and met its crouch; the answer was given inside
//     the crouch's wind-up; every Cut-in seen was seen from the first step of its wind-up;
//   l.129, "when the tell starts": the bearing of a Cut-in is the same pair of numbers at every step from
//     the first of its wind-up to the last of its recovery, whatever the knight did under it;
//   l.129 and l.125, "toward the predicted intercept": on the first step of the wind-up the bearing points
//     from the body to the knight's place a lead time ahead by his velocity, the lead capped; and some of
//     them point elsewhere than at the knight himself, so the clause is held by the lead and not by a body
//     that aims at where he is;
//   l.133, the strike goes along the lock: every step a body takes in its strike is a step along the
//     bearing it shows on that step;
//   l.133, "... L long": a strike that ran its whole time carried its body the card's length, and no strike
//     carried one further;
//   and the bed's guards on every such ride.
// NOT HELD HERE: that the knight who turns is missed (l.125, "misses cleanly": held in the sibling
// flanker-miss-ride.test.ts, by a watch on the rider's takeHits) and that the knight who rides on is cut off;
// "after approaching the assigned half of the rider's facing line" and "If a wall blocks that half" (l.129);
// "If the intercept would cross a blocked surface, wait"; the count of active Cut-ins; the moving hurtbox
// and its width; the tougher tier's lead time; an elite's, a giant's or a lord's Cut-in and its mark; the
// lead point of a gliding knight in the PURSUIT and "alternating members by arrival order" (l.125), which
// stay open on the row. NOT HELD in any file: a real thumb.
// No number of the game is typed: the times, the lead and the card's length are the plan's, read from the
// data; the card is named by its data id; the ways are sums of the steer's own grid; the seed is the bed's
// first; every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { enemyAttackNumber, proseNumber, settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, StandRider, bedRun, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The role's word of the plan (ENEMIES-behaviours.md l.123). */
const FLANKER = 'Pack Flanker';
/** The card, by its data id (ENEMIES-behaviours.md l.127). */
const CUT_IN = 'Cut-in, Pack Flanker';
/** The card's length, and its strike's time in steps (l.133). */
const REACH = enemyAttackNumber(CUT_IN, 'reach_L');
const STRIKE = ticksOf(enemyAttackNumber(CUT_IN, 'strike_s'));
/** The lead time and the lead's cap (l.125). */
const LEAD = proseNumber('flanker_lead_time_s');
const LEAD_CAP = proseNumber('flanker_lead_cap_L');
/** The look back of addendum 046, in his steps. */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The steps he rides before a crouch counts: twice his time to full ride and to a halt, so he rode his way for more than the look back. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
/** The steps of a ride after the scout's: four times the first caption. A bound, not a figure of the rule. */
const WATCH = TWO * TWO * ticksOf(settingNumber('teach_ride_caption_s'));
/** The room of a float's sum: the root of the least step of a number near one. */
const ROOM = Math.sqrt(Number.EPSILON);
/** The eight ways of the grid: each a sum of whole parts of STEER_GRID. */
const WAYS: readonly Steer[] = [-STEER_GRID, NONE, STEER_GRID]
  .flatMap((x) => [-STEER_GRID, NONE, STEER_GRID].map((y): Steer => ({ type: 'steer', x, y })))
  .filter((s) => s.x !== NONE || s.y !== NONE);
/** A quarter turn of a way. */
function quarter(way: Steer): Steer {
  return { type: 'steer', x: -way.y + NONE, y: way.x };
}
/** A steer of nought: the let-go. */
const LET_GO: Steer = { type: 'steer', x: NONE, y: NONE };
/** The answers: what he sends at his `n`th sample after the crouch (ONCE the first), by his way. */
const ANSWERS: readonly (readonly [string, (way: Steer, n: number) => InputBody[]])[] = [
  ['rides on', (way) => [way]],
  ['turns a quarter turn and rides it', (way) => [quarter(way)]],
  ['lets go and stands', (_way, n) => (n === ONCE ? [LET_GO] : [])],
  ['rolls a quarter turn for one sample and lets go', (way, n) => (n === ONCE ? [quarter(way)] : n === TWO ? [LET_GO] : [])],
];
/** The bed's start at a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };
/** The scout's word when he has seen what he came for. */
const SEEN_TWO = 'the scout has seen two Pack Flankers on the screen';

/** One step of a Cut-in as an asking saw it: the tick, the act's state, the bearing shown, the body's place and its place before the step. */
interface Row { tick: number; st: string; dir: readonly [number, number]; pos: readonly [number, number]; prev: readonly [number, number] }
/** One Cut-in: its body, the first tick of its wind-up and the tick that ends it as the act said them, the tick it was first seen, the knight on that step, and its steps. */
interface CutIn { id: number; since: number; until: number; firstSeen: number; him: { x: number; y: number; vx: number; vy: number }; rows: Row[] }

/**
 * The knight of this file. He stands until two Pack Flankers have come on the screen and no overlay is
 * open, then sends `way` at every asking with no overlay open; from his first asking after THE CROUCH he
 * sends his answer's samples. He answers a hand, a chest and the prompt as the other riders of the bed do
 * (the bed's StandRider answers them), and sends nothing else under one. At every asking that the world
 * has stepped since the last, he reads every Pack Flanker's act. The SCOUT (no `way`) gives up in so many
 * words where the others start to ride, and the bed ends his ride: his calls are their bound.
 */
class CrouchRider implements BedRider {
  private readonly stand = new StandRider();
  private readonly open = new Map<number, CutIn>();
  private asked = NONE;
  private answered = NONE;
  private lastTick: number = NO_TICK;
  startAt: number = NO_TICK;
  /** The crouch, and the world's tick of his first sample of the answer. */
  crouch: CutIn | null = null;
  answeredAt: number = NO_TICK;
  readonly cutIns: CutIn[] = [];
  /** The steps of a Cut-in's strike or recovery that were seen with no wind-up before them. */
  orphans = NONE;

  constructor(private readonly way: Steer | null, private readonly answer: ((way: Steer, n: number) => InputBody[]) | null = null) {}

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
        const r = state.rider;
        c = { id: e.id, since: act.since, until: act.until, firstSeen: tick, him: { x: r.pos.x, y: r.pos.y, vx: r.vel.x, vy: r.vel.y }, rows: [] };
        this.open.set(e.id, c);
        this.cutIns.push(c);
        if (this.crouch === null && this.asked >= RIDE) this.crouch = c;
      }
      if (c === undefined) {
        this.orphans += ONCE;
        continue;
      }
      c.rows.push({ tick, st: act.state, dir: [act.dir.x, act.dir.y], pos: [e.pos.x, e.pos.y], prev: [e.prev.x, e.prev.y] });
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
    if (this.way === null || this.answer === null) return [];
    this.asked += ONCE;
    if (this.crouch === null) return [this.way];
    if (this.answeredAt === NO_TICK) this.answeredAt = state.clock.tick;
    this.answered += ONCE;
    return this.answer(this.way, this.answered);
  }
}

/** What a ride of this file met. */
interface Met { name: string; startAt: number; crouch: CutIn | null; answeredAt: number; cutIns: CutIn[]; orphans: number; faults: number; firstFault: string }

/** The scout's ride, ridden once: the tick he saw two Pack Flankers on the screen, his faults, and the calls he took. */
interface Scout { at: number; faults: string[]; steps: number }
let scouted: Scout | null = null;
function scout(): Scout {
  if (scouted === null) {
    const rider = new CrouchRider(null);
    const run = bedRun('the scout of the Pack Flankers', BED_SEEDS[NONE], rider, { start: START });
    scouted = { at: rider.startAt, faults: run.faults, steps: run.steps };
  }
  return scouted;
}

/** The rides of an answer, one a way of the grid, ridden once at the first asking. */
const ridden = new Map<string, Met[]>();
function ridesOf(said: string): Met[] {
  if (!ridden.has(said)) {
    const answer = ANSWERS.find(([name]) => name === said)![ONCE];
    const cap = scout().steps + WATCH;
    ridden.set(said, WAYS.map((way) => {
      const name = `he ${said}, the way ${way.x},${way.y}`;
      const rider = new CrouchRider(way, answer);
      const run = bedRun(name, BED_SEEDS[NONE], rider, { start: START, capSteps: cap });
      return { name, startAt: rider.startAt, crouch: rider.crouch, answeredAt: rider.answeredAt, cutIns: rider.cutIns, orphans: rider.orphans, faults: run.faultCount, firstFault: run.faults[NONE] ?? '' };
    }));
  }
  return ridden.get(said)!;
}

/** The steps of a Cut-in in a state of its act. */
function rowsIn(c: CutIn, st: string): Row[] {
  return c.rows.filter((r) => r.st === st);
}

/** How far a strike carried its body: from its place before the first step of the strike to its place after the last. */
function carried(c: CutIn): number {
  const strike = rowsIn(c, 'strike');
  const first = strike[NONE]!;
  const last = strike[strike.length - ONCE]!;
  return hypot(last.pos[NONE] - first.prev[NONE], last.pos[ONCE] - first.prev[ONCE]);
}

/** The knight's place a lead time ahead by his velocity, the lead capped (l.125), on the first step of a Cut-in's wind-up. */
function intercept(c: CutIn): { x: number; y: number } {
  const lx = c.him.vx * LEAD;
  const ly = c.him.vy * LEAD;
  const len = hypot(lx, ly);
  const share = len > LEAD_CAP ? LEAD_CAP / len : ONCE;
  return { x: c.him.x + lx * share, y: c.him.y + ly * share };
}

/** How far the bearing of a Cut-in's first step lies from the unit of the line from its body to the place `to`; null where the body stands on the place. */
function offBearing(c: CutIn, to: { x: number; y: number }): number | null {
  const first = c.rows[NONE]!;
  const tx = to.x - first.pos[NONE];
  const ty = to.y - first.pos[ONCE];
  const far = hypot(tx, ty);
  return far === NONE ? null : Math.abs(first.dir[NONE] - tx / far) + Math.abs(first.dir[ONCE] - ty / far);
}

for (const [said] of ANSWERS) {
  describe(`the Cut-in's lock on the real loop: the knight who ${said} at the crouch`, () => {
    it('the rides are whole: each started on the scout\'s step and met its crouch, the answer was given inside the crouch\'s wind-up, and every Cut-in was seen from the first step of its wind-up', () => {
      const { at, faults } = scout();
      expect(at).not.toBe(NO_TICK);
      // The scout's one fault is his own word: he gave up on purpose, and the bed ended his ride there.
      expect(faults.length).toBe(ONCE);
      expect(faults[NONE]).toContain(SEEN_TWO);
      const rides = ridesOf(said);
      expect(rides.length).toBe(WAYS.length);
      for (const m of rides) {
        expect(m.startAt, m.name).toBe(at);
        expect(m.crouch, m.name).not.toBeNull();
        const crouch = m.crouch!;
        // He had speed at the crouch, and his answer came after its first step and before its wind-up ended.
        expect(hypot(crouch.him.vx, crouch.him.vy), m.name).toBeGreaterThan(NONE);
        expect(m.answeredAt, m.name).toBeGreaterThanOrEqual(crouch.since);
        expect(m.answeredAt, m.name).toBeLessThan(crouch.until);
        expect(m.orphans, m.name).toBe(NONE);
        for (const c of m.cutIns) {
          expect([c.id, c.firstSeen], m.name).toEqual([c.id, c.since]);
          expect([c.id, c.rows[NONE]!.st], m.name).toEqual([c.id, 'tell']);
        }
      }
      const all = rides.flatMap((m) => m.cutIns);
      const struck = all.filter((c) => rowsIn(c, 'strike').length > NONE);
      const standing = all.filter((c) => c.him.vx === NONE && c.him.vy === NONE);
      expect(struck.length).toBeGreaterThan(NONE);
      console.log(`  the Cut-in's lock, he ${said}: the scout saw two Pack Flankers at tick ${at}; ${rides.length} rides of at most ${scout().steps + WATCH} calls; ${all.length} Cut-ins seen from their first step, ${struck.length} of them to a strike, ${standing.length} begun on a knight who stood`);
    });

    it('l.129, "when the tell starts": the bearing of a Cut-in is the same pair of numbers at every step from the first of its wind-up to the last of its recovery', () => {
      let steps = NONE;
      for (const m of ridesOf(said)) {
        // The crouch was watched past his answer: the lock is read under what he did.
        expect(m.crouch!.rows.filter((r) => r.tick > m.answeredAt).length, m.name).toBeGreaterThan(NONE);
        for (const c of m.cutIns) {
          const first = c.rows[NONE]!;
          for (const r of c.rows) {
            steps += ONCE;
            expect([c.id, r.tick, r.dir[NONE], r.dir[ONCE]], m.name).toEqual([c.id, r.tick, first.dir[NONE], first.dir[ONCE]]);
          }
        }
      }
      expect(steps).toBeGreaterThan(NONE);
    });

    it('l.129 and l.125, "toward the predicted intercept": on the first step of its wind-up the bearing points from the body to the knight\'s place a lead time ahead, the lead capped; and some point elsewhere than at the knight himself', () => {
      let ahead = NONE;
      let widest = NONE;
      for (const m of ridesOf(said)) {
        for (const c of m.cutIns) {
          const off = offBearing(c, intercept(c));
          expect([c.id, c.since, off === null], m.name).toEqual([c.id, c.since, false]);
          widest = Math.max(widest, off!);
          expect(off!, `${m.name}, the Cut-in of ${c.id} at ${c.since}`).toBeLessThan(ROOM);
          const atHim = offBearing(c, c.him);
          if (atHim !== null && atHim > ROOM) ahead += ONCE;
        }
        // The crouch began on a knight who rode: its intercept lies ahead of him.
        const crouchAtHim = offBearing(m.crouch!, m.crouch!.him);
        expect(crouchAtHim === null ? NONE : crouchAtHim, m.name).toBeGreaterThan(NONE);
      }
      expect(ahead).toBeGreaterThan(NONE);
      console.log(`  he ${said}: the widest gap of a bearing to the line to the intercept is ${widest}; ${ahead} Cut-ins point elsewhere than at the knight himself`);
    });

    it('l.133, the strike goes along the lock: every step a body takes in its strike is a step along the bearing it shows on that step', () => {
      let steps = NONE;
      for (const m of ridesOf(said)) {
        for (const c of m.cutIns) {
          for (const r of rowsIn(c, 'strike')) {
            const dx = r.pos[NONE] - r.prev[NONE];
            const dy = r.pos[ONCE] - r.prev[ONCE];
            const len = hypot(dx, dy);
            if (len === NONE) continue;
            steps += ONCE;
            const across = Math.abs(dx * r.dir[ONCE] - dy * r.dir[NONE]) / len;
            const along = (dx * r.dir[NONE] + dy * r.dir[ONCE]) / len;
            expect([c.id, r.tick, across < ROOM, along > NONE], m.name).toEqual([c.id, r.tick, true, true]);
          }
        }
      }
      expect(steps).toBeGreaterThan(NONE);
    });

    it('l.133, the lane\'s length: a strike that ran its whole time carried its body the card\'s length, and no strike carried one further', () => {
      let whole = NONE;
      for (const m of ridesOf(said)) {
        for (const c of m.cutIns) {
          const strike = rowsIn(c, 'strike');
          if (strike.length === NONE) continue;
          const far = carried(c);
          expect(far, `${m.name}, the Cut-in of ${c.id} at ${c.since}`).toBeLessThanOrEqual(REACH * (ONCE + ROOM));
          // A strike that ran its whole time: all its steps, and then its recovery.
          if (strike.length !== STRIKE || rowsIn(c, 'recover').length === NONE) continue;
          whole += ONCE;
          expect(Math.abs(far - REACH), `${m.name}, the Cut-in of ${c.id} at ${c.since}`).toBeLessThanOrEqual(REACH * ROOM);
        }
      }
      expect(whole).toBeGreaterThan(NONE);
    });

    it('the bed\'s guards find no fault on any such ride', () => {
      for (const m of ridesOf(said)) expect(`${m.faults} ${m.firstFault}`, m.name).toBe(`${NONE} `);
    });
  });
}
