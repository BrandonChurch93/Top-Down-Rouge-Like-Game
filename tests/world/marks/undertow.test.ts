import { expect, it } from 'vitest';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { undertow } from '../../../src/world/marks/undertow';
import { item, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 64, true, 1 / 96);
// Shorter than its width: the two capsule centres coincide. The square
// reach and way still describe the complete box on the bend.
const lane = { kind: 'lane', square: true, x: 4, y: -2, x2: 4, y2: -2, reach: .33, way: -.9, r: .575 } as const;
const dx = Math.cos(lane.way), dy = Math.sin(lane.way);

it('B4 follows the locked pieces in order and keeps the whole bubble inside each bend', () => {
  function bubble(piece: number, t: number, flags = 0) {
    const { sink, parts } = recorder();
    const row = { ...item('hazard', { form: 'tell', t, flags }), undertowPiece: piece };
    expect(undertow(row, lane, sink, n, w)).toBe(true);
    for (const p of parts) {
      const x = p.x - lane.x, y = p.y - lane.y;
      expect(Math.abs(x * dx + y * dy) + p.sx).toBeLessThanOrEqual(lane.reach + 1e-8);
      expect(Math.abs(x * dy - y * dx) + p.sy).toBeLessThan(lane.r);
    }
    const rim = parts.find(p => p.colour === n.palette.bright)!;
    return (rim.x - lane.x) * dx + (rim.y - lane.y) * dy;
  }
  expect(bubble(0, .1)).toBeGreaterThan(bubble(0, 0));
  expect(bubble(7, .1)).toBeCloseTo(bubble(7, 0));
  expect(bubble(7, 1)).toBeGreaterThan(bubble(7, .9));
  expect(bubble(7, .89, REDUCE_MOTION_BIT)).toBeCloseTo(bubble(7, .5));
});
