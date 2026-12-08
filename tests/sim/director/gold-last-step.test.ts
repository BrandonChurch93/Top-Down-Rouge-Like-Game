// THE GOLD RUNNER'S LAST STEP (the lead's ruling of Dec 8, 2026, 1:05 AM MT, on work/OWED.md O1946: "the
// runner goes before the kinds on the one step from which no later gap-over step is left before the clear
// window that would take him away; the lord level by the same rule; everywhere else the order by kind stands
// as ruled 12:30 AM"). Why (the same mail): game-plan/BALANCE.md l.328 gives the runner NAMED times ("2:15 and
// 8:00 in 10 minute levels; 3:00, 8:30 and 11:15 in the lord level") where l.325 to l.327 give each of the
// three kinds a first time and a period: "A kind that slips by one gap loses nothing; a runner that never
// comes is a named thing of the plan not given."
// The steps are those of l.330: "no two within ev_min_gap_s" and "none in ev_boss_clear_s before a boss
// warning". Every number is the data's; a level is found by the data, none is typed. No test of this file is
// about the view: each bed is laid at the view of 1 by name.
import { describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { levelId } from '../../../src/sim/contract/index';
import type { LevelData, State } from '../../../src/sim/contract/index';
import { EVENT_KINDS, GOLD_EVENT, goldRunner, goldTimesS, walledLevel } from '../../../src/sim/director/index';
import type { EventKind } from '../../../src/sim/director/index';
import { sweepBody } from '../../../src/sim/director/sweep';
import { VIEW_OF_ONE } from '../enemies/driver';
import { RIDE_LIMIT_MS, makeBed, mine } from './driver';
import type { Bed } from './driver';

interface Own {
  next: Record<string, number>;
  noRoom?: string[];
  noPlace?: string[];
  gold?: { sent: number; id: number };
}
const ownOf = (state: State): Own => state.director.own as unknown as Own;

/** Counts of the tests: none of a thing, and one of it. No number of the game. */
const NONE = 0;
const ONE = 1;

const GAP = settingNumber('ev_min_gap_s');
const CLEAR = settingNumber('ev_boss_clear_s');
const firstOf = (kind: EventKind): number => settingNumber(`ev_${kind}_first_s`);
const everyOf = (kind: EventKind): number => settingNumber(`ev_${kind}_every_s`);
/** The last time of a kind's own clock at or before a second of the wave clock (BALANCE.md l.325 to l.327). */
const dueBy = (kind: EventKind, s: number): number => firstOf(kind) + Math.floor((s - firstOf(kind)) / everyOf(kind)) * everyOf(kind);
/** The first time of a kind's own clock at or after a second of the wave clock. */
const dueFrom = (kind: EventKind, s: number): number => firstOf(kind) + Math.ceil((s - firstOf(kind)) / everyOf(kind)) * everyOf(kind);
/** The most bodies one event is drawn with. */
const MOST = Math.max(...EVENT_KINDS.map((kind) => (makeBed().sim.data.tables.settings[`ev_${kind}_size`].value as { from: number; to: number }).to));

const data = makeBed({ start: { fieldZoomStart: VIEW_OF_ONE } }).sim.data;
const all: LevelData[] = levels.flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))));
/** A level with a gold runner whose stampede is a stampede (no flock of its own), of a length. */
const levelOf = (lengthS: number, open: boolean): LevelData | undefined => all.find((l) => l.lengthS === lengthS && goldRunner(data, l) !== null && sweepBody(data, l) === null && (!open || !walledLevel(l.level)));
/** A ten minute level on an Open Field, and a lord's level. */
const TEN = levelOf(settingNumber('level_length_s'), true);
const LORD = levelOf(settingNumber('lord_level_length_s'), false);

/** The second the clear window before a level's last boss warning opens (l.330). */
const windowOf = (level: LevelData): number => level.fights.find((f) => f.last)!.atS - CLEAR;

/** One event as it was said: its kind and the second of the wave clock. */
interface Said { kind: string; atS: number }

/**
 * A bed of a level, one step in, whose waves send nothing and whose event cap has room for every event of
 * the ride; the runners before the level's last have come and are gone.
 */
function bedOf(level: LevelData): { bed: Bed; own: Own; there: number; room: number } {
  const bed = makeBed({ start: { level: levelId({ land: level.land, level: level.level }), fieldZoomStart: VIEW_OF_ONE } });
  bed.steps(ONE);
  const own = ownOf(bed.state);
  const there = mine(bed.state).length;
  // Room for an event on each step from the runner's last time to the window, and one more.
  const times = goldTimesS(level);
  const room = (Math.ceil((windowOf(level) - times[times.length - ONE]!) / GAP) + ONE) * MOST;
  bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: there, event: there + room };
  own.gold!.sent = times.length - ONE;
  return { bed, own, there, room };
}

/** Ride a bed to a second of the wave clock; the events said on the way, in order. */
function ride(bed: Bed, toS: number): Said[] {
  const said: Said[] = [];
  bed.toWave(toS, (state, events) => {
    for (const e of events) if (e.type === 'eventStarted') said.push({ kind: e.kind, atS: state.clock.wave / bed.sim.data.stepHz });
  });
  return said;
}

/**
 * The clause: the runner came once, before the window, as the last event before it, on a step from which
 * no later step was left; and a kind was told on every step before his (the case held him back to it).
 */
