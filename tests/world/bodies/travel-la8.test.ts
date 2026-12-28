import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { travelBendLA8 } from '../../../src/world/bodies/travel-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, tick } from '../../sim/boss/helpers';
import { fightOf } from '../../sim/boss/role-helpers';
import { recorder } from '../marks/raster';

it.each(['Breaker', 'Marksman', 'Bombardier', 'Warlord', 'Runner'] as const)(
  'moves the Dawnreach %s standing cut only on a live travel step', role => {
    const { level, fight } = fightOf(role, false, 8);
    const f = bossFixture({ level });
    const e = enter(f, fight);
    const scene = new SceneModel();
    const key = 'field-la8/'+e.body;
    for (let i = 0; i < f.ctx.ticks(10); i++) {
      tick(f);
      scene.tick(f.state, []);
      const now = f.state.clock.tick;
      const body = scene.list(f.state, 1).find(o => o.kind === 'enemy' && o.id === e.id)!;
      const draw = (item = body, time = now, cut = key, width = 1) =>
        travelBendLA8(item, recorder(0, time).sink, cut, item.x, item.y, width, 1, 0);
      if (!body.speed || body.card || body.state === 'entry') {
        expect(draw()).toBeUndefined();
        continue;
      }
      const step = draw()!;
      expect(bendWeight(step, 0)).toBe(0);
      expect(draw(body, now + .5)).not.toEqual(step);
      const mirror = draw(body, now, 'field-la8-dread/'+e.body, -1)!;
      expect(mirror.dx).toBeCloseTo(-step.dx);
      expect(mirror.dy).toBe(step.dy);
      expect(draw({ ...body, heldTicks: 5 }, now + 5)).toEqual(step);
      expect(draw({ ...body, speed: 0 })).toBeUndefined();
      expect(draw({ ...body, state: 'windup' })).toBeUndefined();
      expect(draw(body, now, key+'_strike')).toBeUndefined();
      for (const flags of [FLAG.stunned, FLAG.reduceMotion, FLAG.open, FLAG.untargetable, FLAG.leaving]) {
        expect(draw({ ...body, flags })).toBeUndefined();
      }
      return;
    }
    throw new Error('No uncommitted travel for '+e.body);
  });

it('beats the Seraph’s upper wings in free flight but leaves its perch and attacks alone', () => {
  const { level, fight } = fightOf('Skylord', false, 8);
  const f = bossFixture({ level });
  const e = enter(f, fight);
  const scene = new SceneModel();
  const key = 'field-la8/'+e.body;
  const seen = new Set<string>();
  const drops: number[] = [];
  for (let i = 0; i < f.ctx.ticks(24); i++) {
    tick(f);
    scene.tick(f.state, []);
    const body = scene.list(f.state, 1).find(o => o.kind === 'enemy' && o.id === e.id)!;
    const now = f.state.clock.tick;
    const draw = (item = body, cut = key, width = 1) =>
      travelBendLA8(item, recorder(0, now).sink, cut, item.x, item.y, width, 1, 0);
    const state = body.state!;
    if (state === 'perch') {
      expect(body.flags & FLAG.open).toBeTruthy();
      seen.add(state);
    }
    if (state !== 'flight' && state !== 'rest' && state !== 'toMiddle') {
      expect(draw()).toBeUndefined();
      continue;
    }
    expect(body.pose).toBe('air');
    const wings = draw()!;
    if (state === 'flight') drops.push(wings.dy);
    if (seen.has(state)) continue;
    seen.add(state);
    expect(bendWeight(wings, -.6)).toBe(0);
    expect(bendWeight(wings, -.98)).toBe(1);
    expect(draw({ ...body, speed: 0 })).toEqual(wings);
    const dread = draw(body, 'field-la8-dread/'+e.body, -1)!;
    expect(dread.dx).toBeCloseTo(-wings.dx);
    expect(dread.dy).toBe(wings.dy);
    expect(draw({ ...body, pose: undefined })).toBeUndefined();
    expect(draw({ ...body, deadAt: now })).toBeUndefined();
    expect(draw({ ...body, flags: FLAG.stunned })).toBeUndefined();
    expect(draw({ ...body, flags: FLAG.reduceMotion })).toBeUndefined();
    expect(draw(body, key+'_open')).toBeUndefined();
    if (seen.size === 4) break;
  }
  expect(seen).toEqual(new Set(['flight', 'perch', 'rest', 'toMiddle']));
  expect(Math.min(...drops)).toBeLessThan(0);
  expect(Math.max(...drops)).toBeGreaterThan(0);
});
