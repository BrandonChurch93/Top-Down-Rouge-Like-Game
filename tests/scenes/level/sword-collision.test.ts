import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { greatswordPainter } from '../../../src/world/effects/index';

it('locks the clustered cut through reversal, then paints the opposite sweep over the same ground', () => {
  const sim = createSim({ ...firstRideStart(), firstRun: false }, 20261202, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = greatswordPainter(k => frames[k]);
  const spawn = (x: number, y: number) => {
    const foe = ctx.modules.enemies.spawn(state, ctx, {
      body: 'enemy_la1_boar_raider', form: 'regular', pos: { x, y }, hp: 500, hpMult: 1, slot: -1,
    });
    foe.onScreenTick = foe.spawnTick = -100;
    foe.stunUntil = sim.data.stepHz;
    return foe.id;
  };
  const near = [spawn(1.4, -.55), spawn(.65, -1.4)];
  spawn(-1.4, .55);
  const step = (inputs: Parameters<typeof sim.step>[0] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const sector = () => state.shapes.find(s => s.weapon === 'greatsword')!;
  const stroke = () => {
    const cut = scene.list(state, 1).find(q => q.look === 'greatsword' && q.state === 'live' && q.endAt === undefined)!;
    const ink: number[] = [];
    paint(cut, { now: state.clock.tick, add() {}, picture(_key, _x, _y, _w, h) { ink.push(Math.sign(h)); } });
    return ink[0];
  };
  step([{ type: 'face', side: 1, x: 1000, y: 0 }]);
  const tell = sector();
  while (state.clock.tick < tell.until) step();
  const events = step([{ type: 'face', side: -1, x: -1000, y: 0 }]);
  expect(events.flatMap(e => e.type === 'enemyHit' ? [e.id] : [])).toEqual(near);
  const first = sector();
  expect(stroke()).toBe(1);
  step([{ type: 'freeze' }, { type: 'face', side: -1, x: 0, y: -1000 }]);
  expect(stroke()).toBe(1);
  step([{ type: 'thaw' }]);
  while (state.clock.tick <= first.until) step();
  const second = sector();
  expect(second.shape).toEqual(first.shape);
  while (state.clock.tick <= second.until) step();
  expect(stroke()).toBe(-1);
});
