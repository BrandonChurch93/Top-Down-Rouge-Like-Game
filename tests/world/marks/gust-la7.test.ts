import { expect, it } from 'vitest';
import { gustLA7 } from '../../../src/world/marks/gust-la7';
import { GUST } from '../../../src/world/marks/numbers';
import { outline, recorder } from './raster';

it('keeps each Glade petal inside its separated puff and fades in place', () => {
  for (const span of GUST.puffL) for (const seed of [0, 1, 2, 3]) {
    const angle = .8 + seed * 1.6;
    function draw(alpha: number) {
      const { sink, parts } = recorder();
      gustLA7(sink, -2, 3, angle, span, alpha, seed);
      return parts;
    }
    const full = draw(1);
    expect(full.length).toBeGreaterThanOrEqual(2);
    expect(full.length).toBeLessThanOrEqual(5);
    expect(draw(.25)).toEqual(full.map(p => ({ ...p, alpha: p.alpha / 4 })));
    expect(draw(0)).toEqual([]);
    for (const p of full) {
      expect(p.shape).toBe('disc');
      for (const { x, y } of outline(p)) {
        expect(Math.hypot(x + 2, y - 3)).toBeLessThan(span / 2);
        const across = (y - 3) * Math.cos(angle) - (x + 2) * Math.sin(angle);
        expect(Math.abs(across)).toBeLessThan(span * GUST.broadOf[0] / 2);
      }
    }
  }
});
