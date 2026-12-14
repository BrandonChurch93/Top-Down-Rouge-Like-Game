// THE SAFETY WHEN THE REWARDS CLOSE, ON THE REAL LOOP (exact-rules J24, with B5, D8 and F1). My own next
// row by rule 24 (6), named to the keeper on Dec 12, 2026.
//
// WHAT THE PLAN SAYS:
//  - game-plan/GAME-PLAN-exact-rules.md l.29, B5: "When the last overlay in a card or chest chain closes and
//    combat actually restarts, make the rider safe from damage for `overlay_safety_s`. The window runs only
//    during live play. Do not add time for each overlay in the chain or shorten a longer safety window
//    already earned. Pause alone gives no safety (`LR60`)."
//  - l.61, D8: "Then open any queued touched chest, then any queued hand, or return to live play with the B5
//    rider safety window (`overlay_safety_s`)."
//  - l.79, F1: "Resolve a revive, then an eligible touched chest, then the earned card queue before letting
//    combat proceed."
//  - l.230, J24, "Chained chest and hand": "A chest and card were queued with danger close by" | "Collect,
//    resolve the hand and resume; then pause and unpause" | "No live frame and no new safety between chest
//    and card. One new 0.4 s safety window starts on the first live frame after the hand. Pause itself adds
//    no fresh safety."
//  - game-plan/GAME-PLAN-systems.md l.107: "When a hand or a chest closes and play starts again, he cannot
//    be hurt for `overlay_safety_s`; not after Pause, which the rider opens at will (LR60)."
//
// WHY THIS FILE: the rule is held on stages alone. ./hurt.test.ts holds the rider's own door
// (rider.rewardsClosed) on a made state; ./../field/loop.test.ts and tests/sim/loop/gate.test.ts (the
// loop's) hold the order and the one call among stubs. No ride of the real loop held that a knight in a
// crowd is in fact not hurt when his hand closes, that a hand behind a chest opens with no tick between,
// or that Pause gives him nothing.
//
// THE RIDES, on the bed's first level, each of the bed's seeds, every module the real one:
//  - THE FIGHTER: the knight who rides at the nearest body from his first step (AtRider) and answers every
//    reward as the bed's riders do, kept alive by the start's own switch (RunStart.keptAlive: a hit lands,
//    is counted and starts its timers as ever, and his health never falls under 1), so that he rides the
//    whole level in the crowd and meets every reward of it with danger close. He is ridden at the data's
//    own start of the view and at a view of 1 BY NAME (ZOOM_NONE): the clauses are no clauses of the view.
//  - THE PAUSER: the fighter at the data's own start, who also pauses, in calls of his own (Pause, a call
//    with nothing, Resume with his steer), before every world tick on which the fighter was hit and on the
//    tick right after each of the fighter's rewards closed onto live play: where a fresh safety would turn
//    a hit away, and where a window runs.
//  - THE CONTROL: the fighter at a view of 1 on a module set, built here, whose rider answers the loop's
//    call `rewardsClosed` with nothing; he is ridden till the first hit that lands inside a window.
//  - THE CONTROL OF PAUSE: the pauser on a module set, built here, where the call that resumes gives him
//    the reward's window (the rider's own answer, called there); he is ridden till his ride is the
//    fighter's no more.
//  - THE CONTROL OF THE CHAIN: the fighter at a view of 1 on a module set, built here, where the window is
//    given at every closing of a reward, onto another too; he is ridden till a reward closes onto another
//    and his safety moves there.
//
// A REWARD CLOSES, in the watch's words: a hand or a chest stood open before a call and does not after it.
// It closes ONTO ANOTHER where another reward stands open after the call and either one waited before it
// (a touched chest, a queued hand) or the call ran no world tick; else it closes ONTO LIVE PLAY. (A reward
// that waited may be taken off its queue unopened, by the cards' and the chests' own rules; live play then
// goes on, and the watch reads it so.)
//
// DANGER CLOSE is measured, not assumed: the rider counts every hit that reached him as met, and as turned
// where a safety or the contact interval turned it away (rider.own.kinds, the rider's own count; the
// rider's tests read it so). A hit met and turned on a tick at or past the safety and the contact interval
// that stood BEFORE the reward closed, while his safety stood at the window's end and nothing else had
// moved it, is turned by the reward's window alone. Clause (1) is red on a ride with none such: it says so
// rather than hold nothing.
//
// WHAT THE RIDES MEET, row by row of the view (STATED: my probes of Dec 12, 2026, in
// work/reports/rider_field_builder.md under that day; the clauses name no row):
//  - at the row the data stores, a hand waits behind a CHEST on one seed (J24's own case) and a hand behind
//    a hand on the other; at a view of 1 a hand waits behind a hand on both seeds; at the two other rows of
//    the view one seed meets a hand behind a hand, or two hands behind chests, and the other seed none.
//    Clause (5) holds every such chain the rides meet, and clause (8) is red if the two rides at a view of
//    1, which no row of the data moves, meet none. That a hand waits behind a CHEST is asked by no clause:
//    it is the ride's chance at a row, and a clause that asked it would be true at that row alone.
//  - with the rider's answer taken out a hit lands inside a window at every row of the view, on both seeds.
//
// NOT HELD HERE, and said so that no clause is read for more than it holds:
//  - the safety after a Rise again whose prompt closed onto a reward (G2; ./rise-ride.test.ts holds the
//    rise with nothing waiting): a knight kept alive never falls;
//  - a chest with a recipe's choice, Redraw, Hold, Reroll and Banish: he answers as the bed does;
//  - Pause over an open reward (the loop's: tests/sim/loop/gate.test.ts) and Pause's prompts
//    (tests/sim/integration/pause-ends.test.ts);
//  - a reward that closes onto the run's end;
//  - that Resume runs a world tick in its own call: the pauser's ride is the fighter's at every world tick
//    only if it does, and no clause says it apart.
//
// No number of the game is typed here: the window is the data's `overlay_safety_s`, the seeds and the start
// are the bed's, and every count is of what the rides met.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, buildModules, createSim, ticksOf } from '../../../src/sim/index';
import type { InputBody, Modules, RunStart, State } from '../../../src/sim/index';
import { HIT_KINDS } from '../../../src/sim/rider/index';
import type { HitKind, KindCount } from '../../../src/sim/rider/index';
import { AtRider } from '../../sound/arms';
import { BED_SEEDS, data, realModules, start } from '../integration/bed';
import { LEVEL_LIMIT_MS } from './ride-limit';

