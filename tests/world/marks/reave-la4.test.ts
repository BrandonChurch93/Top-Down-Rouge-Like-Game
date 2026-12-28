import { expect, it } from 'vitest';
import { reaveLA4 } from '../../../src/world/marks/reave-la4';
import { reader, recorder, sidesOf } from './raster';

it('Khopesh Hook curls back inside the supplied contact diameter without closing across the hollow', () => {
  const x = -2.3, y = 1.9, span = .73;
  for (const angle of [0, 1.7, -2.8]) {
    let previous = Infinity;
    for (let tick = 0; tick <= 12; tick++) {
      const { sink, parts } = recorder();
      reaveLA4(sink, x, y, angle, span, tick / 12);
      const ink = reader(parts);
      expect(ink(x, y)).toBe(0);
      expect(ink(x + .23*span*Math.cos(angle), y + .23*span*Math.sin(angle))).toBeGreaterThan(0);
      let hook = Infinity;
      for (const part of parts) {
        const { sides, arcs } = sidesOf(part);
        for (const { ax, ay, bx, by } of sides) {
          const dx = ax - x, dy = ay - y;
          expect(Math.hypot(dx, dy)).toBeLessThan(span / 2);
          expect(Math.hypot(bx - x, by - y)).toBeLessThan(span / 2);
          if (dy*Math.cos(angle) - dx*Math.sin(angle) > .3*span)
            hook = Math.min(hook, dx*Math.cos(angle) + dy*Math.sin(angle));
        }
        for (const a of arcs) {
          // Besides the endpoints, the antipode of the stamp centre is
          // the only possible maximum on the curved portion.
          const d = Math.atan2(a.y - y, a.x - x) - (a.from + a.to)/2;
          if (Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) <= (a.to - a.from)/2)
            expect(Math.hypot(a.x - x, a.y - y) + a.r).toBeLessThan(span/2);
        }
      }
      expect(hook).toBeLessThan(previous);
      previous = hook;
    }
  }
});
