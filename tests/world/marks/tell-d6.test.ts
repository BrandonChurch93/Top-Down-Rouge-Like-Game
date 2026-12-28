import { expect, it } from 'vitest';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { glassesTell } from '../../../src/world/marks/tell-d6';
import { item, recorder, sidesOf } from './raster';

const n = paintNumbers();
const w = widths(n, 0.02);

function draw(strikeBeat: number | undefined, t: number, flags = 0, hole = 0) {
  const { sink, parts } = recorder();
  const x = strikeBeat === 2 ? -2.4 : 2.4;
  const used = glassesTell(item('hazard', { strikeBeat, t, flags }),
    { kind: 'round', x, y: 0, r: 1, hole }, sink, n, w);
  return { used, parts, x };
}

it('fills the solo or near glass outward without a notch, and only the second inward with a notch', () => {
  for (const beat of [1, 2]) {
    const fronts = [0, 0.5, 1].map(t => {
      const { used, parts, x } = draw(beat, t);
      expect(used).toBe(true);
      expect(parts[0]!.shape).toBe(beat === 1 ? 'discBig' : 'annulus');
      expect(parts.filter(p => p.shape === 'tri' && p.colour === n.palette.bright)).toHaveLength(beat - 1);
      for (const p of parts) {
        if (p.shape === 'tri') {
          for (const side of sidesOf(p).sides) expect(Math.hypot(side.ax - x, side.ay)).toBeLessThan(1);
        } else {
          expect(p.x).toBe(x);
          expect(p.sx).toBeLessThanOrEqual(1);
          expect(p.p0).toBeGreaterThanOrEqual(0);
        }
      }
      return parts.find(p => p.shape === 'annulus' && p.colour === n.palette.bright)!.sx;
    });
    const direction = beat === 1 ? 1 : -1;
    expect(direction * (fronts[1]! - fronts[0]!)).toBeGreaterThan(0);
    expect(direction * (fronts[2]! - fronts[1]!)).toBeGreaterThan(0);
  }
});

it('steps reduced motion while retaining the far notch through launch', () => {
  const lock = draw(2, 0, REDUCE_MOTION_BIT);
  expect(draw(2, 0.001, REDUCE_MOTION_BIT)).toEqual(lock);
  const release = draw(2, 1, REDUCE_MOTION_BIT);
  expect(release).not.toEqual(lock);
  expect(release.parts.filter(p => p.shape === 'tri')).toEqual(lock.parts.filter(p => p.shape === 'tri'));
});

it('does not guess order from position or overwrite a hollow ring', () => {
  for (const result of [draw(undefined, 0), draw(3, 0), draw(1, 0, 0, 0.5)]) {
    expect(result.used).toBe(false);
    expect(result.parts).toHaveLength(0);
  }
});
