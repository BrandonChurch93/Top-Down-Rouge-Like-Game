// A HAND THAT WAITS AT A KNIGHT'S FALL, ON THE REAL LOOP (exact-rules G1 and G2, with F1). Row O3361 of the
// keeper's list (rev 312, Dec 12, 2026): "no ride meets a shot in flight, a pool, a chest or a queued hand
// at a knight's fall, so the two clauses of G2 of the exact rules are held on stubs alone". The chest is
// ./rise-chest-ride.test.ts; this file is the queued hand.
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
// WHY THIS FILE: ./rise-ride.test.ts holds the rise on the real loop with NOTHING waiting, and
// ./rise-chest-ride.test.ts with a chest touched; tests/sim/loop/gate.test.ts (the loop's) holds the order
// among stubs. No ride of the real loop met a hand queued under the prompt: a level's hand opens at the end
// of the tick that earns it, so one waits at a fall only where the gem that fills his level is taken on
// the very tick of his lethal hit (the field takes the gem in the tick's step 9, the hit lands in its step
// 10, the hand would open in its step 13).
//
// THE RIDES, on the bed's first level, each of the bed's seeds, every module the real one, by the bed's
// own save with the Revive bought and nothing more (no permanent rank: a knight of the full test ranks
// ends the bodies he rides at before they touch him, and falls inside no look at a view of 1). Each is
// ridden at the data's own start of the view and at a view of 1 BY NAME (ZOOM_NONE): the clauses are no
// clauses of the view.
//  - THE HUNTER (HandRider, below; a rider's reckoning and no rule: he reads the state, and what his level
//    still asks through the cards' own xpForNextLevel, and answers through inputs alone). He rides at the
//    nearest body (AtRider) till his health is no more than twice the largest hit he has taken; then he
//    keeps off as the bed's kiter (EveryTickRider) till it is four of them again. On every such low tick
//    on which the gems within two of his reaches hold what his level still asks, he looks ahead: on copies
//    of the state (structuredClone, taken up by resumeSim on the real modules) he rides a look's length
//    down each of a handful of courses (at each of the nearest gems out of his reach, at the nearest body,
//    standing, and the eight ways), and where a copy ends in his fall with the prompt up and a hand
//    queued, he rides that course. Where a course ends in his fall with the hand not yet earned, he
//    looks a second time. (Since row O969 a body stands at his circle and hits him only where he rides
//    into it; the hit that fells him comes when the safety of the hit before it ends; and the level is
//    paid most often by the death of the very body on him, a tick or two too late.) Down that course to
//    his first hit, then at a lying gem at a part of the whole tilt until a tick, then down that course
//    again: the tick and the part are sought, on copies, so that the gem comes in on the very tick of the
//    hit that fells him (pickups are step 9, the hits step 10 of one tick: src/sim/contract/README.md),
//    and he rides the first such course; the three legs together are no longer than one look. The look's length is the hit's own safety and his run-up and stop, of
//    the data; all his looks together spend no more ticks of copies than the ride's own cap. After his
//    rise he rides at the nearest body, two safeties of the rise long, and the ride ends there.
//  - UNDER THE PROMPT he sends, call by call: both answers turn by turn while the prompt's guard stands;
//    then every input the rules take under an overlay that is no answer of this prompt, Cancel first; then
//    Rise again. The hand that opens he answers as the bed's kiter does.
//  - THE FALLER: from a copy of the state taken at the fall (the same copy road), the same calls with Fall
//    for his answer.
//
// WHAT THE RIDES MEET (STATED: my probes p22 to p25 of Dec 12, 2026, in work/reports/rider_field_builder.md
// under that day; the clauses name no seed, no tick and no row):
//  - at a view of 1, on both seeds, he falls on the tick his level comes: the prompt stands with one hand
//    queued, none opened and no chest touched. At the data's own start he falls on both seeds with nothing
//    waiting: those rides are whole and no clause but (1) reads them.
//  - Clause (1) is red if the two rides at a view of 1, which no row of the data moves, meet no such fall:
//    it says so rather than hold nothing. At the data's own start the clauses hold over what the rides
//    meet; that they meet one there is the ride's chance at a row, and no clause asks it.
//
// DANGER CLOSE is measured, not assumed (as in ./rise-chest-ride.test.ts): the rider counts every hit that
// reached him as met, and as turned where a safety or the contact interval turned it away
// (rider.own.kinds). A hit met and turned on a tick at or past the safety and the contact interval that
// stood at his fall is turned by the rise's safety alone. Clause (6) is red if at a view of 1 no such hit
// is turned: it says so rather than hold "no hit lands" among no hits.
//
// NOT HELD HERE, and said so that no clause is read for more than it holds:
//  - a hand AND a chest at one fall (F1's whole order on one tick): a fall with a chest touched is no
//    moment of this file; tests/sim/loop/gate.test.ts holds the order among stubs;
//  - the boss's rest after a hand under the prompt ("Resume ... boss rest only with live simulation"): no
//    fight stands at these falls (./rise-ride.test.ts, clauses (19) to (23), holds the rest with nothing
//    waiting);
//  - what the hand deals and what its pick gives: the cards' own (tests/sim/cards/**); he answers the hand
//    as the bed does;
//  - what becomes of the queue after Defeat: the plan names none; clause (7) holds that no hand is shown;
//  - Pause over the prompt or the hand (the loop's: tests/sim/loop/gate.test.ts).
//
// No number of the game is typed here: the charge, the share of his most, the safety, the guard and the
// look's length are read from the data; the seeds and the start are the bed's; every count is of what the
// rides met.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, ZOOM_NONE, buildModules, createSim, resumeSim, ticksOf } from '../../../src/sim/index';
import type { InputBody, Modules, RunStart, Sim, State } from '../../../src/sim/index';
import { HIT_KINDS } from '../../../src/sim/rider/index';
import type { HitKind, KindCount } from '../../../src/sim/rider/index';
import { AtRider } from '../../sound/arms';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { LEVEL_LIMIT_MS } from './ride-limit';

