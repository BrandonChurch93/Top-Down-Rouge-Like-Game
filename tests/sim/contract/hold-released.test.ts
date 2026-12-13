// The word of a Hold let go because its item is no longer a legal pick (row O3218 of work/OWED.md; the cards'
// builder's ask of Dec 11, 2026, 7:51 PM MT, on the lead's order cch210 as he gives it). THE PLAN:
// game-plan/GAME-PLAN-exact-rules.md l.37, C3: "Validate after each committed change and just before that
// hand opens. If no longer legal, release and refund the charge, show why, and draw normally."
// The form alone is held here, on the contract's fixture: the sending is the cards' builder's, held by his
// own tests; the showing of why is the screens'. No number of the game is typed: the count is the state's.
import { describe, expect, it } from 'vitest';
import { EVENT_TYPES, hashState, makeFixture } from '../../../src/sim/contract/index';
import type { DataId, SimEvent } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

type Of<T extends SimEvent['type']> = Extract<SimEvent, { type: T }>;

/** A made word for the item: the form alone is held, no card of the data is asked. */
const AN_ITEM: DataId = 'an item of the test';

describe('holdReleased: a carried Hold was let go, its item no longer a legal pick', () => {
  it('is an event name of the contract, once', () => {
    const names: readonly string[] = EVENT_TYPES;
    expect(names.filter((n) => n === 'holdReleased').length).toBe(1);
  });

  it('carries the item let go and the Hold charges left once the one came back, and no key more: tsc holds the shape whole', () => {
    const every = { type: true, tick: true, item: true, charges: true } satisfies Record<keyof Of<'holdReleased'>, true>;
    const anItem: [Of<'holdReleased'>['item']] extends [DataId] ? true : false = true;
    const aCount: [Of<'holdReleased'>['charges']] extends [number] ? true : false = true;
    expect(Object.keys(every).sort()).toEqual(['charges', 'item', 'tick', 'type']);
    expect(anItem && aCount).toBe(true);
  });

  it('is stamped with its tick by the context, and moves no key of State', () => {
    const { state, ctx } = makeFixture({});
    const before = hashState(state);
    ctx.emit({ type: 'holdReleased', item: AN_ITEM, charges: state.charges.hold });
    const events = ctx.takeEvents();
    expect(events.map((e) => e.type)).toEqual(['holdReleased']);
    const said = events[0] as Of<'holdReleased'>;
    expect(said.tick).toBe(state.clock.tick);
    expect(said.item).toBe(AN_ITEM);
    expect(said.charges).toBe(state.charges.hold);
    expect(hashState(state)).toBe(before);
  });
});
