// A CHEST THAT WAITS AT A KNIGHT'S FALL, ON THE REAL LOOP (exact-rules G1 and G2, with F1). Row O3361 of
// the keeper's list (rev 312, Dec 12, 2026): "no ride meets a shot in flight, a pool, a chest or a queued
// hand at a knight's fall, so the two clauses of G2 of the exact rules are held on stubs alone".
//
// WHAT THE PLAN SAYS:
//  - game-plan/GAME-PLAN-exact-rules.md l.93, G1: "If a charge remains, freeze instead and show Rise again
//    or Fall, with the last live frame behind the prompt. Do not open a waiting card before the decision.
//    Back never chooses Fall."
//  - l.95, G2: "Rise again spends a `revive_charges` use and restores `revive_health` of maximum. ...
//    Preserve their health, existing helpers, any chests and queued hands, and the wave clock. ... Resume
//    safety and boss rest only with live simulation, after any pending cards or touched chest. Fall or
//    another lethal hit without a charge leads to Defeat."
//  - l.79, F1: "Resolve a revive, then an eligible touched chest, then the earned card queue before letting
//    combat proceed."
//
// WHY THIS FILE: ./rise-ride.test.ts holds the rise on the real loop with NOTHING waiting (its header says
// so: its clause (10) holds the chests and the hands over none, its clause (12) the half "with nothing
// waiting the world goes on in that call" alone). tests/sim/loop/gate.test.ts (the loop's) holds the order
// (the revive, then the touched chest, then the hands) among stubs. No ride of the real loop met a chest
// under the prompt: a chest that is touched opens on the tick of the touch, so one waits at a fall only
// where the knight touches it on the very tick of his lethal hit.
//
// THE RIDES, on the bed's first level, each of the bed's seeds, every module the real one, by a save with
// the Revive bought and the plan's full test ranks spread evenly over the permanent upgrades (as
// tests/sim/enemies/formation.share.ts builds its late save: on the bed's bare save every knight who rides
// at an elite falls before it dies). Each is ridden at the data's own start of the view and at a view of 1
// BY NAME (ZOOM_NONE): the clauses are no clauses of the view.
//  - THE HUNTER (ChestRider, below; a rider's reckoning and no rule: he reads the state and answers through
//    inputs alone). He rides as the bed's kiter (EveryTickRider) and passes the level's first elite by;
//    each later elite he rides at; when it has no more health left than it lost over his last look's
//    length he keeps off its centre, so that its chest drops out of his touch and lies. He then stands a
//    body's width outside the chest's touch. Once his health is no more than twice the largest hit he has
//    taken, he looks ahead on every tick: on a copy of the state (structuredClone, taken up by resumeSim on
//    the real modules) he rides straight at the chest for the look's length, and where that copy ends in
//    his fall with the prompt up and a chest touched or a hand queued, he rides in. The look's length is
//    the hit's own safety and his run-up and stop, of the data. After his rise he rides at the nearest body
//    (AtRider), two safeties of the rise long, and the ride ends there.
//  - UNDER THE PROMPT he sends, call by call: both answers turn by turn while the prompt's guard stands;
//    then every input the rules take under an overlay that is no answer of this prompt, Cancel first; then
//    Rise again.
//  - THE FALLER: from a copy of the state taken at the fall (the same copy road), the same calls with Fall
//    for his answer.
//
// WHAT THE RIDES MEET (STATED: my probes p16 to p21 of Dec 12, 2026, in work/reports/rider_field_builder.md
// under that day; the clauses name no seed, no tick and no row):
//  - on one seed of the two, at both views, the second elite's chest lies just outside his touch, he rides
//    in some hundred ticks later and falls on the tick he touches it: the prompt stands with one chest
//    touched and none opened. On the other seed he falls before the second elite dies, with nothing
//    waiting: its rides are whole and no clause but (1) reads them.
//  - Clause (1) is red if the two rides at a view of 1, which no row of the data moves, meet no such fall:
//    it says so rather than hold nothing. At the data's own start the clauses hold over what the rides
//    meet; that they meet one there is the ride's chance at a row, and no clause asks it.
//
// DANGER CLOSE is measured, not assumed (as in ./reward-safety-ride.test.ts): the rider counts every hit
// that reached him as met, and as turned where a safety or the contact interval turned it away
// (rider.own.kinds). A hit met and turned on a tick at or past the safety and the contact interval that
// stood at his fall is turned by the rise's safety alone. Clause (6) is red if at a view of 1 no such hit
// is turned: it says so rather than hold "no hit lands" among no hits.
//
// NOT HELD HERE, and said so that no clause is read for more than it holds:
//  - A QUEUED HAND AT A FALL (G2, "and queued hands"; "after any pending cards"): no ride meets one. A
//    level's hand is queued under the prompt only where the level comes on the one tick of the lethal hit.
//    A knight who tried nine steady courses on copies on every tick of low health (368 looks, 87,550 ticks
//    of copies, both seeds; probe p20) found none. tests/sim/loop/gate.test.ts holds it among stubs;
//  - the boss's rest after a chest under the prompt ("Resume ... boss rest only with live simulation"): no
//    fight stands at these falls (./rise-ride.test.ts, clauses (19) to (23), holds the rest with nothing
//    waiting);
//  - a chest of a boss, a chest with a recipe's choice, Redraw: he answers the chest as the bed does;
//  - what the chest gives: the chests' own (tests/sim/chests/**);
//  - Pause over the prompt or the chest (the loop's: tests/sim/loop/gate.test.ts).
//
// No number of the game is typed here: the charge, the share of his most, the safety, the guard, the touch
// and the look's length are read from the data; the seeds and the start are the bed's; every count is of
// what the rides met.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, settings, testUpgradeSet } from '../../../src/data/index';
import { STEER_GRID, ZOOM_NONE, buildModules, createSim, resumeSim, ticksOf } from '../../../src/sim/index';
import type { InputBody, Modules, RunStart, Sim, State } from '../../../src/sim/index';
import { HIT_KINDS } from '../../../src/sim/rider/index';
import type { HitKind, KindCount } from '../../../src/sim/rider/index';
import { AtRider } from '../../sound/arms';
import { BED_SEEDS, BODY_L, EveryTickRider, clearSteer, data, start } from '../integration/bed';
import { LEVEL_LIMIT_MS } from './ride-limit';

