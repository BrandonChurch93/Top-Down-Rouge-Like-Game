// The loan of a found weapon (exact-rules section E: E2, E4; A3; worked example J15) under the REAL rules:
// createSim with buildModules(), the registry of the game, the real rider, field and weapons beside the cards.
// The first hand is earned as a ride earns it: a gem of a level's need under the rider, put on the ground by a
// small enemies module of the test at a tick of the world, so that the whole ride is in the replay.
//
// The loan is given in the start (`RunStart.loan`), as the contract gives it. Who reads the reveal schedule
// (E1) and writes that field at Ride, and who writes the reveal flag when the card shows (E3), is outside the
// rules of the cards; what these tests hold of E3 is that the hand's own event names the loan's card in the
// step it is shown.
//
// A found weapon no file is written for cannot be picked (the registry's own rule): the pick of each such loan
// is skipped until its file stands, and starts by itself then. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, settingNumber, settingNumbers } from '../../../src/data/index';
import { checkReplay, createSim, firstRideStart } from '../../../src/sim/index';
import type { Ctx, DataId, HandCard, HandOverlay, InputBody, Modules, RunStart, Sim, SimEvent, State } from '../../../src/sim/index';
import { legalPicks, poolOf } from '../../../src/sim/cards/hand';
import { ALWAYS_OPEN, WEAPON_IDS } from '../../../src/sim/cards/pool';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { firstRank, scripted, worked } from './helpers';
import type { Script } from './helpers';
import { REAL_RIDE_MS } from './helpers';

/** Every test of this file rides the real rules: its time limit is the ride's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** The first tick of the world, the first hand, one step: a count of one, not a number of the game. */
const FIRST = 1;
const LATER = FIRST + FIRST;
const HAND = settingNumber('hand_size');
/** How many seeds a test rides (a bound of the test, from the hand's own size). */
const SEEDS = HAND * HAND;
/** How many seeds a search of the test tries before it gives up (a bound of the test). */
const TRIES = SEEDS * SEEDS * SEEDS;
const EARLY = settingNumber('early_new_weapon_hands');
const [WEAPON_SLOTS] = settingNumbers('slot_counts') as [number, number];
const STARTER = firstRideStart().loadout.starter;
const armoury = catalogue['Armoury and build IDs']!;
const shown = (id: DataId) => armoury.items[id]!['Shown name']!.raw;

/** The found weapons: those of the armoury that are not in every run's pool (exact-rules A3, E1). */
const FOUND = WEAPON_IDS.filter((id) => id !== STARTER && !ALWAYS_OPEN.includes(id));
/** The weapon the worked example J15 lends. */
const j15 = worked('J15');
const J15_LOAN = WEAPON_IDS.find((id) => shown(id) === j15.start.slice(0, j15.start.indexOf(' unbought')))!;

const of = <T extends SimEvent['type']>(events: SimEvent[], type: T) => events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);
const itemsOf = (cards: HandCard[]) => cards.map((card) => card.item);
const weaponsOf = (state: State) => state.build.weapons.map((slot) => slot.item);
/** True when the rules can carry the card's item: a fallback or a relic always, a weapon when its file is written. */
const plays = (card: HandCard) => card.item === null || !WEAPON_IDS.includes(card.item) || card.item in WEAPONS;

/** The start of the first Ride with the weapon on loan and not bought. */
function startWith(loan: DataId | null): RunStart {
  const start = firstRideStart();
  start.poolUnlocks = [];
  start.loan = loan;
  return start;
}

/** A gem under the rider worth, raw, the need of the level the run stands at: one hand. */
const gem = (state: State, ctx: Ctx) => ctx.modules.field.place(state, ctx, { kind: 'gem', pos: { ...state.rider.pos }, xp: ctx.modules.cards.xpForNextLevel(state, ctx) });
/**
 * A hand at the first tick of the world, and one more two ticks on: the step that answers the first hand rides
 * one tick with no hand open, so what the answer left is read before the next hand stands.
 */
const TWO_HANDS: Script = { [FIRST]: gem, [LATER + FIRST]: gem };

