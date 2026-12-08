// THE BED'S WATCH, S2: A BARRIER WITH NO END DOES NOT OUTLIVE ITS MAKER (row O1991; my question of Dec 8,
// 2026, 4:27 AM MT and the lead's yes of 4:35 AM MT: "a barrier whose until is the greatest whole number and
// whose ownerId names a body no longer listed is a fault ... red first on the stubs").
// WHY: the watch's S1 (fills.ts) holds a barrier to its `until`. A maker may raise one with no end, its
// `until` the greatest whole number (src/sim/boss/breaker-la7.ts, the standing stone; marksman-la4.ts, the
// mirrors), and lower it by its own hand. The field takes such a barrier off at no tick of its own: once
// the body its `ownerId` names has left the list, nobody is left to lower it and it stands for the rest of
// the run. S1 cannot see it, for its `until` never comes (the sweep of the later lands, work/INTEGRATION.md,
// "What the guard S1 cannot see").
// HELD HERE, on the contract's stubs, one clause a test: the fault is named for a barrier with no end whose
// named maker is listed no more, in a world tick and in the settling; none is named while the maker is
// listed, for a barrier that has an end, or for one that names no maker.
// NOT HELD: "a second barrier where one should stand" (the plan names no count for each kind).
// The whole rides of the bed ask the same watch at every tick. This file is not about the view: its bed is
// laid at a view of 1 by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, isBarrierId, makeFixture, solidCircle, stubModules } from '../../../src/sim/index';
import type { Barrier, Enemy, Fixture } from '../../../src/sim/index';
import { fillFaults, newFillFacts, newFillWatch } from './fills';
import { readLimit } from './limits';

readLimit();

/** Counts of this file. */
const ONE = 1;
/** No slot of the director's (SpawnRequest.slot). */
const NO_SLOT = -ONE;
/** "No end", as the makers write it: the greatest whole number. */
const NO_END = Number.MAX_SAFE_INTEGER;
/** Lengths and times of this file, each a setting of the plan: the knight's body, a while, a share. */
const BODY = settingNumber('rider_body_radius_L');
const A_WHILE_S = settingNumber('victory_settle_s');
const SHARE = settingNumber('revive_health');
/** The words the watch's line holds. */
const WORDS = 'has no end';

interface Bed {
  f: Fixture;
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
    return fillFaults([], f.state, world, watch, facts, f.state.nextId.pickup).filter((fault) => fault.includes('barrier'));
  };
  return { f, look };
}

/** A body that makes a barrier: a boss's, a few bodies' lengths from the knight. */
function aMaker(b: Bed): Enemy {
  const at = b.f.state.rider.pos;
  return b.f.modules.enemies.spawn(b.f.state, b.f.ctx, { body: 'none', form: 'boss', pos: { x: at.x + BODY + BODY + BODY, y: at.y }, hpMult: SHARE, hp: null, slot: NO_SLOT });
}

/** A barrier raised through the field's own door where the maker stands, with the end and the maker given. */
function raised(b: Bed, maker: Enemy, until: number, named: boolean): Barrier {
  const id = b.f.modules.field.raise!(b.f.state, b.f.ctx, {
    shape: solidCircle(maker.pos.x, maker.pos.y, BODY), until, owner: 'boss', ...(named ? { ownerId: maker.id } : {}),
  });
  expect(isBarrierId(id)).toBe(true);
  return b.f.state.field.barriers!.find((barrier) => barrier.id === id)!;
}

/** The maker leaves the list, as step 15 takes a gone body off. */
function leaves(b: Bed, maker: Enemy): void {
  maker.gone = true;
  b.f.modules.enemies.cleanUp(b.f.state, b.f.ctx);
  expect(b.f.state.enemies.some((e) => e.id === maker.id)).toBe(false);
}

describe('the bed\'s watch, S2: a barrier with no end does not outlive its maker', () => {
  it('a barrier with no end whose maker is listed gives no fault', () => {
    const b = bed();
    raised(b, aMaker(b), NO_END, true);
    expect(b.look()).toEqual([]);
  });

  it('a barrier with no end whose maker has left the list is a fault, named with the barrier and its maker', () => {
    const b = bed();
    const maker = aMaker(b);
    const barrier = raised(b, maker, NO_END, true);
    leaves(b, maker);
    const faults = b.look();
    expect(faults.length).toBe(ONE);
    expect(faults[faults.length - ONE]).toContain(WORDS);
    expect(faults[faults.length - ONE]).toContain(`the barrier ${barrier.id}`);
    expect(faults[faults.length - ONE]).toContain(`the body ${maker.id}`);
  });

  it('the same in the settling, where no world tick runs: the fault is named there too', () => {
    const b = bed();
    const maker = aMaker(b);
    raised(b, maker, NO_END, true);
    leaves(b, maker);
    expect(b.look(false).some((fault) => fault.includes(WORDS))).toBe(true);
  });

  it('it is named on every tick it stands so, and no more once it is lowered', () => {
    const b = bed();
    const maker = aMaker(b);
    const barrier = raised(b, maker, NO_END, true);
    leaves(b, maker);
    expect(b.look().length).toBe(ONE);
    expect(b.look().length).toBe(ONE);
    expect(b.f.modules.field.lower!(b.f.state, b.f.ctx, barrier.id)).toBe(true);
    expect(b.look()).toEqual([]);
  });

  it('a barrier that has an end, its maker gone, gives no fault before its end: S1 holds it to its `until`', () => {
    const b = bed();
    const maker = aMaker(b);
    raised(b, maker, b.f.state.clock.tick + b.f.ctx.ticks(A_WHILE_S), true);
    leaves(b, maker);
    expect(b.look()).toEqual([]);
  });

  it('a barrier with no end that names no maker gives no fault: the watch knows nobody to ask for', () => {
    const b = bed();
    const maker = aMaker(b);
    raised(b, maker, NO_END, false);
    leaves(b, maker);
    expect(b.look()).toEqual([]);
  });
});
