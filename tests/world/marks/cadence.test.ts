import { expect, it } from 'vitest';
import { cadence } from '../../../src/world/marks/cadence';
import { recorder } from './raster';

it('sends separate motes toward the eight sides without covering the pocket or corners', () => {
  const at = (t: number) => {
    const { sink, parts } = recorder();
    cadence(sink, 7, -3, 3.4, t);
    const faces = new Set<number>();
    for (const p of parts) {
      const x = (p.x - 7) / 3.4, y = (p.y + 3) / 3.4;
      const d = Math.hypot(x, y), tip = Math.max(p.sx, p.sy) / 6.8;
      expect(d - tip).toBeGreaterThan(.5);
      expect(d + tip).toBeLessThan(.9);
      const face = Math.atan2(y, x) / (Math.PI / 4);
      expect(Math.abs(face - Math.round(face))).toBeLessThan(.2);
      faces.add((Math.round(face) + 8) % 8);
    }
    if (t >= 0 && t < 1) expect(faces.size).toBe(8);
    return parts.map(p => Math.hypot(p.x - 7, p.y + 3));
  };
  expect(Math.min(...at(.5))).toBeGreaterThan(Math.max(...at(0)));
  expect(Math.min(...at(.95))).toBeGreaterThan(Math.max(...at(.5)));
  expect(at(1)).toEqual([]);
});
