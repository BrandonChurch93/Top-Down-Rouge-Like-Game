import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { RALLY_LOOK, rallyAura } from '../../../src/world/effects/banner';
import { ANY, register, unregister } from '../../../src/world/index';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('links a Huskarl only on the mallet strike and loses the ice rune when the Runecarver falls', () => {
  const bed = makeBed(0, VIEW_OF_ONE, 'LA5.4');
  const { state, ctx } = bed;
  const { x, y } = state.rider.pos;
  const carver = bed.put(bodyId(bed.data, 'LA5', 'Runecarver'), 'regular', { x: x + 3, y });
  const guard = bed.put(bodyId(bed.data, 'LA5', 'Icebound Huskarl'), 'regular', { x: x + 3, y: y + 1 });
  const scene = new SceneModel(), paint = rallyAura();
  register('warning', RALLY_LOOK, ANY, paint);
  onTestFinished(() => unregister('warning', RALLY_LOOK, ANY));
  const rings = () => {
    scene.tick(state, []);
    return scene.list(state, 1).filter(i => i.kind === 'warning' && i.look === RALLY_LOOK && i.card === carver.body);
  };
  for (let i = 0; !carver.act && i < ctx.ticks(4); i++) bed.step();
  expect(carver.act?.state).toBe('tell');
  expect(rings()).toHaveLength(0);
  bed.step(carver.act!.until - state.clock.tick);
  expect(carver.act?.state).toBe('strike');
  const linked = rings();
  expect(linked).toHaveLength(1);
  expect(linked[0]).toMatchObject({ id: guard.id, x: guard.pos.x, y: guard.pos.y, until: guard.rallyUntil });
  const { sink, parts } = recorder(.01, state.clock.tick);
  paint(linked[0]!, sink);
  expect(parts.filter(p => p.shape === 'sector' && p.colour === 0x75e3ff)).toHaveLength(6);
  enemies.kill(state, ctx, carver.id, null);
  expect(guard.rallyUntil).toBeUndefined();
  expect(rings()).toHaveLength(0);
});
