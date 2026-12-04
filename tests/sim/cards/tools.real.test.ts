// The tools of the hand and of the chest, used: Reroll, Hold, Banish, Skip and the chest's Redraw, each pressed
// in a ride of the REAL rules (createSim on buildModules(): the registry of the game, its rider, field, weapons,
// cards and chests), through the loop's own inputs, so every press is in the replay. The rides of bots/ press
// none of them (bots/out/LA1.1.md: toolUsed 0, handSkipped 0, chestRedrawn 0); these do, and each rule of
// exact-rules, section C (C1 to C6), and D6 is held against what the press left in the state and in the events.
//
// What a body would leave is put on the ground by a small enemies module of the test, at ticks of the world,
// through the field's and the chests' own calls. No number of the game is typed: charges, sizes, delays and
// shares are settings of the data read by name; the counts of hands, the seeds and the bounds of a search are
// the test's own and are said so where they stand.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { checkReplay, createSim, firstRideStart } from '../../../src/sim/index';
import type { HandCard, HandOverlay, ChestOverlay, InputBody, Modules, RunStart, Sim, SimEvent, State } from '../../../src/sim/index';
import { SKIP_FLOOR_XP, SKIP_SOURCE } from '../../../src/sim/cards/index';
import { guaranteeOf, legalPicks } from '../../../src/sim/cards/hand';
import { kindOf } from '../../../src/sim/cards/pool';
import { xpNeed } from '../../../src/sim/cards/xp';
import { scripted } from './helpers';
import type { Script } from './helpers';
import { REAL_RIDE_MS } from './helpers';

/** Every test of this file rides the real rules: its time limit is the ride's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** The first tick of the world, the first level, the first seed, one step: a count of one, not a number of the game. */
const FIRST = 1;
/** The tick after: where the ride's chest falls, once every hand of the first tick is answered. */
const LATER = FIRST + FIRST;
/** How many seeds a search of the test tries before it gives up (a bound of the test). */
const TRIES = 4096;
/** The hands a ride of the test queues at its first tick: one more than the early hands, so a hand of each guarantee comes up. */
const HANDS = settingNumber('early_new_weapon_hands') + FIRST;
const DELAY = 'card_input_delay_s';

const of = <T extends SimEvent['type']>(events: SimEvent[], type: T) => events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);
const tools = (events: SimEvent[], tool: 'reroll' | 'hold' | 'banish') => of(events, 'toolUsed').filter((e) => e.tool === tool);
const itemsOf = (cards: HandCard[]) => cards.map((card) => card.item);
/** A hand as a set: its items in a stable order (exact-rules C2: "Reorder alone is not a new set"). */
const setOf = (cards: HandCard[]) => [...itemsOf(cards)].sort().join();
const ranks = (state: State) => [...state.build.weapons, ...state.build.relics].reduce((sum, slot) => sum + slot.rank, 0);
const rankOf = (state: State, item: string | null) => [...state.build.weapons, ...state.build.relics].find((slot) => slot.item === item)?.rank ?? 0;

/** The start of the test's rides: the first Ride, with the two purchases that give a tool its charges (exact-rules C1, D6). */
function toolStart(more: Partial<RunStart> = {}): RunStart {
  const start = firstRideStart();
  return { ...start, purchases: { ...start.purchases, extraReroll: true, chestRedraw: true }, ...more };
}
/** The charges a Ride is given (exact-rules C1, D6), read by name. */
const GIVEN = {
  reroll: settingNumber('starting_rerolls') + settingNumber('extra_reroll_charges'),
  hold: settingNumber('starting_holds'),
  banish: settingNumber('starting_banishes'),
  redraw: settingNumber('chest_redraw_charges'),
};

/** A gem worth, raw, the needs of the first `hands` levels: under no Experience gain it queues exactly so many hands. */
function gemOf(hands: number): number {
  let xp = 0;
  for (let level = FIRST; level <= hands; level++) xp += xpNeed(level);
  return xp;
}

interface Ride { sim: Sim; events: SimEvent[]; modules: () => Modules }
/**
 * A ride whose first tick lays one gem under the rider, worth `hands` levels, and whose next tick, when `chest`
 * is asked, lets an elite's chest fall where the rider stands. It is given at its first open hand.
 */
