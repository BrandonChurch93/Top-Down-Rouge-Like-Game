// THE FALL AND THE RISE, ON THE REAL LOOP (rule 24 (6), the rider and field's builder's own piece, out of
// rows; tests alone).
//
// Why: the prompt, the rise and its safety are held on a stage of stubs (./life.test.ts, ./rise.test.ts,
// ./death-moment.test.ts, ./seen-spent.test.ts), where the bodies, the marks and the loop's gate are the
// test's own. This file rides the first level on the real modules to a knight's real fall and holds the
// plan's lines of the fall and the rise against everything the ride tells and keeps: the step of the hit,
// every call of step() under the prompt, the rise itself (read around the rider's own answer, before the
// world moves again), and every step from the rise to the second fall.
//
// The plan, game-plan/GAME-PLAN-exact-rules.md:
//  - l.93, G1: "An unrevived final lethal hit goes to the death moment and Defeat. If a charge remains,
//    freeze instead and show Rise again or Fall, with the last live frame behind the prompt. Do not open a
//    waiting card before the decision. Back never chooses Fall. A first lethal hit with a remaining charge
//    does not settle a run or remove gold."
//  - l.95, G2: "Rise again spends a `revive_charges` use and restores `revive_health` of maximum. Rise where
//    the knight fell. Clear every enemy projectile in flight and all active tells or marks; existing pools
//    keep their remaining lives and are harmless to the rider during `revive_safety_s`. ... Push eligible
//    enemies within `revive_push_radius_l` by `revive_push_distance_l` ... Preserve their health, existing
//    helpers, any chests and queued hands, and the wave clock. A boss or lord ... takes the rest pose for
//    `revive_boss_rest_s` ... Resume safety and boss rest only with live simulation, after any pending cards
//    or touched chest. Fall or another lethal hit without a charge leads to Defeat."
//  - l.101, G5: "A revive does not terminally record anything."
//  - l.216, J10, "Revive during a tell": "Boss wind-up visible, shots in air, a live pool, a helper and one
//    revive; boss partly hurt | Take lethal hit and select Rise again | Clear tell and shots; pool remains
//    harmless during rider safety; heal to 50%, push nearby enemies and spend the charge. Boss keeps its HP
//    and phase, rests 2 s and starts the first attack in that phase's loop; helper stays."
//    And game-plan/ENEMIES-bosses.md l.196, of the same rise: "The fight continues."
//  - l.121, H2: a checkpoint "immediately after a ... revive prompt or choice".
//  - l.123, H3: an open decision has a "fresh input guard". The plan names no time of its own for the
//    prompt's; the rider uses the guard of a hand, `card_input_delay_s` (its pick, src/sim/rider/index.ts,
//    promptGuard; row O3164 of the keeper's list will set it anew, and with no row of the player given its
//    number is the data's as here).
//
// THE RIDES, each on both seeds of the bed, on the first level (the riser on the first level of every land
// too, clause (15)), the rider of tests/sound/arms.ts who rides at the nearest body and falls by it:
//  - `none`: a new save, no Revive owned: his first lethal hit is his last;
//  - `riser`: the Revive owned; at the prompt he answers Rise again, rides on, and falls a second time;
//  - `faller`: the Revive owned; at the prompt he answers Fall;
//  - `turner` (clauses (16) to (18)): the Revive owned and Rise again answered as the riser's, but the bed's
//    kiter (EveryTickRider) till the first tick a live hazard is on the field, a shot in flight or a pool, or
//    half the level is gone, and from then the rider at the nearest body. So he lives till the shooters and
//    the layers of pools are on the field and falls among them: on the bed's level and on every level of the
//    land after it, both seeds;
//  - `dueller` (clauses (19) to (23)): the Revive owned and Rise again answered as the riser's, but the bed's
//    kiter till the first tick a mark of the boss is on the field, and from then the rider at the nearest
//    body. So he lives to the level's first fight, rides in at the Giant's first attack, wounds it and falls
//    in its ring: on the bed's level, both seeds.
// Under the prompt the knights who own the Revive try the door first: both answers while the guard stands, then
// every input that is no answer of the prompt, one a call (Cancel, the page's Back, among them), and only
// then their answer.
// The watch reads the state before and after each step, the step's events and checkpoints, and, around the
// real rider's own taking of the answer, the state before the rise and after it. It writes nothing. The
// push and the boss's rest are the enemies' and the boss's own to carry out: what is held here is that the
// rise asks them, once, from where he fell, with the data's numbers.
//
// THE MARKS AT A FALL: on the first level no mark stands in its tell at either seed's fall (this knight
// falls by a touch, among touchers), so clause (9) there holds an empty field of marks. Clause (15) rides
// the riser on the first level of every land, both seeds, where a mark does stand in its tell at a fall,
// and is red if none does on any: it says so rather than hold nothing.
//
// THE SHOTS AND THE POOLS AT A FALL: the three knights above meet none (they fall by a touch before a
// shooter's shot is in the air), so clauses (9) and (15) hold "no shot flies, each pool stands with its end"
// over none. The turner does: clause (16) is red if on no ride of his a shot is in flight at his fall, or
// on none a pool lies; clause (17) follows each pool of a fall to its own end; clause (18) holds the safety
// on his rides, among them.
//
// THE FIGHT AT A FALL (J10): the dueller's two rides meet J10's givens on the real loop and clause (19) is
// red when they no longer do: he falls inside the first fight with the boss partly hurt and a mark of the
// boss on the field (in its tell on one seed, with helpers alive; a strike under way on the other).
// Clauses (20) to (23) hold J10's outcome there, read from the state and the events alone: the boss
// module's own bag is never read, so "the first attack in that phase's loop" is read as the attack of the
// fight's first mark. tests/sim/boss/rest.test.ts (its owner's) holds the rest on the boss's own words, the
// real rider and the real boss among stubs, the fall a stand-in's; here every module is the real one and
// the fall is the fight's own.
//
// NOT HELD HERE, and said so that no clause is read for more than it holds:
//  - a pool THAT CAN HURT, at a fall or inside the safety ("harmless to the rider during
//    `revive_safety_s`", and J10 of the same file, l.216): the pools the turner's rides meet are the waves'
//    own, and each carries an `effect` (a slow patch or a solid: src/sim/contract/types.ts, Hazard.effect),
//    so none of them ever lands a hit. Clause (18) holds "no hit lands inside the safety" among them and is
//    no proof that a hurting pool is turned away. ./rise.test.ts and ./life.test.ts hold that on their
//    stage. Whether a slow patch slows him inside the safety is held nowhere here;
//  - a chest or a queued hand at a fall: none waited at any of these falls. Clause (10) holds their counts
//    over none, and clause (12) the half "with nothing waiting the world goes on in that call" alone;
//    tests/sim/loop/gate.test.ts holds the order (the revive, then the touched chest, then the hands) on
//    its stage;
//  - how far each body is moved by the push (the enemies' own table; tests/sim/integration/
//    push-table-ride.test.ts); the Runner's clock; the gold of the Defeat (./../field/settle.test.ts and
//    its ride);
//  - of J10, in a fight: "shots in air, a live pool" (the dueller's falls meet a mark of the Giant and none
//    of a shooter; clauses (16) to (18) hold the shots and the pools among the waves); a boss with a role, a
//    lord and his phases (the Giant has one phase: clause (21) holds that the fight's phase and count are
//    unmoved, absent as they are); and a boss's own lying ground at a rise (caltrops, pools, clouds: rows
//    O3173 and O3182 of the keeper's list, with the boss's builders). A strike of the Giant that is under
//    way at the fall is `live` and not `once`, as a pool is: the boss's rest spends it, so the dueller's
//    rides are never read by the clauses of the pools.
//
// THE KNIGHT WHO WAITS, AND THE SLEEP OF ONE ASK OF (19), of Dec 15, 2026 (row O969 of the keeper's list;
// the lead's ruling pr365 of Dec 14, 11:26 PM MT; a cure of tests alone, no line of src turned). On the tree
// of the join three witnesses of this file were red (the file ridden whole there on Dec 14: 3 of 46): on
// no ride did the riser fall with a mark in its tell (15), the turner with a shot in flight (16), or the
// dueller under a tell of the boss (19). Each looks for a thing to have stood on the field at a fall, and
// a knight who rides at the nearest body falls on the tick the bodies give him.
//  - `none`, `riser`, `faller` and `turner` are each the knight told above UNTIL ONE MORE HIT WOULD FELL HIM
//    (WaitRider, above ride()). From then, while he has not risen, he is the bed's kiter while the witness
//    of his clause is not on the field (a mark in its tell; the turner's, a shot in flight) and rides at
//    the nearest body while it is. When he has waited his most, under an overlay and after his rise he is
//    the knight told above again. A rider's reckoning and no rule: he reads the state and answers through
//    inputs alone. The three who share a fall are wrapped alike, so clause (1) asks what it asked. No line
//    of a clause is turned for him. MEASURED before he was laid in (the builder's probe P3 of Dec 14, on a
//    tree whose src/sim is the join's): a mark in its tell at the riser's fall on 11 of 16 rides; at the
//    turner's a shot in flight on 8 of 22 and a pool on 5 of 22.
//  - (19) SLEEPS IN ONE ASK. The line that looked for a ride of the dueller that falls under a tell of the
//    boss is out: four reckonings of the dueller were measured on the bed's two seeds, eight rides, and
//    none comes to such a fall. The dueller rides as he did, and what is told above of his falls ("in its
//    tell on one seed") is the history of the tree it was written on. Every ask that stood behind that
//    line stands, letter for letter, over every ride of the dueller that comes to a fall: (20) asks that
//    after the rise no mark of the boss stands and none is in its tell. So J10's "Clear tell" is asked
//    of a tell of the boss on the day a ride of the dueller falls under one, and of none till then: THAT
//    is what wakes it, and the line can come back on that day. Till then it is held on no ride that a tell
//    of a boss at a fall is gone after the rise: row O4176 of the keeper's list, a watch owed.
//
// No number of the game is typed here: the charge, the share of his most, the safety, the radius, the
// distance, the rest and the guard are read from the data.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { buildModules, createSim, levelId, ticksOf } from '../../../src/sim/index';
import type { Checkpoint, InputBody, LevelId, Modules, RunStart, SimEvent, State } from '../../../src/sim/index';
import { AtRider } from '../../sound/arms';
import { BED_SEEDS, EveryTickRider, data, realModules, start } from '../integration/bed';
import { LEVEL_LIMIT_MS } from './ride-limit';

