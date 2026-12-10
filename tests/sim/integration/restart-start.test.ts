// THE START OF THE RIDE A RESTART BEGINS, ON THE PAGE'S OWN CORE.
// WHAT THE PLAN SAYS: game-plan/GAME-PLAN-exact-rules.md l.103, G6: "Restart is a fresh ride, never a rewind
// or replay of the seed."; l.114, the row of Restart: "Fresh ride on the same level and selected loadout".
// l.49, D2: "the teaching count is not transferred to a later run"; l.227, J21: "no later run gets the
// first-run count override". src/sim/contract/types.ts, the
// start of a run: `firstRun`, "Whether this is the save's first run: the first chest and the teaching
// captions read it (exact-rules D2)", and `view`, "The logical camera rectangle at the Ride, in L" with "a
// later change of the window arrives as the input `view`".
// WHAT THE LEAD RULED (his mail of Dec 9, 2026, 12:32 AM MT, on my finding of 12:23 AM): "a Restart ends a run
// and begins a later one; its start is the start before but for firstRun false and the view and the cap row
// of the window as it stands at the confirm."
// WHY THIS FILE: the app's own test of Restart (tests/app/flow.test.ts) held "the same start begins again",
// and the rules' tests of Restart end at the end (tests/sim/integration/pause-ends.test.ts names "what the
// page does after an end (the fresh ride, Main)" not held). So the ride after a Restart met no test at the
// seam: it was a first run a second time, and after a turn of the window it stood in the window that was.
// THIS TEST IS ABOUT THE VIEW: the rides start at the page's own zoom, as the app lays it.
// THE RIDES: the page's core at a judged window (config/showcase.json), the Title's Ride of a new profile,
// a second of steps, the window changed to another judged window (or left), the rest of the window rule
// stepped out, Pause (the turn's own, or asked), Restart asked and confirmed. Beside each a fresh page in
// the window that stands, ridden from its Title: the ride a player would begin there.
// One clause a test:
//   the rides are whole: before the Restart each is a first run in its first window; the Restart ended that
//     run by its own route and a ride stands after it, not ended, at a tick before the second of steps;
//   the ride after a Restart is no first run;
//   it is a later run: its seed is not the seed before;
//   its start is the start before but for the first run and the view;
//   its view is the view of a ride begun fresh in the window that stands at the confirm;
//   its cap row is that window's; one turn at least changes the cap row;
//   THE CONTROL: with no turn the view and the cap row after the Restart are those before it (so the turn is
//     what the two clauses above tell of).
// NOT HELD HERE: the first chest of the ride after a Restart (the chests' own reading of `firstRun`); the
// kept line shown after a Restart; a Restart in a page that reads only; Resume.
// No number of the game is typed: the windows are the showcase's, the rest is the window rule's, the second
// is the data's step rate, and every view is read from a ride.
import { describe, expect, it } from 'vitest';
import { windowRestS } from '../../../src/app/open';
import type { Core } from '../../../src/app/core';
import { stepHz } from '../../../src/sim/index';
import type { Meta, State } from '../../../src/sim/index';
import { makeCore, windowOf } from '../../app/helpers';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const ONCE = 1;

/** The controls pressed, by the names the screens give them. */
const RIDE = 'menu.title.ride';
const PAUSE = 'pause';
const RESTART_ASK = 'run.pause.restart';
const RESTART_CONFIRM = 'run.pause.restart_btn';
const RESTART = 'restart';

/** The windows a ride starts in and stands in at the confirm: the phone turned both ways, the computer's window made an iPad's, and two left as they are. */
const TURNS: readonly (readonly [from: string, to: string])[] = [
  ['phoneUpright', 'phoneSideways'],
  ['phoneSideways', 'phoneUpright'],
  ['wide', 'ipad'],
];
const STILL: readonly string[] = ['wide', 'phoneUpright'];

/** A second of steps: the ride before the turn, and the bound of the ride after the Restart. */
const second = (): number => stepHz();
/** The steps of the window rule's rest, and one for the laying. */
const rest = (): number => Math.round(windowRestS() * stepHz()) + ONCE;

const stateOf = (core: Core): State => {
  const state = core.state();
  if (state === null) throw new Error('No ride stands.');
  return state;
};
/** What of a view the window gives: the base at a zoom of one, and the zoom the ride starts at. */
const windowPart = (state: State): { base: State['view']['base']; zoom: number } => ({ base: structuredClone(state.view.base), zoom: state.view.zoom });
/** A start with the two things the ruling lets differ taken out. */
const butFor = (meta: Meta): Omit<Meta['start'], 'firstRun' | 'view'> => {
  const { firstRun: _first, view: _view, ...same } = structuredClone(meta.start);
  void _first; void _view;
  return same;
};

