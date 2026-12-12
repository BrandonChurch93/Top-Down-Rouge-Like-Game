// THE BED'S WATCH, S3: NO MORE THORN STAKES OF ONE MAKER STAND AT ONCE THAN THE PLAN'S COUNT (row O1991 of
// work/OWED.md, the second of the "two things its guard cannot see": "a second barrier where one should
// stand"; named NOT HELD by barrier-no-end.test.ts, no-end-ride.ts and the journal, "the plan names no
// count for each kind").
// WHY: the watch's S1 (fills.ts) holds a barrier to its `until` and to an id of its own, and S2 holds one
// with no end to its maker. Neither counts: a maker that raised its solids twice over, the first not yet
// down, would stand a second wall where the plan wants one, and every ride of the bed would stay green.
// THE PLAN NAMES ONE COUNT THAT THE DATA HOLDS, and the watch holds that one: the Briar Huntmistress's Thorn
// Stakes, game-plan/boss-cards/LA2-blackwood-weald.md l.60, "`huntmistress.stake_count` = 2 max ... Only one
// tether can exist". Since the contract's T49 a raised solid says what it is (src/sim/contract/types.ts,
// Barrier.what, BARRIER_WHATS: 'stake'), so the watch can tell a stake from any other barrier.
// HELD HERE, on the contract's stubs, one clause a test: as many stakes of one maker as the data's count
// give no fault; one more is a fault, named with the maker and both counts, in a world tick and in the
// settling, on every tick it stands so and no more once one is lowered; the count is by maker (two makers
// with the count each give none); a barrier of another word, or of none, is not counted.
// A PICK (the card names one Huntmistress and no second): the count is of the stakes that name one maker
// (Barrier.ownerId); stakes that name none are counted together. To undo: count every stake of the field.
// NOT HELD: a count of any other kind (the stone, the drum, the disk, the block, the mirrors, the clusters,
// the bramble, the ridge, the pikes: their counts are words of cards and no key of the data: READ,
// src/data/settings.json holds `huntmistress.stake_count` alone among them); where the stakes stand; the
// one tether (no barrier: a shape of the fight).
// The whole rides of the bed ask the same watch at every tick; land-2-ride.test.ts rides the first level
// the Huntmistress fights on. This file is not about the view: its bed is laid at a view of 1 by name. No
// number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, isBarrierId, makeFixture, solidCircle, stubModules } from '../../../src/sim/index';
import type { Barrier, Enemy, Fixture } from '../../../src/sim/index';
import * as fills from './fills';
import { fillFaults, newFillFacts, newFillWatch } from './fills';
import type { FillFacts } from './fills';
import { readLimit } from './limits';

readLimit();

/** Counts of this file. */
const NONE = 0;
const ONE = 1;
/** No slot of the director's (SpawnRequest.slot). */
const NO_SLOT = -ONE;
/** The plan's count of the stakes, read from the data. */
const COUNT = settingNumber('huntmistress.stake_count');
/** Lengths and times of this file, each a setting of the plan: the knight's body, a while, a share. */
const BODY = settingNumber('rider_body_radius_L');
const A_WHILE_S = settingNumber('victory_settle_s');
const SHARE = settingNumber('revive_health');
/** The word of a stake, and another word of the same list. */
const STAKE: NonNullable<Barrier['what']> = 'stake';
const OTHER: NonNullable<Barrier['what']> = 'mirror';
/** The words the watch's line holds. */
const WORDS = 'stakes';
/** The name of the watch's count of the ticks a stake stood on, taken by name so that the file runs where the watch has none yet. */
const STAKES_FACT = (fills as unknown as { STAKES_FACT?: string }).STAKES_FACT ?? 'no such fact';

interface Bed {
  f: Fixture;
  facts: FillFacts;
  /** One call of the watch after a tick; `world` false as the bed says it in the settling. */
  look: (world?: boolean) => string[];
}

/** A stubbed state whose clock has run a while, watched from there. */
function bed(): Bed {
  const f = makeFixture({ modules: stubModules(), start: { fieldZoomStart: ZOOM_NONE } });
  f.state.clock.tick = f.ctx.ticks(A_WHILE_S);
  const watch = newFillWatch(f.state);
  const facts = newFillFacts();
  const look = (world = true): string[] => {
    f.state.clock.tick += ONE;
    return fillFaults([], f.state, world, watch, facts, f.state.nextId.pickup).filter((fault) => fault.includes('barrier') || fault.includes(WORDS));
  };
  return { f, facts, look };
}

