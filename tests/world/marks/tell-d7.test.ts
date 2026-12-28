import { expect, it } from 'vitest';
import { REDUCE_MOTION_BIT, paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { pillarsTell } from '../../../src/world/marks/tell-d7';
import { item, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 0.02);
const lane = { kind: 'lane', x: 2, y: -1, x2: 8, y2: 7, r: 0.625 } as const;

function draw(strikeBeat: number | undefined, t: number, flags = 0, card: Card = lane) {
  const { sink, parts } = recorder();
  const used = pillarsTell(item('hazard', { strikeBeat, t, flags }), card, sink, n, w);
  return { used, parts };
}

it.each([1, 2])('keeps beat %i countable and inside the rotated Bolt from lock through launch', beat => {
  for (const t of [0, 0.5, 1]) {
    const { used, parts } = draw(beat, t);
    expect(used).toBe(true);
    const rows: number[] = [];
    for (const p of parts) {
      const along = (p.x - 2) * 0.6 + (p.y + 1) * 0.8;
      const across = (p.y + 1) * 0.6 - (p.x - 2) * 0.8;
      expect(p.rot).toBeCloseTo(Math.atan2(8, 6));
      expect(Math.abs(across) + p.sy / 2).toBeLessThan(lane.r);
      expect(Math.abs(along - 5) + p.sx / 2).toBeLessThan(5);
      if (p.colour === n.palette.bright && !rows.some(v => Math.abs(v - across) < 1e-6)) rows.push(across);
    }
    expect(rows.length).toBe(beat);
  }
});

it('moves the inlays forward but keeps their positions fixed under reduced motion', () => {
  const lights = (t: number, flags = 0) => draw(2, t, flags).parts.filter(p => p.colour === n.palette.bright);
  expect(lights(1)[0]!.x).toBeGreaterThan(lights(0)[0]!.x);
  const lock = lights(0, REDUCE_MOTION_BIT);
  const launch = lights(1, REDUCE_MOTION_BIT);
  expect(lock.map(p => [p.x, p.y])).toEqual(launch.map(p => [p.x, p.y]));
  expect(launch[0]!.alpha).toBeGreaterThan(lock[0]!.alpha);
});

it('leaves the regular front untouched without a valid beat or room for the signs', () => {
  const fallback = { used: false, parts: [] };
  expect(draw(undefined, 0)).toEqual(fallback);
  expect(draw(3, 0)).toEqual(fallback);
  expect(draw(1, 0, 0, { ...lane, r: 0.01 })).toEqual(fallback);
  expect(draw(2, 0, 0, { kind: 'round', x: 0, y: 0, r: 1, hole: 0 })).toEqual(fallback);
});
