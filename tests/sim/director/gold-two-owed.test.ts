// TWO GOLD RUNNERS OWED ON THE LAST STEPS BEFORE THE CLEAR WINDOW OF THE LAST BOSS: THE SECOND NEVER COMES
// (the keeper's row O2014: "a gold runner who is not ready on any last step before the last boss's clear
// window still does not come (not owed yet, the runner before him still alive, or no place for him)").
// RED BY DESIGN on main 57b00891, for no list: the row is not ruled by the lead, and nothing is built for it.
// Written with the yes of the director's owner, the enemies' builder (his mail of 9:50 AM MT, Dec 10, 2026:
// "O2014: a failing test alone, YES; no cure, the lead has not ruled it").
//
// THE PLAN: game-plan/BALANCE.md l.328, the gold runner's NAMED times ("2:15 and 8:00 in 10 minute levels;
// 3:00, 8:30 and 11:15 in the lord level"); l.330 ("No two events within 20 s of each other
// (`ev_min_gap_s`). No event in the 20 s before a boss warning (`ev_boss_clear_s`)");
// game-plan/ENEMIES-behaviours.md l.500 ("One live Plunderer in a level at a time"). The lead's ruling of
// Dec 8, 2026, 1:05 AM MT, on row O1946, which tests/sim/director/gold-last-step.test.ts holds: "the runner
// goes before the kinds on the one step from which no later gap-over step is left before the clear window
// that would take him away"; its reason: "a runner that never comes is a named thing of the plan not given".
//
// THE CASE, laid by hand on the director's bed as gold-last-step.test.ts lays its lord's level: on the lord's
// level nothing has a place inside the walls until two gaps before the window, so two kinds and TWO runners
// are owed there, each runner's named time long past. As built (src/sim/director/index.ts, runEvents, the
// PICK above `lastStep`): a kind is told on the first step, the first of the two runners on the last, and
// the second never, for the first is on the field until the window has opened.
// WHAT IS HELD:
//   1. THE BED (green): the same laying with ONE runner owed gives him on the last step, and every named
//      runner of the level has then come; so a red of clause 2 is the second runner's own.
//   2. THE ROW'S CASE (red as built): with two owed, both named runners have come before the window opens.
// PICK of the test's writer, for the lead to rule (the row is his): the plan's named times bind as the
// ruling's reason reads them, so where more runners are owed than the last step can give, a runner goes
// before the kinds on as many of the last steps as runners are owed. The test asks the outcome alone (how
// many of the named runners came before the window), not on which step or by what rule.
// NOT HELD: how often a ride meets the case (UNKNOWN: no ride of mine drew it; the keeper's row says "a probe
// model's word"); the ten minute level; a runner with no place for the whole of the last step.
// Every number is the data's; the level is found by the data, none is typed. No test of this file is about
// the view: each bed is laid at the view of 1 by name.
import { describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { levelId } from '../../../src/sim/contract/index';
import type { LevelData, State } from '../../../src/sim/contract/index';
import { EVENT_KINDS, GOLD_EVENT, goldRunner, goldTimesS } from '../../../src/sim/director/index';
import type { EventKind } from '../../../src/sim/director/index';
import { sweepBody } from '../../../src/sim/director/sweep';
import { VIEW_OF_ONE } from '../enemies/driver';
import { RIDE_LIMIT_MS, makeBed, mine } from './driver';
import type { Bed } from './driver';

interface Own {
  next: Record<string, number>;
  noPlace?: string[];
  gold?: { sent: number; id: number };
}
const ownOf = (state: State): Own => state.director.own as unknown as Own;

/** Counts of the tests: none of a thing, one of it, two of it. No number of the game. */
const NONE = 0;
const ONE = 1;
const TWO = 2;

const GAP = settingNumber('ev_min_gap_s');
const CLEAR = settingNumber('ev_boss_clear_s');
const firstOf = (kind: EventKind): number => settingNumber(`ev_${kind}_first_s`);
const everyOf = (kind: EventKind): number => settingNumber(`ev_${kind}_every_s`);
/** The first time of a kind's own clock at or after a second of the wave clock (BALANCE.md l.325 to l.327). */
const dueFrom = (kind: EventKind, s: number): number => firstOf(kind) + Math.ceil((s - firstOf(kind)) / everyOf(kind)) * everyOf(kind);
const data = makeBed({ start: { fieldZoomStart: VIEW_OF_ONE } }).sim.data;
/** The most bodies one event is drawn with. */
const MOST = Math.max(...EVENT_KINDS.map((kind) => (data.tables.settings[`ev_${kind}_size`].value as { from: number; to: number }).to));
const all: LevelData[] = levels.flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))));
/** A lord's level with a gold runner whose stampede is a stampede (no flock of its own), as gold-last-step.test.ts finds it. */
const LORD = all.find((l) => l.lengthS === settingNumber('lord_level_length_s') && goldRunner(data, l) !== null && sweepBody(data, l) === null);

