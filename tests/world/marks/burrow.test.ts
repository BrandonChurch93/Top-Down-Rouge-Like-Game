import { expect, it } from 'vitest';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import { sandPlungeCollapse, SAND_PLUNGE_COLLAPSE } from '../../../src/sim/boss/runner-la4';
import { burrow } from '../../../src/world/burrow';
import { at, rideTo, roleFixture, until } from '../../sim/boss/role-helpers';
import { inPart, item, recorder } from './raster';

it('keeps an open, rimless spiral inside the live neutral dig circle, reaching its edge throughout', () => {
  const sign = sandPlungeCollapse();
  const f = roleFixture(frame => runner(frame, [sign]), 'Runner', false, sign.land);
  f.answer = () => true;
  const bag = runnerOwn(f.fight);
  until(f, () => {
    rideTo(f, at(f.body.pos, bag.head + Math.PI, f.kit.gore.withinL / 2));
    return bag.attack === SAND_PLUNGE_COLLAPSE;
  }, 'the Strider digs');
  const s = bag.inter?.neutral[0];
  if (s?.kind !== 'circle') throw new Error('no dig circle');
  const draw = (t: number, flags = 0) => {
    const { sink, parts } = recorder();
    burrow(item('warning', { look: 'burrow', x: s.x, y: s.y, size: s.r, t, flags }), sink);
    return parts;
  };
  for (const t of [0, 0.5, 0.99]) {
    const parts = draw(t);
    expect(parts.some(p => inPart(p, s.x, s.y))).toBe(false);
    // Sample the rotated silhouette rather than just the sand grains' centres.
    const distances = parts.flatMap(p => {
      expect(p.shape).toBe('disc');
      return Array.from({ length: 48 }, (_, j) => {
        const a = j * Math.PI / 24;
        const u = p.sx * Math.cos(a), v = p.sy * Math.sin(a);
        return Math.hypot(p.x - s.x + u * Math.cos(p.rot) - v * Math.sin(p.rot),
          p.y - s.y + u * Math.sin(p.rot) + v * Math.cos(p.rot));
      });
    });
    expect(Math.max(...distances)).toBeCloseTo(s.r, 4);
  }
  expect(draw(0)).not.toEqual(draw(0.5));
  expect(draw(0, 4096)).toEqual(draw(0.5, 4096));
}, 15000);
