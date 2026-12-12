// THE HOOK MISSES THE KNIGHT WHO MOVES FROM ITS FRONT, ON THE REAL LOOP: the player's half of the Swarmer's
// Hook (row O1940 of work/OWED.md; named NOT HELD in the sibling hook-ride.test.ts: "that the knight who
// moves from its front is missed (l.87)").
// THE PLAN'S LINES, game-plan/ENEMIES-behaviours.md:
//   l.81: "No ground mark for a regular (LR467 (1)). The wind-up is the warning, 0.70 s.";
//   l.84: "**Strike**: 0.10 s, 0.75 L reach, 55-degree full Cone, Graze."; "it does not hit beyond the
//     Cone.";
//   l.87: "**Rider answer**: Move away from its front when it halts and loads the swing, or ride past the
//     flank before it lands (LR467 (8)).".
// The lesson of minute zero stands on it: the wind-up is the only warning a regular gives, so the time of
// the wind-up has to be enough to ride out of the cone, and a knight who does must not be hit by it.
// THE RIDES, on the bed's first level at a view of 1 BY NAME (ZOOM_NONE: no clause here is of the view; the
// lead's rule of Dec 5, 2026, 7:56 PM MT), every module the real one, the knight kept alive, each seed of
// the bed. THE SCOUT stands from the first step on, and every Hook of a regular is watched on him. THE
// HALT is a Hook of the scout's ride that was spent on him on the first step of its strike. A TWIN
// stands as the scout does until the halt's first step: the same inputs on the same seed, so the same
// state, body and wind-up; at his very next asking and at every one after it he rides one way of the grid
// that does not lead back at the body (none against the Hook's bearing, which points from the body at
// him): away from its front. The twins are tried in their order, the scout's Hooks as they came and for
// each the ways from the nearest to the bearing on, until one's body lives to the end of its strike with
// nothing but the Hook between its cone and the twin. A twin whom every hit is turned from on the first
// step of the strike (State.rider.safetyUntil: another body hit him on his way, or a hand opened), or who
// takes a hit on a step of the strike with the cone still standing, proves nothing of this cone: he is
// passed over and counted, as l.87 has it, "In a crowd, clear a riding lane rather than entering a second
// body". A twin whom the cone itself hits is NOT passed over: he is the halt, and the clause of l.84 is
// red on him. The twins tried have a bound. THE OTHER TWIN is sought the same way among the ways that DO
// lead back at the body (each against the bearing, the straightest at it first): he rides past its flank,
// and by the strike he is at its side or its back.
// One clause a test:
//   the scout's ride is whole: Hooks came to their strike on him and some were spent on him;
//   the twin's ride is whole: a halt and a way were found within the bound; it is the scout's Hook (the
//     body, the first step, the knight's place on it); the way does not lead back at the body; he answered
//     inside its wind-up; its strike ran its steps and he was open to a hit on each;
//   l.87, the twin who stood: the Hook hit the knight who stands: its cone was gone on the first step of
//     its strike and the count of hits he took rose on that step;
//   what that hit costs him: BALANCE.md l.186, "Hook, Graze 5", and game-plan/BALANCE-build.md l.41,
//     "`after_armour = max(raw x armour_floor_share, raw - (p_armour + Barding))`", "Use the enemy-scaled
//     hit value": the cone the twin left unspent names the damage before armour (Hazard.raw), which is
//     the class's of the data scaled to the level; the twin who stood lost on the strike's first step
//     that damage through the armour's rule;
//   and what it does not do: game-plan/BALANCE-feel.md l.252, "`rider_hit_push_L = 0.00 L` forced world
//     displacement (locked by `LR69`: no hit moves the knight)", with l.85 here, "Ordinary knockback and
//     no extra damage": his place moves on that step by the setting's length; and BALANCE.md l.72, "After
//     any hit the knight cannot be hurt again for this long, from any source": every hit is turned from
//     him until `safety_after_hit_s` after that step;
//   l.87, "Move away from its front when it halts": on every step of the strike the knight who rode away
//     is further from the body than the cone's reach and the radius he is hurt in;
//   l.84, "it does not hit beyond the Cone": the cone of that strike stands, hurting and not spent, on
//     every step of the strike: it missed him;
//   l.87, "or ride past the flank before it lands": the other twin's ride is whole in the same way; the
//     knight stood before the body at the halt, and on every step of the strike the twin is at its side or
//     its back, by the bearing the Hook locked; and that cone too stands unspent through the strike;
//   and the bed's guards find no fault on any of the three rides.
// HOW A HIT IS READ, with no file of the rider or the enemies: a strike's cone hurts once (Hazard.once of
// src/sim/contract/types.ts) and is taken out when it is spent, so a cone that is gone on the first step
// of its strike, on a step that raised state.stats.hitsTaken, was spent on the knight; a cone that stands
// in the phase 'live' to the strike's last step hit nobody.
// NOT HELD HERE: a turn later in the wind-up than its first
// sample; the least ride that clears the cone; which lane of a crowd
// is clear (the twins that met a second body are counted, not judged); the flinch that is drawn (l.252);
// an elite's Hook, whose mark is the warning; other levels; a real thumb.
// No number of the game is typed: the times and the reach are the plan's, read from the data; the radius,
// the damage, its steps, the armour's floor, the push and the safety are the settings'; the card is named by its data id; the ways are sums of the steer's own grid; the seeds are
// the bed's; every count is of what the rides met.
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
/** The card, by its data id (ENEMIES-behaviours.md l.78). */
const HOOK = 'Hook, Swarmer';
/** l.81, l.84, l.85: the three times of the card, in steps. */
const TELL = ticksOf(enemyAttackNumber(HOOK, 'tell_s'));
const STRIKE = ticksOf(enemyAttackNumber(HOOK, 'strike_s'));
const RECOVERY = ticksOf(enemyAttackNumber(HOOK, 'recovery_s'));
/** l.84: the cone's reach, in L. */
const REACH = enemyAttackNumber(HOOK, 'reach_L');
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
const TRIES = TWO * TWO * TWO;
/** The eight ways of the grid: each a sum of whole parts of STEER_GRID. */
const WAYS: readonly Steer[] = [-STEER_GRID, NONE, STEER_GRID]
  .flatMap((x) => [-STEER_GRID, NONE, STEER_GRID].map((y): Steer => ({ type: 'steer', x, y })))
  .filter((s) => s.x !== NONE || s.y !== NONE);
