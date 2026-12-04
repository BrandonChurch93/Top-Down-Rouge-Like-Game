// Every weapon of the armoury (the 18 Base IDs of the catalogue: the ten of Phase 1 and the eight of Phase 2)
// and every relic, through the hand and through the chest, in rides of the REAL rules (createSim on
// buildModules(): the registry of the game), through the loop's own inputs:
//
//   the pool   a found weapon is in the run's pool only when its unlock is bought (exact-rules A3), and then a
//              hand deals its card: new, at rank one. This runs for all 18 today: dealing needs no weapon file.
//   the hand   picked, the item takes a slot of its own kind at rank one and the world goes on with it; hand
//              after hand its card gives one rank more, up to rank_cap, and then it is dealt no more (A2, A3).
//   the chest  a chest gives its ranks to it, one a place, never past rank_cap (D5, A5); a weapon at the cap
//              with its relic is offered its evolution, and Collect evolves it in its own slot (D3, D4, A1).
//
// The tests that pick, rank or evolve a weapon run when its file stands in src/sim/weapons/registry.ts, and
// are skipped until then (a pick of a weapon no file is written for throws, by the registry's own rule), so
// the eight of Phase 2 go live as they are built. The fusions' chests are tests/sim/chests/fusions.real.test.ts;
// here, that no fusion and no evolved form is ever a card (A1).
//
// The builds are made by the enemies of the test through cards.grant at ticks of the world, as a hand or a chest
// gives a rank. No number of the game is typed: sizes, caps and counts are settings of the data read by name;
// seeds and the bounds of a search are the test's own and are said so where they stand.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, fusions, proseNumber, settingNumber, settingNumbers } from '../../../src/data/index';
import { checkReplay, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestOverlay, Ctx, DataId, HandCard, HandOverlay, InputBody, Modules, RunStart, Sim, SimEvent, State } from '../../../src/sim/index';
import { legalPicks, poolOf } from '../../../src/sim/cards/hand';
import { ALWAYS_OPEN, RELIC_IDS, WEAPON_IDS, partnerRelic } from '../../../src/sim/cards/pool';
import { xpNeed } from '../../../src/sim/cards/xp';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { scripted } from './helpers';
import type { Script } from './helpers';
import { REAL_RIDE_MS } from './helpers';

/** Every test of this file rides the real rules: its time limit is the ride's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** The first tick of the world, the first level, the first rank, one step: a count of one, not a number of the game. */
const FIRST = 1;
const LATER = FIRST + FIRST;
/** How many seeds a search of the test tries before it gives up (a bound of the test). */
const TRIES = 4096;
const CAP = settingNumber('rank_cap');
const [WEAPON_SLOTS, RELIC_SLOTS] = settingNumbers('slot_counts') as [number, number];
const STARTER = firstRideStart().loadout.starter;
const armoury = catalogue['Armoury and build IDs']!;

const isWeapon = (id: DataId) => WEAPON_IDS.includes(id);
/** True when the rules can carry the item: a relic always, a weapon when its file is written. */
const plays = (id: DataId) => !isWeapon(id) || id in WEAPONS;
/** True when the item is in every run's pool: the starter, the weapons open from run 1, every relic (exact-rules A3). */
const openFromRunOne = (id: DataId) => !isWeapon(id) || id === STARTER || ALWAYS_OPEN.includes(id);
const shown = (id: DataId) => (isWeapon(id) ? armoury.items[id]!['Shown name']!.raw : id);

const of = <T extends SimEvent['type']>(events: SimEvent[], type: T) => events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);
const slotOf = (state: State, item: DataId) => [...state.build.weapons, ...state.build.relics].find((slot) => slot.item === item);
const rankOf = (state: State, item: DataId) => slotOf(state, item)?.rank ?? 0;
const itemsOf = (cards: HandCard[]) => cards.map((card) => card.item);
/** An item carried at `rank`, through cards.grant: one rank a call, as a hand or a chest gives it. */
function carry(state: State, ctx: Ctx, item: DataId, rank: number): void {
  for (let r = rankOf(state, item); r < rank; r++) ctx.modules.cards.grant(state, ctx, item);
}

/** The start of a ride whose pool admits the item: the first Ride, with the item's unlock bought when it is a found weapon. */
function startFor(id: DataId): RunStart {
  const start = firstRideStart();
  start.poolUnlocks = openFromRunOne(id) ? [] : [id];
  return start;
}
/** A gem worth, raw, the needs of the first `hands` levels. */
function gemOf(hands: number): number {
  let xp = 0;
  for (let level = FIRST; level <= hands; level++) xp += xpNeed(level);
  return xp;
}

