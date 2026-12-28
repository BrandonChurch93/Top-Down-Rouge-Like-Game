import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { entryBendLA2 } from '../../../src/world/bodies/entry-la2';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, ticks } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it.each([
  ['LA2.2', 1, 'hollow_sentinel'], ['LA2.1', 1, 'briar_huntmistress'],
  ['LA2.3', 2, 'rotcap_sporemother'], ['LA2.7', 2, 'hollowmoon_owl'],
  ['LA2.8', 2, 'wolfmother_thane'], ['LA2.7', 1, 'reliquary_hart'],
] as const)('%s: %s enters once on the ring clock (%s)', (level, fight, name) => {
  const f = bossFixture({ level });
  const boss = enter(f, fight);
  const model = new SceneModel();
  function read(scene = model) {
    scene.tick(f.state, []);
    return { ...scene.list(f.state, 0).find(row => row.kind === 'enemy' && row.id === boss.id)! };
  }
  const first = read();
  expect(first.look).toBe('enemy_la2_'+name);
  expect(first.state).toBe('entry');
  const key = (first.picture === 2 ? 'field-la2-dread/' : 'field-la2/') + first.look;
  function pose(row = first, now = f.state.clock.tick) {
    return entryBendLA2(row, recorder(0, now).sink, key, 0, 0, 1, 1, 0);
  }
  const start = pose()!;
  expect(bendWeight(start, -.05)).toBe(0);
  expect(pose({ ...first, flags: first.flags | FLAG.reduceMotion })).toBeUndefined();
  expect(pose({ ...first, flags: first.flags | FLAG.stunned })).toBeUndefined();
  ticks(f, Math.floor((first.until!-f.state.clock.tick)/2));
  const mid = pose(read())!;
  expect(mid).not.toEqual(start);
  expect(pose(read(new SceneModel()))).toEqual(mid);
  if (name === 'hollowmoon_owl') expect(start.dy).toBeLessThan(mid.dy);
  ticks(f, first.until!-f.state.clock.tick);
  expect(pose(first)).toBeUndefined();
  expect(pose(read())).toBeUndefined();
});
