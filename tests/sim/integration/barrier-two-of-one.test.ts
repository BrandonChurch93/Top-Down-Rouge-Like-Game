// THE BED'S WATCH COUNTS THE TICKS ON WHICH TWO BARRIERS WITH NO END OF ONE MAKER AND ONE KIND STAND
// (row O1991, the keeper's PICK 1835 (1) of Dec 12, 2026, 10:41 PM MT; work/INTEGRATION.md, "What the guard
// S1 cannot see: a barrier with no end (`until` at the greatest number) that outlives its maker, and a
// second barrier where one should stand").
// WHY: the first of the two is the watch's S2 (fills.ts; barrier-no-end.test.ts). The second is no fault the
// watch can name for every kind: how many of a kind a maker stands at once is its card's (the mirrors of
// src/sim/boss/marksman-la4.ts are many), and no word of the contract and no row of the data says the
// count. So the watch COUNTS and names no fault: the ticks on which two barriers with no end, of one maker
// (`ownerId`) and one kind (`what`), stood together. A ride whose maker has one such thing by the plan reads
// the count as none (no-end-ride.ts; the Briar Boggart's stone is its one club, game-plan/boss-cards/
// LA7-gloaming-glade.md l.36 to l.48). The sweep of the later lands saw that very thing on LA7.2, a second
// stone, and no guard spoke.
// HELD HERE, on the contract's stubs, one clause a test: the count rises by one on each tick two such stand;
// it does not rise for one alone, for two kinds, for two makers, for two that have an end, for two that say
// no kind or name no maker, or once one of the two is lowered; and the watch names no fault of it.
// NOT HELD: that any maker of the game keeps to one (the stone's ride holds its own); a count of three.
// This file is not about the view: its bed is laid at a view of 1 by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { BARRIER_WHATS, ZOOM_NONE, isBarrierId, makeFixture, solidCircle, stubModules } from '../../../src/sim/index';
import type { Barrier, Enemy, Fixture } from '../../../src/sim/index';
import { fillFaults, newFillFacts, newFillWatch } from './fills';
import type { FillFacts } from './fills';
import { readLimit } from './limits';

readLimit();

/** Counts of this file. */
const NONE = 0;
const ONE = 1;
const TWO = 2;
/** No slot of the director's (SpawnRequest.slot). */
const NO_SLOT = -ONE;
/** "No end", as the makers write it: the greatest whole number. */
const NO_END = Number.MAX_SAFE_INTEGER;
/** Lengths and times of this file, each a setting of the plan: the knight's body, a while, a share. */
const BODY = settingNumber('rider_body_radius_L');
const A_WHILE_S = settingNumber('victory_settle_s');
const SHARE = settingNumber('revive_health');
/**
 * The count's own name in the watch's `written` (fills.ts, TWO_OF_ONE_FACT), typed here letter for letter
 * so that this file fails by a count and not by a name that is not there yet.
 */
const FACT = 'two barriers with no end of one maker and one kind';
/** Two kinds of a barrier, the list's first two words (BARRIER_WHATS): which two is nothing to the count. */
const A_KIND = BARRIER_WHATS[NONE];
const ANOTHER_KIND = BARRIER_WHATS[ONE];

interface Bed {
  f: Fixture;
  facts: FillFacts;
  /** One call of the watch after a tick: its faults that name a barrier. */
  look: () => string[];
  /** The count as it stands. */
  count: () => number;
}

/** A stubbed state whose clock has run a while, watched from there. */
function bed(): Bed {
  const f = makeFixture({ modules: stubModules(), start: { fieldZoomStart: ZOOM_NONE } });
  f.state.clock.tick = f.ctx.ticks(A_WHILE_S);
  const watch = newFillWatch(f.state);
  const facts = newFillFacts();
  const look = (): string[] => {
    f.state.clock.tick += ONE;
    return fillFaults([], f.state, true, watch, facts, f.state.nextId.pickup).filter((fault) => fault.includes('barrier'));
  };
  return { f, facts, look, count: () => facts.written[FACT] ?? NONE };
}