/** A body that makes a barrier: a boss's, so many bodies' lengths from the knight. */
function aMaker(b: Bed, far: number = ONE): Enemy {
  const at = b.f.state.rider.pos;
  return b.f.modules.enemies.spawn(b.f.state, b.f.ctx, { body: 'none', form: 'boss', pos: { x: at.x + (far + ONE + ONE) * BODY, y: at.y }, hpMult: SHARE, hp: null, slot: NO_SLOT });
}

/** So many barriers raised through the field's own door, a body's width apart, each with an end; `what` the word each says (none where undefined), `named` whether each names the maker. */
function raised(b: Bed, maker: Enemy, count: number, what: Barrier['what'], named = true): Barrier[] {
  const out: Barrier[] = [];
  for (let k = NONE; k < count; k += ONE) {
    const id = b.f.modules.field.raise!(b.f.state, b.f.ctx, {
      shape: solidCircle(maker.pos.x, maker.pos.y + (k + ONE) * (BODY + BODY), BODY), until: b.f.state.clock.tick + b.f.ctx.ticks(A_WHILE_S), owner: 'boss',
      ...(named ? { ownerId: maker.id } : {}), ...(what === undefined ? {} : { what }),
    });
    expect(isBarrierId(id)).toBe(true);
    out.push(b.f.state.field.barriers!.find((barrier) => barrier.id === id)!);
  }
  return out;
}

describe('the bed\'s watch, S3: no more Thorn Stakes of one maker stand at once than huntmistress.stake_count', () => {
  it('the data holds the count, a whole number of one or more', () => {
    expect(Number.isInteger(COUNT)).toBe(true);
    expect(COUNT).toBeGreaterThanOrEqual(ONE);
  });

  it('as many stakes of one maker as the count give no fault, and the watch counts the ticks they stood', () => {
    const b = bed();
    raised(b, aMaker(b), COUNT, STAKE);
    expect(b.look()).toEqual([]);
    expect(b.look()).toEqual([]);
    expect(b.facts.written[STAKES_FACT]).toBe(ONE + ONE);
  });

  it('one more stake of the same maker is a fault, named with the maker and both counts', () => {
    const b = bed();
    const maker = aMaker(b);
    raised(b, maker, COUNT + ONE, STAKE);
    const faults = b.look();
    expect(faults.length).toBe(ONE);
    expect(faults[faults.length - ONE]).toContain(WORDS);
    expect(faults[faults.length - ONE]).toContain(`the body ${maker.id}`);
    expect(faults[faults.length - ONE]).toContain(`${COUNT + ONE} `);
    expect(faults[faults.length - ONE]).toContain(` ${COUNT}`);
  });

  it('the same in the settling, where no world tick runs: the fault is named there too', () => {
    const b = bed();
    raised(b, aMaker(b), COUNT + ONE, STAKE);
    expect(b.look(false).some((fault) => fault.includes(WORDS))).toBe(true);
  });

  it('it is named on every tick it stands so, and no more once one of them is lowered', () => {
    const b = bed();
    const stakes = raised(b, aMaker(b), COUNT + ONE, STAKE);
    expect(b.look().length).toBe(ONE);
    expect(b.look().length).toBe(ONE);
    expect(b.f.modules.field.lower!(b.f.state, b.f.ctx, stakes[NONE]!.id)).toBe(true);
    expect(b.look()).toEqual([]);
  });

  it('the count is by maker: two makers with the count each give no fault', () => {
    const b = bed();
    raised(b, aMaker(b), COUNT, STAKE);
    raised(b, aMaker(b, COUNT + ONE + ONE), COUNT, STAKE);
    expect(b.look()).toEqual([]);
  });

  it('stakes that name no maker are counted together: one more than the count is a fault, the count none', () => {
    const b = bed();
    const maker = aMaker(b);
    raised(b, maker, COUNT, STAKE, false);
    expect(b.look()).toEqual([]);
    raised(b, aMaker(b, COUNT + ONE + ONE), ONE, STAKE, false);
    const faults = b.look();
    expect(faults.length).toBe(ONE);
    expect(faults[faults.length - ONE]).toContain(WORDS);
    expect(faults[faults.length - ONE]).toContain('no maker');
  });

  it.each([OTHER, undefined])('more barriers than the count that say %s are not counted: the plan\'s count is the stakes\'', (what) => {
    const b = bed();
    raised(b, aMaker(b), COUNT + ONE, what);
    expect(b.look()).toEqual([]);
    expect(b.facts.written[STAKES_FACT]).toBeUndefined();
  });
});
