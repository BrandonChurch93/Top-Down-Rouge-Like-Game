import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { vulnerableLA2 } from '../../../src/world/bodies/vulnerable-la2';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, own, rideTo, tick, ticks, until } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it('holds the won graft down, lifts before the real close and yields on the closing tick', () => {
  const f = bossFixture({ level: 'LA2.10' });
  const boss = enter(f, 1);
  until(f, () => own(f).phase === 'recovery' && own(f).attack === 'quake' &&
    own(f).until === f.state.clock.tick+1, 'end of Quake');
  const { x, y } = f.state.boss!.ring!;
  boss.pos = { x: x-4*boss.radius, y };
  boss.prev = { ...boss.pos };
  rideTo(f, { x, y });
  tick(f);
  rideTo(f, { x: x+f.data.number('sentinel.graft.reach_L')+2*f.data.number('rider_body_radius_L'), y });
  tick(f);
  rideTo(f, { x, y });
  tick(f);
  until(f, () => own(f).phase === 'earned', 'Crossed Graft');
  const model = new SceneModel();
  const read = () => {
    model.tick(f.state, []);
    return { ...model.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === boss.id)! };
  };
  const start = read(), end = f.state.boss!.openUntil;
  expect(start.until).toBe(end);
  const pose = (row: WorldItem, now = f.state.clock.tick, w = 1) => vulnerableLA2(row, recorder(0, now).sink,
    (row.picture === 2 ? 'field-la2-dread/' : 'field-la2/')+row.look+'_open', 0, 0, w, 1, 0);
  const initial = pose(start)!;
  ticks(f, Math.floor((end-f.state.clock.tick)/2));
  const middle = read(), now = f.state.clock.tick;
  expect(pose(middle)!.dy).toBeGreaterThan(initial.dy);
  for (const flag of [FLAG.stunned, FLAG.reduceMotion, FLAG.untargetable])
    expect(pose({ ...middle, flags: middle.flags | flag })).toBeUndefined();
  expect(pose({ ...middle, deadAt: now })).toBeUndefined();
  expect(pose({ ...middle, flags: middle.flags & ~FLAG.open })).toBeUndefined();
  expect(pose({ ...middle, look: 'enemy_la2_hollowmoon_owl' })).toBeUndefined();
  for (const picture of [1, 2]) {
    const profiles = new Set<number>();
    for (const name of ['hollow_sentinel', 'briar_huntmistress', 'rotcap_sporemother', 'wolfmother_thane', 'reliquary_hart']) {
      const row = { ...middle, picture, look: 'enemy_la2_'+name };
      const held = pose(row)!;
      profiles.add(held.dx);
      expect(bendWeight(held, -.05)).toBe(0);
      expect(pose(row, now, -1)!.dx).toBeCloseTo(-held.dx);
      expect(pose(row, end-1)!.dy).toBeLessThan(held.dy);
      expect(pose(row, end)).toBeUndefined();
    }
    expect(profiles.size).toBe(5);
  }
  ticks(f, end-now-1);
  expect(pose(read())!.dy).toBeLessThan(initial.dy);
  tick(f);
  expect(pose(read())).toBeUndefined();
});