vi.setConfig({ testTimeout: LEVEL_LIMIT_MS });

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
/** The most faults one clause prints. */
const SHOWN = 5;
/** The gems out of his reach he aims a course at: a handful of the rig. */
const AIMS = 3;

const SHARE = settingNumber('revive_health');
const SAFE = ticksOf(settingNumber('revive_safety_s'));
/** The prompt's guard, in calls of step(): the guard of a hand (the rider's pick; ./rise-ride.test.ts says where). */
const GUARD = ticksOf(settingNumber('card_input_delay_s'));
/** The look's length, in ticks: the safety a hit gives, and his run-up and his stop. */
const AHEAD = ticksOf(settingNumber('safety_after_hit_s')) + ticksOf(settingNumber('rider_accel_s')) + ticksOf(settingNumber('rider_stop_s'));
const LENGTH = ticksOf(data.level(start.level).lengthS);
/** The ride's cap, the bed's own: twice the level's length. All his looks together spend no more ticks of copies. */
const CAP = LENGTH + LENGTH;

/** The save of the rides: the bed's own, with the Revive bought. */
const SAVED: RunStart = { ...start, purchases: { ...start.purchases, revive: true } };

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

const far = (x: number, y: number): number => Math.sqrt(x * x + y * y);
const steer = (x: number, y: number): InputBody[] => [{ type: 'steer', x: Math.round(x * STEER_GRID) + NONE, y: Math.round(y * STEER_GRID) + NONE }];
const STAND = steer(NONE, NONE);
/** The eight ways: the four straight ones and the four between them. */
const SLANT = Math.sqrt(ONCE / (ONCE + ONCE));
const WAYS: readonly (readonly [number, number])[] = [[ONCE, NONE], [-ONCE, NONE], [NONE, ONCE], [NONE, -ONCE], [SLANT, SLANT], [SLANT, -SLANT], [-SLANT, SLANT], [-SLANT, -SLANT]];

/** A course of a look: at a gem, at a body, or one steady way (none is standing). */
type Course =
  | { kind: 'gem'; id: number }
  | { kind: 'body'; id: number }
  | { kind: 'steady'; x: number; y: number }
  /** Two legs: `first` (at `share` of the whole tilt) before the world tick `from`, `then` from it on. */
  | { kind: 'late'; from: number; share: number; first: Course; then: Course };
/** The parts of a whole tilt the leg at a gem is tried at: as many as the ways. */
const PARTS = WAYS.length;

