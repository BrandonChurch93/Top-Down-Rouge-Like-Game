// THE HEAVY CLEAVE HITS THE KNIGHT WHO STANDS AND MISSES HIS TWIN WHO BACKS OUT OF THE FAN, ON THE REAL
// LOOP: the player's half of the Ironclad Captain's Heavy Cleave (row O1940 of work/OWED.md, the next
// clause by my own choice, rule 24 (6)). ITS SIBLING captain-cleave-ride.test.ts holds the warning: the
// fan, its lock and its times; it names NOT HELD what the blow costs and that the knight who backs
// outside the fan is missed. THIS FILE HOLDS them, on each seed of the bed.
// THE PLAN'S LINES:
//   game-plan/ENEMIES-behaviours.md l.36: "every hit of theirs reaching beyond 1 L shows its exact danger
//     shape before it can hurt";
//   game-plan/ENEMIES-elites.md l.54: "Cone, 0.95 s", "2.50 L radius, 110-degree full angle";
//   game-plan/ENEMIES-elites.md l.56: "0.16 s, fixed 2.50 L, 110-degree Cone, Heavy damage once.";
//   game-plan/ENEMIES-elites.md l.59: "Ride past his shield flank or back outside 2.50 L as the crescent
//     sweeps";
//   game-plan/ENEMIES-elites.md l.20: "No elite hit moves the knight".
// A mark shown before the blow is worth its time only if the time is enough to leave it, and a knight who
// leaves it must not be hit by it.
// THE RIDES, on the bed's first level at a view of 1 BY NAME (ZOOM_NONE: no clause here is of the view; the
// lead's rule of Dec 5, 2026, 7:56 PM MT), every module the real one, the knight kept alive, each seed of
// the bed. THE SCOUT stands from the first step on, and every Heavy Cleave is watched on him. THE BLOW is
// a Heavy Cleave of the scout's ride that was spent on him: on a step of its wind-up or its strike its
// shape was gone and the count of the hits he took rose. A TWIN stands as the scout does until the
// blow's first step: the same inputs on the same seed, so the same state, body, wind-up and locked
// bearing; at his very next asking and at every one after it he rides one way of the grid: of its ways
// those that lead more along the locked bearing than across it, away from the body, the one most along
// first. The twins are tried in their order, the scout's blows as they came and for each the ways, until
// one's body lives to the end of its strike with nothing but the Heavy Cleave between its fan and the
// twin. A twin from whom every hit is turned on the strike's first step (State.rider.safetyUntil: another
// body hit him on his way, or a hand opened), or who takes a hit on a step of the strike with the fan's
// shape still standing, proves nothing of this fan: he is passed over and counted. A twin whom the fan
// itself hits is NOT passed over: he is the blow, and the clause of l.59 is red on him (the fan says it
// hurts once, Hazard.once, which the sibling holds on the same card and seeds, and the knight who stood
// here shows it gone on the step of its hit; so a hit beside a fan that still stands is read as another
// body's). The twins tried have a bound.
// THE SAMPLE is thin, and said so: the Captain makes few Heavy Cleaves on a knight who stands (4 and 7 on
// the two seeds, a print's figures) and about half are turned from him by the safety a smaller body's hit
// began (BALANCE.md l.72); 2 and 4 were spent on him. The scout's guard says so in its own words where a
// seed has none.
// One clause a test:
//   the scout's ride is whole: Heavy Cleaves came to their strike on him and some were spent on him;
//   the twin's ride is whole: a blow and a way were found within the bound; it is the scout's Heavy
//     Cleave (the body, the first step, the knight's place on it, the bearing); the way leads more along
//     the bearing than across it; he answered inside its wind-up; its strike ran the card's steps or more
//     (a body that is held strikes longer) and he was open to a hit on its first;
//   the knight who stood (the scout, and the first Heavy Cleave spent on him, whether or not a twin was
//     found for it): the Heavy Cleave hit him: on a step its shape was gone and the count of hits he took
//     rose on that step;
//   behaviours l.36, "before it can hurt": that step is a step of the strike, no sooner than the card's
//     wind-up after the shape first stood, and on every step of the wind-up the shape stood and did not
//     hurt;
//   what that hit costs him: BALANCE.md l.89, "| Heavy | 20 |", and game-plan/BALANCE-build.md l.41,
//     "`after_armour = max(raw x armour_floor_share, raw - (p_armour + Barding))`", "Use the enemy-scaled
//     hit value": the shape names, on the step before it was spent, the damage before armour (Hazard.raw),
//     which is the class's of the data scaled to the level; the knight who stood lost on that step that
//     damage through the armour's rule, read from the health the ride counts as lost (State.stats.lostByMinute)
//     and not from his health (a knight kept alive may be at the floor of his health);
//   and what it does not do: elites l.20, "No elite hit moves the knight", with game-plan/BALANCE-feel.md
//     l.252, "`rider_hit_push_L = 0.00 L` forced world displacement": his place moves on that step by the
//     setting's length; and BALANCE.md l.72, "After any hit the knight cannot be hurt again for this
//     long, from any source": every hit is turned from him until `safety_after_hit_s` after that step;
//   elites l.59, "back outside 2.50 L as the crescent sweeps": on every step of the strike the knight who
//     backed off is further from the fan's point than the fan's reach and the radius he is hurt in;
//   and he is missed: the shape of that strike stands, hurting and not spent, on every step of the strike,
//     and he took no hit on any of them;
//   and the bed's guards find no fault on either ride.
// HOW A HIT IS READ, with no file of the rider or the enemies: the fan hurts once (Hazard.once of
// src/sim/contract/types.ts) and is taken out when it is spent, so a shape that stood on a step and is
// gone on the next, a step before the recovery that raised state.stats.hitsTaken, was spent on the
// knight; a shape that stands in the phase 'live' to the strike's last step hit nobody.
// NOT HELD HERE: "Ride past his shield flank" (the other answer of l.59: the plan gives no line by which a
// ride past is told from one that is not); a backing begun later in the wind-up than its first sample;
// the least ride that clears the fan; "then unload into his exposed unguarded side"; a knight who is in
// the fan and safe from an earlier hit (he is not hit: BALANCE.md l.72, met on the scout and counted
// here as a strike not spent); the veteran's Backhand Follow-Through (l.60); the Shield-Wall Rally;
// other elites; other levels; a real thumb.
// No number of the game is typed: the times and the fan are the plan's, read from the data; the radius,
// the damage, its steps, the armour's floor, the push and the safety are the settings'; the card is named
// by its data id; the ways are sums of the steer's own grid; the seeds are the bed's; every count is of
// what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { enemyAttack, enemyAttackNumber, settingNumber } from '../../../src/data/index';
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
/** The card, by its data id (ENEMIES-elites.md l.51). */
const CLEAVE = 'Heavy Cleave, Ironclad Captain';
/** l.54, l.56, l.57: the three times of the card, in steps. */
const TELL = ticksOf(enemyAttackNumber(CLEAVE, 'tell_s'));
const STRIKE = ticksOf(enemyAttackNumber(CLEAVE, 'strike_s'));
const RECOVERY = ticksOf(enemyAttackNumber(CLEAVE, 'recovery_s'));
/** l.54, l.56: the fan's reach, in L. */
const REACH = enemyAttackNumber(CLEAVE, 'reach_L');
/** l.56: the class of the blow. */
const CLASS = enemyAttack(CLEAVE).strikeClass;
/** The radius the knight is hurt in (ENEMIES-behaviours.md l.27, "`rider_hurt_radius_L`"). */
const HURT = settingNumber('rider_hurt_radius_L');
/** BALANCE.md l.72: the steps every hit is turned from the knight after one. */
const SAFETY = ticksOf(settingNumber('safety_after_hit_s'));
/** BALANCE-feel.md l.252: how far a hit moves the knight on the ground. */
const PUSH = settingNumber('rider_hit_push_L');
/** BALANCE-build.md l.41: the least share of a hit that armour lets through. */
const FLOOR = settingNumber('armour_floor_share');
/**
 * The damage before armour of a wave enemy's strike of a class on a level, an elite's as a regular's
 * (BALANCE-build.md l.41, "Use the enemy-scaled hit value"): the class's damage, the level's step, the land's step, and the land's factor
 * where the data writes one (BALANCE.md l.254 to l.261; the contract's waveDamageMult says the same of a
 * level no lord fights on, as the bed's first level is).
 */
