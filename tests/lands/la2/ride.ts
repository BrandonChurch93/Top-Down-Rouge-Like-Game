// THE RIDE OF A LEVEL OF LAND 2 (Blackwood Weald) AND WHAT IT MET: one whole ride of the bed's fighter
// (tests/sim/integration/bed.ts, FightRider) on one level of the data's second land, on the real modules,
// under the bed's guards at every tick, with a watcher that writes down every body and every hazard as it
// first stood in the state. The tests of this folder hold the plan's lines of Land 2 against it.
// WHY: the bed's whole rides and the fighter's rides of a level stand on the first land alone
// (tests/sim/integration/level-ride.ts, NOT HELD: "any land but the first"). The lead's order of Dec 9,
// 2026, 1:51 PM MT gives Land 2 a team that reads the plan's pages of the land against rides and data.
// THE RIDE: the bed's first seed; the bed's start with the level's id in its place; no save's first run;
// kept alive, so that the ride is the level's whole length; at a view of 1 BY NAME (ZOOM_NONE: no clause
// here is a clause of the view). The cap is the bed's own: twice the level's length. The level's loan of a
// found weapon is laid in the start as the app lays it at Ride (src/app/core.ts, `start.loan = loanAt(...)`;
// game-plan/GAME-PLAN-exact-rules.md, E1), by the cards' one function, for a save that bought none.
// THE WATCHER writes nothing into the state: it is the rider the bed asks on every gate tick, it hands the
// fighter's answer on unchanged, and it reads the state it is shown.
// No number of the game is typed: the land is the data's second, its levels, lengths and fights are the
// data's rows, the seed is the bed's.
import { NO_TICK, ZOOM_NONE, levelId, ticksOf } from '../../../src/sim/index';
import type { DataId, InputBody, LevelData, RunStart, State } from '../../../src/sim/index';
import type { LevelFight } from '../../../src/sim/contract/index';
import type { Play as RunnerPlay } from '../../../src/sim/enemies/plunderer';
import { proseNumber } from '../../../src/data/index';
import { bodyIdOf } from '../../../src/sim/boss/kit';
import { loanAt } from '../../../src/sim/cards/index';
import { BED_SEEDS, EveryTickRider, FightRider, bedRun, data, start } from '../../sim/integration/bed';
import type { BedRider, BedRun } from '../../sim/integration/bed';

/** Counts of the tests, no number of the game. */
const NONE = 0;
const ONE = 1;
/** The cap of a ride in the level's lengths, as the bed's own CAP_STEPS: a bound, not a figure of a rule. */
const CAP_LENGTHS = 2;
/** The place of the second land in the data's list of lands, counted from nought: the list's own order. */
export const LAND_PLACE = ONE;
/** The length of a boss's warning and the moment of it the field clears, in ticks, by the data's names. */
const WARNING = ticksOf(data.number('boss_warning_s'));
const CLEARS_AT = ticksOf(proseNumber('boss_warning_field_clears_at_s'));
/** The bed's first seed. */
export const SEED = BED_SEEDS[NONE];

/** The land of these tests: the data's second (Blackwood Weald, LA2). */
export const land = data.tables.levels[LAND_PLACE]!;

/** The level of the land at a place of its list, counted from nought. */
export function levelAt(place: number): LevelData {
  const row = land.levels[place]!;
  return data.level(levelId({ land: land.number, level: row.level }));
}

/** The data's id of the body of a fight of a level of the land, by its card's name, as the boss module finds it. */
export function bodyOfFight(fight: LevelFight): DataId {
  return bodyIdOf(data, land.number, fight.card);
}

/** A body as the watcher first saw it. */
export interface SeenBody {
  id: number;
  body: DataId;
  role: string;
  hpClass: string;
  form: string;
  owner: string;
  tougher: boolean;
  /** The data id of the body that bore it, or null. */
  parentBody: DataId | null;
  /** The world's tick and the wave clock's tick it was first seen on. */
  tick: number;
  wave: number;
  maxHp: number;
  radius: number;
}