/** What he sends down a course: straight at its gem or its body where it still is, else he stands. */
function along(state: State, c: Course, share: number = ONCE): InputBody[] {
  if (c.kind === 'late') return state.clock.tick < c.from ? along(state, c.first, c.share) : along(state, c.then);
  if (c.kind === 'steady') return steer(c.x * share, c.y * share);
  const at = state.rider.pos;
  const aim = c.kind === 'gem' ? state.field.gems.find((g) => g.id === c.id) : state.enemies.find((e) => e.id === c.id && !e.gone);
  if (aim === undefined) return STAND;
  const d = far(aim.pos.x - at.x, aim.pos.y - at.y);
  if (!(d > NONE)) return STAND;
  return steer(((aim.pos.x - at.x) / d) * share, ((aim.pos.y - at.y) / d) * share);
}

/** THE HUNTER (the header says how he rides). */
class HandRider {
  private readonly kiter: EveryTickRider;
  private readonly at: AtRider;
  /** The course he rides, once a look has shown his fall on it with a hand queued. */
  private going: Course | null = null;
  private hp: number | null = null;
  /** The largest hit he has taken. */
  private most = NONE;
  private low = false;
  /** How often he looked ahead, and the ticks of copies his looks have spent. */
  looks = NONE;
  spent = NONE;
  /** What his level still asks of experience, by the cards' own reckoning. */
  private readonly asks: (state: State) => number;

  constructor(seed: number, asks: (state: State) => number) {
    this.kiter = new EveryTickRider(seed);
    this.at = new AtRider(seed);
    this.asks = asks;
  }

