import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bendWeight } from '../../../src/scenes/level/bend';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { shellSnapBend } from '../../../src/world/bodies/shell-snap';
import { FLAG } from '../../../src/world/sheets/words';
import { recorder } from '../../scenes/level/run';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';

it('unmarked Shell Snap loads, closes on the locked side and settles without moving the roots', () => {
  const bed = makeBed(1, VIEW_OF_ONE, 'LA2.3');
  const { state, ctx } = bed;
  const pod = bed.put(bodyId(ctx.data, 'LA2', 'Bramble Pod'), 'regular', { x: state.rider.pos.x + 0.69, y: state.rider.pos.y });
  const scene = new SceneModel();
  const key = 'field-la2/' + pod.body;
  const at = () => {
    scene.tick(state, bed.events.splice(0));
    return scene.list(state, 0).find(o => o.kind === 'enemy' && o.id === pod.id)!;
  };
  const pose = (suffix: string, rot: number, flags = 0) => {
    const item = at();
    return shellSnapBend({ ...item, flags: item.flags | flags }, { ...recorder().sink, now: state.clock.tick },
      key + suffix, item.x, item.y, -1, 1, rot);
  };
  for (let i = 0; i < 300 && !pod.act; i++) bed.step();
  expect(pod.act?.state).toBe('tell');
  expect(state.hazards.some(h => h.ownerId === pod.id && h.phase === 'tell')).toBe(false);
  bed.step(pod.act!.until - state.clock.tick - 1);
  const load = pose('_tell', 0.16)!;
  expect(load.dx - load.to * Math.sin(0.16)).toBeGreaterThan(0);
  expect(bendWeight(load, 0)).toBe(0);
  expect(pose('_tell', 0, FLAG.reduceMotion)).toBeUndefined();
  state.rider.pos.x = pod.pos.x + 2;
  bed.step();
  expect(pod.act?.state).toBe('strike');
  const bite = pose('_strike', -0.24)!;
  expect(bite.dx - bite.to * Math.sin(-0.24)).toBeLessThan(0);
  expect(bendWeight(bite, 0)).toBe(0);
  bed.step(pod.act!.until - state.clock.tick);
  expect(pod.act?.state).toBe('recover');
  const droop = pose('_strike', 0)!;
  bed.step(pod.act!.until - state.clock.tick - 1);
  const settled = pose('', 0)!;
  expect(Math.abs(settled.dx)).toBeLessThan(Math.abs(droop.dx));
  expect(settled.dy).toBeLessThan(droop.dy);
  bed.step();
  expect(pose('', 0)).toBeUndefined();
});
