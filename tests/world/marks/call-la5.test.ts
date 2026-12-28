import { expect, it } from 'vitest';
import { callLA5 } from '../../../src/world/marks/call-la5';
import { recorder, sidesOf } from './raster';

it('pulls Drift Summon snow inward over the opening crust without touching the neutral rim', () => {
  const x = -1, y = 2, r = .35;
  const frames = [0, .5, 1].map(t => {
    const { sink, parts } = recorder();
    callLA5(sink, x, y, r, t);
    let snow = 0, crack = 0;
    for (const part of parts) {
      if (part.shape === 'sector') {
        snow = Math.max(snow, Math.hypot(part.x - x, part.y - y) + Math.max(part.sx, part.sy));
      } else {
        for (const s of sidesOf(part).sides) crack = Math.max(crack, Math.hypot(s.ax - x, s.ay - y));
      }
    }
    expect(Math.max(snow, crack)).toBeLessThan(.85 * r);
    return { snow, crack };
  });
  expect(frames[0]!.snow).toBeGreaterThan(frames[1]!.snow);
  expect(frames[1]!.snow).toBeGreaterThan(frames[2]!.snow);
  expect(frames[2]!.snow).toBeGreaterThan(0);
  expect(frames[1]!.crack).toBeGreaterThan(frames[0]!.crack);
  expect(frames[2]!.crack).toBeGreaterThan(frames[1]!.crack);
});