function ride(seed: number, hands: number, chest: boolean, start: RunStart = toolStart()): Ride {
  const script: Script = { [FIRST]: (state, ctx) => ctx.modules.field.place(state, ctx, { kind: 'gem', pos: { ...state.rider.pos }, xp: gemOf(hands) }) };
  if (chest) script[LATER] = (state, ctx) => { ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite'); };
  const modules = () => scripted(script);
  const sim = createSim(start, seed, 'computer', modules());
  const events: SimEvent[] = [];
  while (sim.state.run.overlay === null && sim.state.clock.tick <= FIRST) events.push(...sim.step([]).events);
  return { sim, events, modules };
}
function hand(r: Ride): HandOverlay {
  const overlay = r.sim.state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('No hand is open');
  return overlay;
}
function chestOf(r: Ride): ChestOverlay {
  const overlay = r.sim.state.run.overlay;
  if (overlay === null || overlay.kind !== 'chest') throw new Error('No chest is open');
  return overlay;
}
/** Step with no input until the open overlay takes presses (exact-rules B5, D7). */
function wait(r: Ride): void {
  for (let o = r.sim.state.run.overlay; o !== null && r.sim.state.run.gateTick < o.inputFrom; o = r.sim.state.run.overlay) r.events.push(...r.sim.step([]).events);
}
/** One press, after the guard: the events of its step. */
function press(r: Ride, input: InputBody): SimEvent[] {
  wait(r);
  const events = r.sim.step([input]).events;
  r.events.push(...events);
  return events;
}
/** One press at once, guard or no guard. */
function pressNow(r: Ride, input: InputBody): SimEvent[] {
  const events = r.sim.step([input]).events;
  r.events.push(...events);
  return events;
}
/** The replay of a ride is equal at every checkpoint, and the tools' own checkpoints are among them. */
function expectReplay(r: Ride): void {
  const check = checkReplay(r.sim.replay(), r.modules());
  expect(check.difference).toBeNull();
  expect(check.equal).toBe(true);
  expect(check.matched).toBe(r.sim.state.log.checkpoints.length);
}

describe('the charges of a Ride (exact-rules C1, D6)', () => {
  it('a Ride is given starting_rerolls, starting_banishes, starting_holds, and extra_reroll_charges and chest_redraw_charges when owned', () => {
    const plain = createSim(firstRideStart(), FIRST, 'computer', scripted({}));
    expect(plain.state.charges).toEqual({ reroll: settingNumber('starting_rerolls'), banish: GIVEN.banish, hold: GIVEN.hold, redraw: GIVEN.redraw - GIVEN.redraw });
    const owned = createSim(toolStart(), FIRST, 'computer', scripted({}));
    expect(owned.state.charges).toEqual(GIVEN);
    // Each of them is a tool that can be used at all.
    for (const given of Object.values(GIVEN)) expect(given).toBeGreaterThan(0);
  });
});

describe('Reroll, under the loop (exact-rules C2)', () => {
  it('each Reroll spends one charge on the redraw, gives a different legal set with no item twice, keeps the guarantee, and starts the guard anew; at zero it does nothing', () => {
    const r = ride(FIRST, HANDS, false);
    const open = hand(r);
    const { state } = r.sim;
    const tick = state.clock.tick;
    expect(state.charges.reroll).toBe(GIVEN.reroll);
    expect(guaranteeOf(open.handNo)).toBe('newWeapon');
    // Exact-rules B5: a press inside the guard commits nothing and spends nothing.
    const before = structuredClone(open.cards);
    expect(state.run.gateTick).toBeLessThan(open.inputFrom);
    expect(tools(pressNow(r, { type: 'reroll' }), 'reroll')).toEqual([]);
    expect(open.cards).toEqual(before);
    expect(state.charges.reroll).toBe(GIVEN.reroll);

    for (let n = FIRST; n <= GIVEN.reroll; n++) {
      const old = structuredClone(open.cards);
      const outside = legalPicks(state).filter((item) => !itemsOf(old).includes(item));
      const events = press(r, { type: 'reroll' });
      // One charge, on the redraw; the tool's event names the hand and no place.
      expect(tools(events, 'reroll')).toEqual([expect.objectContaining({ type: 'toolUsed', tool: 'reroll', handNo: open.handNo, position: null })]);
      expect(state.charges.reroll).toBe(GIVEN.reroll - n);
      // The same hand stays open, as full as it was; the world stands.
      expect(hand(r)).toBe(open);
      expect(open.cards.length).toBe(old.length);
      expect(state.clock.tick).toBe(tick);
      // A different set, not the old one in another order; no item twice; every item a legal pick.
      expect(setOf(open.cards)).not.toBe(setOf(old));
      expect(new Set(itemsOf(open.cards)).size).toBe(open.cards.length);
      for (const card of open.cards) expect(legalPicks(state)).toContain(card.item);
      // "Preferring alternatives outside the old hand": with as many legal items outside as the hand has
      // places, none of the old hand comes back.
      expect(outside.length).toBeGreaterThanOrEqual(old.length);
      for (const card of open.cards) expect(itemsOf(old)).not.toContain(card.item);
      // "Guarantees stay": the guarantee's place holds another item that meets it, a weapon new to the build.
      const place = old.findIndex((card) => card.guaranteed);
      expect(place).toBeGreaterThanOrEqual(0);
      expect(open.cards[place]).toMatchObject({ guaranteed: true, kind: 'weapon', isNew: true });
      expect(kindOf(open.cards[place]!.item!)).toBe('weapon');
      expect(open.cards.filter((card) => card.guaranteed).length).toBe(old.filter((card) => card.guaranteed).length);
      // Drawn by the hand's number and the count of its redraws, said once.
      expect(state.draws.levelUp.filter((d) => d.object === open.handNo).map((d) => d.op)).toEqual(Array.from({ length: n + FIRST }, (_, i) => i));
      // The guard runs anew, for the whole delay: a pick pressed at once commits nothing.
      expect(open.inputFrom - state.run.gateTick).toBeGreaterThan(0);
      expect(open.inputFrom - state.run.gateTick).toBeLessThanOrEqual(r.sim.ctx.ticks(settingNumber(DELAY)));
      expect(of(pressNow(r, { type: 'pick', position: 0 }), 'handPicked')).toEqual([]);
      expect(hand(r)).toBe(open);
    }

    // Exact-rules C1: at zero the tool is dim: it changes nothing and spends nothing.
    const last = structuredClone(open.cards);
    expect(state.charges.reroll).toBe(GIVEN.reroll - GIVEN.reroll);
    expect(tools(press(r, { type: 'reroll' }), 'reroll')).toEqual([]);
    expect(open.cards).toEqual(last);
    expect(state.charges.reroll).toBe(GIVEN.reroll - GIVEN.reroll);

    // The card that is picked is the one the last Reroll showed.
    const had = ranks(state);
    const events = press(r, { type: 'pick', position: 0 });
    expect(of(events, 'handPicked')).toEqual([expect.objectContaining({ handNo: open.handNo, position: 0, card: last[0] })]);
    expect(rankOf(state, last[0]!.item)).toBe(last[0]!.rank);
    expect(ranks(state) - had).toBe(FIRST);
    expect(tools(r.events, 'reroll').length).toBe(GIVEN.reroll);
    expect(r.sim.state.log.checkpoints.filter((c) => c.why === 'afterTool').length).toBe(GIVEN.reroll);
    expectReplay(r);
  });
});

describe('Hold and Skip, under the loop (exact-rules C3, C5)', () => {
  /** A ride under an Experience gain above one, so that a Skip's credit multiplied again would show. */
  const gainStart = () => toolStart({ permanentRanks: { ...firstRideStart().permanentRanks, up_xp: settingNumber('hand_size') } });

  it('Hold spends one charge, badges the card and keeps the hand open; a Reroll leaves it in its place; Skip pays its share of the hand\'s cost, unmultiplied; the item lands held in the next hand and is not held on', () => {
    const r = ride(FIRST, HANDS, false, gainStart());
    const first = hand(r);
    const { state } = r.sim;
    expect(state.build.derived.xpMult).toBeGreaterThan(FIRST);
    // The last place of the hand: not the guarantee's, which the deal lays first.
    const place = first.cards.length - FIRST;
    const item = first.cards[place]!.item!;
    expect(first.cards[place]!.guaranteed).toBe(false);

    const held = press(r, { type: 'hold', position: place });
    expect(tools(held, 'hold')).toEqual([expect.objectContaining({ type: 'toolUsed', tool: 'hold', handNo: first.handNo, position: place })]);
    expect(state.charges.hold).toBe(GIVEN.hold - FIRST);
    expect(state.xp.held).toBe(item);
    expect(first.cards[place]).toMatchObject({ item, held: true });
    // No confirm, and the pick is not ended: the same hand is open and nothing was given.
    expect(hand(r)).toBe(first);
    expect(of(held, 'handPicked')).toEqual([]);
    // At most one reserve goes out: a second Hold changes nothing.
    expect(tools(press(r, { type: 'hold', position: 0 }), 'hold')).toEqual([]);
    expect(state.xp.held).toBe(item);
    expect(first.cards[0]!.held).toBe(false);

    // Exact-rules C2: a Reroll keeps the outgoing Hold pinned in its place and changes the others.
    const old = structuredClone(first.cards);
    expect(tools(press(r, { type: 'reroll' }), 'reroll').length).toBe(FIRST);
    expect(first.cards[place]).toEqual(old[place]);
    first.cards.forEach((card, i) => { if (i !== place) expect(itemsOf(old)).not.toContain(card.item); });
    expect(state.xp.held).toBe(item);

    // Exact-rules C5: Skip closes the hand and credits its own paid cost times skip_xp_share, rounded down,
    // never under the smallest unit; the Experience gain is not applied again; no card, no rank.
    const credit = Math.max(SKIP_FLOOR_XP, Math.floor(first.cost * settingNumber('skip_xp_share')));
    expect(first.cost).toBe(xpNeed(first.level - FIRST));
    const had = { ranks: ranks(state), cards: state.stats.cards, level: state.xp.level, xp: state.xp.current };
    const skipped = press(r, { type: 'skip' });
    expect(of(skipped, 'handSkipped')).toEqual([expect.objectContaining({ type: 'handSkipped', handNo: first.handNo, xp: credit })]);
    expect(of(skipped, 'xpGained')).toEqual([expect.objectContaining({ amount: credit, source: SKIP_SOURCE })]);
    expect(credit).toBeLessThan(credit * state.build.derived.xpMult);
    expect(of(skipped, 'handPicked')).toEqual([]);
    expect(ranks(state)).toBe(had.ranks);
    expect(state.stats.cards).toBe(had.cards);
    // The level is not unearned; the credit is in the current XP, or in the level it crossed.
    expect(state.xp.level).toBeGreaterThanOrEqual(had.level);
    let paid = 0;
    for (let level = had.level; level < state.xp.level; level++) paid += xpNeed(level);
    expect(state.xp.current + paid - had.xp).toBe(credit);

    // The reserve survives the Skip: the next hand opens in the same step with the item, held, where it landed.
    const second = hand(r);
    expect(second.handNo).toBe(first.handNo + FIRST);
    const landed = second.cards.findIndex((card) => card.item === item);
    expect(landed).toBeGreaterThanOrEqual(0);
    expect(second.cards[landed]).toMatchObject({ item, held: true });
    expect(second.landedAt).toBe(landed);
    expect(second.cards.filter((card) => card.held).length).toBe(FIRST);
    expect(of(skipped, 'handOpened')).toEqual([expect.objectContaining({ handNo: second.handNo, cards: second.cards })]);
    // Fulfilled: the charge stays spent and the reserve is gone.
    expect(state.xp.held).toBeNull();
    expect(state.charges.hold).toBe(GIVEN.hold - FIRST);

    // Exact-rules C2: a Reroll keeps the carried-forward Hold pinned in the hand where it landed.
    const shown = structuredClone(second.cards);
    expect(tools(press(r, { type: 'reroll' }), 'reroll').length).toBe(FIRST);
    expect(second.cards[landed]).toEqual(shown[landed]);
    expect(setOf(second.cards)).not.toBe(setOf(shown));

    // Another card is picked: the held one is not held on for the hand after.
    const other = second.cards.findIndex((card) => card.item !== item);
    press(r, { type: 'pick', position: other });
    const third = hand(r);
    expect(third.handNo).toBe(second.handNo + FIRST);
    expect(third.cards.filter((card) => card.held)).toEqual([]);
    expect(third.landedAt).toBeNull();
    expect(state.xp.held).toBeNull();
    expect(state.charges.hold).toBe(GIVEN.hold - FIRST);
    expect(rankOf(state, item)).toBe(0);
    expectReplay(r);
  });

  it('picking, in the same hand, the very item just reserved releases the reserve and refunds the charge', () => {
    const r = ride(FIRST, HANDS, false);
    const first = hand(r);
    const { state } = r.sim;
    const place = first.cards.length - FIRST;
    const item = first.cards[place]!.item!;
    press(r, { type: 'hold', position: place });
    expect(state.charges.hold).toBe(GIVEN.hold - FIRST);
    const picked = press(r, { type: 'pick', position: place });
    expect(of(picked, 'handPicked')).toEqual([expect.objectContaining({ handNo: first.handNo, position: place })]);
    expect(rankOf(state, item)).toBe(first.cards[place]!.rank);
    expect(state.xp.held).toBeNull();
    expect(state.charges.hold).toBe(GIVEN.hold);
    // The next hand is drawn normally: nothing landed in it.
    const second = hand(r);
    expect(second.landedAt).toBeNull();
    expect(second.cards.filter((card) => card.held)).toEqual([]);
    expectReplay(r);
  });
});

describe('Banish, under the loop (exact-rules C4, C6, A5)', () => {
  it('asks first, Cancel does nothing; Confirm spends one charge, flags the item for the run, refills its place once with a fresh item of the old guarantee, keeps the other cards and the hand; no later hand shows it', () => {
    const r = ride(FIRST, HANDS, false);
    const first = hand(r);
    const { state } = r.sim;
    const place = first.cards.findIndex((card) => card.guaranteed);
    expect(place).toBeGreaterThanOrEqual(0);
    const item = first.cards[place]!.item!;
    const before = structuredClone(first.cards);

    // The tool asks for a confirm: nothing is spent or flagged yet.
    expect(tools(press(r, { type: 'banish', position: place }), 'banish')).toEqual([]);
    expect(first.banishAsk).toBe(place);
    expect(state.charges.banish).toBe(GIVEN.banish);
    expect(state.build.banished).toEqual([]);
    // While the confirm stands only its two buttons act: a pick does nothing.
    expect(of(press(r, { type: 'pick', position: 0 }), 'handPicked')).toEqual([]);
    expect(hand(r)).toBe(first);
    // Cancel returns to the same hand.
    expect(tools(press(r, { type: 'cancel' }), 'banish')).toEqual([]);
    expect(first.banishAsk).toBeNull();
    expect(first.cards).toEqual(before);
    expect(state.charges.banish).toBe(GIVEN.banish);
    expect(state.build.banished).toEqual([]);

    press(r, { type: 'banish', position: place });
    const events = press(r, { type: 'confirm' });
    expect(tools(events, 'banish')).toEqual([expect.objectContaining({ type: 'toolUsed', tool: 'banish', handNo: first.handNo, position: place })]);
    expect(state.charges.banish).toBe(GIVEN.banish - FIRST);
    expect(state.build.banished).toEqual([item]);
    expect(legalPicks(state)).not.toContain(item);
    // The pick is not ended: the same hand, as full; the other cards as they were.
    expect(hand(r)).toBe(first);
    expect(first.banishAsk).toBeNull();
    expect(first.cards.length).toBe(before.length);
    first.cards.forEach((card, i) => { if (i !== place) expect(card).toEqual(before[i]); });
    // The place took one fresh legal item from outside the hand, of the old guarantee: a weapon new to the build.
    const fresh = first.cards[place]!;
    expect(itemsOf(before)).not.toContain(fresh.item);
    expect(legalPicks(state)).toContain(fresh.item);
    expect(fresh).toMatchObject({ guaranteed: true, kind: 'weapon', isNew: true, held: false });
    expect(state.draws.levelUp.filter((d) => d.object === first.handNo).length).toBe(FIRST + FIRST);
    // The guard runs anew.
    expect(first.inputFrom).toBeGreaterThan(state.run.gateTick);
    // At zero the tool does not even ask.
    expect(state.charges.banish).toBe(GIVEN.banish - GIVEN.banish);
    press(r, { type: 'banish', position: 0 });
    expect(first.banishAsk).toBeNull();

    // Flagged for the rest of the run: no hand that follows, and no Reroll of one, shows it again.
    for (let o = r.sim.state.run.overlay; o !== null; o = r.sim.state.run.overlay) {
      if (state.charges.reroll > 0) press(r, { type: 'reroll' });
      press(r, { type: 'pick', position: 0 });
    }
    const shown = of(r.events, 'handOpened').filter((e) => e.handNo > first.handNo);
    expect(shown.length).toBe(HANDS - FIRST);
    for (const e of shown) expect(itemsOf(e.cards)).not.toContain(item);
    expect(tools(r.events, 'reroll').length).toBe(GIVEN.reroll);
    expect(of(r.events, 'handPicked').map((e) => e.card.item)).not.toContain(item);
    expect(rankOf(state, item)).toBe(0);
    expectReplay(r);
  });

  it('a carried item banished keeps its slot and its rank, and nothing gives it a rank more: no hand, and no place of the chest that follows', () => {
    // The first ride, by seed, whose first hand shows the weapon the Ride starts with (a search of the test).
    const starter = firstRideStart().loadout.starter;
    let found: Ride | null = null;
    for (let seed = FIRST; seed <= TRIES && found === null; seed++) {
      const r = ride(seed, HANDS, true);
      if (itemsOf(hand(r).cards).includes(starter)) found = r;
    }
    if (found === null) throw new Error(`No seed up to ${TRIES} shows the starter in the first hand`);
    const r = found;
    const first = hand(r);
    const { state } = r.sim;
    const place = itemsOf(first.cards).indexOf(starter);
    const rank = rankOf(state, starter);
    expect(rank).toBeGreaterThan(0);
    expect(first.cards[place]).toMatchObject({ isNew: false, rank: rank + FIRST });

    press(r, { type: 'banish', position: place });
    expect(tools(press(r, { type: 'confirm' }), 'banish').length).toBe(FIRST);
    // "Do not remove the item, its slot or effects."
    expect(state.build.weapons.map((slot) => slot.item)).toContain(starter);
    expect(rankOf(state, starter)).toBe(rank);
    expect(state.build.banished).toEqual([starter]);
    expect(itemsOf(first.cards)).not.toContain(starter);

    // Every hand is picked: another item is carried now, a target for the chest.
    for (let o = r.sim.state.run.overlay; o !== null && o.kind === 'hand'; o = r.sim.state.run.overlay) press(r, { type: 'pick', position: 0 });
    for (const e of of(r.events, 'handOpened').filter((x) => x.handNo > first.handNo)) expect(itemsOf(e.cards)).not.toContain(starter);
    expect(state.build.weapons.length + state.build.relics.length).toBeGreaterThan(FIRST);

    // The world goes on a tick; the elite's chest falls under the rider and opens.
    while (r.sim.state.run.overlay === null && state.clock.tick <= LATER) r.events.push(...r.sim.step([]).events);
    const chest = chestOf(r);
    if (chest.stage === 'reveal') press(r, { type: 'skip' });
    expect(chest.stage).toBe('summary');
    expect(chest.places.length).toBe(chest.count);
    expect(chest.places.filter((p) => p.kind === 'rank').length).toBeGreaterThan(0);
    for (const p of chest.places) expect(p.item).not.toBe(starter);
    // Nor does a Redraw bring it in.
    expect(of(press(r, { type: 'prompt', prompt: 'chestRedraw' }), 'chestRedrawn').length).toBe(FIRST);
    for (const p of chest.places) expect(p.item).not.toBe(starter);
    press(r, { type: 'prompt', prompt: 'chestCollect' });
    expect(r.sim.state.run.overlay).toBeNull();
    expect(rankOf(state, starter)).toBe(rank);
    expectReplay(r);
  });
});

describe('a ride that uses every tool (exact-rules C1 to C6, D6)', () => {
  /** The whole ride: every tool of the hand in its hands, then the chest's Redraw. */
  function whole(seed: number): Ride & { revealed: boolean } {
    const r = ride(seed, HANDS, true);
    const first = hand(r);
    const last = first.cards.length - FIRST;
    press(r, { type: 'reroll' });
    press(r, { type: 'hold', position: last });
    press(r, { type: 'banish', position: 0 });
    press(r, { type: 'confirm' });
    press(r, { type: 'skip' });
    for (let o = r.sim.state.run.overlay; o !== null && o.kind === 'hand'; o = r.sim.state.run.overlay) press(r, { type: 'pick', position: o.cards.length - FIRST });
    while (r.sim.state.run.overlay === null && r.sim.state.clock.tick <= LATER) r.events.push(...r.sim.step([]).events);
    // The chest stands under its reveal unless Quick Chests is on: one press goes on to the summary (exact-rules D7).
    const revealed = chestOf(r).stage === 'reveal';
    if (revealed) press(r, { type: 'skip' });
    return { ...r, revealed };
  }

  it('Reroll, Hold, Banish and Skip are used in the hands and Redraw in the chest: each event is counted, each charge is spent once, and Collect gives the redrawn places', () => {
    const r = whole(FIRST);
    const { revealed } = r;
    const { state } = r.sim;
    expect(tools(r.events, 'reroll').length).toBe(FIRST);
    expect(tools(r.events, 'hold').length).toBe(FIRST);
    expect(tools(r.events, 'banish').length).toBe(FIRST);
    expect(of(r.events, 'handSkipped').length).toBe(FIRST);
    expect(state.charges).toMatchObject({ reroll: GIVEN.reroll - FIRST, hold: GIVEN.hold - FIRST, banish: GIVEN.banish - FIRST, redraw: GIVEN.redraw });
    // Every hand was closed by a pick or by the Skip.
    expect(of(r.events, 'handPicked').length + of(r.events, 'handSkipped').length).toBe(state.xp.handsShown);
    expect(state.xp.handsShown).toBeGreaterThanOrEqual(HANDS);

    // Exact-rules D6: Redraw spends one charge and changes which items get the ranks; not the count, not the gold.
    const chest = chestOf(r);
    const ground = state.field.chests.find((c) => c.id === chest.chestId)!;
    const before = structuredClone(chest.places);
    const gold = ground.baseGold;
    const total = (places: typeof before) => places.filter((p) => p.kind === 'rank').map((p) => p.item).sort().join();
    const redrawn = press(r, { type: 'prompt', prompt: 'chestRedraw' });
    expect(of(redrawn, 'chestRedrawn')).toEqual([expect.objectContaining({ type: 'chestRedrawn', id: chest.chestId, redraw: FIRST })]);
    expect(state.charges.redraw).toBe(GIVEN.redraw - FIRST);
    expect(chest.places.length).toBe(before.length);
    expect(chest.count).toBe(before.length);
    expect(total(chest.places)).not.toBe(total(before));
    expect(ground.baseGold).toBe(gold);
    expect(chest.stage).toBe('summary');
    // Nothing took effect before Collect; Collect gives the places that stand, one rank a place.
    const had = ranks(state);
    const places = structuredClone(chest.places);
    const collected = press(r, { type: 'prompt', prompt: 'chestCollect' });
    expect(of(collected, 'chestCollected')).toEqual([expect.objectContaining({ id: chest.chestId, places, gold })]);
    expect(ranks(state) - had).toBe(places.filter((p) => p.kind === 'rank').length);
    for (const p of places) if (p.kind === 'rank') expect(rankOf(state, p.item)).toBeGreaterThanOrEqual(p.rank);
    expect(of(r.events, 'chestRedrawn').length).toBe(FIRST);
    expect(r.sim.state.run.overlay).toBeNull();

    // The tools are in the ride's file, in the order pressed, and in its checkpoints; the replay is equal.
    const inputs = r.sim.replay().inputs.map((input) => (input.type === 'prompt' ? input.prompt : input.type));
    const picks = of(r.events, 'handPicked').map(() => 'pick');
    const reveal = revealed ? ['skip'] : [];
    expect(inputs).toEqual(['reroll', 'hold', 'banish', 'confirm', 'skip', ...picks, ...reveal, 'chestRedraw', 'chestCollect']);
    const tooled = FIRST + FIRST + FIRST + FIRST;
    expect(state.log.checkpoints.filter((c) => c.why === 'afterTool').length).toBe(tooled);
    expectReplay(r);
  });

  it('the same seed gives the same ride with its tools; another seed another', () => {
    const a = whole(FIRST);
    const b = whole(FIRST);
    const c = whole(LATER);
    expect(a.sim.hash()).toBe(b.sim.hash());
    expect(a.sim.hash()).not.toBe(c.sim.hash());
  });
});
