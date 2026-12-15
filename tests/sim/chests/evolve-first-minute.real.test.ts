// "Every chest can evolve, from the first minute." (game-plan/GAME-PLAN-systems.md l.287), held on the REAL rules
// (createSim on buildModules(): the registry of the game) in the ride a new save begins with: Level 1 of the
// first land, the first run (firstRideStart). The keeper's PICK 1866.
//
//   one ready   the FIRST chest of that ride, opened inside the first second of the level's clock, with the
//               starter at rank_cap and its relic carried at its first rank: the evolution is a choice beside
//               Not now, even alone (exact-rules D3); chosen, it takes the first place (D4); Collect evolves the
//               starter in its own slot, and the level's clock still stands inside its first second.
//   two ready   the starter and a second weapon of every run's pool, each at rank_cap with its relic: BOTH
//               evolutions are choices of the one chest, in the catalogue's weapon order (D3). Not now keeps
//               both for the next chest; there the LATER one is chosen and made, and the earlier one is still
//               ready, alone, at the chest after: the choice between changes stands, and none is made silently.
//
// The other clauses of D3 to D6 are held elsewhere on the real rules and are not said again here: each weapon's
// evolution at its second chest (tests/sim/cards/armoury.real.test.ts, "each weapon and each relic through the
// chest") and an evolution beside a fusion (tests/sim/chests/fusions.real.test.ts). What those two do not hold
// is the first chest with an evolution ready, two evolutions ready at once, and the words "the first minute".
//
// No number of the game is typed: the cap, the counts and the first chest's places are settings read by name.
import { describe, expect, it, vi } from 'vitest';
import { fusions, settingNumber } from '../../../src/data/index';
import { checkReplay, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestOverlay, Ctx, DataId, InputBody, Modules, RunStart, Sim, SimEvent, State } from '../../../src/sim/index';
import { ALWAYS_OPEN, WEAPON_IDS, partnerRelic } from '../../../src/sim/cards/pool';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { scripted } from '../cards/helpers';
import type { Script } from '../cards/helpers';
import { REAL_RIDE_MS } from '../cards/helpers';

/** Every test of this file rides the real rules: its time limit is the ride's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** The first tick of the world, one second, one step, one rank: a count of one, not a number of the game. */
const FIRST = 1;
/** No rank and no gold in a place, no event, the first index: a count of none, not a number of the game. */
const NONE = 0;
const CAP = settingNumber('rank_cap');
const STARTER = firstRideStart().loadout.starter;
/** True when a fusion of the plan has both as parents: at rank_cap the two would ready it beside their evolutions. */
const fuse = (a: DataId, b: DataId) => Object.values(fusions).some((f) => f.parents.includes(a) && f.parents.includes(b));
/**
 * The weapons of every run's pool that the rules play, the starter apart, in the catalogue's order; one that
 * fuses with the starter is left to tests/sim/chests/fusions.real.test.ts, so that evolutions alone are ready here.
 */
const SECONDS: readonly DataId[] = ALWAYS_OPEN.filter((id) => id in WEAPONS && id !== STARTER && !fuse(STARTER, id));
const evolvedOf = (weapon: DataId) => factsOf(weapon)!.evolvedId;

const of = <T extends SimEvent['type']>(events: SimEvent[], type: T) => events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);
const slotOf = (state: State, item: DataId) => [...state.build.weapons, ...state.build.relics].find((slot) => slot.item === item);
const rankOf = (state: State, item: DataId) => slotOf(state, item)?.rank ?? NONE;
/** An item carried at `rank`, through cards.grant: one rank a call, as a hand or a chest gives it. */
function carry(state: State, ctx: Ctx, item: DataId, rank: number): void {
  for (let r = rankOf(state, item); r < rank; r++) ctx.modules.cards.grant(state, ctx, item);
}

interface Ride { sim: Sim; events: SimEvent[]; modules: () => Modules }
/**
 * The ride a new save begins with, untouched but for the script: its first tick makes the build, and its first
 * `chests` ticks each let an elite's chest fall under the rider. Given at its first open chest.
 */
