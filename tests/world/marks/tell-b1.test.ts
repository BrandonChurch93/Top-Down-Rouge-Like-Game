import { expect, it } from 'vitest';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { anchorTell } from '../../../src/world/marks/tell-b1';
import { item, recorder } from './raster';

const disk = { kind: 'round', x: 3, y: -1, r: 1.35, hole: 0 } as const;
const n = paintNumbers();
const w = widths(n, 1 / 64, true, 1 / 96);

function draw(t: number, flags = 0) {
  const { sink, parts } = recorder();
  expect(anchorTell(item('hazard', { card: 'B1', form: 'tell', flags, t }), disk, sink, n, w)).toBe(true);
  for (const p of parts) expect(Math.hypot(p.x - disk.x, p.y - disk.y) + p.sx).toBeLessThanOrEqual(disk.r + 1e-8);
  return parts.filter(p => p.colour === n.palette.bright);
}

it('closes one bubble rim straight into the locked anchor point without orbiting', () => {
  const start = draw(0), halfway = draw(.5);
  expect(start.length).toBeGreaterThan(3);
  expect(halfway).toHaveLength(start.length);
  start.forEach((p, i) => {
    expect(Math.hypot(p.x - disk.x, p.y - disk.y)).toBeGreaterThan(1);
    expect(halfway[i]!.x).toBeCloseTo((p.x + disk.x) / 2);
    expect(halfway[i]!.y).toBeCloseTo((p.y + disk.y) / 2);
  });
  expect(draw(.8, REDUCE_MOTION_BIT)).toEqual(halfway);
  expect(draw(1)).toMatchObject([{ x: disk.x, y: disk.y, shape: 'disc' }]);
});

it('never adds the converging rim to Mire Breath or a live strike', () => {
  const { sink, parts } = recorder();
  for (const row of [item('hazard', { card: 'B3', form: 'tell' }), item('hazard', { card: 'B1', form: 'live' })]) {
    expect(anchorTell(row, disk, sink, n, w)).toBe(false);
  }
  expect(parts).toEqual([]);
});
