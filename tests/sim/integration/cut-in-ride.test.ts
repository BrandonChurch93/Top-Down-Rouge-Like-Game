// THE PACK FLANKER'S CUT-IN ON THE REAL LOOP (the keeper's row O1940, the next open clause by my own
// choice, rule 24 (6)): the second attack a player meets. `game-plan/ENEMIES-behaviours.md` l.646 names
// the Pack Flanker the first lesson of level 1 ("Pack Flanker on level 1, because minute zero teaches
// Swarmer"). ITS SIBLINGS, which rode it before this file: flanker-lock-ride.test.ts (the lock does not
// follow a knight who turns), flanker-miss-ride.test.ts (he is missed), flanker-cap-ride.test.ts and
// flanker-cap-land-ride.test.ts (the count), flanker-lift-ride.test.ts (the approach after a let-go). The
// count and the bearing are held here a second time, on every Cut-in of four rides; the range, the three
// times, no mark, the planted wind-up, the travel and the shape of the strike are held here alone.
// THE PLAN (game-plan/ENEMIES-behaviours.md):
//   l.125: "Use the rider's velocity over `flanker_lead_time_s` 0.40 s, with lead capped at
//     `flanker_lead_cap_L` 1.25 L."
//   l.129: "From 0.70 to 1.60 L", "Lock toward the predicted intercept, clipped to the lane length, when
//     the tell starts", "two active Cut-ins, one if this is the first lesson beat".
//   l.130: "No ground mark for a regular", "The wind-up is the warning, 0.72 s."
//   l.132: "W1 forelegs plant".
//   l.133: "0.26 s, 1.50 L long by 0.52 L wide, Hit.", "Move the front of a 0.52 L deep hurtbox along the
//     lane, using the full width and clipping its feet-side edge at the locked origin."
//   l.134: "0.45 s".
// THE RIDES: the bed's first level, both seeds of the bed, a view of 1 by name, the knight kept alive, a
// quarter of the level each (the lesson's beat of the Pack Flanker lies in it); once the knight stands and
// once he fights as the bed's fighter. Every Cut-in of every regular is watched from the first step of its
// wind-up to its last step.
// One clause a test:
//   the ride is whole: Cut-ins were met, each seen from the first step of its wind-up, by Pack Flankers
//     alone, inside a lesson's beat and outside one; some came to their strike, to their recovery and out
//     of it alive, a strike's shape was seen and each of the two counts was reached;
//   l.129, "From 0.70 to 1.60 L": on the first step of a wind-up the body is that far from the knight;
//   l.129 with l.125, "Lock toward the predicted intercept": on that step the bearing points from the
//     body at the knight's place carried on by his velocity over the lead time, no further than the cap;
//   the contract's word, "`dir` is the locked bearing": the bearing is one pair of numbers to its last step;
//   l.129, "two active Cut-ins, one if this is the first lesson beat": on a step a wind-up begins, no more
//     are under way than the count of that step;
//   l.130, "No ground mark for a regular": the body lays no shape in its wind-up, and its strike's shape
//     says 'none' to the picture;
//   l.130, "0.72 s": a Cut-in that came to its strike had that many steps of wind-up, as its act said;
//   l.133, "0.26 s": a Cut-in that came to its recovery had that many steps of strike, as its act said, or
//     fewer where the body was stopped short of a whole step ("A solid obstacle ends travel and starts
//     Recovery");
//   l.134, "0.45 s": a Cut-in whose body came out of it alive had that many steps of recovery;
//   l.132, "W1 forelegs plant": the body stands on one place through its wind-up;
//   l.133, "1.50 L long": through its strike the body goes along its locked bearing from that place, an
//     even share of the lane's length a step, and never past the lane's end;
//   l.133, "0.52 L wide", "0.52 L deep", "clipping its feet-side edge at the locked origin", "Hit": the
//     one shape of a strike is the card's box (O778, ruled: a lane hurts as its card's rectangle; turned
//     from the capsule by the enemies' builder on this file's owner's yes of Dec 10, 2026, 5:09 PM MT), of
//     the card's class on the lane's line, never behind the origin, never past the lane's end, of the
//     card's full width, as deep as the card's depth where the origin leaves it, and its front goes
//     forward step by step;
//   and the bed's guards find no fault.
// WHAT IS COUNTED AS ACTIVE, my reading (pick; l.129 says "active" and names no first or last step): a
// Cut-in is active from the first step of its wind-up to the last step of its recovery, as the Hook's "in
// progress" in the sibling hook-ride.test.ts. To undo: leave the state 'recover' out of `under`.
// WHICH COUNT A STEP HAS: the lesson's count where a lesson's beat runs by the contract's one reading of
// the director's words (`lessonOf`), on the step itself; it is asked on the steps a wind-up begins alone,
// since a Cut-in begun before a beat runs on into it.
// WHICH STARTS ARE PASSED OVER, for the range and the bearing alone: a start on a step on which the knight
// took a hit. The loop moves the knight, then the bodies, and lays the hits on him after (src/sim/loop/
// sim.ts, steps 4 to 12), so on such a step the state the watch reads may hold him where the hit left him
// and not where the body saw him. A body that begins a wind-up lays no hit on that step, so the passing
// over cannot hide a start of its own; how many were passed over is counted and bound to be the fewer.
// NOT HELD HERE: "after approaching the assigned half of the rider's facing line"; "If a wall blocks that
// half"; "If the intercept would cross a blocked surface"; "`cooldown_s` 2.60 s"; "full knockback" and
// what the hit costs the knight; that the knight who turns is missed (l.136); the tougher tier (l.137; a
// tougher body's lead time is read where one is met, and none is asked to be met); an elite's, a giant's,
// a boss's or a lord's Cut-in and its chevrons (l.131); the Crossing Pair (l.139); where the body stands
// on its hurtbox (the enemies' own pick, src/sim/enemies/index.ts); other levels and lands; anything
// painted.
// No number of the game is typed: the times, the range, the lane, the class, the counts and the lead are
// the plan's, read from the data; the card is named by its data id; the seeds are the bed's; every count
// is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { enemyAttack, enemyAttackNumber, enemyCardNumber, proseNumber, proseNumbers } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, lessonOf, ticksOf } from '../../../src/sim/index';
import type { HazardShape, InputBody, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, StandRider, bedRun, level, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The role's word of the plan (ENEMIES-behaviours.md l.123). */
const FLANKER = 'Pack Flanker';
/** The card, by its data id (ENEMIES-behaviours.md l.127). */
const CUT = 'Cut-in, Pack Flanker';
/** l.129: the range, from and to, in L. */
const NEAR = enemyAttackNumber(CUT, 'rangeFrom_L');
const FAR = enemyAttackNumber(CUT, 'range_L');
/** l.130, l.133, l.134: the three times of the card, in steps. */
const TELL = ticksOf(enemyAttackNumber(CUT, 'tell_s'));
const STRIKE = ticksOf(enemyAttackNumber(CUT, 'strike_s'));
const RECOVERY = ticksOf(enemyAttackNumber(CUT, 'recovery_s'));
/** l.133: the lane's length, its width and the depth of the hurtbox, in L, and the class of the blow. */
const REACH = enemyAttackNumber(CUT, 'reach_L');
const WIDTH = enemyAttackNumber(CUT, 'laneWidth_L');
const DEPTH = enemyCardNumber(CUT, 'Strike', 'deep_L');
const CLASS = enemyAttack(CUT).strikeClass;
/** l.129: the most active, and the count of a lesson's beat. */
const [CAP, CAP_LESSON] = proseNumbers('cut_ins_active_max') as [number, number];
/** l.125, l.137: the lead times in seconds, a plain body's and a tougher one's, and the lead's cap in L. */
const LEAD_S = proseNumber('flanker_lead_time_s');
const LEAD_TOUGHER_S = proseNumber('flanker_tougher_tier_lead_time_s');
const LEAD_CAP = proseNumber('flanker_lead_cap_L');
/** The length of the lane a body goes on one step of a whole strike. */
const STRIDE = REACH / STRIKE;
/** The steps of a ride: a quarter of the level's length. A bound, not a figure of the rule. */
const WATCH = Math.floor(ticksOf(level.lengthS) / (TWO * TWO));
/** The room of a float's sum: the root of the least step of a number near one. */
const ROOM = Math.sqrt(Number.EPSILON);
/** The bed's start at a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };

type Pair = readonly [number, number];
/** A shape the body had made, as a step saw it: the hazard's words and its shape. */
interface Laid { card: string | undefined; cls: string; phase: string; mark: string | undefined; shape: HazardShape }
/** One step of a Cut-in: the tick, the act's state and its two ticks, the bearing, the body's place, its shapes. */
interface Row { tick: number; st: string; since: number; until: number; dir: Pair; pos: Pair; laid: Laid[] }
/**
 * One Cut-in: its body and whether it came tougher; on its first step the knight's place and velocity,
 * whether he took a hit on it, whether a lesson's beat ran and how many were under way with it; its
 * steps; and how it ended: the body came out alive, the body was gone, or the ride ended.
 */
interface Cut { id: number; role: string; tougher: boolean; him: Pair; vel: Pair; hit: boolean; lesson: boolean; under: number; rows: Row[]; end: 'out' | 'gone' | 'open' }

/** A rider of the bed and the watch: every Cut-in of every regular, step by step. */
class Watcher implements BedRider {
  private lastTick: number = NO_TICK;
  private hits = NONE;
  private readonly open = new Map<number, Cut>();
  readonly cuts: Cut[] = [];

  constructor(private readonly rider: BedRider) {}

  private read(state: State): void {
    const tick = state.clock.tick;
    const hit = state.stats.hitsTaken > this.hits;
    this.hits = state.stats.hitsTaken;
    const begun: Cut[] = [];
    const seen = new Set<number>();
    for (const e of state.enemies) {
      const act = e.act;
      if (e.gone || e.form !== 'regular' || act === undefined || act.card !== CUT || act.state === 'move') continue;
      seen.add(e.id);
      let cut = this.open.get(e.id);
      // A new wind-up of a body whose last Cut-in was not seen to end is a new Cut-in.
      if (cut !== undefined && act.state === 'tell' && cut.rows[NONE]!.since !== act.since) {
        cut.end = 'out';
        cut = undefined;
      }
      if (cut === undefined) {
        cut = {
          id: e.id, role: e.role, tougher: e.tougher === true,
          him: [state.rider.pos.x, state.rider.pos.y], vel: [state.rider.vel.x, state.rider.vel.y],
          hit, lesson: lessonOf(state) !== null, under: NONE, rows: [], end: 'open',
        };
        this.open.set(e.id, cut);
        this.cuts.push(cut);
        begun.push(cut);
      }
      const laid = state.hazards.filter((h) => h.ownerId === e.id).map((h): Laid => ({ card: h.card, cls: h.class, phase: h.phase, mark: h.mark?.kind, shape: { ...h.shape } }));
      cut.rows.push({ tick, st: act.state, since: act.since, until: act.until, dir: [act.dir.x, act.dir.y], pos: [e.pos.x, e.pos.y], laid });
    }
    for (const [id, cut] of this.open) {
      if (seen.has(id)) continue;
      cut.end = state.enemies.some((e) => e.id === id && !e.gone) ? 'out' : 'gone';
      this.open.delete(id);
    }
    for (const cut of begun) cut.under = seen.size;
  }

  inputs(state: State): InputBody[] {
    if (state.clock.tick !== this.lastTick) {
      this.lastTick = state.clock.tick;
      this.read(state);
    }
    return this.rider.inputs(state);
  }
}

/** The steps of a Cut-in in one state. */
function of(cut: Cut, st: string): Row[] {
  return cut.rows.filter((r) => r.st === st);
}
/** What a state of a Cut-in says against the card's steps: nothing, or the first thing wrong. The steps follow one another from `since`, the act says the card's time, and there are as many as `whole` allows. */
function wrong(cut: Cut, st: string, steps: number, whole: (count: number) => boolean): string {
  const rows = of(cut, st);
  const first = rows[NONE]!;
  const bad = rows.find((r, i) => r.tick !== first.since + i || r.since !== first.since || r.until - r.since !== steps);
  if (bad !== undefined) return `the body ${cut.id}: the step ${bad.tick} of its ${st} says ${bad.since} to ${bad.until}, where it began at ${first.since} and the card has ${steps} steps`;
  return whole(rows.length) ? '' : `the body ${cut.id}: ${rows.length} steps of ${st} from the step ${first.since}, where the card has ${steps}`;
}
/** How far along the Cut-in's bearing, and how far across it, a place lies from where the body stood on its first step. */
function lane(cut: Cut, x: number, y: number): Pair {
  const o = cut.rows[NONE]!;
  const px = x - o.pos[NONE];
  const py = y - o.pos[ONCE];
  return [px * o.dir[NONE] + py * o.dir[ONCE], px * o.dir[ONCE] - py * o.dir[NONE]];
}
/** The first that is not empty, or nothing. */
function firstSaid(said: readonly string[]): string {
  return said.find((s) => s !== '') ?? '';
}

/** The riders: the one who stands and the bed's fighter. */
const RIDERS: readonly (readonly [string, () => BedRider])[] = [
  ['stands', () => new StandRider()],
  ['fights as the bed\'s fighter', () => new FightRider()],
];

/** The rides: each rider on each seed of the bed. */
const RIDES = RIDERS.flatMap(([how, make]) => BED_SEEDS.map((seed) => {
  const watcher = new Watcher(make());
  const run = bedRun(`the Pack Flanker's Cut-in, he ${how}, seed ${seed}`, seed, watcher, { start: START, capSteps: WATCH });
  return { how, seed, watcher, run };
}));

describe('the plan\'s words of the Cut-in', () => {
  it('are three times, a range from and to, a lane, a depth and a lead that are not none, and a class', () => {
    for (const n of [TELL, STRIKE, RECOVERY, NEAR, REACH, WIDTH, DEPTH, LEAD_S, LEAD_TOUGHER_S, LEAD_CAP]) expect(n).toBeGreaterThan(NONE);
    expect(FAR).toBeGreaterThan(NEAR);
    expect(CLASS).not.toBeNull();
  });

  it('are two counts, the lesson\'s the fewer, and neither is none', () => {
    expect(proseNumbers('cut_ins_active_max').length).toBe(TWO);
    expect(CAP_LESSON).toBeGreaterThan(NONE);
    expect(CAP).toBeGreaterThan(CAP_LESSON);
  });
});

describe.each(RIDES)('the Cut-ins of the bed\'s first level beside a knight who $how, seed $seed', ({ watcher, run }) => {
  const cuts = watcher.cuts;
  const struck = cuts.filter((c) => of(c, 'strike').length > NONE);
  const recovered = cuts.filter((c) => of(c, 'recover').length > NONE);
  const out = recovered.filter((c) => c.end === 'out');
  /** The starts whose knight the watch read as the body saw him. */
  const clean = cuts.filter((c) => !c.hit);
  /** The count of the step a Cut-in began on. */
  const capOf = (c: Cut): number => (c.lesson ? CAP_LESSON : CAP);

  it('the ride is whole: Cut-ins were met from their first step, by Pack Flankers alone, in a lesson\'s beat and outside one, some to their strike, to their recovery and out of it alive, a shape was seen, each count was reached and few starts were passed over', () => {
    expect(run.steps).toBe(WATCH);
    expect(cuts.length).toBeGreaterThan(NONE);
    expect(cuts.filter((c) => c.rows[NONE]!.st !== 'tell' || c.rows[NONE]!.tick !== c.rows[NONE]!.since).map((c) => c.id)).toEqual([]);
    expect([...new Set(cuts.map((c) => c.role))]).toEqual([FLANKER]);
    expect(struck.length).toBeGreaterThan(NONE);
    expect(recovered.length).toBeGreaterThan(NONE);
    expect(out.length).toBeGreaterThan(NONE);
    expect(struck.some((c) => of(c, 'strike').some((r) => r.laid.length > NONE))).toBe(true);
    for (const lesson of [true, false]) expect(cuts.some((c) => c.lesson === lesson && c.under === capOf(c)), `a start at the count, lesson ${lesson}`).toBe(true);
    expect(clean.length).toBeGreaterThan(cuts.length - clean.length);
  });

  it('l.129, "From 0.70 to 1.60 L": on the first step of a wind-up the body is no nearer to the knight than the card\'s least range and no further than its range', () => {
    const said = firstSaid(clean.map((c) => {
      const r = c.rows[NONE]!;
      const d = hypot(c.him[NONE] - r.pos[NONE], c.him[ONCE] - r.pos[ONCE]);
      return d >= NEAR - ROOM && d <= FAR + ROOM ? '' : `the body ${c.id} began its wind-up on the step ${r.tick} at ${d} L from the knight`;
    }));
    expect(said).toBe('');
  });

  it('l.129 with l.125, "Lock toward the predicted intercept": on the first step of a wind-up the bearing points from the body at the knight\'s place carried on by his velocity over the lead time, no further than the cap', () => {
    const said = firstSaid(clean.map((c) => {
      const r = c.rows[NONE]!;
      const t = c.tougher ? LEAD_TOUGHER_S : LEAD_S;
      const lead = hypot(c.vel[NONE] * t, c.vel[ONCE] * t);
      const share = lead > LEAD_CAP ? LEAD_CAP / lead : ONCE;
      const x = c.him[NONE] + c.vel[NONE] * t * share - r.pos[NONE];
      const y = c.him[ONCE] + c.vel[ONCE] * t * share - r.pos[ONCE];
      const d = hypot(x, y);
      // A lead point on the body's very place gives no bearing to ask.
      if (d === NONE) return '';
      return Math.abs(r.dir[NONE] - x / d) <= ROOM && Math.abs(r.dir[ONCE] - y / d) <= ROOM ? '' : `the body ${c.id} on the step ${r.tick}: its bearing (${r.dir[NONE]}, ${r.dir[ONCE]}), the intercept at (${x / d}, ${y / d}) of it`;
    }));
    expect(said).toBe('');
  });

  it('the contract\'s word, "`dir` is the locked bearing": the bearing of a Cut-in is one pair of numbers from its first step to its last', () => {
    const said = firstSaid(cuts.map((c) => {
      const first = c.rows[NONE]!;
      const bad = c.rows.find((r) => r.dir[NONE] !== first.dir[NONE] || r.dir[ONCE] !== first.dir[ONCE]);
      return bad === undefined ? '' : `the body ${c.id}: the bearing moved on the step ${bad.tick}`;
    }));
    expect(said).toBe('');
  });

  it('l.129, "two active Cut-ins, one if this is the first lesson beat": on a step a wind-up begins, no more are under way than the count of that step', () => {
    const said = firstSaid(cuts.map((c) => (c.under <= capOf(c) ? '' : `${c.under} Cut-ins under way on the step ${c.rows[NONE]!.tick}, where the body ${c.id} began one and the count is ${capOf(c)}`)));
    expect(said).toBe('');
  });

  it('l.130, "No ground mark for a regular": the body lays no shape in its wind-up, and its strike\'s shape says \'none\' to the picture', () => {
    const said = firstSaid(cuts.map((c) => {
      const told = of(c, 'tell').find((r) => r.laid.length > NONE);
      if (told !== undefined) return `the body ${c.id} lays a shape on the step ${told.tick} of its wind-up`;
      const marked = of(c, 'strike').find((r) => r.laid.some((l) => l.mark !== 'none'));
      return marked === undefined ? '' : `the body ${c.id}: the shape of its strike says ${String(marked.laid[NONE]!.mark)} on the step ${marked.tick}`;
    }));
    expect(said).toBe('');
  });

  it('l.130, "The wind-up is the warning, 0.72 s": a Cut-in that came to its strike had the card\'s steps of wind-up, as its act said', () => {
    expect(firstSaid(struck.map((c) => wrong(c, 'tell', TELL, (n) => n === TELL)))).toBe('');
  });

  it('l.133, "0.26 s": a Cut-in that came to its recovery had the card\'s steps of strike, as its act said, or fewer where the body was stopped short of a whole step', () => {
    const said = firstSaid(recovered.map((c) => {
      const steps = wrong(c, 'strike', STRIKE, (n) => n <= STRIKE);
      const rows = of(c, 'strike');
      if (steps !== '' || rows.length === STRIKE) return steps;
      // Fewer steps than the card's: the step that ended the strike carried the body less than a whole stride.
      const last = rows[rows.length - ONCE]!;
      const next = of(c, 'recover')[NONE]!;
      const went = lane(c, next.pos[NONE], next.pos[ONCE])[NONE] - lane(c, last.pos[NONE], last.pos[ONCE])[NONE];
      return went < STRIDE - ROOM ? '' : `the body ${c.id}: ${rows.length} steps of strike from the step ${rows[NONE]!.since}, and it was not stopped: it went ${went} L on the last`;
    }));
    expect(said).toBe('');
  });

  it('l.134, "0.45 s": a Cut-in whose body came out of it alive had the card\'s steps of recovery, as its act said', () => {
    expect(firstSaid(out.map((c) => wrong(c, 'recover', RECOVERY, (n) => n === RECOVERY)))).toBe('');
  });

  it('l.132, "W1 forelegs plant": the body stands on one place through its wind-up', () => {
    const said = firstSaid(cuts.map((c) => {
      const first = c.rows[NONE]!;
      const bad = of(c, 'tell').find((r) => r.pos[NONE] !== first.pos[NONE] || r.pos[ONCE] !== first.pos[ONCE]);
      return bad === undefined ? '' : `the body ${c.id} moved on the step ${bad.tick} of its wind-up`;
    }));
    expect(said).toBe('');
  });

  it('l.133, "1.50 L long": through its strike the body goes along its locked bearing from the place of its wind-up, a stride a step, and never past the lane\'s end', () => {
    const said = firstSaid(struck.flatMap((c) => of(c, 'strike').map((r, i) => {
      const [along, across] = lane(c, r.pos[NONE], r.pos[ONCE]);
      const due = STRIDE * (i + ONCE);
      if (Math.abs(across) > ROOM) return `the body ${c.id} on the step ${r.tick}: ${across} L off its line`;
      if (along > REACH + ROOM) return `the body ${c.id} on the step ${r.tick}: ${along} L along a lane of ${REACH} L`;
      return Math.abs(along - due) <= ROOM ? '' : `the body ${c.id} on the step ${r.tick}: ${along} L along its lane, where ${i + ONCE} strides are ${due} L`;
    })));
    expect(said).toBe('');
  });

  it('l.133, "0.52 L wide", "0.52 L deep", "clipping its feet-side edge at the locked origin", "Hit": the one shape of a strike is the card\'s box, of the card\'s class on the lane\'s line, between the origin and the lane\'s end, of the card\'s width and depth where it has the room, and its front goes forward', () => {
    const said = firstSaid(struck.map((c) => {
      let before = NONE;
      for (const r of of(c, 'strike')) {
        if (r.laid.length === NONE) continue;
        const at = `the body ${c.id} on the step ${r.tick}`;
        if (r.laid.length !== ONCE) return `${at}: ${r.laid.length} shapes`;
        const l = r.laid[NONE]!;
        const s = l.shape;
        if (s.kind !== 'box') return `${at}: a ${s.kind}`;
        if (l.card !== CUT || l.cls !== CLASS || l.phase !== 'live') return `${at}: the card ${String(l.card)}, the class ${l.cls}, the phase ${l.phase}`;
        // The box's four corners, along the lane and across it: its middle, its half length as a vector
        // and its half width square to that (the contract's BoxShape; whichever side the half length lies on).
        const half = Math.sqrt(s.hx * s.hx + s.hy * s.hy);
        if (!(half > NONE)) return `${at}: a box of no length`;
        const nx = (-s.hy / half) * s.w;
        const ny = (s.hx / half) * s.w;
        const corners = [lane(c, s.x + s.hx + nx, s.y + s.hy + ny), lane(c, s.x + s.hx - nx, s.y + s.hy - ny), lane(c, s.x - s.hx + nx, s.y - s.hy + ny), lane(c, s.x - s.hx - nx, s.y - s.hy - ny)];
        const alongs = corners.map(([a]) => a);
        const sides = corners.map(([, b]) => b);
        const rear = Math.min(...alongs);
        const front = Math.max(...alongs);
        const left = Math.min(...sides);
        const right = Math.max(...sides);
        if (Math.abs(left + right) > ROOM) return `${at}: the box's sides lie ${left} and ${right} L off the line`;
        const long = front - rear;
        if (rear < -ROOM) return `${at}: the shape reaches ${-rear} L behind the origin`;
        if (front > REACH + ROOM) return `${at}: the shape reaches ${front} L along a lane of ${REACH} L`;
        if (front <= before) return `${at}: the front stands at ${front} L, where it stood at ${before} L`;
        before = front;
        const wide = right - left;
        if (Math.abs(wide - WIDTH) > ROOM) return `${at}: the shape is ${wide} L wide and ${long} L long, the card's width is ${WIDTH} L`;
        if (long < Math.min(DEPTH, front) - ROOM || long > Math.max(DEPTH, STRIDE) + ROOM) return `${at}: the shape is ${long} L deep with its front at ${front} L, the card's depth is ${DEPTH} L`;
      }
      return '';
    }));
    expect(said).toBe('');
  });

  it('the bed\'s guards find no fault', () => {
    expect(run.faults).toEqual([]);
    expect(run.faultCount).toBe(NONE);
  });
});