function ride(chests: number, build: (state: State, ctx: Ctx) => void): Ride {
  const start: RunStart = firstRideStart();
  const script: Script = {};
  for (let tick = FIRST; tick < FIRST + chests; tick++) {
    script[tick] = (state, ctx) => {
      if (tick === FIRST) build(state, ctx);
      ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
    };
  }
  const modules = () => scripted(script);
  const r: Ride = { sim: createSim(start, FIRST, 'computer', modules()), events: [], modules };
  toChest(r);
  return r;
}
/** Step the world on until a chest stands open. The bound is the test's own: a second of ticks. */
function toChest(r: Ride): ChestOverlay {
  for (let i = 0; i < r.sim.ctx.ticks(FIRST) && r.sim.state.run.overlay === null; i++) r.events.push(...r.sim.step([]).events);
  const overlay = r.sim.state.run.overlay;
  if (overlay === null || overlay.kind !== 'chest') throw new Error('No chest opened: the field did not note the touch');
  return overlay;
}
/** One press, after the guard of the open chest has run out (exact-rules D7): the events of its step. */
function press(r: Ride, input: InputBody): SimEvent[] {
  for (let o = r.sim.state.run.overlay; o !== null && r.sim.state.run.gateTick < o.inputFrom; o = r.sim.state.run.overlay) r.events.push(...r.sim.step([]).events);
  const events = r.sim.step([input]).events;
  r.events.push(...events);
  return events;
}
/** From the reveal to the decision: one press that picks nothing (exact-rules D7). */
function toDecision(r: Ride, chest: ChestOverlay): void {
  if (chest.stage === 'reveal') expect(of(press(r, { type: 'skip' }), 'chestChoice')).toEqual([]);
  expect(chest.stage).toBe('choice');
}
/** The level's clock stands inside its first second: a fortiori inside "the first minute" of the plan's line. */
function insideFirstSecond(r: Ride): void {
  expect(r.sim.state.clock.tick).toBeGreaterThanOrEqual(FIRST);
  expect(r.sim.state.clock.tick).toBeLessThanOrEqual(r.sim.ctx.ticks(FIRST));
}
function expectReplay(r: Ride): void {
  const check = checkReplay(r.sim.replay(), r.modules());
  expect(check.difference).toBeNull();
  expect(check.equal).toBe(true);
  expect(check.matched).toBe(r.sim.state.log.checkpoints.length);
}

