// A ride of the first Walled Courtyard level on the modules the game holds (src/sim/index.ts, buildModules),
// for a minute, with the bed's every-tick rider: no step throws, and at every tick the solids of the state
// are the yard's pillars, of the contract's class 'pillar' (the lead's order of Dec 3, 2026, 8:26 AM MT:
// "a ride of the first Courtyard level for 60 s in tests with the real modules, no throw").
// The minute and the seeds are the test's own, no numbers of the game.
import { describe, expect, it, vi } from 'vitest';
import { courtyardPillars, planTable, settingNumber } from '../../../src/data/index';
import { buildModules, createSim, levelId, planPoint, solidsOf, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart } from '../../../src/sim/index';
import { WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { mapShape } from '../../../src/sim/field/solids';
import { BED_SEEDS, EveryTickRider, realModules, start } from '../integration/bed';
import { RIDE_LIMIT_MS } from '../rider/ride-limit';

// A ride's time limit is the test's own and never the code's (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

/** The order's length of the ride, in seconds. */
const RIDE_S = 60;

/** The first level of the plan whose map shape is the Walled Courtyard (GAME-PLAN-systems.md, How the ten levels differ). */
const FIRST_COURT: number = ((): number => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  const row = table.rows.find((r) => r[table.header.indexOf('Map shape')] === WALLED_COURTYARD)!;
  return Number(row[table.header.indexOf('Level')]);
})();

describe('a ride of the first Walled Courtyard level on the real modules', () => {
  it('the field and the rider it rides on are the real ones', () => {
    expect(realModules()).toContain('field');
    expect(realModules()).toContain('rider');
  });

  for (const seed of BED_SEEDS) {
    it(`seed ${seed}: a minute with no throw; at every tick the state's solids are pillars of the yard, class 'pillar', Small in size, at the plan's places, and the yard's walls`, () => {
      const courtStart: RunStart = { ...start, level: levelId({ land: 1, level: FIRST_COURT }) };
      const sim = createSim(courtStart, seed, 'computer', buildModules());
      const state = sim.state;
      expect(mapShape(state)).toBe(WALLED_COURTYARD);
      const places = courtyardPillars().map((p) => planPoint(p.x_L, p.y_L));
      expect(places.length).toBe(settingNumber('courtyard_pillar_count'));
      const r = settingNumber('prop_small_radius_L');
      const rider = new EveryTickRider(seed);
      const cap = ticksOf(RIDE_S);
      let steps = 0;
      let seen = 0;
      let walls = 0;
      let thrown: string | null = null;
      while (state.run.end === null && steps < cap) {
        let inputs: InputBody[];
        try {
          inputs = rider.inputs(state);
          sim.step(inputs);
        } catch (error) {
          thrown = `step ${steps}, tick ${state.clock.tick}: ${(error as Error).message}`;
          break;
        }
        steps += 1;
        for (const s of solidsOf(state)) {
          if (s.class === 'barrier') continue;
          // The yard's walls, which the field lays past the bounds (./map-walls.test.ts).
          if (s.class === 'wall' || s.class === 'gate') { walls += 1; continue; }
          seen += 1;
          expect(s.class).toBe('pillar');
          expect(s.shape).toEqual({ kind: 'circle', x: places[s.id]!.x, y: places[s.id]!.y, r });
        }
      }
      expect(thrown).toBeNull();
      // The whole minute was ridden, or the run came to a named end before it.
      expect(steps === cap || state.run.end !== null).toBe(true);
      expect(seen).toBeGreaterThan(0);
      expect(walls).toBeGreaterThan(0);
    });
  }
});
