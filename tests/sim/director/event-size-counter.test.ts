// O1041, THE COUNTER OF THE FIGURE IS NO YES-SAYER: made rides whose answer is known.
//
// The figure (tests/sim/director/events-under-size-count.test.ts; the lead's en93, point 3, Dec 12, 2026) is
// read from a counter (./event-size-counter.ts). On the stored rides nothing says what the counter should
// answer, and the four orders of its columns cannot fail by its making. So the counter is held here, on the
// director's own bed (the standing rider, whom nothing kills and who kills nothing; the real enemies and the
// real director), where the room under the event's cap is laid by the test and the answer follows from the
// rule (the manager's BUILD-47 (b), Dec 4, 2026: "An event with room for a part is told by the part that is
// born"; the director lands "never past the event's cap", src/sim/director/index.ts, land):
//   1. room for the whole size: told once, landed once, nothing under, nothing cut; the size told is noted;
//   2. room under the low end at the tell: told under, born under, not cut (the part told is the part born);
//   3. room for the whole at the tell and for fewer than the low end at the landing: not told under; cut and
//      born under, not born none;
//   4. room for the whole at the tell and for none at the landing: cut, born under and born none;
//   5. a ride with no event told counts nothing;
//   6. room for the whole size, and one body of the event gone from the list in the step of its birth (felled
//      by a weapon as it came: the enemies' step takes a body that is gone out of the list at its end,
//      src/sim/enemies/index.ts): the step said the whole size born, so the landing is not cut and not born
//      under. The row's cause: on two stored rides four landings of an ambush read as cut, each with its
//      whole size said born by the step and the bodies lacking said killed in that same step (MEASURED Dec 12,
//      2026 on main 02dfdff0 by the floor's first reader).
// Each for every kind of the three (5 once). NOT HELD HERE: `dropped` and `mixed` (no made ride of this file takes a
// warning back or lands two events on one step); a flock that forms at once.
// Not a test of the view: every bed is laid at a view of 1 by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { State } from '../../../src/sim/contract/index';
import { EVENT_KINDS } from '../../../src/sim/director/index';
import { RIDE_LIMIT_MS, makeBed, mine } from './driver';
import type { Bed } from './driver';
import { makeCounter, none } from './event-size-counter';
import type { Count, Counter, Kind } from './event-size-counter';

const LIMIT_MS = RIDE_LIMIT_MS;
/** The view of 1 by name: the field shown whole. */
const VIEW_OF_ONE = ZOOM_NONE;
/** A share of the test's own: how far toward the level's first event the bed rides before its event is called. */
const INTO = 1 / 2;

interface Own { next: Record<string, number>; pending: { kind: string; size: number; at: number }[] }
const ownOf = (state: State): Own => state.director.own as unknown as Own;
const sizeOf = (bed: Bed, kind: Kind): { from: number; to: number } => bed.sim.data.tables.settings[`ev_${kind}_size`]!.value as { from: number; to: number };

/** What a made ride gave: the counter after it, the size its event was told with, the bodies of the event born, and of them the ones taken out of the list in the step of their birth. */
interface Made { counter: Counter; told: number; born: number; felled: number }

/**
 * One event of a kind on the director's bed. `atTell` is the room under the event's cap when it falls due;
 * `atLanding`, where given, is the room the cap is brought down to through its warning. Both from the kind's
 * size by the data. With `called` false no event is called and the bed rides as long. With `fell` true the
 * first body of the event born on a step is taken out of the list before the counter is given the step, as the
 * enemies' step takes out a body felled on the step it came; the step's events are given as they were sent.
 */
function made(kind: Kind, atTell: (size: { from: number; to: number }) => number, atLanding?: (size: { from: number; to: number }) => number, called = true, fell = false): Made {
  const bed = makeBed({ start: { fieldZoomStart: VIEW_OF_ONE } });
  const data = bed.sim.data;
  const size = sizeOf(bed, kind);
  // Into the level, where the waves send bodies; then no event of the level's own before its end.
  bed.toWave(settingNumber('ev_stampede_first_s') * INTO);
  const own = ownOf(bed.state);
  const never = data.level(bed.state.meta.start.level).lengthS;
  for (const k of Object.keys(own.next)) own.next[k] = never + never;
  expect(own.pending, 'the bed\'s premise: no event waits').toEqual([]);
  const counter = makeCounter(bed.state, (k) => sizeOf(bed, k).from);
  const feed = (state: State, events: Parameters<Counter['step']>[1]): void => counter.step(state, events);
  // A row whose two caps are one, so that the waves may fill all of it: the room under it is the test's.
  const room = (n: number): void => {
    const there = mine(bed.state).length;
    bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: there + n, event: there + n };
  };
  room(atTell(size));
  if (called) own.next[kind] = bed.state.clock.wave / data.stepHz;
  bed.steps(1, feed);
  const told = own.pending.find((p) => p.kind === kind)?.size ?? 0;
  let born = 0;
  let felled = 0;
  if (atLanding !== undefined) room(atLanding(size));
  bed.steps(bed.sim.ctx.ticks(settingNumber(`ev_${kind}_warn_s`)) + 1, (state, events) => {
    const came = events.flatMap((e) => (e.type === 'enemySpawned' && e.form === 'event' ? [e.id] : []));
    if (fell && felled === 0 && came.length > 0) {
      const lost = came[0]!;
      const stood = state.enemies.length;
      state.enemies = state.enemies.filter((e) => e.id !== lost);
      felled += stood - state.enemies.length;
    }
    feed(state, events);
    born += came.length;
    // The room at the landing is kept through the warning, whatever came or went on the step.
    if (atLanding !== undefined && own.pending.length > 0) room(atLanding(size));
  });
  expect(own.pending, 'the ride is over: nothing waits').toEqual([]);
  return { counter, told, born, felled };
}