/** How far a way of the grid leads along a bearing, for a way of length 1. */
function along(w: Steer, dir: Pair): number {
  return (w.x * dir[NONE] + w.y * dir[ONCE]) / hypot(w.x, w.y);
}
/** The ways of the grid that do not lead back at the body (none against the bearing), the nearest to the bearing first. */
function waysFrom(dir: Pair): Steer[] {
  return WAYS.filter((w) => along(w, dir) >= NONE).sort((a, b) => along(b, dir) - along(a, dir));
}
/** The ways of the grid that lead back at the body and past it (each against the bearing), the straightest at it first. */
function waysPast(dir: Pair): Steer[] {
  return WAYS.filter((w) => along(w, dir) < NONE).sort((a, b) => along(a, dir) - along(b, dir));
}
/** The bed's start at a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };

type Pair = readonly [number, number];
/** One step of a Hook: the tick, the act's state, how many shapes its body had made stood, whether each hurt, the damage before armour the first of them names, whether the knight took a hit on the step, the tick before which every hit is turned from him (State.rider.safetyUntil, as the step left it), the health the ride counts as lost by then (State.stats.lostByMinute, summed: a knight kept alive at the floor of his health loses none, and the hit is counted as it is), his armour and his place after the step, how far he was from the body, and how far before it along the Hook's bearing (under none: at its side or its back). */
interface Row { tick: number; st: string; laid: number; live: boolean; raw: number | null; cls: string | null; hit: boolean; safeUntil: number; lost: number; armour: number; at: Pair; apart: number; ahead: number }
/** One Hook: its body, the first step of its wind-up, its bearing, the knight's place on that step, the calls the rider had taken by then, and its steps. */
interface Hook { id: number; since: number; dir: Pair; him: Pair; calls: number; rows: Row[] }

