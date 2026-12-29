// THE SKYLORD'S BLOCK IN THE SCENE'S LIST (the lead's rulings of Dec 5, 2026, 9:29 AM MT, (5): "solid item,
// look barrier, state falling, over the bodies until it lands", and 11:22 AM MT: "read them in T49
// (fight.own.skylord hazard, blocks, gone)"; the floors' builder's ask of 11:20 AM MT: the item of a fallen
// block carries `lanedAt`, "as the rules hold it in fight.own.skylord.blocks[n].lanedAt while it lies and in
// fight.own.skylord.gone[n].lanedAt once it is gone; absent while no lane has ended at it").
// PLAINLY: the ride is the real loop with every real module (tests/sim/boss/warlord-ride.ts, its recipe: the
// wave's clock is put one tick before the role's fight and the fights before it are marked done), with the
// integration bed's rider. THE TEST'S HAND, and nothing else: the knight's health is filled before each tick,
// so that he lives through the fight. No number of the game is typed: every place, size and tick is read
// from the state of the ride, and the block's size while it falls is held to the block that then lies.
import { afterEach, describe, expect, it } from 'vitest';
import { SKYLORD_KEY } from '../../../src/sim/boss/skylord';
import type { Block, GoneBlock, SkylordOwn } from '../../../src/sim/boss/skylord';
import { ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BARRIER_END } from '../../../src/scenes/level/gone-barriers';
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

type Laned = DrawItem & { lanedAt?: number | undefined };
const raised = (list: readonly DrawItem[]): Laned[] => list.filter((o) => o.kind === 'solid' && o.look === BARRIER);
const falling = (list: readonly DrawItem[]): Laned[] => raised(list).filter((o) => o.state === BARRIER_FALLING);

let painted = false;
let fallPainted = false;
afterEach(() => {
  if (painted) unregister('solid', BARRIER, ANY);
  if (fallPainted) unregister('solid', BARRIER, BARRIER_FALLING);
  painted = false;
  fallPainted = false;
});

