import { expect, it } from 'vitest';
import { burstLA6 } from '../../../src/world/bodies/burst-la6';
import { recorder } from '../marks/raster';

it('keeps the broken boiler local and fades the landed scrap without relighting it', () => {
  const h = .67;
  function draw(t: number, fade = 1, tough = false) {
    const { sink, parts } = recorder();
    burstLA6(sink, 3, -2, h, t, fade, tough);
    return parts;
  }
  expect(draw(0)).not.toEqual(draw(.5));
  expect(draw(.5)).not.toEqual(draw(.5, 1, true));
  for (let i = 0; i <= 60; i++) {
    for (const p of draw(i/60)) {
      const bound = Math.hypot(p.sx, p.sy) * (p.shape === 'disc' ? 1 : .5);
      expect(Math.hypot(p.x - 3, p.y + 2) + bound).toBeLessThanOrEqual(.7*h);
    }
  }
  const cold = draw(1);
  expect(cold.length).toBeGreaterThan(0);
  expect(cold.some(p => p.shape === 'diamond')).toBe(false);
  expect(draw(1, .4)).toEqual(cold.map(p => ({ ...p, alpha: .4*p.alpha })));
  expect(draw(1, 0)).toEqual([]);
});