vi.setConfig({ testTimeout: LEVEL_LIMIT_MS });

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
/** The calls of one pause of the pauser: Pause, the call under it, Resume. */
const CALLS_A_PAUSE = 3;
/** The most faults one clause prints. */
const SHOWN = 5;

/** The window of a closed reward, in world ticks. */
const OVER = ticksOf(settingNumber('overlay_safety_s'));

/** The two views the fighter is ridden at. */
type View = 'own' | 'one';
const KEPT: Record<View, RunStart> = {
  own: { ...start, keptAlive: true },
  one: { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE },
};
const VIEW_NAME: Record<View, string> = { own: 'the data\'s own start of the view', one: 'a view of 1 by name' };
const VIEWS: readonly View[] = ['own', 'one'];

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

/** The revive prompt: no reward. A knight kept alive never meets it. */
const PROMPT = 'the revive prompt';

/** The open overlay, by its kind and its number; null with none open. */
function openOf(state: State): string | null {
  const overlay = state.run.overlay;
  if (overlay === null) return null;
  return overlay.kind === 'hand' ? `hand ${overlay.handNo}` : overlay.kind === 'chest' ? `chest ${overlay.chestId}` : PROMPT;
}

/** What a world tick left of the knight and the field about him: what two rides are compared by. */
function readOf(state: State): string {
  const r = state.rider;
  return JSON.stringify({
    tick: state.clock.tick, at: r.pos, vel: r.vel, hp: r.hp, safetyUntil: r.safetyUntil, contactUntil: r.contactUntil,
    counts: countsOf(state), taken: state.stats.hitsTaken, bodies: state.enemies.length, open: openOf(state),
  });
}

/** A world tick's reading without the safety: what the control and the fighter are compared by. */
function unsafe(read: string): string {
  const { safetyUntil: _dropped, ...rest } = JSON.parse(read) as Record<string, unknown>;
  void _dropped;
  return JSON.stringify(rest);
}