/** The second the clear window before a level's last boss warning opens (l.330). */
const windowOf = (level: LevelData): number => level.fights.find((f) => f.last)!.atS - CLEAR;

/** One event as it was said: its kind and the second of the wave clock. */
interface Said { kind: string; atS: number }

/**
 * The laying: the lord's level, one second before the step two gaps before the window, the kinds' clocks as
 * on a level where nothing was held, `owed` of the level's last runners not yet come, and walls so near the
 * rider that neither a body of an event nor a runner has a place inside them. Ridden to that step, nothing
 * is said; then the walls open and the bed is ridden to the window. What was said from the opening on.
 */
function laid(owed: number): { said: Said[]; sent: number; named: number; due: EventKind[]; window: number } {
  const level = LORD!;
  const times = goldTimesS(level);
  const window = windowOf(level);
  const bed: Bed = makeBed({ start: { level: levelId({ land: level.land, level: level.level }), fieldZoomStart: VIEW_OF_ONE } });
  bed.steps(ONE);
  const own = ownOf(bed.state);
  const there = mine(bed.state).length;
  const second = bed.sim.data.stepHz;
  // Room under the event's cap for an event on each step to the window, and one more; the waves send nothing.
  const room = (Math.ceil((window - times[times.length - ONE]!) / GAP) + ONE) * MOST;
  bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: there, event: there + room };
  own.gold!.sent = times.length - owed;
  const from = window - GAP - GAP;
  // Every runner laid as owed has his named time behind him.
  for (const at of times.slice(times.length - owed)) expect(at).toBeLessThan(from);
  bed.state.clock.wave = bed.sim.ctx.ticks(from) - second;
  for (const kind of EVENT_KINDS) own.next[kind] = dueFrom(kind, from - ONE);
  const due = EVENT_KINDS.filter((kind) => own.next[kind]! <= from);
  const rider = bed.state.rider.pos;
  const r = settingNumber('rider_body_radius_L');
  bed.state.field.bounds = { x0: rider.x - r, y0: rider.y - r, x1: rider.x + r, y1: rider.y + r };
  const said: Said[] = [];
  const hear = (state: State, events: readonly { type: string; kind?: string }[]): void => {
    for (const e of events) if (e.type === 'eventStarted') said.push({ kind: String(e.kind), atS: state.clock.wave / second });
  };
  bed.toWave(from, hear);
  expect(said, 'nothing is said while nothing has a place').toEqual([]);
  expect(own.noPlace).toEqual(due);
  expect(own.gold!.sent).toBe(times.length - owed);
  delete bed.state.field.bounds;
  bed.toWave(window, hear);
  return { said, sent: own.gold!.sent, named: times.length, due, window };
}

describe('two gold runners owed on the last steps before the clear window of the last boss (BALANCE.md l.328, l.330; the keeper\'s row O2014)', () => {
  it('the data holds a lord\'s level with more than one named runner', { timeout: RIDE_LIMIT_MS }, () => {
    expect(LORD).toBeDefined();
    expect(goldTimesS(LORD!).length).toBeGreaterThan(ONE);
  });

  it('the bed: with one runner owed there, a kind is told on the first step and he comes on the last, before the window; every named runner of the level has come', { timeout: RIDE_LIMIT_MS }, () => {
    const { said, sent, named, due, window } = laid(ONE);
    expect(due.length).toBeGreaterThan(ONE);
    expect(said.map((s) => s.kind)).toEqual([due[NONE], GOLD_EVENT]);
    for (const s of said) expect(s.atS).toBeLessThan(window);
    expect(sent).toBe(named);
  });

  it('with two runners owed there, both named runners have come before the window opens', { timeout: RIDE_LIMIT_MS }, () => {
    const { said, sent, named, window } = laid(TWO);
    const runners = said.filter((s) => s.kind === GOLD_EVENT);
    console.log(`  two owed: said ${said.map((s) => `${s.kind} at ${s.atS}`).join(', ')}; the window opens at ${window}; ${sent} of ${named} named runners came`);
    for (const s of said) expect(s.atS).toBeLessThan(window);
    expect(runners.length, 'the runners said before the window').toBe(TWO);
    expect(sent, 'the named runners of the level that came').toBe(named);
  });
});
