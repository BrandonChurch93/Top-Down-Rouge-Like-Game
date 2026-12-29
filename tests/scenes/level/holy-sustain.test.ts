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

it('keeps half a smoke interval on evolution and paints only paid heals through the moving crowd', () => {
  const { state, ctx, modules: { weapons, enemies, rider } } = makeFixture({ modules: buildModules() });
  const model = new SceneModel();
  state.build.weapons = [{ item: 'censer', rank: 5, form: 'base', since: 0, own: {} }];
  state.build.relics = [{ item: 'relic_trolls_heart', rank: 1, form: 'base', since: 0, own: {} }];
  weapons.rebuild(state, ctx);
  hold(JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')));
  installEffects({ frameInfo, ANY, paint: (_, k, l, f, p) => register(k, l, f, p) });
  state.rider.hp = 30;
  const spawn = (x: number, y: number, hp: number) => enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular',
    pos: { x: state.rider.pos.x + x, y: state.rider.pos.y + y }, hpMult: 1, hp, slot: -1,
  });
  rider.steer(state, ctx, { type: 'steer', tick: state.run.gateTick, x: STEER_GRID, y: 0 });
  const seen = new Set<number>(), burns: number[] = [], paid: number[][] = [];
  for (let t = 1; t <= 140; t++) {
    state.clock.tick++;
    ctx.events.length = 0;
    // Halfway from tick 1 to 49: half of the evolved 33 ticks rounds up to 17.
    if (t === 25) weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(x => x.kind === 'evolve')!);
    if ([1, 29, 65, 99].includes(t)) {
      spawn(.7, 1, 4);
      spawn(1, -.7, 4);
      spawn(1.2, .3, 50);
    }
    rider.move(state, ctx);
    enemies.move(state, ctx);
    const hp = state.rider.hp;
    weapons.fire(state, ctx);
    enemies.cleanUp(state, ctx);
    model.tick(state, ctx.events);
    const hits = ctx.events.filter(x => x.type === 'enemyHit').filter(x => x.weapon === 'censer');
    const heals = ctx.events.filter(x => x.type === 'riderHealed');
    const rings = model.list(state, 1).filter(a => a.look === 'heal' && !seen.has(a.id));
    if (hits.length) burns.push(t);
    expect(new Set(hits.map(h => h.id)).size).toBe(hits.length);
    expect(state.rider.hp - hp).toBeCloseTo(heals.reduce((sum, h) => sum + h.amount, 0));
    expect(rings.length).toBe(heals.length);
    for (const h of heals) {
      if (h.source !== 'censer') continue; // Halo has its own kill ledger.
      expect(ctx.events.some(x => x.type === 'enemyKilled' && hits.some(y => y.id === x.id))).toBe(true);
      paid.push([t, h.amount]);
    }
    for (const a of rings) {
      seen.add(a.id);
      let visible = false;
      layItem(a, { now: t, add() {}, picture(_name, _x, _y, _w, _h, _r, _c, alpha) {
        if (alpha > 0) visible = true;
      } });
      expect(visible).toBe(true);
    }
  }
  expect(burns).toEqual([1, 42, 75, 108]);
  expect(paid).toEqual([[42, .15], [108, .15]]);
});