/** One call of step() told by the watch. */
interface Step {
  /** The gate's clock before the call, and the world's before and after it. */
  gate: number;
  tick0: number;
  tick1: number;
  worldTick: boolean;
  /** A call of the pauser's own: Pause, the call under it, Resume. */
  paused: boolean;
  open0: string | null;
  open1: string | null;
  /** The rewards that waited before the call: the touched chests and the queued hands (an open one is in neither). */
  waiting0: number;
  /** His safety before and after the call, and the contact interval before it. */
  safe0: number;
  safe1: number;
  touch0: number;
  hp0: number;
  hp1: number;
  counts0: Counts;
  counts1: Counts;
  taken0: number;
  taken1: number;
  /** The hits the call told (riderHit). */
  told: number;
  /** Whether the run is in live play after the call, and its end. */
  live: boolean;
  end: string | null;
  /** readOf after a call that ran a world tick; '' after any other. */
  read: string;
}

interface Plan {
  modules: Modules;
  /** The world's ticks before whose call the knight pauses; null for a knight who never does. */
  pauseAt: ReadonlySet<number> | null;
  /** Told before each Resume is sent; null where none listens. */
  resumed: (() => void) | null;
  /** End the ride at the first hit that lands inside the window of a closed reward. */
  toFirstHitInside: boolean;
  /** End the ride at the first world tick whose reading is not this ride's, tick for tick; null to ride on. */
  apartFrom: readonly string[] | null;
  /** End the ride at the first call this is true of; null to ride on. */
  stopAt: ((s: Step) => boolean) | null;
}

/** A knight who rides on to his run's end, on the real modules. */
const WHOLE = { resumed: null, toFirstHitInside: false, apartFrom: null, stopAt: null } as const;

/** A reward stood open before the call and does not after it. */
const closed = (s: Step): boolean => s.open0 !== null && s.open0 !== PROMPT && s.open1 !== s.open0;
/** It closed onto another reward: one waited before the call, or the call ran no world tick. */
const closedOntoOne = (s: Step): boolean => closed(s) && s.open1 !== null && (s.waiting0 > NONE || !s.worldTick);
/** It closed onto live play, and the run goes on. */
const closedToLive = (s: Step): boolean => closed(s) && !closedOntoOne(s) && s.live && s.end === null;

function ride(begun: RunStart, seed: number, plan: Plan): Step[] {
  const sim = createSim(begun, seed, 'computer', plan.modules);
  const rider = new AtRider(seed);
  const steps: Step[] = [];
  const one = (sent: InputBody[], paused: boolean): Step => {
    const b = sim.state;
    const before = {
      gate: b.run.gateTick, tick0: b.clock.tick, open0: openOf(b), waiting0: b.field.touchedChests.length + b.xp.handQueue.length,
      safe0: b.rider.safetyUntil, touch0: b.rider.contactUntil, hp0: b.rider.hp, counts0: countsOf(b), taken0: b.stats.hitsTaken,
    };
    const report = sim.step(sent);
    const a = sim.state;
    const step: Step = {
      ...before, paused, tick1: a.clock.tick, worldTick: report.worldTick, open1: openOf(a), safe1: a.rider.safetyUntil, hp1: a.rider.hp,
      counts1: countsOf(a), taken1: a.stats.hitsTaken, told: report.events.filter((e) => e.type === 'riderHit').length,
      live: a.run.phase === 'live', end: a.run.end === null ? null : a.run.end.route, read: report.worldTick ? readOf(a) : '',
    };
    steps.push(step);
    return step;
  };
  // A ride ends with its run; the cap is the bed's own, twice the level's length, and is never met by a run that ends.
  const length = ticksOf(data.level(begun.level).lengthS);
  const cap = length + length;
  const pausedAt = new Set<number>();
  /** The last reward that closed onto live play: the tick it stood on and the safety that stood before it. */
  let from: Step | null = null;
  let worldTicks = NONE;
  const apart = (s: Step): boolean => {
    if (!s.worldTick) return false;
    worldTicks += ONCE;
    return plan.apartFrom !== null && plan.apartFrom[worldTicks - ONCE] !== s.read;
  };
  while (steps.length < cap && sim.state.run.end === null) {
    const state = sim.state;
    if (plan.pauseAt !== null && state.run.overlay === null && plan.pauseAt.has(state.clock.tick) && !pausedAt.has(state.clock.tick)) {
      pausedAt.add(state.clock.tick);
      one([{ type: 'pause' }], true);
      one([], true);
      plan.resumed?.();
      if (apart(one([{ type: 'resume' }, ...rider.inputs(sim.state)], true))) break;
      continue;
    }
    const s = one(rider.inputs(state), false);
    if (closedToLive(s)) from = s;
    if (apart(s)) break;
    if (plan.stopAt !== null && plan.stopAt(s)) break;
    if (plan.toFirstHitInside && from !== null && s.worldTick && s.tick1 < from.tick0 + OVER && s.counts1.landed > s.counts0.landed) break;
  }
  return steps;
}