interface Ride {
  from: string;
  to: string;
  /** The ride before the Restart, read after its second of steps. */
  before: { meta: Meta; view: ReturnType<typeof windowPart>; window: string | null };
  /** The routes of the runs that ended, as the page heard them. */
  ended: string[];
  /** The ride after the Restart. */
  after: State;
  /** A ride begun fresh in the window that stands. */
  fresh: State;
}

function ridden(from: string, to: string): Ride {
  const core = makeCore(from);
  const ended: string[] = [];
  core.onStep = (_state, events) => { for (const event of events) if (event.type === 'runEnded') ended.push(event.route); };
  core.act(RIDE);
  for (let n = 0; n < second(); n += ONCE) core.step();
  const first = stateOf(core);
  const before = { meta: structuredClone(first.meta), view: windowPart(first), window: core.window().name };
  if (to !== from) {
    core.setWindow(windowOf(to));
    for (let n = 0; n < rest(); n += ONCE) core.step();
  }
  if (stateOf(core).run.pause === null) { core.act(PAUSE); core.step(); }
  core.act(RESTART_ASK);
  core.step();
  core.act(RESTART_CONFIRM);
  core.step();
  const after = structuredClone(stateOf(core));
  const page = makeCore(to);
  page.act(RIDE);
  page.step();
  return { from, to, before, ended, after, fresh: structuredClone(stateOf(page)) };
}

describe('the ride a Restart begins', () => {
  const rides: Ride[] = [...TURNS.map(([from, to]) => ridden(from, to)), ...STILL.map((name) => ridden(name, name))];
  const turned = rides.filter((ride) => ride.from !== ride.to);
  const still = rides.filter((ride) => ride.from === ride.to);

  it('the rides are whole: a first run in its first window, ended by the Restart alone, and a ride stands after it', () => {
    expect(turned.length).toBe(TURNS.length);
    expect(still.length).toBe(STILL.length);
    for (const ride of rides) {
      expect(ride.before.meta.start.firstRun, `${ride.from}: a first run before`).toBe(true);
      expect(ride.before.window, `${ride.from}: its window before`).toBe(windowOf(ride.from).name);
      expect(ride.ended, `${ride.from} to ${ride.to}: the runs ended`).toEqual([RESTART]);
      expect(ride.after.run.end, `${ride.from} to ${ride.to}: the ride after stands`).toBeNull();
      expect(ride.after.clock.tick, `${ride.from} to ${ride.to}: the ride after is new`).toBeLessThan(second());
    }
  });

  it('the ride after a Restart is no first run', () => {
    for (const ride of rides) expect(ride.after.meta.start.firstRun, `${ride.from} to ${ride.to}`).toBe(false);
  });

  it('it is a later run: its seed is not the seed before', () => {
    for (const ride of rides) expect(ride.after.meta.seed, `${ride.from} to ${ride.to}`).not.toBe(ride.before.meta.seed);
  });

  it('its start is the start before but for the first run and the view', () => {
    for (const ride of rides) expect(butFor(ride.after.meta), `${ride.from} to ${ride.to}`).toEqual(butFor(ride.before.meta));
  });

  it('its view is the view of a ride begun fresh in the window that stands at the confirm', () => {
    for (const ride of turned) {
      expect(windowPart(ride.fresh), `${ride.to}: the fresh ride is not in the view before`).not.toEqual(ride.before.view);
      expect(windowPart(ride.after), `${ride.from} to ${ride.to}`).toEqual(windowPart(ride.fresh));
      expect(ride.after.meta.start.view, `${ride.from} to ${ride.to}: the start's own view`).toEqual(ride.fresh.meta.start.view);
    }
  });

  it('its cap row is the cap row of the window that stands; one turn at least changes the cap row', () => {
    for (const ride of turned) expect(ride.after.meta.capRow, `${ride.from} to ${ride.to}`).toEqual(ride.fresh.meta.capRow);
    expect(turned.filter((ride) => ride.fresh.meta.capRow.name !== ride.before.meta.capRow.name).length).toBeGreaterThanOrEqual(ONCE);
  });

  it('THE CONTROL: with no turn the view and the cap row after the Restart are those before it', () => {
    for (const ride of still) {
      expect(windowPart(ride.after), ride.from).toEqual(ride.before.view);
      expect(ride.after.meta.start.view, ride.from).toEqual(ride.before.meta.start.view);
      expect(ride.after.meta.capRow, ride.from).toEqual(ride.before.meta.capRow);
    }
  });
});
