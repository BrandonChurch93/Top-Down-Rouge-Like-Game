import { expect, it } from 'vitest';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { dunesStrike } from '../../../src/world/marks/strike-dunes';
import { item, recorder } from './raster';

const n = paintNumbers(), w = widths(n, 1 / 96);
const live = { lordMark: true, form: 'live', liveAt: 100, endAt: 128 } as const;

it('D2 rolls across the actual box, clear of the bright leading line and both exits', () => {
  const lane = { kind: 'lane', square: true, x: 1, y: 6, x2: 1, y2: -4, r: 1.2 } as const;
  for (const half of [.075, .375]) {
    const liveBox = { x: 1, y: 3, hx: 0, hy: -half, w: 1.2 };
    const { sink, parts } = recorder(1 / 96, 110);
    dunesStrike(item('hazard', { ...live, card: 'D2', liveBox }), lane, sink, n, w);
    expect(parts.some(p => p.x < .3)).toBe(true);
    expect(parts.some(p => p.x > 1.7)).toBe(true);
    for (const p of parts) {
      expect(Math.abs(p.x - 1) + p.sy).toBeLessThan(1.2);
      expect(p.y - p.sx).toBeGreaterThanOrEqual(3 - half + Math.min(w.pale, half / 2) - 1e-8);
      expect(p.y + p.sx).toBeLessThan(3 + half);
    }
  }
});

it('D3 erupts only inside the final disk, not on the harmless seam or before damage', () => {
  const disk = { kind: 'round', x: -2, y: 4, r: 1.25, hole: 0 } as const;
  const row = item('hazard', { ...live, card: 'D3' });
  const { sink, parts } = recorder(1 / 96, 117);
  for (const skip of [item('prop', { ...live, card: 'D3' }),
    { ...row, form: 'tell' }, { ...row, seen: 'spent' as const }, { ...row, lordMark: undefined }]) {
    dunesStrike(skip, disk, sink, n, w);
  }
  expect(parts).toHaveLength(0);
  dunesStrike(row, disk, sink, n, w);
  expect(parts.length).toBeGreaterThan(0);
  for (const p of parts) expect(Math.hypot(p.x + 2, p.y - 4) + Math.max(p.sx, p.sy)).toBeLessThan(disk.r);
  parts.length = 0;
  sink.riderBox = () => ({ x0: -4, x1: 0, y0: 2, y1: 6 });
  dunesStrike(row, disk, sink, n, w);
  expect(parts).toHaveLength(0);
});
