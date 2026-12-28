import { expect, it } from 'vitest';
import { captainCleave } from '../../../src/world/marks/captain-cleave';
import { recorder } from '../../scenes/level/run';

it('sweeps Heavy Cleave across the locked cone without crossing either flank or the rim', () => {
  const dir = 3.05, half = 55 * Math.PI / 180, r = 2.5;
  function draw(t: number) {
    const { sink, parts } = recorder();
    captainCleave(sink, 2, -1, dir, r, half, t);
    for (const p of parts) {
      expect([p.shape, p.x, p.y, p.sy]).toEqual(['sector', 2, -1, p.sx]);
      expect(p.sx).toBeLessThan(r);
      expect(p.p0).toBeGreaterThan(0);
      expect(Math.abs(p.rot-dir) + p.p0).toBeLessThan(half);
    }
    return parts;
  }
  expect(draw(0).some(p => p.rot > dir && p.alpha > 0)).toBe(true);
  expect(draw(.5).some(p => p.rot < dir && p.alpha > 0)).toBe(true);
  expect(draw(.75).every(p => p.alpha < 1)).toBe(true);
  expect(draw(1)).toHaveLength(0);
});
