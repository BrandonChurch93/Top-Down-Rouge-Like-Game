// The bed's ride of the settling on the real modules (the lead's ruling of Dec 2, 2026, 9:11 PM MT: the
// camera's ease runs in the settling too; the contract's RiderModule.settleCamera). No whole run of the bed
// reaches a Clear by riding, so this ride is brought to one as clear-gold.test.ts does it: every module is the
// real one, but the enemies' move, which says at a set tick that the last boss died. From there each tick of
// the fly-in calls the real rider's settleCamera and then the real field's settle, to Victory. No ring stands
// here, so the way back from a ring is not what this shows: it shows the call, its order, that no body moves
// and that the replay is equal. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { buildModules, checkReplay, createSim, ticksOf } from '../../../src/sim/index';
import type { Modules, Sim } from '../../../src/sim/index';
import { spied } from '../loop/doubles';
import { BED_SEEDS, data, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** The world tick at which the ride is said to be cleared: the first after the start. */
const CLEAR = 1;
const SETTLE = ticksOf(data.number('victory_settle_s'));

function modules(log: string[]): Modules {
  const real = buildModules();
  return spied({
    ...real,
    enemies: {
      ...real.enemies,
      move(state) {
        if (state.clock.tick === CLEAR) state.clock.held = 'cleared';
      },
    },
  }, log);
}

describe('the bed: the settling after a Clear on the real modules', () => {
  for (const seed of BED_SEEDS) {
    it(`calls the rider's camera step and then the settlement in each of its ticks, moves no body, and replays equal, seed ${seed}`, () => {
      const log: string[] = [];
      const sim: Sim = createSim(start, seed, 'computer', modules(log));
      expect(typeof buildModules().rider.settleCamera).toBe('function');
      // The bound of this loop: the Clear is said at the world tick CLEAR, so a settling that has not come
      // after a settling's own length of calls is a fault and no wait.
      for (let calls = 0; sim.state.run.phase === 'live' && sim.state.run.end === null && calls < CLEAR + SETTLE; calls++) sim.step([]);
      expect(sim.state.run.phase).toBe('settling');
      const cleared = sim.state.clock.tick;
      const rider = { ...sim.state.rider.pos };
      const bodies = JSON.stringify(sim.state.enemies.map((e) => e.pos));
      log.length = 0;
      let steps = 0;
      while (sim.state.run.end === null && steps < SETTLE + SETTLE) {
        sim.step([]);
        steps += 1;
      }
      expect(sim.state.run.end?.route).toBe('clear');
      expect(sim.state.run.phase).toBe('victory');
      expect(sim.state.run.end?.tick).toBe(cleared + SETTLE);
      // The loop's own calls of the settling, in their order; a call from one module into another is none of them.
      const own = log.filter((c) => c === 'rider.settleCamera' || c === 'field.settle');
      expect(own).toEqual(Array.from({ length: SETTLE }, () => ['rider.settleCamera', 'field.settle']).flat());
      expect(log.filter((c) => c === 'rider.move' || c === 'enemies.move' || c === 'weapons.fire')).toEqual([]);
      expect(sim.state.rider.pos).toEqual(rider);
      expect(JSON.stringify(sim.state.enemies.map((e) => e.pos))).toBe(bodies);
      for (const n of [sim.state.view.x, sim.state.view.y, sim.state.view.zoom, sim.state.view.w, sim.state.view.h]) expect(Number.isFinite(n)).toBe(true);
      console.log(`BED the settling, seed ${seed}: cleared at tick ${cleared}, Victory at tick ${sim.state.run.end!.tick}, ${own.length / 2} ticks of rider.settleCamera then field.settle; the view ${sim.state.view.x}, ${sim.state.view.y} at zoom ${sim.state.view.zoom}; end hash ${sim.hash()}`);
      expect(checkReplay(sim.replay(), modules([])).equal).toBe(true);
    });
  }
});
