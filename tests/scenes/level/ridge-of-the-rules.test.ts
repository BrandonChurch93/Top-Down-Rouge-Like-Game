// THE MARK OF A SOLID TO BE, FROM A RIDE OF THE RULES (the keeper's row O593, its clause (3): "no still of a
// solid's mark ... on a built page with the packs"; left by floor reader 4's reading: a still of a solid's
// mark from a ride of the rules).
// The scene's tests of a solid's mark lay the hazard by hand (tests/scenes/level/neutral-hazard.test.ts). This
// one rides the real loop on the land whose rule lays one: Sand Ridges (src/sim/enemies/ridges.ts, "the land
// rule of LA4"; the level and the rider are those of tests/sim/enemies/land-rules-ride.test.ts, its ride of
// the whole of that level). On every tick, of every hazard whose effect is solid the scene lists ONE mark,
// with the look of a solid to be, in the hazard's own phase, in its tell and while it stands.
// The still job of the same ride is src/scenes/level/dev/ridge-still.mjs (a working look; it judges none).
import { describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import type { Hazard, RunStart } from '../../../src/sim/contract/index';
import { RIDGE } from '../../../src/sim/enemies/ridges';
import { WARNING_SOLID, isSolidHazard } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { AwayRider, BED_SEEDS } from '../../sim/integration/bed';
import { copy } from './run';

/** The clock's limit of the ride. No rule reads it. */
const RIDE_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_MS });

/** The first level of the land of Sand Ridges (src/sim/enemies/ridges.ts, its first line; tests/sim/enemies/land-rules-ride.test.ts rides the same). */
const RIDGE_LEVEL = 'LA4.1' as LevelId;
/** The test's own count, not the game's: the ride stops once this many ridges were seen told and this many standing. */
const ENOUGH = 3;
const ALPHAS = [0, 1];

const data = buildData();
const marksOf = (list: readonly DrawItem[], h: Hazard): DrawItem[] =>
  list.filter((it) => it.id === h.id && it.line !== true && (it.kind === 'hazard' || it.kind === 'shot' || it.kind === 'warning'));

describe('the mark of a solid to be, on a ride of the real rules (O593 (3))', () => {
  it('lists one mark of the look of a solid for every solid to be the rules lay, in its tell and while it stands', () => {
    const first = firstRideStart(data);
    const start: RunStart = { ...first, level: RIDGE_LEVEL, firstRun: false };
    const seed = BED_SEEDS[1];
    const sim = createSim(start, seed, 'computer', buildModules());
    const state = sim.state;
    const rider = new AwayRider(seed, 'far');
    const model = new SceneModel();
    const most = sim.ctx.ticks(data.level(RIDGE_LEVEL).lengthS);
    const told = new Set<number>();
    const stood = new Set<number>();
    // Whose it is: the land rule's own ridge (its hand's word), or another maker's (an elite's ridge, src/sim/enemies/elites/play.ts).
    const ofTheRule = new Set<number>();
    const ofOthers = new Set<number>();
    let steps = 0;
    let last = -1;
    while (state.run.end === null && steps < most && (told.size < ENOUGH || stood.size < ENOUGH)) {
      state.rider.hp = state.rider.maxHp;
      const events = sim.step(rider.inputs(state)).events;
      steps += 1;
      model.tick(state, events);
      if (state.clock.tick === last) continue;
      last = state.clock.tick;
      const solids = state.hazards.filter((h) => isSolidHazard(h));
      if (solids.length === 0) continue;
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        for (const h of solids) {
          const what = `${RIDGE_LEVEL}, seed ${seed}, tick ${last}, hazard ${h.id} (${h.attack}), phase ${h.phase}, alpha ${alpha}`;
          expect(marksOf(list, h).map((it) => [it.kind, it.look, it.form]), what).toEqual([['warning', WARNING_SOLID, h.phase]]);
        }
      }
      for (const h of solids) { (last < h.liveAt ? told : stood).add(h.id); if (h.own['hand'] === RIDGE) ofTheRule.add(h.id); else ofOthers.add(h.id); }
    }
    console.log(`RIDGE OF THE RULES: ${RIDGE_LEVEL}, seed ${seed}, ${steps} steps to the tick ${last}: ridges seen told ${told.size}, seen standing ${stood.size}; the land rule's ${ofTheRule.size}, another maker's ${ofOthers.size}`);
    expect(ofTheRule.size, 'ridges of the land rule on the ride').toBeGreaterThan(0);
    expect(told.size, 'ridges seen in their tell on the ride').toBeGreaterThanOrEqual(ENOUGH);
    expect(stood.size, 'ridges seen standing on the ride').toBeGreaterThanOrEqual(ENOUGH);
  });
});
