// THE CUT-IN HITS THE KNIGHT WHO STANDS AND MISSES HIS TWIN WHO TURNS ACROSS ITS LINE, ON THE REAL LOOP:
// the player's half of the Pack Flanker's Cut-in (row O1940 of work/OWED.md). ITS SIBLING
// flanker-miss-ride.test.ts holds the miss on a knight who RIDES and turns at every crouch, on the bed's
// first seed. THIS FILE HOLDS, on each seed, the knight who STANDS: that the Cut-in hits him, what that
// hit costs and does not do (named NOT HELD in the sibling cut-in-ride.test.ts), and that his twin who
// turns from the stand at the crouch is missed by that very Cut-in.
// THE PLAN'S LINES, game-plan/ENEMIES-behaviours.md:
//   l.125: "Cuts off a steady riding line, then misses cleanly if the rider changes course.";
//   l.130: "No ground mark for a regular (LR467 (1); LR467 (4)). The wind-up is the warning, 0.72 s.";
//   l.133: "**Strike**: 0.26 s, 1.50 L long by 0.52 L wide, Hit.";
//   l.136: "**Rider answer**: Turn when it crouches, across the line its head points along, then use the
//     skid to ride away or counterattack (LR467 (8)).".
// The first lesson of level 1 stands on it (l.646): the wind-up is the only warning a regular gives, so
// its time has to be enough to ride off the lane, and a knight who does must not be hit by it.
// THE RIDES, on the bed's first level at a view of 1 BY NAME (ZOOM_NONE: no clause here is of the view; the
// lead's rule of Dec 5, 2026, 7:56 PM MT), every module the real one, the knight kept alive, each seed of
// the bed. THE SCOUT stands from the first step on, and every Cut-in of a regular is watched on him. THE
// CROUCH is a Cut-in of the scout's ride that was spent on him: on a step of its strike its shape was gone
// and the count of the hits he took rose. A TWIN stands as the scout does until the crouch's first step:
// the same inputs on the same seed, so the same state, body, wind-up and locked bearing; at his very next
// asking and at every one after it he rides one way of the grid: of its ways those that lead more across
// the bearing than along it, the one most across first. The twins are tried in their order, the scout's
// Cut-ins as they came and for each the ways, until one's body lives to the end of its strike with
// nothing but the Cut-in between its lane and the twin. A twin from whom every hit is turned on the
// strike's first step (State.rider.safetyUntil: another body hit him on his way, or a hand opened), or
// who takes a hit on a step of the strike with the lane's
// shape still standing, proves nothing of this lane: he is passed over and counted. A twin whom the lane
// itself hits is NOT passed over: he is the crouch, and the clause of l.125 is red on him. The twins
// tried have a bound.
// One clause a test:
//   the scout's ride is whole: Cut-ins came to their strike on him and some were spent on him;
//   the twin's ride is whole: a crouch and a way were found within the bound; it is the scout's Cut-in
//     (the body, the first step, the knight's place on it, the bearing); the way is more across the
//     bearing than along it; he answered inside its wind-up; its strike ran its steps and he was open to
//     a hit on each;
//   the twin who stood (the least of l.125's first half; the knight who RIDES ON is the keeper's row
//     O2236 and is not asked here): the Cut-in hit the knight who stands: on
//     a step of its strike its shape was gone and the count of hits he took rose on that step;
//   what that hit costs him: BALANCE.md l.187, "Cut-in, Hit 10", and game-plan/BALANCE-build.md l.41,
//     "`after_armour = max(raw x armour_floor_share, raw - (p_armour + Barding))`", "Use the enemy-scaled
//     hit value": the shape the twin left unspent names the damage before armour (Hazard.raw), which is
//     the class's of the data scaled to the level; the twin who stood lost on that step that damage
//     through the armour's rule, read from the health the ride counts as lost (State.stats.lostByMinute)
//     and not from his health: a knight kept alive who stands in a pack is at the floor of his health by
//     the lesson's beat, and a hit is counted as it is where his health cannot fall (the second seed);
//   and what it does not do: game-plan/BALANCE-feel.md l.252, "`rider_hit_push_L = 0.00 L` forced world
//     displacement (locked by `LR69`: no hit moves the knight)": his place moves on that step by the
//     setting's length; and BALANCE.md l.72, "After any hit the knight cannot be hurt again for this
//     long, from any source": every hit is turned from him until `safety_after_hit_s` after that step;
//   l.136, "Turn when it crouches, across the line its head points along": on every step of the strike
//     the knight who turned is further from the lane's line than half the lane's width and the radius he
//     is hurt in;
//   l.125, "then misses cleanly if the rider changes course": the shape of that strike stands, hurting and
//     not spent, on every step of the strike, and he took no hit on any of them;
//   and the bed's guards find no fault on either ride.
// HOW A HIT IS READ, with no file of the rider or the enemies: a strike's shape hurts once (Hazard.once of
// src/sim/contract/types.ts) and is taken out when it is spent, so a shape that stood on a step of the
// strike and is gone on the next, on a step that raised state.stats.hitsTaken, was spent on the knight; a
// shape that stands in the phase 'live' to the strike's last step hit nobody.
// NOT HELD HERE: a turn later in the wind-up than its first sample; the least ride that clears the lane;
// "then use the skid to ride away or counterattack" (the recovery's length is held in the sibling); "A
// long straight ride is easier for the pack to cut off", "Cuts off a steady riding line" of a knight who
// rides on (row O2236), and the lead of a moving knight (the sibling
// holds the bearing of the lock); which lane of a crowd is clear (the twins that met a second body are
// counted, not judged); an elite's Cut-in, whose chevrons are the warning; other levels; a real thumb.
// No number of the game is typed: the times and the lane are the plan's, read from the data; the radius,
// the damage, its steps, the armour's floor, the push and the safety are the settings'; the card is named
// by its data id; the ways are sums of the steer's own grid; the seeds are the bed's; every count is of
// what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { enemyAttackNumber, settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, StandRider, bedRun, data, level, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The card, by its data id (ENEMIES-behaviours.md l.127). */
const CUT = 'Cut-in, Pack Flanker';
/** l.130, l.133, l.134: the three times of the card, in steps. */
const TELL = ticksOf(enemyAttackNumber(CUT, 'tell_s'));
const STRIKE = ticksOf(enemyAttackNumber(CUT, 'strike_s'));
const RECOVERY = ticksOf(enemyAttackNumber(CUT, 'recovery_s'));
/** l.133: the lane's width, in L. */
const WIDTH = enemyAttackNumber(CUT, 'laneWidth_L');
/** The radius the knight is hurt in (ENEMIES-behaviours.md l.27, "`rider_hurt_radius_L`"). */
const HURT = settingNumber('rider_hurt_radius_L');
/** BALANCE.md l.72: the steps every hit is turned from the knight after one. */
const SAFETY = ticksOf(settingNumber('safety_after_hit_s'));
/** BALANCE-feel.md l.252: how far a hit moves the knight on the ground. */
const PUSH = settingNumber('rider_hit_push_L');
/** BALANCE-build.md l.41: the least share of a hit that armour lets through. */
const FLOOR = settingNumber('armour_floor_share');
/**
 * The damage before armour of a wave enemy's strike of a class on a level (BALANCE-build.md l.41, "Use the
 * enemy-scaled hit value"): the class's damage, the level's step, the land's step, and the land's factor
 * where the data writes one (BALANCE.md l.254 to l.261; the contract's waveDamageMult says the same of a
 * level no lord fights on, as the bed's first level is).
 */