describe('the Skylord\'s block, read from its bag by name (fight.own.skylord: hazard, blocks, gone)', () => {
  it('ridden on real modules: the block of a Block Drop is listed as a solid of the look barrier, state and form falling, where a painter of that form answers and nowhere else, over every body, from the final third of the tell through the strike, where and as wide as the block then lies; a block that lies and one that went carry the bag\'s lanedAt, and one that went the bag\'s end', () => {
    register('solid', BARRIER, ANY, () => {});
    painted = true;
    register('solid', BARRIER, BARRIER_FALLING, () => {});
    fallPainted = true;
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
    const seen = { falling: 0, lying: 0, laned: 0, gone: 0, goneLaned: 0, shattered: 0, spent: 0, landed: 0 };
    /** The falling block's item of the tick before, to be held to the block that lies at the next. */
    let fell: Laned | null = null;
    /** The number in the fight of the block each barrier is, by the barrier's id: the test's own reading of `solid`. */
    const numberOf = new Map<number, number>();
    let fought = false;
    const firstSeen = new Map<number, number>();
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
      for (const b of bag.blocks) if (b.solid !== undefined) numberOf.set(b.solid, b.id);
      const hazard = bag.attack === BLOCK_DROP.attack ? state.hazards.find((h) => h.id === bag.hazard && h.phase !== 'spent') : undefined;
      // The block that fell lies now: where the falling item said, and as wide.
      if (fell !== null && hazard === undefined) {
        const lies: Block | undefined = bag.blocks[bag.blocks.length - 1];
        if (lies !== undefined && lies.until > state.clock.tick && bag.fallen - 1 === lies.id) {
          expect([fell.x, fell.y], `${what}: the block lies where it fell`).toEqual([lies.x, lies.y]);
          expect(fell.size, `${what}: the block lies as wide as it fell`).toBe(lies.r);
          expect([fell.x2, fell.y2], `${what}: the block lies as long as it fell`).toEqual([lies.hx ?? 0, lies.hy ?? 0]);
          seen.landed += 1;
        }
        fell = null;
      }
      const release = hazard ? hazard.liveAt - (hazard.liveAt - (hazard.tellAt ?? firstSeen.get(hazard.id)!)) / 3 : Infinity;
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const falls = falling(list);
        const time = state.clock.tick + alpha;
        if (hazard && time >= release && time < hazard.endAt) {
          expect(falls.length, `${what}, alpha ${alpha}: one falling block`).toBe(1);
          const f = falls[0]!;
          expect(f.stateSince, what).toBe(release);
          expect(f.until, what).toBe(hazard.endAt);
          expect(f.brokenAt, what).toBeUndefined();
          expect(f.form, what).toBe(BARRIER_FALLING);
          // CONTROL: with the look's painter of every form alone, the same picture holds no falling block.
          if (alpha === ALPHAS[0] && seen.falling === 0) {
            unregister('solid', BARRIER, BARRIER_FALLING);
            expect(falling(copy(model.list(state, alpha))).length, `${what}: no painter of the form, no falling block`).toBe(0);
            register('solid', BARRIER, BARRIER_FALLING, () => {});
          }
          if (time < hazard.liveAt) expect(f.t, what).toBeCloseTo((time - release) / (hazard.liveAt - release));
          else expect(f.t, `${what}: down throughout Heavy`).toBe(1);
          // Over every body: after the knight and after every enemy the list holds.
          const at = list.indexOf(f);
          list.forEach((o, k) => { if (o.kind === 'rider' || o.kind === 'enemy') expect(k, `${what}: under the falling block, ${o.kind} ${o.id}`).toBeLessThan(at); });
          fell = f;
          if (alpha === ALPHAS[0]) seen.falling += 1;
        } else {
          expect(falls.length, `${what}, alpha ${alpha}: no block falls`).toBe(0);
        }
        // Every block that lies: its barrier's items carry the bag's word of the first lane that ended at it.
        for (const b of bag.blocks) {
          if (b.solid === undefined) continue;
          const items = raised(list).filter((o) => o.id === b.solid && o.brokenAt === undefined && o.state !== BARRIER_FALLING);
          for (const o of items) expect(o.lanedAt, `${what}: block ${b.id}, its ${o.form === BARRIER_FOOT_FORM ? 'foot' : 'item'}`).toBe(b.lanedAt);
          if (alpha === ALPHAS[0] && items.length > 0) {
            seen.lying += 1;
            if (b.lanedAt !== undefined) seen.laned += 1;
          }
        }
        // Every block that went and is still listed: the bag's word of its end, and of the lane.
        for (const o of raised(list)) {
          if (o.brokenAt === undefined) continue;
          const number = numberOf.get(o.id);
          expect(number, `${what}: the gone barrier ${o.id} is a block of the bag`).toBeDefined();
          const went: GoneBlock | undefined = (bag.gone ?? []).find((g) => g.id === number);
          expect(went, `${what}: block ${number} stands in the bag's gone`).toBeDefined();
          expect(o.lanedAt, `${what}: gone block ${number}`).toBe(went!.lanedAt);
          expect(o.state, `${what}: gone block ${number}, ended ${went!.ended}`).toBe(went!.ended === 'shattered' ? BARRIER_END.shattered : BARRIER_END.spent);
          if (alpha === ALPHAS[0]) {
            seen.gone += 1;
            if (went!.lanedAt !== undefined) seen.goneLaned += 1;
            if (o.state === BARRIER_END.shattered) seen.shattered += 1; else seen.spent += 1;
          }
        }
      }
    }
    console.log(`skylord-blocks: ${where.level}: ${steps} steps; ticks with a falling block ${seen.falling}, landings held ${seen.landed}, with a lying block ${seen.lying} (laned ${seen.laned}), with a gone block ${seen.gone} (laned ${seen.goneLaned}, shattered ${seen.shattered}, spent ${seen.spent}); run end ${state.run.end === null ? 'none' : state.run.end.route}`);
    expect(seen.falling, 'the ride saw a block fall').toBeGreaterThan(0);
    expect(seen.landed, 'the ride saw a block land').toBeGreaterThan(0);
    expect(seen.lying, 'the ride saw a block lie').toBeGreaterThan(0);
    expect(seen.laned, 'the ride saw a lane end at a block that lay').toBeGreaterThan(0);
    expect(seen.gone, 'the ride saw a block that went').toBeGreaterThan(0);
  }, RIDE_MS);
});