interface Ride { sim: Sim; events: SimEvent[]; modules: () => Modules }
function rideOf(loan: DataId | null, seed: number, init: (state: State, ctx: Ctx) => void = () => {}): Ride {
  const modules = () => scripted(TWO_HANDS, init);
  return { sim: createSim(startWith(loan), seed, 'computer', modules()), events: [], modules };
}
/** Step the world on until a hand stands open. The bound is the test's own: a second of ticks. */
function hand(r: Ride): HandOverlay {
  for (let i = 0; i < r.sim.ctx.ticks(FIRST) && r.sim.state.run.overlay === null; i++) r.events.push(...r.sim.step([]).events);
  const overlay = r.sim.state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('No hand is open');
  return overlay;
}
/** One press, after the guard of the open hand has run out (exact-rules B5). */
function press(r: Ride, input: InputBody): void {
  for (let o = r.sim.state.run.overlay; o !== null && r.sim.state.run.gateTick < o.inputFrom; o = r.sim.state.run.overlay) r.events.push(...r.sim.step([]).events);
  r.events.push(...r.sim.step([input]).events);
}
function expectReplay(r: Ride): void {
  const check = checkReplay(r.sim.replay(), r.modules());
  expect(check.difference).toBeNull();
  expect(check.equal).toBe(true);
}
/** The place of a card of the hand, other than the loan's, that the rules can carry. */
const otherPlace = (open: HandOverlay, loan: DataId) => open.cards.findIndex((card) => card.item !== loan && plays(card));
/** The first ride, by seed, whose first hand holds a card beside the loan that the rules can carry. */
function rideWithAnother(loan: DataId): Ride {
  for (let seed = FIRST; seed <= TRIES; seed++) {
    const r = rideOf(loan, seed);
    if (otherPlace(hand(r), loan) >= 0) return r;
  }
  throw new Error(`No seed up to ${TRIES} shows a card beside "${loan}" that the rules can carry`);
}

describe('the loan in the pool of a real ride (exact-rules A3, E1)', () => {
  it('the worked example lends a found weapon; the eight found weapons are those not in every run\'s pool', () => {
    expect(J15_LOAN).toBeDefined();
    expect(FOUND).toContain(J15_LOAN);
    // E1 names its found weapons one by one: each is of the armoury, and not one is open from run 1.
    const e1 = FOUND.map(shown);
    expect(new Set(e1).size).toBe(FOUND.length);
    expect(FOUND.length).toBe(WEAPON_IDS.length - ALWAYS_OPEN.length);
  });

  for (const loan of FOUND) {
    it(`${shown(loan)}: lent, it is in the run's pool and a legal pick at Ride; not lent and not bought, it is not`, () => {
      const lent = rideOf(loan, FIRST).sim.state;
      const plain = rideOf(null, FIRST).sim.state;
      expect(poolOf(lent)).toContain(loan);
      expect(poolOf(plain)).not.toContain(loan);
      // "add only that level's loan" (E1): the pool of the lent ride is the plain pool and the loan, no more.
      expect(poolOf(lent).filter((item) => item !== loan)).toEqual(poolOf(plain));
      // "The starting build has room at that point" (E2); "Do not give a starter slot" (E1).
      expect(legalPicks(lent)).toContain(loan);
      expect(weaponsOf(lent)).not.toContain(loan);
      expect(weaponsOf(lent)).toEqual(weaponsOf(plain));
    });
  }
});

