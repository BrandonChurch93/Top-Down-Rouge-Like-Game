import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { weaponLines } from '../../../src/world/effects';
import { recorder } from './run';

it('lights the Sunderlance burst-only hit while both Lance sheets load', () => {
  const item = 'knight_lance', start = firstRideStart(), recipe = factsOf(item)!;
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: item } },
    20261204, 'computer', buildModules());
  const { state, ctx, modules, data } = sim;
  for (let i = 1; i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, item);
  modules.cards.grant(state, ctx, recipe.relic);
  modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.into === recipe.evolvedId)!);
  const scene = new SceneModel();
  const { frames, sheets } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  let ready = false, victim = -1;
  const paint = weaponLines(key => {
    const f = frames[key];
    return f && (ready || !sheets[f.sheet].group) ? f : null;
  }).find(l => l.look === item)!.painter;
  for (let i = 0; i < ctx.ticks(4); i++) {
    const { events } = sim.step([{ type: 'steer', x: 1000, y: 0 }, { type: 'face', side: 1, x: 1000, y: 0 }]);
    scene.tick(state, events);
    if (events.some(e => e.type === 'weaponFired' && e.weapon === item && e.beat === 'couchedThrust')) {
      const lane = state.shapes.find(s => s.weapon === item && s.phase === 'tell')!.shape;
      if (lane.kind !== 'capsule') throw Error('Missing couch lane');
      const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
        pos: { x: lane.x1, y: lane.y1 + .95 }, hpMult: 1, hp: 500, slot: -1 });
      foe.spawnTick = foe.onScreenTick = -100;
      foe.stunUntil = state.clock.tick + ctx.ticks(1);
      expect(lane.r + foe.hurtRadius).toBeLessThan(.95);
      victim = foe.id;
    }
    const burst = state.shapes.find(s => s.weapon === item && s.shape.kind === 'circle');
    if (!burst || burst.shape.kind !== 'circle') continue;
    expect(events.filter(e => e.type === 'enemyHit' && e.id === victim && e.weapon === item)).toHaveLength(1);
    const row = scene.list(state, 1).find(q => q.kind === 'shape' && q.id === burst.id)!;
    const draw = (brightnessPct: number) => {
      const rec = recorder();
      paint(row, { ...rec.sink, now: state.clock.tick, flashing: 'off', brightnessPct });
      return rec.pictures;
    };
    const { x, y, r } = burst.shape;
    const light = draw(100);
    expect(light).toMatchObject([{ frame: 'fx-rings/burst', x, y, sx: 2 * r, sy: 2 * r, add: false }]);
    expect(light[0]!.alpha).toBeGreaterThan(0);
    expect(draw(50)[0]!.alpha).toBeCloseTo(light[0]!.alpha / 2);
    expect(draw(0)).toHaveLength(0);
    ready = true;
    expect(draw(100)).toMatchObject([{ frame: 'fx-sunder/burst', x, y, alpha: light[0]!.alpha }]);
    return;
  }
  throw Error('No Sunderlance burst');
});
