import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { buildModules } from '../../../src/sim/index';
import { makeFixture, STEER_GRID } from '../../../src/sim/contract/index';
import { installEffects } from '../../../src/world/effects/index';
import { register, frameInfo, ANY } from '../../../src/world/index';
import { hold } from '../../../src/world/sheets/pack';

it('finishes a half-spent Bulwark recharge at Hourglass speed and spends it once on the next hit', () => {
  const { state, ctx, modules: { cards, weapons, rider } } = makeFixture({ modules: buildModules() });
  const model = new SceneModel();
  const item = 'iron_bulwark';
  state.build.weapons = [{ item, rank: 1, form: 'base', since: 0, own: {} }];
  weapons.rebuild(state, ctx);
  hold(JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')));
  installEffects({ frameInfo, ANY, paint: (_, k, l, f, p) => register(k, l, f, p) });
  rider.steer(state, ctx, { type: 'steer', tick: state.run.gateTick, x: STEER_GRID, y: 0 });
  const hp = state.rider.hp;
  const ready: number[] = [];
  // Spend at 2, pick at 242: four seconds left at 1.06x, rounded up to 227 ticks.
  const due = 242 + ctx.ticks(4 / 1.06);
  for (let t = 1; t <= due + 6; t++) {
    state.clock.tick++;
    ctx.events.length = 0;
    rider.move(state, ctx);
    weapons.fire(state, ctx);
    if (t === 2 || t === due) {
      const hit = rider.hurt(state, ctx, { class: 'Hit', raw: 10, attack: 'strike', from: -1, contact: false });
      expect(hit.blocked).toBe(true);
      expect(state.rider.hp).toBe(hp);
    }
    if (t === 242) cards.grant(state, ctx, 'relic_hourglass');
    const beats = ctx.events.flatMap(e => e.type === 'weaponFired' && e.weapon === item ? [e.beat] : []);
    if (beats.includes('ready')) ready.push(t);
    if (t >= 2) expect(state.build.weapons[0]!.own['charges']).toBe(0);
    model.tick(state, ctx.events);
    if (t !== due && t !== due + 6) continue;
    const picture = model.list(state, 1);
    if (t === due) expect(beats).toEqual(['ready', 'block', 'fire']);
    const mark = picture.find(a => a.look === item && a.state === (t === due ? 'block' : 'live'))!;
    let painted = false;
    layItem(mark, { now: t,
      add(_kind, _x, _y, _w, _h, _r, _c, alpha) { if (alpha > 0) painted = true; },
      picture(_name, _x, _y, _w, _h, _r, _c, alpha) { if (alpha > 0) painted = true; },
    });
    expect(painted).toBe(true);
  }
  expect(ready).toEqual([due]);
});
