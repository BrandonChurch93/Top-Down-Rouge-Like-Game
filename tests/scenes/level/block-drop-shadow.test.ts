// THE BLOCK DROP'S SHADOW ITEM (the lead's row of Dec 5, 2026, 4:11 PM MT, the floors' sheet 37: "one item
// more for the drop, look barrier, form foot, state falling, listed from the tells first tick with the tick
// the tell began (the shadow grows on the ground under every body through the tell; the falling item over the
// bodies lays the block alone)").
// PLAINLY: the ride is the real loop with every real module, as skylord-blocks.test.ts rides it (the wave's
// clock put one tick before the role's fight, the fights before it marked done, the integration bed's rider).
// THE TEST'S HAND, and nothing else: the knight's health is filled before each tick. No number of the game is
// typed: every place, size and tick is read from the state of the ride. The painters named are empty ones:
// the list is what is held, not a picture.
import { afterEach, describe, expect, it } from 'vitest';
import { SKYLORD_KEY } from '../../../src/sim/boss/skylord';
import type { SkylordOwn } from '../../../src/sim/boss/skylord';
import { ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BARRIER } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { BARRIER_FALLING, BLOCK_DROP } from '../../../src/scenes/level/skylord-blocks';
import { BARRIER_FOOT_FORM } from '../../../src/scenes/level/wall-foot';
import { ANY, register, unregister } from '../../../src/world/index';
import { fightOf } from '../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../../sim/integration/bed';
import { copy } from './run';

/** This file's own time limit, in milliseconds: it rides the real loop through a boss's fight. */
const RIDE_MS = 240_000;
/** The shares between two ticks the list is read at. No number of the game. */
const ALPHAS = [0, 1 / 2] as const;

const bagOf = (fight: BossFight | null): SkylordOwn | null => (fight !== null && fight.own[SKYLORD_KEY] !== undefined ? (fight.own[SKYLORD_KEY] as unknown as SkylordOwn) : null);
const raised = (list: readonly DrawItem[]): DrawItem[] => list.filter((o) => o.kind === 'solid' && o.look === BARRIER);
/** The drop's shadow: the foot's form with the falling state. */
const shadows = (list: readonly DrawItem[]): DrawItem[] => raised(list).filter((o) => o.form === BARRIER_FOOT_FORM && o.state === BARRIER_FALLING);
/** The block that falls: the falling form. */
const blocks = (list: readonly DrawItem[]): DrawItem[] => raised(list).filter((o) => o.form === BARRIER_FALLING);

const FORMS = [ANY, BARRIER_FALLING, BARRIER_FOOT_FORM] as const;
let named = false;
afterEach(() => {
  if (named) for (const form of FORMS) unregister('solid', BARRIER, form);
  named = false;
});