/** Each ride is ridden once, by the first clause that asks for it. */
const ridden = new Map<string, Step[]>();
function once(key: string, make: () => Step[]): Step[] {
  let got = ridden.get(key);
  if (got === undefined) {
    got = make();
    ridden.set(key, got);
  }
  return got;
}

const fighter = (view: View, seed: number): Step[] => once(`fighter ${view} ${seed}`, () => ride(KEPT[view], seed, { ...WHOLE, modules: buildModules(), pauseAt: null }));

/** The world's ticks the pauser pauses before, read from his twin's ride. */
function pausesOf(twin: readonly Step[]): Set<number> {
  const at = new Set<number>();
  for (const s of twin) {
    // Before a tick he was hit on, where no reward stood open before it (Pause over a reward is the loop's).
    if (s.worldTick && s.open0 === null && s.counts1.landed > s.counts0.landed) at.add(s.tick0);
    // Right after a reward closed onto live play, where nothing opened in that same call.
    if (closedToLive(s) && s.open1 === null) at.add(s.tick1);
  }
  return at;
}
const pauser = (seed: number): Step[] => once(`pauser ${seed}`, () => ride(KEPT.own, seed, { ...WHOLE, modules: buildModules(), pauseAt: pausesOf(fighter('own', seed)) }));

/** The real modules, the rider's answer to the loop's call when the rewards close taken out: the control's. */
function withoutTheWindow(): Modules {
  const real = buildModules();
  return { ...real, rider: { ...real.rider, rewardsClosed() {} } };
}
const control = (seed: number): Step[] => once(`control ${seed}`, () => ride(KEPT.one, seed, { ...WHOLE, modules: withoutTheWindow(), pauseAt: null, toFirstHitInside: true }));

/** The world ticks' readings of a ride, in their order. */
const readsOf = (steps: readonly Step[]): string[] => steps.filter((s) => s.worldTick).map((s) => s.read);

/**
 * The real modules, but a Pause that gives the reward's window: the rider's own answer to the loop's call is
 * made in the call that resumes, before its world tick. The second control's.
 */
function pauseControl(seed: number): Step[] {
  return once(`pause control ${seed}`, () => {
    const real = buildModules();
    let owed = false;
    const modules: Modules = {
      ...real,
      rider: {
        ...real.rider,
        steer(state, ctx, input) {
          if (owed) real.rider.rewardsClosed(state, ctx);
          owed = false;
          real.rider.steer(state, ctx, input);
        },
      },
    };
    const twin = fighter('own', seed);
    return ride(KEPT.own, seed, { modules, pauseAt: pausesOf(twin), resumed: () => { owed = true; }, toFirstHitInside: false, apartFrom: readsOf(twin), stopAt: null });
  });
}

/** A reward that closed onto live play, with the world ticks of its window. */
interface Closing {
  step: Step;
  /** The world's tick the reward stood on. */
  tick: number;
  /** The calls that ran a world tick after that tick and before the window's end. */
  inside: Step[];
  /** The call that ran the first world tick past the window; undefined where the ride ended before it. */
  edge: Step | undefined;
}

function closingsOf(steps: readonly Step[]): Closing[] {
  const out: Closing[] = [];
  steps.forEach((step, i) => {
    if (!closedToLive(step)) return;
    const tick = step.tick0;
    const inside: Step[] = [];
    let edge: Step | undefined;
    for (let j = i; j < steps.length; j++) {
      const s = steps[j]!;
      if (!s.worldTick) continue;
      if (s.tick1 >= tick + OVER) {
        edge = s;
        break;
      }
      inside.push(s);
    }
    out.push({ step, tick, inside, edge });
  });
  return out;
}

/**
 * The hits met inside the window that nothing but the window turned: on a tick past the safety and the
 * contact interval that stood before the reward closed, while his safety stood at the window's end and
 * nothing else had moved it. A hit that lands, or one the weapons' shield turns into nothing, starts timers
 * of its own; from the call it does so in, what is turned is not counted as the window's.
 */
function turnedByIt(c: Closing): number {
  const end = c.tick + OVER;
  let n = NONE;
  for (const s of c.inside) {
    if (s.safe1 !== end || s.counts1.landed > s.counts0.landed) break;
    if (s.tick1 >= c.step.safe0 && s.tick1 >= c.step.touch0) n += s.counts1.turned - s.counts0.turned;
  }
  return n;
}