function scaled(cls: string, ref: { land: number; level: number }): number {
  const base = data.number(cls.toLowerCase() as Parameters<typeof data.number>[number]) * (ONCE + data.number('level_dmg_step') * (ref.level - ONCE)) * (ONCE + data.number('land_dmg_step') * (ref.land - ONCE));
  const cell = data.columns('wave_dmg_land_mult')[`Land ${ref.land}`];
  return typeof cell === 'number' ? base * cell : base;
}
/** The steps of the scout's ride: a quarter of the level's length. A bound, not a figure of the rule. */
const WATCH = Math.floor(ticksOf(level.lengthS) / (TWO * TWO));
/** The calls a twin may take past the halt's first: twice the card's whole time. A bound, not a figure of the rule. */
const PAST = TWO * (TELL + STRIKE + RECOVERY);
/** The most twins of a scout that are tried. A bound of the test. */
const TRIES = TWO * TWO * TWO * TWO;
/** The eight ways of the grid: each a sum of whole parts of STEER_GRID. */
const WAYS: readonly Steer[] = [-STEER_GRID, NONE, STEER_GRID]
  .flatMap((x) => [-STEER_GRID, NONE, STEER_GRID].map((y): Steer => ({ type: 'steer', x, y })))
  .filter((s) => s.x !== NONE || s.y !== NONE);