function scaled(cls: string, ref: { land: number; level: number }): number {
  const base = data.number(cls.toLowerCase() as Parameters<typeof data.number>[number]) * (ONCE + data.number('level_dmg_step') * (ref.level - ONCE)) * (ONCE + data.number('land_dmg_step') * (ref.land - ONCE));
  const cell = data.columns('wave_dmg_land_mult')[`Land ${ref.land}`];
  return typeof cell === 'number' ? base * cell : base;
}
/**
 * The steps of the scout's ride: a quarter of the level's length, as the sibling's. A bound, not a figure
 * of the rule. A longer watch met no Heavy Cleave more (half the level, a throwaway of Dec 10, 2026).
 */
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
/** The ways of the grid that lead away from the body more along the bearing than across it, the one most along first. */
function waysBack(dir: Pair): Steer[] {
  return WAYS.filter((w) => along(w, dir) > Math.abs(across(w, dir))).sort((a, b) => along(b, dir) - along(a, dir));
}
/**
 * What the scout's guard says where no Heavy Cleave was spent on him. The sample is thin (the header, THE
 * SAMPLE), so a main that moves the rides may leave a seed with none: that is the guard's red, not a
 * clause's.
 */
const SAMPLE = 'a guard of the sample, no clause of the card: no Heavy Cleave of this seed was spent on the knight who stands (most are turned from him by the safety of a smaller body\'s hit)';
/** The bed's start at a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };

type Pair = readonly [number, number];
/**
 * One step of a Heavy Cleave: the tick, the act's state, how many shapes of the card its body had made
 * stood unspent, whether each hurt, the damage before armour the first of them names and its class,
 * whether the knight took a hit on the step, the tick before which every hit is turned from him
 * (State.rider.safetyUntil), the health he has lost on the ride (State.stats.lostByMinute, summed), his
 * armour, his place, and how far he is from the fan's point.
 */