  inputs(state: State): InputBody[] {
    if (state.run.overlay !== null) return this.kiter.inputs(state);
    if (this.hp !== null && state.rider.hp < this.hp) this.most = Math.max(this.most, this.hp - state.rider.hp);
    this.hp = state.rider.hp;
    if (state.stats.rises > NONE) return this.at.inputs(state);
    if (this.going !== null) return along(state, this.going);
    // Low: no more health than two of the largest hit he has taken; he is whole again at four of them.
    const two = this.most + this.most;
    if (!this.low && this.most > NONE && state.rider.hp <= two) this.low = true;
    else if (this.low && state.rider.hp > two + two) this.low = false;
    if (!this.low) return this.at.inputs(state);
    const away = this.kiter.inputs(state);
    // Ripe: the gems within two of his reaches hold what his level still asks.
    const from = state.rider.pos;
    const reach = state.build.derived.pickupRadius;
    let near = NONE;
    const lying: { id: number; d: number }[] = [];
    for (const g of state.field.gems) {
      const d = far(g.pos.x - from.x, g.pos.y - from.y);
      if (d <= reach + reach) near += g.xp * state.build.derived.xpMult;
      if (d > reach) lying.push({ id: g.id, d });
    }
    if (near < this.asks(state) || this.spent >= CAP) return away;
    // The look ahead: down each course on a copy; does he fall with a hand queued?
    this.looks += ONCE;
    lying.sort((a, b) => a.d - b.d || a.id - b.id);
    const courses: Course[] = lying.slice(NONE, AIMS).map((g) => ({ kind: 'gem', id: g.id }));
    let body: Body | undefined;
    for (const e of state.enemies) {
      if (e.gone) continue;
      if (body === undefined || far(e.pos.x - from.x, e.pos.y - from.y) < far(body.pos.x - from.x, body.pos.y - from.y)) body = e;
    }
    if (body !== undefined) courses.push({ kind: 'body', id: body.id });
    courses.push({ kind: 'steady', x: NONE, y: NONE });
    for (const [x, y] of WAYS) courses.push({ kind: 'steady', x, y });
    /** The courses of this look that ended in his fall with the hand not yet earned. */
    const fells: Course[] = [];
    for (const c of courses) {
      const fork = resumeSim(structuredClone(state), buildModules());
      for (let n = NONE; n < AHEAD; n++) {
        fork.step(along(fork.state, c));
        this.spent += ONCE;
        const o = fork.state.run.overlay;
        if (o !== null && o.kind === 'revive' && fork.state.xp.handQueue.length > NONE && fork.state.field.touchedChests.length === NONE) {
          this.going = c;
          return along(state, c);
        }
        if (o !== null && o.kind === 'revive') fells.push(c);
        if (o !== null || fork.state.run.end !== null || fork.state.rider.hp <= NONE) break;
      }
    }
    // The second look (the header says why): down a course that fell to his first hit, then at a lying gem at a
    // part of the whole tilt until a tick, then down that course again; all inside one look's length.
    const gems = courses.filter((c) => c.kind === 'gem');
    for (const fell of fells) {
      const lead = resumeSim(structuredClone(state), buildModules());
      let hit: number | null = null;
      for (let n = NONE; n < AHEAD && hit === null; n++) {
        const hp = lead.state.rider.hp;
        lead.step(along(lead.state, fell));
        this.spent += ONCE;
        if (lead.state.run.overlay !== null || lead.state.run.end !== null || lead.state.rider.hp <= NONE) break;
        if (lead.state.rider.hp < hp) hit = n + ONCE;
      }
      if (hit === null) continue;
      const from = lead.state.clock.tick;
      for (const gem of gems) {
        for (let part = PARTS; part > NONE; part--) {
          const share = part / PARTS;
          const leg = resumeSim(structuredClone(lead.state), buildModules());
          for (let s = hit + ONCE; s < AHEAD; s++) {
            if (this.spent >= CAP) return away;
            leg.step(along(leg.state, gem, share));
            this.spent += ONCE;
            if (leg.state.run.overlay !== null || leg.state.run.end !== null || leg.state.rider.hp <= NONE) break;
            const back: Course = { kind: 'late', from, share: ONCE, first: fell, then: { kind: 'late', from: leg.state.clock.tick, share, first: gem, then: fell } };
            const fork = resumeSim(structuredClone(leg.state), buildModules());
            for (let n = s; n < AHEAD; n++) {
              fork.step(along(fork.state, back));
              this.spent += ONCE;
              const o = fork.state.run.overlay;
              if (o !== null && o.kind === 'revive' && fork.state.xp.handQueue.length > NONE && fork.state.field.touchedChests.length === NONE) {
                this.going = back;
                return along(state, back);
              }
              if (o !== null || fork.state.run.end !== null || fork.state.rider.hp <= NONE) break;
            }
          }
        }
      }
    }
    return away;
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

/** A hand as the queue and the overlay name it: the level it was earned at and the experience paid for it. */
interface Owed { level: number; cost: number }

/** What the watch reads of the rewards that wait and of the hands shown. */
interface Waiting { chests: number; opened: number[]; touched: number[]; hands: Owed[]; shown: number }
const waitingOf = (state: State): Waiting => ({
  chests: state.field.chests.length,
  opened: state.field.chests.filter((c) => c.opened).map((c) => c.id),
  touched: [...state.field.touchedChests],
  hands: state.xp.handQueue.map((h) => ({ level: h.level, cost: h.cost })),
  shown: state.xp.handsShown,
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
  level0: number;
  level1: number;
  overlay0: string | null;
  overlay1: string | null;
  /** The hand of the hand overlay that stands after the call: its number among the hands shown, and what it was owed for. */
  hand1: (Owed & { handNo: number }) | null;
  waiting0: Waiting;
  waiting1: Waiting;
  /** His safety, the revive's own safety and the contact interval after the call. */
  safe1: number;
  aura1: number;
  touch1: number;
  rises1: number;
  counts0: Counts;
  counts1: Counts;
  /** The events of the call by their type; a hand's with its number, a level's with its level. */
  events: string[];
  end: string | null;
  /** Whether the call left the state as it found it, the gate's clock aside. Read under the prompt alone. */
  still: boolean | null;
  /** The build after the call, as text. Read under the prompt alone. */
  build1: string | null;
}

interface HandRide {
  steps: Step[];
  /** The rider's own taking of an answer that closed the prompt with no end: what waited before and after it. */
  rises: { before: Waiting; after: Waiting }[];
  /** His falls onto the prompt: the step's place in `steps`, and a copy of the state right after it. */
  falls: { step: number; copy: State }[];
  looks: number;
}

/** The real modules, one call of them watched: nothing of what they do is changed. */
function watched(out: HandRide): Modules {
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

/** An event by its type; a hand's with its number, a level's with its level. */
function named(e: { type: string }): string {
  if (e.type === 'levelEarned') return `${e.type} ${String((e as unknown as { level: number }).level)}`;
  if (e.type.startsWith('hand')) return `${e.type} ${String((e as unknown as { handNo: number }).handNo)}`;
  return e.type;
}

/** One call, told: `inputs` gives what is sent where no revive prompt stands. */
function told(sim: Sim, answer: InputBody, tried: { n: number }, inputs: (state: State) => InputBody[]): Step {
  const before = sim.state;
  const prompt = before.run.overlay !== null && before.run.overlay.kind === 'revive';
  const gate = before.run.gateTick;
  const tick0 = before.clock.tick;
  const hp0 = before.rider.hp;
  const level0 = before.xp.level;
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
    level0, level1: state.xp.level,
    overlay0, overlay1: overlay === null ? null : overlay.kind,
    hand1: overlay !== null && overlay.kind === 'hand' ? { handNo: overlay.handNo, level: overlay.level, cost: overlay.cost } : null,
    waiting0, waiting1: waitingOf(state),
    safe1: state.rider.safetyUntil, aura1: state.rider.reviveSafetyUntil, touch1: state.rider.contactUntil, rises1: state.stats.rises,
    counts0, counts1: countsOf(state),
    events: report.events.map(named),
    end: state.run.end === null ? null : state.run.end.route,
    still: frame0 === null ? null : frame(state) === frame0,
    build1: prompt ? JSON.stringify(state.build) : null,
  };
}

function ride(view: View, seed: number): HandRide {
  const out: HandRide = { steps: [], rises: [], falls: [], looks: NONE };
  const sim = createSim(BEGUN[view], seed, 'computer', watched(out));
  const knight = new HandRider(seed, (state) => sim.modules.cards.xpForNextLevel(state, sim.ctx) - state.xp.current);
  const tried = { n: NONE };
  /** The ride's end: two safeties of the rise past the first live call after it. */
  let stop: number | null = null;
  // The cap is the bed's own, twice the level's length; a ride ends before it, by its run or at its stop.
  for (let n = NONE; n < CAP && sim.state.run.end === null; n++) {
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
const ridden = new Map<string, HandRide>();
function rideOf(view: View, seed: number): HandRide {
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

/** A fall at which a hand waited and no chest, and what followed it. */
interface Moment {
  seed: number;
  r: HandRide;
  copy: State;
  fall: Step;
  /** The hands queued at his fall, the oldest first. */
  owed: Owed[];
  /** The calls begun under the prompt, the answer's the last. */
  under: Step[];
  /** The calls begun under a reward after the answer, the closing one the last; and the live calls after them. */
  chain: Step[];
  live: Step[];
}

/**
 * The falls of a view's rides at which a hand waited and no chest. Where the ride did not go on as the
 * rules say (no call under the prompt, no reward open after his answer, no live call after it) the list
 * that would hold it is empty: clause (1) says so by `shape`, and each clause that reads such a list says
 * what it lacks.
 */
function momentsOf(view: View): Moment[] {
  const out: Moment[] = [];
  for (const seed of BED_SEEDS) {
    const r = rideOf(view, seed);
    for (const f of r.falls) {
      const fall = r.steps[f.step]!;
      if (fall.waiting1.hands.length === NONE || fall.waiting1.touched.length !== NONE) continue;
      const rest = r.steps.slice(f.step + ONCE);
      const answered = rest.findIndex((s) => s.overlay0 !== 'revive');
      const under = answered < NONE ? rest : rest.slice(NONE, answered);
      const after = answered < NONE ? [] : rest.slice(answered);
      const closed = after.findIndex((s) => s.overlay0 === null);
      const chain = closed < NONE ? after : after.slice(NONE, closed);
      const live = closed < NONE ? [] : after.slice(closed);
      out.push({ seed, r, copy: f.copy, fall, owed: fall.waiting1.hands, under, chain, live });
    }
  }
  return out;
}

const shown = (faults: readonly string[]): string => `${faults.length} such; the first: ${faults.slice(NONE, SHOWN).join('; ')}`;
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const sum = (list: readonly number[]): number => list.reduce((a, b) => a + b, NONE);
const where = (m: Moment): string => `seed ${m.seed}, fall at tick ${m.fall.tick1}, ${m.owed.length} hands queued`;
/** How a fall with a hand went on, where it is not: calls under the prompt, then under a reward, then live ones. */
const shape = (m: Moment): string | null => (m.under.length > NONE && m.chain.length > NONE && m.live.length > NONE ? null : `${where(m)}: ${m.under.length} calls under the prompt, ${m.chain.length} under a reward after it and ${m.live.length} live after that: each is at least one where a hand waits`);
/** The hand events of a call. */
const handEvents = (s: Step): string[] => s.events.filter((e) => e.startsWith('hand'));

describe.each(VIEWS.map((view) => ({ view, name: VIEW_NAME[view] })))('a hand that waits at a knight\'s fall, on the real loop, at $name', ({ view }) => {
  it(`(1) the rides are whole and, at a view of 1, A HAND WAITS AT A FALL: on each seed he falls onto the prompt and rises once; where a hand waits there it was earned on the tick of his fall, stores the level he reached, and is not shown`, () => {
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
      if (m.fall.waiting0.hands.length !== NONE) faults.push(`${where(m)}: ${m.fall.waiting0.hands.length} hands waited before the call of his fall`);
      if (!m.fall.worldTick || m.fall.tick1 !== m.fall.tick0 + ONCE) faults.push(`${where(m)}: the call of his fall ran no one tick of the world`);
      // One hand for each level of that tick, the oldest first, each storing the level reached.
      const levels = m.owed.map((h) => h.level);
      const earned = m.owed.map((_, i) => m.fall.level0 + ONCE + i);
      if (!same(levels, earned) || m.fall.level1 !== m.fall.level0 + m.owed.length) faults.push(`${where(m)}: the hands store the levels ${levels.join(', ')}; he went from level ${m.fall.level0} to ${m.fall.level1}`);
      for (const level of earned) if (!m.fall.events.includes(`levelEarned ${level}`)) faults.push(`${where(m)}: the call of his fall told no level ${level}: ${m.fall.events.join(', ')}`);
      if (m.fall.waiting1.shown !== m.fall.waiting0.shown || m.fall.hand1 !== null || handEvents(m.fall).length !== NONE) faults.push(`${where(m)}: a hand is shown at his fall: ${m.fall.waiting0.shown} shown before, ${m.fall.waiting1.shown} after, ${handEvents(m.fall).join(', ')}`);
      if (m.r.looks === NONE) faults.push(`${where(m)}: he never looked ahead`);
    }
    expect(faults, shown(faults)).toEqual([]);
    if (view === 'one') expect(moments.length, 'at a view of 1 no ride meets a hand waiting at a fall: nothing is held').toBeGreaterThan(NONE);
  });

  it(`(2) G1, "Do not open a waiting card before the decision"; "Back never chooses Fall": under the prompt's guard both answers, and after it every input that is no answer of the prompt, leave the state as it stood, the hand queued and not shown`, () => {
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
        if (handEvents(s).length !== NONE) faults.push(`${at}: ${s.events.join(', ')}`);
      }
    }
    expect(faults, shown(faults)).toEqual([]);
  });

  it(`(3) G2, "Preserve ... any chests and queued hands": the rise itself, the rider's own taking of the answer, shows no hand and leaves the queue, hand by hand, and the chests as they waited`, () => {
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

  it(`(4) G2, "after any pending cards or touched chest"; F1, "Resolve a revive, ... then the earned card queue": in the call of his answer he rises with the data's share of his most and the oldest hand that waited opens, the next one shown, with no tick of the world between`, () => {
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
      const next = m.fall.waiting1.shown + ONCE;
      const oldest = m.owed[NONE]!;
      const up = answer.hand1;
      if (answer.overlay1 !== 'hand' || up === null || up.handNo !== next || up.level !== oldest.level || up.cost !== oldest.cost) faults.push(`${where(m)}: after his answer ${answer.overlay1} stands, ${JSON.stringify(up)}; the oldest that waited is ${JSON.stringify(oldest)}, the next to show is hand ${next}`);
      if (!same(handEvents(answer), [`handOpened ${next}`])) faults.push(`${where(m)}: the answer's call told ${answer.events.join(', ')}`);
      if (!same(answer.waiting1.hands, m.owed.slice(ONCE)) || answer.waiting1.shown !== next) faults.push(`${where(m)}: after his answer ${JSON.stringify(answer.waiting1.hands)} wait and ${answer.waiting1.shown} are shown; ${JSON.stringify(m.owed)} waited at his fall with ${m.fall.waiting1.shown} shown`);
      if (answer.waiting1.chests !== m.fall.waiting1.chests || answer.waiting1.touched.length !== NONE || answer.level1 !== m.fall.level1) faults.push(`${where(m)}: ${answer.waiting1.chests} chests, ${answer.waiting1.touched.length} touched and level ${answer.level1} after; ${m.fall.waiting1.chests} chests and level ${m.fall.level1} at his fall`);
    }
    expect(faults, shown(faults)).toEqual([]);
  });

  it(`(5) G2, "Resume safety ... only with live simulation, after any pending cards or touched chest": no tick of the world runs under the hands, every hand that waited is shown in its turn, and when the last closes onto live play the whole revive_safety_s lies ahead of him, his safety and the revive's own`, () => {
    const faults: string[] = [];
    for (const m of momentsOf(view)) {
      const closing = m.chain[m.chain.length - ONCE];
      if (closing === undefined) {
        faults.push(`${where(m)}: no reward stood open after his answer`);
        continue;
      }
      for (const s of m.chain) {
        if (s.overlay0 !== 'hand') faults.push(`${where(m)}, gate ${s.gate}: the call began under the ${s.overlay0}`);
        if (s.tick0 !== m.fall.tick1) faults.push(`${where(m)}, gate ${s.gate}: the call under the ${s.overlay0} began at tick ${s.tick0}`);
        if (s !== closing && (s.worldTick || s.tick1 !== s.tick0)) faults.push(`${where(m)}, gate ${s.gate}: a tick of the world ran under the ${s.overlay0}`);
      }
      if (closing.overlay1 !== null || !closing.worldTick || closing.tick1 !== closing.tick0 + ONCE) faults.push(`${where(m)}: the chain closed onto ${closing.overlay1}, a world tick ${closing.worldTick}, tick ${closing.tick0} to ${closing.tick1}`);
      if (closing.safe1 !== closing.tick0 + SAFE) faults.push(`${where(m)}: his safety stands till ${closing.safe1}, the chain closed at ${closing.tick0} and the safety is ${SAFE} ticks`);
      if (closing.aura1 !== closing.tick0 + SAFE) faults.push(`${where(m)}: the revive's own safety stands till ${closing.aura1}, the chain closed at ${closing.tick0} and the safety is ${SAFE} ticks`);
      // Every hand that waited at his fall was opened once, in the queue's order, before the world went on.
      const answer = m.under[m.under.length - ONCE];
      const opened = [...(answer === undefined ? [] : [answer]), ...m.chain].flatMap((s) => s.events.filter((e) => e.startsWith('handOpened')));
      const owed = m.owed.map((_, i) => `handOpened ${m.fall.waiting1.shown + ONCE + i}`);
      if (!same(opened.slice(NONE, owed.length), owed)) faults.push(`${where(m)}: before the world went on the calls told ${opened.join(', ')}; owed were ${owed.join(', ')}`);
      if (closing.waiting1.hands.length !== NONE || closing.waiting1.shown !== m.fall.waiting1.shown + opened.length) faults.push(`${where(m)}: after the chain ${JSON.stringify(closing.waiting1)}; ${opened.length} hands were opened since his fall`);
    }
    expect(faults, shown(faults)).toEqual([]);
  });

  it(`(6) G2, the safety after the hand: on every tick of it no hit lands and his health never falls, and, at a view of 1, DANGER WAS CLOSE: hits reached him there that the rise's safety alone turned; the ride goes on past it`, () => {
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
    if (view === 'one') expect(sum(turned), 'no hit was turned by the rise\'s safety alone after the hand: nothing is held').toBeGreaterThan(NONE);
  });

  it(`(7) G2, "Fall ... leads to Defeat"; G1, "Do not open a waiting card before the decision": from the same fall, the knight who answers Fall is refused the same inputs with the state unmoved, and his answer ends the run by death with no hand shown, his level and his build as they stood`, () => {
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
      if (answer.waiting1.shown !== m.fall.waiting1.shown || answer.hand1 !== null || handEvents(answer).length !== NONE) faults.push(`${where(m)}: after Fall ${answer.waiting1.shown} hands are shown, ${m.fall.waiting1.shown} at his fall; ${answer.events.join(', ')}`);
      if (answer.waiting1.chests !== m.fall.waiting1.chests || answer.level1 !== m.fall.level1) faults.push(`${where(m)}: after Fall ${answer.waiting1.chests} chests and level ${answer.level1}; ${m.fall.waiting1.chests} and ${m.fall.level1} at his fall`);
      if (answer.build1 === null || answer.build1 !== before.build1) faults.push(`${where(m)}: Fall moved his build`);
    }
    expect(faults, shown(faults)).toEqual([]);
  });
});
