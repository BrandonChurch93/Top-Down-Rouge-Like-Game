// THE WARLORD'S STANDING STANDARD ON THE REAL RIDE (the lead's ruling of Dec 5, 2026, 6:19 PM MT: "a boss's
// part that stands inside its boss's own body circle is laid right BEFORE its boss, so the boss is drawn over
// it; outside that circle the order is as it is today"). part-under-boss.test.ts holds the rule on bodies
// laid by hand; this file holds it on the bodies the rules make: the real loop with every real module into
// the Warlord's own fight (the recipe of roar-gust.test.ts), the integration bed's rider. THE TEST'S HAND,
// and nothing else: the knight's health is filled before each tick. At every tick with a standing part of the
// fight's body the scene's own list is read: inside his circle the part's item is the one right before his;
// outside it the two lie by their feet and then their ids, as before. The ride proves something only if both
// were met: the counts are asserted. No number of the game is typed: every place and radius is the state's.
import { describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { PART_FORM } from '../../../src/scenes/level/bodies';
import { SceneModel } from '../../../src/scenes/level/model';
import { fightOf } from '../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../../sim/integration/bed';
import { copy } from './run';

/** This file's own time limit, in milliseconds: it rides the real loop through a boss's fight. */
const RIDE_MS = 240_000;
/** The shares between two ticks the list is read at. No number of the game. */
const ALPHAS = [0, 1 / 2] as const;

const lerp = (p: number, q: number, a: number): number => p + (q - p) * a;

describe('the Warlord\'s standard among the bodies, on the real ride', () => {
  it('wherever the standard stands inside the Warlord\'s body circle its item lies right before his, and outside it the two lie by their feet', () => {
    const where = fightOf('Warlord', false);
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
    let met = false;
    let inside = 0;
    let outside = 0;
    let onHisPlace = 0;
    while (state.run.end === null && steps < cap) {
      state.rider.hp = state.rider.maxHp;
      const events = sim.step(rider.inputs(state)).events;
      steps += 1;
      model.tick(state, events);
      if (state.clock.tick === last) continue;
      last = state.clock.tick;
      const fight = state.boss;
      if (fight === null) {
        if (met) break;
        continue;
      }
      met = true;
      const boss: Enemy | undefined = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
      if (!boss || boss.pose !== undefined) continue;
      const parts = state.enemies.filter((e) => !e.gone && e.form === PART_FORM && e.owner === 'boss' && e.pose === undefined);
      if (parts.length === 0) continue;
      for (const alpha of ALPHAS) {
        const ids = copy(model.list(state, alpha)).filter((it) => it.kind === 'enemy' && it.deadAt === undefined).map((it) => it.id);
        const his = ids.indexOf(boss.id);
        if (his < 0) continue;
        for (const p of parts) {
          const at = ids.indexOf(p.id);
          if (at < 0) continue;
          const what = `${where.level} Warlord, tick ${state.clock.tick}, alpha ${alpha}, part ${p.id}`;
          const dx = lerp(p.prev.x, p.pos.x, alpha) - lerp(boss.prev.x, boss.pos.x, alpha);
          const dy = lerp(p.prev.y, p.pos.y, alpha) - lerp(boss.prev.y, boss.pos.y, alpha);
          if (Math.hypot(dx, dy) < boss.radius) {
            inside++;
            if (dx === 0 && dy === 0) onHisPlace++;
            expect(at, `${what}: inside his circle, right before him`).toBe(his - 1);
          } else {
            outside++;
            // By the feet, then by the ids: the part is the later made.
            expect(at < his, `${what}: outside his circle, by the feet`).toBe(dy < 0 || (dy === 0 && p.id < boss.id));
          }
        }
      }
    }
    console.log(`${where.level} Warlord, seed ${seed}: ${steps} steps; a part's item read ${inside} times inside his circle (${onHisPlace} on his very place), ${outside} outside`);
    expect(met, 'the ride met the fight').toBe(true);
    expect(inside, 'the standard stood inside his circle').toBeGreaterThan(0);
  }, RIDE_MS);
});