describe('the first hand of a real ride with a loan (exact-rules B2, E2, E3)', () => {
  for (const loan of FOUND) {
    it(`${shown(loan)}: on every seed the first hand holds it first, a new weapon at the first rank that meets the guarantee, and the hand's event names it`, () => {
      for (let seed = FIRST; seed <= SEEDS; seed++) {
        const r = rideOf(loan, seed);
        const open = hand(r);
        expect(open.handNo).toBe(FIRST);
        expect(open.cards.length).toBe(HAND);
        expect(itemsOf(open.cards).indexOf(loan)).toBe(0);
        expect(open.cards[0]).toMatchObject({ kind: 'weapon', item: loan, isNew: true, rank: firstRank(), held: false, guaranteed: true });
        // The loan met the guarantee: no second place of the hand is drawn for it.
        expect(open.cards.filter((card) => card.guaranteed).length).toBe(FIRST);
        expect(new Set(itemsOf(open.cards)).size).toBe(HAND);
        // E3: "The moment the first loan card is presented": the event of the step that opened the hand names it.
        const opened = of(r.events, 'handOpened');
        expect(opened.length).toBe(FIRST);
        expect(opened[0]!.cards[0]).toMatchObject({ item: loan, isNew: true });
        // Shown, not owned.
        expect(weaponsOf(r.sim.state)).not.toContain(loan);
        expectReplay(r);
      }
    });
  }

  it('without a loan the same rides show no found weapon in the first hand', () => {
    for (let seed = FIRST; seed <= SEEDS; seed++) {
      const open = hand(rideOf(null, seed));
      for (const item of itemsOf(open.cards)) expect(FOUND).not.toContain(item);
    }
  });

  it('with the weapon row full the loan is not reserved and no weapon is put out: the guarantee expires unused (E2)', () => {
    const row = [STARTER, ...ALWAYS_OPEN.filter((w) => w in WEAPONS && w !== STARTER)].slice(0, WEAPON_SLOTS);
    expect(row.length).toBe(WEAPON_SLOTS);
    const fill = (state: State, ctx: Ctx) => {
      for (const item of row) if (!weaponsOf(state).includes(item)) ctx.modules.cards.grant(state, ctx, item);
    };
    for (let seed = FIRST; seed <= SEEDS; seed++) {
      const r = rideOf(J15_LOAN, seed, fill);
      const before = weaponsOf(r.sim.state);
      expect(before.length).toBe(WEAPON_SLOTS);
      expect(poolOf(r.sim.state)).toContain(J15_LOAN);
      expect(legalPicks(r.sim.state)).not.toContain(J15_LOAN);
      const open = hand(r);
      expect(itemsOf(open.cards)).not.toContain(J15_LOAN);
      expect(weaponsOf(r.sim.state)).toEqual(before);
      expectReplay(r);
    }
  });
});