vi.setConfig({ testTimeout: LEVEL_LIMIT_MS });

const NONE = 0;
const ONCE = 1;
/** The most faults one clause prints. */
const SHOWN = 5;

const CHARGES = settingNumber('revive_charges');
const SHARE = settingNumber('revive_health');
const SAFE = ticksOf(settingNumber('revive_safety_s'));
const PUSH_RADIUS = settingNumber('revive_push_radius_l');
const PUSH_DISTANCE = settingNumber('revive_push_distance_l');
const BOSS_REST_S = settingNumber('revive_boss_rest_s');
/** The prompt's guard, in calls of step(): the guard of a hand (the rider's pick; the header says where). */
const GUARD = ticksOf(settingNumber('card_input_delay_s'));

type Who = 'none' | 'riser' | 'faller' | 'turner' | 'dueller';
const WHO: readonly Who[] = ['none', 'riser', 'faller'];
const OWNERS: readonly Who[] = ['riser', 'faller'];

/** The two answers of the prompt. */
const RISE: InputBody = { type: 'prompt', prompt: 'revive', rise: true };
const FALL: InputBody = { type: 'prompt', prompt: 'revive', rise: false };
/** Every input the rules take under an overlay that is no answer of the revive prompt: Cancel (the page's Back) first. */
const NO_ANSWERS: readonly InputBody[] = [
  { type: 'cancel' },
  { type: 'confirm' },
  { type: 'skip' },
  { type: 'reroll' },
  { type: 'pick', position: NONE },
  { type: 'hold', position: NONE },
  { type: 'banish', position: NONE },
  { type: 'prompt', prompt: 'chestCollect' },
  { type: 'prompt', prompt: 'chestChoice', choice: null },
  { type: 'prompt', prompt: 'chestRedraw' },
];

/** What the watch reads of a state. */
interface Seen {
  tick: number;
  wave: number;
  gate: number;
  hp: number;
  maxHp: number;
  left: number;
  rises: number;
  at: { x: number; y: number };
  safetyUntil: number;
  reviveSafetyUntil: number;
  collected: number;
  overlay: string | null;
  end: string | null;
  /** Every body of the list: its id, its health, whether it is gone, whose it is. */
  bodies: string[];
  chests: number;
  touched: number;
  queued: number;
  /** The marks in their tell, the live ones a first hit spends (a shot in flight), and the pools with their ends. */
  tells: number[];
  shots: number[];
  pools: string[];
  /** The fight, with its boss's body; null where no fight is, or its boss does not stand. */
  fight: FightSeen | null;
  /** The helpers alive: the id and the health of each. */
  helpers: string[];
  /** The marks of the boss that are not spent. */
  bossMarks: Mark[];
}

/** What the watch reads of a fight: what a rise must not move. An opening is no part of it (the rest closes one). */
interface FightSeen { fight: number; card: string; stage: string; phase: number | null; phases: number | null; body: number; hp: number; maxHp: number }
interface Mark { id: number; attack: string; phase: string }

function fightOf(state: State): FightSeen | null {
  const f = state.boss;
  const body = f === null ? undefined : state.enemies.find((e) => e.id === f.enemyId && !e.gone);
  if (f === null || body === undefined) return null;
  return { fight: f.fight, card: f.card, stage: f.stage, phase: f.phase ?? null, phases: f.phases ?? null, body: body.id, hp: body.hp, maxHp: body.maxHp };
}

const bossMarksOf = (state: State): Mark[] => state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent').map((h) => ({ id: h.id, attack: h.attack, phase: h.phase }));