describe('the Block Drop\'s shadow on the ground (the floors\' sheet 37)', () => {
  it('ridden on real modules: from the first tick the drop\'s mark is in the state to the tick before the block lands, one solid of the look barrier, the foot\'s form and the state falling, under every body, with the tick the tell began; the block descends during the tell and meets its shadow at impact', () => {
    for (const form of FORMS) register('solid', BARRIER, form, () => {});
    named = true;
    const where = fightOf('Skylord', false);
    const row = data.level(where.level);
    const seed = BED_SEEDS[0];
    const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
    const state: State = sim.state;
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
    state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
    const rider = new EveryTickRider(seed);
    const model = new SceneModel();
    const cap = 2 * ticksOf(row.lengthS);
    let steps = 0;
    let last = -1;
    let fought = false;
    /** The first tick this test saw each hazard: what the scene falls back to where no maker wrote `tellAt`. */
    const firstSeen = new Map<number, number>();
    const seen = { told: 0, struck: 0, drops: 0, none: 0, wroteTellAt: 0 };
    let dropBefore = -1;
    let tBefore = -1;
    while (state.run.end === null && steps < cap) {
      state.rider.hp = state.rider.maxHp;
      const events = sim.step(rider.inputs(state)).events;
      steps += 1;
      model.tick(state, events);
      for (const h of state.hazards) if (!firstSeen.has(h.id)) firstSeen.set(h.id, state.clock.tick);
      const bag = bagOf(state.boss);
      if (bag === null) {
        if (fought) break;
        continue;
      }
      fought = true;
      if (state.clock.tick === last) continue;
      last = state.clock.tick;
      const what = `${where.level} Skylord, tick ${state.clock.tick}`;
      const hazard = bag.attack === BLOCK_DROP.attack ? state.hazards.find((h) => h.id === bag.hazard && h.phase !== 'spent') : undefined;
      if (hazard === undefined) {
        for (const alpha of ALPHAS) expect(shadows(copy(model.list(state, alpha))).length, `${what}, alpha ${alpha}: no drop, no shadow`).toBe(0);
        seen.none += 1;
        continue;
      }
      if (hazard.id !== dropBefore) {
        seen.drops += 1;
        dropBefore = hazard.id;
        tBefore = -1;
      }
      if (hazard.tellAt !== undefined) seen.wroteTellAt += 1;
      const began = hazard.tellAt ?? firstSeen.get(hazard.id)!;
      const striking = bag.phase === BLOCK_DROP.phase;
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const lands = state.clock.tick + alpha >= hazard.endAt;
        const sh = shadows(list);
        expect(sh.length, `${what}, alpha ${alpha}: one shadow of the drop`).toBe(lands ? 0 : 1);
        if (lands) continue;
        const s = sh[0]!;
        expect(s.id, what).toBe(hazard.id);
        expect(s.stateSince, `${what}: the tick the tell began`).toBe(began);
        expect(s.until, `${what}: the tick the block hits`).toBe(hazard.liveAt);
        expect(s.brokenAt, what).toBeUndefined();
        expect(s.t, `${what}, alpha ${alpha}: the share spent never falls`).toBeGreaterThanOrEqual(tBefore < 0 ? 0 : tBefore);
        if (striking) expect(s.t, what).toBe(1);
        else expect(s.t, what).toBeLessThan(1);
        tBefore = s.t;
        // Under every body: before the knight and before every enemy the list holds.
        const at = list.indexOf(s);
        list.forEach((o, k) => { if (o.kind === 'rider' || o.kind === 'enemy') expect(k, `${what}: over the shadow, ${o.kind} ${o.id}`).toBeGreaterThan(at); });
        // Only the load travels; the locked shadow never follows its carrier.
        const bl = blocks(list);
        const released = state.clock.tick + alpha >= hazard.liveAt - (hazard.liveAt - began) / 3;
        expect(bl.length, `${what}, alpha ${alpha}: drop from release through impact`).toBe(released ? 1 : 0);
        if (hazard.shape.kind === 'circle') expect([s.x, s.y], what).toEqual([hazard.shape.x, hazard.shape.y]);
        if (striking) {
          const b = bl[0]!;
          expect([s.x, s.y, s.size, s.x2, s.y2], `${what}: the shadow lies where the block falls`).toEqual([b.x, b.y, b.size, b.x2, b.y2]);
          expect(b.state, what).toBe(BARRIER_FALLING);
        }
        // CONTROL, once: with no painter of the foot's own, the same picture holds no shadow.
        if (alpha === ALPHAS[0] && seen.told + seen.struck === 0) {
          unregister('solid', BARRIER, BARRIER_FOOT_FORM);
          expect(shadows(copy(model.list(state, alpha))).length, `${what}: no painter of the foot, no shadow`).toBe(0);
          register('solid', BARRIER, BARRIER_FOOT_FORM, () => {});
        }
        if (alpha === ALPHAS[0]) { if (striking) seen.struck += 1; else seen.told += 1; }
      }
    }
    console.log(`block-drop-shadow: ${where.level}: ${steps} steps; drops ${seen.drops}; ticks with the shadow in the tell ${seen.told}, in the strike ${seen.struck}; ticks of the fight with no drop ${seen.none}; ticks whose mark carried tellAt ${seen.wroteTellAt}`);
    expect(seen.drops, 'the ride saw a Block Drop').toBeGreaterThan(0);
    expect(seen.told, 'the ride saw the shadow through a tell').toBeGreaterThan(0);
    expect(seen.struck, 'the ride saw the shadow under a falling block').toBeGreaterThan(0);
    expect(seen.none, 'the ride saw ticks of the fight with no drop').toBeGreaterThan(0);
  }, RIDE_MS);
});