/** A hazard as the watcher first saw it. */
export interface SeenHazard {
  id: number;
  attack: string;
  owner: string;
  class: string;
  effect: string | null;
  share: number | null;
  phase: string;
  /** The data id, the form and the role of the body that made it; null for one no body made, or whose maker is gone. */
  makerBody: DataId | null;
  makerForm: string | null;
  makerRole: string | null;
  makerTougher: boolean;
  tick: number;
  wave: number;
  liveAt: number;
  endAt: number;
  shape: unknown;
  /** True when a fight stood (state.boss not null) on the tick it was first seen. */
  inFight: boolean;
  /** The last tick the watcher saw it standing, and the phase it stood in then. */
  lastTick: number;
  lastPhase: string;
  /** The first tick the watcher saw it live; NO_TICK when it never did. */
  liveSeen: number;
  /** The rider's count of hits taken (state.stats.hitsTaken) on the last tick the watcher saw it standing. */
  lastHits: number;
  /**
   * The first tick the watcher read the list and it stood there no more, and the rider's count of hits taken
   * on that tick; NO_TICK, and the count of its last sight, while it stands. The watcher reads between two
   * steps: a mark that turns live and lands on the rider in one step is spent in that step (the rider's
   * takeHits, `once`) and is never seen live; these three say it of such a mark (signs.ts, burstSeen).
   */
  leftTick: number;
  leftHits: number;
  /**
   * The tick the rider's safety after a hit runs to (state.rider.safetyUntil) on the last tick the watcher saw
   * it standing, and on the first read it stood there no more. A hit the Iron Bulwark turns into 0 is a landed
   * hit of 0 (the lead's rulings of Dec 10, 2026, 9:53 and 11:02 AM MT, rows O2717 and O2720): the mark is
   * spent and the clock of safety is started, and no hit is counted. The clock's rise says it (signs.ts, burstSeen).
   */
  lastSafe: number;
  leftSafe: number;
  /**
   * The first tick the watcher saw it not spent in a fight whose field was cleared (the warning past the
   * fight's own clearAt, or any stage after the warning), it having been laid at or before that clearing;
   * NO_TICK when it never did, and for a mark laid in the fight after the clearing. With it: the stage the
   * fight stood in on that tick, and the ticks from the clearing to that tick.
   */
  clearedSeen: number;
  clearedStage: string | null;
  clearedBy: number;
}

/** A raised solid (a barrier of the field) as the watcher first saw it. */
export interface SeenBarrier {
  id: number;
  owner: string;
  what: string | null;
  shape: unknown;
  /** The world's tick it was first seen on, the tick its life ends by its own word, and the last tick it was seen on. */
  tick: number;
  until: number;
  lastTick: number;
  /** The stage of the fight that stood when it was first seen; null with no fight. */
  stage: string | null;
  /** The ring of the fight that stood when it was first seen (its middle and its radius in L); null with none. */
  ring: { x: number; y: number; r: number } | null;
}

/** A neutral ground of a fight's signature (the contract's BossFight.grounds, FightGround) as the watcher saw it. */
export interface SeenGround {
  /** The fight's place in the level's list, and the ground's id among that fight's grounds. */
  fight: number;
  id: number;
  kind: string;
  shape: unknown;
  /** The ground's own word of its first and last tick, and the first and the last tick the watcher saw it on. */
  since: number;
  until: number;
  tick: number;
  lastTick: number;
  /** Its states in the order they were first seen, each with the tick; a ground that said none has none. */
  states: { state: string; tick: number }[];
  side: number | null;
}

/**
 * The plan's word for the role of the gold runner (game-plan/ENEMIES-behaviours.md l.486, "### Plunderer"), as
 * a body carries it in `role`, and the name of its hand's bag on the body (src/sim/enemies/plunderer.ts,
 * playOf). Words, no number of the game.
 */
export const RUNNER_ROLE = 'Plunderer';
const RUNNER_BAG = 'plunderer';
/** The line of the gold a killed runner leaves (src/sim/field/index.ts; BALANCE.md l.197, "a purse"). */
export const PURSE_LINE = 'purse';

/** A burst of a gold runner as the watcher first saw it stand in the body's bag. */
export interface SeenBurst {
  /** The first tick the watcher saw it (the hand starts it in the step before). */
  tick: number;
  /** The tick the Sprint ends and the tick the rest after it ends, as they last stood (a freeze shifts both). */
  until: number;
  restUntil: number;
  /** How far the rider stood from the body's middle on that tick, in L. */
  away: number;
}