/** How far a way of the grid leads along a bearing, and how far across it, for a way of length 1. */
function along(w: Steer, dir: Pair): number {
  return (w.x * dir[NONE] + w.y * dir[ONCE]) / hypot(w.x, w.y);
}
function across(w: Steer, dir: Pair): number {
  return (w.x * dir[ONCE] - w.y * dir[NONE]) / hypot(w.x, w.y);
}
/** The ways of the grid that lead more across the bearing than along it, the one most across first. */
function waysAcross(dir: Pair): Steer[] {
  return WAYS.filter((w) => Math.abs(across(w, dir)) > Math.abs(along(w, dir))).sort((a, b) => Math.abs(across(b, dir)) - Math.abs(across(a, dir)));
}
/** The bed's start at a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };

type Pair = readonly [number, number];
/**
 * One step of a Cut-in: the tick, the act's state, how many shapes its body had made stood, whether each
 * hurt, the damage before armour the first of them names and its class, whether the knight took a hit on
 * the step, the tick before which every hit is turned from him (State.rider.safetyUntil), the health he
 * has lost on the ride (State.stats.lostByMinute, summed), his armour, his place, and how far he is from
 * the lane's line.
 */
interface Row { tick: number; st: string; laid: number; live: boolean; raw: number | null; cls: string | null; hit: boolean; safeUntil: number; lost: number; armour: number; at: Pair; off: number }
/** One Cut-in: its body, the first step of its wind-up, its bearing, the body's place and the knight's on that step, the calls the rider had taken by then, and its steps. */
interface Hook { id: number; since: number; dir: Pair; from: Pair; him: Pair; calls: number; rows: Row[] }

/**
 * The knight of this file. He stands, and answers a hand, a chest and the prompt as the other riders of
 * the bed do (the bed's StandRider). With a crouch to answer and a way to ride he rides from the crouch's
 * first step on: at every asking with no overlay open he sends that way. At every asking that the world
 * has stepped since the last, he reads every regular's Cut-in.
 */
class HaltRider implements BedRider {
  private readonly stand = new StandRider();
  private readonly open = new Map<number, Hook>();
  private lastTick: number = NO_TICK;
  private hits = NONE;
  private calls = NONE;
  private riding = false;
  readonly hooks: Hook[] = [];
  /** The halt as this ride met it, and the world's tick of his first sample of the answer. */
  met: Hook | null = null;
  answeredAt: number = NO_TICK;
  /** The land and the level of the ride, as the state names them. */
  ref: { land: number; level: number } | null = null;

  constructor(private readonly halt: Pick<Hook, 'id' | 'since'> | null = null, private readonly way: Steer | null = null) {}

  private read(state: State): void {
    const tick = state.clock.tick;
    this.ref = { land: state.meta.level.land, level: state.meta.level.level };
    const hit = state.stats.hitsTaken > this.hits;
    this.hits = state.stats.hitsTaken;
    const him: Pair = [state.rider.pos.x, state.rider.pos.y];
    const seen = new Set<number>();
    for (const e of state.enemies) {
      const act = e.act;
      if (e.gone || e.form !== 'regular' || act === undefined || act.card !== CUT || act.state === 'move') continue;
      seen.add(e.id);
      let hook = this.open.get(e.id);
      if (act.state === 'tell' && (hook === undefined || hook.since !== act.since)) {
        hook = { id: e.id, since: act.since, dir: [act.dir.x, act.dir.y], from: [e.pos.x, e.pos.y], him, calls: this.calls, rows: [] };
        this.open.set(e.id, hook);
        this.hooks.push(hook);
        if (this.halt !== null && this.halt.id === hook.id && this.halt.since === hook.since && tick === hook.since) {
          this.met = hook;
          this.riding = true;
        }
      }
      if (hook === undefined) continue;
      const laid = state.hazards.filter((h) => h.ownerId === e.id);
      hook.rows.push({ tick, st: act.state, laid: laid.length, live: laid.every((h) => h.phase === 'live'), raw: laid[NONE]?.raw ?? null, cls: laid[NONE]?.class ?? null, hit, safeUntil: state.rider.safetyUntil, lost: state.stats.lostByMinute.reduce((sum, n) => sum + n, NONE), armour: state.build.derived.armour, at: him, off: Math.abs((him[NONE] - hook.from[NONE]) * hook.dir[ONCE] - (him[ONCE] - hook.from[ONCE]) * hook.dir[NONE]) });
    }
    for (const id of [...this.open.keys()]) if (!seen.has(id)) this.open.delete(id);
  }

