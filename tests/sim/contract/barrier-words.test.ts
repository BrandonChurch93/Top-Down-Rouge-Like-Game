// The words of a raised barrier (the lead's yes of Dec 5, 2026, 11:11 AM MT, on the scene's ask of 8:41 AM
// MT; the names told to the makers, the field and the painters at 11:13 AM MT, with the field's builder's
// words of 11:14 AM MT and the roles' builder's of 11:15 AM MT): WHAT it is (Barrier.what, a word of
// BARRIER_WHATS said by its maker in the ask), the tick it was raised (Barrier.from, written by the field)
// and the end's own word (the event barrierEnded, sent by the field in the tick it takes one off). The form
// alone is held here, on the contract's stub field: the real field's writing is its builder's, held by its
// own tests. No number of the game is typed: the sizes and the time are settings of the plan.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import {
  BARRIER_ENDS, BARRIER_WHATS, EVENT_TYPES, barrierEnd, barrierStrays, hashState, makeFixture, solidCapsule, solidCircle,
} from '../../../src/sim/contract/index';
import type { Barrier, BarrierAsk, BarrierLowerHow, BarrierWhat, Fixture, SimEvent } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const SMALL = settingNumber('prop_small_radius_L');
const GAP = settingNumber('prop_min_gap_L');
/** A length of time of the plan, for a barrier's `until`: any setting in seconds serves. */
const A_WHILE_S = settingNumber('victory_settle_s');

function ask(f: Fixture, what?: BarrierWhat): BarrierAsk {
  const said: BarrierAsk = { shape: solidCircle(GAP, SMALL, SMALL), until: f.state.clock.tick + f.ctx.ticks(A_WHILE_S), owner: 'boss' };
  if (what !== undefined) said.what = what;
  return said;
}

/**
 * R181 (the lead's ruling ct84 of Dec 10, 2026, 9:41 PM MT): the words an owner may say at field.lower. 'lowered',
 * no word, the barrier's own ending picture; 'shattered', where the plan's word for that end is a break; 'sunk',
 * where it is a sinking; 'moved', where nothing ended.
 */
const OWNERS_WORDS: BarrierLowerHow[] = ['lowered', 'shattered', 'sunk', 'moved'];

/** A barrier of the ask's shape with that id, for a word made from one the field has taken off. */
function standingOr(f: Fixture, id: number, said: BarrierAsk): Barrier {
  return f.state.field.barriers!.find((b) => b.id === id) ?? { id, class: 'barrier', shape: said.shape, until: said.until, owner: said.owner };
}

function standing(f: Fixture, id: number): Barrier {
  return f.state.field.barriers!.find((b) => b.id === id)!;
}

function ends(f: Fixture): Extract<SimEvent, { type: 'barrierEnded' }>[] {
  return f.ctx.events.filter((e): e is Extract<SimEvent, { type: 'barrierEnded' }> => e.type === 'barrierEnded');
}

describe('Barrier.what: the word of what a raised solid is', () => {
  it('the list is closed and holds each word once', () => {
    expect(BARRIER_WHATS.length).toBeGreaterThan(0);
    expect(new Set<string>(BARRIER_WHATS).size).toBe(BARRIER_WHATS.length);
  });

  it('an ask that says no word lays a barrier with no key: it is what it was', () => {
    const f = makeFixture({});
    const id = f.modules.field.raise!(f.state, f.ctx, ask(f));
    expect('what' in standing(f, id)).toBe(false);
  });

  it('the field copies the maker\'s word, each word of the list, onto the barrier it lays', () => {
    for (const what of BARRIER_WHATS) {
      const f = makeFixture({});
      const id = f.modules.field.raise!(f.state, f.ctx, ask(f, what));
      expect(standing(f, id).what, what).toBe(what);
    }
  });

  it('the word is state: the hash moves with it, and from one word to another', () => {
    const [one, other] = BARRIER_WHATS;
    const plain = makeFixture({});
    plain.modules.field.raise!(plain.state, plain.ctx, ask(plain));
    const said = makeFixture({});
    const id = said.modules.field.raise!(said.state, said.ctx, ask(said, one));
    const first = hashState(said.state);
    expect(first).not.toBe(hashState(plain.state));
    standing(said, id).what = other!;
    expect(hashState(said.state)).not.toBe(first);
  });
});

