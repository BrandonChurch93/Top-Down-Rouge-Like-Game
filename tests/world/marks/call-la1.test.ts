import { expect, it } from 'vitest';
import { callLA1 } from '../../../src/world/marks/call-la1';
import { recorder, inPart } from './raster';

it('Kennel Call rises from a low shadow without painting over the neutral spawn rim', () => {
  const x = -1.1, y = 2.5, r = .35;
  const heights = [0, .25, .5, .75, 1].map(t => {
    const { sink, parts } = recorder();
    callLA1(sink, x, y, r, t);
    expect(parts.some(p => p.alpha > 0 && inPart(p, x, y + .15 * r))).toBe(true);
    for (const p of parts) {
      const reach = p.shape === 'disc' ? Math.max(p.sx, p.sy) : Math.hypot(p.sx, p.sy) / 2;
      expect(Math.hypot(p.x - x, p.y - y) + reach).toBeLessThan(r);
    }
    return Math.max(...parts.map(p => y - p.y));
  });
  expect(heights[0]).toBeLessThan(heights[2]!);
  expect(heights[2]).toBeLessThan(heights[4]!);
});
