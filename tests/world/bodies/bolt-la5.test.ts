import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId } from '../../../src/sim/enemies/index';
import { boltBendLA5 } from '../../../src/world/bodies/bolt-la5';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it.each(['regular', 'event', 'helper'] as const)('%s Rime throw keeps the fingers planted and settles after recoil', form => {
  const bed = makeBed(1, undefined, 'LA5.6'), scene = new SceneModel();
  const { state, data } = bed;
  const unit = bed.put(bodyId(data, 'LA5', 'Rime Javelineer'), form,
    { x: state.rider.pos.x - 3.5, y: state.rider.pos.y });
  const step = () => bed.step(1, () => scene.tick(state, bed.events.splice(0)));
  for (let i = 0; i < 200 && unit.act?.state !== 'strike'; i++) step();
  const body = () => scene.list(state, 0).find(i => i.kind === 'enemy' && i.id === unit.id)!;
  const shot = body();
  expect(shot.state).toBe('strike');
  const base = (form === 'regular' ? 'field-la5-tough/' : 'field-la5/') + shot.look;
  function pose(item: typeof shot, tick: number, face = 1, flags = 0) {
    const key = item.state === 'strike' || tick - item.stateSince! < 6 ? base + '_strike' : base;
    return boltBendLA5({ ...item, flags }, recorder(0, tick).sink, key, 0, 0, face*192, 192, 0);
  }
  const start = shot.stateSince!, last = shot.until! - 1;
  expect(pose(shot, start)!.dx).toBeGreaterThan(0);
  expect(pose(shot, last)!.dx).toBeLessThan(0);
  expect(pose(shot, last, -1)!.dx).toBeCloseTo(-pose(shot, last)!.dx);
  expect(pose(shot, last)!.from).toBeGreaterThanOrEqual(78 - 192);
  expect(pose(shot, start, 1, FLAG.reduceMotion)).toBeUndefined();
  expect(pose(shot, start, 1, FLAG.stunned)).toBeUndefined();
  expect(pose({ ...shot, until: shot.until! + 10 }, last + 10)).toEqual(pose(shot, last));
  while (state.clock.tick <= last) step();
  const back = body();
  expect(back.state).toBe('recover');
  const third = Math.floor((back.until! - back.stateSince!)/3);
  expect(pose(back, back.stateSince! + third)!.dy).toBeGreaterThan(0);
  expect(Math.abs(pose(back, back.until! - 1)!.dx)).toBeLessThan(1);
  expect(pose(back, back.until!)).toBeUndefined();
});
