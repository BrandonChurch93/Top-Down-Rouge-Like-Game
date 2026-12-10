// THE GOLD A PROMPT OF PAUSE SAYS IS KEPT IS THE GOLD THE END BANKS, ON THE PAGE'S OWN CORE.
// WHAT THE PLAN SAYS: game-plan/GAME-PLAN-exact-rules.md l.103, G6: "End the run and Restart require a
// separate explicit Confirm, with exact retained gold, no survival or clear bonuses or defeat floor". The
// table under it, l.113 and l.114: End the run, "Death share only"; Restart, "Death share only". l.97, G3:
// "round a partial share down". game-plan/SCREENS-run.md l.1099, the Leave prompt: End the run "requires an
// explicit confirm showing exact kept gold (`floor(collected x 0.75)` via `gold_kept_on_death = 0.75`, no
// survival or clear bonuses or defeat floor)"; l.1100, the Restart confirm: "Shows exact gold kept"; l.1104:
// `END THE RUN` "with `You keep {amount} gold. No survival or clear bonuses.` (`run.pause.leave_end_desc`"
// and its own confirmation with "the same body"; l.1105: the Restart confirm's body
// (`run.pause.restart_desc`).
// WHAT THE LEAD RULED (his mail of Dec 9, 2026, 12:53 AM MT, on my finding of 12:42 AM): a fault: the three
// prompts said the gold collected; "what each of the three prompts says is what the end banks", at a sum of
// no gold and at sums a ride collects.
// WHY THIS FILE: the rules' end of a prompt confirmed is held by tests/sim/integration/pause-ends.test.ts
// (the gold banked is the death share alone), and the words of the prompts are the screens' own. Nothing
// held the two beside each other: the figure a player reads before he confirms, and the gold he then has.
// THIS TEST IS NOT ABOUT THE VIEW: every ride starts at a view of 1 by name (ZOOM_NONE).
// THE RIDES: the page's core at the showcase's first window, the bed's start with the fighter kept alive,
// the bed's first seed. Each ride goes to its moment, in live play: no gold collected yet; the first gold
// whose share is partial; the first quarter earned (where a survival bonus would stand, and the prompt
// says there is none). There Pause, then by one road Leave, End the run and its confirm, by the other
// Restart and its confirm. The sentence each prompt shows is read from the composed screen, and the gold
// banked from the rules' own event of the end.
// One clause a test:
//   the rides are whole: each met its moment before its bound, the moments are what their names say, the
//     two roads of a moment stand on the same gold, and each ride heard one end, by its own route;
//   the Leave prompt says the gold End the run banks;
//   the End the run confirm says the gold End the run banks;
//   the Restart confirm says the gold the Restart banks;
//   THE RED CONTROL: where the share is partial the sentence of the gold collected is another sentence
//     than the one of the gold banked (so the comparing can tell kept from collected), and with no gold
//     the two are one.
// NOT HELD HERE: the kept line shown after a Restart (`run.pause.restart_kept`); a prompt asked under a
// hand, a chest or the revive prompt; where End the run lands (Main); the prompts' other words.
// No number of the game is typed: the gold is the state's and the event's, the sentence is the data's with
// its blank filled as the layouts write a count, the level's time is the data's, the seed is the bed's.
import { describe, expect, it } from 'vitest';
import type { Core } from '../../../src/app/core';
import { ZOOM_NONE, stepHz, ticksOf } from '../../../src/sim/index';
import type { EndRoute, RunStart, State } from '../../../src/sim/index';
import { count } from '../../../src/ui/bind';
import { words } from '../../../src/ui/words';
import { WINDOW_NAMES, composed, makeCore } from '../../app/helpers';
import { BED_SEEDS, FightRider, data, level, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;

type Route = Extract<EndRoute, 'endRun' | 'restart'>;
const ROUTES: readonly Route[] = ['endRun', 'restart'];
const MOMENTS = ['no gold', 'a partial share', 'a quarter earned'] as const;
type Moment = (typeof MOMENTS)[number];

/** The controls pressed, by the names the screens give them, and the screens the prompts stand on. */
const PAUSE = 'pause';
const LEAVE = 'run.pause.leave';
const END = 'run.pause.leave_end_btn';
const RESTART_ASK = 'run.pause.restart';
const RESTART_CONFIRM = 'run.pause.restart_btn';
const PROMPTS = { leave: 'leave_prompt', end: 'end_run_confirm', restart: 'restart_confirm' } as const;
type Prompt = keyof typeof PROMPTS;
/** The sentence of each prompt, by its key of the data. */
const SENTENCE: Readonly<Record<Prompt, string>> = { leave: 'run.pause.leave_end_desc', end: 'run.pause.leave_end_desc', restart: 'run.pause.restart_desc' };

/** The start, at a view of 1 by name: the bed's fighter kept alive. */
const FIGHTER: RunStart = { ...start, fieldZoomStart: ZOOM_NONE, keptAlive: true };
/** The bound of a ride: half of the level's time, in which a quarter is earned. A bound of the test. */
const BOUND = Math.floor(ticksOf(level.lengthS) / (ONCE + ONCE));
/** A second of steps: no moment is taken before it. */
const second = (): number => stepHz();
/** The share kept of gold collected at an end that is no Clear. */
const share = (): number => data.number('gold_kept_on_death');
const partial = (gold: number): boolean => Math.floor(gold * share()) !== gold * share();

const stateOf = (core: Core): State => {
  const state = core.state();
  if (state === null) throw new Error('No ride stands.');
  return state;
};
const at = (moment: Moment, state: State): boolean => {
  if (moment === 'no gold') return state.gold.collected === NONE;
  if (moment === 'a partial share') return partial(state.gold.collected);
  return state.gold.quarters >= ONCE;
};

/** The sentence of a prompt with a sum in its blank, as the layouts write a count. */
const sentence = (prompt: Prompt, gold: number): string => words(SENTENCE[prompt], { amount: count(gold) });
/** The lines the screen shows that are that sentence with any sum in its blank. */
function said(core: Core, prompt: Prompt): string[] {
  const blank = '\u0000';
  const [head, tail] = words(SENTENCE[prompt], { amount: blank }).split(blank);
  if (head === undefined || tail === undefined) throw new Error(`The sentence ${SENTENCE[prompt]} has no blank for the sum.`);
  const lines = composed(core).items.flatMap((item) => ('text' in item && typeof item.text === 'string' ? [item.text] : []));
  return lines.filter((line) => line.length >= head.length + tail.length && line.startsWith(head) && line.endsWith(tail));
}

interface Ride {
  name: string;
  moment: Moment;
  route: Route;
  /** Whether the moment came before the bound, and the gold of the ride as it stood there. */
  met: boolean;
  collected: number;
  quarters: number;
  /** What each prompt on this road showed: the screen that stood, and its lines of the sentence. */
  shown: { prompt: Prompt; screen: string; lines: string[] }[];
  /** The ends the rules told of: the route and the gold banked. */
  ends: { route: string; banked: number }[];
}

function ridden(moment: Moment, route: Route): Ride {
  const core = makeCore(WINDOW_NAMES[NONE]);
  const ends: Ride['ends'] = [];
  core.onStep = (_state, events) => { for (const event of events) if (event.type === 'runEnded') ends.push({ route: event.route, banked: event.bankedGold }); };
  core.startRun(FIGHTER, BED_SEEDS[NONE], core.capRow());
  const rider = new FightRider();
  let met = false;
  for (let n = 0; n < BOUND; n += ONCE) {
    const state = stateOf(core);
    if (state.run.end !== null) break;
    if (n >= second() && state.run.overlay === null && state.run.pause === null && at(moment, state)) { met = true; break; }
    for (const input of rider.inputs(state)) core.press(input);
    if (!core.step()) break;
  }
  const { collected, quarters } = stateOf(core).gold;
  const shown: Ride['shown'] = [];
  const read = (prompt: Prompt): void => { shown.push({ prompt, screen: core.screen().id, lines: said(core, prompt) }); };
  core.act(PAUSE);
  core.step();
  if (route === 'endRun') {
    core.act(LEAVE);
    core.step();
    read('leave');
    core.act(END);
    core.step();
    read('end');
    core.act(END);
    core.step();
  } else {
    core.act(RESTART_ASK);
    core.step();
    read('restart');
    core.act(RESTART_CONFIRM);
    core.step();
  }
  return { name: `${route} at ${moment}`, moment, route, met, collected, quarters, shown, ends };
}

/** The rides of this file, ridden once at the first asking. */
let rode: Ride[] | null = null;
function rides(): Ride[] {
  rode ??= MOMENTS.flatMap((moment) => ROUTES.map((route) => ridden(moment, route)));
  return rode;
}
/** What a prompt showed in every ride that passed it, beside the sentence of the gold that ride banked. */
function beside(prompt: Prompt): { name: string; screen: string; lines: string[]; owed: string[] }[] {
  return rides().flatMap((ride) => ride.shown.filter((s) => s.prompt === prompt).map((s) => ({
    name: ride.name, screen: s.screen, lines: s.lines, owed: ride.ends.map((end) => sentence(prompt, end.banked)),
  })));
}

describe('the gold a prompt of Pause says is kept (game-plan/SCREENS-run.md l.1099 and l.1100; exact-rules l.103, G6)', () => {
  it('the rides are whole: each met its moment before its bound, the moments are what their names say, the two roads of a moment stand on the same gold, and each heard one end by its own route', () => {
    const all = rides();
    expect(all.length).toBe(MOMENTS.length * ROUTES.length);
    for (const ride of all) {
      expect([ride.name, ride.met]).toEqual([ride.name, true]);
      expect([ride.name, ride.ends.map((end) => end.route)]).toEqual([ride.name, [ride.route]]);
    }
    const of = (moment: Moment): Ride[] => all.filter((ride) => ride.moment === moment);
    for (const moment of MOMENTS) expect(new Set(of(moment).map((ride) => ride.collected)).size, moment).toBe(ONCE);
    for (const ride of of('no gold')) expect(ride.collected, ride.name).toBe(NONE);
    for (const ride of of('a partial share')) expect(partial(ride.collected), ride.name).toBe(true);
    for (const ride of of('a quarter earned')) {
      expect(ride.quarters, ride.name).toBeGreaterThanOrEqual(ONCE);
      expect(ride.collected, ride.name).toBeGreaterThan(Math.max(...of('a partial share').map((other) => other.collected)));
    }
  });

  it('the Leave prompt says the gold End the run banks', () => {
    const seen = beside('leave');
    expect(seen.length).toBe(MOMENTS.length);
    for (const s of seen) expect([s.name, s.screen, s.lines]).toEqual([s.name, PROMPTS.leave, s.owed]);
  });

  it('the End the run confirm says the gold End the run banks', () => {
    const seen = beside('end');
    expect(seen.length).toBe(MOMENTS.length);
    for (const s of seen) expect([s.name, s.screen, s.lines]).toEqual([s.name, PROMPTS.end, s.owed]);
  });

  it('the Restart confirm says the gold the Restart banks', () => {
    const seen = beside('restart');
    expect(seen.length).toBe(MOMENTS.length);
    for (const s of seen) expect([s.name, s.screen, s.lines]).toEqual([s.name, PROMPTS.restart, s.owed]);
  });

  it('THE RED CONTROL: where the share is partial the sentence of the gold collected is another than the one of the gold banked, and with no gold the two are one', () => {
    for (const ride of rides()) {
      const [end] = ride.ends;
      if (end === undefined) throw new Error(`${ride.name}: no end was heard.`);
      for (const { prompt } of ride.shown) {
        const same = sentence(prompt, ride.collected) === sentence(prompt, end.banked);
        expect([ride.name, prompt, same]).toEqual([ride.name, prompt, ride.moment === 'no gold']);
      }
    }
  });
});