/** A gold runner (the land's Plunderer) as the watcher followed it from its first tick to its last. */
export interface SeenRunner {
  id: number;
  body: DataId;
  tougher: boolean;
  hpClass: string;
  /** The world's tick and the wave clock's tick it was first seen on, and last. */
  tick: number;
  wave: number;
  lastTick: number;
  lastWave: number;
  /** The tick its hand first saw it in the view (the start of its escape clock), as it last stood; NO_TICK while it was not. */
  seenAt: number;
  /** Its health when last seen, of its most. */
  lastHp: number;
  maxHp: number;
  /** Where it last stood. */
  x: number;
  y: number;
  /** True once its one kick was spent. */
  kicked: boolean;
  bursts: SeenBurst[];
  /** The most runners that stood on the field at once while it lived, itself counted. */
  mostAtOnce: number;
  /** True while a fight stood (warning to the ring's fall) on its last tick. */
  lastInFight: boolean;
}

/** A purse of gold on the ground as the watcher first saw it. */
export interface SeenPurse {
  id: number;
  tick: number;
  gold: number;
  x: number;
  y: number;
}

/** A hand as the watcher first saw it open. */
export interface SeenHand {
  handNo: number;
  tick: number;
  /** The item of each card, in the hand's order; null for a fallback. */
  items: (DataId | null)[];
}

export interface Seen {
  bodies: SeenBody[];
  hazards: SeenHazard[];
  hands: SeenHand[];
  /** The raised solids, in the order they were first seen. */
  barriers: SeenBarrier[];
  /** The neutral grounds of the fights' signatures, in the order they were first seen. */
  grounds: SeenGround[];
  /** The gold runners, in the order they were first seen, and the purses of gold laid on the ground. */
  runners: SeenRunner[];
  purses: SeenPurse[];
  /** For each effect word: the most hazards of it standing at once (tell or live), and the tick. */
  mostAtOnce: Record<string, { count: number; tick: number }>;
  /** The gate ticks the watcher was asked on. */
  asked: number;
}

/** The ring of the fight that stands, as three plain numbers; null with no fight or no ring. */
function ringOf(state: State): { x: number; y: number; r: number } | null {
  const ring = state.boss?.ring ?? null;
  return ring === null ? null : { x: ring.x, y: ring.y, r: ring.r };
}

/**
 * A rider of the bed, watched: a reader of the state at every asking. The rider is the bed's fighter
 * (FightRider, who rides at the nearest body) unless another is handed in: the bed's kiter (EveryTickRider,
 * who turns away from the bodies that come near) draws the attacks a body keeps for a rider at a distance.
 */
export class Watcher implements BedRider {
  constructor(private readonly fighter: BedRider = new FightRider()) {}

  private readonly bodyIds = new Set<number>();
  private readonly hazardById = new Map<number, SeenHazard>();
  /** The marks that stood in the list at the last read, by their ids. */
  private stood = new Set<number>();
  private readonly handNos = new Set<number>();
  private readonly barrierById = new Map<number, SeenBarrier>();
  private readonly groundByKey = new Map<string, SeenGround>();
  private readonly runnerById = new Map<number, SeenRunner>();
  private readonly purseIds = new Set<number>();
  readonly seen: Seen = { bodies: [], hazards: [], hands: [], barriers: [], grounds: [], runners: [], purses: [], mostAtOnce: {}, asked: NONE };

  inputs(state: State): InputBody[] {
    this.read(state);
    return this.fighter.inputs(state);
  }

