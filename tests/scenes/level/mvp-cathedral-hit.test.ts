import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim } from '../../../src/sim/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { BED_SEEDS, data, level, start } from '../../sim/integration/bed';

it('sends Cathedral sparks and kills down the contacting spoke but keeps smoke radial', () => {
  const base = buildModules();
  const cathedral = 'cathedral_of_dawn';
  const model = new SceneModel();
  const sim = createSim(start, BED_SEEDS[0], 'computer', {
    ...base,
    weapons: { ...base.weapons, init(s, c) {
      base.weapons.init(s, c);
      s.build.weapons = ['censer', 'saints_ray'].map(item => ({
        item, rank: settingNumber('rank_cap'), form: 'base', since: 0, own: {},
      }));
      base.weapons.rebuild(s, c);
      base.weapons.applyRecipe(s, c, base.weapons.readyRecipes(s, c).find(r => r.into === cathedral)!);
    } },
    enemies: { ...base.enemies, move(s, c) {
      base.enemies.move(s, c);
      const { x, y } = s.rider.pos;
      // The outer foe touches the left beam off axis. The inner one dies to smoke first.
      for (const [dx, dy] of [[-4, settingNumber('f_cathedral_beam_width_L') / 2], [0, 1]] as const) {
        base.enemies.spawn(s, c, {
          body: taughtBodies(data, level)[0]!.id, form: 'regular', pos: { x: x + dx, y: y + dy },
          hpMult: 1, hp: 1, slot: -1,
        });
      }
    } },
  });
  const { events } = sim.step([]);
  model.tick(sim.state, events);
  const deaths = events.filter(e => e.type === 'enemyKilled').filter(e => e.weapon === cathedral);
  expect(deaths).toHaveLength(2);
  const rows = model.list(sim.state, 1);
  for (const [i, angle] of [Math.PI / 2, Math.PI].entries()) {
    const { x, y } = deaths[i]!.pos;
    for (const kind of ['spark', 'burst']) {
      const effect = rows.find(r => r.kind === kind && r.x === x && r.y === y);
      expect(Math.cos(effect!.angle - angle), kind).toBeCloseTo(1, 8);
    }
  }
});
