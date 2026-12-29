import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { makeFixture } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { buildModules } from '../../../src/sim/index';
import { register, unregister } from '../../../src/world/index';
import { weaponLines } from '../../../src/world/effects/index';
import { data, level } from '../../sim/integration/bed';

it('lands Doom Bell vertically, then sparks along the arc from the moving first victim', () => {
  const { state, ctx, modules: { weapons, enemies } } = makeFixture({ modules: buildModules() });
  const bell = 'thunder_bell';
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  register('shape', bell, 'evolved', weaponLines(key => frames[key]).find(l => l.look === bell)!.painter);
  onTestFinished(() => unregister('shape', bell, 'evolved'));
  state.build.weapons = [{ item: bell, rank: settingNumber('rank_cap'), form: 'evolved', since: 0, own: {} }];
  weapons.rebuild(state, ctx);
  const spawn = (y: number) => enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', pos: { x: 3, y },
    hpMult: 1, hp: 500, slot: -1,
  });
  const first = spawn(0), second = spawn(-1.5);
  const scene = new SceneModel();
  const step = () => {
    state.clock.tick++;
    weapons.fire(state, ctx);
    const events = ctx.takeEvents();
    scene.tick(state, events);
    return events;
  };
  for (let i = 0; i < ctx.ticks(1) && first.hp === 500; i++) step();
  const atSecond = () => scene.list(state, 1).filter(r => r.x === second.pos.x && r.y === second.pos.y);
  expect(atSecond().find(r => r.kind === 'spark')?.angle).toBeCloseTo(Math.PI / 2);
  first.pos.x += .5;
  for (let i = 0; i < ctx.ticks(1); i++) {
    if (step().some(e => e.type === 'weaponFired' && e.beat === 'jump')) break;
  }
  const impacts = atSecond();
  expect(impacts.find(r => r.kind === 'shape' && r.state === 'jump')?.from).toEqual(first.pos);
  const direction = Math.atan2(second.pos.y - first.pos.y, second.pos.x - first.pos.x);
  expect(impacts.some(r => r.kind === 'spark' && Math.abs(r.angle - direction) < 1e-6)).toBe(true);
});
