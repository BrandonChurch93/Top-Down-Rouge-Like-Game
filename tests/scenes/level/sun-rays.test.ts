import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { buildModules } from '../../../src/sim/index';
import { makeFixture, STEER_GRID } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { installEffects } from '../../../src/world/effects/index';
import { register, frameInfo, ANY } from '../../../src/world/index';
import { hold } from '../../../src/world/sheets/pack';
import { data, level } from '../../sim/integration/bed';

it('continues the spent smoke interval but flashes the star as soon as the ride resumes', () => {
  const { state, ctx, modules: { weapons, enemies, rider } } = makeFixture({ modules: buildModules() });
  const model = new SceneModel();
  const cathedral = 'cathedral_of_dawn';
  state.build.weapons = [
    { item: 'censer', rank: 5, form: 'evolved', since: 0, own: {} },
    { item: 'saints_ray', rank: 5, form: 'base', since: 0, own: {} },
  ];
  weapons.rebuild(state, ctx);
  hold(JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')));
  installEffects({ frameInfo, ANY, paint: (_, k, l, f, p) => register(k, l, f, p) });
  state.rider.hp = 30;
  const spawn = (x: number, y: number, hp: number) => enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular',
    pos: { x: state.rider.pos.x + x, y: state.rider.pos.y + y }, hpMult: 1, hp, slot: -1,
  });
  rider.steer(state, ctx, { type: 'steer', tick: state.run.gateTick, x: STEER_GRID, y: 0 });
  const damage: number[][] = [];
  const paid: (number | string)[][] = [];
  const rings = new Set<number>();
  for (let t = 1; t <= 55; t++) {
    state.clock.tick++;
    ctx.events.length = 0;
    if (t === 34) {
      spawn(1, 0, 500);
      spawn(1, .5, 4);
    }
    rider.move(state, ctx);
    enemies.move(state, ctx);
    const hp = state.rider.hp;
    weapons.fire(state, ctx);
    enemies.cleanUp(state, ctx);
    model.tick(state, ctx.events);
    const list = model.list(state, 1);
    const hits = ctx.events.filter(x => x.type === 'enemyHit');
    const heals = ctx.events.filter(x => x.type === 'riderHealed');
    for (const h of hits) if (h.weapon === cathedral) damage.push([t, h.amount]);
    for (const h of heals) paid.push([t, h.source, h.amount]);
    expect(state.rider.hp - hp).toBeCloseTo(heals.reduce((sum, h) => sum + h.amount, 0));
    const painted = list.filter(a => {
      if (![cathedral, 'censer', 'saints_ray', 'heal'].includes(a.look)) return false;
      let visible = false;
      layItem(a, { now: t,
        add(_kind, _x, _y, _w, _h, _r, _c, alpha) { if (alpha > 0) visible = true; },
        picture(_name, _x, _y, _w, _h, _r, _c, alpha) { if (alpha > 0) visible = true; },
      });
      return visible;
    });
    const fresh = painted.filter(a => a.look === 'heal' && !rings.has(a.id));
    expect(fresh.length).toBe(heals.length);
    for (const a of fresh) rings.add(a.id);
    if (t === 34) weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(x => x.into === cathedral)!);
    if (t === 35) {
      expect(painted.filter(a => a.look === cathedral && a.shape === 'box')).toHaveLength(6);
      expect(painted.filter(a => a.look === 'saints_ray')).toHaveLength(1);
    }
    if (t > 34) {
      expect(painted.some(a => a.look === 'censer')).toBe(false);
      expect(painted.some(a => a.look === cathedral && a.shape === 'circle')).toBe(true);
    }
  }
  expect(paid).toEqual([[34, 'mutation_holy', .25], [34, 'censer', .15]]);
  expect(damage).toEqual([[35, 12], [49, 6]]);
});