interface Row { tick: number; st: string; laid: number; live: boolean; raw: number | null; cls: string | null; hit: boolean; safeUntil: number; lost: number; armour: number; at: Pair; far: number }
/** One Heavy Cleave: its body, the first step of its wind-up, its bearing, the body's place and the knight's on that step, the calls the rider had taken by then, and its steps. */
interface Hook { id: number; since: number; dir: Pair; from: Pair; him: Pair; calls: number; rows: Row[] }

/**
 * The knight of this file. He stands, and answers a hand, a chest and the prompt as the other riders of
 * the bed do (the bed's StandRider). With a blow to answer and a way to ride he rides from the blow's
 * first step on: at every asking with no overlay open he sends that way. At every asking that the world
 * has stepped since the last, he reads every Heavy Cleave.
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
      if (e.gone || act === undefined || act.card !== CLEAVE || act.state === 'move') continue;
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
      const laid = state.hazards.filter((h) => h.ownerId === e.id && h.card === CLEAVE && h.phase !== 'spent');
      hook.rows.push({ tick, st: act.state, laid: laid.length, live: laid.every((h) => h.phase === 'live'), raw: laid[NONE]?.raw ?? null, cls: laid[NONE]?.class ?? null, hit, safeUntil: state.rider.safetyUntil, lost: state.stats.lostByMinute.reduce((sum, n) => sum + n, NONE), armour: state.build.derived.armour, at: him, far: hypot(him[NONE] - hook.from[NONE], him[ONCE] - hook.from[ONCE]) });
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

/** The steps of a Heavy Cleave's strike. */
function strikeOf(hook: Hook): Row[] {
  return hook.rows.filter((r) => r.st === 'strike');
}

