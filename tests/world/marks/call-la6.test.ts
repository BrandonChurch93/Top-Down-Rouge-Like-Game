import { expect, it } from 'vitest';
import { callLA6 } from '../../../src/world/marks/call-la6';
import { recorder } from './raster';

it('draws the ash inward and drops cinders without touching the neutral Muster rim', () => {
  const frame = (t: number) => {
    const { sink, parts } = recorder();
    callLA6(sink, 4, -3, .35, t);
    return parts;
  };
  const distance = (p: { x: number; y: number }) => Math.hypot(p.x - 4, p.y + 3);
  for (let tick = 0; tick <= 66; tick++) {
    const reach = frame(tick / 66).map(p =>
      distance(p) + Math.max(p.sx, p.sy) * (p.shape === 'diamond' ? .5 : 1));
    expect(Math.max(...reach)).toBeLessThan(.85 * .35);
  }
  const ash = (t: number) => frame(t).filter(p => p.shape === 'disc').map(distance);
  expect(Math.max(...ash(1))).toBeLessThan(Math.max(...ash(0)));
  const drops = (t: number) => frame(t).filter(p => p.shape === 'diamond' && p.alpha > 0);
  const falling = drops(.1);
  expect(falling.length).toBeGreaterThan(0);
  const later = drops(.15);
  expect(falling.every((p, i) => later[i]!.y > p.y)).toBe(true);
});
