import { expect, it } from 'vitest';
import { eliteAttackNumber, landRuleAttackNumber } from '../../../src/data';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId } from '../../../src/sim/enemies';
import { slowShare } from '../../../src/sim/rider/words';
import { warning } from '../../../src/world/marks/paint';
import { made } from '../../sim/weapons/made_loop';
import { recorder } from './raster';

it('unhooks the Alpha’s final snag under the moving rider when the slow ends', () => {
  const { sim, modules } = made('LA2.1', null);
  const { state, ctx } = sim;
  const model = new SceneModel();
  const range = eliteAttackNumber('Triple Briar Lunge, Alpha Dire Wolf', 'range_L');
  const wolf = modules.enemies.spawn(state, ctx, { body: bodyId(ctx.data, 'LA2', 'Alpha Dire Wolf'),
    form: 'namedElite', pos: { x: state.rider.pos.x + range, y: state.rider.pos.y }, hpMult: 1, hp: null, slot: -1 });
  function step(x = 0, y = 0) {
    model.tick(state, sim.step([{ type: 'steer', x, y }]).events);
  }
  const patch = () => state.hazards.find(h => h.ownerId === wolf.id && h.effect === 'slow');
  for (let i = 0; i < ctx.ticks(10) && !patch(); i++) step();
  const h = patch()!;
  expect(h?.phase).toBe('tell');
  if (h.shape.kind !== 'circle') throw new Error('Missing snag disk');
  const row = () => model.list(state, 0).find(r => r.kind === 'warning' && r.id === h.id);
  expect(row()?.look).toBe('neutral');
  const cross = ctx.ticks(Math.abs(h.shape.x - state.rider.pos.x) / state.build.derived.mountSpeed);
  while (state.clock.tick < h.endAt - cross) step();
  const run = () => step(-1000);
  while (state.clock.tick < h.endAt - 1) run();
  const paint = () => {
    const rec = recorder(.01, state.clock.tick);
    warning(row()!, rec.sink);
    return rec.parts;
  };
  expect(slowShare(state.hazards, state.rider.pos)).toBe(ctx.data.number('BriarSpeedShare'));
  expect(paint().some(p => p.shape === 'tri')).toBe(true);
  const before = state.rider.pos.x;
  run();
  expect(state.rider.pos.x).toBeLessThan(before);
  expect(Math.abs(state.rider.pos.x - h.shape.x)).toBeLessThan(h.shape.r);
  expect(slowShare(state.hazards, state.rider.pos)).toBe(1);
  const fade = ctx.ticks(landRuleAttackNumber('Briar Snags, LA2 Swarmer, Skirmisher and Splitter', 'recovery_s'));
  expect(row()?.keptUntil).toBe(h.endAt + fade);
  const released = paint();
  expect(released.some(p => p.shape === 'diamond')).toBe(true);
  expect(released.some(p => p.shape === 'tri')).toBe(false);
  for (let i = 0; i < fade; i++) run();
  expect(row()).toBeUndefined();
});
