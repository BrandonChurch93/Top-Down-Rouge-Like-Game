import { expect, it } from 'vitest';
import { reaveLA7 } from '../../../src/world/marks/reave-la7';
import { outline, recorder } from './raster';

it('keeps the whipping silk and ivory folds inside the supplied W3 impact disc', () => {
  function draw(t: number, angle: number, span: number) {
    const { sink, parts } = recorder();
    reaveLA7(sink, -1.4, 3.2, angle, span, t);
    return parts;
  }
  expect(draw(.25, 0, 1)).not.toEqual(draw(.75, 0, 1));
  expect(draw(0, 0, 0)).toEqual([]);
  for (const span of [.35, 1.2]) for (const t of [0, .125, .25, .5, .75, 1]) {
    const parts = draw(t, -2 + 5 * t, span);
    expect(parts.some(p => p.shape === 'box')).toBe(true);
    expect(parts.every(p => p.shape === 'box' || p.shape === 'disc')).toBe(true);
    const extent = parts.flatMap(p => outline(p)).map(p => Math.hypot(p.x + 1.4, p.y - 3.2));
    expect(Math.max(...extent)).toBeLessThan(span / 2);
  }
});
