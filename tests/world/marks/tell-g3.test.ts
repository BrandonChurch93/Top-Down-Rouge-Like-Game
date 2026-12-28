import { expect, it } from 'vitest';
import { queenTell } from '../../../src/world/marks/tell-g3';
import { chevronStep, paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { item, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 96);
const open = -2.8;
const gapHalf = 32.5 * Math.PI / 180;
const card = { kind: 'wedge' as const, x: 3, y: 1, hole: 2.075, r: 2.725, dir: open + Math.PI, half: Math.PI - gapHalf };

function draw(t: number, flags = 0) {
  const { sink, parts } = recorder();
  expect(queenTell(item('hazard', { t, flags }), card, sink, n, w)).toBe(true);
  return parts;
}

it('runs both pairs along the locked band to opposite lips of the safe gap without crossing it', () => {
  let previous = [0, 0, 0, 0];
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const parts = draw(t);
    expect(parts.filter(p => p.colour === n.palette.bright)).toHaveLength(4);
    const edges = parts.filter(p => p.colour === n.edge);
    expect(edges).toHaveLength(4);
    const angles = edges.map(p => {
      expect(p.shape).toBe('disc');
      const x = p.x - card.x;
      const y = p.y - card.y;
      const radius = Math.hypot(x, y);
      expect(radius).toBeCloseTo(2.4);
      expect(radius - p.sx).toBeGreaterThan(card.hole);
      expect(radius + p.sx).toBeLessThan(card.r);
      const delta = Math.atan2(y, x) - open;
      const separation = Math.acos(Math.cos(delta));
      expect(separation - Math.asin(p.sx / radius)).toBeGreaterThan(gapHalf);
      return Math.sign(Math.sin(delta)) * (Math.PI - separation);
    }).sort((a, b) => a - b);
    expect(angles[0]).toBeCloseTo(-angles[3]!);
    expect(angles[1]).toBeCloseTo(-angles[2]!);
    angles.forEach((a, i) => expect(Math.abs(a)).toBeGreaterThan(Math.abs(previous[i]!)));
    previous = angles;
  }
  expect(previous[3]).toBeGreaterThan(card.half - 0.2);
  expect(draw(0.4, REDUCE_MOTION_BIT)).toEqual(draw(chevronStep(0.4)));
  expect(draw(1, REDUCE_MOTION_BIT)).toEqual(draw(1));
  const { sink, parts } = recorder();
  expect(queenTell(item('hazard', {}), { ...card, hole: 2.72 }, sink, n, w)).toBe(false);
  expect(parts).toHaveLength(0);
});
