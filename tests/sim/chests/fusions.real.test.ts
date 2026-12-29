// A chest that fuses, for each of the six fusions of the plan (the catalogue's Fusion IDs), in a ride of the REAL
// rules (createSim on buildModules(): the registry of the game, its weapons' readyRecipes and applyRecipe, its
// cards, chests, field and rider), through the loop's own inputs. The enemies of the test make the build through
// cards.grant at the first tick, as a hand or a chest gives a rank, and let an elite's chest fall where the rider
// stands; the field notes the touch, the loop opens the chest, and every press is in the replay.
//
// A fusion's tests run when the fusion and both its parents stand in src/sim/weapons/registry.ts, and are
// skipped until then (Phase 1 built two of the six; the others come with their weapons), so no test here
// promises a weapon that no file is written for. The last test says which stand.
//
// Held against exact-rules D3 (ready with both parents at rank_cap, an evolved parent counts, each ready
// recipe a choice beside Not now, in the catalogue's list order), D4 (the fusion takes the first place and
// the earlier parent slot, the other slot empties, both identities close, both parents' elements go to the
// final stage, nothing takes effect before Collect), D5 (the other places are ranks of legal carried targets)
// and D6 (a Redraw cannot change the chosen transformation). No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, fusions, proseNumber, settingNumber, settingNumbers } from '../../../src/data/index';
import { checkReplay, createSim, firstRideStart, STEER_GRID } from '../../../src/sim/index';
import type { ChestOverlay, Ctx, DataId, InputBody, Modules, RunStart, Sim, SimEvent, State } from '../../../src/sim/index';
import { legalPicks } from '../../../src/sim/cards/hand';
import { ALWAYS_OPEN, partnerRelic } from '../../../src/sim/cards/pool';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { scripted } from '../cards/helpers';
import type { Script } from '../cards/helpers';
import { REAL_RIDE_MS } from '../cards/helpers';
import pack from '../../../public/assets/common/pack.json';
import { SceneModel } from '../../../src/scenes/level/model';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { weaponLines } from '../../../src/world/effects/index';
import { recorder } from '../../scenes/level/run';

/** Every test of this file rides the real rules: its time limit is the ride's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** The first tick of the world, one step, one rank: a count of one, not a number of the game. */
const FIRST = 1;
const CAP = settingNumber('rank_cap');
/** Every fusion of the plan, in the catalogue's list order. */
const FUSION_IDS: readonly DataId[] = catalogue['Armoury and build IDs (Fusion ID)']!.order;
/** True when the rules play the fusion: it and both its parents have a weapon file. */
const stands = (id: DataId) => id in WEAPONS && fusions[id]!.parents.every((p) => p in WEAPONS);
const STARTER = firstRideStart().loadout.starter;

const of = <T extends SimEvent['type']>(events: SimEvent[], type: T) => events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);
const slotOf = (state: State, item: DataId) => [...state.build.weapons, ...state.build.relics].find((slot) => slot.item === item);
const rankOf = (state: State, item: DataId) => slotOf(state, item)?.rank ?? 0;
const weaponsOf = (state: State) => state.build.weapons.map((slot) => [slot.item, slot.form] as const);
/** An item carried at `rank`, through cards.grant: one rank a call, as a hand or a chest gives it. */
function carry(state: State, ctx: Ctx, item: DataId, rank: number): void {
  for (let r = rankOf(state, item); r < rank; r++) ctx.modules.cards.grant(state, ctx, item);
}
/** A weapon of every run's pool that the rules play and that is neither a parent nor the starter: a rank target beside them. */
const otherOf = (parents: readonly DataId[]) => ALWAYS_OPEN.find((id) => id in WEAPONS && !parents.includes(id) && id !== STARTER)!;

interface Ride { sim: Sim; events: SimEvent[]; modules: () => Modules }
/**
 * A ride whose first tick makes the build and whose first `chests` ticks each let an elite's chest fall under the
 * rider. The pool of the run admits both parents (bought unlocks, where a parent is not open from run 1), and
 * Chest redraw is owned. Given at its first open chest.
 */
