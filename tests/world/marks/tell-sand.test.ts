import { expect, it } from 'vitest';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { sandTell } from '../../../src/world/marks/tell-sand';
import { item, recorder } from './raster';

const n = paintNumbers();
function sign(code: string, card: Card, t: number, flags = 0) {
  const { sink, parts } = recorder(1 / 64);
  const mark = item('hazard', { lordMark: true, card: code, form: 'tell', t, flags });
  expect(sandTell(mark, card, sink, n, widths(n, sink.pointL))).toBe(true);
  return parts.filter(p => p.colour === n.palette.bright);
}

it('D1 starts at each stone and follows its own clipped leftward lane without bridging the seam', () => {
  for (const y of [-1.45, 1.45]) {
    const x2 = y < 0 ? -3.6 : -1.6;
    const lane: Card = { kind: 'lane', square: true, x: 2.6, y, x2, y2: y, r: 0.4, way: Math.PI };
    const start = sign('D1', lane, 0);
    const end = sign('D1', lane, 1);
    expect(start.every(p => p.x > 2.3)).toBe(true);
    expect(end.every(p => p.x < x2 + 0.3)).toBe(true);
    expect([...start, ...end].every(p => Math.abs(p.y - y) + p.sx / 2 < lane.r)).toBe(true);
    expect(end.length).toBeGreaterThan(0);
  }
});

it('D3 grains turn and move inward inside a fixed ring; reduced motion holds their places', () => {
  const ring: Card = { kind: 'round', x: -2, y: 3, r: 1.25, hole: 0 };
  const points = (t: number, flags = 0) => sign('D3', ring, t, flags).map(p => ({ x: p.x - ring.x, y: p.y - ring.y, r: p.sx }));
  const start = points(0), mid = points(0.5);
  expect(start.length).toBeGreaterThan(1);
  start.forEach(({ x, y, r }, i) => {
    expect(Math.hypot(x, y) + r).toBeLessThan(ring.r);
    expect(Math.hypot(mid[i]!.x, mid[i]!.y)).toBeLessThan(Math.hypot(x, y));
    expect(x * mid[i]!.y - y * mid[i]!.x).toBeGreaterThan(0);
  });
  expect(points(0, REDUCE_MOTION_BIT)).toEqual(points(1, REDUCE_MOTION_BIT));
});