function read(state: State): Seen {
  const r = state.rider;
  return {
    tick: state.clock.tick, wave: state.clock.wave, gate: state.run.gateTick, hp: r.hp, maxHp: r.maxHp, left: r.reviveLeft, rises: state.stats.rises,
    at: { x: r.pos.x, y: r.pos.y }, safetyUntil: r.safetyUntil, reviveSafetyUntil: r.reviveSafetyUntil, collected: state.gold.collected,
    overlay: state.run.overlay === null ? null : state.run.overlay.kind, end: state.run.end === null ? null : state.run.end.route,
    bodies: state.enemies.map((e) => `${e.id}: ${e.hp}${e.gone ? ' gone' : ''}${e.owner === undefined ? '' : ` of ${String(e.owner)}`}`),
    chests: state.field.chests.length, touched: state.field.touchedChests.length, queued: state.xp.handQueue.length,
    tells: state.hazards.filter((h) => h.phase === 'tell').map((h) => h.id),
    shots: state.hazards.filter((h) => h.phase === 'live' && h.once).map((h) => h.id),
    pools: state.hazards.filter((h) => h.phase === 'live' && !h.once).map((h) => `${h.id} till ${h.endAt}`),
    fight: fightOf(state),
    helpers: state.enemies.filter((e) => e.form === 'helper' && !e.gone).map((e) => `${e.id}: ${e.hp}`),
    bossMarks: bossMarksOf(state),
  };
}

/** The whole state as text, the gate's own clock and the record of checkpoints aside: what a frozen world must keep. */
const frame = (state: State): string => JSON.stringify({ ...state, log: null, run: { ...state.run, gateTick: NONE } });

/** One call of step() told by the watch. */
interface Step {
  /** The gate's clock before the call (the stamp of its inputs) and the world's after it. */
  gate: number;
  tick: number;
  worldTick: boolean;
  sent: InputBody[];
  hp0: number;
  hp1: number;
  hits: Extract<SimEvent, { type: 'riderHit' }>[];
  events: string[];
  whys: string[];
  overlay0: string | null;
  overlay1: string | null;
  inputFrom: number | null;
  end: string | null;
  /** Whether the call left the state as it found it, the gate's clock aside. Read under the prompt alone. */
  still: boolean | null;
  /** The pools on the field after the call, as the watch reads them (Seen.pools). */
  pools: string[];
  /** The marks of the boss on the field after the call (Seen.bossMarks). */
  bossMarks: Mark[];
}

interface Asked { gate: number; tick: number; from: { x: number; y: number }; radius: number; distance: number }

interface RiseRide {
  steps: Step[];
  /** The rider's own taking of an answer that closed the prompt with no end: the state before and after. */
  rises: { before: Seen; after: Seen }[];
  pushes: Asked[];
  rests: { gate: number; seconds: number }[];
  last: Seen;
}

const whysOf = (checkpoints: readonly Checkpoint[]): string[] => checkpoints.map((c) => c.why);

/** The real modules, three calls of them watched: nothing of what they do is changed. */
function watched(out: RiseRide): Modules {
  const real = buildModules();
  return {
    ...real,
    rider: {
      ...real.rider,
      overlayInput(state, ctx, input) {
        const before = read(state);
        real.rider.overlayInput(state, ctx, input);
        if (before.overlay === 'revive' && state.run.overlay === null && state.run.end === null) out.rises.push({ before, after: read(state) });
      },
    },
    enemies: {
      ...real.enemies,
      push(state, ctx, from, radius, distance) {
        out.pushes.push({ gate: state.run.gateTick, tick: state.clock.tick, from: { x: from.x, y: from.y }, radius, distance });
        real.enemies.push?.(state, ctx, from, radius, distance);
      },
    },
    boss: {
      ...real.boss,
      rest(state, ctx, seconds) {
        out.rests.push({ gate: state.run.gateTick, seconds });
        real.boss.rest?.(state, ctx, seconds);
      },
    },
  };
}

/** What a knight who owns the Revive sends under its prompt: the door tried first, then his answer. */
function underPrompt(state: State, who: Who, tried: { n: number }): InputBody[] {
  const overlay = state.run.overlay!;
  // While the guard stands: both answers, turn by turn.
  if (state.run.gateTick < overlay.inputFrom) return [(overlay.inputFrom - state.run.gateTick) % (ONCE + ONCE) === NONE ? RISE : FALL];
  const other = NO_ANSWERS[tried.n];
  tried.n += ONCE;
  if (other !== undefined) return [other];
  return [who === 'faller' ? FALL : RISE];
}

/**
 * THE KNIGHT WHO LIVES TILL A SHOT FLIES OR A POOL LIES: the bed's kiter (EveryTickRider, the same seed)
 * until the first tick a live hazard is on the field or half the level is gone, and from then the knight
 * who rides at the nearest body (AtRider). A rider's reckoning and no rule: he reads the state and answers
 * through inputs alone. He turns once and under no overlay.
 */
class TurnRider {
  private readonly kiter: EveryTickRider;
  private readonly at: AtRider;
  private turned = false;

  constructor(seed: number, private readonly length: number) {
    this.kiter = new EveryTickRider(seed);
    this.at = new AtRider(seed);
  }

  inputs(state: State): InputBody[] {
    if (!this.turned && state.run.overlay === null) {
      this.turned = state.hazards.some((h) => h.phase === 'live') || state.clock.wave + state.clock.wave >= this.length;
    }
    return this.turned ? this.at.inputs(state) : this.kiter.inputs(state);
  }
}

/**
 * THE KNIGHT WHO LIVES TO THE FIGHT: the bed's kiter (EveryTickRider, the same seed) until the first tick a
 * mark of the boss is on the field, and from then the knight who rides at the nearest body (AtRider). A
 * rider's reckoning and no rule, as the turner's: he turns once and under no overlay.
 */
class DuelRider {
  private readonly kiter: EveryTickRider;
  private readonly at: AtRider;
  private turned = false;

  constructor(seed: number) {
    this.kiter = new EveryTickRider(seed);
    this.at = new AtRider(seed);
  }

  inputs(state: State): InputBody[] {
    if (!this.turned && state.run.overlay === null) this.turned = state.hazards.some((h) => h.owner === 'boss' && h.phase !== 'spent');
    return this.turned ? this.at.inputs(state) : this.kiter.inputs(state);
  }
}

/**
 * The most world ticks he waits for his witness, the turner and the others: numbers of the rider and none
 * of the game, there so that a ride ends (row O969; as probe P3 rode them).
 */
const WAIT_TURNER = 1800;
const WAIT_OTHERS = 6000;

/**
 * THE KNIGHT WHO WAITS (row O969; a rider's reckoning and no rule: he reads the state and answers through
 * inputs alone). He is the knight of his clause (`own`: the AtRider of `none`, `riser` and `faller`, or the
 * TurnRider) until ONE MORE HIT WOULD FELL HIM: his health is no more than the most a hit has taken of him.
 * From then, while he has not risen: the bed's kiter while the witness of his clause is NOT on the field
 * (a mark in its tell; the turner's: a live mark a first hit spends, the watch's `shots`), and the knight
 * who rides at the nearest body while it IS. When he has waited his most he gives up and is his own knight
 * again. Under an overlay and after his rise he is his own knight.
 */
class WaitRider {
  private readonly kiter: EveryTickRider;
  private readonly at: AtRider;
  private hp: number | null = null;
  private worst = NONE;
  private waitFrom: number | null = null;
  private gaveUp = false;

  constructor(private readonly own: { inputs(state: State): InputBody[] }, seed: number, private readonly who: Who) {
    this.kiter = new EveryTickRider(seed);
    this.at = new AtRider(seed);
  }