describe('Barrier.from: the tick a barrier was raised', () => {
  it('the field writes the tick of the raise, whatever the ask says of its end', () => {
    const f = makeFixture({});
    f.state.clock.tick += f.ctx.ticks(A_WHILE_S);
    const id = f.modules.field.raise!(f.state, f.ctx, ask(f));
    expect(standing(f, id).from).toBe(f.state.clock.tick);
    f.state.clock.tick += 1;
    const next = f.modules.field.raise!(f.state, f.ctx, ask(f));
    expect(standing(f, next).from).toBe(f.state.clock.tick);
    expect(standing(f, id).from).toBe(f.state.clock.tick - 1);
  });

  it('a barrier with no tick of its raise does not stray; one raised after this tick or after its own end does', () => {
    const f = makeFixture({});
    const tick = f.state.clock.tick;
    const bare: Barrier = { id: -1, class: 'barrier', shape: solidCircle(GAP, SMALL, SMALL), until: tick + f.ctx.ticks(A_WHILE_S), owner: 'field' };
    expect(barrierStrays(bare, tick)).toBe(false);
    expect(barrierStrays({ ...bare, from: tick }, tick)).toBe(false);
    expect(barrierStrays({ ...bare, from: tick + 1 }, tick)).toBe(true);
    expect(barrierStrays({ ...bare, from: bare.until + 1 }, bare.until + 1)).toBe(true);
  });
});

