import { expect, it } from 'vitest';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { terraceTell } from '../../../src/world/marks/tell-r8';
import { item, recorder } from './raster';

const n = paintNumbers(), w = widths(n, 1 / 96);
const sector = { kind: 'wedge' as const, x: -2, y: 3, half: 37.5 * Math.PI / 180, hole: 2.1, r: 7.8 };

function draw(dir: number, t: number, flags = 0, form = 'tell') {
  const { sink, parts } = recorder();
  const mark = item('hazard', { lordMark: true, card: 'R8', form, shape: 'sector', t, flags,
    lingeringSector: dir > 0 ? true : undefined });
  terraceTell(mark, { ...sector, dir }, sink, n, w);
  return parts;
}

it('shows both crescents at lock and advances them together outside the hollow and clear of the connectors', () => {
  let previous = sector.hole;
  for (const t of [0, 0.5, 1]) {
    let radius = 0;
    for (const dir of [-Math.PI / 4, 3 * Math.PI / 4]) {
      const parts = draw(dir, t);
      expect(parts.some(p => p.colour === n.palette.bright)).toBe(true);
      for (const p of parts) {
        const x = p.x - sector.x, y = p.y - sector.y;
        radius ||= Math.hypot(x, y);
        expect(Math.hypot(x, y)).toBeCloseTo(radius);
        for (const u of [-p.sx / 2, p.sx / 2]) for (const v of [-p.sy / 2, p.sy / 2]) {
          const a = x + u * Math.cos(p.rot) - v * Math.sin(p.rot);
          const b = y + u * Math.sin(p.rot) + v * Math.cos(p.rot);
          expect(Math.hypot(a, b)).toBeGreaterThan(sector.hole);
          expect(Math.hypot(a, b)).toBeLessThan(sector.r);
          expect(Math.cos(Math.atan2(b, a) - dir)).toBeGreaterThan(Math.cos(sector.half));
        }
      }
    }
    expect(radius).toBeGreaterThan(previous);
    previous = radius;
  }
  expect(draw(1, 0, REDUCE_MOTION_BIT)).toEqual(draw(1, 0.01, REDUCE_MOTION_BIT));
  expect(draw(1, 1, 0, 'live')).toEqual([]);
});
