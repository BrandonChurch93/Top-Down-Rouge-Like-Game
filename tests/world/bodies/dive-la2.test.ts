import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { sharedStatus } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { diveBendLA2 } from '../../../src/world/bodies/dive-la2';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

function dive(form: 'regular' | 'elite') {
  const bed = makeBed();
  const { state } = bed;
  const { x, y } = state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA2', 'Night Owlkin'), form, { x: x-2.2, y });
  for (let i = 0; i < 400 && e.act?.state !== 'tell'; i++) bed.step();
  const ring = state.hazards.find(h => h.ownerId === e.id && h.mark?.kind === 'dive')!;
  const model = new SceneModel();
  function pose(tough = false, flags = 0) {
    model.tick(state, []);
    const row = model.list(state, 0).find(i => i.kind === 'enemy' && i.id === e.id)!;
    const key = (tough ? 'field-la2-tough/' : 'field-la2/') + row.look + '_' + row.state;
    return diveBendLA2({ ...row, flags }, recorder(0, state.clock.tick).sink, key, 0, 0, row.facing*1.3, 1, 0);
  }
  return { bed, e, ring, pose };
}

it.each(['regular', 'elite'] as const)('brakes the %s owl above the mark until the real Dive lands', form => {
  const { bed, e, ring, pose } = dive(form);
  const high = pose()!, quiet = pose(true, FLAG.reduceMotion);
  bed.step(Math.floor((e.act!.until - bed.state.clock.tick)/3));
  expect(pose()!.dy).toBeLessThan(high.dy);
  expect(pose(true, FLAG.reduceMotion)).toEqual(quiet);
  bed.step(e.act!.until - bed.state.clock.tick);
  const start = pose(true)!;
  bed.step(ring.liveAt - bed.state.clock.tick - 1);
  const last = pose(true)!;
  expect(ring.phase).toBe('tell');
  expect(last.dy * bendWeight(last, 0)).toBeLessThan(0);
  expect(last.dy).toBeGreaterThan(start.dy);
  bed.step();
  const landed = pose()!;
  expect(ring.phase).toBe('live');
  expect(bendWeight(landed, 0)).toBe(0);
  expect(landed.dy).toBeGreaterThan(0);
  expect(pose(false, FLAG.stunned)).toBeUndefined();
});

it('abandons the swoop on a real root without replaying touchdown', () => {
  const { bed, e, pose, ring } = dive('regular');
  bed.step(e.act!.until - bed.state.clock.tick);
  sharedStatus(e).rootUntil = ring.liveAt + 1;
  bed.step();
  expect(e.act?.state).toBe('recover');
  expect(bendWeight(pose()!, 0)).toBe(0);
  expect(pose(true, FLAG.reduceMotion)).toBeUndefined();
  bed.step(e.act!.until - bed.state.clock.tick);
  expect(pose()).toBeUndefined();
});