describe('the tools on the first hand of a real ride with a loan (exact-rules C2, E4; worked example J15)', () => {
  it('J15. Loan then Reroll: the loan stays in its place, one Reroll is spent, an unprotected card changes, and nothing joins the build', () => {
    for (let seed = FIRST; seed <= SEEDS; seed++) {
      const r = rideOf(J15_LOAN, seed);
      const open = hand(r);
      const before = itemsOf(open.cards);
      const at = before.indexOf(J15_LOAN);
      const rerolls = r.sim.state.charges.reroll;
      const build = weaponsOf(r.sim.state);
      const sent: InputBody[] = [{ type: 'reroll' }];
      for (const input of sent) press(r, input);
      const after = hand(r);
      expect(after.handNo).toBe(open.handNo);
      expect(itemsOf(after.cards)[at]).toBe(J15_LOAN);
      expect(after.cards[at]).toMatchObject({ isNew: true, guaranteed: true });
      expect(rerolls - r.sim.state.charges.reroll).toBe(sent.length);
      expect(of(r.events, 'toolUsed').map((e) => e.tool)).toEqual(sent.map((input) => input.type));
      expect(itemsOf(after.cards).filter((item, i) => item !== before[i]).length).toBeGreaterThan(0);
      expect(new Set(itemsOf(after.cards)).size).toBe(HAND);
      expect(weaponsOf(r.sim.state)).toEqual(build);
      expectReplay(r);
    }
  });

  it('Hold reserves the loan for the next hand: a Hold is spent, another card is picked, and the next hand shows the loan held, still new and not owned (E4)', () => {
    const r = rideWithAnother(J15_LOAN);
    const open = hand(r);
    const holds = r.sim.state.charges.hold;
    press(r, { type: 'hold', position: itemsOf(open.cards).indexOf(J15_LOAN) });
    expect(holds - r.sim.state.charges.hold).toBe(FIRST);
    expect(r.sim.state.xp.held).toBe(J15_LOAN);
    press(r, { type: 'pick', position: otherPlace(hand(r), J15_LOAN) });
    expect(r.sim.state.run.overlay).toBeNull();
    expect(weaponsOf(r.sim.state)).not.toContain(J15_LOAN);
    const next = hand(r);
    expect(next.handNo).toBe(open.handNo + FIRST);
    const held = next.cards.filter((card) => card.held);
    expect(held.length).toBe(FIRST);
    expect(held[0]).toMatchObject({ kind: 'weapon', item: J15_LOAN, isNew: true, rank: firstRank() });
    expect(weaponsOf(r.sim.state)).not.toContain(J15_LOAN);
    expectReplay(r);
  });

  it('Banish removes the loan from this run: a Banish is spent, its place is filled by another item, and no later hand of the ride shows it (E4, C4)', () => {
    const r = rideWithAnother(J15_LOAN);
    const open = hand(r);
    const at = itemsOf(open.cards).indexOf(J15_LOAN);
    const banishes = r.sim.state.charges.banish;
    press(r, { type: 'banish', position: at });
    // Asked, not yet done: the confirm stands first (exact-rules C4).
    expect(itemsOf(hand(r).cards)).toContain(J15_LOAN);
    press(r, { type: 'confirm' });
    expect(banishes - r.sim.state.charges.banish).toBe(FIRST);
    expect(r.sim.state.build.banished).toContain(J15_LOAN);
    const after = hand(r);
    expect(after.handNo).toBe(open.handNo);
    expect(itemsOf(after.cards)).not.toContain(J15_LOAN);
    expect(after.cards.length).toBe(HAND);
    expect(new Set(itemsOf(after.cards)).size).toBe(HAND);
    // Out of this run only: still of the run's pool (admission is fixed at Ride, A3), no longer a legal pick.
    expect(poolOf(r.sim.state)).toContain(J15_LOAN);
    expect(legalPicks(r.sim.state)).not.toContain(J15_LOAN);
    press(r, { type: 'pick', position: after.cards.findIndex(plays) });
    expect(itemsOf(hand(r).cards)).not.toContain(J15_LOAN);
    expectReplay(r);
  });

  it('Skip spends no charge and takes no loan; the loan is then an ordinary card: a later hand shows it on some seeds and not on others, and never reserved in the first place by the loan\'s rule (E2, E4)', () => {
    let seen = 0;
    let rides = 0;
    for (let seed = FIRST; seed <= SEEDS * HAND; seed++) {
      const r = rideOf(J15_LOAN, seed);
      const open = hand(r);
      const charges = { ...r.sim.state.charges };
      const build = weaponsOf(r.sim.state);
      press(r, { type: 'skip' });
      expect(r.sim.state.charges).toEqual(charges);
      expect(weaponsOf(r.sim.state)).toEqual(build);
      expect(of(r.events, 'handSkipped').map((e) => e.handNo)).toEqual([open.handNo]);
      // The shown hand's guarantee is used up: the hand counts as shown.
      expect(r.sim.state.xp.handsShown).toBe(open.handNo);
      expect(legalPicks(r.sim.state)).toContain(J15_LOAN);
      const next = hand(r);
      expect(next.handNo).toBe(open.handNo + FIRST);
      rides += 1;
      if (itemsOf(next.cards).includes(J15_LOAN)) seen += 1;
      expectReplay(r);
    }
    expect(seen).toBeGreaterThan(0);
    expect(seen).toBeLessThan(rides);
  });

  it('the second hand is still an early hand: a new weapon is guaranteed in it, and the loan is one of those it may be', () => {
    expect(EARLY).toBeGreaterThanOrEqual(LATER);
    for (let seed = FIRST; seed <= SEEDS; seed++) {
      const r = rideOf(J15_LOAN, seed);
      hand(r);
      press(r, { type: 'skip' });
      const next = hand(r);
      const guaranteed = next.cards.filter((card) => card.guaranteed);
      expect(guaranteed.length).toBe(FIRST);
      expect(guaranteed[0]).toMatchObject({ kind: 'weapon', isNew: true });
    }
  });
});

describe('the pick of the loan in a real ride (exact-rules E2)', () => {
  for (const loan of FOUND) {
    it.skipIf(!(loan in WEAPONS))(`${shown(loan)}: picked from the first hand, it takes a weapon slot at the first rank in its base form, and the world rides on with it`, () => {
      const r = rideOf(loan, FIRST);
      const open = hand(r);
      const before = weaponsOf(r.sim.state);
      press(r, { type: 'pick', position: itemsOf(open.cards).indexOf(loan) });
      expect(r.sim.state.run.overlay).toBeNull();
      expect(weaponsOf(r.sim.state)).toEqual([...before, loan]);
      expect(r.sim.state.build.weapons.find((slot) => slot.item === loan)).toMatchObject({ rank: firstRank(), form: 'base' });
      expect(of(r.events, 'handPicked').map((e) => e.card.item)).toEqual([loan]);
      // "On subsequent hands, the loan is an ordinary eligible item" (E2): carried, it is a rank target.
      expect(legalPicks(r.sim.state)).toContain(loan);
      const next = hand(r);
      expect(next.handNo).toBe(open.handNo + FIRST);
      const again = next.cards.find((card) => card.item === loan);
      if (again) expect(again).toMatchObject({ isNew: false, rank: firstRank() + FIRST });
      expect(r.sim.state.run.end).toBeNull();
      expectReplay(r);
    });
  }
});