/**
 * The knight of this file. He stands, and answers a hand, a chest and the prompt as the other riders of
 * the bed do (the bed's StandRider). With a halt to answer and a way to ride he rides away from the halt's
 * first step on: at every asking with no overlay open he sends that way. At every asking that the world
 * has stepped since the last, he reads every regular's Hook.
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
      if (e.gone || e.form !== 'regular' || act === undefined || act.card !== HOOK || act.state === 'move') continue;
      seen.add(e.id);
      let hook = this.open.get(e.id);
      if (act.state === 'tell' && (hook === undefined || hook.since !== act.since)) {
        hook = { id: e.id, since: act.since, dir: [act.dir.x, act.dir.y], him, calls: this.calls, rows: [] };
        this.open.set(e.id, hook);
        this.hooks.push(hook);
        if (this.halt !== null && this.halt.id === hook.id && this.halt.since === hook.since && tick === hook.since) {
          this.met = hook;
          this.riding = true;
        }
      }
      if (hook === undefined) continue;
      const laid = state.hazards.filter((h) => h.ownerId === e.id);
      hook.rows.push({ tick, st: act.state, laid: laid.length, live: laid.every((h) => h.phase === 'live'), raw: laid[NONE]?.raw ?? null, cls: laid[NONE]?.class ?? null, hit, safeUntil: state.rider.safetyUntil, lost: state.stats.lostByMinute.reduce((sum, n) => sum + n, NONE), armour: state.build.derived.armour, at: him, apart: hypot(him[NONE] - e.pos.x, him[ONCE] - e.pos.y), ahead: (him[NONE] - e.pos.x) * hook.dir[NONE] + (him[ONCE] - e.pos.y) * hook.dir[ONCE] });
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

/** The steps of a Hook's strike. */
function strikeOf(hook: Hook): Row[] {
  return hook.rows.filter((r) => r.st === 'strike');
}

/** The step before a Hook's strike and the strike's first step. */
function hitOf(hook: Hook): { before: Row; first: Row } {
  const tells = hook.rows.filter((r) => r.st === 'tell');
  return { before: tells[tells.length - ONCE]!, first: strikeOf(hook)[NONE]! };
}

/**
 * Whether something else than this Hook stood between its cone and the knight: every hit was turned from
 * him on the first step of its strike (the step before left safetyUntil later than that step), or he took
 * a hit on a step of the strike with the cone still standing (a hit of another body, which turns the rest).
 * A hit of the cone itself is not this: the cone is gone on that step.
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

/** What the rides of a seed met: the scout's Hooks that came to their strike and those spent on him, the land and the level, the scout's steps and faults; the twin who rode away from the front, and the twin who rode past the flank. */
interface Met {
  struck: number;
  spent: Hook[];
  ref: { land: number; level: number } | null;
  scoutSteps: number;
  scoutFaults: string[];
  away: Found;
  past: Found;
}