  inputs(state: State): InputBody[] {
    if (state.run.overlay !== null) return this.own.inputs(state);
    const hp = state.rider.hp;
    if (this.hp !== null && this.hp - hp > this.worst) this.worst = this.hp - hp;
    this.hp = hp;
    if (state.stats.rises > NONE || this.gaveUp) return this.own.inputs(state);
    if (!(this.worst > NONE && hp <= this.worst)) return this.own.inputs(state);
    const tick = state.clock.tick;
    if (this.waitFrom === null) this.waitFrom = tick;
    if (tick - this.waitFrom > (this.who === 'turner' ? WAIT_TURNER : WAIT_OTHERS)) {
      this.gaveUp = true;
      return this.own.inputs(state);
    }
    const there = this.who === 'turner' ? state.hazards.some((h) => h.phase === 'live' && h.once) : state.hazards.some((h) => h.phase === 'tell');
    return there ? this.at.inputs(state) : this.kiter.inputs(state);
  }
}

function ride(who: Who, seed: number, id: LevelId): RiseRide {
  // A level after the bed's own is ridden by a save that has ridden before (tests/sim/integration/level-ride.ts).
  const on: RunStart = id === start.level ? start : { ...start, level: id, firstRun: false };
  const begun: RunStart = who === 'none' ? on : { ...on, purchases: { ...on.purchases, revive: true } };
  const out: RiseRide = { steps: [], rises: [], pushes: [], rests: [], last: undefined as unknown as Seen };
  const sim = createSim(begun, seed, 'computer', watched(out));
  const length = ticksOf(data.level(id).lengthS);
  const own = who === 'turner' ? new TurnRider(seed, length) : who === 'dueller' ? new DuelRider(seed) : new AtRider(seed);
  // Row O969: the dueller rides as he did; every other knight is his own until one more hit would fell him.
  const rider = who === 'dueller' ? own : new WaitRider(own, seed, who);
  const tried = { n: NONE };
  // A ride ends with its run (or at one of its two stops below); the cap is the bed's own, twice the level's
  // length, and is never met by a run that ends.
  const cap = length + length;
  for (let n = NONE; n < cap && sim.state.run.end === null; n++) {
    const before = sim.state;
    const prompt = before.run.overlay !== null && before.run.overlay.kind === 'revive';
    const gate = before.run.gateTick;
    const hp0 = before.rider.hp;
    const overlay0 = before.run.overlay === null ? null : before.run.overlay.kind;
    const frame0 = prompt ? frame(before) : null;
    const sent = prompt ? underPrompt(before, who, tried) : rider.inputs(before);
    const report = sim.step(sent);
    const state = sim.state;
    out.steps.push({
      gate, tick: state.clock.tick, worldTick: report.worldTick, sent, hp0, hp1: state.rider.hp,
      hits: report.events.filter((e): e is Extract<SimEvent, { type: 'riderHit' }> => e.type === 'riderHit'),
      events: report.events.map((e) => e.type), whys: whysOf(report.checkpoints),
      overlay0, overlay1: state.run.overlay === null ? null : state.run.overlay.kind,
      inputFrom: state.run.overlay === null ? null : state.run.overlay.inputFrom,
      end: state.run.end === null ? null : state.run.end.route,
      still: frame0 === null ? null : frame(state) === frame0,
      pools: state.hazards.filter((h) => h.phase === 'live' && !h.once).map((h) => `${h.id} till ${h.endAt}`),
      bossMarks: bossMarksOf(state),
    });
    // THE RIDE'S TWO STOPS, which a right game never meets: a knight at no health whom the world rides on
    // without (no prompt and no end), and a rise beyond the data's charges. Under such a fault the ride
    // would go to its cap, twice the level's length, and the file would end by its time and not by a clause.
    if (state.rider.hp <= NONE && state.run.overlay === null && state.run.end === null) break;
    if (out.rises.length > CHARGES) break;
  }
  out.last = read(sim.state);
  return out;
}

/** Each ride is ridden once, by the first clause that asks for it. */
const ridden = new Map<string, RiseRide>();
function rideOf(who: Who, seed: number, id: LevelId = start.level): RiseRide {
  const key = `${who} ${seed} ${id}`;
  let got = ridden.get(key);
  if (got === undefined) {
    got = ride(who, seed, id);
    ridden.set(key, got);
  }
  return got;
}

const shown = (faults: readonly string[]): string => `${faults.length} such; the first: ${faults.slice(NONE, SHOWN).join('; ')}`;
const count = (list: readonly string[], what: string): number => list.filter((x) => x === what).length;
const same = (a: InputBody, b: InputBody): boolean => JSON.stringify(a) === JSON.stringify(b);

/** The steps on which his health came to nothing: his falls, in order. */
const fallsOf = (r: RiseRide): Step[] => r.steps.filter((s) => s.hp0 > NONE && s.hp1 <= NONE);
/** The calls of step() that began under the prompt. */
const promptOf = (r: RiseRide): Step[] => r.steps.filter((s) => s.overlay0 === 'revive');
/** The steps after the call that took the rise's answer, that call's own world tick among them. */
function afterRise(r: RiseRide): Step[] {
  const under = promptOf(r);
  const answer = under[under.length - ONCE]!;
  return r.steps.slice(r.steps.indexOf(answer));
}