  private read(state: State): void {
    const seen = this.seen;
    seen.asked += ONE;
    const tick = state.clock.tick;
    const wave = state.clock.wave;
    const open = state.run.overlay;
    if (open !== null && open.kind === 'hand' && !this.handNos.has(open.handNo)) {
      this.handNos.add(open.handNo);
      seen.hands.push({ handNo: open.handNo, tick, items: open.cards.map((card) => card.item) });
    }
    for (const e of state.enemies) {
      if (this.bodyIds.has(e.id)) continue;
      this.bodyIds.add(e.id);
      const parent = e.parent === undefined ? undefined : state.enemies.find((p) => p.id === e.parent);
      seen.bodies.push({
        id: e.id, body: e.body, role: e.role, hpClass: e.hpClass, form: e.form, owner: e.owner, tougher: e.tougher === true,
        parentBody: parent?.body ?? null, tick, wave, maxHp: e.maxHp, radius: e.radius,
      });
    }
    // The gold runners, every tick they stand: the watcher reads the body and its hand's bag and makes neither.
    const runners = state.enemies.filter((e) => e.role === RUNNER_ROLE && !e.gone);
    for (const e of runners) {
      let was = this.runnerById.get(e.id);
      if (was === undefined) {
        was = {
          id: e.id, body: e.body, tougher: e.tougher === true, hpClass: e.hpClass, tick, wave, lastTick: tick, lastWave: wave,
          seenAt: NO_TICK, lastHp: e.hp, maxHp: e.maxHp, x: e.pos.x, y: e.pos.y, kicked: false, bursts: [], mostAtOnce: NONE, lastInFight: false,
        };
        this.runnerById.set(e.id, was);
        seen.runners.push(was);
      }
      was.lastTick = tick;
      was.lastWave = wave;
      was.lastHp = e.hp;
      was.x = e.pos.x;
      was.y = e.pos.y;
      was.lastInFight = state.boss !== null;
      was.mostAtOnce = Math.max(was.mostAtOnce, runners.length);
      const play = e.ai[RUNNER_BAG] as RunnerPlay | undefined;
      if (play === undefined) continue;
      was.seenAt = play.seenAt >= NONE ? play.seenAt : NO_TICK;
      was.kicked = play.kicked;
      const last = was.bursts[was.bursts.length - ONE];
      // A burst is a new one when its end lies past the rest of the last one seen: the hand starts none sooner
      // (plunderer.ts, gaitAt), and a freeze shifts a burst and its rest by the same tick (hold).
      if (play.burstUntil > tick && (last === undefined || play.burstUntil > last.restUntil)) {
        was.bursts.push({ tick, until: play.burstUntil, restUntil: play.restUntil, away: Math.hypot(e.pos.x - state.rider.pos.x, e.pos.y - state.rider.pos.y) });
      } else if (last !== undefined && play.restUntil >= last.restUntil && play.burstUntil <= last.restUntil) {
        last.until = play.burstUntil;
        last.restUntil = play.restUntil;
      }
    }
    for (const c of state.field.coins) {
      if (c.line !== PURSE_LINE || this.purseIds.has(c.id)) continue;
      this.purseIds.add(c.id);
      seen.purses.push({ id: c.id, tick, gold: c.gold, x: c.pos.x, y: c.pos.y });
    }
    for (const b of state.field.barriers ?? []) {
      let was = this.barrierById.get(b.id);
      if (was === undefined) {
        was = { id: b.id, owner: b.owner, what: b.what ?? null, shape: JSON.parse(JSON.stringify(b.shape)) as unknown, tick, until: b.until, lastTick: tick, stage: state.boss?.stage ?? null, ring: ringOf(state) };
        this.barrierById.set(b.id, was);
        seen.barriers.push(was);
      }
      was.lastTick = tick;
    }
    for (const g of state.boss?.grounds ?? []) {
      // A ground is one thing while its fight, its id and its first tick are the same: an id is given anew.
      const key = `${state.boss!.fight} ${g.id} ${g.since}`;
      let was = this.groundByKey.get(key);
      if (was === undefined) {
        was = { fight: state.boss!.fight, id: g.id, kind: g.kind, shape: JSON.parse(JSON.stringify(g.shape)) as unknown, since: g.since, until: g.until, tick, lastTick: tick, states: [], side: g.side ?? null };
        this.groundByKey.set(key, was);
        seen.grounds.push(was);
      }
      was.lastTick = tick;
      was.until = g.until;
      if (g.state !== undefined && !was.states.some((s) => s.state === g.state)) was.states.push({ state: g.state, tick });
    }
    const standing: Record<string, number> = {};
    const hits = state.stats.hitsTaken;
    const safe = state.rider.safetyUntil;
    const here = new Set<number>();
    for (const h of state.hazards) {
      here.add(h.id);
      const effect = h.effect ?? null;
      const key = effect ?? 'harm';
      if (h.phase !== 'spent') standing[key] = (standing[key] ?? NONE) + ONE;
      let was = this.hazardById.get(h.id);
      if (was === undefined) {
        const maker = state.enemies.find((e) => e.id === h.ownerId);
        was = {
          id: h.id, attack: h.attack, owner: h.owner, class: h.class, effect, share: h.share ?? null, phase: h.phase,
          makerBody: maker?.body ?? null, makerForm: maker?.form ?? null, makerRole: maker?.role ?? null, makerTougher: maker?.tougher === true,
          tick, wave, liveAt: h.liveAt, endAt: h.endAt, shape: JSON.parse(JSON.stringify(h.shape)) as unknown,
          inFight: state.boss !== null, lastTick: tick, lastPhase: h.phase, liveSeen: NO_TICK,
          lastHits: hits, leftTick: NO_TICK, leftHits: hits, lastSafe: safe, leftSafe: safe,
          clearedSeen: NO_TICK, clearedStage: null, clearedBy: NONE,
        };
        this.hazardById.set(h.id, was);
        seen.hazards.push(was);
      }
      was.lastTick = tick;
      was.lastPhase = h.phase;
      was.lastHits = hits;
      was.leftHits = hits;
      was.lastSafe = safe;
      was.leftSafe = safe;
      if (h.phase === 'live' && was.liveSeen === NO_TICK) was.liveSeen = tick;
      // The clearing is done on the first tick the clock stands on the fight's clearAt or past it (the
      // contract's BossFight.clearAt); the watcher reads before the step, so "past it" is the tick after.
      // Where the fight tells no clearAt it is counted back from the warning's end by the plan's two values
      // (the contract: "Absent = not told: the reader counts back as before"; src/sim/enemies/index.ts,
      // fieldClears, counts so).
      const fight = state.boss;
      if (fight !== null && h.phase !== 'spent' && was.clearedSeen === NO_TICK) {
        const clearAt = fight.clearAt ?? fight.warningUntil - WARNING + CLEARS_AT;
        // Only a mark laid at or before the clearing is one the clearing was to take: a mark laid in the
        // fight after it is the fight's own (a giant's snag at its completed Giant Hook,
        // game-plan/boss-cards/LA2-blackwood-weald.md l.190), and stands its own time (the enemies builder's
        // ask of 3:50 PM MT, Dec 9, 2026, before his cure of D1).
        if (tick > clearAt && was.tick <= clearAt) {
          was.clearedSeen = tick;
          was.clearedStage = fight.stage;
          was.clearedBy = tick - clearAt;
        }
      }
    }
    // The marks of the last read that stand in the list no more: the tick and the rider's hits of this read.
    for (const id of this.stood) {
      if (here.has(id)) continue;
      const was = this.hazardById.get(id);
      if (was === undefined || was.leftTick !== NO_TICK) continue;
      was.leftTick = tick;
      was.leftHits = hits;
      was.leftSafe = safe;
    }
    this.stood = here;
    for (const [key, count] of Object.entries(standing)) {
      const most = seen.mostAtOnce[key];
      if (most === undefined || count > most.count) seen.mostAtOnce[key] = { count, tick };
    }
  }
}