/** Clause (4)'s reading: the calls that ran no world tick and moved the world's clock or his safety. */
function stillFaults(steps: readonly Step[]): string[] {
  const faults: string[] = [];
  for (const s of steps) {
    if (s.worldTick) continue;
    if (s.tick1 !== s.tick0) faults.push(`the call at gate tick ${s.gate} ran no world tick and moved the world's clock from ${s.tick0} to ${s.tick1}`);
    if (s.safe1 !== s.safe0) faults.push(`the call at gate tick ${s.gate} ran no world tick and moved his safety from ${s.safe0} to ${s.safe1}`);
  }
  return faults;
}

/** Clause (5)'s reading: the rewards that closed onto another with a world tick run, his safety moved or a hit on him. */
function chainFaults(steps: readonly Step[]): string[] {
  const faults: string[] = [];
  for (const s of steps) {
    if (!closedOntoOne(s)) continue;
    const name = `${s.open0} closed on tick ${s.tick0} onto ${s.open1}, ${s.waiting0} waiting before`;
    if (s.worldTick || s.tick1 !== s.tick0) faults.push(`${name}: a world tick ran (tick ${s.tick1})`);
    if (s.safe1 !== s.safe0) faults.push(`${name}: his safety moved from ${s.safe0} to ${s.safe1}`);
    if (s.hp1 !== s.hp0 || s.taken1 !== s.taken0 || s.told > NONE) faults.push(`${name}: he was hit`);
  }
  return faults;
}

/**
 * The real modules, but the window given at EVERY closing of a reward, onto another too: the rider's own
 * answer to the loop's call is made by the cards and the chests as soon as their reward closes. The third
 * control's, ridden till a reward closes onto another and his safety moves there.
 *
 * His view is `chainView`'s: a view of 1 as before where it holds such a closing with the window past his
 * safety, the data's own start only where it holds none. Since the chase ends at the touch (row O969,
 * the head 8d451c07b273bb33c629494be346ffe97ed9eecb) the rides of the bed moved: at a view of 1 the one such
 * closing of the bed's first seed finds his safety the whole window ahead already, the call moves nothing
 * there, and the control rode to his run's end as the fighter does (MEASURED Dec 14, 2026 at eb11f0f3: this
 * clause's own ride, and probes 1 and 2 of row O969). The game stands and the watch gives ground (the lead's
 * rf160 (3), the second of the three, Dec 14, 2026, 7:49 AM MT). The clause rests on the lines this file's
 * head names, GAME-PLAN-exact-rules.md l.29 (B5), l.61 (D8) and l.230 (J24), which name no view; every
 * expect of it stands for every seed of the bed, and the guard that nothing is held stands with one more
 * before it.
 */
function chainControl(view: View, seed: number): Step[] {
  return once(`chain control ${view} ${seed}`, () => {
    const real = buildModules();
    const modules: Modules = {
      ...real,
      cards: {
        ...real.cards,
        overlayInput(state, ctx, input) {
          real.cards.overlayInput(state, ctx, input);
          if (state.run.overlay === null) real.rider.rewardsClosed(state, ctx);
        },
      },
      chests: {
        ...real.chests,
        overlayInput(state, ctx, input) {
          real.chests.overlayInput(state, ctx, input);
          if (state.run.overlay === null) real.rider.rewardsClosed(state, ctx);
        },
      },
    };
    return ride(KEPT[view], seed, { ...WHOLE, modules, pauseAt: null, stopAt: (s) => closedOntoOne(s) && s.safe1 !== s.safe0 });
  });
}

/**
 * The view the third control of a seed is ridden at: a view of 1 first, the data's own start after it, the
 * first of the two at which a reward of the seed's fighter closes onto another with the window reaching past
 * his safety. Only there can a knight given the window be told from the fighter; where his safety stands the
 * whole window ahead already, or further, that call moves nothing. None, where neither view holds such a
 * closing: clause (11) falls on that.
 */
const CHAIN_VIEWS: readonly View[] = ['one', 'own'];
const chainView = (seed: number): View | undefined => CHAIN_VIEWS.find((view) => fighter(view, seed).some((s) => closedOntoOne(s) && s.tick0 + OVER > s.safe0));

const shown = (faults: readonly string[]): string => `${faults.length} such; the first: ${faults.slice(NONE, SHOWN).join('; ')}`;
const sum = (list: readonly number[]): number => list.reduce((n, x) => n + x, NONE);