interface Ride { sim: Sim; events: SimEvent[]; modules: () => Modules }
function rideOf(start: RunStart, seed: number, script: Script): Ride {
  const modules = () => scripted(script);
  return { sim: createSim(start, seed, 'computer', modules()), events: [], modules };
}
/** Step the world on until an overlay stands open. The bound is the test's own: a second of ticks. */
function toOverlay(r: Ride): void {
  for (let i = 0; i < r.sim.ctx.ticks(FIRST) && r.sim.state.run.overlay === null; i++) r.events.push(...r.sim.step([]).events);
}
function handOf(r: Ride): HandOverlay {
  const overlay = r.sim.state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('No hand is open');
  return overlay;
}
function chestOf(r: Ride): ChestOverlay {
  toOverlay(r);
  const overlay = r.sim.state.run.overlay;
  if (overlay === null || overlay.kind !== 'chest') throw new Error('No chest opened: the field did not note the touch');
  return overlay;
}
/** One press, after the guard of the open overlay has run out (exact-rules B5, D7): the events of its step. */
function press(r: Ride, input: InputBody): SimEvent[] {
  for (let o = r.sim.state.run.overlay; o !== null && r.sim.state.run.gateTick < o.inputFrom; o = r.sim.state.run.overlay) r.events.push(...r.sim.step([]).events);
  const events = r.sim.step([input]).events;
  r.events.push(...events);
  return events;
}
/** A second of the world with no input: every carried weapon fires, tick by tick, and the ride does not end. */
function rideOn(r: Ride): void {
  const tick = r.sim.state.clock.tick;
  for (let i = 0; i < r.sim.ctx.ticks(FIRST); i++) r.events.push(...r.sim.step([]).events);
  expect(r.sim.state.clock.tick - tick).toBeGreaterThanOrEqual(r.sim.ctx.ticks(FIRST) - FIRST);
  expect(r.sim.state.run.end).toBeNull();
}
function expectReplay(r: Ride): void {
  const check = checkReplay(r.sim.replay(), r.modules());
  expect(check.difference).toBeNull();
  expect(check.equal).toBe(true);
  expect(check.matched).toBe(r.sim.state.log.checkpoints.length);
}

/** The first ride, by seed, whose first hand shows the item: one gem of a level's need under the rider at the first tick. */
function firstHandWith(id: DataId): { r: Ride; hand: HandOverlay; place: number } {
  const script: Script = { [FIRST]: (state, ctx) => ctx.modules.field.place(state, ctx, { kind: 'gem', pos: { ...state.rider.pos }, xp: gemOf(FIRST) }) };
  for (let seed = FIRST; seed <= TRIES; seed++) {
    const r = rideOf(startFor(id), seed, script);
    toOverlay(r);
    const hand = handOf(r);
    const place = itemsOf(hand.cards).indexOf(id);
    if (place >= 0) return { r, hand, place };
  }
  throw new Error(`No seed up to ${TRIES} shows "${id}" in the first hand`);
}

/**
 * A build in which the item is the one legal pick: it at its first rank, every other slot of both rows full at
 * rank_cap (the starter, then weapons of every run's pool that the rules play; the relics in the plan's order).
 */
function onlyPick(id: DataId): (state: State, ctx: Ctx) => void {
  return (state, ctx) => {
    const weapons = [STARTER, ...ALWAYS_OPEN.filter((w) => w in WEAPONS && w !== STARTER)].filter((w) => w !== id).slice(0, WEAPON_SLOTS - (isWeapon(id) ? FIRST : 0));
    const relics = RELIC_IDS.filter((relic) => relic !== id).slice(0, RELIC_SLOTS - (isWeapon(id) ? 0 : FIRST));
    for (const item of [...weapons, ...relics]) carry(state, ctx, item, CAP);
    carry(state, ctx, id, FIRST);
  };
}

