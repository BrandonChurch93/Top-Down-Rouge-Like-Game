import { expect, it } from 'vitest';
import { callLA2 } from '../../../src/world/marks/call-la2';
import { recorder } from './raster';

it('draws both Briar Ring Call roots inward without touching the neutral spawn rim', () => {
  const x = 3, y = -2, r = .35;
  function draw(t: number) {
    const { sink, parts } = recorder();
    callLA2(sink, x, y, r, t);
    for (const p of parts) {
      const c = Math.cos(p.rot), s = Math.sin(p.rot);
      for (const a of [-p.sx / 2, p.sx / 2]) for (const b of [-p.sy / 2, p.sy / 2]) {
        expect(Math.hypot(p.x - x + a * c - b * s, p.y - y + a * s + b * c)).toBeLessThan(.82 * r);
      }
    }
    return parts;
  }
  const first = draw(0), still = draw(.5), last = draw(1);
  expect(draw(.5)).toEqual(still);
  for (const side of [-1, 1]) {
    const near = (parts: typeof first) => Math.min(...parts.filter(p => (p.y - y) * side > 0)
      .map(p => Math.hypot(p.x - x, p.y - y)));
    expect(near(last)).toBeLessThan(near(still));
    expect(near(still)).toBeLessThan(near(first));
  }
});
