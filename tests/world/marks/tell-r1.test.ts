import { expect, it } from 'vitest';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { pointTell } from '../../../src/world/marks/tell-r1';
import { item, recorder, type Part } from './raster';

const n = paintNumbers();
const w = { dark: n.darkL, pale: n.darkL * n.paleShare, surround: n.surroundL, point: 1 / 96 };
const ux = -.8, uy = .6;
const lane = { kind: 'lane', square: true, r: .55, reach: .55,
  x: .55 * ux, y: .55 * uy, x2: 4.65 * ux, y2: 4.65 * uy } as const;
const along = (p: Part) => ux * p.x + uy * p.y;

function draw(t: number, flags = 0) {
  const { sink, parts } = recorder();
  const row = item('hazard', { card: 'R1', mark: 'boltLine', form: 'tell', t, flags });
  expect(pointTell(row, lane, sink, n, w)).toBe(true);
  return parts;
}

it('gathers three square-stepped points from the spear to the stop without crossing the rectangle', () => {
  const frames = [0, .5, 1].map(t => {
    const parts = draw(t);
    for (const p of parts) {
      expect(p.shape).toBe('box');
      expect(Math.cos(p.rot)).toBeCloseTo(ux);
      expect(Math.sin(p.rot)).toBeCloseTo(uy);
      expect(Math.abs(along(p) - 2.6) + p.sx / 2).toBeLessThan(2.6);
      expect(Math.abs(ux * p.y - uy * p.x) + p.sy / 2).toBeLessThan(.55);
    }
    const light = parts.filter(p => p.colour === n.palette.bright).sort((a, b) => along(a) - along(b));
    expect(light).toHaveLength(9);
    for (const i of [0, 3, 6]) {
      expect(light[i]!.sy).toBeGreaterThan(light[i + 1]!.sy);
      expect(light[i + 1]!.sy).toBeGreaterThan(light[i + 2]!.sy);
    }
    return light.map(along);
  });
  expect(frames[0]![0]).toBeLessThan(.3);
  expect(frames[2]![8]).toBeGreaterThan(4.9);
  for (const j of [1, 2]) {
    const prev = frames[j - 1]!, next = frames[j]!;
    expect(next.every((x, i) => x > prev[i]!)).toBe(true);
    expect(next[6]! - next[0]!).toBeLessThan(prev[6]! - prev[0]!);
  }
});

it('holds reduced-motion positions until the next step and arrives at release', () => {
  for (const [t, step] of [[.49, 0], [.89, .5], [.99, .9], [1, 1]] as const) {
    expect(draw(t, REDUCE_MOTION_BIT)).toEqual(draw(step));
  }
});