describe('the pool of a run (exact-rules A1, A3)', () => {
  it('with every unlock bought the pool is the 18 weapons and the 12 relics, in the stable order, and no fusion or evolved form is a card', () => {
    const start = firstRideStart();
    start.poolUnlocks = WEAPON_IDS.filter((id) => !openFromRunOne(id));
    const sim = createSim(start, FIRST, 'computer', scripted({}));
    expect(poolOf(sim.state)).toEqual([...WEAPON_IDS, ...RELIC_IDS]);
    expect(legalPicks(sim.state)).toEqual([...WEAPON_IDS, ...RELIC_IDS]);
    const finals = [...Object.keys(fusions), ...WEAPON_IDS.map((id) => armoury.items[id]!['Evolved ID']!.raw)];
    expect(finals.length).toBe(Object.keys(fusions).length + WEAPON_IDS.length);
    for (const id of finals) expect(poolOf(sim.state)).not.toContain(id);
  });

  it('with none bought the pool holds the starter, the weapons open from run 1 and the relics, and no found weapon', () => {
    const sim = createSim(firstRideStart(), FIRST, 'computer', scripted({}));
    expect(poolOf(sim.state)).toEqual([...WEAPON_IDS.filter(openFromRunOne), ...RELIC_IDS]);
    // The found weapons are the others; each has its tests below, with its unlock bought.
    expect(WEAPON_IDS.filter((id) => !openFromRunOne(id)).length).toBe(WEAPON_IDS.length - ALWAYS_OPEN.length);
  });
});

describe('each weapon and each relic through the hand', () => {
  for (const id of [...WEAPON_IDS, ...RELIC_IDS]) {
    const kind = isWeapon(id) ? 'weapon' : 'relic';

    it(`${shown(id)}: ${openFromRunOne(id) ? 'in the pool from run 1' : 'in the pool only with its unlock bought'}; a hand deals its card with the exact rank the pick gives`, () => {
      if (!openFromRunOne(id)) {
        const without = createSim(firstRideStart(), FIRST, 'computer', scripted({}));
        expect(poolOf(without.state)).not.toContain(id);
        expect(legalPicks(without.state)).not.toContain(id);
      }
      const { r, hand, place } = firstHandWith(id);
      expect(poolOf(r.sim.state)).toContain(id);
      const carried = rankOf(r.sim.state, id);
      // New at the first rank, or one rank more of a carried item (the starter); never the same item twice.
      expect(hand.cards[place]).toMatchObject({ kind, item: id, rank: carried + FIRST, isNew: carried === 0, held: false });
      expect(new Set(itemsOf(hand.cards)).size).toBe(hand.cards.length);
      expect(hand.cards.length).toBe(settingNumber('hand_size'));
      expect(of(r.events, 'handOpened')).toEqual([expect.objectContaining({ handNo: hand.handNo, cards: hand.cards })]);
    });

    it.skipIf(!plays(id))(`${shown(id)}: picked, it takes a ${kind} slot at the card's rank and the world rides on with it`, () => {
      const { r, hand, place } = firstHandWith(id);
      const { state } = r.sim;
      const card = structuredClone(hand.cards[place]!);
      const row = () => (isWeapon(id) ? state.build.weapons : state.build.relics).map((slot) => slot.item);
      const other = () => (isWeapon(id) ? state.build.relics : state.build.weapons).map((slot) => slot.item);
      const had = { row: row().length, other: other() };
      const picked = press(r, { type: 'pick', position: place });
      expect(of(picked, 'handPicked')).toEqual([expect.objectContaining({ handNo: hand.handNo, position: place, card })]);
      expect(state.run.overlay).toBeNull();
      // Exact-rules A2: a slot of its own kind, base form, at the card's rank; neither kind borrows from the other.
      expect(slotOf(state, id)).toMatchObject({ item: id, rank: card.rank, form: 'base' });
      expect(row()).toContain(id);
      expect(row().length).toBe(had.row + (card.isNew ? FIRST : 0));
      expect(other()).toEqual(had.other);
      expect(state.stats.cards).toBe(FIRST);
      // A carried weapon's element stands on the mount at the carried stage at least (BALANCE-build.md l.138).
      if (isWeapon(id)) expect(state.build.mutation[factsOf(id)!.element]).toBeGreaterThanOrEqual(proseNumber('mutation_carried_stage'));
      rideOn(r);
      expect(slotOf(state, id)).toMatchObject({ rank: card.rank, form: 'base' });
      expectReplay(r);
    });

    it.skipIf(!plays(id))(`${shown(id)}: the one legal pick of a full build, each hand shows it one rank higher; at rank_cap it is dealt no more and the hand is the fallbacks`, () => {
      // As many levels as the cap counts ranks: a hand a rank to give, and one hand after the cap.
      const script: Script = {
        [FIRST]: (state, ctx) => {
          onlyPick(id)(state, ctx);
          ctx.modules.field.place(state, ctx, { kind: 'gem', pos: { ...state.rider.pos }, xp: gemOf(CAP) });
        },
      };
      const r = rideOf(startFor(id), FIRST, script);
      toOverlay(r);
      const { state } = r.sim;
      expect(state.build.weapons.length).toBe(WEAPON_SLOTS);
      expect(state.build.relics.length).toBe(RELIC_SLOTS);
      expect(legalPicks(state)).toEqual([id]);
      let after = 0;
      for (let o = state.run.overlay; o !== null; o = state.run.overlay) {
        const hand = handOf(r);
        const rank = rankOf(state, id);
        if (rank < CAP) {
          // Exact-rules B3: the one legal item, then the fallbacks; the card names the rank after the pick.
          expect(itemsOf(hand.cards).filter((item) => item !== null)).toEqual([id]);
          const place = itemsOf(hand.cards).indexOf(id);
          expect(hand.cards[place]).toMatchObject({ item: id, rank: rank + FIRST, isNew: false });
          press(r, { type: 'pick', position: place });
          expect(rankOf(state, id)).toBe(rank + FIRST);
        } else {
          // At the cap: no legal pick is left; the hand is Heal and Gold, and it asks for one of them.
          expect(itemsOf(hand.cards).every((item) => item === null)).toBe(true);
          expect(hand.cards.map((card) => card.kind)).toEqual(['heal', 'gold']);
          press(r, { type: 'pick', position: 0 });
          after += FIRST;
        }
      }
      expect(rankOf(state, id)).toBe(CAP);
      expect(slotOf(state, id)).toMatchObject({ form: 'base' });
      expect(legalPicks(state)).toEqual([]);
      expect(of(r.events, 'handPicked').filter((e) => e.card.item === id).length).toBe(CAP - FIRST);
      expect(after).toBeGreaterThanOrEqual(FIRST);
      expect(of(r.events, 'handPicked').length).toBe(state.xp.handsShown);
      rideOn(r);
      expectReplay(r);
    });
  }
});