function ride(parents: readonly DataId[], chests: number, build: (state: State, ctx: Ctx) => void): Ride {
  const start: RunStart = firstRideStart();
  start.poolUnlocks = parents.filter((p) => !ALWAYS_OPEN.includes(p) && p !== STARTER);
  start.purchases = { ...start.purchases, chestRedraw: true };
  const script: Script = {};
  for (let tick = FIRST; tick < FIRST + chests; tick++) {
    script[tick] = (state, ctx) => {
      if (tick === FIRST) build(state, ctx);
      ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
    };
  }
  const modules = () => scripted(script);
  const sim = createSim(start, FIRST, 'computer', modules());
  const r: Ride = { sim, events: [], modules };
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
/** From the reveal to the decision: one press that picks nothing (exact-rules D7). Quick Chests opens at the decision. */
function toDecision(r: Ride, chest: ChestOverlay): void {
  if (chest.stage !== 'reveal') return;
  expect(chest.places).toEqual([]);
  expect(of(press(r, { type: 'skip' }), 'chestChoice')).toEqual([]);
}
function expectReplay(r: Ride): void {
  const check = checkReplay(r.sim.replay(), r.modules());
  expect(check.difference).toBeNull();
  expect(check.equal).toBe(true);
  expect(check.matched).toBe(r.sim.state.log.checkpoints.length);
}
/** The weapon row after a fusion (exact-rules D4): the fused item in the earlier parent slot, the other slot emptied. */
function fusedRow(before: (readonly [DataId, string])[], parents: readonly DataId[], id: DataId): (readonly [DataId, string])[] {
  const at = parents.map((p) => before.findIndex(([item]) => item === p)).sort((a, b) => a - b);
  const row = before.slice();
  row[at[0]!] = [id, 'fusion'];
  row.splice(at[at.length - FIRST]!, FIRST);
  return row;
}

it('keeps the delayed burning Pyre ring on the moving rider through Frostfire Collect', () => {
  const pyre = 'pyre_nova', fusion = 'frostfire_maelstrom';
  const modules = () => scripted({});
  const sim = createSim(firstRideStart(), FIRST, 'computer', modules());
  const { state, ctx } = sim;
  const ride: Ride = { sim, events: [], modules };
  state.build.weapons.push({ item: 'frost_horn', rank: CAP, form: 'base', since: 0, own: {} },
    { item: pyre, rank: CAP, form: 'evolved', since: 0, own: {} });
  ctx.modules.weapons.rebuild(state, ctx);
  const scene = new SceneModel();
  const step = (inputs: InputBody[] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const rings = () => state.shapes.filter(s => s.weapon === pyre && s.shape.kind === 'ring');
  for (let i = 0; i < ctx.ticks(1) && !rings().length; i++) step();
  const first = rings()[0]!;
  ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  toDecision(ride, toChest(ride));
  press(ride, { type: 'prompt', prompt: 'chestChoice', choice: fusion });
  press(ride, { type: 'prompt', prompt: 'chestCollect' });
  expect(state.build.weapons[1]?.item).toBe(fusion);
  const target = (x: number) => ctx.modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: state.rider.pos.x - x, y: state.rider.pos.y }, hpMult: 100, hp: null, slot: -1 });
  // Outside the ice/fire pair, the stronger new Burn cannot replace the old one.
  const foe = target(2), edge = target(settingNumber('w_pyre_radius_L_evolved'));
  const lines = weaponLines(k => pack.frames[k as keyof typeof pack.frames]);
  const fronts = new Set<string>();
  const hits: SimEvent[] = [];
  for (let i = 0; i < ctx.ticks(2); i++) {
    const moving = state.clock.tick >= first.until - ctx.ticks(.2) && state.clock.tick < first.until;
    hits.push(...step([{ type: 'steer', x: 0, y: moving ? STEER_GRID : 0 }]));
    if (!i) expect(rings()).toContainEqual(expect.objectContaining({ id: first.id, slot: 1, form: 'evolved' }));
    const rows = scene.list(state, .5);
    const knight = rows.find(isKnight)!;
    for (const item of rows) {
      if (item.shape !== 'ring' || item.state !== 'live' || item.id === first.id || fronts.has(item.what ?? item.look)) continue;
      if (item.look !== pyre && item.look !== fusion) continue;
      const rec = recorder();
      lines.find(l => l.look === item.look)!.painter(asWorldItem(item), { ...rec.sink, now: state.clock.tick });
      const front = item.what === 'ice' ? 'fx-horn/front-a' : 'fx-fireball/embers';
      expect(rec.pictures.some(p => p.frame === front && p.alpha > 0)).toBe(true);
      expect(item.y, item.look).toBeCloseTo(knight.y, 6);
      fronts.add(item.what ?? item.look);
    }
  }
  expect(fronts).toEqual(new Set([pyre, 'ice', 'fire']));
  const landed = of(hits, 'enemyHit').filter(e => e.id === foe.id);
  expect(landed.filter(e => e.weapon === pyre && !e.kind)).toHaveLength(2);
  const residual = of(hits, 'enemyHit').filter(e => e.id === edge.id);
  expect(residual.some(e => e.weapon === pyre && e.kind === 'status')).toBe(true);
  expect(residual.some(e => e.weapon === fusion)).toBe(false);
  expect(landed.filter(e => e.weapon === fusion && !e.kind)).toHaveLength(2);
});

