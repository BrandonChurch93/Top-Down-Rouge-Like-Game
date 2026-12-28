import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { asWorldItem } from '../../../src/scenes/level/kinds';
import { enemies } from '../../../src/sim/enemies/index';
import { ANY, register, unregister } from '../../../src/world/index';
import { pennantFacts } from '../../../src/world/effects/index';
import { RALLIED_LOOK, rallyPennant } from '../../../src/world/effects/status';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('puts the Cadence star only on linked statues and drops it when the Caller falls', () => {
  const bed = makeBed(undefined, VIEW_OF_ONE, 'LA8.2');
  const { state } = bed;
  const caller = bed.put('enemy_la8_chime_caller', 'namedElite', { x: 4, y: 0 });
  const near = bed.put('enemy_la8_marble_acolyte', 'regular', { x: 4, y: 1 });
  const far = bed.put('enemy_la8_marble_acolyte', 'regular', { x: -4, y: 1 });
  for (let i = 0; i < 300 && !near.rallyUntil; i++) bed.step();
  expect(caller.act?.card).toBe('Harmonic Cadence, Chime Caller');
  expect(near.rallyUntil).toBeGreaterThan(state.clock.tick);
  expect(far.rallyUntil).toBeUndefined();
  const scene = new SceneModel();
  const paint = rallyPennant(pennantFacts());
  register('status', RALLIED_LOOK, ANY, paint);
  try {
    const marks = () => scene.list(state, 1).filter(i => i.kind === 'status' && i.look === RALLIED_LOOK);
    const linked = marks();
    expect(linked.map(m => m.id)).toEqual([near.id]);
    const item = asWorldItem(linked[0]!);
    const { sink, parts } = recorder(.01, state.clock.tick);
    paint(item, sink);
    expect(parts.some(p => p.shape === 'diamond' && p.colour === 0xffc05d && p.y < near.pos.y)).toBe(true);
    const plain = recorder(.01, state.clock.tick);
    paint({ ...item, card: undefined }, plain.sink);
    expect(plain.parts.some(p => p.shape === 'diamond')).toBe(false);
    enemies.kill(state, bed.ctx, caller.id, null);
    expect(marks()).toHaveLength(0);
  } finally {
    unregister('status', RALLIED_LOOK, ANY);
  }
});