describe('the safety when the rewards close, on the real loop (GAME-PLAN-exact-rules.md l.29, B5; l.61, D8; l.230, J24)', () => {
  it('the rider, the field, the bodies, the cards and the chests of the rides are the real ones; the data gives a window; the bed\'s start is not kept alive and is at no view of 1', () => {
    expect(realModules()).toEqual(expect.arrayContaining(['rider', 'field', 'enemies', 'cards', 'chests', 'weapons']));
    expect(OVER).toBeGreaterThan(NONE);
    expect(start.keptAlive).toBeUndefined();
    expect(start.fieldZoomStart).toBeUndefined();
  });

  describe.each(VIEWS.flatMap((view) => BED_SEEDS.map((seed) => ({ view, seed, name: VIEW_NAME[view] }))))('the fighter at $name, seed $seed', ({ view, seed }) => {
    it('(1) the ride is whole: it ended with its run, rewards closed onto live play under him, and DANGER WAS CLOSE: hits reached him inside their windows that the window alone turned', () => {
      const steps = fighter(view, seed);
      const closings = closingsOf(steps);
      expect(steps[steps.length - ONCE]!.end, 'the ride met its cap: the run never ended').not.toBe(null);
      expect(closings.length).toBeGreaterThan(NONE);
      expect(sum(closings.map((c) => sum(c.inside.map((s) => s.counts1.met - s.counts0.met)))), 'no hit reached him inside any window: nothing is held').toBeGreaterThan(NONE);
      expect(sum(closings.map(turnedByIt)), 'no hit was turned by a window alone: nothing is held').toBeGreaterThan(NONE);
    });

    it('(2) B5, "make the rider safe from damage for `overlay_safety_s`", "Do not add time for each overlay in the chain or shorten a longer safety window already earned"; J24, "One new 0.4 s safety window": after the call that closed the last reward his safety stands at the later of the one that stood and the window\'s end', () => {
      const faults: string[] = [];
      for (const c of closingsOf(fighter(view, seed))) {
        const want = Math.max(c.step.safe0, c.tick + OVER);
        if (c.step.safe1 !== want) faults.push(`${c.step.open0} closed on tick ${c.tick}: his safety stood at ${c.step.safe0} and stands at ${c.step.safe1}, not ${want}`);
      }
      expect(faults.length, shown(faults)).toBe(NONE);
    });

    it('(3) B5, "safe from damage"; systems l.107, "he cannot be hurt": on no world tick inside the window does a hit land, is one told, or does his health fall, though hits reach him there; and the first live tick is inside it', () => {
      const faults: string[] = [];
      for (const c of closingsOf(fighter(view, seed))) {
        const first = c.inside[NONE];
        if (first === undefined || first.tick1 >= c.step.safe1) faults.push(`${c.step.open0} closed on tick ${c.tick}: the first live tick after it is not inside his safety`);
        for (const s of c.inside) {
          const name = `${c.step.open0} closed on tick ${c.tick}, tick ${s.tick1}`;
          if (s.counts1.landed !== s.counts0.landed) faults.push(`${name}: a hit landed`);
          if (s.taken1 !== s.taken0) faults.push(`${name}: a hit was counted taken`);
          if (s.told > NONE) faults.push(`${name}: ${s.told} hit(s) told`);
          if (s.hp1 < s.hp0) faults.push(`${name}: his health fell from ${s.hp0} to ${s.hp1}`);
        }
      }
      expect(faults.length, shown(faults)).toBe(NONE);
    });

    it('(4) B5, "The window runs only during live play": the window is counted in WORLD ticks; no call that ran no world tick, under an open reward or at its closing onto another, moves the world\'s clock or his safety, so a window that stood when a reward opened is as long after it', () => {
      const steps = fighter(view, seed);
      const faults = stillFaults(steps);
      expect(steps.filter((s) => !s.worldTick).length, 'every call of the ride ran a world tick: nothing is held').toBeGreaterThan(NONE);
      expect(faults.length, shown(faults)).toBe(NONE);
    });

    it('(5) J24, "No live frame and no new safety between chest and card"; D8, "Then open any queued touched chest, then any queued hand"; F1, "before letting combat proceed": the call that closes a reward onto another runs no world tick and moves neither his safety nor his health', () => {
      const faults = chainFaults(fighter(view, seed));
      expect(faults.length, shown(faults)).toBe(NONE);
    });
  });

  describe.each(BED_SEEDS.map((seed) => ({ seed })))('the pauser beside the fighter at the data\'s own start, seed $seed', ({ seed }) => {
    it('(6) J24, "Pause itself adds no fresh safety"; B5, "Pause alone gives no safety (`LR60`)": he paused before every tick the fighter was hit on and right after each reward that closed onto live play; no call under Pause runs the world or moves his safety, his health or what he counted', () => {
      const asked = pausesOf(fighter('own', seed));
      const calls = pauser(seed).filter((s) => s.paused);
      const faults: string[] = [];
      expect(asked.size).toBeGreaterThan(NONE);
      expect(calls.length).toBe(asked.size * CALLS_A_PAUSE);
      calls.forEach((s, i) => {
        // The third call of each pause is Resume: live play goes on with it, and it is read by clause (7).
        if ((i + ONCE) % CALLS_A_PAUSE === NONE) return;
        const name = `the call under Pause at gate tick ${s.gate}, tick ${s.tick0}`;
        if (s.worldTick || s.tick1 !== s.tick0) faults.push(`${name}: a world tick ran`);
        if (s.safe1 !== s.safe0) faults.push(`${name}: his safety moved from ${s.safe0} to ${s.safe1}`);
        if (s.hp1 !== s.hp0 || s.taken1 !== s.taken0 || s.told > NONE) faults.push(`${name}: he was hit`);
        if (JSON.stringify(s.counts1) !== JSON.stringify(s.counts0)) faults.push(`${name}: a hit reached him`);
      });
      expect(faults.length, shown(faults)).toBe(NONE);
    });

    it('(7) J24, "then pause and unpause ... Pause itself adds no fresh safety"; B5, "The window runs only during live play": his ride is the fighter\'s at every world tick: the same place, health, safety, contact interval and bodies, and the same hits met, turned and landed', () => {
      const twin = readsOf(fighter('own', seed));
      const his = readsOf(pauser(seed));
      expect(twin.length).toBeGreaterThan(NONE);
      expect(his.length).toBe(twin.length);
      const first = twin.findIndex((read, i) => read !== his[i]);
      expect(first, first < NONE ? '' : `the first world tick that differs: the fighter ${twin[first]} and the pauser ${his[first]}`).toBeLessThan(NONE);
    });
  });

  it('(8) the two rides at a view of 1, which no row of the data moves, meet what the clauses above are read on: a reward waiting behind a reward, a longer safety standing when a reward closes, and a hit on the first tick past a window', () => {
    const rides = BED_SEEDS.map((seed) => fighter('one', seed));
    const closings = rides.flatMap(closingsOf);
    expect(rides.flatMap((steps) => steps.filter(closedOntoOne)).length, 'no reward waited behind a reward: clause (5) holds nothing').toBeGreaterThan(NONE);
    expect(closings.filter((c) => c.step.safe0 > c.tick + OVER).length, 'no longer safety stood at a closing: "or shorten a longer safety window" is held over none').toBeGreaterThan(NONE);
    // PICK (game-plan/GAME-PLAN-exact-rules.md l.29, B5, "safe from damage for `overlay_safety_s`", and l.230,
    // J24, "starts on the first live frame after the hand": neither says which tick is the window's last): AS
    // BUILT the window is counted from the world's tick the reward stood on, as the safety after a hit is
    // counted from the tick of the hit (safety_after_hit_s): no hit lands on a world tick before that tick
    // plus the window, and one can land on that tick itself, the window's length after the moment the reward
    // froze. Read from the first live tick instead, the window would end one tick later. Held here as the
    // rides meet it: a hit does land on that tick, so the window is no longer than the data's. To undo: one
    // tick more in rider.rewardsClosed, and this clause's tick with it.
    expect(closings.filter((c) => c.edge !== undefined && c.edge.tick1 === c.tick + OVER && c.step.safe1 === c.tick + OVER && c.edge.counts1.landed > c.edge.counts0.landed).length, 'no hit landed on the first tick past a window').toBeGreaterThan(NONE);
  });

  describe.each(BED_SEEDS.map((seed) => ({ seed })))('THE RED CONTROL at a view of 1, seed $seed', ({ seed }) => {
    it('(9) with the rider\'s answer to the loop\'s call taken out, a hit lands inside the window of a closed reward; till that tick the control\'s ride is the fighter\'s in all but the safety, and on that tick the fighter turned a hit away and none landed on him: the window is what keeps him, and the watch can tell', () => {
      const steps = control(seed);
      const hit = steps[steps.length - ONCE]!;
      const closing = [...steps].reverse().find(closedToLive);
      expect(closing, 'no reward closed onto live play on the control\'s ride').toBeDefined();
      expect(hit.worldTick).toBe(true);
      expect(hit.counts1.landed - hit.counts0.landed, 'the control rode to his run\'s end and no hit landed inside a window').toBeGreaterThan(NONE);
      expect(hit.tick1).toBeGreaterThan(closing!.tick0);
      expect(hit.tick1).toBeLessThan(closing!.tick0 + OVER);
      // With no answer his safety is the one that stood before the reward closed.
      expect(closing!.safe1).toBe(closing!.safe0);
      const twin = fighter('one', seed);
      const before = (list: readonly Step[]): string[] => list.filter((s) => s.worldTick && s.tick1 < hit.tick1).map((s) => unsafe(s.read));
      expect(before(steps).length).toBeGreaterThan(NONE);
      expect(before(steps)).toEqual(before(twin));
      const same = twin.find((s) => s.worldTick && s.tick1 === hit.tick1);
      expect(same, 'the fighter never rode that tick').toBeDefined();
      expect(same!.counts1.turned - same!.counts0.turned).toBeGreaterThan(NONE);
      expect(same!.counts1.landed - same!.counts0.landed).toBe(NONE);
      expect(same!.hp1).toBe(same!.hp0);
    });
  });

  describe.each(BED_SEEDS.map((seed) => ({ seed })))('THE RED CONTROL OF PAUSE at the data\'s own start, seed $seed', ({ seed }) => {
    it('(10) a knight whose Pause gives him the reward\'s window, built here from the rider\'s own answer, rides apart from the fighter at a call that resumes: the pauses stand where a fresh safety tells, and clause (7) can tell', () => {
      const steps = pauseControl(seed);
      const last = steps[steps.length - ONCE]!;
      const his = readsOf(steps);
      const twin = readsOf(fighter('own', seed));
      expect(last.end, 'the control rode to his run\'s end as the fighter did: no pause told').toBe(null);
      expect(last.paused).toBe(true);
      expect(last.worldTick).toBe(true);
      expect(his.length).toBeGreaterThan(NONE);
      expect(his.slice(NONE, -ONCE)).toEqual(twin.slice(NONE, his.length - ONCE));
      expect(last.read).not.toBe(twin[his.length - ONCE]);
      // The window he was given stands after the call: no shorter than the reward's, counted from the tick he resumed on.
      expect(last.safe1).toBeGreaterThanOrEqual(last.tick0 + OVER);
    });
  });

  describe.each(BED_SEEDS.map((seed) => ({ seed })))('THE RED CONTROL OF THE CHAIN at a view of 1, or at the data\'s own start where a view of 1 holds no closing onto another with the window past his safety, seed $seed', ({ seed }) => {
    it('(11) a knight given the window at every closing, onto another reward too, built here from the rider\'s own answer: where a reward closes onto another his safety moves with no world tick run, and the readings of clauses (4) and (5) tell it; till there his ride is the fighter\'s, on whose ride that same call moved nothing', () => {
      const view = chainView(seed);
      expect(view, 'at neither view does a reward of this seed close onto another with the window reaching past his safety: no control can be told from the fighter, and nothing is held').toBeDefined();
      const steps = chainControl(view!, seed);
      const last = steps[steps.length - ONCE]!;
      expect(last.end, `the control rode to his run's end at ${VIEW_NAME[view!]} and no reward closed onto another with his safety moved`).toBe(null);
      expect(closedOntoOne(last)).toBe(true);
      expect(last.worldTick).toBe(false);
      expect(last.safe1).toBe(Math.max(last.safe0, last.tick0 + OVER));
      expect(last.safe1).toBeGreaterThan(last.safe0);
      expect(chainFaults(steps).length).toBeGreaterThan(NONE);
      expect(stillFaults(steps).length).toBeGreaterThan(NONE);
      const twin = fighter(view!, seed);
      const before = (list: readonly Step[]): string[] => readsOf(list.filter((s) => s.tick1 <= last.tick0));
      expect(before(steps).length).toBeGreaterThan(NONE);
      expect(before(steps)).toEqual(before(twin));
      const same = twin.find((s) => s.gate === last.gate);
      expect(same, 'the fighter never made that call').toBeDefined();
      expect(closedOntoOne(same!)).toBe(true);
      expect(same!.open0).toBe(last.open0);
      expect(same!.open1).toBe(last.open1);
      expect(same!.safe1).toBe(same!.safe0);
    });
  });
});
