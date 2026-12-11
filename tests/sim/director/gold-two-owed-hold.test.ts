// HOW the second owed gold runner comes (the director's PICK of src/sim/director/index.ts, runEvents, `held`,
// on the lead's ruling of Dec 10, 2026, 10:13 AM MT, the keeper's row O2014): on a step the runner is asked
// first and may not come because the one before him is on the field (game-plan/ENEMIES-behaviours.md l.500,
// "One live Plunderer in a level at a time"), no kind is told either, and he comes on the first tick the
// other is gone. tests/sim/director/gold-two-owed.test.ts (the elites' builder's) holds the outcome alone,
// that both named runners have come before the window; this file holds the way, a thing to a test:
//   1. never two runners on the field at once;
//   2. the second is said no nearer the first than the gap (BALANCE.md l.330, `ev_min_gap_s`);
//   3. no kind is told between the two.
// The laying is that file's: the lord's level, nothing with a place inside the walls until two gaps before
// the clear window of the last boss, two kinds and two runners owed there.
// Every number is the data's. No test here is about the view: each bed is laid at the view of 1 by name.
import { describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { levelId } from '../../../src/sim/contract/index';
import type { LevelData, State } from '../../../src/sim/contract/index';
import { EVENT_KINDS, GOLD_EVENT, goldRunner, goldTimesS } from '../../../src/sim/director/index';
import type { EventKind } from '../../../src/sim/director/index';
import { sweepBody } from '../../../src/sim/director/sweep';
import { VIEW_OF_ONE } from '../enemies/driver';
import { RIDE_LIMIT_MS, makeBed, mine } from './driver';

interface Own {
  next: Record<string, number>;
  gold?: { sent: number; id: number };
}
const ownOf = (state: State): Own => state.director.own as unknown as Own;

/** Counts of the test: one of a thing, two of it. No number of the game. */
const ONE = 1;
const TWO = 2;

const GAP = settingNumber('ev_min_gap_s');
const CLEAR = settingNumber('ev_boss_clear_s');
const firstOf = (kind: EventKind): number => settingNumber(`ev_${kind}_first_s`);
const everyOf = (kind: EventKind): number => settingNumber(`ev_${kind}_every_s`);
const dueFrom = (kind: EventKind, s: number): number => firstOf(kind) + Math.ceil((s - firstOf(kind)) / everyOf(kind)) * everyOf(kind);
const data = makeBed({ start: { fieldZoomStart: VIEW_OF_ONE } }).sim.data;
const MOST = Math.max(...EVENT_KINDS.map((kind) => (data.tables.settings[`ev_${kind}_size`].value as { from: number; to: number }).to));
const all: LevelData[] = levels.flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))));
const LORD = all.find((l) => l.lengthS === settingNumber('lord_level_length_s') && goldRunner(data, l) !== null && sweepBody(data, l) === null)!;

interface Said { kind: string; atS: number }

/** The ride of two owed runners from the step the walls open to the window: what was said, and the most runners on the field at once. */
function ride(): { said: Said[]; most: number; window: number } {
  const level = LORD;
  const times = goldTimesS(level);
  const window = level.fights.find((f) => f.last)!.atS - CLEAR;
  const bed = makeBed({ start: { level: levelId({ land: level.land, level: level.level }), fieldZoomStart: VIEW_OF_ONE } });
  bed.steps(ONE);
  const own = ownOf(bed.state);
  const there = mine(bed.state).length;
  const second = bed.sim.data.stepHz;
  const room = (Math.ceil((window - times[times.length - ONE]!) / GAP) + ONE) * MOST;
  bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: there, event: there + room };
  own.gold!.sent = times.length - TWO;
  const from = window - GAP - GAP;
  bed.state.clock.wave = bed.sim.ctx.ticks(from) - second;
  for (const kind of EVENT_KINDS) own.next[kind] = dueFrom(kind, from - ONE);
  const rider = bed.state.rider.pos;
  const r = settingNumber('rider_body_radius_L');
  bed.state.field.bounds = { x0: rider.x - r, y0: rider.y - r, x1: rider.x + r, y1: rider.y + r };
  const runner = goldRunner(data, level)!.id;
  const said: Said[] = [];
  let most = 0;
  const hear = (state: State, events: readonly { type: string; kind?: string }[]): void => {
    for (const e of events) if (e.type === 'eventStarted') said.push({ kind: String(e.kind), atS: state.clock.wave / second });
    most = Math.max(most, mine(state).filter((e) => e.body === runner).length);
  };
  bed.toWave(from, hear);
  delete bed.state.field.bounds;
  bed.toWave(window, hear);
  return { said, most, window };
}

describe('the second of two owed gold runners waits for the first to be gone (ENEMIES-behaviours.md l.500; BALANCE.md l.330; the keeper\'s row O2014)', () => {
  const out = ride();
  const runners = out.said.filter((s) => s.kind === GOLD_EVENT);

  it('the laying bites: two runners are said before the window', { timeout: RIDE_LIMIT_MS }, () => {
    expect(runners.length).toBe(TWO);
    for (const s of runners) expect(s.atS).toBeLessThan(out.window);
  });

  it('never two runners on the field at once', { timeout: RIDE_LIMIT_MS }, () => {
    expect(out.most).toBe(ONE);
  });

  it('the second is said no nearer the first than the gap between two events', { timeout: RIDE_LIMIT_MS }, () => {
    expect(runners[ONE]!.atS - runners[ONE - ONE]!.atS).toBeGreaterThanOrEqual(GAP);
  });

  it('no kind is told between the two', { timeout: RIDE_LIMIT_MS }, () => {
    const a = out.said.indexOf(runners[ONE - ONE]!);
    const b = out.said.indexOf(runners[ONE]!);
    expect(b - a).toBe(ONE);
  });
});
