import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { BED_SEEDS, data, level, start } from '../../sim/integration/bed';

it('plants the first Dawn spoke at the backward hit through the next mounted turn', () => {
  const parents = ['censer', 'saints_ray'], dawn = 'cathedral_of_dawn';
  const sim = createSim({ ...firstRideStart(), firstRun: false, poolUnlocks: parents }, 1, 'computer', buildModules());
  const { state, ctx } = sim, { cards, weapons, enemies } = ctx.modules;
  const scene = new SceneModel();
  const step = (x: number, y: number) => {
    const { events } = sim.step([{ type: 'steer', x: 1000, y: 0 },
      { type: 'face', side: x < 0 ? -1 : 1, x, y }]);
    scene.tick(state, events);
    return events;
  };
  for (let i = 0; i < ctx.ticks(.5); i++) step(-800, 600);
  for (const id of parents) for (let i = 0; i < data.number('rank_cap'); i++) cards.grant(state, ctx, id);
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === dawn)!);
  const target = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: state.rider.pos.x - 3.2, y: state.rider.pos.y + 2.4 }, hpMult: 1, hp: 500, slot: -1 });
  const hits = step(-800, 600);
  const hit = hits.find(e => e.type === 'enemyHit' && e.id === target.id && e.weapon === dawn);
  if (hit?.type !== 'enemyHit') throw Error('Dawn missed the rear target');
  const first = state.shapes.find(s => s.weapon === dawn && s.shape.kind === 'box')!;
  const box = first.shape;
  if (box.kind !== 'box') throw Error('No first spoke');
  expect(state.rider.pos.x).toBeGreaterThan(state.rider.prev.x);
  expect(hit.arrowWay).toBeCloseTo(Math.atan2(600, -800));
  const check = () => {
    const spoke = scene.list(state, .25).find(i => i.look === dawn && i.id === first.id)!;
    expect(spoke.angle).toBeCloseTo(hit.arrowWay!);
    expect(spoke.x2).toBeCloseTo(box.x + box.hx, 6);
    expect(spoke.y2).toBeCloseTo(box.y + box.hy, 6);
  };
  check();
  step(1000, 0);
  check();
});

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