describe('barrierEnded: the end\'s own word', () => {
  it('the name stands in EVENT_TYPES once, and the ways of ending are a closed list, each word once: the field\'s own and the four an owner may say (R181)', () => {
    expect(EVENT_TYPES.filter((name) => name === 'barrierEnded')).toHaveLength(1);
    expect(new Set<string>(BARRIER_ENDS).size).toBe(BARRIER_ENDS.length);
    const owners: BarrierLowerHow[] = OWNERS_WORDS;
    expect([...BARRIER_ENDS].sort()).toEqual(['spent', ...owners].sort());
    // @ts-expect-error the field's own word is no owner's to say
    const notAnOwners: BarrierLowerHow = 'spent';
    expect(BARRIER_ENDS).toContain(notAnOwners);
  });

  it('the event of a barrier is made from the barrier: its id, how it went, the middle of its shape, and its word where it has one', () => {
    const f = makeFixture({});
    const round: Barrier = { id: -1, class: 'barrier', shape: solidCircle(GAP, SMALL, SMALL), until: f.state.clock.tick, owner: 'boss' };
    expect(barrierEnd(round, 'spent')).toEqual({ type: 'barrierEnded', id: round.id, how: 'spent', pos: { x: round.shape.x, y: round.shape.y } });
    const [what] = BARRIER_WHATS;
    const long: Barrier = { id: -2, class: 'barrier', shape: solidCapsule(SMALL, GAP, GAP, SMALL, 0), until: f.state.clock.tick, owner: 'enemies', what };
    expect(barrierEnd(long, 'lowered')).toEqual({ type: 'barrierEnded', id: long.id, how: 'lowered', pos: { x: long.shape.x, y: long.shape.y }, what });
    // The place is the event's own: no reader of the event holds the barrier's shape by it.
    expect(barrierEnd(long, 'lowered').pos).not.toBe(long.shape);
  });

  it('a barrier that stands sends nothing; taken off at its until it is told once as spent, in that tick', () => {
    const f = makeFixture({});
    const [what] = BARRIER_WHATS;
    const said = ask(f, what);
    const id = f.modules.field.raise!(f.state, f.ctx, said);
    f.state.clock.tick = said.until - 1;
    f.modules.field.cleanUp(f.state, f.ctx);
    expect(ends(f)).toEqual([]);
    f.state.clock.tick = said.until;
    f.modules.field.cleanUp(f.state, f.ctx);
    expect(ends(f)).toEqual([{ type: 'barrierEnded', id, how: 'spent', pos: { x: said.shape.x, y: said.shape.y }, what, tick: said.until }]);
    f.state.clock.tick = said.until + 1;
    f.modules.field.cleanUp(f.state, f.ctx);
    expect(ends(f)).toHaveLength(1);
  });

  it('lowered before its until it is told once as lowered, in the tick of the lowering; a second lowering tells nothing', () => {
    const f = makeFixture({});
    const said = ask(f);
    const id = f.modules.field.raise!(f.state, f.ctx, said);
    f.state.clock.tick += 1;
    expect(f.modules.field.lower!(f.state, f.ctx, id)).toBe(true);
    expect(ends(f)).toEqual([{ type: 'barrierEnded', id, how: 'lowered', pos: { x: said.shape.x, y: said.shape.y }, tick: f.state.clock.tick }]);
    expect(f.modules.field.lower!(f.state, f.ctx, id)).toBe(false);
    f.state.clock.tick = said.until;
    f.modules.field.cleanUp(f.state, f.ctx);
    expect(ends(f)).toHaveLength(1);
  });

  it('lowered with its owner\'s word it is told once by that word: a block that broke is told as shattered', () => {
    const f = makeFixture({});
    const [what] = BARRIER_WHATS;
    const said = ask(f, what);
    const id = f.modules.field.raise!(f.state, f.ctx, said);
    expect(f.modules.field.lower!(f.state, f.ctx, id, 'shattered')).toBe(true);
    expect(ends(f)).toEqual([{ type: 'barrierEnded', id, how: 'shattered', pos: { x: said.shape.x, y: said.shape.y }, what, tick: f.state.clock.tick }]);
    const next = f.modules.field.raise!(f.state, f.ctx, said);
    expect(f.modules.field.lower!(f.state, f.ctx, next, 'lowered')).toBe(true);
    expect(ends(f).map((e) => e.how)).toEqual(['shattered', 'lowered']);
  });

  it('R181: every word an owner may say is told as said, once, with the barrier\'s place and its word: a sinking as sunk, a thing that goes on as moved', () => {
    const f = makeFixture({});
    const [what] = BARRIER_WHATS;
    const said = ask(f, what);
    for (const how of OWNERS_WORDS) {
      const id = f.modules.field.raise!(f.state, f.ctx, said);
      expect(f.modules.field.lower!(f.state, f.ctx, id, how)).toBe(true);
      expect(ends(f).at(-1)).toEqual({ type: 'barrierEnded', id, how, pos: { x: said.shape.x, y: said.shape.y }, what, tick: f.state.clock.tick });
      expect(barrierEnd(standingOr(f, id, said), how).how).toBe(how);
    }
    expect(ends(f).map((e) => e.how)).toEqual(OWNERS_WORDS);
  });

  it('R181, "moved", where nothing ended: the barrier its owner raises in the same tick stands after the lowering, with a new id, and is told by no event', () => {
    const f = makeFixture({});
    const [what] = BARRIER_WHATS;
    const said = ask(f, what);
    const id = f.modules.field.raise!(f.state, f.ctx, said);
    expect(f.modules.field.lower!(f.state, f.ctx, id, 'moved')).toBe(true);
    const longer: BarrierAsk = { ...said, until: said.until + f.ctx.ticks(A_WHILE_S) };
    const next = f.modules.field.raise!(f.state, f.ctx, longer);
    expect(next).not.toBe(id);
    expect(f.state.field.barriers!.map((b) => b.id)).toEqual([next]);
    expect(standing(f, next).until).toBe(longer.until);
    expect(ends(f)).toEqual([{ type: 'barrierEnded', id, how: 'moved', pos: { x: said.shape.x, y: said.shape.y }, what, tick: f.state.clock.tick }]);
  });
});