it.each(['straight', 'turn'])('first Unbroken Charge thrust after Collect: %s', (way) => {
  const modules = () => scripted({});
  const sim = createSim(firstRideStart(), FIRST, 'computer', modules());
  const { state, ctx } = sim;
  const r: Ride = { sim, events: [], modules };
  for (const parent of ['knight_lance', 'iron_bulwark']) carry(state, ctx, parent, CAP);
  const east = { type: 'steer', x: STEER_GRID, y: 0 } as const;
  // Ride long enough to couch, but leave less than a fresh couch interval before the next thrust.
  for (let i = 0; i < ctx.ticks(1); i++) sim.step([east]);
  ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  toDecision(r, toChest(r));
  press(r, { type: 'prompt', prompt: 'chestChoice', choice: 'unbroken_charge' });
  press(r, { type: 'prompt', prompt: 'chestCollect' });

  const turn = way === 'turn';
  const reach = turn ? settingNumbers('w_lance_jab_length_L').at(-1)! : settingNumber('f_unbroken_couch_length_L');
  for (let i = 0; i < ctx.ticks(1); i++) {
    sim.step([turn ? { type: 'steer', x: 0, y: STEER_GRID } : east]);
    const lane = state.shapes.find(s => s.weapon === 'unbroken_charge' && s.phase === 'live' && s.shape.kind === 'capsule')?.shape;
    if (lane?.kind !== 'capsule') continue;
    expect(lane.x1 - lane.x0).toBeCloseTo(turn ? 0 : reach);
    expect(lane.y1 - lane.y0).toBeCloseTo(turn ? reach : 0);
    return;
  }
  throw new Error('No live Unbroken Charge thrust after Collect');
});

