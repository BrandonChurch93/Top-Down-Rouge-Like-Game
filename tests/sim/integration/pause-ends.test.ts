// A PROMPT OF PAUSE CONFIRMED, ON THE REAL LOOP.
// WHAT THE PLAN SAYS: game-plan/GAME-PLAN-exact-rules.md l.103, G6: "Pause has Resume, Settings, Restart and
// Leave. Leave asks `SAVE AND LEAVE`, `END THE RUN` or `CANCEL`. Save and leave writes the current paused
// checkpoint and opens Main without banking or ending anything." and "End the run and Restart require a
// separate explicit Confirm, with exact retained gold, no survival or clear bonuses or defeat floor, and no
// payout effect on Cancel. A live End the run or Restart uses current paused gold". The table under it,
// l.113 and l.114: End the run, "Death share only"; Restart, "Death share only"; l.110, Death or Fall:
// "Death share of collected gold, earned quarters and `defeat_floor`". l.97, G3: "round a partial share
// down" and "For the share use `gold_kept_on_death`".
// WHY THIS FILE: the loop's own tests hold Pause's prompts on the stubs (tests/sim/loop/gate.test.ts), and
// the restless player of the bed asks every prompt and cancels it (tests/sim/integration/
// restless-ride.test.ts, which names "a prompt confirmed" not held). No ride of the bed confirmed one: so
// the end a player makes himself, under a hand, a chest or the revive prompt, met the real modules and the
// bed's guards nowhere.
// THIS TEST IS NOT ABOUT THE VIEW: every ride starts at a view of 1 by name (ZOOM_NONE).
// THE RIDES, on the bed's first level and first seed. The enders: the bed's fighter, kept alive, who at his
// moment sends Pause, the prompt asked and the prompt confirmed, each in a step of its own; his moment is
// live play at a tick the bound gives, the first hand, the first chest; and the bed's stander with the
// revive bought, whose moment is the revive prompt. One more stander declines the revive there and falls:
// the twin the gold is told by. One fighter goes on: he confirms both prompts with no Pause standing, then
// pauses, confirms Save and leave, resumes and rides to his bound.
// One clause a test:
//   the rides are whole: every ender met his moment and none reached his bound, the one who goes on reached
//     his, the state read at the end is the state the run's hash is of, and the rides together step no more
//     often than one whole level does (a bound of the test, not a figure of the rule);
//   End the run and Restart end the ride where it stood: by that route, at the world's tick of the Pause,
//     with no decision, no Pause and no freeze left;
//   the gold banked is the death share alone, rounded down (G6, G3): of the gold collected as the state
//     holds it, the share the data's; one ride at least gives a partial share; and the stander who falls
//     at the same prompt, from the same gold collected, banks more than the two who ended there;
//   nothing sent after the end runs a tick or moves the state: but for the gate's own count the state stays
//     to the letter under a rise, a pick, a skip, a collect, Resume, Pause, a prompt asked and confirmed,
//     the background and a steer;
//   a prompt confirmed with no Pause standing ends nothing;
//   Save and leave ends nothing and banks nothing: the Pause stands on its own rows, a save is written for
//     it as for a Pause, and after Resume the world runs on;
//   the bed's guards on every ride;
//   the file of every ride plays again equal, at every checkpoint and at the end;
//   THE RED CONTROL: an ender's file with its confirm taken out does not play again equal (so the confirm
//     is what ended the ride, and the comparing can tell).
// NOT HELD HERE: an end inside a ring fight (a throwaway look of Dec 8, 2026, ended there by both routes at
// the level's half, STATED in work/INTEGRATION.md: it would step half a level more); the fight's record of
// such an end (exact-rules G7, the field's own receipt); Restart under a chest (the one chest ride ends by
// End the run); what the page does after an end (the fresh ride, Main); a save that fails; Abandon.
// No number of the game is typed: the share is the data's, the level's time is the data's, the seed is the
// bed's first, the gold is the state's, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, buildModules, checkReplay, hashState, resumeSim, ticksOf } from '../../../src/sim/index';
import type { EndRoute, InputBody, ReplayFile, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, COMPASS, FightRider, StandRider, bedRun, data, level, start } from './bed';
import type { BedRider, BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;

type Route = Extract<EndRoute, 'endRun' | 'restart'>;
type Prompt = Route | 'leave';
type Moment = 'live play' | 'a hand' | 'a chest' | 'the revive prompt';
const ask = (prompt: Prompt): InputBody => ({ type: 'prompt', prompt, answer: 'ask' });
const yes = (prompt: Prompt): InputBody => ({ type: 'prompt', prompt, answer: 'confirm' });

/** The enders: where each ends his ride and by which route. */
const ENDERS: readonly (readonly [Moment, Route])[] = [
  ['live play', 'endRun'], ['live play', 'restart'], ['a hand', 'endRun'], ['a hand', 'restart'], ['a chest', 'endRun'],
  ['the revive prompt', 'endRun'], ['the revive prompt', 'restart'],
];
/** The rides beside them: the stander who falls, and the one who goes on. */
const OTHERS = ['the stander who declines the revive', 'the one who goes on'] as const;
/** The level's time shared among all the rides: the bound of the one who goes on. Twice it is the bound of every other. Bounds of the test. */
const SHARE = Math.floor(ticksOf(level.lengthS) / (ENDERS.length + OTHERS.length));
const BOUND = SHARE + SHARE;
/** The world's tick from which live play is a moment: half of a share. */
const LIVE_FROM = Math.floor(SHARE / (ONCE + ONCE));

/** The starts, at a view of 1 by name: the fighter kept alive; the stander with the revive bought. */
const FIGHTER: RunStart = { ...start, fieldZoomStart: ZOOM_NONE, keptAlive: true };
const STANDER: RunStart = { ...start, fieldZoomStart: ZOOM_NONE, purchases: { ...start.purchases, revive: true } };

function isMoment(moment: Moment, state: State): boolean {
  const overlay = state.run.overlay;
  if (moment === 'live play') return overlay === null && state.boss === null && state.clock.tick >= LIVE_FROM;
  if (moment === 'a hand') return overlay !== null && overlay.kind === 'hand';
  if (moment === 'a chest') return overlay !== null && overlay.kind === 'chest';
  return overlay !== null && overlay.kind === 'revive';
}

/** What a rider met at his moment. */
interface Met { tick: number; overlay: string | null; collected: number }

/** A rider of the bed who at his moment sends Pause, his prompt asked and his prompt confirmed, each in a step of its own. */
class Ender implements BedRider {
  private readonly inner: BedRider;
  private plan: InputBody[][] = [];
  met: Met | null = null;
  state: State | null = null;

  constructor(private readonly moment: Moment, private readonly route: Route) {
    this.inner = moment === 'the revive prompt' ? new StandRider() : new FightRider();
  }

  inputs(state: State): InputBody[] {
    this.state = state;
    if (this.plan.length > NONE) return this.plan.shift()!;
    if (this.met !== null || !isMoment(this.moment, state)) return this.inner.inputs(state);
    this.met = { tick: state.clock.tick, overlay: state.run.overlay?.kind ?? null, collected: state.gold.collected };
    this.plan = [[ask(this.route)], [yes(this.route)]];
    return [{ type: 'pause' }];
  }
}

/** The bed's stander, who declines the revive at its prompt and falls. */
class Decliner implements BedRider {
  private readonly inner = new StandRider();
  met: Met | null = null;
  state: State | null = null;

  inputs(state: State): InputBody[] {
    this.state = state;
    const overlay = state.run.overlay;
    if (overlay === null || overlay.kind !== 'revive') return this.inner.inputs(state);
    this.met ??= { tick: state.clock.tick, overlay: overlay.kind, collected: state.gold.collected };
    return state.run.gateTick < overlay.inputFrom ? [] : [{ type: 'prompt', prompt: 'revive', rise: false }];
  }
}

/** The stages of the one who goes on, counted from none. */
const BARE_SENT = ONCE;
const LEFT_SENT = BARE_SENT + ONCE;

/**
 * The bed's fighter, who at his first asking in live play confirms both prompts with no Pause standing, and at a later asking
 * pauses, confirms Save and leave and resumes. He keeps the state's own words at each asking after a step
 * of his.
 */
class GoesOn implements BedRider {
  private readonly inner = new FightRider();
  private plan: InputBody[][] = [];
  private stage = NONE;
  /** After the bare confirms: the end, the Pause. */
  bare: { end: string; pause: string } | null = null;
  /** After Save and leave was confirmed: the end, the Pause, the gold banked, the world's tick. */
  left: { end: string; pause: string; banked: number; tick: number } | null = null;
  /** Steps of the world's clock he was asked on after his Resume. */
  ticksOn = NONE;
  state: State | null = null;
  private last = NONE;

  inputs(state: State): InputBody[] {
    this.state = state;
    const words = { end: JSON.stringify(state.run.end), pause: JSON.stringify(state.run.pause) };
    if (this.stage === BARE_SENT && this.plan.length === NONE && this.bare === null) this.bare = words;
    if (this.stage === LEFT_SENT && this.plan.length === ONCE && this.left === null) this.left = { ...words, banked: state.gold.banked, tick: state.clock.tick };
    if (this.stage === LEFT_SENT && this.plan.length === NONE && state.clock.tick > this.last) this.ticksOn += ONCE;
    this.last = state.clock.tick;
    if (this.plan.length > NONE) return this.plan.shift()!;
    if (state.run.overlay !== null || state.boss !== null) return this.inner.inputs(state);
    if (this.stage === NONE) {
      this.stage = BARE_SENT;
      this.plan = [[ask('restart'), yes('restart')]];
      return [ask('endRun'), yes('endRun')];
    }
    if (this.stage === BARE_SENT && isMoment('live play', state)) {
      this.stage = LEFT_SENT;
      // Pause; Leave asked; Save and leave confirmed; Resume. `left` is read at the asking before Resume goes.
      this.plan = [[ask('leave')], [yes('leave')], [{ type: 'resume' }]];
      return [{ type: 'pause' }];
    }
    return this.inner.inputs(state);
  }
}
interface Ended { name: string; moment: Moment; route: Route; run: BedRun; state: State; met: Met | null }
interface Rides {
  enders: Ended[];
  fallen: { run: BedRun; state: State; met: Met | null };
  on: { run: BedRun; state: State; rider: GoesOn };
  all: BedRun[];
}

/** The rides of this file, ridden once at the first asking. */
let ridden: Rides | null = null;
function rides(): Rides {
  if (ridden !== null) return ridden;
  const seed = BED_SEEDS[NONE];
  const enders = ENDERS.map(([moment, route]): Ended => {
    const rider = new Ender(moment, route);
    const name = `${route} confirmed in ${moment}`;
    const run = bedRun(name, seed, rider, { start: moment === 'the revive prompt' ? STANDER : FIGHTER, capSteps: BOUND });
    return { name, moment, route, run, state: rider.state!, met: rider.met };
  });
  const decliner = new Decliner();
  const fallen = bedRun(OTHERS[NONE], seed, decliner, { start: STANDER, capSteps: BOUND });
  const goesOn = new GoesOn();
  const on = bedRun(OTHERS[ONCE], seed, goesOn, { start: FIGHTER, capSteps: SHARE, keepSaves: true });
  ridden = {
    enders,
    fallen: { run: fallen, state: decliner.state!, met: decliner.met },
    on: { run: on, state: goesOn.state!, rider: goesOn },
    all: [...enders.map((e) => e.run), fallen, on],
  };
  return ridden;
}

/** The death share of the gold collected, rounded down (G3), and whether the share was a partial one. */
const KEPT_SHARE = data.number('gold_kept_on_death');
const shareOf = (collected: number): number => Math.floor(collected * KEPT_SHARE);
const partial = (collected: number): boolean => collected * KEPT_SHARE !== shareOf(collected);

/** The state as a text with the gate's own count laid alike. */
function butTheGate(state: State): string {
  return JSON.stringify({ ...state, run: { ...state.run, gateTick: NONE } });
}

/** What is sent after an end, a step each: an answer to every decision, every word of Pause, the page gone, a steer. */
const [STEER_X, STEER_Y] = COMPASS[NONE]!;
const AFTER: InputBody[][] = [
  [],
  [{ type: 'prompt', prompt: 'revive', rise: true }],
  [{ type: 'pick', position: NONE }],
  [{ type: 'skip' }],
  [{ type: 'prompt', prompt: 'chestCollect' }],
  [{ type: 'resume' }],
  [{ type: 'pause' }],
  [ask('restart')],
  [yes('restart')],
  [ask('endRun'), yes('endRun')],
  [{ type: 'resume' }],
  [{ type: 'background' }],
  [{ type: 'steer', x: STEER_X, y: STEER_Y }],
  [],
];

describe('a prompt of Pause confirmed on the real loop (game-plan/GAME-PLAN-exact-rules.md l.103, G6)', () => {
  it('the rides are whole: every ender met his moment and none reached his bound, the one who goes on reached his, the state read is the one hashed, and together they step no more than one level', () => {
    const r = rides();
    for (const e of r.enders) {
      expect([e.name, e.met === null]).toEqual([e.name, false]);
      expect([e.name, e.run.capped]).toEqual([e.name, false]);
      expect(e.run.steps).toBeLessThan(BOUND);
      expect(hashState(e.state)).toBe(e.run.hash);
    }
    // Each moment was the one asked for: a decision of its kind open, or none in live play.
    expect(r.enders.map((e) => e.met!.overlay)).toEqual(ENDERS.map(([moment]) => (moment === 'live play' ? null : moment === 'a hand' ? 'hand' : moment === 'a chest' ? 'chest' : 'revive')));
    expect(r.fallen.met === null).toBe(false);
    expect(r.fallen.run.capped).toBe(false);
    expect(hashState(r.fallen.state)).toBe(r.fallen.run.hash);
    expect(r.on.run.capped).toBe(true);
    expect(r.on.run.steps).toBe(SHARE);
    expect(hashState(r.on.state)).toBe(r.on.run.hash);
    expect(r.all.reduce((sum, run) => sum + run.steps, NONE)).toBeLessThanOrEqual(ticksOf(level.lengthS));
  });

  it('End the run and Restart end the ride where it stood: by that route, at the world\'s tick of the Pause, with no decision, no Pause and no freeze left', () => {
    for (const e of rides().enders) {
      const run = e.state.run;
      expect([e.name, run.end?.route, run.end?.tick, e.state.clock.tick]).toEqual([e.name, e.route, e.met!.tick, e.met!.tick]);
      expect([e.name, run.phase, run.overlay, run.pause, run.frozen]).toEqual([e.name, 'ended', null, null, false]);
      expect([e.name, e.run.file.end]).toEqual([e.name, run.end]);
    }
  });

  it('the gold banked is the death share alone, rounded down (G6, G3); a ride gives a partial share; and the stander who falls at the same prompt banks more than the two who ended there', () => {
    const r = rides();
    for (const e of r.enders) {
      // "A live End the run or Restart uses current paused gold": the gold collected did not move from the Pause on.
      expect([e.name, e.state.gold.collected]).toEqual([e.name, e.met!.collected]);
      expect([e.name, e.state.run.end!.bankedGold]).toEqual([e.name, shareOf(e.state.gold.collected)]);
      expect([e.name, e.state.gold.banked]).toEqual([e.name, e.state.run.end!.bankedGold]);
    }
    expect(r.enders.filter((e) => e.state.run.end!.bankedGold > NONE).length).toBeGreaterThan(NONE);
    expect(r.enders.filter((e) => partial(e.state.gold.collected)).length).toBeGreaterThan(NONE);
    // The twin: the same ride to the same prompt, declined. A death is paid the share and more (the table's row of Death or Fall).
    const atThePrompt = r.enders.filter((e) => e.moment === 'the revive prompt');
    expect(atThePrompt.length).toBeGreaterThan(NONE);
    expect(r.fallen.state.run.end?.route).toBe('death');
    for (const e of atThePrompt) {
      expect([e.name, e.met!.tick, e.met!.collected]).toEqual([e.name, r.fallen.met!.tick, r.fallen.met!.collected]);
      expect(r.fallen.state.run.end!.bankedGold).toBeGreaterThan(e.state.run.end!.bankedGold);
    }
  });

  it('nothing sent after the end runs a tick or moves the state: but for the gate\'s own count it stays to the letter', () => {
    for (const e of rides().enders) {
      const sim = resumeSim(JSON.parse(JSON.stringify(e.state)) as State, buildModules());
      const before = butTheGate(sim.state);
      const ticks: boolean[] = [];
      const moved: string[] = [];
      for (const inputs of AFTER) {
        ticks.push(sim.step(inputs).worldTick);
        if (butTheGate(sim.state) !== before) moved.push(JSON.stringify(inputs));
      }
      expect([e.name, ticks]).toEqual([e.name, AFTER.map(() => false)]);
      expect([e.name, moved]).toEqual([e.name, []]);
    }
  });

  it('a prompt confirmed with no Pause standing ends nothing', () => {
    const { rider } = rides().on;
    expect(rider.bare).toEqual({ end: JSON.stringify(null), pause: JSON.stringify(null) });
  });

  it('Save and leave ends nothing and banks nothing: the Pause stands on its own rows, a save is written for it as for a Pause, and after Resume the world runs on', () => {
    const { rider, run, state } = rides().on;
    expect(rider.left === null).toBe(false);
    expect([rider.left!.end, rider.left!.pause, rider.left!.banked]).toEqual([JSON.stringify(null), JSON.stringify({ stage: 'menu' }), NONE]);
    // One save at his Pause and one at his Save and leave, both at the world's tick he paused on.
    const paused = run.saves.filter((save) => save.why === 'pause').map((save) => (JSON.parse(save.json) as State).clock.tick);
    expect(paused).toEqual([rider.left!.tick, rider.left!.tick]);
    expect(rider.ticksOn).toBeGreaterThan(NONE);
    expect(state.clock.tick).toBeGreaterThan(rider.left!.tick);
    expect([state.run.end, state.run.pause, state.gold.banked]).toEqual([null, null, NONE]);
  });

  it('the bed\'s guards hold on every ride', () => {
    for (const run of rides().all) {
      expect([run.name, run.faults]).toEqual([run.name, []]);
      expect(run.faultCount).toBe(NONE);
    }
  });

  it('the file of every ride plays again equal, at every checkpoint and at the end', () => {
    for (const run of rides().all) {
      const check = checkReplay(run.file, buildModules());
      expect(run.file.checkpoints.length).toBeGreaterThan(NONE);
      expect([run.name, check.difference]).toEqual([run.name, null]);
      expect(check.matched).toBe(run.file.checkpoints.length);
      expect(check.endEqual).toBe(true);
      expect(check.equal).toBe(true);
    }
  });

  it('THE RED CONTROL: an ender\'s file with its confirm taken out does not play again equal', () => {
    const e = rides().enders[NONE]!;
    const confirms = e.run.file.inputs.filter((input) => input.type === 'prompt' && input.prompt === e.route && input.answer === 'confirm');
    expect(confirms.length).toBe(ONCE);
    const other: ReplayFile = { ...e.run.file, inputs: e.run.file.inputs.filter((input) => !confirms.includes(input)) };
    const check = checkReplay(other, buildModules());
    expect(check.equal).toBe(false);
    expect(check.endEqual).toBe(false);
  });
});