const count = (over: Partial<Count>): Count => ({ ...none(), ...over });
/** The count of every kind but one: nothing. */
function others(counter: Counter, kind: Kind): void {
  for (const k of EVENT_KINDS) if (k !== kind) expect(counter.tally[k], k).toEqual(none());
}

describe('O1041, the counter of the figure on made rides whose answer is known', () => {
  it.each(EVENT_KINDS)('1. the %s with room for its whole size: told once, landed once, nothing under and nothing cut; the size told is noted', { timeout: LIMIT_MS }, (kind) => {
    const m = made(kind, (size) => size.to);
    expect(m.told, 'the bed\'s premise: the whole size is told').toBeGreaterThanOrEqual(sizeOf(makeBed(), kind).from);
    expect(m.born, 'the bed\'s premise: the whole size is born').toBe(m.told);
    expect(m.counter.tally[kind]).toEqual(count({ told: 1, landed: 1 }));
    expect(m.counter.sizes[kind]).toEqual([m.told]);
    others(m.counter, kind);
  });

  it.each(EVENT_KINDS)('2. the %s with room under the low end at its tell: told under and born under, not cut', { timeout: LIMIT_MS }, (kind) => {
    const m = made(kind, (size) => size.from - 1);
    expect(sizeOf(makeBed(), kind).from - 1, 'the bed\'s premise: a part of one body or more').toBeGreaterThan(0);
    expect(m.told, 'the bed\'s premise: the part is told').toBe(sizeOf(makeBed(), kind).from - 1);
    expect(m.born, 'the bed\'s premise: the part told is the part born').toBe(m.told);
    expect(m.counter.tally[kind]).toEqual(count({ told: 1, toldUnder: 1, landed: 1, bornUnder: 1 }));
    expect(m.counter.sizes[kind]).toEqual([m.told]);
    others(m.counter, kind);
  });

  it.each(EVENT_KINDS)('3. the %s with room for the whole at its tell and for fewer than the low end at its landing: not told under; cut and born under, not born none', { timeout: LIMIT_MS }, (kind) => {
    const m = made(kind, (size) => size.to, (size) => size.from - 1);
    expect(m.told, 'the bed\'s premise: the whole size is told').toBeGreaterThanOrEqual(sizeOf(makeBed(), kind).from);
    expect(m.born, 'the bed\'s premise: fewer are born than were told, and one or more').toBe(sizeOf(makeBed(), kind).from - 1);
    expect(m.counter.tally[kind]).toEqual(count({ told: 1, landed: 1, bornUnder: 1, cut: 1 }));
    others(m.counter, kind);
  });

  it.each(EVENT_KINDS)('4. the %s with room for the whole at its tell and for none at its landing: cut, born under and born none', { timeout: LIMIT_MS }, (kind) => {
    const m = made(kind, (size) => size.to, () => 0);
    expect(m.told, 'the bed\'s premise: the whole size is told').toBeGreaterThanOrEqual(sizeOf(makeBed(), kind).from);
    expect(m.born, 'the bed\'s premise: none is born').toBe(0);
    expect(m.counter.tally[kind]).toEqual(count({ told: 1, landed: 1, bornUnder: 1, bornNone: 1, cut: 1 }));
    others(m.counter, kind);
  });

  it('5. a ride with no event told counts nothing', { timeout: LIMIT_MS }, () => {
    const m = made(EVENT_KINDS[0], (size) => size.to, undefined, false);
    expect(m.told).toBe(0);
    for (const k of EVENT_KINDS) {
      expect(m.counter.tally[k], k).toEqual(none());
      expect(m.counter.sizes[k], k).toEqual([]);
    }
  });

  it.each(EVENT_KINDS)('6. the %s with room for its whole size and one body gone from the list in the step of its birth: the whole size was born, nothing under and nothing cut', { timeout: LIMIT_MS }, (kind) => {
    const m = made(kind, (size) => size.to, undefined, true, true);
    expect(m.told, 'the bed\'s premise: the whole size is told').toBeGreaterThanOrEqual(sizeOf(makeBed(), kind).from);
    expect(m.born, 'the bed\'s premise: the step says the whole size born').toBe(m.told);
    expect(m.felled, 'the bed\'s premise: one body of the event left the list in the step it came').toBe(1);
    expect(m.counter.tally[kind]).toEqual(count({ told: 1, landed: 1 }));
    expect(m.counter.sizes[kind]).toEqual([m.told]);
    others(m.counter, kind);
  });
});