vi.setConfig({ testTimeout: LEVEL_LIMIT_MS });

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
/** The most faults one clause prints. */
const SHOWN = 5;

const SHARE = settingNumber('revive_health');
const SAFE = ticksOf(settingNumber('revive_safety_s'));
/** The prompt's guard, in calls of step(): the guard of a hand (the rider's pick; ./rise-ride.test.ts says where). */
const GUARD = ticksOf(settingNumber('card_input_delay_s'));
/** A chest is touched within this of his centre (the field's step 9). */
const TOUCH = settingNumber('pickup_collect_radius_L');
/** Where the hunter stands by a lying chest: a body's width outside its touch. */
const RING = TOUCH + BODY_L;
/** The look's length, in ticks: the safety a hit gives, and his run-up and his stop. */
const AHEAD = ticksOf(settingNumber('safety_after_hit_s')) + ticksOf(settingNumber('rider_accel_s')) + ticksOf(settingNumber('rider_stop_s'));
const LENGTH = ticksOf(data.level(start.level).lengthS);

/** The save of the rides: the Revive bought, and the plan's full test ranks spread evenly over the permanent upgrades. */
const KINDS = Object.keys(settings).filter((name) => name.startsWith('up_'));
const FULL = testUpgradeSet.reduce((most, o) => Math.max(most, (o as { ranks?: number }).ranks ?? NONE), NONE);
const EACH = Math.floor(FULL / KINDS.length);
const SAVED: RunStart = { ...start, permanentRanks: Object.fromEntries(KINDS.map((k) => [k, EACH])), purchases: { ...start.purchases, revive: true } };

/** The two views the hunter is ridden at. */
type View = 'own' | 'one';
const BEGUN: Record<View, RunStart> = { own: SAVED, one: { ...SAVED, fieldZoomStart: ZOOM_NONE } };
const VIEW_NAME: Record<View, string> = { own: 'the data\'s own start of the view', one: 'a view of 1 by name' };
const VIEWS: readonly View[] = ['own', 'one'];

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

type Body = State['enemies'][number];
type Chest = State['field']['chests'][number];

const far = (x: number, y: number): number => Math.sqrt(x * x + y * y);
const steer = (x: number, y: number): InputBody[] => [{ type: 'steer', x: Math.round(x * STEER_GRID) + NONE, y: Math.round(y * STEER_GRID) + NONE }];
const STAND = steer(NONE, NONE);
const isElite = (e: Body): boolean => !e.gone && (e.form === 'elite' || e.form === 'namedElite');