/** A search: a twin for each Hook spent on the scout and each way of it, in their order, until one's body lives through its strike with nothing but the Hook between its cone and him; no more than TRIES twins. */
function find(seed: number, spent: readonly Hook[], ways: (dir: Pair) => Steer[], what: string): Found {
  const found: Found = { tried: NONE, crowded: NONE, stood: null, rode: null, way: null, answeredAt: NO_TICK, faults: [] };
  for (const halt of spent) {
    for (const way of ways(halt.dir)) {
      if (found.tried === TRIES || found.rode !== null) break;
      found.tried += ONCE;
      const twin = new HaltRider(halt, way);
      const run = bedRun(`the Hook's twin who rides ${what} from the step ${halt.since}, seed ${seed}`, seed, twin, { start: START, capSteps: halt.calls + PAST });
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

/** The rides of a seed: the scout, then the two searches of twins. */
function ridesOf(seed: number): Met {
  const scout = new HaltRider();
  const scoutRun = bedRun(`the Hook's scout, seed ${seed}`, seed, scout, { start: START, capSteps: WATCH });
  const spent = scout.hooks.filter((h) => {
    const first = strikeOf(h)[NONE];
    return first !== undefined && first.laid === NONE && first.hit;
  });
  return {
    struck: scout.hooks.filter((h) => strikeOf(h).length > NONE).length,
    spent,
    ref: scout.ref,
    scoutSteps: scoutRun.steps,
    scoutFaults: scoutRun.faults,
    away: find(seed, spent, waysFrom, 'away'),
    past: find(seed, spent, waysPast, 'past the flank'),
  };
}

const RIDES = BED_SEEDS.map((seed) => ({ seed, met: ridesOf(seed) }));

describe('the plan\'s words of the Hook', () => {
  it('are three times, a reach and the knight\'s radius, and none of them is none', () => {
    for (const n of [TELL, STRIKE, RECOVERY, REACH, HURT]) expect(n).toBeGreaterThan(NONE);
  });
});

describe.each(RIDES)('a Hook of the bed\'s first level on a knight who stands, on his twin who rides away at the halt and on his twin who rides past the flank, seed $seed', ({ met }) => {
  it('the scout\'s ride is whole: Hooks came to their strike on him and some were spent on him', () => {
    expect(met.scoutSteps).toBe(WATCH);
    expect(met.struck).toBeGreaterThan(NONE);
    expect(met.spent.length).toBeGreaterThan(NONE);
  });

  it('the twin\'s ride is whole: a halt and a way were found within the bound, it is the scout\'s Hook, the way does not lead back at the body, he answered inside its wind-up, its strike ran its steps and he was open to a hit on each', () => {
    expect(met.away.tried).toBeLessThanOrEqual(TRIES);
    expect(met.away.stood).not.toBeNull();
    expect(met.away.rode).not.toBeNull();
    expect(met.away.way).not.toBeNull();
    expect(met.away.crowded).toBeLessThan(met.away.tried);
    const stood = met.away.stood!;
    const rode = met.away.rode!;
    expect([rode.id, rode.since, rode.him, rode.dir]).toEqual([stood.id, stood.since, stood.him, stood.dir]);
    expect(along(met.away.way!, rode.dir)).toBeGreaterThanOrEqual(NONE);
    expect(met.away.answeredAt).toBeGreaterThanOrEqual(rode.since);
    expect(met.away.answeredAt).toBeLessThan(rode.since + TELL);
    expect(strikeOf(rode).length).toBe(STRIKE);
    expect(strikeOf(rode)[NONE]!.tick).toBe(rode.since + TELL);
    expect(turned(rode)).toBe(false);
  });

  it('l.87, the twin who stood: the Hook hit the knight who stands: its cone was gone on the first step of its strike and the count of hits he took rose on that step', () => {
    const first = strikeOf(met.away.stood!)[NONE]!;
    expect(first.tick).toBe(met.away.stood!.since + TELL);
    expect(first.laid).toBe(NONE);
    expect(first.hit).toBe(true);
  });

  it('what that hit costs him: the cone the twin left unspent names the class\'s damage scaled to the level, and the twin who stood lost that damage through the armour\'s rule on the strike\'s first step', () => {
    const cone = strikeOf(met.away.rode!)[NONE]!;
    expect(cone.cls).not.toBeNull();
    expect(cone.raw).toBe(scaled(cone.cls!, met.ref!));
    const raw = cone.raw!;
    const { before, first } = hitOf(met.away.stood!);
    expect(raw).toBeGreaterThan(NONE);
    expect(first.lost - before.lost).toBeCloseTo(Math.max(raw * FLOOR, raw - before.armour));
  });

  it('and what it does not do: the hit moves the knight who stood by the setting\'s push and no further, and every hit is turned from him until the setting\'s safety after that step', () => {
    const { before, first } = hitOf(met.away.stood!);
    expect(hypot(first.at[NONE] - before.at[NONE], first.at[ONCE] - before.at[ONCE])).toBe(PUSH);
    expect(first.safeUntil).toBe(first.tick + SAFETY);
    expect(before.safeUntil).toBeLessThanOrEqual(first.tick);
  });

  it('l.87, "Move away from its front when it halts": on every step of the strike the knight who rode away is further from the body than the cone\'s reach and the radius he is hurt in', () => {
    const near = strikeOf(met.away.rode!).find((r) => !(r.apart > REACH + HURT));
    expect(near === undefined ? '' : `on the step ${near.tick} of the strike he is ${near.apart} L from the body`).toBe('');
  });

  it('l.84, "it does not hit beyond the Cone": the cone of that strike stands, hurting and not spent, on every step of the strike', () => {
    const gone = strikeOf(met.away.rode!).find((r) => r.laid !== ONCE || !r.live);
    expect(gone === undefined ? '' : `on the step ${gone.tick} of the strike ${gone.laid} shapes of the body stand${gone.live ? '' : ', not all of them hurting'}`).toBe('');
  });

  it('the other twin\'s ride is whole: a halt and a way were found within the bound, it is a Hook of the scout\'s that was spent on him, the way leads back at the body, he answered inside its wind-up, its strike ran its steps and nothing but the Hook stood between its cone and him', () => {
    const { tried, crowded, stood, rode, way, answeredAt } = met.past;
    expect(tried).toBeLessThanOrEqual(TRIES);
    expect(stood).not.toBeNull();
    expect(rode).not.toBeNull();
    expect(way).not.toBeNull();
    expect(crowded).toBeLessThan(tried);
    expect([rode!.id, rode!.since, rode!.him, rode!.dir]).toEqual([stood!.id, stood!.since, stood!.him, stood!.dir]);
    expect(along(way!, rode!.dir)).toBeLessThan(NONE);
    expect(answeredAt).toBeGreaterThanOrEqual(rode!.since);
    expect(answeredAt).toBeLessThan(rode!.since + TELL);
    expect(strikeOf(rode!).length).toBe(STRIKE);
    expect(strikeOf(rode!)[NONE]!.tick).toBe(rode!.since + TELL);
    expect(turned(rode!)).toBe(false);
  });

  it('l.87, "or ride past the flank before it lands": the knight stood before the body at the halt, and on every step of the strike the twin who rode past is at its side or its back, by the bearing the Hook locked', () => {
    const rode = met.past.rode!;
    expect(rode.rows[NONE]!.ahead).toBeGreaterThan(NONE);
    const before = strikeOf(rode).find((r) => !(r.ahead < NONE));
    expect(before === undefined ? '' : `on the step ${before.tick} of the strike he is ${before.ahead} L before the body`).toBe('');
  });

  it('and the cone of that strike too stands, hurting and not spent, on every step of the strike', () => {
    const gone = strikeOf(met.past.rode!).find((r) => r.laid !== ONCE || !r.live);
    expect(gone === undefined ? '' : `on the step ${gone.tick} of the strike ${gone.laid} shapes of the body stand${gone.live ? '' : ', not all of them hurting'}`).toBe('');
  });

  it('the bed\'s guards find no fault on any of the three rides', () => {
    expect(met.scoutFaults).toEqual([]);
    expect(met.away.faults).toEqual([]);
    expect(met.past.faults).toEqual([]);
  });
});