describe('a chest fuses each fusion of the plan (exact-rules D3 to D6)', () => {
  for (const id of FUSION_IDS) {
    const parents = fusions[id]!.parents;
    const name = fusions[id]!.armoury['Shown name'];

    it.skipIf(!stands(id))(`${name}: with ${parents.join(' and ')} at rank_cap the chest offers it beside Not now; chosen, it takes the first place; Collect fuses, into the earlier parent slot, and both parents close`, () => {
      const other = otherOf(parents);
      // The later parent of the recipe is carried first, so the earlier slot is not the first parent's by chance.
      const r = ride(parents, FIRST, (state, ctx) => {
        carry(state, ctx, parents[parents.length - FIRST]!, CAP);
        carry(state, ctx, other, FIRST);
        carry(state, ctx, parents[0]!, CAP);
      });
      const { state, ctx } = r.sim;
      const chest = toChest(r);
      const ground = state.field.chests.find((c) => c.id === chest.chestId)!;
      // D3: read once, on touch: the one ready recipe is a choice, even alone (Not now is the choice of nothing).
      expect(ctx.modules.weapons.readyRecipes(state, ctx)).toEqual([{ into: id, kind: 'fuse', from: [...parents] }]);
      expect(chest.choices).toEqual([id]);
      expect(chest.count).toBe(settingNumber('first_chest_rank_count'));
      const before = weaponsOf(state);
      for (const p of parents) expect(slotOf(state, p)).toMatchObject({ rank: CAP, form: 'base' });

      toDecision(r, chest);
      expect(chest.stage).toBe('choice');
      // A press of the summary's buttons does nothing on the choice.
      press(r, { type: 'prompt', prompt: 'chestCollect' });
      expect(chest.stage).toBe('choice');

      const chosen = press(r, { type: 'prompt', prompt: 'chestChoice', choice: id });
      expect(of(chosen, 'chestChoice')).toEqual([expect.objectContaining({ id: chest.chestId, choice: id })]);
      expect(chest.stage).toBe('summary');
      // D4: the fusion uses the first place; the count is the rolled count; D5: each other place is a rank of
      // a legal carried target, never a parent (they stand at the cap) and never the fusion.
      expect(chest.places.length).toBe(chest.count);
      expect(chest.places[0]).toEqual({ kind: 'fuse', item: id, rank: 0, gold: 0 });
      const rest = chest.places.slice(FIRST);
      expect(rest.length).toBe(chest.count - FIRST);
      for (const p of rest) {
        expect(p.kind).toBe('rank');
        expect([STARTER, other]).toContain(p.item);
      }
      // D4: "No choice, effect, recipe discovery, rank or gold takes effect yet."
      expect(weaponsOf(state)).toEqual(before);
      expect(state.build.closed).toEqual([]);
      expect(of(r.events, 'fused')).toEqual([]);
      expect(state.gold.collected).toBe(0);

      // D6: a Redraw spends its charge on the ranks alone: the chosen fusion, the count and the gold stand.
      const shown = rest.map((p) => p.item).sort().join();
      const gold = ground.baseGold;
      const redrawn = press(r, { type: 'prompt', prompt: 'chestRedraw' });
      expect(of(redrawn, 'chestRedrawn').length).toBe(FIRST);
      expect(state.charges.redraw).toBe(settingNumber('chest_redraw_charges') - FIRST);
      expect(chest.places.length).toBe(chest.count);
      expect(chest.places[0]).toEqual({ kind: 'fuse', item: id, rank: 0, gold: 0 });
      expect(chest.places.slice(FIRST).map((p) => p.item).sort().join()).not.toBe(shown);
      expect(chest.choices).toEqual([id]);
      expect(ground.baseGold).toBe(gold);
      expect(weaponsOf(state)).toEqual(before);

      // Collect: the real weapons apply the recipe.
      const places = structuredClone(chest.places);
      const had = { starter: rankOf(state, STARTER), other: rankOf(state, other) };
      const tick = state.clock.tick;
      const collected = press(r, { type: 'prompt', prompt: 'chestCollect' });
      expect(state.run.overlay).toBeNull();
      expect(of(collected, 'fused')).toEqual([expect.objectContaining({ parents: [...parents], into: id })]);
      expect(of(collected, 'chestCollected')).toEqual([expect.objectContaining({ id: chest.chestId, places, gold })]);
      // D4: the fused item owns the earlier occupied parent slot, the other slot is emptied, the row keeps its order.
      expect(weaponsOf(state)).toEqual(fusedRow(before, parents, id));
      expect(state.build.weapons.length).toBe(before.length - FIRST);
      expect(slotOf(state, id)).toMatchObject({ form: 'fusion', since: tick });
      // D4: both identities close for this run: no card and no chest rank names them again (exact-rules A3, A5).
      for (const p of parents) {
        expect(state.build.closed).toContain(p);
        expect(legalPicks(state)).not.toContain(p);
        expect(ctx.modules.cards.legalRanks(state, ctx)).not.toContain(p);
      }
      expect(legalPicks(state)).not.toContain(id);
      expect(ctx.modules.cards.legalRanks(state, ctx)).not.toContain(id);
      expect(ctx.modules.weapons.readyRecipes(state, ctx).map((recipe) => recipe.into)).not.toContain(id);
      // D4: both parents' element lines stand at the final stage, though neither parent evolved.
      for (const p of parents) expect(state.build.mutation[factsOf(p)!.element]).toBe(proseNumber('mutation_final_stage'));
      expect(state.stats.firstEvolutionTick).toBe(tick);
      // The other places gave their ranks, one a place.
      const given = (item: DataId) => places.filter((p) => p.kind === 'rank' && p.item === item).length;
      expect(rankOf(state, STARTER) - had.starter).toBe(given(STARTER));
      expect(rankOf(state, other) - had.other).toBe(given(other));
      // The chest's gold is paid once, on its line.
      expect(Object.keys(state.gold.lines)).toEqual(['chest_gold']);
      expect(state.gold.collected).toBeGreaterThan(0);

      // The world goes on with the fused weapon firing, a second of ticks, without a fault; the ride is equal on replay.
      for (let i = 0; i < r.sim.ctx.ticks(FIRST); i++) r.events.push(...r.sim.step([]).events);
      expect(state.clock.tick - tick).toBeGreaterThanOrEqual(r.sim.ctx.ticks(FIRST));
      expect(state.run.end).toBeNull();
      expect(slotOf(state, id)).toMatchObject({ form: 'fusion' });
      expectReplay(r);
    });

    it.skipIf(!stands(id))(`${name}: Not now keeps every place for ranks and the recipe for a later chest; an evolved parent still counts; the choices stand in the weapons' list order`, () => {
      const relic = partnerRelic(parents[0]!)!;
      const evolved = factsOf(parents[0]!)!.evolvedId;
      const chestsOfRide = FIRST + FIRST + FIRST;
      const r = ride(parents, chestsOfRide, (state, ctx) => {
        for (const p of parents) carry(state, ctx, p, CAP);
        carry(state, ctx, relic, FIRST);
      });
      const { state, ctx } = r.sim;
      const both = [evolved, id];

      // The first chest: the first parent's evolution and the fusion are both ready; each is a choice, in the
      // order the weapons list them (evolutions, then fusions, by the catalogue). Not now is taken.
      const one = toChest(r);
      expect(ctx.modules.weapons.readyRecipes(state, ctx).map((recipe) => recipe.into)).toEqual(both);
      expect(one.choices).toEqual(both);
      toDecision(r, one);
      const before = weaponsOf(state);
      expect(of(press(r, { type: 'prompt', prompt: 'chestChoice', choice: null }), 'chestChoice')).toEqual([expect.objectContaining({ id: one.chestId, choice: null })]);
      // D4: "Not now leaves every position for ranks": a rank of a legal target, or its gold when none is left.
      expect(one.places.length).toBe(one.count);
      for (const p of one.places) expect(['rank', 'gold']).toContain(p.kind);
      for (const p of one.places) expect(parents).not.toContain(p.item);
      const first = press(r, { type: 'prompt', prompt: 'chestCollect' });
      expect(of(first, 'fused')).toEqual([]);
      expect(of(first, 'evolved')).toEqual([]);
      expect(weaponsOf(state)).toEqual(before);
      expect(state.build.closed).toEqual([]);

      // The second chest reads the recipes again: both are still ready. The evolution is taken.
      const two = toChest(r);
      expect(two.chestId).not.toBe(one.chestId);
      expect(two.choices).toEqual(both);
      toDecision(r, two);
      press(r, { type: 'prompt', prompt: 'chestChoice', choice: evolved });
      expect(two.places[0]).toEqual({ kind: 'evolve', item: evolved, rank: 0, gold: 0 });
      const second = press(r, { type: 'prompt', prompt: 'chestCollect' });
      expect(of(second, 'evolved')).toEqual([expect.objectContaining({ item: parents[0], into: evolved })]);
      // D4: the weapon is replaced in its own slot; the relic keeps its slot.
      expect(slotOf(state, parents[0]!)).toMatchObject({ form: 'evolved', rank: CAP });
      expect(state.build.relics.map((slot) => slot.item)).toContain(relic);
      expect(weaponsOf(state).map(([item]) => item)).toEqual(before.map(([item]) => item));

      // The third chest: the evolution is made, the fusion alone is ready: "an evolved parent counts" (D3).
      const three = toChest(r);
      expect(three.choices).toEqual([id]);
      toDecision(r, three);
      press(r, { type: 'prompt', prompt: 'chestChoice', choice: id });
      expect(three.places[0]).toEqual({ kind: 'fuse', item: id, rank: 0, gold: 0 });
      expect(three.places.length).toBe(three.count);
      const row = weaponsOf(state);
      const third = press(r, { type: 'prompt', prompt: 'chestCollect' });
      expect(of(third, 'fused')).toEqual([expect.objectContaining({ parents: [...parents], into: id })]);
      expect(weaponsOf(state)).toEqual(fusedRow(row, parents, id));
      for (const p of parents) expect(state.build.closed).toContain(p);
      for (const p of parents) expect(state.build.mutation[factsOf(p)!.element]).toBe(proseNumber('mutation_final_stage'));
      // The relic that evolved the parent stays in its slot (D4), and no recipe is left ready.
      expect(state.build.relics.map((slot) => slot.item)).toContain(relic);
      expect(ctx.modules.weapons.readyRecipes(state, ctx)).toEqual([]);
      expect(of(r.events, 'chestOpened').length).toBe(chestsOfRide);
      expect(of(r.events, 'chestCollected').length).toBe(chestsOfRide);
      expect(state.log.checkpoints.filter((c) => c.why === 'afterRecipe').length).toBe(chestsOfRide);
      expectReplay(r);
    });
  }

  it('the plan names six fusions, each with two parents of the armoury; the two of Phase 1 stand, and each one that stands is fused above', () => {
    expect(FUSION_IDS.length).toBe(Object.keys(fusions).length);
    for (const id of FUSION_IDS) {
      expect(fusions[id]!.parents.length).toBe(FIRST + FIRST);
      for (const p of fusions[id]!.parents) expect(catalogue['Armoury and build IDs']!.order).toContain(p);
    }
    // A fusion with a weapon file and a parent without one could be offered by a chest and never played: none is.
    for (const id of FUSION_IDS) expect(id in WEAPONS).toBe(stands(id));
    // Phase 1's two (work/PHASE-1-MAP.md l.93: the fusions whose parents are both in the pool of LA1.1).
    const phaseOne = FUSION_IDS.filter((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)));
    for (const id of phaseOne) expect(stands(id)).toBe(true);
    expect(FUSION_IDS.filter(stands).length).toBeGreaterThanOrEqual(phaseOne.length);
  });
});