/** The lying chest nearest to him: neither opened nor touched. */
function lying(state: State): Chest | undefined {
  const at = state.rider.pos;
  let best: Chest | undefined;
  for (const c of state.field.chests) {
    if (c.opened || c.touched) continue;
    if (best === undefined || far(c.pos.x - at.x, c.pos.y - at.y) < far(best.pos.x - at.x, best.pos.y - at.y)) best = c;
  }
  return best;
}

/** Straight at a chest; `round` goes round a solid in the way, as the bed's riders do. */
function toChest(state: State, id: number, round: boolean): InputBody[] {
  const c = state.field.chests.find((x) => x.id === id);
  const at = state.rider.pos;
  if (c === undefined) return STAND;
  const d = far(c.pos.x - at.x, c.pos.y - at.y);
  if (!(d > NONE)) return STAND;
  let x = (c.pos.x - at.x) / d;
  let y = (c.pos.y - at.y) / d;
  if (round) {
    const clear = clearSteer(state, x, y);
    if (clear !== null) [x, y] = clear;
  }
  return steer(x, y);
}

/** THE HUNTER (the header says how he rides). */
class ChestRider {
  private readonly kiter: EveryTickRider;
  private readonly at: AtRider;
  /** The chest he rides in on, once a look has shown his fall on it. */
  private going: number | null = null;
  private hp: number | null = null;
  /** The largest hit he has taken. */
  private most = NONE;
  /** The level's first elite, which he passes by. */
  private first: number | null = null;
  /** The elite he hunts and its health tick by tick, the newest last: at most a look's length of them. */
  private elite: number | null = null;
  private eliteHp: number[] = [];
  /** How often he looked ahead. */
  looks = NONE;

  constructor(seed: number) {
    this.kiter = new EveryTickRider(seed);
    this.at = new AtRider(seed);
  }

  inputs(state: State): InputBody[] {
    if (state.run.overlay !== null) return this.kiter.inputs(state);
    if (this.hp !== null && state.rider.hp < this.hp) this.most = Math.max(this.most, this.hp - state.rider.hp);
    this.hp = state.rider.hp;
    if (state.stats.rises > NONE) return this.at.inputs(state);
    if (this.going !== null) return toChest(state, this.going, false);
    const chest = lying(state);
    if (chest === undefined) return this.hunt(state);
    const from = state.rider.pos;
    if (far(chest.pos.x - from.x, chest.pos.y - from.y) > RING) return toChest(state, chest.id, true);
    if (state.rider.hp > this.most + this.most) return STAND;
    // The look ahead: on a copy he rides at the chest; does he fall with it touched?
    this.looks += ONCE;
    const fork = resumeSim(structuredClone(state), buildModules());
    for (let n = NONE; n < AHEAD; n++) {
      fork.step(toChest(fork.state, chest.id, false));
      const o = fork.state.run.overlay;
      if (o !== null && o.kind === 'revive' && (fork.state.field.touchedChests.length > NONE || fork.state.xp.handQueue.length > NONE)) {
        this.going = chest.id;
        return toChest(state, chest.id, false);
      }
      if (o !== null || fork.state.run.end !== null || fork.state.rider.hp <= NONE) break;
    }
    return STAND;
  }

  /** With no chest lying: the kiter's ride past the first elite, and at each later one till it is near its end. */
  private hunt(state: State): InputBody[] {
    const from = state.rider.pos;
    let aim: Body | undefined;
    for (const e of state.enemies) {
      if (!isElite(e)) continue;
      if (this.first === null) this.first = e.id;
      if (e.id === this.first) continue;
      if (aim === undefined || far(e.pos.x - from.x, e.pos.y - from.y) < far(aim.pos.x - from.x, aim.pos.y - from.y)) aim = e;
    }
    if (aim === undefined) return this.kiter.inputs(state);
    if (this.elite !== aim.id) {
      this.elite = aim.id;
      this.eliteHp = [];
    }
    this.eliteHp.push(aim.hp);
    if (this.eliteHp.length > AHEAD) this.eliteHp.shift();
    const d = far(aim.pos.x - from.x, aim.pos.y - from.y);
    if (!(d > NONE)) return STAND;
    let x = (aim.pos.x - from.x) / d;
    let y = (aim.pos.y - from.y) / d;
    // Near its end he keeps off its centre, so that its chest lies untouched.
    if (aim.hp <= this.eliteHp[NONE]! - aim.hp && d <= RING) return steer(-x, -y);
    const clear = clearSteer(state, x, y);
    if (clear !== null) [x, y] = clear;
    return steer(x, y);
  }
}

