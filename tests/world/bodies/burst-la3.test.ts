import { expect, it } from 'vitest';
import { burstLA3 } from '../../../src/world/bodies/burst-la3';
import { recorder } from '../marks/raster';

it('keeps Bloat Corpse remnants off the bile centre and retires them with the burst', () => {
  const x = -3, y = 4, h = 1.65;
  function paint(t: number, fade: number, tough: boolean) {
    const { sink, parts } = recorder();
    burstLA3(sink, x, y, h, t, fade, tough);
    return parts;
  }
  for (const tough of [false, true]) {
    for (const [t, fade] of [[0, 1], [.5, 1], [1, 1], [1, .25]] as const) {
      const parts = paint(t, fade, tough);
      expect(parts.length).toBeGreaterThan(0);
      for (const p of parts) {
        const d = Math.hypot(p.x - x, p.y - y);
        const rad = p.shape === 'box' ? Math.hypot(p.sx, p.sy) / 2 : Math.max(p.sx, p.sy);
        expect(d - rad).toBeGreaterThan(.21 * h);
        expect(d + rad).toBeLessThan(.7 * h);
        expect(p.alpha).toBe(fade);
      }
    }
    expect(paint(1, 0, tough)).toEqual([]);
  }
  expect(paint(1, 1, true).length).toBeGreaterThan(paint(1, 1, false).length);
});