describe('the fall and the rise on the real loop (GAME-PLAN-exact-rules.md l.93, G1; l.95, G2)', () => {
  it('the rider, the field, the bodies, the boss and the weapons of the rides are the real ones, and the data gives a charge, a share of his most, a safety and a guard', () => {
    expect(realModules()).toEqual(expect.arrayContaining(['rider', 'field', 'enemies', 'boss', 'weapons']));
    expect(CHARGES).toBeGreaterThan(NONE);
    expect(SHARE).toBeGreaterThan(NONE);
    expect(SHARE).toBeLessThanOrEqual(ONCE);
    expect(SAFE).toBeGreaterThan(NONE);
    expect(GUARD).toBeGreaterThan(NONE);
    expect(start.purchases.revive, 'the bed\'s start owns the Revive: the knight `none` is none').toBe(false);
  });

  describe.each(BED_SEEDS.map((seed) => ({ seed })))('seed $seed', ({ seed }) => {
    it('(1) every knight falls by a hit told on the step of his fall; the charge changes nothing before it: the three fall on the same tick, by the same hit', () => {
      const first = WHO.map((who) => fallsOf(rideOf(who, seed))[NONE]);
      for (const fall of first) {
        expect(fall, 'a knight never fell: nothing is held').toBeDefined();
        expect(fall!.hits.length, 'he fell with no hit told').toBe(ONCE);
        expect(fall!.hp1).toBe(NONE);
        expect(fall!.worldTick).toBe(true);
      }
      const told = first.map((fall) => ({ tick: fall!.tick, gate: fall!.gate, hp0: fall!.hp0, hit: fall!.hits[NONE] }));
      expect(told[WHO.indexOf('riser')]).toEqual(told[WHO.indexOf('none')]);
      expect(told[WHO.indexOf('faller')]).toEqual(told[WHO.indexOf('none')]);
    });

    it('(2) G1, "An unrevived final lethal hit goes to the death moment and Defeat": with no charge his first fall ends the run on its own step, and no prompt is ever shown', () => {
      const r = rideOf('none', seed);
      const falls = fallsOf(r);
      expect(falls.length).toBe(ONCE);
      const fall = falls[NONE]!;
      expect(r.steps[r.steps.length - ONCE]).toBe(fall);
      expect(fall.end).toBe('death');
      expect(fall.overlay1).toBe(null);
      expect(count(fall.events, 'runEnded')).toBe(ONCE);
      expect(r.steps.flatMap((s) => s.events).filter((e) => e === 'revivePrompt' || e === 'revived')).toEqual([]);
      expect(promptOf(r)).toEqual([]);
      expect(r.last.left).toBe(NONE);
      expect(r.last.rises).toBe(NONE);
    });

    it.each(OWNERS)('(3) %s: G1, "If a charge remains, freeze instead and show Rise again or Fall": the step of the hit shows the prompt, once, ends nothing, and is checkpointed (H2)', (who) => {
      const r = rideOf(who, seed);
      const fall = fallsOf(r)[NONE]!;
      expect(fall.overlay0).toBe(null);
      expect(fall.overlay1).toBe('revive');
      expect(fall.end).toBe(null);
      expect(count(fall.events, 'revivePrompt')).toBe(ONCE);
      expect(count(fall.events, 'runEnded')).toBe(NONE);
      expect(fall.whys).toContain('revivePrompt');
      expect(fall.whys).not.toContain('end');
      // The prompt is shown once in the ride: the charge is one.
      expect(count(r.steps.flatMap((s) => s.events), 'revivePrompt')).toBe(CHARGES);
    });

    it.each(OWNERS)('(4) %s: G1, "with the last live frame behind the prompt ... does not settle a run or remove gold": no call under the prompt runs the world, tells a thing or moves the state, till the call of his answer', (who) => {
      const r = rideOf(who, seed);
      const under = promptOf(r);
      expect(under.length).toBeGreaterThan(ONCE);
      const waiting = under.slice(NONE, under.length - ONCE);
      const faults: string[] = [];
      for (const s of waiting) {
        const name = `the call at gate tick ${s.gate}, sent ${JSON.stringify(s.sent)}`;
        if (s.worldTick) faults.push(`${name}: a world tick ran`);
        if (s.still !== true) faults.push(`${name}: the state moved`);
        if (s.events.length > NONE) faults.push(`${name}: told ${s.events.join(', ')}`);
        if (s.whys.length > NONE) faults.push(`${name}: checkpointed ${s.whys.join(', ')}`);
        if (s.overlay1 !== 'revive' || s.end !== null) faults.push(`${name}: the prompt is ${s.overlay1 ?? 'gone'}, the run ${s.end ?? 'goes on'}`);
      }
      expect(faults, shown(faults)).toEqual([]);
    });

    it.each(OWNERS)('(5) %s: H3, a fresh input guard: Rise again and Fall are both refused while the guard stands, and the guard is the data\'s, counted in calls from the call of the hit', (who) => {
      const r = rideOf(who, seed);
      const fall = fallsOf(r)[NONE]!;
      expect(fall.inputFrom).toBe(fall.gate + GUARD);
      const guarded = promptOf(r).filter((s) => s.gate < fall.inputFrom!);
      expect(guarded.filter((s) => same(s.sent[NONE]!, RISE)).length, 'no Rise again was tried under the guard').toBeGreaterThan(NONE);
      expect(guarded.filter((s) => same(s.sent[NONE]!, FALL)).length, 'no Fall was tried under the guard').toBeGreaterThan(NONE);
      // What became of them is clause (4)'s: each left the prompt standing and the state as it was.
      expect(guarded.every((s) => s.overlay1 === 'revive' && s.end === null && s.still === true)).toBe(true);
    });

    it.each(OWNERS)('(6) %s: G1, "Back never chooses Fall": after the guard, Cancel and every other input that is no answer of the prompt chooses nothing; the first answer after them is taken on its own call', (who) => {
      const r = rideOf(who, seed);
      const fall = fallsOf(r)[NONE]!;
      const open = promptOf(r).filter((s) => s.gate >= fall.inputFrom!);
      const others = open.slice(NONE, open.length - ONCE);
      expect(others.map((s) => s.sent)).toEqual(NO_ANSWERS.map((input) => [input]));
      expect(others.every((s) => s.overlay1 === 'revive' && s.end === null && s.still === true && !s.worldTick)).toBe(true);
      const answer = open[open.length - ONCE]!;
      expect(answer.sent).toEqual([who === 'riser' ? RISE : FALL]);
      expect(answer.overlay1).not.toBe('revive');
      expect(answer.whys).toContain('reviveChoice');
    });

    it('(7) faller: G2, "Fall ... leads to Defeat": the run ends on the call of his Fall, by death, with no world tick, no rise and the charge unspent', () => {
      const r = rideOf('faller', seed);
      const under = promptOf(r);
      const answer = under[under.length - ONCE]!;
      const fall = fallsOf(r)[NONE]!;
      expect(r.steps[r.steps.length - ONCE]).toBe(answer);
      expect(answer.end).toBe('death');
      expect(answer.worldTick).toBe(false);
      expect(answer.tick).toBe(fall.tick);
      expect(count(answer.events, 'runEnded')).toBe(ONCE);
      expect(count(answer.events, 'revived')).toBe(NONE);
      expect(r.rises).toEqual([]);
      expect(r.pushes.filter((p) => p.gate === answer.gate)).toEqual([]);
      expect(r.last.rises).toBe(NONE);
      expect(r.last.left).toBe(CHARGES);
      expect(r.last.hp).toBe(NONE);
    });

    it('(8) riser: G2, "Rise again spends a revive_charges use and restores revive_health of maximum. Rise where the knight fell"; the rise is told once, by its source, and checkpointed (H2)', () => {
      const r = rideOf('riser', seed);
      expect(r.rises.length).toBe(ONCE);
      const { before, after } = r.rises[NONE]!;
      expect(before.hp).toBe(NONE);
      expect(before.left).toBe(CHARGES);
      expect(after.left).toBe(CHARGES - ONCE);
      expect(before.rises).toBe(NONE);
      expect(after.rises).toBe(ONCE);
      expect(after.hp).toBe(after.maxHp * SHARE);
      expect(after.maxHp).toBe(before.maxHp);
      expect(after.at).toEqual(before.at);
      const answer = afterRise(r)[NONE]!;
      expect(count(answer.events, 'revived')).toBe(ONCE);
      expect(count(r.steps.flatMap((s) => s.events), 'revived')).toBe(ONCE);
      expect(answer.whys).toContain('reviveChoice');
      expect(answer.end).toBe(null);
    });

    it('(9) riser: G2, "Clear every enemy projectile in flight and all active tells or marks; existing pools keep their remaining lives": after the rise no mark stands in its tell and no shot flies; each pool stands with its end', () => {
      const { before, after } = rideOf('riser', seed).rises[NONE]!;
      expect(after.tells).toEqual([]);
      expect(after.shots).toEqual([]);
      expect(after.pools).toEqual(before.pools);
    });

    it('(10) riser: G2, "Preserve their health, existing helpers, any chests and queued hands, and the wave clock": the rise moves no body\'s health, takes none from the list, no chest, no queued hand, no tick of either clock and no gold', () => {
      const { before, after } = rideOf('riser', seed).rises[NONE]!;
      expect(after.bodies).toEqual(before.bodies);
      expect(before.bodies.length, 'no body stood on the field at his fall').toBeGreaterThan(NONE);
      expect(after.chests).toBe(before.chests);
      expect(after.touched).toBe(before.touched);
      expect(after.queued).toBe(before.queued);
      expect(after.wave).toBe(before.wave);
      expect(after.tick).toBe(before.tick);
      expect(after.collected).toBe(before.collected);
    });

    it('(11) riser: G2, the push and the rest are asked by the rise, once each, from where he fell, with the data\'s radius, distance and seconds; no other call of the prompt asks them', () => {
      const r = rideOf('riser', seed);
      const { before } = r.rises[NONE]!;
      const under = promptOf(r);
      const gates = new Set(under.map((s) => s.gate));
      const answer = under[under.length - ONCE]!;
      const atPrompt = r.pushes.filter((p) => gates.has(p.gate) && p.tick === before.tick && p.radius === PUSH_RADIUS && p.distance === PUSH_DISTANCE);
      expect(atPrompt).toEqual([{ gate: answer.gate, tick: before.tick, from: before.at, radius: PUSH_RADIUS, distance: PUSH_DISTANCE }]);
      expect(r.rests.filter((x) => gates.has(x.gate))).toEqual([{ gate: answer.gate, seconds: BOSS_REST_S }]);
    });

    it('(12) riser: G1, "Do not open a waiting card before the decision"; G2, "after any pending cards or touched chest": what waited at his fall opens on the call of his answer and not before, and with nothing waiting the world goes on in that call', () => {
      const r = rideOf('riser', seed);
      const { before } = r.rises[NONE]!;
      const answer = afterRise(r)[NONE]!;
      const waited = before.queued > NONE || before.touched > NONE;
      expect(answer.overlay1 !== null).toBe(waited);
      expect(answer.worldTick).toBe(!waited);
      // Before the answer the prompt alone stood: clause (4).
      expect(promptOf(r).every((s) => s.overlay0 === 'revive')).toBe(true);
    });

    it('(13) riser: G2, "harmless to the rider during revive_safety_s ... Resume safety ... only with live simulation": on no world tick sooner than revive_safety_s after the tick of the rise does a hit land or his health fall, and the aura\'s end is told once, on the tick the safety ends', () => {
      const r = rideOf('riser', seed);
      const { after } = r.rises[NONE]!;
      // The world's clock stood under the prompt: the safety is counted from the tick he fell on, in world ticks.
      const until = after.tick + SAFE;
      expect(after.safetyUntil).toBeGreaterThanOrEqual(until);
      expect(after.reviveSafetyUntil).toBe(until);
      const lived = afterRise(r).filter((s) => s.worldTick);
      expect(lived[lived.length - ONCE]!.tick, 'the ride after the rise is shorter than the safety: nothing is held').toBeGreaterThan(until);
      const faults: string[] = [];
      for (const s of lived) {
        if (s.tick < until && (s.hits.length > NONE || s.hp1 < s.hp0)) faults.push(`world tick ${s.tick}, ${until - s.tick} before the safety's end: ${s.hits.length} hit(s), ${s.hp0} to ${s.hp1}`);
      }
      expect(faults, shown(faults)).toEqual([]);
      expect(lived.filter((s) => s.events.includes('auraEnded')).map((s) => s.tick)).toEqual([until]);
    });

    it('(14) riser: G2, "another lethal hit without a charge leads to Defeat"; G5, "A revive does not terminally record anything": his second fall ends the run by death on its own step with no prompt, and nothing ended before it', () => {
      const r = rideOf('riser', seed);
      const falls = fallsOf(r);
      expect(falls.length).toBe(CHARGES + ONCE);
      const second = falls[falls.length - ONCE]!;
      expect(r.steps[r.steps.length - ONCE]).toBe(second);
      expect(second.hits.length).toBe(ONCE);
      expect(second.end).toBe('death');
      expect(second.overlay1).toBe(null);
      expect(count(second.events, 'revivePrompt')).toBe(NONE);
      expect(count(second.events, 'runEnded')).toBe(ONCE);
      expect(r.steps.filter((s) => s.end !== null || s.whys.includes('end') || s.events.includes('runEnded'))).toEqual([second]);
      expect(r.last.left).toBe(NONE);
      expect(r.last.rises).toBe(ONCE);
      // He lived on: his second fall is later on the world's clock than the first, by more than the safety.
      expect(second.tick - falls[NONE]!.tick).toBeGreaterThan(SAFE);
    });
  });

  it('(15) riser, the first level of every land, both seeds: G2, "Clear every enemy projectile in flight and all active tells or marks": on one ride at least a mark stood in its tell at his fall; on every ride none stands after the rise, no shot flies and each pool stands with its end', () => {
    const met: string[] = [];
    const faults: string[] = [];
    for (const land of data.tables.levels) {
      const id = levelId({ land: land.number, level: land.levels[NONE]!.level });
      for (const seed of BED_SEEDS) {
        const name = `${id}, seed ${seed}`;
        const r = rideOf('riser', seed, id);
        if (r.rises.length !== ONCE) {
          faults.push(`${name}: he rose ${r.rises.length} times`);
          continue;
        }
        const { before, after } = r.rises[NONE]!;
        if (before.tells.length > NONE) met.push(name);
        if (after.tells.length > NONE) faults.push(`${name}: of ${before.tells.length} mark(s) in their tell at his fall ${after.tells.length} stand after the rise`);
        if (after.shots.length > NONE) faults.push(`${name}: of ${before.shots.length} shot(s) in flight at his fall ${after.shots.length} fly after the rise`);
        if (JSON.stringify(after.pools) !== JSON.stringify(before.pools)) faults.push(`${name}: the pools were ${before.pools.join(', ')} and are ${after.pools.join(', ')}`);
      }
    }
    expect(met.length, 'no knight fell with a mark in its tell: the clause holds nothing').toBeGreaterThan(NONE);
    expect(faults, shown(faults)).toEqual([]);
  });

  /**
   * The turner's rides: the bed's own level and every level of the land after it, both seeds.
   * PICK (game-plan/GAME-PLAN-exact-rules.md l.95, G2, names no level): these levels, because on them his
   * rides meet both a shot in flight and a pool at a fall (the builder's probes of Dec 12, 2026, STATED in
   * work/reports/rider_field_builder.md; clause (16) is red when they no longer do). To undo: other levels
   * here.
   */
  function turnerRides(): { name: string; r: RiseRide }[] {
    const lands = data.tables.levels;
    const after = lands[lands.findIndex((land) => land.levels.some((row) => levelId({ land: land.number, level: row.level }) === start.level)) + ONCE]!;
    const ids: LevelId[] = [start.level, ...after.levels.map((row) => levelId({ land: after.number, level: row.level }))];
    return ids.flatMap((id) => BED_SEEDS.map((seed) => ({ name: `${id}, seed ${seed}`, r: rideOf('turner', seed, id) })));
  }

  it('(16) turner, the bed\'s level and every level of the land after it, both seeds: G2, "Clear every enemy projectile in flight and all active tells or marks; existing pools keep their remaining lives": on one ride at least a shot is in flight at his fall, and on one at least a pool lies; on every ride he rises once, no shot flies after the rise, no mark stands in its tell, and each pool stands with its end', () => {
    const shot: string[] = [];
    const pooled: string[] = [];
    const faults: string[] = [];
    for (const { name, r } of turnerRides()) {
      if (r.rises.length !== ONCE) {
        faults.push(`${name}: he rose ${r.rises.length} times`);
        continue;
      }
      const { before, after } = r.rises[NONE]!;
      if (before.shots.length > NONE) shot.push(name);
      if (before.pools.length > NONE) pooled.push(name);
      if (after.shots.length > NONE) faults.push(`${name}: of ${before.shots.length} shot(s) in flight at his fall ${after.shots.length} fly after the rise`);
      if (after.tells.length > NONE) faults.push(`${name}: of ${before.tells.length} mark(s) in their tell at his fall ${after.tells.length} stand after the rise`);
      if (JSON.stringify(after.pools) !== JSON.stringify(before.pools)) faults.push(`${name}: the pools were ${before.pools.join(', ')} and are ${after.pools.join(', ')}`);
    }
    expect(shot.length, 'no knight fell with a shot in flight: the clause holds nothing of a shot').toBeGreaterThan(NONE);
    expect(pooled.length, 'no knight fell with a pool on the field: the clause holds nothing of a pool').toBeGreaterThan(NONE);
    expect(faults, shown(faults)).toEqual([]);
  });

  it('(17) turner: G2, "existing pools keep their remaining lives": each pool that lay at his fall is on the field on every world tick after the rise that is before its end, and on none past it; on one ride at least he outlives a pool of his fall', () => {
    const outlived: string[] = [];
    const faults: string[] = [];
    for (const { name, r } of turnerRides()) {
      const rise = r.rises[NONE];
      if (rise === undefined) continue; // Clause (16)'s fault.
      const lived = afterRise(r).filter((s) => s.worldTick);
      // A pool is read as the watch wrote it: its id and its end (Seen.pools).
      for (const pool of rise.before.pools) {
        const end = Number(pool.slice(pool.lastIndexOf(' ') + ONCE));
        const gone = lived.find((s) => s.tick < end && !s.pools.includes(pool));
        const late = lived.find((s) => s.tick > end && s.pools.includes(pool));
        if (gone !== undefined) faults.push(`${name}: the pool ${pool} is gone at world tick ${gone.tick}, ${end - gone.tick} before its end`);
        if (late !== undefined) faults.push(`${name}: the pool ${pool} lies yet at world tick ${late.tick}`);
        if (lived.some((s) => s.tick > end)) outlived.push(`${name}: ${pool}`);
      }
    }
    expect(outlived.length, 'no knight outlived a pool of his fall: the clause holds no end').toBeGreaterThan(NONE);
    expect(faults, shown(faults)).toEqual([]);
  });

  it('(18) turner: G2, the safety among the shooters and the pools: on every ride the revive\'s safety ends revive_safety_s after the tick of the rise, he rides on past it, and on no world tick before it does a hit land or his health fall', () => {
    const faults: string[] = [];
    for (const { name, r } of turnerRides()) {
      const rise = r.rises[NONE];
      if (rise === undefined) continue; // Clause (16)'s fault.
      const until = rise.after.tick + SAFE;
      if (rise.after.reviveSafetyUntil !== until || rise.after.safetyUntil < until) faults.push(`${name}: the safety ends at ${rise.after.reviveSafetyUntil} (${rise.after.safetyUntil}), not ${until}`);
      const lived = afterRise(r).filter((s) => s.worldTick);
      if (!(lived[lived.length - ONCE]!.tick > until)) faults.push(`${name}: the ride after the rise is shorter than the safety`);
      for (const s of lived) {
        if (s.tick < until && (s.hits.length > NONE || s.hp1 < s.hp0)) faults.push(`${name}: world tick ${s.tick}, ${until - s.tick} before the safety's end: ${s.hits.map((h) => h.attack).join(', ')}, ${s.hp0} to ${s.hp1}`);
      }
    }
    expect(faults, shown(faults)).toEqual([]);
  });

  /**
   * The dueller's rides: the bed's own level, both seeds, to its first fight.
   * PICK (game-plan/GAME-PLAN-exact-rules.md l.216, J10, names no level and no boss): this level and its
   * first fight, the Giant's, because there his rides meet J10's givens (the builder's probes of Dec 12,
   * 2026, STATED in work/reports/rider_field_builder.md; clause (19) is red when they no longer do). To undo:
   * another level here.
   */
  function duellerRides(): { name: string; r: RiseRide; rise: { before: Seen; after: Seen } | undefined }[] {
    return BED_SEEDS.map((seed) => {
      const r = rideOf('dueller', seed);
      return { name: `${start.level}, seed ${seed}`, r, rise: r.rises.length === ONCE ? r.rises[NONE] : undefined };
    });
  }

  it('(19) dueller, the bed\'s level, both seeds: J10\'s givens are met on the real loop, "Boss wind-up visible ... a helper and one revive; boss partly hurt": on every ride he rises once, from a fall inside the fight, with the boss alive and partly hurt and a mark of the boss on the field; on one ride at least that mark is in its tell, and on one at least a helper lives', () => {
    const told: string[] = [];
    const helped: string[] = [];
    const faults: string[] = [];
    for (const { name, r, rise } of duellerRides()) {
      if (rise === undefined) {
        faults.push(`${name}: he rose ${r.rises.length} times`);
        continue;
      }
      const { before } = rise;
      if (before.left !== CHARGES) faults.push(`${name}: ${before.left} charge(s) at his fall, not ${CHARGES}`);
      const f = before.fight;
      if (f === null || f.stage !== 'fight') {
        faults.push(`${name}: he fell outside a fight (${f === null ? 'no boss stands' : f.stage})`);
        continue;
      }
      if (!(f.hp > NONE && f.hp < f.maxHp)) faults.push(`${name}: the boss is not partly hurt at his fall: ${f.hp} of ${f.maxHp}`);
      if (before.bossMarks.length === NONE) faults.push(`${name}: no mark of the boss is on the field at his fall`);
      if (before.bossMarks.some((m) => m.phase === 'tell')) told.push(name);
      if (before.helpers.length > NONE) helped.push(name);
    }
    expect(faults, shown(faults)).toEqual([]);
    // Row O969: the line that asked for a fall under a tell of the boss is out (eight rides, none); it sleeps, and the header says what wakes it.
    expect(helped.length, 'no knight fell with a helper alive: J10\'s "helper stays" is held by nothing').toBeGreaterThan(NONE);
  });

  it('(20) dueller: J10, "Clear tell and shots ... heal to 50%, push nearby enemies and spend the charge": after the rise no mark of the boss stands, no mark is in its tell and no shot flies; he has revive_health of his most and a charge less; the push is asked once, from where he fell, with the data\'s radius and distance', () => {
    const faults: string[] = [];
    for (const { name, r, rise } of duellerRides()) {
      if (rise === undefined) continue; // Clause (19)'s fault.
      const { before, after } = rise;
      if (after.bossMarks.length > NONE) faults.push(`${name}: of ${before.bossMarks.length} mark(s) of the boss at his fall ${after.bossMarks.length} stand after the rise`);
      if (after.tells.length > NONE) faults.push(`${name}: ${after.tells.length} mark(s) stand in their tell after the rise`);
      if (after.shots.length > NONE) faults.push(`${name}: ${after.shots.length} shot(s) fly after the rise`);
      if (after.hp !== after.maxHp * SHARE || after.maxHp !== before.maxHp) faults.push(`${name}: his health after the rise is ${after.hp} of ${after.maxHp}`);
      if (after.left !== before.left - ONCE) faults.push(`${name}: ${after.left} charge(s) after the rise, of ${before.left}`);
      const under = promptOf(r);
      const gates = new Set(under.map((s) => s.gate));
      const answer = under[under.length - ONCE]!;
      const asked = r.pushes.filter((p) => gates.has(p.gate) && p.tick === before.tick && p.radius === PUSH_RADIUS && p.distance === PUSH_DISTANCE);
      const owed = [{ gate: answer.gate, tick: before.tick, from: before.at, radius: PUSH_RADIUS, distance: PUSH_DISTANCE }];
      if (JSON.stringify(asked) !== JSON.stringify(owed)) faults.push(`${name}: the push was asked ${asked.length} time(s) under the prompt: ${JSON.stringify(asked)}`);
    }
    expect(faults, shown(faults)).toEqual([]);
  });

  it('(21) dueller: J10, "Boss keeps its HP and phase ... helper stays": the rise moves nothing of the fight (its place in the level, its card, its stage, its phase and their count, its boss\'s body, health and most), no helper and no helper\'s health, and takes no body from the list', () => {
    const faults: string[] = [];
    for (const { name, rise } of duellerRides()) {
      if (rise === undefined) continue; // Clause (19)'s fault.
      const { before, after } = rise;
      if (JSON.stringify(after.fight) !== JSON.stringify(before.fight)) faults.push(`${name}: the fight was ${JSON.stringify(before.fight)} and is ${JSON.stringify(after.fight)}`);
      if (JSON.stringify(after.helpers) !== JSON.stringify(before.helpers)) faults.push(`${name}: the helpers were ${before.helpers.join(', ')} and are ${after.helpers.join(', ')}`);
      if (JSON.stringify(after.bodies) !== JSON.stringify(before.bodies)) faults.push(`${name}: the bodies were ${before.bodies.join(', ')} and are ${after.bodies.join(', ')}`);
    }
    expect(faults, shown(faults)).toEqual([]);
  });

  it('(22) dueller: J10, "rests 2 s and starts the first attack in that phase\'s loop": the rest is asked once, on the call of his answer, with revive_boss_rest_s; on no world tick sooner than that after the tick of the rise does a mark of the boss stand; on that tick the boss tells again, and what it tells is the attack of the fight\'s first mark', () => {
    const rest = ticksOf(BOSS_REST_S);
    const faults: string[] = [];
    for (const { name, r, rise } of duellerRides()) {
      if (rise === undefined) continue; // Clause (19)'s fault.
      const under = promptOf(r);
      const gates = new Set(under.map((s) => s.gate));
      const answer = under[under.length - ONCE]!;
      const rests = r.rests.filter((x) => gates.has(x.gate));
      if (JSON.stringify(rests) !== JSON.stringify([{ gate: answer.gate, seconds: BOSS_REST_S }])) faults.push(`${name}: the rest was asked ${rests.length} time(s) under the prompt: ${JSON.stringify(rests)}`);
      // The loop's first attack, as the ride itself shows it: the first mark of the boss on the field.
      const first = r.steps.find((s) => s.bossMarks.length > NONE)!.bossMarks[NONE]!;
      // The world's clock stood under the prompt: the rest is counted from the tick he fell on, in world ticks.
      const until = rise.after.tick + rest;
      const lived = afterRise(r).filter((s) => s.worldTick);
      const again = lived.find((s) => s.bossMarks.length > NONE);
      if (again === undefined) {
        faults.push(`${name}: the boss laid no mark after the rise, in ${lived.length} world tick(s)`);
        continue;
      }
      if (again.tick !== until) faults.push(`${name}: the boss's first mark after the rise stands at world tick ${again.tick}, ${again.tick - rise.after.tick} after it, not ${rest}`);
      const begun = again.bossMarks.map((m) => `${m.attack}, ${m.phase}`);
      if (JSON.stringify(begun) !== JSON.stringify([`${first.attack}, tell`])) faults.push(`${name}: after its rest the boss shows ${begun.join('; ')}, not the tell of ${first.attack}`);
      if (rise.before.bossMarks.some((m) => m.id === again.bossMarks[NONE]!.id)) faults.push(`${name}: the mark after the rest is a mark of his fall, ${again.bossMarks[NONE]!.id}`);
    }
    expect(faults, shown(faults)).toEqual([]);
  });

  it('(23) dueller: J10, "harmless during rider safety"; ENEMIES-bosses.md l.196, "The fight continues": the safety ends revive_safety_s after the tick of the rise and on no world tick before it does a hit land or his health fall; after it a mark of the boss lands on him, his arms have worn the boss further, and his second fall ends the run by death, in the same fight', () => {
    const faults: string[] = [];
    for (const { name, r, rise } of duellerRides()) {
      if (rise === undefined || rise.after.fight === null) continue; // Clause (19)'s fault.
      const { after } = rise;
      const boss = rise.after.fight;
      const until = after.tick + SAFE;
      if (after.reviveSafetyUntil !== until || after.safetyUntil < until) faults.push(`${name}: the safety ends at ${after.reviveSafetyUntil} (${after.safetyUntil}), not ${until}`);
      const lived = afterRise(r).filter((s) => s.worldTick);
      for (const s of lived) {
        if (s.tick < until && (s.hits.length > NONE || s.hp1 < s.hp0)) faults.push(`${name}: world tick ${s.tick}, ${until - s.tick} before the safety's end: ${s.hits.map((h) => h.attack).join(', ')}, ${s.hp0} to ${s.hp1}`);
      }
      // The names of the boss's attacks, as the ride's own marks give them.
      const attacks = new Set(r.steps.flatMap((s) => s.bossMarks.map((m) => m.attack)));
      const struck = lived.filter((s) => s.tick >= until && s.hits.some((h) => h.from === boss.body && attacks.has(h.attack)));
      if (struck.length === NONE) faults.push(`${name}: no mark of the boss landed on him after the safety`);
      const last = r.last.fight;
      if (last === null || JSON.stringify({ ...last, hp: NONE }) !== JSON.stringify({ ...boss, hp: NONE })) faults.push(`${name}: the fight at his second fall is ${JSON.stringify(last)}, and was ${JSON.stringify(boss)}`);
      else if (!(last.hp < boss.hp && last.hp > NONE)) faults.push(`${name}: the boss's health is ${last.hp} at his second fall and was ${boss.hp} at the rise`);
      const falls = fallsOf(r);
      const second = falls[falls.length - ONCE]!;
      if (falls.length !== CHARGES + ONCE || r.steps[r.steps.length - ONCE] !== second || second.end !== 'death') faults.push(`${name}: ${falls.length} fall(s), the ride's end ${String(r.last.end)}`);
    }
    expect(faults, shown(faults)).toEqual([]);
  });
});