describe('every chest can evolve, from the first minute: a new save\'s Level 1 (GAME-PLAN-systems.md l.287; exact-rules D3, D4)', () => {
  it('the bed: the ride is a first run, the starter is a weapon the rules play, and a second weapon of every run\'s pool plays beside it', () => {
    expect(firstRideStart().firstRun).toBe(true);
    expect(STARTER in WEAPONS).toBe(true);
    expect(SECONDS.length).toBeGreaterThan(NONE);
    for (const id of [STARTER, ...SECONDS]) expect(evolvedOf(id)).not.toBe(id);
  });

  it('one ready: the first chest, inside the first second, offers the starter\'s evolution beside Not now; chosen, it takes the first place; Collect evolves the starter in its own slot', () => {
    const relic = partnerRelic(STARTER);
    const evolved = evolvedOf(STARTER);
    const r = ride(FIRST, (state, ctx) => {
      carry(state, ctx, STARTER, CAP);
      carry(state, ctx, relic, FIRST);
    });
    const { state, ctx } = r.sim;
    const chest = toChest(r);
    // The first chest of the first run (exact-rules D2), opened inside the first second.
    expect(of(r.events, 'chestOpened').length).toBe(FIRST);
    expect(chest.count).toBe(settingNumber('first_chest_rank_count'));
    expect(state.stats.firstChestTick).toBeGreaterThanOrEqual(FIRST);
    expect(state.stats.firstChestTick).toBeLessThanOrEqual(state.clock.tick);
    insideFirstSecond(r);
    // D3: read once, on touch: the one ready recipe is a choice, even alone.
    expect(ctx.modules.weapons.readyRecipes(state, ctx)).toEqual([{ into: evolved, kind: 'evolve', from: [STARTER, relic] }]);
    expect(chest.choices).toEqual([evolved]);
    toDecision(r, chest);
    const row = state.build.weapons.map((slot) => slot.item);
    expect(of(press(r, { type: 'prompt', prompt: 'chestChoice', choice: evolved }), 'chestChoice')).toEqual([expect.objectContaining({ id: chest.chestId, choice: evolved })]);
    // D4: the evolution uses the first place; nothing takes effect before Collect.
    expect(chest.stage).toBe('summary');
    expect(chest.places.length).toBe(chest.count);
    expect(chest.places[NONE]).toEqual({ kind: 'evolve', item: evolved, rank: NONE, gold: NONE });
    expect(slotOf(state, STARTER)).toMatchObject({ form: 'base', rank: CAP });
    expect(of(r.events, 'evolved')).toEqual([]);
    const collected = press(r, { type: 'prompt', prompt: 'chestCollect' });
    expect(of(collected, 'evolved')).toEqual([expect.objectContaining({ item: STARTER, into: evolved })]);
    expect(state.build.weapons.map((slot) => slot.item)).toEqual(row);
    expect(slotOf(state, STARTER)).toMatchObject({ item: STARTER, form: 'evolved', rank: CAP });
    expect(state.build.relics.map((slot) => slot.item)).toContain(relic);
    // The evolution is made inside the first second of the level's clock: no minute of the run holds it back.
    expect(state.stats.firstEvolutionTick).toBeGreaterThanOrEqual(state.stats.firstChestTick);
    expect(state.stats.firstEvolutionTick).toBeLessThanOrEqual(ctx.ticks(FIRST));
    insideFirstSecond(r);
    expect(ctx.modules.weapons.readyRecipes(state, ctx)).toEqual([]);
    expectReplay(r);
  });

  for (const second of SECONDS) {
    // D3: "Use list order from the catalogue": the two evolutions in the order of their weapons there.
    const pair = [STARTER, second].sort((a, b) => WEAPON_IDS.indexOf(a) - WEAPON_IDS.indexOf(b));
    const both = pair.map(evolvedOf);
    const [earlier, later] = both as [DataId, DataId];
    const [earlierWeapon, laterWeapon] = pair as [DataId, DataId];

    it(`two ready (${STARTER} and ${second}): the first chest offers both evolutions, in the catalogue's order; Not now keeps both; at the next chest the later one is made and the earlier one stays ready for the chest after`, () => {
      const chestsOfRide = FIRST + FIRST + FIRST;
      const r = ride(chestsOfRide, (state, ctx) => {
        for (const weapon of pair) carry(state, ctx, weapon, CAP);
        for (const weapon of pair) carry(state, ctx, partnerRelic(weapon), FIRST);
      });
      const { state, ctx } = r.sim;
      expect(earlier).not.toBe(later);

      // The first chest: each ready evolution is a distinct choice (D3). Not now is taken.
      const one = toChest(r);
      insideFirstSecond(r);
      expect(ctx.modules.weapons.readyRecipes(state, ctx)).toEqual(pair.map((weapon) => ({ into: evolvedOf(weapon), kind: 'evolve', from: [weapon, partnerRelic(weapon)] })));
      expect(one.choices).toEqual(both);
      toDecision(r, one);
      // A choice outside the list read at the touch is no choice: the chest stays at its choice.
      press(r, { type: 'prompt', prompt: 'chestChoice', choice: STARTER });
      expect(one.stage).toBe('choice');
      expect(of(press(r, { type: 'prompt', prompt: 'chestChoice', choice: null }), 'chestChoice')).toEqual([expect.objectContaining({ id: one.chestId, choice: null })]);
      // D4: "Not now leaves every position for ranks": a rank of a legal target, or its gold; no change.
      expect(one.places.length).toBe(one.count);
      for (const p of one.places) expect(['rank', 'gold']).toContain(p.kind);
      for (const p of one.places) expect(pair).not.toContain(p.item);
      expect(of(press(r, { type: 'prompt', prompt: 'chestCollect' }), 'evolved')).toEqual([]);
      for (const weapon of pair) expect(slotOf(state, weapon)).toMatchObject({ form: 'base', rank: CAP });

      // The second chest reads the recipes again: both are still ready. The LATER one is chosen and made.
      const two = toChest(r);
      expect(two.chestId).not.toBe(one.chestId);
      expect(two.choices).toEqual(both);
      toDecision(r, two);
      press(r, { type: 'prompt', prompt: 'chestChoice', choice: later });
      expect(two.places.length).toBe(two.count);
      expect(two.places[NONE]).toEqual({ kind: 'evolve', item: later, rank: NONE, gold: NONE });
      for (const p of two.places.slice(FIRST)) expect(['rank', 'gold']).toContain(p.kind);
      expect(of(press(r, { type: 'prompt', prompt: 'chestCollect' }), 'evolved')).toEqual([expect.objectContaining({ item: laterWeapon, into: later })]);
      expect(slotOf(state, laterWeapon)).toMatchObject({ form: 'evolved', rank: CAP });
      // The one not chosen is not made silently: it stands as it was, and is ready still.
      expect(slotOf(state, earlierWeapon)).toMatchObject({ form: 'base', rank: CAP });
      expect(ctx.modules.weapons.readyRecipes(state, ctx).map((recipe) => recipe.into)).toEqual([earlier]);

      // The third chest: the earlier one alone is a choice, and is made.
      const three = toChest(r);
      expect(three.choices).toEqual([earlier]);
      toDecision(r, three);
      press(r, { type: 'prompt', prompt: 'chestChoice', choice: earlier });
      expect(three.places[NONE]).toEqual({ kind: 'evolve', item: earlier, rank: NONE, gold: NONE });
      expect(of(press(r, { type: 'prompt', prompt: 'chestCollect' }), 'evolved')).toEqual([expect.objectContaining({ item: earlierWeapon, into: earlier })]);
      for (const weapon of pair) expect(slotOf(state, weapon)).toMatchObject({ form: 'evolved', rank: CAP });
      for (const weapon of pair) expect(state.build.relics.map((slot) => slot.item)).toContain(partnerRelic(weapon));
      expect(ctx.modules.weapons.readyRecipes(state, ctx)).toEqual([]);
      expect(of(r.events, 'chestOpened').length).toBe(chestsOfRide);
      expect(of(r.events, 'chestCollected').length).toBe(chestsOfRide);
      expect(of(r.events, 'evolved').length).toBe(pair.length);
      // All three chests and both evolutions inside the first second of the level's clock.
      insideFirstSecond(r);
      expectReplay(r);
    });
  }
});