  inputs(state: State): InputBody[] {
    if (state.clock.tick !== this.lastTick) {
      this.lastTick = state.clock.tick;
      this.read(state);
    }
    this.calls += ONCE;
    if (state.run.overlay !== null || this.way === null || !this.riding) return this.stand.inputs(state);
    if (this.answeredAt === NO_TICK) this.answeredAt = state.clock.tick;
    return [this.way];
  }
}

/** The steps of a Cut-in's strike. */
function strikeOf(hook: Hook): Row[] {
  return hook.rows.filter((r) => r.st === 'strike');
}

/** The step of a Cut-in's strike on which its shape was spent on the knight and the step before it, or null: the shape stood, it is gone and he took a hit. */
function hitOf(hook: Hook): { before: Row; first: Row } | null {
  const at = hook.rows.findIndex((r, i) => i > NONE && r.st === 'strike' && r.hit && r.laid === NONE && hook.rows[i - ONCE]!.st === 'strike' && hook.rows[i - ONCE]!.laid === ONCE);
  return at < NONE ? null : { before: hook.rows[at - ONCE]!, first: hook.rows[at]! };
}

/**
 * Whether something else than this Cut-in stood between its lane and the knight: every hit was turned
 * from him on the first step of its strike (the step before left safetyUntil later than that step), or he
 * took a hit on a step of the strike with the lane's shape still standing (a hit of another body, which
 * turns the rest). A hit of the lane itself is not this: its shape is gone on that step, and the safety
 * that hit starts is the lane's own doing, so the steps after it are not asked.
 */
function turned(hook: Hook): boolean {
  const strike = strikeOf(hook);
  const first = strike[NONE];
  const tells = hook.rows.filter((r) => r.st === 'tell');
  const before = tells[tells.length - ONCE];
  if (first === undefined || before === undefined) return true;
  return first.tick < before.safeUntil || strike.some((r) => r.hit && r.laid === ONCE);
}

/** What a search of twins found: the twins tried, those of them passed over for a second body or a hand, the halt on each ride, the way the twin rode, the first step of his answer and his ride's faults. */
interface Found {
  tried: number;
  crowded: number;
  stood: Hook | null;
  rode: Hook | null;
  way: Steer | null;
  answeredAt: number;
  faults: string[];
}

/** What the rides of a seed met: the scout's Cut-ins that came to their strike and those spent on him, the land and the level, the scout's steps and faults; and the twin who turned across the line. */
interface Met {
  struck: number;
  spent: Hook[];
  ref: { land: number; level: number } | null;
  scoutSteps: number;
  scoutFaults: string[];
  turn: Found;
}

/** A search: a twin for each Cut-in spent on the scout and each way of it, in their order, until one's body lives through its strike with nothing but the Cut-in between its lane and him; no more than TRIES twins. */
function find(seed: number, spent: readonly Hook[]): Found {
  const found: Found = { tried: NONE, crowded: NONE, stood: null, rode: null, way: null, answeredAt: NO_TICK, faults: [] };
  for (const halt of spent) {
    for (const way of waysAcross(halt.dir)) {
      if (found.tried === TRIES || found.rode !== null) break;
      found.tried += ONCE;
      const twin = new HaltRider(halt, way);
      const run = bedRun(`the Cut-in's twin who turns across from the step ${halt.since}, seed ${seed}`, seed, twin, { start: START, capSteps: halt.calls + PAST });
      if (twin.met === null || strikeOf(twin.met).length !== STRIKE) continue;
      if (turned(twin.met)) {
        found.crowded += ONCE;
        continue;
      }
      found.stood = halt;
      found.rode = twin.met;
      found.way = way;
      found.answeredAt = twin.answeredAt;
      found.faults = run.faults;
    }
  }
  return found;
}

/** The rides of a seed: the scout, then the search of twins. */
function ridesOf(seed: number): Met {
  const scout = new HaltRider();
  const scoutRun = bedRun(`the Cut-in's scout, seed ${seed}`, seed, scout, { start: START, capSteps: WATCH });
  const spent = scout.hooks.filter((h) => hitOf(h) !== null);
  return {
    struck: scout.hooks.filter((h) => strikeOf(h).length > NONE).length,
    spent,
    ref: scout.ref,
    scoutSteps: scoutRun.steps,
    scoutFaults: scoutRun.faults,
    turn: find(seed, spent),
  };
}

const RIDES = BED_SEEDS.map((seed) => ({ seed, met: ridesOf(seed) }));

describe('the plan\'s words of the Cut-in', () => {
  it('are three times, a width and the knight\'s radius, and none of them is none', () => {
    for (const n of [TELL, STRIKE, RECOVERY, WIDTH, HURT]) expect(n).toBeGreaterThan(NONE);
  });
});

