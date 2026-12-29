import { expect, it } from 'vitest';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import { buckTheDowndraft, BUCK_THE_DOWNDRAFT, downdraftOwn } from '../../../src/sim/boss/skylord-la4';
import { rocApproach, rocDowndraft } from '../../../src/world/roc-downdraft';
import { at, rideTo, roleFixture, tick, until } from '../../sim/boss/role-helpers';
import { item, recorder } from './raster';

it('cuts off the wall-side gust and keeps the infield stall vane on a tangential pass', () => {
  const sign = buckTheDowndraft();
  const f = roleFixture(frame => skylord(frame, [sign]), 'Skylord', true, sign.land);
  const ring = f.fight.ring!;
  const limit = ring.r - f.data.number('rider_body_radius_L');
  const cone = { x: ring.x - limit + .7, y: ring.y + .26, dir: 1.46,
    halfAngle: Math.PI / 6, rOuter: f.data.number('greatroc.gust_len_L') };
  const { parts, sink } = recorder();
  rocDowndraft(item('warning', { look: 'roc-downdraft', x: cone.x, y: cone.y, size: cone.rOuter,
    angle: cone.dir, arc: cone.halfAngle, value: 1, t: .1, rocReach: rocApproach(f.state, ring, cone) }), sink);
  const arrows = parts.filter(p => p.colour === 0xfff4ce);
  expect(arrows.length).toBeGreaterThan(0);
  expect(arrows.every(p => p.x > cone.x)).toBe(true);
  for (const p of parts) {
    const x = p.x + p.sx * Math.cos(p.rot), y = p.y + p.sx * Math.sin(p.rot);
    expect(Math.hypot(x - ring.x, y - ring.y)).toBeLessThanOrEqual(limit);
  }
});

it.each([false, true])('streams along the locked Roc sector and points back to stall range after clearing the Cry (already outside: %s)', outside => {
  const sign = buckTheDowndraft();
  const f = roleFixture(frame => skylord(frame, [sign]), 'Skylord', false, sign.land);
  f.answer = () => true;
  const bag = skylordOwn(f.fight);
  until(f, () => bag.attack === 'call' && bag.phase === 'strike', 'the Cry starts');
  rideTo(f, at(f.body.pos, bag.aim, f.kit.call.radiusL + (outside ? .1 : -.1)));
  until(f, () => bag.attack === BUCK_THE_DOWNDRAFT, 'the Cry ends');
  const gust = downdraftOwn(f.fight);
  const cone = bag.inter?.neutral[0];
  if (cone?.kind !== 'sector') throw new Error('missing neutral downdraft');
  const draw = (t: number, flags = 0) => {
    const { sink, parts } = recorder();
    rocDowndraft(item('warning', { look: 'roc-downdraft', x: cone.x, y: cone.y, size: cone.rOuter,
      angle: cone.dir, arc: cone.halfAngle, value: gust.outside ? 1 : 0, t, flags }), sink);
    return parts;
  };
  expect(draw(0).some(p => p.colour === 0xfff4ce)).toBe(outside);
  rideTo(f, at(f.body.pos, gust.dir, f.kit.call.radiusL + 0.1));
  tick(f);
  expect(gust.outside).toBe(true);
  const close = f.data.number('greatroc.gust_close_L');
  const vanes = draw(0).filter(p => p.colour === 0xfff4ce);
  expect(vanes.length).toBeGreaterThan(0);
  for (const p of vanes) {
    const x = p.x - gust.x, y = p.y - gust.y;
    expect(Math.hypot(x + p.sx * Math.cos(p.rot), y + p.sx * Math.sin(p.rot))).toBeCloseTo(close);
  }
  for (const t of [0, 0.25, 0.5, 0.75, 0.99]) {
    const parts = draw(t);
    const offsets = parts.map(p => {
      const x = p.x - gust.x, y = p.y - gust.y;
      expect(Math.hypot(x, y)).toBeLessThanOrEqual(cone.rOuter);
      const a = Math.atan2(y, x) - gust.dir;
      return Math.atan2(Math.sin(a), Math.cos(a)) / cone.halfAngle;
    });
    expect(Math.max(...offsets)).toBeCloseTo(0.94);
    expect(Math.min(...offsets)).toBeCloseTo(-0.94);
  }
  expect(draw(0, 4096)).toEqual(draw(0.25, 4096));
  expect(draw(0)).not.toEqual(draw(0.25));
  rideTo(f, at(gust, gust.dir, close - 0.01));
  tick(f);
  expect(gust.bucked).toBe(true);
  expect(bag.inter?.neutral ?? []).toHaveLength(0);
}, 15000);