/** What the rider counted of the hits that reached him, every kind together. */
interface Counts { met: number; turned: number; landed: number }
function countsOf(state: State): Counts {
  const kinds = (state.rider.own as unknown as { kinds: Record<HitKind, KindCount> }).kinds;
  const out: Counts = { met: NONE, turned: NONE, landed: NONE };
  for (const kind of HIT_KINDS) {
    out.met += kinds[kind].met;
    out.turned += kinds[kind].turned;
    out.landed += kinds[kind].landed;
  }
  return out;
}

/** What the watch reads of the rewards that wait and of the ground's chests. */
interface Waiting { chests: number; opened: number[]; touched: number[]; queued: number }
const waitingOf = (state: State): Waiting => ({
  chests: state.field.chests.length,
  opened: state.field.chests.filter((c) => c.opened).map((c) => c.id),
  touched: [...state.field.touchedChests],
  queued: state.xp.handQueue.length,
});

/** The whole state as text, the gate's own clock and the record of checkpoints aside: what a frozen world must keep. */
const frame = (state: State): string => JSON.stringify({ ...state, log: null, run: { ...state.run, gateTick: NONE } });

/** One call of step() told by the watch. */
interface Step {
  /** The gate's clock before the call, and the world's before and after it. */
  gate: number;
  tick0: number;
  tick1: number;
  worldTick: boolean;
  sent: InputBody[];
  hp0: number;
  hp1: number;
  maxHp1: number;
  overlay0: string | null;
  overlay1: string | null;
  /** The chest of the chest overlay that stands after the call. */
  open1: number | null;
  waiting0: Waiting;
  waiting1: Waiting;
  /** His safety, the revive's own safety and the contact interval after the call. */
  safe1: number;
  aura1: number;
  touch1: number;
  rises1: number;
  counts0: Counts;
  counts1: Counts;
  /** The events of the call by their type; a chest's with its id. */
  events: string[];
  end: string | null;
  /** Whether the call left the state as it found it, the gate's clock aside. Read under the prompt alone. */
  still: boolean | null;
  /** The build after the call, as text. Read under the prompt alone. */
  build1: string | null;
}

interface ChestRide {
  steps: Step[];
  /** The rider's own taking of an answer that closed the prompt with no end: what waited before and after it. */
  rises: { before: Waiting; after: Waiting }[];
  /** His falls onto the prompt: the step's place in `steps`, and a copy of the state right after it. */
  falls: { step: number; copy: State }[];
  looks: number;
}

/** The real modules, one call of them watched: nothing of what they do is changed. */
function watched(out: ChestRide): Modules {
  const real = buildModules();
  return {
    ...real,
    rider: {
      ...real.rider,
      overlayInput(state, ctx, input) {
        const before = waitingOf(state);
        const prompt = state.run.overlay !== null && state.run.overlay.kind === 'revive';
        real.rider.overlayInput(state, ctx, input);
        if (prompt && state.run.overlay === null && state.run.end === null) out.rises.push({ before, after: waitingOf(state) });
      },
    },
  };
}

/** What a knight sends under the revive prompt: the door tried first, then his answer. */
function underPrompt(state: State, answer: InputBody, tried: { n: number }): InputBody[] {
  const overlay = state.run.overlay!;
  // While the guard stands: both answers, turn by turn.
  if (state.run.gateTick < overlay.inputFrom) return [(overlay.inputFrom - state.run.gateTick) % (ONCE + ONCE) === NONE ? RISE : FALL];
  const other = NO_ANSWERS[tried.n];
  tried.n += ONCE;
  if (other !== undefined) return [other];
  return [answer];
}

/** One call, told: `inputs` gives what is sent where no revive prompt stands. */
function told(sim: Sim, answer: InputBody, tried: { n: number }, inputs: (state: State) => InputBody[]): Step {
  const before = sim.state;
  const prompt = before.run.overlay !== null && before.run.overlay.kind === 'revive';
  const gate = before.run.gateTick;
  const tick0 = before.clock.tick;
  const hp0 = before.rider.hp;
  const overlay0 = before.run.overlay === null ? null : before.run.overlay.kind;
  const waiting0 = waitingOf(before);
  const counts0 = countsOf(before);
  const frame0 = prompt ? frame(before) : null;
  const sent = prompt ? underPrompt(before, answer, tried) : inputs(before);
  const report = sim.step(sent);
  const state = sim.state;
  const overlay = state.run.overlay;
  return {
    gate, tick0, tick1: state.clock.tick, worldTick: report.worldTick, sent, hp0, hp1: state.rider.hp, maxHp1: state.rider.maxHp,
    overlay0, overlay1: overlay === null ? null : overlay.kind, open1: overlay !== null && overlay.kind === 'chest' ? overlay.chestId : null,
    waiting0, waiting1: waitingOf(state),
    safe1: state.rider.safetyUntil, aura1: state.rider.reviveSafetyUntil, touch1: state.rider.contactUntil, rises1: state.stats.rises,
    counts0, counts1: countsOf(state),
    events: report.events.map((e) => (e.type.startsWith('chest') ? `${e.type} ${String((e as unknown as { id: number }).id)}` : e.type)),
    end: state.run.end === null ? null : state.run.end.route,
    still: frame0 === null ? null : frame(state) === frame0,
    build1: prompt ? JSON.stringify(state.build) : null,
  };
}

