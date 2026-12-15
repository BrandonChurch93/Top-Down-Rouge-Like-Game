// Row O3218 of the keeper's list: A HOLD THAT IS RELEASED BY THE RULES SAYS SO. The rules send an event that
// names the item let go and the Hold charges the knight has once the one came back.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.37 (C3): "Validate after each committed change and just before
// that hand opens. If no longer legal, release and refund the charge, show why, and draw normally. If a chest
// changes the rank but it remains legal, keep it."
// THE LEAD'S ORDER (cch210, Dec 11, 2026): the release of `checkHold` (src/sim/cards/index.ts) "emits nothing
// today; on a release it tells which item was let go and that the charge came back"; the screens show
// `run.card.hold_released` from it.
//
// WHAT IS HELD:
//  1. a reserve whose item a grant brings to the last rank is released at that grant, and the event is sent once;
//  2. a reserve found no longer legal just before the next hand opens is released there, the event is sent before
//     the hand's own, and the hand is drawn with no held card;
//  3. a reserve that stays legal sends none: neither at a grant that leaves it a rank to take, nor at the hand
//     it lands in;
//  4. the knight's own two ways of letting a reserve go send none (the reading of the order easiest to undo: it
//     names `checkHold` alone): the pick, in the same hand, of the very item reserved (C3: "the player took the
//     card instead of saving it"), and the Banish of it (C4).
// The event is read here by its name and its two fields; the contract's own type of it is the contract
// builder's. No number of the game is typed: the ranks, the charges and the tick are the state's and the data's.
import { describe, expect, it, vi } from 'vitest';
import type { DataId } from '../../../src/sim/contract/index';
import { legalPicks } from '../../../src/sim/cards/hand';
import { answer, cap, carry, firstRank, openQueued, rig, slotOfItem } from './helpers';
import type { Rig } from './helpers';
import { CARRIED_FILE_MS } from './helpers';

/** Every test of this file reads the plan's carried tables: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

const RELEASED = 'holdReleased';
const OPENED = 'handOpened';
const FIRST = [].length;
/** An event of the rules as this file reads one: its name, and the two fields of a release. */
interface Told { type: string; tick: number; item?: DataId; charges?: number }
const told = (r: Rig): Told[] => r.ctx.takeEvents() as unknown as Told[];
const releases = (events: Told[]): Told[] => events.filter((e) => e.type === RELEASED);

/** A hand opened, its first card reserved for a later hand and the hand skipped: the reserve goes out. */
function reserved(): { r: Rig; item: DataId; charges: number } {
  const r = rig();
  carry(r.state, r.state.meta.start.loadout.starter, firstRank());
  const open = openQueued(r);
  const charges = r.state.charges.hold;
  const item = open.cards[FIRST]!.item!;
  answer(r, { type: 'hold', position: FIRST });
  answer(r, { type: 'skip' });
  // The bed proves itself: a charge was spent, the reserve stands, the hand is closed, the item is a legal pick.
  expect(charges).toBeGreaterThan(FIRST);
  expect(r.state.charges.hold).toBe(charges - [item].length);
  expect(r.state.xp.held).toBe(item);
  expect(r.state.run.overlay).toBeNull();
  expect(legalPicks(r.state)).toContain(item);
  expect(releases(told(r))).toEqual([]);
  return { r, item, charges };
}

/** The item at its last rank by hand, as a chest's ranks leave it: no longer a legal pick. */
function capped(r: Rig, item: DataId): void {
  const slot = slotOfItem(r.state, item) as ReturnType<typeof slotOfItem> | undefined;
  if (slot === undefined) carry(r.state, item, cap());
  else slot.rank = cap();
  expect(legalPicks(r.state)).not.toContain(item);
}

describe('a Hold released by the rules sends its event (exact-rules C3; O3218)', () => {
  it('1. a grant that brings the reserved item to its last rank releases the reserve and sends the event once', () => {
    const { r, item, charges } = reserved();
    // Grants as a chest gives them, one rank each, to the last rank but one: the reserve stays.
    while ((slotOfItem(r.state, item) as { rank: number } | undefined)?.rank !== cap() - [item].length) r.ctx.modules.cards.grant(r.state, r.ctx, item);
    expect(r.state.xp.held).toBe(item);
    expect(releases(told(r))).toEqual([]);
    r.ctx.modules.cards.grant(r.state, r.ctx, item);
    expect(slotOfItem(r.state, item).rank).toBe(cap());
    expect(r.state.xp.held).toBeNull();
    expect(r.state.charges.hold).toBe(charges);
    expect(releases(told(r))).toEqual([{ type: RELEASED, item, charges, tick: r.state.clock.tick }]);
  });

  it('2. a reserve no longer legal just before the next hand opens is released there, before the hand\'s own event, and the hand holds no held card', () => {
    const { r, item, charges } = reserved();
    capped(r, item);
    const next = openQueued(r);
    const events = told(r);
    expect(r.state.xp.held).toBeNull();
    expect(r.state.charges.hold).toBe(charges);
    expect(next.cards.some((card) => card.held)).toBe(false);
    expect(next.landedAt).toBeNull();
    expect(releases(events)).toEqual([{ type: RELEASED, item, charges, tick: r.state.clock.tick }]);
    expect(events.findIndex((e) => e.type === RELEASED)).toBeLessThan(events.findIndex((e) => e.type === OPENED));
  });

  it('3. a reserve that stays legal sends none: at a grant that leaves it a rank to take, and at the hand it lands in', () => {
    const { r, item, charges } = reserved();
    r.ctx.modules.cards.grant(r.state, r.ctx, item);
    expect(slotOfItem(r.state, item).rank).toBeLessThan(cap());
    expect(r.state.xp.held).toBe(item);
    const next = openQueued(r);
    expect(next.cards.filter((card) => card.held).map((card) => card.item)).toEqual([item]);
    expect(r.state.charges.hold).toBe(charges - [item].length);
    expect(releases(told(r))).toEqual([]);
  });

  it('4. the knight\'s own ways of letting a reserve go send none: the pick of the very item reserved, and the Banish of it', () => {
    const picked = rig();
    carry(picked.state, picked.state.meta.start.loadout.starter, firstRank());
    openQueued(picked);
    const charges = picked.state.charges.hold;
    answer(picked, { type: 'hold', position: FIRST });
    answer(picked, { type: 'pick', position: FIRST });
    expect(picked.state.xp.held).toBeNull();
    expect(picked.state.charges.hold).toBe(charges);
    expect(releases(told(picked))).toEqual([]);

    const banished = rig();
    carry(banished.state, banished.state.meta.start.loadout.starter, firstRank());
    openQueued(banished);
    answer(banished, { type: 'hold', position: FIRST });
    const item = banished.state.xp.held!;
    answer(banished, { type: 'banish', position: FIRST });
    answer(banished, { type: 'confirm' });
    expect(banished.state.build.banished).toEqual([item]);
    expect(banished.state.xp.held).toBeNull();
    expect(banished.state.charges.hold).toBe(charges);
    expect(releases(told(banished))).toEqual([]);
  });
});
