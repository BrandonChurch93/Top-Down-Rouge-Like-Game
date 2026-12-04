// The event of a field event that could not be held (the manager's BUILD-40, points 1 to 3; the lead's yes
// of Dec 4, 2026, 12:18 AM MT; src/sim/contract/README.md, "An event that could not be held"). The words
// alone: the director sends it in the walls' rev, and the bed's table reads it by level then.
import { describe, expect, it } from 'vitest';
import { EVENT_TYPES, NOT_HELD_WHYS, hashState, makeFixture } from '../../../src/sim/contract/index';
import type { NotHeldWhy, SimEvent } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

type Of<T extends SimEvent['type']> = Extract<SimEvent, { type: T }>;

describe('eventNotHeld: a field event that fell due and could not be held', () => {
  it('is an event name of the contract, once', () => {
    const names: readonly string[] = EVENT_TYPES;
    expect(names.filter((n) => n === 'eventNotHeld').length).toBe(1);
  });

  it('says why in one of three words, a closed list that tsc holds whole', () => {
    const every = { noPlace: true, walled: true, noRoom: true } satisfies Record<NotHeldWhy, true>;
    expect([...NOT_HELD_WHYS].sort()).toEqual(Object.keys(every).sort());
    expect(new Set(NOT_HELD_WHYS).size).toBe(NOT_HELD_WHYS.length);
  });

  it("names the event by the word eventStarted would have said, so that a reader counts the two by one key", () => {
    const sameKey: [Of<'eventNotHeld'>['kind']] extends [Of<'eventStarted'>['kind']] ? true : false = true;
    expect(sameKey).toBe(true);
  });

  it('is stamped with its tick by the context, and moves no key of State', () => {
    const { state, ctx } = makeFixture({});
    const before = hashState(state);
    for (const why of NOT_HELD_WHYS) ctx.emit({ type: 'eventNotHeld', kind: 'none', why });
    const events = ctx.takeEvents();
    expect(events.map((e) => e.type)).toEqual(NOT_HELD_WHYS.map(() => 'eventNotHeld'));
    expect(events.every((e) => e.tick === state.clock.tick)).toBe(true);
    expect(events.map((e) => (e as Of<'eventNotHeld'>).why)).toEqual([...NOT_HELD_WHYS]);
    expect(hashState(state)).toBe(before);
  });
});
