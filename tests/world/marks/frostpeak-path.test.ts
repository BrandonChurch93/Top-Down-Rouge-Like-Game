import { expect, it } from 'vitest';
import { enemyCardNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { inMark, shotClearL } from '../../../src/scenes/level/in-mark';
import { layItem } from '../../../src/scenes/level/table';
import { bodyDef, bodyId } from '../../../src/sim/enemies/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { installEffects } from '../../../src/world/effects/index';
import { ANY, register, unregister } from '../../../src/world/index';
import { SHATTER_CARD } from '../../../src/world/marks/shatter-shards';
import { recorder } from '../../scenes/level/run';

it('lets the rider exit the Snow Stalker fan diagonally and melts harmless ice at each actual stop', () => {
  const sim = createSim({ ...firstRideStart(), firstRun: false, level: 'LA5.1' }, 1, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const body = bodyId(ctx.data, 'LA5', 'Snow Stalker');
  const card = bodyDef(ctx.data, body, 'regular').cards[0]!;
  const pos = { x: state.rider.pos.x + (card.minL + card.rangeL) / 2, y: state.rider.pos.y };
  modules.enemies.spawn(state, ctx, { body, form: 'regular', pos, hpMult: 1, hp: null, slot: -1 });
  const scene = new SceneModel();
  const step = (ride = false) => scene.tick(state, sim.step([{ type: 'steer', x: ride ? -760 : 0, y: ride ? -650 : 0 }]).events);
  const rays = () => state.hazards.filter(h => h.card === SHATTER_CARD && h.mark?.kind === 'boltLine');
  for (let i = 0; i < 300 && !rays().length; i++) step();
  expect(rays()).toHaveLength(3);
  const { liveAt, endAt } = rays()[0]!;
  const list = () => scene.list(state, 1);
  const dust = () => list().filter(i => i.kind === 'ring' && i.look === 'shardDust');
  const shots = () => list().filter(i => i.kind === 'shot' && i.card === SHATTER_CARD);
  expect(rays().every(h => h.phase === 'tell')).toBe(true);
  const hp = state.rider.hp;
  for (let i = state.clock.tick; i < liveAt; i++) step(true);
  expect(shots()).toHaveLength(3);
  // At launch the shards still hug the snow. Frost Horn must not fade
  // above the warned lanes until a rising disk actually reaches there.
  const highest = () => shots().reduce((a, b) => a.y < b.y ? a : b);
  const above = () => {
    const { x, y } = highest();
    return inMark(list(), x, y - shotClearL() * 1.6);
  };
  expect(above()).toBe(false);
  for (let i = liveAt; i < endAt - 1; i++) step();
  const stops = shots().map(i => [i.x, i.y]);
  expect(above()).toBe(true);
  expect(stops).toHaveLength(3);
  expect(dust()).toHaveLength(0);
  step();
  scene.tick(state, []);
  expect(shots()).toHaveLength(0);
  expect(rays()).toHaveLength(0);
  expect(dust().map(i => [i.x, i.y])).toEqual(stops);
  const life = ctx.ticks(enemyCardNumber(SHATTER_CARD, 'Recovery', 'time_s'));
  try {
    installEffects({ ANY, frameInfo: () => null, paint(_pack, kind, look, form, painter) {
      if (look === 'shardDust') register(kind, look, form, painter);
    } });
    const alpha = () => {
      const { parts, sink } = recorder();
      layItem(dust()[0]!, sink);
      expect(parts.length).toBeGreaterThan(0);
      return Math.max(...parts.map(p => p.alpha));
    };
    const bright = alpha();
    expect(bright).toBeGreaterThan(0);
    for (let i = 1; i < life; i++) step();
    expect(alpha()).toBeLessThan(bright);
    step();
    expect(dust()).toHaveLength(0);
    expect(state.rider.hp).toBe(hp);
  } finally {
    unregister('ring', 'shardDust', ANY);
  }
});