export interface LandRide {
  level: LevelData;
  run: BedRun;
  seen: Seen;
  cap: number;
}

/**
 * The start of a ride of a level of the land: the bed's, with the level's id, kept alive, at a view of 1,
 * and with the level's loan of a found weapon as the app lays it at Ride.
 */
export function startOf(level: LevelData): RunStart {
  return { ...start, level: level.id, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE, loan: loanAt(level.id, start.poolUnlocks) };
}

/**
 * The riders of the land's rides: the bed's fighter, the bed's kiter, and the bed's gatherer.
 * THE GATHERER (tests/sim/integration/bed.ts, EveryTickRider with `gathers`: the kiter who turns to the
 * nearest gem while no body stands within his look, and is the kiter again while one does; the lead's
 * ruling of Dec 6, 2026, 3:36 AM MT made him, and his en51 of Dec 10, 2026 let the riders' whole-level
 * rides ride him). He is named by a level's file where the kiter's ride is MEASURED not to come to the
 * fights its clauses ask (the file says the measure and its row); a body's attack for a rider at a distance
 * is drawn on his ride as on the kiter's, for he keeps off every body in his look. Nothing of him is tuned
 * here.
 */
export type LandRider = 'fighter' | 'kiter' | 'gatherer';

/** One whole ride of the level at a place of the land's list, watched; by the fighter unless another rider is named. */
export function landRide(place: number, rider: LandRider = 'fighter'): LandRide {
  const level = levelAt(place);
  const cap = CAP_LENGTHS * ticksOf(level.lengthS);
  const watcher = rider === 'fighter' ? new Watcher() : new Watcher(new EveryTickRider(SEED, rider === 'gatherer'));
  const run = bedRun(`the ${rider} on ${level.id}, seed ${SEED}, a view of 1, watched`, SEED, watcher, { start: startOf(level), capSteps: cap });
  return { level, run, seen: watcher.seen, cap };
}

/** The wave clock's ticks as seconds of the level: a unit, read from the data's step. */
export function waveS(ticks: number): number {
  return ticks / data.stepHz;
}
