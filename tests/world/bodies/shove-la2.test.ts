import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId } from '../../../src/sim/enemies/index';
import { shoveBendLA2 } from '../../../src/world/bodies/shove-la2';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('braces through a held shove, punches on the original bearing and drops guard without sliding the feet', () => {
  const bed = makeBed();
  const { state } = bed;
  const { x, y } = state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA2', 'Barkskin Treant'), 'regular', { x: x+.85, y });
  for (let i = 0; i < 400 && e.act?.state !== 'tell'; i++) bed.step();
  expect(e.act?.card).toBe('Shield Shove, Heavy Shieldbearer');
  const model = new SceneModel();
  function pose(tough = false) {
    model.tick(state, []);
    const row = model.list(state, 0).find(i => i.kind === 'enemy' && i.id === e.id)!;
    const key = (tough ? 'field-la2-tough/' : 'field-la2/') + row.look + '_' + row.state;
    return shoveBendLA2(row, recorder(0, state.clock.tick).sink, key, 0, 0, -1.16, 1, 0);
  }
  bed.step(Math.floor((e.act!.until-state.clock.tick)/2));
  expect(pose()!.dx).toBeGreaterThan(0);
  expect(state.hazards.some(h => h.ownerId === e.id && h.mark)).toBe(false);
  e.stunUntil = state.clock.tick + 4;
  bed.step();
  expect(pose()).toBeUndefined();
  bed.step(4);
  state.rider.pos.y += 2;
  bed.step(e.act!.until-state.clock.tick);
  expect(e.act!.state).toBe('strike');
  bed.step(Math.floor((e.act!.until-state.clock.tick)*.65));
  const hit = pose(true)!;
  expect(hit.dx).toBeLessThan(-.15);
  expect(bendWeight(hit, -.15)).toBe(0);
  expect(bendWeight(hit, -.7)).toBe(1);
  bed.step(e.act!.until-state.clock.tick);
  expect(e.act!.state).toBe('recover');
  bed.step(Math.floor((e.act!.until-state.clock.tick)/3));
  expect(pose()!.dy).toBeGreaterThan(hit.dy);
  bed.step(e.act!.until-state.clock.tick);
  expect(pose()).toBeUndefined();
});
