import { expect, it } from 'vitest';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { smelterStrike } from '../../../src/world/marks/strike-smelter';
import { item, recorder } from './raster';

const n = paintNumbers();
const live = item('hazard', { lordMark: true, card: 'A3', form: 'live', mark: 'ring.front' });
const ring = { kind: 'round', x: 3, y: -2, hole: 4.5, r: 6 } as const;

it('Bellows fire follows both shrinking live bands, including their partial starts and cutoffs', () => {
  for (const [hole, r, inner, outer] of [
    [4.5, 6, 5.6, 6], [4.5, 6, 4.5, 5.1], [1, 2.2, 1.8, 2.2], [1, 2.2, 1, 1.6],
  ] as const) {
    const { sink, parts } = recorder(1 / 64);
    smelterStrike({ ...live, part: { inner, outer } }, { ...ring, hole, r }, sink, n, widths(n, sink.pointL));
    expect(parts.some(p => p.colour !== n.edge)).toBe(true);
    for (const p of parts) {
      const distance = Math.hypot(p.x - ring.x, p.y - ring.y);
      const reach = p.shape === 'disc' ? p.sx : Math.hypot(p.sx, p.sy) / 2;
      expect(distance - reach).toBeGreaterThan(inner);
      expect(distance + reach).toBeLessThan(outer);
    }
  }
});

it('the printed ring alone, waiting beat and spent shell carry no fire', () => {
  const { sink, parts } = recorder(1 / 64);
  const part = { inner: 5, outer: 5.6 };
  for (const mark of [live, { ...live, part, form: 'tell' }, { ...live, part, seen: 'spent' }] as const) {
    smelterStrike(mark, ring, sink, n, widths(n, sink.pointL));
  }
  expect(parts).toHaveLength(0);
});