function ride(view: View, seed: number): ChestRide {
  const out: ChestRide = { steps: [], rises: [], falls: [], looks: NONE };
  const sim = createSim(BEGUN[view], seed, 'computer', watched(out));
  const knight = new ChestRider(seed);
  const tried = { n: NONE };
  /** The ride's end: two safeties of the rise past the first live call after it. */
  let stop: number | null = null;
  // The cap is the bed's own, twice the level's length; a ride ends before it, by its run or at its stop.
  for (let n = NONE; n < LENGTH + LENGTH && sim.state.run.end === null; n++) {
    const step = told(sim, RISE, tried, (state) => knight.inputs(state));
    out.steps.push(step);
    const state = sim.state;
    if (step.hp0 > NONE && step.hp1 <= NONE && step.overlay1 === 'revive') out.falls.push({ step: out.steps.length - ONCE, copy: structuredClone(state) });
    // THE RIDE'S STOP which a right game never meets: a knight at no health whom the world rides on
    // without (no prompt and no end). Under such a fault the ride would go to its cap.
    if (state.rider.hp <= NONE && state.run.overlay === null && state.run.end === null) break;
    if (stop === null && state.stats.rises > NONE && state.run.overlay === null) stop = state.clock.tick + SAFE + SAFE;
    if (stop !== null && state.clock.tick >= stop) break;
  }
  out.looks = knight.looks;
  return out;
}

/** Each ride is ridden once, by the first clause that asks for it. */
const ridden = new Map<string, ChestRide>();
function rideOf(view: View, seed: number): ChestRide {
  const key = `${view} ${seed}`;
  let got = ridden.get(key);
  if (got === undefined) {
    got = ride(view, seed);
    ridden.set(key, got);
  }
  return got;
}

/** THE FALLER: from the copy at a fall, the same calls under the prompt with Fall for his answer; till the prompt is gone. */
function fallen(copy: State): Step[] {
  const sim = resumeSim(structuredClone(copy), buildModules());
  const tried = { n: NONE };
  const steps: Step[] = [];
  // The most calls a prompt takes: its guard, every input that is no answer, the answer; a guard more for a fault.
  const most = GUARD + NO_ANSWERS.length + ONCE + GUARD;
  for (let n = NONE; n < most && sim.state.run.overlay !== null && sim.state.run.overlay.kind === 'revive'; n++) steps.push(told(sim, FALL, tried, () => STAND));
  return steps;
}

/** A fall at which a chest waited, and what followed it. */
interface Moment {
  seed: number;
  r: ChestRide;
  copy: State;
  fall: Step;
  /** The chest touched on the tick of his fall. */
  chest: number;
  /** The calls begun under the prompt, the answer's the last. */
  under: Step[];
  /** The calls begun under a reward after the answer, the closing one the last; and the live calls after them. */
  chain: Step[];
  live: Step[];
}

/**
 * The falls of a view's rides at which a chest waited. Where the ride did not go on as the rules say (no
 * call under the prompt, no reward open after his answer, no live call after it) the list that would hold
 * it is empty: clause (1) says so by `shape`, and each clause that reads such a list says what it lacks.
 */
function momentsOf(view: View): Moment[] {
  const out: Moment[] = [];
  for (const seed of BED_SEEDS) {
    const r = rideOf(view, seed);
    for (const f of r.falls) {
      const fall = r.steps[f.step]!;
      const chest = fall.waiting1.touched[NONE];
      if (chest === undefined) continue;
      const rest = r.steps.slice(f.step + ONCE);
      const answered = rest.findIndex((s) => s.overlay0 !== 'revive');
      const under = answered < NONE ? rest : rest.slice(NONE, answered);
      const after = answered < NONE ? [] : rest.slice(answered);
      const closed = after.findIndex((s) => s.overlay0 === null);
      const chain = closed < NONE ? after : after.slice(NONE, closed);
      const live = closed < NONE ? [] : after.slice(closed);
      out.push({ seed, r, copy: f.copy, fall, chest, under, chain, live });
    }
  }
  return out;
}

