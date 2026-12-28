import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { travelBendLA2 } from '../../../src/world/bodies/travel-la2';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, rideRound, tick } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it.each([
  ['LA2.10', 1, 'hollow_sentinel'], ['LA2.1', 1, 'briar_huntmistress'],
  ['LA2.3', 2, 'rotcap_sporemother'], ['LA2.8', 2, 'wolfmother_thane'],
  ['LA2.7', 1, 'reliquary_hart'],
] as const)('%s: %s moving %s keeps the planted foot and yields to the attack', (level, fight, name) => {
  const f = bossFixture({ level });
  const boss = enter(f, fight);
  const model = new SceneModel();
  const states = new Set<string>();
  for (let n = 0; n < f.data.stepHz * 30; n++) {
    if (name === 'wolfmother_thane') rideRound(f, 2, Math.PI/2);
    tick(f);
    const now = f.state.clock.tick;
    if (!Math.hypot(boss.vel.x, boss.vel.y)) continue;
    model.tick(f.state, []);
    const row = model.list(f.state, 0).find(item => item.kind === 'enemy' && item.id === boss.id);
    if (!row) continue;
    states.add([row.state, row.card, row.flags].join(':'));
    if (row.state !== 'rest' && row.state !== 'run') continue;
    expect(row.look).toBe('enemy_la2_'+name);
    const key = (row.picture === 2 ? 'field-la2-dread/' : 'field-la2/') + row.look;
    const pose = (item: WorldItem = row, time = now, w = 1) =>
      travelBendLA2(item, recorder(0, time).sink, key, 0, 0, w, 1, 0);
    const step = pose()!;
    expect(step, [...states].join(',')).toBeDefined();
    expect(bendWeight(step, -.05)).toBe(0);
    expect(bendWeight(step, -.9)).toBe(1);
    expect(pose(row, now+3)).not.toEqual(step);
    expect(pose(row, now, -1)!.dx).toBeCloseTo(-step.dx);
    expect(pose({ ...row, heldTicks: (row.heldTicks ?? 0)+3 }, now+3)).toEqual(step);
    expect(pose({ ...row, speed: 0 })).toBeUndefined();
    expect(pose({ ...row, state: 'tell' })).toBeUndefined();
    for (const flag of [FLAG.stunned, FLAG.reduceMotion, FLAG.open]) {
      expect(pose({ ...row, flags: row.flags | flag })).toBeUndefined();
    }
    return;
  }
  throw new Error('No free step: '+[...states].join(','));
});
