import { expect, it } from 'vitest';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { dustTell } from '../../../src/world/marks/tell-dust';
import { item, recorder } from './raster';

it('D2 sends lit arrowheads from either rim through centre without marking the exits', () => {
  const n = paintNumbers();
  for (const dir of [-1, 1]) {
    const arrows = (t: number, flags = 0) => {
      const { sink, parts } = recorder(1 / 64);
      const mark = item('hazard', { lordMark: true, card: 'D2', form: 'tell', mark: 'stampede', t, flags });
      const bank = { kind: 'lane', x: 0, y: -6.8 * dir, x2: 0, y2: 0.8 * dir, square: true, r: 1.2 } as const;
      expect(dustTell(mark, bank, sink, n, widths(n, sink.pointL))).toBe(true);
      const lit = parts.filter(p => p.colour === n.palette.bright);
      expect(lit.length).toBeGreaterThan(0);
      expect(lit.every(p => Math.abs(p.x) < bank.r)).toBe(true);
      return Math.max(...lit.map(p => p.y * dir));
    };
    expect(arrows(0)).toBeLessThan(-5);
    expect(arrows(1)).toBeGreaterThan(1);
    expect(arrows(0.01, REDUCE_MOTION_BIT)).toBe(arrows(0.02, REDUCE_MOTION_BIT));
  }
});