const shown = (faults: readonly string[]): string => `${faults.length} such; the first: ${faults.slice(NONE, SHOWN).join('; ')}`;
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const sum = (list: readonly number[]): number => list.reduce((a, b) => a + b, NONE);
const where = (m: Moment): string => `seed ${m.seed}, fall at tick ${m.fall.tick1}, chest ${m.chest}`;
/** How a fall with a chest went on, where it is not: calls under the prompt, then under a reward, then live ones. */
const shape = (m: Moment): string | null => (m.under.length > NONE && m.chain.length > NONE && m.live.length > NONE ? null : `${where(m)}: ${m.under.length} calls under the prompt, ${m.chain.length} under a reward after it and ${m.live.length} live after that: each is at least one where a chest waits`);

describe.each(VIEWS.map((view) => ({ view, name: VIEW_NAME[view] })))('a chest that waits at a knight\'s fall, on the real loop, at $name', ({ view }) => {
  it(`(1) the rides are whole and, at a view of 1, A CHEST WAITS AT A FALL: on each seed he falls onto the prompt and rises once; where a chest waits there it was touched on the tick of his fall, lay till then and is not opened`, () => {
    const faults: string[] = [];
    for (const seed of BED_SEEDS) {
      const r = rideOf(view, seed);
      if (r.falls.length !== ONCE) faults.push(`seed ${seed}: he fell onto the prompt ${r.falls.length} times`);
      if (r.rises.length !== ONCE) faults.push(`seed ${seed}: he rose ${r.rises.length} times`);
    }
    const moments = momentsOf(view);
    for (const m of moments) {
      const went = shape(m);
      if (went !== null) faults.push(went);
      if (m.fall.waiting0.touched.length !== NONE) faults.push(`${where(m)}: ${m.fall.waiting0.touched.length} chests waited before the call of his fall`);
      if (!m.fall.worldTick || m.fall.tick1 !== m.fall.tick0 + ONCE) faults.push(`${where(m)}: the call of his fall ran no one tick of the world`);
      if (m.fall.waiting1.opened.includes(m.chest)) faults.push(`${where(m)}: the chest is opened at his fall`);
      if (m.fall.open1 !== null) faults.push(`${where(m)}: the chest ${m.fall.open1} stands open at his fall`);
      if (m.r.looks === NONE) faults.push(`${where(m)}: he never looked ahead`);
    }
    expect(faults, shown(faults)).toEqual([]);
    if (view === 'one') expect(moments.length, 'at a view of 1 no ride meets a chest waiting at a fall: nothing is held').toBeGreaterThan(NONE);
  });

  it(`(2) G1, "Do not open a waiting card before the decision"; "Back never chooses Fall": under the prompt's guard both answers, and after it every input that is no answer of the prompt, leave the state as it stood, the chest touched and unopened`, () => {
    const faults: string[] = [];
    for (const m of momentsOf(view)) {
      const refused = m.under.slice(NONE, -ONCE);
      for (const no of NO_ANSWERS) if (!refused.some((s) => same(s.sent, [no]))) faults.push(`${where(m)}: ${JSON.stringify(no)} was never sent under the prompt`);
      for (const answer of [RISE, FALL]) if (!refused.some((s) => same(s.sent, [answer]))) faults.push(`${where(m)}: ${JSON.stringify(answer)} was never sent under the guard`);
      for (const s of refused) {
        const at = `${where(m)}, gate ${s.gate}, sent ${JSON.stringify(s.sent)}`;
        if (s.still !== true) faults.push(`${at}: the state moved`);
        if (s.overlay1 !== 'revive' || s.worldTick || s.end !== null) faults.push(`${at}: the prompt is ${s.overlay1}, a world tick ${s.worldTick}, the end ${s.end}`);
        if (!same(s.waiting1, m.fall.waiting1)) faults.push(`${at}: what waits is ${JSON.stringify(s.waiting1)}, at his fall ${JSON.stringify(m.fall.waiting1)}`);
        if (s.events.some((e) => e.startsWith('chest'))) faults.push(`${at}: ${s.events.join(', ')}`);
      }
    }
    expect(faults, shown(faults)).toEqual([]);
  });

  it(`(3) G2, "Preserve ... any chests and queued hands": the rise itself, the rider's own taking of the answer, moves no chest of the ground, opens none, and leaves the touched chest and the queue as they waited`, () => {
    const faults: string[] = [];
    for (const m of momentsOf(view)) {
      const rise = m.r.rises[NONE];
      if (rise === undefined) {
        faults.push(`${where(m)}: no rise was taken`);
        continue;
      }
      if (!same(rise.before, m.fall.waiting1)) faults.push(`${where(m)}: before the rise ${JSON.stringify(rise.before)} waited, at his fall ${JSON.stringify(m.fall.waiting1)}`);
      if (!same(rise.after, rise.before)) faults.push(`${where(m)}: the rise left ${JSON.stringify(rise.after)} of ${JSON.stringify(rise.before)}`);
    }
    expect(faults, shown(faults)).toEqual([]);
  });

  it(`(4) G2, "after any pending cards or touched chest"; F1, "Resolve a revive, then an eligible touched chest": in the call of his answer he rises with the data's share of his most and the chest that waited opens, with no tick of the world between`, () => {
    const faults: string[] = [];
    for (const m of momentsOf(view)) {
      const answer = m.under[m.under.length - ONCE];
      if (answer === undefined) {
        faults.push(`${where(m)}: no call under the prompt was ridden`);
        continue;
      }
      if (!same(answer.sent, [RISE])) faults.push(`${where(m)}: the prompt closed on ${JSON.stringify(answer.sent)}`);
      if (answer.worldTick || answer.tick1 !== m.fall.tick1) faults.push(`${where(m)}: the answer's call ran the world, from tick ${answer.tick0} to ${answer.tick1}`);
      if (answer.rises1 !== ONCE || answer.hp1 !== answer.maxHp1 * SHARE) faults.push(`${where(m)}: ${answer.rises1} rises, health ${answer.hp1} of ${answer.maxHp1}`);
      if (answer.overlay1 !== 'chest' || answer.open1 !== m.chest) faults.push(`${where(m)}: after his answer ${answer.overlay1} stands, the chest ${answer.open1}`);
      if (answer.waiting1.touched.includes(m.chest)) faults.push(`${where(m)}: the chest still waits after it opened`);
      if (!answer.events.includes(`chestOpened ${m.chest}`)) faults.push(`${where(m)}: the answer's call told ${answer.events.join(', ')}`);
      if (answer.waiting1.chests !== m.fall.waiting1.chests || answer.waiting1.queued !== m.fall.waiting1.queued) faults.push(`${where(m)}: ${answer.waiting1.chests} chests and ${answer.waiting1.queued} hands after, ${m.fall.waiting1.chests} and ${m.fall.waiting1.queued} at his fall`);
    }
    expect(faults, shown(faults)).toEqual([]);
  });

  it(`(5) G2, "Resume safety ... only with live simulation, after any pending cards or touched chest": no tick of the world runs under the chest, and when it closes onto live play the whole revive_safety_s lies ahead of him, his safety and the revive's own`, () => {
    const faults: string[] = [];
    for (const m of momentsOf(view)) {
      const closing = m.chain[m.chain.length - ONCE];
      if (closing === undefined) {
        faults.push(`${where(m)}: no reward stood open after his answer`);
        continue;
      }
      for (const s of m.chain) {
        if (s.tick0 !== m.fall.tick1) faults.push(`${where(m)}, gate ${s.gate}: the call under the ${s.overlay0} began at tick ${s.tick0}`);
        if (s !== closing && (s.worldTick || s.tick1 !== s.tick0)) faults.push(`${where(m)}, gate ${s.gate}: a tick of the world ran under the ${s.overlay0}`);
      }
      if (closing.overlay1 !== null || !closing.worldTick || closing.tick1 !== closing.tick0 + ONCE) faults.push(`${where(m)}: the chain closed onto ${closing.overlay1}, a world tick ${closing.worldTick}, tick ${closing.tick0} to ${closing.tick1}`);
      if (closing.safe1 !== closing.tick0 + SAFE) faults.push(`${where(m)}: his safety stands till ${closing.safe1}, the chain closed at ${closing.tick0} and the safety is ${SAFE} ticks`);
      if (closing.aura1 !== closing.tick0 + SAFE) faults.push(`${where(m)}: the revive's own safety stands till ${closing.aura1}, the chain closed at ${closing.tick0} and the safety is ${SAFE} ticks`);
      if (!closing.waiting1.opened.includes(m.chest) || closing.waiting1.touched.length !== NONE) faults.push(`${where(m)}: after the chain ${JSON.stringify(closing.waiting1)}`);
      const again = m.live.filter((s) => s.open1 === m.chest || s.events.includes(`chestOpened ${m.chest}`));
      if (again.length !== NONE) faults.push(`${where(m)}: the chest opened again, ${again.length} times`);
    }
    expect(faults, shown(faults)).toEqual([]);
  });

  it(`(6) G2, the safety after the chest: on every tick of it no hit lands and his health never falls, and, at a view of 1, DANGER WAS CLOSE: hits reached him there that the rise's safety alone turned; the ride goes on past it`, () => {
    const faults: string[] = [];
    const turned: number[] = [];
    for (const m of momentsOf(view)) {
      const closing = m.chain[m.chain.length - ONCE];
      if (closing === undefined) {
        faults.push(`${where(m)}: no reward stood open after his answer`);
        continue;
      }
      const end = closing.tick0 + SAFE;
      // A hit is turned on a tick before the safety's end: the ticks inside it are those after the chain's and before that end.
      const inside = [closing, ...m.live].filter((s) => s.worldTick && s.tick1 < end);
      if (inside.length !== SAFE - ONCE) faults.push(`${where(m)}: ${inside.length} ticks of the world were ridden inside a safety that ends ${SAFE} ticks after the chain's`);
      if (!m.live.some((s) => s.tick1 >= end)) faults.push(`${where(m)}: the ride ended inside the safety`);
      let alone = NONE;
      for (const s of inside) {
        if (s.events.includes('riderHit') || s.counts1.landed !== s.counts0.landed) faults.push(`${where(m)}, tick ${s.tick1}: a hit landed inside the safety`);
        if (s.hp1 < s.hp0) faults.push(`${where(m)}, tick ${s.tick1}: his health fell from ${s.hp0} to ${s.hp1}`);
        // Turned by the rise's safety alone: past the safety and the contact interval that stood at his fall.
        if (s.tick1 >= m.fall.safe1 && s.tick1 >= m.fall.touch1) alone += s.counts1.turned - s.counts0.turned;
      }
      turned.push(alone);
    }
    expect(faults, shown(faults)).toEqual([]);
    if (view === 'one') expect(sum(turned), 'no hit was turned by the rise\'s safety alone after the chest: nothing is held').toBeGreaterThan(NONE);
  });

  it(`(7) G2, "Fall ... leads to Defeat"; G1, "Do not open a waiting card before the decision": from the same fall, the knight who answers Fall is refused the same inputs with the state unmoved, and his answer ends the run by death with the chest unopened and his build as it stood`, () => {
    const faults: string[] = [];
    for (const m of momentsOf(view)) {
      const steps = fallen(m.copy);
      const answer = steps[steps.length - ONCE];
      if (answer === undefined || answer.overlay1 === 'revive') {
        faults.push(`${where(m)}: the prompt still stands after ${steps.length} calls`);
        continue;
      }
      const refused = steps.slice(NONE, -ONCE);
      if (!refused.some((s) => same(s.sent, [{ type: 'cancel' }]))) faults.push(`${where(m)}: Cancel was never sent`);
      for (const s of refused) if (s.still !== true || s.end !== null) faults.push(`${where(m)}, gate ${s.gate}, sent ${JSON.stringify(s.sent)}: the state moved, the end ${s.end}`);
      const before = refused[refused.length - ONCE];
      if (before === undefined) {
        faults.push(`${where(m)}: Fall was taken on the first call`);
        continue;
      }
      if (!same(answer.sent, [FALL])) faults.push(`${where(m)}: the prompt closed on ${JSON.stringify(answer.sent)}`);
      if (answer.end !== 'death' || answer.overlay1 !== null) faults.push(`${where(m)}: after Fall the end is ${answer.end} and ${answer.overlay1} stands`);
      if (answer.rises1 !== NONE || answer.hp1 > NONE) faults.push(`${where(m)}: after Fall ${answer.rises1} rises, health ${answer.hp1}`);
      if (answer.waiting1.opened.includes(m.chest) || answer.open1 !== null || answer.events.some((e) => e.startsWith('chest'))) faults.push(`${where(m)}: after Fall the chest is opened, or ${answer.events.join(', ')}`);
      if (answer.waiting1.chests !== m.fall.waiting1.chests || answer.waiting1.queued !== m.fall.waiting1.queued) faults.push(`${where(m)}: after Fall ${answer.waiting1.chests} chests and ${answer.waiting1.queued} hands, ${m.fall.waiting1.chests} and ${m.fall.waiting1.queued} at his fall`);
      if (answer.build1 === null || answer.build1 !== before.build1) faults.push(`${where(m)}: Fall moved his build`);
    }
    expect(faults, shown(faults)).toEqual([]);
  });
});