/**
 * The step of a Heavy Cleave on which its shape was spent on the knight and the step before it, or null:
 * the shape stood, it is gone and he took a hit. The step is asked of the wind-up as of the strike, so a
 * shape that hurt before its time is found and not passed over.
 */
function hitOf(hook: Hook): { before: Row; first: Row } | null {
  const at = hook.rows.findIndex((r, i) => i > NONE && r.st !== 'recover' && r.hit && r.laid === NONE && hook.rows[i - ONCE]!.st !== 'recover' && hook.rows[i - ONCE]!.laid === ONCE);
  return at < NONE ? null : { before: hook.rows[at - ONCE]!, first: hook.rows[at]! };
}

/**
 * Whether something else than this Heavy Cleave stood between its fan and the knight: every hit was
 * turned from him on the first step of its strike (the step before left safetyUntil later than that
 * step), or he took a hit on a step of the strike with the fan's shape still standing (a hit of another
 * body, which turns the rest). A hit of the fan itself is not this, in its wind-up or in its strike: its
 * shape is gone on that step, and the safety that hit starts is the fan's own doing.
 */
function turned(hook: Hook): boolean {
  if (hitOf(hook) !== null) return false;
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

/** What the rides of a seed met: the scout's Heavy Cleaves that came to their strike and those spent on him, the land and the level, the scout's steps and faults; and the twin who backed off. */
interface Met {
  struck: number;
  spent: Hook[];
  ref: { land: number; level: number } | null;
  scoutSteps: number;
  scoutFaults: string[];
  turn: Found;
}

/** A search: a twin for each Heavy Cleave spent on the scout and each way of it, in their order, until one's body lives through its strike with nothing but the Heavy Cleave between its fan and him; no more than TRIES twins. */
function find(seed: number, spent: readonly Hook[]): Found {
  const found: Found = { tried: NONE, crowded: NONE, stood: null, rode: null, way: null, answeredAt: NO_TICK, faults: [] };
  for (const halt of spent) {
    for (const way of waysBack(halt.dir)) {
      if (found.tried === TRIES || found.rode !== null) break;
      found.tried += ONCE;
      const twin = new HaltRider(halt, way);
      const run = bedRun(`the Heavy Cleave's twin who backs off from the step ${halt.since}, seed ${seed}`, seed, twin, { start: START, capSteps: halt.calls + PAST });
      if (twin.met === null || strikeOf(twin.met).length < STRIKE || !twin.met.rows.some((r) => r.st === 'recover')) continue;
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
  const scoutRun = bedRun(`the Heavy Cleave's scout, seed ${seed}`, seed, scout, { start: START, capSteps: WATCH });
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

describe('the plan\'s words of the Heavy Cleave', () => {
  it('are three times, a reach and the knight\'s radius, and none of them is none', () => {
    for (const n of [TELL, STRIKE, RECOVERY, REACH, HURT]) expect(n).toBeGreaterThan(NONE);
  });
});

describe.each(RIDES)('a Heavy Cleave of the bed\'s first level on a knight who stands and on his twin who backs out of the fan from its first step, seed $seed', ({ met }) => {
  it('the scout\'s ride is whole: Heavy Cleaves came to their strike on him and some were spent on him', () => {
    expect(met.scoutSteps).toBe(WATCH);
    expect(met.struck).toBeGreaterThan(NONE);
    expect(met.spent.length, SAMPLE).toBeGreaterThan(NONE);
  });

  it('the twin\'s ride is whole: a blow and a way were found within the bound, it is the scout\'s Heavy Cleave, the way leads away more along the bearing than across it, he answered inside its wind-up, its strike ran the card\'s steps or more and he was open to a hit on its first', () => {
    expect(met.turn.tried).toBeLessThanOrEqual(TRIES);
    expect(met.turn.stood).not.toBeNull();
    expect(met.turn.rode).not.toBeNull();
    expect(met.turn.way).not.toBeNull();
    expect(met.turn.crowded).toBeLessThan(met.turn.tried);
    const stood = met.turn.stood!;
    const rode = met.turn.rode!;
    expect([rode.id, rode.since, rode.from, rode.him, rode.dir]).toEqual([stood.id, stood.since, stood.from, stood.him, stood.dir]);
    expect(along(met.turn.way!, rode.dir)).toBeGreaterThan(Math.abs(across(met.turn.way!, rode.dir)));
    expect(met.turn.answeredAt).toBeGreaterThanOrEqual(rode.since);
    expect(met.turn.answeredAt).toBeLessThan(rode.since + TELL);
    expect(strikeOf(rode).length).toBeGreaterThanOrEqual(STRIKE);
    expect(strikeOf(rode)[NONE]!.tick).toBeGreaterThanOrEqual(rode.since + TELL);
    expect(turned(rode)).toBe(false);
  });

  it('the knight who stood: the first Heavy Cleave spent on him hit him: on a step its shape was gone and the count of hits he took rose on that step', () => {
    const hit = hitOf(met.spent[NONE]!);
    expect(hit).not.toBeNull();
    expect(hit!.before.laid).toBe(ONCE);
    expect(hit!.first.laid).toBe(NONE);
    expect(hit!.first.hit).toBe(true);
  });

  it('behaviours l.36, "before it can hurt": that step is a step of the strike, no sooner than the card\'s wind-up after the shape first stood, and on every step of the wind-up the shape stood and did not hurt', () => {
    const stood = met.spent[NONE]!;
    const hit = hitOf(stood)!;
    const tells = stood.rows.filter((r) => r.st === 'tell');
    expect(tells.filter((r) => r.laid !== ONCE || r.live).map((r) => r.tick)).toEqual([]);
    expect(tells.length).toBeGreaterThanOrEqual(TELL);
    expect(hit.first.st).toBe('strike');
    expect(hit.first.tick).toBeGreaterThanOrEqual(stood.since + TELL);
  });

  it('what that hit costs him: the shape names the card\'s class and that class\'s damage scaled to the level, and the knight who stood lost that damage through the armour\'s rule on the step of the hit', () => {
    const { before, first } = hitOf(met.spent[NONE]!)!;
    expect(before.cls).toBe(CLASS);
    expect(before.raw).toBe(scaled(before.cls!, met.ref!));
    const raw = before.raw!;
    expect(raw).toBeGreaterThan(NONE);
    expect(first.lost - before.lost).toBeCloseTo(Math.max(raw * FLOOR, raw - before.armour));
  });

  it('and what it does not do: the hit moves the knight who stood by the setting\'s push and no further, and every hit is turned from him until the setting\'s safety after that step', () => {
    const { before, first } = hitOf(met.spent[NONE]!)!;
    expect(hypot(first.at[NONE] - before.at[NONE], first.at[ONCE] - before.at[ONCE])).toBe(PUSH);
    expect(first.safeUntil).toBe(first.tick + SAFETY);
    expect(before.safeUntil).toBeLessThanOrEqual(first.tick);
  });

  it('elites l.59, "back outside 2.50 L as the crescent sweeps": on every step of the strike the knight who backed off is further from the fan\'s point than the fan\'s reach and the radius he is hurt in', () => {
    const near = strikeOf(met.turn.rode!).find((r) => !(r.far > REACH + HURT));
    expect(near === undefined ? '' : `on the step ${near.tick} of the strike he is ${near.far} L from the fan's point`).toBe('');
  });

  it('and he is missed: the shape of that strike stands, hurting and not spent, on every step of the strike, and he took no hit on any of them', () => {
    const gone = strikeOf(met.turn.rode!).find((r) => r.laid !== ONCE || !r.live || r.hit);
    expect(gone === undefined ? '' : `on the step ${gone.tick} of the strike ${gone.laid} shapes of the body stand${gone.live ? '' : ', not all of them hurting'}${gone.hit ? ', and he took a hit' : ''}`).toBe('');
  });

  it('the bed\'s guards find no fault on either ride', () => {
    expect(met.scoutFaults).toEqual([]);
    expect(met.turn.faults).toEqual([]);
  });
});
