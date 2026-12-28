import { expect, it } from 'vitest';
import { REDUCE_MOTION_BIT, paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { horizonsTell } from '../../../src/world/marks/tell-d5';
import { item, recorder, sidesOf } from './raster';

const n = paintNumbers();
const w = widths(n, 0.02);

function draw(beat: number | undefined, t: number, flags = 0, r = 0.5) {
  const way = beat === 1 ? Math.PI / 4 : 3 * Math.PI / 4;
  const ux = Math.cos(way);
  const uy = Math.sin(way);
  const card: Card = { kind: 'lane', x: 1, y: 2, x2: 1 + 12 * ux, y2: 2 + 12 * uy,
    square: true, way, reach: r, r };
  const { sink, parts } = recorder();
  const used = horizonsTell(item('hazard', { strikeBeat: beat, t, flags }), card, sink, n, w);
  return { used, parts, ux, uy };
}

it.each([1, 2])('keeps beat %i legible pointing along its stone aim, inside the diagonal', beat => {
  for (const t of [0, 0.5, 1]) {
    const { used, parts, ux, uy } = draw(beat, t);
    expect(used).toBe(true);
    const signs = parts.filter(p => p.colour === n.edge);
    const arrows = signs.filter(p => p.shape === 'tri');
    expect(arrows.length).toBeGreaterThan(0);
    expect(signs.filter(p => p.shape === 'box')).toHaveLength(beat * arrows.length);
    for (const p of parts) {
      expect(Math.cos(p.rot) * ux + Math.sin(p.rot) * uy).toBeCloseTo(1);
      for (const { ax, ay } of sidesOf(p).sides) {
        const along = (ax - 1) * ux + (ay - 2) * uy;
        expect(Math.abs(along - 6)).toBeLessThan(6.5);
        expect(Math.abs((ay - 2) * ux - (ax - 1) * uy)).toBeLessThan(0.5);
      }
    }
  }
});

it('travels toward the second end, retaining a brightness countdown without motion', () => {
  const stripe = (t: number, flags = 0) => draw(2, t, flags).parts.find(p => p.shape === 'box' && p.colour === n.palette.bright)!;
  expect(stripe(1).x).toBeLessThan(stripe(0).x);
  expect(stripe(1).y).toBeGreaterThan(stripe(0).y);
  const lock = stripe(0, REDUCE_MOTION_BIT);
  const launch = stripe(1, REDUCE_MOTION_BIT);
  expect([lock.x, lock.y]).toEqual([launch.x, launch.y]);
  expect(lock.alpha).toBeLessThan(launch.alpha);
});

it('emits nothing when the beat is absent or the lane cannot fit a head', () => {
  for (const result of [draw(undefined, 0), draw(3, 1), draw(1, 0, 0, 0.01)]) {
    expect(result.used).toBe(false);
    expect(result.parts).toHaveLength(0);
  }
});