describe.each(RIDES)('a Cut-in of the bed\'s first level on a knight who stands and on his twin who turns across its line at the crouch, seed $seed', ({ met }) => {
  it('the scout\'s ride is whole: Cut-ins came to their strike on him and some were spent on him', () => {
    expect(met.scoutSteps).toBe(WATCH);
    expect(met.struck).toBeGreaterThan(NONE);
    expect(met.spent.length).toBeGreaterThan(NONE);
  });

  it('the twin\'s ride is whole: a crouch and a way were found within the bound, it is the scout\'s Cut-in, the way is more across the bearing than along it, he answered inside its wind-up, its strike ran its steps and he was open to a hit on each', () => {
    expect(met.turn.tried).toBeLessThanOrEqual(TRIES);
    expect(met.turn.stood).not.toBeNull();
    expect(met.turn.rode).not.toBeNull();
    expect(met.turn.way).not.toBeNull();
    expect(met.turn.crowded).toBeLessThan(met.turn.tried);
    const stood = met.turn.stood!;
    const rode = met.turn.rode!;
    expect([rode.id, rode.since, rode.from, rode.him, rode.dir]).toEqual([stood.id, stood.since, stood.from, stood.him, stood.dir]);
    expect(Math.abs(across(met.turn.way!, rode.dir))).toBeGreaterThan(Math.abs(along(met.turn.way!, rode.dir)));
    expect(met.turn.answeredAt).toBeGreaterThanOrEqual(rode.since);
    expect(met.turn.answeredAt).toBeLessThan(rode.since + TELL);
    expect(strikeOf(rode).length).toBe(STRIKE);
    expect(strikeOf(rode)[NONE]!.tick).toBe(rode.since + TELL);
    expect(turned(rode)).toBe(false);
  });

  it('the twin who stood: the Cut-in hit the knight who stands: on a step of its strike its shape was gone and the count of hits he took rose on that step', () => {
    const hit = hitOf(met.turn.stood!);
    expect(hit).not.toBeNull();
    expect(hit!.before.laid).toBe(ONCE);
    expect(hit!.first.laid).toBe(NONE);
    expect(hit!.first.hit).toBe(true);
    expect(hit!.first.tick).toBeLessThan(met.turn.stood!.since + TELL + STRIKE);
  });

  it('what that hit costs him: the shape the twin left unspent names the class\'s damage scaled to the level, and the twin who stood lost that damage through the armour\'s rule on the step of the hit', () => {
    const lane = strikeOf(met.turn.rode!)[NONE]!;
    expect(lane.cls).not.toBeNull();
    expect(lane.raw).toBe(scaled(lane.cls!, met.ref!));
    const raw = lane.raw!;
    const { before, first } = hitOf(met.turn.stood!)!;
    expect(raw).toBeGreaterThan(NONE);
    expect(first.lost - before.lost).toBeCloseTo(Math.max(raw * FLOOR, raw - before.armour));
  });

  it('and what it does not do: the hit moves the knight who stood by the setting\'s push and no further, and every hit is turned from him until the setting\'s safety after that step', () => {
    const { before, first } = hitOf(met.turn.stood!)!;
    expect(hypot(first.at[NONE] - before.at[NONE], first.at[ONCE] - before.at[ONCE])).toBe(PUSH);
    expect(first.safeUntil).toBe(first.tick + SAFETY);
    expect(before.safeUntil).toBeLessThanOrEqual(first.tick);
  });

  it('l.136, "Turn when it crouches, across the line its head points along": on every step of the strike the knight who turned is further from the lane\'s line than half the lane\'s width and the radius he is hurt in', () => {
    const near = strikeOf(met.turn.rode!).find((r) => !(r.off > WIDTH / TWO + HURT));
    expect(near === undefined ? '' : `on the step ${near.tick} of the strike he is ${near.off} L from the lane's line`).toBe('');
  });

  it('l.125, "then misses cleanly if the rider changes course": the shape of that strike stands, hurting and not spent, on every step of the strike, and he took no hit on any of them', () => {
    const gone = strikeOf(met.turn.rode!).find((r) => r.laid !== ONCE || !r.live || r.hit);
    expect(gone === undefined ? '' : `on the step ${gone.tick} of the strike ${gone.laid} shapes of the body stand${gone.live ? '' : ', not all of them hurting'}${gone.hit ? ', and he took a hit' : ''}`).toBe('');
  });

  it('the bed\'s guards find no fault on either ride', () => {
    expect(met.scoutFaults).toEqual([]);
    expect(met.turn.faults).toEqual([]);
  });
});
