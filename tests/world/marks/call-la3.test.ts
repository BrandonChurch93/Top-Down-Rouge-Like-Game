import { expect, it } from 'vitest';
import { callLA3 } from '../../../src/world/marks/call-la3';
import { SPOT } from '../../../src/world/marks/numbers';
import { tellOf } from '../../sim/enemies/elites/looks';
import { inPart, recorder } from './raster';

it('Drowned Toll mud curls inward without filling the centre or reaching the closing summon rim', () => {
  const spots = tellOf('Drowned Toll, Coven Mire-Witch').marks.filter(h => h.mark?.kind === 'spot');
  expect(spots.length).toBeGreaterThan(0);
  for (const h of spots) {
    if (h.shape.kind !== 'circle') throw new Error('Expected a round summon spot');
    const { x, y, r } = h.shape;
    const draw = (t: number) => {
      const { sink, parts } = recorder();
      callLA3(sink, x, y, r, t);
      expect(parts.some(p => inPart(p, x, y))).toBe(false);
      const reach = Math.max(...parts.map(p => Math.hypot(p.x - x, p.y - y) + Math.max(p.sx, p.sy)));
      expect(reach).toBeLessThan(r * SPOT.close);
      const curl = parts.find(p => p.shape === 'sector');
      if (!curl) throw new Error('Missing mud ripple');
      return { reach, angle: curl.rot };
    };
    const start = draw(0), held = draw(.5), last = draw(1);
    expect(held.reach).toBeLessThan(start.reach);
    expect(last.reach).toBeLessThan(held.reach);
    expect(last.angle).not.toBe(held.angle);
  }
});
