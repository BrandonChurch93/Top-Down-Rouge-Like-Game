import { expect, it } from 'vitest';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { gatesTell } from '../../../src/world/marks/tell-b2';
import { item, recorder, sidesOf } from './raster';

it('B2 foam closes toward the inner circle without touching the locked 70° causeway', () => {
  const n = paintNumbers();
  const w = widths(n, 1 / 64, true, 1 / 96);
  const card = { kind: 'wedge', x: 4, y: -3, r: 5.5, hole: 2, dir: Math.PI / 2, half: 145 * Math.PI / 180 } as const;
  function draw(t: number, flags = 0) {
    const { sink, parts } = recorder();
    expect(gatesTell(item('hazard', { form: 'tell', t, flags }), card, sink, n, w)).toBe(true);
    let clearance = Infinity;
    let nearest = Infinity;
    let farthest = 0;
    let facing = Infinity;
    let left = false, right = false;
    for (const p of parts) {
      const x = p.x - card.x, y = p.y - card.y;
      if (p.shape === 'tri' && p.colour === n.palette.bright) {
        const r = Math.hypot(x, y);
        nearest = Math.min(nearest, r);
        farthest = Math.max(farthest, r);
        facing = Math.min(facing, -(x * Math.cos(p.rot) + y * Math.sin(p.rot)) / r);
        left ||= x < 0 && y < 0;
        right ||= x > 0 && y < 0;
      }
      // The opening points down the negative y axis. Include every edge
      // endpoint and the complete round caps, not just the tooth centres.
      function check(dx: number, dy: number, pad: number) {
        const r = Math.hypot(dx, dy);
        const side = Math.abs(dx) * Math.cos(35 * Math.PI / 180) + dy * Math.sin(35 * Math.PI / 180);
        clearance = Math.min(clearance, side - pad, r - 2 - pad, 5.5 - r - pad);
      }
      if (p.shape === 'disc') check(x, y, p.sx);
      else for (const edge of sidesOf(p).sides) check(edge.ax - card.x, edge.ay - card.y, 0);
    }
    expect(left && right).toBe(true);
    expect(facing).toBeCloseTo(1);
    expect(clearance).toBeGreaterThanOrEqual(-1e-8);
    expect(parts.some(p => p.colour === n.edge)).toBe(true);
    return { nearest, farthest };
  }
  const start = draw(0), mid = draw(.5), end = draw(1);
  expect(start.farthest).toBeGreaterThan(5);
  expect(end.nearest).toBeLessThan(2.5);
  expect(mid.nearest).toBeCloseTo((start.nearest + end.nearest) / 2);
  expect(draw(.8, REDUCE_MOTION_BIT)).toEqual(mid);
});
