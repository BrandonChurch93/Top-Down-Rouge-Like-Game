import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/settings';
import { shardMeasures } from '../../../src/sim/enemies/shards';
import { REDUCE_MOTION_BIT, paintNumbers } from '../../../src/world/marks/numbers';
import { shatterShards } from '../../../src/world/marks/shatter-shards';
import { item, recorder, sidesOf } from './raster';

const card = 'Shatter Shards, LA5 Flanker, Skirmisher and Sapper';
const { radius: size, side, reach } = shardMeasures();
function draw(mark: WorldItem) {
  const { parts, sink } = recorder();
  shatterShards(mark, sink);
  return parts;
}

it('builds fractures, nubs and held crystals inside each actual Bolt, including a clipped diagonal', () => {
  for (const angle of [-side, 0, side]) {
    const u = Math.cos(angle), v = Math.sin(angle), len = angle < 0 ? 3*size : reach;
    const ray = item('hazard', { card, size, form: 'tell', mark: 'boltLine', x: 2, y: -1,
      x2: 2 + len*u, y2: -1 + len*v });
    const keys = [0, .5, .85].map(t => draw({ ...ray, t }));
    expect(keys[0]!.length).toBeGreaterThan(0);
    expect(keys[0]!.some(p => p.shape === 'tri')).toBe(false);
    const tips = keys.slice(1).map(parts => parts.find(p => p.shape === 'tri')!.sx);
    expect(tips[1]).toBeGreaterThan(tips[0]!);
    for (const p of keys.flat()) {
      for (const { ax, ay } of sidesOf(p).sides) {
        const along = (ax - ray.x)*u + (ay - ray.y)*v;
        expect(along).toBeGreaterThanOrEqual(-size);
        expect(along).toBeLessThanOrEqual(len);
        expect(Math.abs((ay - ray.y)*u - (ax - ray.x)*v)).toBeLessThan(size);
      }
    }
    expect(draw({ ...ray, seen: 'spent' })).toEqual([]);
    expect(draw({ ...ray, form: 'live' })).toEqual([]);
    expect(draw({ ...ray, card: 'F2' })).toEqual([]);
  }
});

it('lifts one live disk from its shadow, keeping the palette rims and stopping only the spin under Reduce Motion', () => {
  const { palette } = paintNumbers();
  const shot = (flown: number, flags = 0) => draw(item('shot', { card, size, angle: side, flags, flown,
    form: 'live', x: flown*Math.cos(side), y: flown*Math.sin(side) }));
  const start = shot(0), end = shot(reach), still = shot(reach, REDUCE_MOTION_BIT);
  expect(start.find(p => p.colour === palette.rim)!.y).toBe(0);
  const ground = reach*Math.sin(side);
  expect(end[0]!.y).toBeCloseTo(ground);
  const rim = end.find(p => p.colour === palette.rim)!;
  expect(rim.y).toBeCloseTo(ground - settingNumber('shot_flight_height_L'));
  expect(rim.sx).toBeGreaterThan(end.find(p => p.colour === palette.bright)!.sx);
  expect(end.filter(p => p.shape !== 'tri')).toEqual(still.filter(p => p.shape !== 'tri'));
  expect(end.find(p => p.shape === 'tri')!.rot).not.toBe(still.find(p => p.shape === 'tri')!.rot);
});
