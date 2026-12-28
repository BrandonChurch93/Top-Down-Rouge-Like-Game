import { expect, it } from 'vitest';
import { bombardier } from '../../src/sim/boss/bombardier';
import { boxInOwn, iceSpikeBoxIn } from '../../src/sim/boss/bombardier-la5';
import { frostBomb, frostCounter } from '../../src/world/frost-counter';
import { at, roleFixture } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';

it('glints only on the qualifying third impact and survives consumption of the box-in flag', () => {
  const sign = iceSpikeBoxIn();
  const f = roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', false, sign.land);
  const { state, ctx, fight, body, kit } = f;
  const paint = (now = state.clock.tick) => {
    const { parts, sink } = recorder(0, now);
    frostCounter(state, sink);
    return parts;
  };
  for (let nth = 0; nth < kit.lob.count; nth++) {
    expect(paint()).toEqual([]);
    const spot = at(body.pos, Math.PI + (nth - 1)*.8, f.data.number('mortarman.box_radius_L')*.9);
    sign.seams.burst!(state, ctx, fight, body, {
      ...spot, r: kit.lob.radiusL, attack: 'lob', nth, hit: false, self: false, fell: [],
    });
  }
  expect(sign.seams.staggers!(state, ctx, fight, body)).not.toBeNull();
  expect(boxInOwn(fight).boxed).toBe(false);
  const ring = paint();
  expect(ring.length).toBeGreaterThan(0);
  expect(ring.every(p => p.shape === 'tri' && Math.hypot(p.x-body.pos.x, p.y-body.pos.y) > body.radius*.9)).toBe(true);
  expect(paint(state.clock.tick + ctx.ticks(.12)).some(p => p.shape === 'box')).toBe(true);
  expect(paint(state.clock.tick + ctx.ticks(1))).toEqual([]);
});

it('uses the locked lob destination and the rolling front, not a stationary keg or an extra shadow', () => {
  const sign = iceSpikeBoxIn();
  const { state, kit } = roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', false, sign.land);
  const lob = item('burst', { look: 'keg_lob', x: 3, y: 2, x2: -1, y2: -2, t: 1, size: kit.lob.radiusL });
  const { sink, parts } = recorder();
  expect(frostBomb(state, { ...lob, form: 'shadow' }, sink)).toBe(false);
  expect(parts).toEqual([]);
  expect(frostBomb(state, lob, sink)).toBe(true);
  expect(parts[0]).toMatchObject({ x: lob.x, y: lob.y });
  parts.length = 0;
  expect(frostBomb(state, { ...lob, look: 'keg_roll', angle: Math.PI/2, size: .5 }, sink)).toBe(true);
  expect(parts[0]!.y + parts[0]!.sx).toBeCloseTo(lob.y);
  expect(parts[0]!.x).toBeCloseTo(lob.x);
  parts.length = 0;
  expect(frostBomb(state, { ...lob, look: 'keg_blast', t: .3 }, sink)).toBe(true);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
  const plain = roleFixture(frame => bombardier(frame, []), 'Bombardier');
  expect(frostBomb(plain.state, lob, sink)).toBe(false);
});