function cameOnLastStep(said: Said[], level: LevelData): void {
  const window = windowOf(level);
  expect(said.filter((s) => s.kind === GOLD_EVENT).length).toBe(ONE);
  const his = said.findIndex((s) => s.kind === GOLD_EVENT);
  expect(said[his]!.atS).toBeLessThan(window);
  expect(said[his]!.atS + GAP).toBeGreaterThanOrEqual(window);
  expect(his).toBe(said.length - ONE);
  const before = said.slice(NONE, his);
  expect(before.length).toBeGreaterThan(NONE);
  for (const [i, s] of before.entries()) {
    expect(EVENT_KINDS as readonly string[]).toContain(s.kind);
    expect(said[i + ONE]!.atS - s.atS).toBeCloseTo(GAP);
  }
}

describe('the gold runner on the last step before the clear window of the last boss', () => {
  it('the data holds a ten minute level on an Open Field and a lord\'s level, each with a gold runner', () => {
    expect(TEN).toBeDefined();
    expect(LORD).toBeDefined();
    expect(goldTimesS(LORD!).length).toBeGreaterThan(goldTimesS(TEN!).length);
  });

  it('a ten minute level, the ring and the ambush both held back from before his last time and free from it on: he comes before the clear window, on the step from which no later one is left', { timeout: RIDE_LIMIT_MS }, () => {
    const level = TEN!;
    const times = goldTimesS(level);
    const his = times[times.length - ONE]!;
    const { bed, own, there, room } = bedOf(level);
    const second = bed.sim.data.stepHz;
    // The case as it was named to the lead: the stampede on its clock at his time, the ring and the ambush
    // owed from before it.
    const held = EVENT_KINDS.filter((kind) => dueBy(kind, his) < his);
    expect(held).toEqual(['ring', 'ambush']);
    bed.state.clock.wave = bed.sim.ctx.ticks(his) - second;
    for (const kind of EVENT_KINDS) own.next[kind] = dueBy(kind, his);
    // Held back: no room under the event's cap, to the tick before his time.
    bed.state.meta.capRow = { ...bed.state.meta.capRow, event: there };
    const waited = ride(bed, his - ONE / second);
    expect(waited).toEqual([]);
    expect(own.noRoom).toEqual(held);
    expect(own.gold!.sent).toBe(times.length - ONE);
    // Free from his time on.
    bed.state.meta.capRow = { ...bed.state.meta.capRow, event: there + room };
    const said = ride(bed, windowOf(level));
    expect(said[NONE]).toEqual({ kind: 'stampede', atS: his });
    cameOnLastStep(said, level);
    expect(own.gold!.sent).toBe(times.length);
  });

  it('the lord\'s level by the same rule, he and the kinds with no place inside walls until two gaps before the window: a kind is told on the first step, he on the last', { timeout: RIDE_LIMIT_MS }, () => {
    const level = LORD!;
    const times = goldTimesS(level);
    const { bed, own } = bedOf(level);
    const second = bed.sim.data.stepHz;
    // The step before the last: two gaps before the window. The kinds' clocks stand as on a level where
    // nothing was held: each at its first time from the second before.
    const from = windowOf(level) - GAP - GAP;
    expect(times[times.length - ONE]!).toBeLessThan(from);
    bed.state.clock.wave = bed.sim.ctx.ticks(from) - second;
    for (const kind of EVENT_KINDS) own.next[kind] = dueFrom(kind, from - ONE);
    const due = EVENT_KINDS.filter((kind) => own.next[kind]! <= from);
    expect(due.length).toBeGreaterThan(ONE);
    // Walls so near the rider that neither a body of an event nor the runner has a place inside them.
    const rider = bed.state.rider.pos;
    const r = settingNumber('rider_body_radius_L');
    bed.state.field.bounds = { x0: rider.x - r, y0: rider.y - r, x1: rider.x + r, y1: rider.y + r };
    const waited = ride(bed, from);
    expect(waited).toEqual([]);
    expect(own.noPlace).toEqual(due);
    expect(own.gold!.sent).toBe(times.length - ONE);
    // The walls open: a place for each.
    delete bed.state.field.bounds;
    const said = ride(bed, windowOf(level));
    expect(said.map((s) => s.kind)).toEqual([due[NONE], GOLD_EVENT]);
    cameOnLastStep(said, level);
    expect(own.gold!.sent).toBe(times.length);
  });

  it('on a step from which a later one is left the order by kind stands: a kind due with him is told first, and he comes one gap later', { timeout: RIDE_LIMIT_MS }, () => {
    const level = TEN!;
    const times = goldTimesS(level);
    const his = times[times.length - ONE]!;
    const { bed, own } = bedOf(level);
    const second = bed.sim.data.stepHz;
    // Only the first kind is due, at his time; the others not before the level's end.
    const [kind] = EVENT_KINDS;
    bed.state.clock.wave = bed.sim.ctx.ticks(his) - second;
    for (const k of EVENT_KINDS) own.next[k] = k === kind ? his : level.lengthS + level.lengthS;
    expect(his + GAP + GAP).toBeLessThan(windowOf(level));
    const said = ride(bed, his + GAP + ONE);
    expect(said).toEqual([{ kind, atS: his }, { kind: GOLD_EVENT, atS: his + GAP }]);
  });
});
