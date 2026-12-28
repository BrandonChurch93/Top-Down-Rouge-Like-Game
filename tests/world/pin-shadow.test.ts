import { expect, it } from 'vitest';
import { runner, runnerOwn } from '../../src/sim/boss/runner';
import { pinTheShadow, shadowOf, shadowOwn } from '../../src/sim/boss/runner-la7';
import { pinShadow, pinShadowOf } from '../../src/world/pin-shadow';
import { at, rideTo, tick } from '../sim/boss/role-helpers';
import { landFixture } from '../sim/boss/signs-b-helpers';
import { item, recorder } from './marks/raster';

it.each([false, true])('the painted head pins the actual LA7 Runner and vanishes at release (Dread: %s)', strong => {
  const f = landFixture(frame => runner(frame, [pinTheShadow()]), 7, 'Runner', strong);
  const read = () => pinShadowOf(f.state, f.fight);
  expect(read()).toBeNull();
  const close = f.body.radius + f.data.number('rider_body_radius_L');
  const follow = () => {
    rideTo(f, at(f.body.pos, runnerOwn(f.fight).head + Math.PI, close));
    tick(f);
  };
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && !shadowOwn(f.fight).stretch; i++) follow();
  for (let i = 0; i < 3; i++) {
    const actual = shadowOf(f.ctx, f.fight, f.body)!;
    const row = read()!;
    expect({ x: row.x, y: row.y }).toEqual(actual.head);
    expect(row.size).toBeCloseTo(Math.hypot(actual.head.x - actual.end.x, actual.head.y - actual.end.y));
    const { sink, parts } = recorder();
    pinShadow(item('warning', row), sink);
    const head = parts.find(p => p.shape === 'disc' && p.sx === row.size)!;
    expect([head.x, head.y]).toEqual([actual.head.x, actual.head.y]);
    expect(parts.filter(p => p.shape === 'tri' && p.sy > .5 * row.size)).toHaveLength(2);
    expect(parts.filter(p => p.shape === 'diamond')).toHaveLength(3);
    expect(parts.every(p => ['disc', 'tri', 'diamond'].includes(p.shape))).toBe(true);
    if (i < 2) follow();
    else {
      rideTo(f, { x: head.x, y: head.y });
      tick(f);
    }
  }
  expect(shadowOwn(f.fight).pinned).toBe(true);
  expect(f.fight.open).toBe(true);
  expect(read()).not.toBeNull();
  for (let i = 0; i < limit && f.fight.open; i++) tick(f);
  expect(read()).toBeNull();
});