describe('each weapon and each relic through the chest', () => {
  /** Skip the reveal, and take Not now when a recipe of another item is ready: the summary of ranks. */
  function toSummary(r: Ride, chest: ChestOverlay, choice: DataId | null): void {
    if (chest.stage === 'reveal') press(r, { type: 'skip' });
    if (chest.stage === 'choice') press(r, { type: 'prompt', prompt: 'chestChoice', choice });
    expect(chest.stage).toBe('summary');
  }
  /** The first chest of the ride gives the item its ranks: it is the one legal target (the starter, when it is another, stands at the cap). */
  function rankedByChest(id: DataId, more: Script = {}): { r: Ride; chest: ChestOverlay; from: number } {
    // The item starts as many ranks under the cap as the first chest has places, or at its first rank.
    const from = Math.max(FIRST, CAP - settingNumber('first_chest_rank_count'));
    const script: Script = {
      ...more,
      [FIRST]: (state, ctx) => {
        if (id !== STARTER) carry(state, ctx, STARTER, CAP);
        carry(state, ctx, id, from);
        ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      },
    };
    const r = rideOf(startFor(id), FIRST, script);
    return { r, chest: chestOf(r), from };
  }

  for (const id of [...WEAPON_IDS, ...RELIC_IDS]) {
    it.skipIf(!plays(id))(`${shown(id)}: a chest gives it one rank a place, up to rank_cap, and gold for a place past it`, () => {
      const { r, chest, from } = rankedByChest(id);
      const { state, ctx } = r.sim;
      toSummary(r, chest, null);
      // Exact-rules A5, D5: the one legal target takes every place it has a rank for; the others pay chest_overflow_gold.
      const ranks = Math.min(chest.count, CAP - from);
      expect(ranks).toBeGreaterThan(0);
      expect(chest.count).toBe(settingNumber('first_chest_rank_count'));
      expect(chest.places).toEqual([
        ...Array.from({ length: ranks }, (_, i) => ({ kind: 'rank', item: id, rank: from + i + FIRST, gold: 0 })),
        ...Array.from({ length: chest.count - ranks }, () => ({ kind: 'gold', item: null, rank: 0, gold: settingNumber('chest_overflow_gold') })),
      ]);
      // Nothing before Collect.
      expect(rankOf(state, id)).toBe(from);
      const collected = press(r, { type: 'prompt', prompt: 'chestCollect' });
      expect(of(collected, 'chestCollected').length).toBe(FIRST);
      expect(rankOf(state, id)).toBe(from + ranks);
      expect(rankOf(state, id)).toBeLessThanOrEqual(CAP);
      expect(slotOf(state, id)).toMatchObject({ form: 'base' });
      if (rankOf(state, id) === CAP) expect(ctx.modules.cards.legalRanks(state, ctx)).not.toContain(id);
      rideOn(r);
      expectReplay(r);
    });
  }

  for (const id of WEAPON_IDS) {
    const relic = partnerRelic(id);
    const evolved = armoury.items[id]!['Evolved ID']!.raw;

    it.skipIf(!plays(id))(`${shown(id)}: at rank_cap with ${relic} carried the next chest offers ${evolved}; Collect evolves it in its own slot, and it is no card and no rank target after`, () => {
      // After the first chest the relic is picked up (as a hand gives it), and a second chest falls.
      const { r, chest: one } = rankedByChest(id, {
        [LATER]: (state, ctx) => {
          carry(state, ctx, relic, FIRST);
          ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
        },
      });
      const { state, ctx } = r.sim;
      // The first chest: no relic, so no recipe (D3: "its matching carried relic at any rank").
      expect(one.choices).toEqual([]);
      toSummary(r, one, null);
      press(r, { type: 'prompt', prompt: 'chestCollect' });
      expect(slotOf(state, id)).toMatchObject({ rank: CAP, form: 'base' });

      const two = chestOf(r);
      expect(two.chestId).not.toBe(one.chestId);
      // D3: every ready recipe is a choice, in the weapons' list order; this weapon's evolution is among them.
      const ready = ctx.modules.weapons.readyRecipes(state, ctx);
      expect(two.choices).toEqual(ready.map((recipe) => recipe.into));
      expect(ready).toContainEqual({ into: evolved, kind: 'evolve', from: [id, relic] });
      const row = state.build.weapons.map((slot) => slot.item);
      const relicRank = rankOf(state, relic);
      toSummary(r, two, evolved);
      expect(of(r.events, 'chestChoice').filter((e) => e.id === two.chestId)).toEqual([expect.objectContaining({ choice: evolved })]);
      // D4: the evolution uses the first place; nothing takes effect before Collect.
      expect(two.places.length).toBe(two.count);
      expect(two.places[0]).toEqual({ kind: 'evolve', item: evolved, rank: 0, gold: 0 });
      for (const p of two.places.slice(FIRST)) expect(p.kind === 'gold' || (p.kind === 'rank' && p.item === relic)).toBe(true);
      expect(slotOf(state, id)).toMatchObject({ form: 'base' });
      expect(of(r.events, 'evolved')).toEqual([]);

      const tick = state.clock.tick;
      const collected = press(r, { type: 'prompt', prompt: 'chestCollect' });
      expect(of(collected, 'evolved')).toEqual([expect.objectContaining({ item: id, into: evolved })]);
      // D4, A1: the weapon is replaced in its own slot and keeps its identity; the relic keeps its slot, and
      // its rank but for the ranks this chest gave it.
      expect(state.build.weapons.map((slot) => slot.item)).toEqual(row);
      expect(slotOf(state, id)).toMatchObject({ item: id, form: 'evolved', rank: CAP });
      expect(rankOf(state, relic)).toBe(relicRank + two.places.filter((p) => p.kind === 'rank' && p.item === relic).length);
      expect(state.build.mutation[factsOf(id)!.element]).toBe(proseNumber('mutation_final_stage'));
      expect(state.stats.firstEvolutionTick).toBe(tick);
      // A3, A5: "A weapon that evolved is neither a new pick nor a rank pick."
      expect(legalPicks(state)).not.toContain(id);
      expect(legalPicks(state)).not.toContain(evolved);
      expect(ctx.modules.cards.legalRanks(state, ctx)).not.toContain(id);
      expect(ctx.modules.weapons.readyRecipes(state, ctx).map((recipe) => recipe.into)).not.toContain(evolved);
      // The evolved form fires, a second of ticks, without a fault; the ride is equal on replay.
      rideOn(r);
      expectReplay(r);
    });
  }
});

describe('the armoury and the registry', () => {
  it('the catalogue names 18 weapons, each with a relic of the 12 and an evolved form; the ten of Phase 1 stand', () => {
    expect(WEAPON_IDS.length).toBe(armoury.order.length);
    for (const id of WEAPON_IDS) {
      expect(RELIC_IDS).toContain(partnerRelic(id));
      expect(factsOf(id)).toMatchObject({ relic: partnerRelic(id), evolvedId: armoury.items[id]!['Evolved ID']!.raw });
    }
    // Phase 1's weapons are those in every run's pool (work/PHASE-1-MAP.md l.93); each has its weapon file.
    for (const id of ALWAYS_OPEN) expect(id in WEAPONS).toBe(true);
    expect(WEAPON_IDS.filter(plays).length).toBeGreaterThanOrEqual(ALWAYS_OPEN.length);
  });
});