/** A body that makes a barrier: a boss's, `k` places along from the knight. */
function aMaker(b: Bed, k: number): Enemy {
  const at = b.f.state.rider.pos;
  return b.f.modules.enemies.spawn(b.f.state, b.f.ctx, { body: 'none', form: 'boss', pos: { x: at.x + k * (BODY + BODY + BODY), y: at.y }, hpMult: SHARE, hp: null, slot: NO_SLOT });
}

/** A barrier raised through the field's own door, `k` places up from its maker, with the end, the kind and the maker as given. */
function raised(b: Bed, maker: Enemy, k: number, until: number, what: Barrier['what'], named = true): Barrier {
  const id = b.f.modules.field.raise!(b.f.state, b.f.ctx, {
    shape: solidCircle(maker.pos.x, maker.pos.y + k * (BODY + BODY + BODY), BODY), until, owner: 'boss',
    ...(named ? { ownerId: maker.id } : {}), ...(what !== undefined ? { what } : {}),
  });
  expect(isBarrierId(id)).toBe(true);
  return b.f.state.field.barriers!.find((barrier) => barrier.id === id)!;
}

describe('the bed\'s watch counts the ticks on which two barriers with no end of one maker and one kind stand', () => {
  it('two of one maker and one kind: the count rises by one on each tick they stand, and no fault is named', () => {
    const b = bed();
    const maker = aMaker(b, ONE);
    raised(b, maker, ONE, NO_END, A_KIND);
    raised(b, maker, TWO, NO_END, A_KIND);
    expect(b.look()).toEqual([]);
    expect(b.count()).toBe(ONE);
    expect(b.look()).toEqual([]);
    expect(b.count()).toBe(TWO);
  });

  it('once one of the two is lowered the count rises no more', () => {
    const b = bed();
    const maker = aMaker(b, ONE);
    raised(b, maker, ONE, NO_END, A_KIND);
    const second = raised(b, maker, TWO, NO_END, A_KIND);
    b.look();
    expect(b.count()).toBe(ONE);
    expect(b.f.modules.field.lower!(b.f.state, b.f.ctx, second.id)).toBe(true);
    expect(b.look()).toEqual([]);
    expect(b.count()).toBe(ONE);
  });

  it('one alone is not counted', () => {
    const b = bed();
    raised(b, aMaker(b, ONE), ONE, NO_END, A_KIND);
    expect(b.look()).toEqual([]);
    expect(b.count()).toBe(NONE);
  });

  it('two kinds of one maker are not counted', () => {
    const b = bed();
    const maker = aMaker(b, ONE);
    raised(b, maker, ONE, NO_END, A_KIND);
    raised(b, maker, TWO, NO_END, ANOTHER_KIND);
    expect(b.look()).toEqual([]);
    expect(b.count()).toBe(NONE);
  });

  it('one kind of two makers is not counted', () => {
    const b = bed();
    raised(b, aMaker(b, ONE), ONE, NO_END, A_KIND);
    raised(b, aMaker(b, TWO), ONE, NO_END, A_KIND);
    expect(b.look()).toEqual([]);
    expect(b.count()).toBe(NONE);
  });

  it('two that have an end are not counted: the field takes each off at its `until`', () => {
    const b = bed();
    const maker = aMaker(b, ONE);
    const end = b.f.state.clock.tick + b.f.ctx.ticks(A_WHILE_S);
    raised(b, maker, ONE, end, A_KIND);
    raised(b, maker, TWO, end, A_KIND);
    expect(b.look()).toEqual([]);
    expect(b.count()).toBe(NONE);
  });

  it('two that say no kind are not counted: the watch cannot say they are one thing twice', () => {
    const b = bed();
    const maker = aMaker(b, ONE);
    raised(b, maker, ONE, NO_END, undefined);
    raised(b, maker, TWO, NO_END, undefined);
    expect(b.look()).toEqual([]);
    expect(b.count()).toBe(NONE);
  });

  it('two that name no maker are not counted here: S2 names each a fault of its own', () => {
    const b = bed();
    const maker = aMaker(b, ONE);
    raised(b, maker, ONE, NO_END, A_KIND, false);
    raised(b, maker, TWO, NO_END, A_KIND, false);
    expect(b.look().length).toBe(TWO);
    expect(b.count()).toBe(NONE);
  });
});
